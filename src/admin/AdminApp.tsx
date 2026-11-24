import React, { useEffect } from 'react';
import { AdminLayout } from './components/AdminLayout';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminOverviewPage } from './pages/AdminOverviewPage';
import { AdminStaffPage } from './pages/AdminStaffPage';
import { AdminStagePlaceholderPage } from './pages/AdminStagePlaceholderPage';
import { ADMIN_ROUTES } from './types';

const AdminRouter: React.FC = () => {
  const { route, navigate, staffToken, staffUser } = useAdminAuth();
  const isAuthenticated = Boolean(staffToken && staffUser);

  useEffect(() => {
    if (!isAuthenticated && route !== '/admin/login') {
      navigate('/admin/login');
    } else if (isAuthenticated && route === '/admin/login') {
      navigate('/admin');
    }
  }, [isAuthenticated, route, navigate]);

  if (!isAuthenticated || route === '/admin/login') {
    return <AdminLoginPage />;
  }

  const renderProtectedPage = () => {
    if (route === '/admin') {
      return <AdminOverviewPage />;
    }
    if (route === '/admin/staff') {
      return <AdminStaffPage />;
    }
    const matched = ADMIN_ROUTES.find((r) => r.path === route);
    if (matched) {
      return <AdminStagePlaceholderPage routeMeta={matched} />;
    }
    return <AdminOverviewPage />;
  };

  return <AdminLayout>{renderProtectedPage()}</AdminLayout>;
};

export const AdminApp: React.FC = () => {
  return (
    <AdminAuthProvider>
      <AdminRouter />
    </AdminAuthProvider>
  );
};

export default AdminApp;
