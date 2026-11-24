import {
  Globe,
  Heart,
  Menu,
  Moon,
  Radio,
  Search,
  ShoppingCart,
  Sun,
  User,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { BrandLogo } from './BrandLogo';

export const Header: React.FC = () => {
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    route,
    navigate,
    cart,
    wishlist,
    setCartDrawerOpen,
    siteSettings,
    tvSettings,
    customerUser,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const currentPath = route.split('?')[0];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { path: '/', label: t(lang, 'navHome') },
    { path: '/shop', label: t(lang, 'navShop') },
    { path: '/live-tv', label: t(lang, 'navLiveTv'), isLive: tvSettings?.is_live },
    { path: '/deals', label: t(lang, 'navDeals') },
    { path: '/shop?sort=newest', label: t(lang, 'navNewArrivals') },
    { path: '/shop?filter=bestseller', label: t(lang, 'navBestSellers') },
    { path: '/track-order', label: t(lang, 'navTrackOrder') },
    { path: '/contact', label: t(lang, 'navContact') },
  ];

  return (
    <header className="bg-white dark:bg-[#111E2F] border-b border-[#E8EBF0] dark:border-[#243850] sticky top-0 z-40 transition-colors">
      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 lg:gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-lg text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7941D] rounded-lg cursor-pointer"
            aria-label="Merkato TV Shopping Home"
          >
            <BrandLogo logoDataUrl={siteSettings?.logo_data_url} compact />
          </button>
        </div>

        {/* Desktop Large Search Bar */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl">
          <div className="flex w-full rounded-lg border border-[#E8EBF0] dark:border-[#243850] bg-[#F7F8FA] dark:bg-[#0D1826] focus-within:border-[#F7941D] focus-within:bg-white dark:focus-within:bg-[#0B1522] transition-colors overflow-hidden">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(lang, 'searchPlaceholder')}
              className="flex-1 bg-transparent px-4 py-2.5 text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:outline-none"
              aria-label="Search products"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{t(lang, 'searchBtn')}</span>
            </button>
          </div>
        </form>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            aria-label={t(lang, 'switchTheme')}
            title={t(lang, 'switchTheme')}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[#F7941D]" />
                <span className="hidden sm:inline">{t(lang, 'themeLight')}</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#F7941D]" />
                <span className="hidden sm:inline">{t(lang, 'themeDark')}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'am' : 'en')}
            className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            aria-label="Switch language"
          >
            <Globe className="w-3.5 h-3.5 text-[#F7941D]" />
            <span>{lang === 'en' ? 'አማርኛ' : 'English'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/account')}
            className="min-h-[40px] px-2.5 py-1.5 rounded-lg text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={t(lang, 'account')}
          >
            <User className="w-5 h-5" />
            <span className="hidden xl:inline">
              {customerUser ? customerUser.name.split(' ')[0] : t(lang, 'account')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/account?tab=wishlist')}
            className="relative min-h-[40px] min-w-[40px] px-2 py-1.5 rounded-lg text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] flex items-center justify-center gap-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={t(lang, 'wishlist')}
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="tabular-nums text-[11px] font-bold text-[#E87500] dark:text-[#FFA238]">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="relative min-h-[40px] px-3 py-1.5 rounded-lg bg-[#172D45] dark:bg-[#19324E] hover:bg-[#172D45]/90 dark:hover:bg-[#214063] text-white flex items-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            aria-label={t(lang, 'cart')}
          >
            <ShoppingCart className="w-4 h-4 text-[#F7941D]" />
            <span className="hidden sm:inline">{t(lang, 'cart')}</span>
            <span className="tabular-nums bg-[#F7941D] text-white text-xs font-bold px-1.5 py-0.5 rounded">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Search Row */}
      <div className="md:hidden px-4 pb-2.5">
        <form onSubmit={handleSearch} className="flex w-full rounded-lg border border-[#E8EBF0] dark:border-[#243850] bg-[#F7F8FA] dark:bg-[#0D1826] overflow-hidden">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(lang, 'searchPlaceholder')}
            className="flex-1 bg-transparent px-3 py-2 text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:outline-none"
          />
          <button
            type="submit"
            className="px-3.5 bg-[#F7941D] text-white flex items-center justify-center cursor-pointer"
            aria-label={t(lang, 'searchBtn')}
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Desktop Horizontal Main Navigation */}
      <nav className="hidden lg:block bg-[#172D45] text-white">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-6 overflow-x-auto">
            {navLinks.map((item) => {
              const isActive =
                item.path === '/'
                  ? currentPath === '/' && !route.includes('?')
                  : route === item.path || (item.path !== '/shop' && currentPath === item.path);

              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`py-3 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'border-[#F7941D] text-[#F7941D]'
                      : 'border-transparent text-white/90 hover:text-white hover:border-white/40'
                  }`}
                >
                  {item.path === '/live-tv' && (
                    <Radio className={`w-3.5 h-3.5 ${item.isLive ? 'text-[#F7941D]' : 'text-white/70'}`} />
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/about')}
              className={`py-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                currentPath === '/about' ? 'text-[#F7941D]' : 'text-white/75 hover:text-white'
              }`}
            >
              {t(lang, 'navAbout')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className={`py-1.5 px-3 rounded text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                currentPath.startsWith('/admin')
                  ? 'bg-[#F7941D] text-white'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {t(lang, 'navAdmin')}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white dark:bg-[#111E2F] h-full flex flex-col justify-between p-5 overflow-y-auto shadow-xl border-r border-[#E8EBF0] dark:border-[#243850]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E8EBF0] dark:border-[#243850]">
                <BrandLogo logoDataUrl={siteSettings?.logo_data_url} compact />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-10 h-10 flex items-center justify-center rounded-lg text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-4 flex flex-col gap-1">
                {navLinks.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      navigate(item.path);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-3 rounded-lg text-sm font-semibold flex items-center justify-between cursor-pointer ${
                      route === item.path
                        ? 'bg-[#F7941D]/10 text-[#E87500] dark:text-[#FFA238]'
                        : 'text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.path === '/live-tv' && (
                      <span className="text-xs font-medium text-[#E87500] dark:text-[#FFA238]">TV</span>
                    )}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    navigate('/categories');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-3 rounded-lg text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] cursor-pointer"
                >
                  {t(lang, 'viewAllCategories')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/about');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-3 rounded-lg text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] cursor-pointer"
                >
                  {t(lang, 'navAbout')}
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8EBF0] dark:border-[#243850] flex flex-col gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="w-full py-2.5 px-4 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-[#172D45] dark:text-[#F1F5F9] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer hover:border-[#F7941D]"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-[#F7941D]" />
                    <span>{t(lang, 'themeLight')}</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-[#F7941D]" />
                    <span>{t(lang, 'themeDark')}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate('/admin');
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#172D45] dark:bg-[#19324E] text-white text-sm font-semibold text-center cursor-pointer"
              >
                {t(lang, 'navAdmin')}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
