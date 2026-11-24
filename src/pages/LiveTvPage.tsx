import { Calendar, Clock, Play, Radio, ShoppingCart, Tv, UserCheck } from 'lucide-react';
import React from 'react';
import { HLSPlayer } from '../components/HLSPlayer';
import { ProductQRPanel } from '../components/ProductQRPanel';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { formatETB, getProductTitle } from '../utils/format';

export const LiveTvPage: React.FC = () => {
  const { lang, tvSettings, products, addToCart, navigate } = useStore();

  const featuredProduct =
    products.find((p) => p.id === tvSettings?.featured_product_id) ||
    products.find((p) => p.is_tv_featured) ||
    products[0];

  const programTitle =
    lang === 'am'
      ? tvSettings?.program_title_am || 'መርካቶ ቲቪ የቀጥታ ግብይት'
      : tvSettings?.program_title_en || 'Merkato TV Live Shopping Showcase';

  const handleBuyNow = () => {
    if (!featuredProduct) return;
    addToCart(featuredProduct, 1);
    navigate('/checkout');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Top Broadcast Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8EBF0] dark:border-[#243850]">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E87500] dark:text-[#FFA238]">
            <Radio className="w-4 h-4" />
            <span>
              {tvSettings?.is_live
                ? lang === 'am'
                  ? 'ቀጥታ ስርጭት · LIVE'
                  : 'LIVE BROADCAST'
                : lang === 'am'
                  ? 'መርካቶ ቲቪ ገበያ ቻናል'
                  : 'Merkato TV Shopping Channel'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#172D45] dark:text-[#F1F5F9] mt-1">{programTitle}</h1>
          {tvSettings?.presenter_name && (
            <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] mt-1 inline-flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[#F7941D]" />
              <span>
                {lang === 'am' ? 'አቅራቢ፡ ' : 'Presenter: '}
                <strong className="text-[#172D45] dark:text-[#F1F5F9]">{tvSettings.presenter_name}</strong>
                {tvSettings.presenter_title ? ` · ${tvSettings.presenter_title}` : ''}
              </span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-4 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] hover:text-[#E87500] dark:hover:text-[#FFA238] self-start sm:self-auto cursor-pointer"
        >
          {t(lang, 'navShop')}
        </button>
      </div>

      {/* Main Split: Video Player Left + Live Product Demonstration & QR Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <HLSPlayer
            streamUrl={tvSettings?.stream_url || ''}
            isLive={Boolean(tvSettings?.is_live)}
            programTitle={programTitle}
            presenterName={tvSettings?.presenter_name || ''}
            lang={lang}
            poster={featuredProduct?.images[0]}
          />

          {/* Upcoming Program Schedule */}
          <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-[#F7941D]" />
              <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">
                {lang === 'am' ? 'የዛሬ የቲቪ ፕሮግራም መርሃ ግብር' : 'Upcoming Program Schedule'}
              </h2>
            </div>

            <div className="divide-y divide-[#E8EBF0] dark:divide-[#243850]">
              {(tvSettings?.schedule || []).map((item) => (
                <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-start sm:items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#E87500] dark:text-[#FFA238] bg-[#F7941D]/10 px-2.5 py-1 rounded shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      {item.time_label}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9]">
                        {lang === 'am' ? item.title_am : item.title_en}
                      </div>
                      <div className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
                        {lang === 'am' ? 'አቅራቢ፡ ' : 'Host: '}
                        {item.presenter}
                      </div>
                    </div>
                  </div>
                  {item.product_slug && (
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${item.product_slug}`)}
                      className="text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:text-[#E87500] dark:hover:text-[#FFA238] underline self-start sm:self-center cursor-pointer"
                    >
                      {lang === 'am' ? 'ምርቱን ይመልከቱ' : 'Preview Product'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Demonstrated Product Panel */}
        <aside className="lg:col-span-4 space-y-5">
          {featuredProduct ? (
            <>
              <div className="bg-white dark:bg-[#111E2F] border-2 border-[#F7941D] rounded-xl overflow-hidden">
                <div className="bg-[#F7941D] text-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Tv className="w-4 h-4" />
                    <span>{lang === 'am' ? 'አሁን በቲቪ የሚታይ ምርት' : 'Demonstrated Now on TV'}</span>
                  </span>
                  <span className="font-mono">{featuredProduct.sku}</span>
                </div>

                <div className="p-4 space-y-4">
                  <div className="aspect-[4/3] bg-[#F7F8FA] dark:bg-[#16263A] rounded-lg overflow-hidden border border-[#E8EBF0] dark:border-[#243850]">
                    <SafeImage
                      src={featuredProduct.images[0]}
                      alt={getProductTitle(featuredProduct, lang)}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${featuredProduct.slug}`)}
                      className="text-left text-lg font-bold text-[#172D45] dark:text-[#F1F5F9] hover:text-[#E87500] dark:hover:text-[#FFA238]"
                    >
                      {getProductTitle(featuredProduct, lang)}
                    </button>
                    <div className="flex items-baseline gap-2 mt-1 tabular-nums">
                      <span className="text-2xl font-bold text-[#E87500] dark:text-[#FFA238]">
                        {formatETB(featuredProduct.price_etb)}
                      </span>
                      {featuredProduct.original_price_etb && (
                        <span className="text-sm text-[#6B7280] dark:text-[#94A3B8] line-through">
                          {formatETB(featuredProduct.original_price_etb)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-2 line-clamp-3 leading-relaxed">
                      {lang === 'am' ? featuredProduct.description_am : featuredProduct.description_en}
                    </p>
                  </div>

                  <div className="text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9]">
                    {featuredProduct.stock > 0
                      ? `${t(lang, 'inStock')} (${featuredProduct.stock} available)`
                      : t(lang, 'outOfStock')}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={featuredProduct.stock <= 0}
                      onClick={handleBuyNow}
                      className="min-h-[44px] px-3 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer disabled:opacity-50"
                    >
                      {t(lang, 'buyNow')}
                    </button>
                    <button
                      type="button"
                      disabled={featuredProduct.stock <= 0}
                      onClick={() => addToCart(featuredProduct, 1)}
                      className="min-h-[44px] px-3 py-2.5 rounded-lg bg-[#172D45] dark:bg-[#19324E] hover:bg-[#172D45]/90 dark:hover:bg-[#214063] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{t(lang, 'addToCart')}</span>
                    </button>
                  </div>
                </div>
              </div>

              <ProductQRPanel product={featuredProduct} compact showAdminExports={false} />
            </>
          ) : (
            <div className="p-6 bg-[#F7F8FA] dark:bg-[#111E2F] rounded-xl border border-[#E8EBF0] dark:border-[#243850] text-sm text-[#6B7280] dark:text-[#94A3B8]">
              No featured product selected for Live TV yet.
            </div>
          )}
        </aside>
      </div>

      {/* Previously Broadcast Programs */}
      <section>
        <h2 className="text-xl font-bold text-[#172D45] dark:text-[#F1F5F9] mb-4">
          {lang === 'am' ? 'ቀደም ሲል የተላለፉ የግብይት ፕሮግራሞች' : 'Previously Broadcast Shopping Programs'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(tvSettings?.recorded_programs || []).map((rec) => (
            <div
              key={rec.id}
              className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-video bg-[#172D45]">
                <SafeImage src={rec.thumbnail} alt={rec.title_en} className="w-full h-full object-cover opacity-90" />
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/75 text-white text-xs font-mono">
                  {rec.duration}
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
                    {rec.broadcast_date} · {rec.presenter}
                  </div>
                  <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mt-1">
                    {lang === 'am' ? rec.title_am : rec.title_en}
                  </h3>
                </div>
                <div className="mt-3 pt-3 border-t border-[#E8EBF0] dark:border-[#243850] flex items-center justify-between">
                  {rec.product_slug ? (
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${rec.product_slug}`)}
                      className="text-xs font-bold text-[#E87500] dark:text-[#FFA238] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{lang === 'am' ? 'የቀረበውን ምርት ይግዙ' : 'Shop Featured Product'}</span>
                    </button>
                  ) : (
                    <span className="text-xs text-[#6B7280] dark:text-[#94A3B8]">Broadcast archive</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
