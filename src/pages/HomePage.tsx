import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Headphones,
  QrCode,
  Radio,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Tv,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { CategoryIcon } from '../components/CategoryIcon';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { formatETB, getDiscountPercent, getProductTitle } from '../utils/format';

export const HomePage: React.FC = () => {
  const { lang, categories, products, heroSlides, navigate, loading } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const activeSlide = heroSlides[slideIdx] || heroSlides[0];
  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 4);
  const bestSellers = products.filter((p) => p.is_bestseller).slice(0, 4);
  const tvFeatured = products.filter((p) => p.is_tv_featured).slice(0, 4);
  const dealProducts = products.filter((p) => p.is_deal && p.original_price_etb).slice(0, 3);

  const benefits = [
    { icon: ShieldCheck, title: t(lang, 'benefit1Title'), desc: t(lang, 'benefit1Desc') },
    { icon: CreditCard, title: t(lang, 'benefit2Title'), desc: t(lang, 'benefit2Desc') },
    { icon: Truck, title: t(lang, 'benefit3Title'), desc: t(lang, 'benefit3Desc') },
    { icon: Headphones, title: t(lang, 'benefit4Title'), desc: t(lang, 'benefit4Desc') },
  ];

  const howSteps = [
    { icon: Tv, title: t(lang, 'step1Title'), desc: t(lang, 'step1Desc') },
    { icon: ShoppingBag, title: t(lang, 'step2Title'), desc: t(lang, 'step2Desc') },
    { icon: QrCode, title: t(lang, 'step3Title'), desc: t(lang, 'step3Desc') },
    { icon: Truck, title: t(lang, 'step4Title'), desc: t(lang, 'step4Desc') },
  ];

  return (
    <main className="bg-white dark:bg-[#0B1522] transition-colors duration-200">
      {/* Top Section: Left Browse Categories Sidebar + Right Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Sidebar: Browse Categories */}
          <aside className="hidden lg:flex lg:col-span-3 flex-col bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-[#172D45] text-white text-sm font-bold flex items-center justify-between">
              <span>{t(lang, 'browseCategories')}</span>
              <span className="text-xs font-semibold text-[#F7941D]">{categories.length}</span>
            </div>
            <div className="flex-1 divide-y divide-[#E8EBF0]/60 dark:divide-[#243850]">
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => navigate(`/shop?category=${cat.slug}`)}
                  className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#202633] dark:text-[#DCE4EE] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] hover:text-[#E87500] dark:hover:text-[#FFA238] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <CategoryIcon name={cat.icon} className="w-4 h-4 text-[#F7941D] shrink-0" />
                    <span className="truncate">{lang === 'am' ? cat.name_am : cat.name_en}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#94A3B8] shrink-0" />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate('/categories')}
              className="px-4 py-3 bg-[#F7F8FA] dark:bg-[#16263A] border-t border-[#E8EBF0] dark:border-[#243850] text-xs font-bold text-[#E87500] dark:text-[#FFA238] hover:bg-[#F7941D]/10 text-center transition-colors cursor-pointer"
            >
              {t(lang, 'viewAllCategories')}
            </button>
          </aside>

          {/* Hero Banner Carousel */}
          <div className="lg:col-span-9 relative rounded-xl overflow-hidden border border-[#E8EBF0] dark:border-[#243850] bg-[#172D45] min-h-[340px] sm:min-h-[420px] flex items-stretch">
            {activeSlide ? (
              <>
                <SafeImage
                  src={activeSlide.image}
                  alt={lang === 'am' ? activeSlide.title_am : activeSlide.title_en}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#172D45]/95 via-[#172D45]/75 to-[#172D45]/25" />

                <div className="relative z-10 p-6 sm:p-10 lg:p-12 flex flex-col justify-center max-w-xl text-white">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F7941D] mb-3">
                    <Radio className="w-4 h-4" />
                    <span>{lang === 'am' ? activeSlide.badge_am : activeSlide.badge_en}</span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
                    {lang === 'am' ? activeSlide.title_am : activeSlide.title_en}
                  </h1>

                  <p className="mt-3 text-sm sm:text-base text-white/90 leading-relaxed">
                    {lang === 'am' ? activeSlide.subtitle_am : activeSlide.subtitle_en}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigate(activeSlide.cta_link || '/shop')}
                      className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>{lang === 'am' ? activeSlide.cta_label_am : activeSlide.cta_label_en}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('/live-tv')}
                      className="min-h-[44px] px-5 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Tv className="w-4 h-4 text-[#F7941D]" />
                      <span>{t(lang, 'watchLiveTv')}</span>
                    </button>
                  </div>
                </div>

                {heroSlides.length > 1 && (
                  <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                      className="w-9 h-9 rounded-lg bg-black/40 hover:bg-black/60 text-white flex items-center justify-center"
                      aria-label="Previous slide"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((prev) => (prev + 1) % heroSlides.length)}
                      className="w-9 h-9 rounded-lg bg-black/40 hover:bg-black/60 text-white flex items-center justify-center"
                      aria-label="Next slide"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="p-10 text-white flex items-center">Loading Merkato TV Showcase...</div>
            )}
          </div>
        </div>

        {/* Mobile Quick Categories Strip */}
        <div className="lg:hidden mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {categories.slice(0, 8).map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => navigate(`/shop?category=${cat.slug}`)}
              className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] bg-[#F7F8FA] dark:bg-[#16263A] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <CategoryIcon name={cat.icon} className="w-3.5 h-3.5 text-[#F7941D]" />
              <span>{lang === 'am' ? cat.name_am : cat.name_en}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => navigate('/categories')}
            className="px-3 py-2 rounded-lg bg-[#F7941D]/10 text-xs font-bold text-[#E87500] dark:text-[#FFA238] whitespace-nowrap shrink-0"
          >
            {t(lang, 'viewAllCategories')}
          </button>
        </div>
      </section>

      {/* Shopping Benefits Row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {benefits.map((b, idx) => {
            const Icon = b.icon;
            return (
              <div
                key={idx}
                className="bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-4 flex items-start gap-3.5"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F7941D]/15 text-[#E87500] dark:text-[#FFA238] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9]">{b.title}</h2>
                  <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1 leading-relaxed">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-xl sm:text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'shopByCategory')}</h2>
          <button
            type="button"
            onClick={() => navigate('/categories')}
            className="text-sm font-semibold text-[#E87500] dark:text-[#FFA238] hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <span>{t(lang, 'viewAll')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.slice(0, 6).map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => navigate(`/shop?category=${cat.slug}`)}
              className="group bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl overflow-hidden text-left hover:border-[#F7941D] transition-colors cursor-pointer"
            >
              <div className="aspect-[4/3] bg-[#F7F8FA] dark:bg-[#16263A] overflow-hidden">
                <SafeImage
                  src={cat.image}
                  alt={lang === 'am' ? cat.name_am : cat.name_en}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-3">
                <span className="text-xs sm:text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9] group-hover:text-[#E87500] dark:group-hover:text-[#FFA238] line-clamp-1">
                  {lang === 'am' ? cat.name_am : cat.name_en}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Today's Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-xl sm:text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'todaysFeatured')}</h2>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="text-sm font-semibold text-[#E87500] dark:text-[#FFA238] hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <span>{t(lang, 'viewAll')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 rounded-xl bg-[#F7F8FA] dark:bg-[#16263A] animate-pulse border border-[#E8EBF0] dark:border-[#243850]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Featured TV Shopping Products Banner + Grid */}
      <section className="bg-[#F7F8FA] dark:bg-[#111E2F] border-y border-[#E8EBF0] dark:border-[#243850] py-12 my-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E87500] dark:text-[#FFA238] mb-1">
                <Tv className="w-4 h-4" />
                <span>{t(lang, 'featuredOnTv')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9]">
                {t(lang, 'tvShoppingProducts')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/live-tv')}
              className="px-4 py-2 rounded-lg bg-[#172D45] dark:bg-[#19324E] hover:bg-[#172D45]/90 dark:hover:bg-[#214063] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
            >
              <Radio className="w-4 h-4 text-[#F7941D]" />
              <span>{t(lang, 'watchLiveTv')}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {tvFeatured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-xl sm:text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'bestSellers')}</h2>
          <button
            type="button"
            onClick={() => navigate('/shop?filter=bestseller')}
            className="text-sm font-semibold text-[#E87500] dark:text-[#FFA238] hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <span>{t(lang, 'viewAll')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Today's Special Offers */}
      {dealProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-xl sm:text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9]">
              {t(lang, 'todaysSpecialOffers')}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/deals')}
              className="text-sm font-semibold text-[#E87500] dark:text-[#FFA238] hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>{t(lang, 'viewAll')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {dealProducts.map((p) => {
              const disc = getDiscountPercent(p.price_etb, p.original_price_etb);
              return (
                <div
                  key={p.id}
                  onClick={() => navigate(`/product/${p.slug}`)}
                  className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] hover:border-[#F7941D] rounded-xl p-4 flex items-center gap-4 cursor-pointer transition-colors"
                >
                  <div className="w-24 h-24 rounded-lg bg-[#F7F8FA] dark:bg-[#16263A] overflow-hidden shrink-0">
                    <SafeImage
                      src={p.images[0]}
                      alt={getProductTitle(p, lang)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-[#E87500] dark:text-[#FFA238]">
                      {disc}% {lang === 'am' ? 'ቅናሽ' : 'OFF'}
                    </span>
                    <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] line-clamp-2 mt-0.5">
                      {getProductTitle(p, lang)}
                    </h3>
                    <div className="flex items-baseline gap-2 mt-1.5 tabular-nums">
                      <span className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">
                        {formatETB(p.price_etb)}
                      </span>
                      {p.original_price_etb && (
                        <span className="text-xs text-[#6B7280] dark:text-[#94A3B8] line-through">
                          {formatETB(p.original_price_etb)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* How Merkato TV Shopping Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-2xl p-6 sm:p-10">
          <div className="max-w-2xl mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9]">
              {t(lang, 'howItWorksTitle')}
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] mt-1.5">{t(lang, 'howItWorksSubtitle')}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {howSteps.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div key={idx} className="bg-white dark:bg-[#16263A] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5">
                  <div className="w-10 h-10 rounded-lg bg-[#F7941D] text-white flex items-center justify-center mb-3.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9]">{s.title}</h3>
                  <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1.5 leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-[#E8EBF0] dark:border-[#243850] text-xs text-[#6B7280] dark:text-[#94A3B8] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              {lang === 'am'
                ? 'ማሳሰቢያ፡ በዚህ መደብር ውስጥ የሚታዩት ምርቶች የማሳያ ናሙናዎች ሲሆኑ የንግዱ ትክክለኛ ክምችት በአድሚን ዳሽቦርድ ይጨመራል።'
                : 'Catalog Notice: Current listings are demonstration products configured for the Merkato TV Shopping platform until live store inventory is added via Admin.'}
            </span>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="text-[#E87500] dark:text-[#FFA238] font-semibold hover:underline shrink-0 text-left sm:text-right cursor-pointer"
            >
              {t(lang, 'aboutUs')}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
