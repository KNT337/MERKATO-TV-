import {
  Activity,
  BarChart3,
  Boxes,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Package,
  QrCode,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Truck,
  Tv,
  Users,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { BrandLogo } from '../../components/BrandLogo';
import { useAdminAuth } from '../context/AdminAuthContext';
import { ADMIN_ROUTES, type AdminRouteMeta } from '../types';

const ROUTE_ICONS: Record<string, React.FC<{ className?: string }>> = {
  '/admin': LayoutDashboard,
  '/admin/products': Package,
  '/admin/categories': FolderTree,
  '/admin/inventory': Boxes,
  '/admin/orders': ShoppingBag,
  '/admin/customers': Users,
  '/admin/delivery': Truck,
  '/admin/payments': CreditCard,
  '/admin/tv-control': Tv,
  '/admin/qr-management': QrCode,
  '/admin/promotions': Megaphone,
  '/admin/reports': BarChart3,
  '/admin/staff': ShieldCheck,
  '/admin/settings': Settings,
};

const GROUP_ORDER: AdminRouteMeta['group'][] = ['Core', 'Catalog', 'Operations', 'Broadcast', 'System'];

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    route,
    navigate,
    theme,
    toggleTheme,
    staffUser,
    overview,
    overviewLoading,
    refreshOverview,
    hasPermission,
    isOwner,
    logout,
  } = useAdminAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeRouteMeta =
    ADMIN_ROUTES.find((r) => r.path === route) || ADMIN_ROUTES[0];

  const getBadgeCount = (item: AdminRouteMeta): number | null => {
    if (!overview || !item.metricKey) return null;
    return overview.module_counts[item.metricKey] ?? null;
  };

  const renderSidebarBody = (mobile: boolean) => (
    <div className="flex flex-col h-full bg-[#172D45] text-white select-none">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            navigate('/admin');
            if (mobile) setSidebarOpen(false);
          }}
          className="text-left focus-visible:outline-none cursor-pointer"
        >
          <BrandLogo variant="dark" compact />
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-[#F7941D]" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
              Admin Control Center
            </span>
          </div>
        </button>
        {mobile && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
            className="p-2 rounded-lg text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Admin Navigation">
        {GROUP_ORDER.map((groupName) => {
          const items = ADMIN_ROUTES.filter((r) => r.group === groupName);
          return (
            <div key={groupName}>
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-white/45">
                {groupName}
              </p>
              <div className="space-y-1">
                {items.map((item) => {
                  const Icon = ROUTE_ICONS[item.path] || Activity;
                  const isActive = route === item.path;
                  const permitted = item.ownerOnly ? isOwner : hasPermission(item.requiredPermissions);
                  const count = getBadgeCount(item);

                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => {
                        navigate(item.path);
                        if (mobile) setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#F7941D] text-white shadow-sm'
                          : permitted
                          ? 'text-white/85 hover:text-white hover:bg-white/10'
                          : 'text-white/40 hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#F7941D]'}`} />
                        <span className="truncate">{item.label}</span>
                      </span>

                      <span className="flex items-center gap-1.5 shrink-0">
                        {!permitted ? (
                          <Lock className="w-3.5 h-3.5 text-white/40" aria-label="Restricted" />
                        ) : count !== null ? (
                          <span
                            className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded ${
                              isActive
                                ? 'bg-[#E87500] text-white'
                                : 'bg-white/10 text-white/80'
                            }`}
                          >
                            {count}
                          </span>
                        ) : null}
                        {isActive && <ChevronRight className="w-3.5 h-3.5 text-white/90" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Logged-in Staff Summary */}
      <div className="p-4 border-t border-white/10 bg-[#122438] shrink-0">
        {staffUser && (
          <div className="mb-3">
            <p className="text-xs font-bold text-white truncate">{staffUser.name}</p>
            <p className="text-[11px] text-white/65 truncate">{staffUser.email}</p>
            <span className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F7941D]/20 border border-[#F7941D]/40 text-[#F7941D] text-[11px] font-semibold">
              <ShieldCheck className="w-3 h-3" />
              {staffUser.role}
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={logout}
          className="w-full py-2 px-3 rounded-lg bg-white/10 hover:bg-red-500/20 hover:text-red-200 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] dark:bg-[#0B1522] text-[#202633] dark:text-[#E2E8F0]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 border-r border-[#E8EBF0] dark:border-[#1E324A] sticky top-0 h-screen">
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white dark:bg-[#111E2F] border-b border-[#E8EBF0] dark:border-[#243850] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#172D45] hover:bg-[#F7F8FA] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-[#172D45] truncate">
                {activeRouteMeta.label}
              </h1>
              <p className="hidden sm:block text-xs text-[#6B7280] truncate">
                {activeRouteMeta.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => refreshOverview()}
              disabled={overviewLoading}
              className="h-9 px-3 rounded-lg border border-[#E8EBF0] hover:border-[#F7941D] text-xs font-semibold text-[#172D45] flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
              title="Refresh live database metrics"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#F7941D] ${overviewLoading ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Refresh Data</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="h-9 px-3 rounded-lg border border-[#E8EBF0] hover:border-[#F7941D] text-xs font-semibold text-[#172D45] flex items-center gap-1.5 transition-colors cursor-pointer"
              aria-label={theme === 'night' ? 'Switch to Day Theme' : 'Switch to Night Theme'}
            >
              {theme === 'night' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#F7941D]" />
                  <span className="hidden sm:inline">Day</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#F7941D]" />
                  <span className="hidden sm:inline">Night</span>
                </>
              )}
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-3 rounded-lg bg-[#172D45] hover:bg-[#172D45]/90 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <span>Storefront</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#F7941D]" />
            </a>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
