import React from 'react';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { CartPage } from './pages/CartPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { DealsPage } from './pages/DealsPage';
import { HomePage } from './pages/HomePage';
import { LiveTvPage } from './pages/LiveTvPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';
import { TrackOrderPage } from './pages/TrackOrderPage';

const AppRouter: React.FC = () => {
  const { route, toastMessage } = useStore();
  const cleanPath = route.split('?')[0].split('#')[0];

  const renderPage = () => {
    if (cleanPath === '/' || cleanPath === '') return <HomePage />;
    if (cleanPath === '/shop') return <ShopPage />;
    if (cleanPath === '/live-tv') return <LiveTvPage />;
    if (cleanPath === '/categories') return <CategoriesPage />;
    if (cleanPath === '/deals') return <DealsPage />;
    if (cleanPath === '/cart') return <CartPage />;
    if (cleanPath === '/checkout') return <CheckoutPage />;
    if (cleanPath === '/account') return <AccountPage />;
    if (cleanPath === '/track-order') return <TrackOrderPage />;
    if (cleanPath === '/about') return <AboutPage />;
    if (cleanPath === '/contact') return <ContactPage />;
    if (cleanPath === '/admin') return <AdminPage />;

    if (cleanPath.startsWith('/product/')) {
      const slug = decodeURIComponent(cleanPath.slice('/product/'.length));
      return <ProductDetailPage slug={slug} />;
    }

    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0B1522] text-[#202633] dark:text-[#E2E8F0] transition-colors duration-200">
      <Header />
      <div className="flex-1">{renderPage()}</div>
      <Footer />
      <CartDrawer />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#172D45] text-white text-xs sm:text-sm font-semibold shadow-lg border border-[#F7941D]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
