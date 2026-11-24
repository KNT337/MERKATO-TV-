import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AdminOverviewPayload, AdminPermission, AdminUser } from '../types';

export type ThemeMode = 'day' | 'night';

const THEME_KEY = 'merkato_tv_theme_v1';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'night' || saved === 'day') return saved;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'night';
    }
  } catch {
    // ignore storage restriction
  }
  return 'day';
}

function normalizeAdminPath(pathname: string): string {
  const clean = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '');
  if (!clean || clean === '') return '/admin';
  return clean;
}

interface AuthStatusResponse {
  needsInitialSetup: boolean;
  envPasscodeConfigured: boolean;
}

interface AdminAuthContextValue {
  route: string;
  navigate: (to: string) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  staffToken: string | null;
  staffUser: AdminUser | null;
  authStatus: AuthStatusResponse | null;
  authChecking: boolean;
  overview: AdminOverviewPayload | null;
  overviewLoading: boolean;
  overviewError: string | null;
  hasPermission: (required: AdminPermission[]) => boolean;
  isOwner: boolean;
  refreshAuthStatus: () => Promise<void>;
  refreshOverview: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  claimOwner: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<string>(() => normalizeAdminPath(window.location.pathname));
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  // Bearer token stored strictly in React memory (never persisted in localStorage)
  const [staffToken, setStaffToken] = useState<string | null>(null);
  const [staffUser, setStaffUser] = useState<AdminUser | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [overviewLoading, setOverviewLoading] = useState<boolean>(false);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'night') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage restriction
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'day' ? 'night' : 'day'));
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeAdminPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const normalized = normalizeAdminPath(to);
    window.history.pushState({}, '', normalized);
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth-status');
      if (res.ok) {
        const data = (await res.json()) as AuthStatusResponse;
        setAuthStatus(data);
      }
    } catch {
      // leave authStatus as-is; login screen handles connectivity error cleanly
    } finally {
      setAuthChecking(false);
    }
  }, []);

  useEffect(() => {
    refreshAuthStatus();
  }, [refreshAuthStatus]);

  const logout = useCallback(() => {
    setStaffToken(null);
    setStaffUser(null);
    setOverview(null);
    setOverviewError(null);
    navigate('/admin/login');
  }, [navigate]);

  const verifySessionWithServer = useCallback(
    async (token: string): Promise<boolean> => {
      try {
        const res = await fetch('/api/admin/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          setStaffToken(null);
          setStaffUser(null);
          return false;
        }
        const data = (await res.json()) as { staff: AdminUser };
        setStaffUser(data.staff);
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const refreshOverview = useCallback(async () => {
    if (!staffToken) return;
    setOverviewLoading(true);
    setOverviewError(null);
    try {
      const stillValid = await verifySessionWithServer(staffToken);
      if (!stillValid) {
        setOverviewError('Administrator session expired or revoked. Please sign in again.');
        setOverviewLoading(false);
        return;
      }
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${staffToken}` },
      });
      if (res.status === 401 || res.status === 403) {
        const errBody = await res.json().catch(() => ({}));
        setOverviewError(String((errBody as { error?: string }).error || 'Access denied.'));
        if (res.status === 401) {
          setStaffToken(null);
          setStaffUser(null);
        }
        return;
      }
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(String((errBody as { error?: string }).error || 'Failed to load database overview.'));
      }
      const data = (await res.json()) as AdminOverviewPayload;
      setOverview(data);
    } catch (err) {
      setOverviewError(err instanceof Error ? err.message : 'Unable to connect to database.');
    } finally {
      setOverviewLoading(false);
    }
  }, [staffToken, verifySessionWithServer]);

  useEffect(() => {
    if (staffToken) {
      refreshOverview();
    }
  }, [staffToken, refreshOverview]);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          token?: string;
          staff?: AdminUser;
          error?: string;
        };
        if (!res.ok || !data.token || !data.staff) {
          return { ok: false, error: data.error || 'Authentication failed.' };
        }
        setStaffToken(data.token);
        setStaffUser(data.staff);
        navigate('/admin');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while signing in.' };
      }
    },
    [navigate]
  );

  const claimOwner = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        const res = await fetch('/api/admin/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          token?: string;
          staff?: AdminUser;
          error?: string;
        };
        if (!res.ok || !data.token || !data.staff) {
          return { ok: false, error: data.error || 'Failed to initialize Owner account.' };
        }
        setStaffToken(data.token);
        setStaffUser(data.staff);
        await refreshAuthStatus();
        navigate('/admin');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while claiming Owner account.' };
      }
    },
    [navigate, refreshAuthStatus]
  );

  const isOwner = staffUser?.role === 'Owner / Super Admin';

  const hasPermission = useCallback(
    (required: AdminPermission[]): boolean => {
      if (!staffUser) return false;
      if (staffUser.role === 'Owner / Super Admin') return true;
      if (required.length === 0) return true;
      return required.some((perm) => staffUser.effective_permissions.includes(perm));
    },
    [staffUser]
  );

  return (
    <AdminAuthContext.Provider
      value={{
        route,
        navigate,
        theme,
        toggleTheme,
        staffToken,
        staffUser,
        authStatus,
        authChecking,
        overview,
        overviewLoading,
        overviewError,
        hasPermission,
        isOwner,
        refreshAuthStatus,
        refreshOverview,
        login,
        claimOwner,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}
