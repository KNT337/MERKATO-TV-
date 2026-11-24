import { CalendarClock, Tv } from 'lucide-react';
import React from 'react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';

export const DealsPage: React.FC = () => {
  const { lang, products, navigate } = useStore();

  const deals = products.filter(
    (p) => p.is_deal || (p.original_price_etb && p.original_price_etb > p.price_etb)
  );
  const tvOffers = deals.filter((p) => p.is_tv_featured);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="bg-[#172D45] text-white rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F7941D] mb-2">
            <CalendarClock className="w-4 h-4" />
            <span>{lang === 'am' ? 'የተረጋገጡ ልዩ ቅናሾች' : 'Verified Special Offers'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold">{t(lang, 'navDeals')}</h1>
          <p className="text-sm sm:text-base text-white/85 mt-2">
            {lang === 'am'
              ? 'በቴሌቪዥን የቀረቡ ልዩ ቅናሾችን እና የተመረጡ ምርቶችን በቀጥታ በኢትዮጵያ ብር ይሸምቱ።'
              : 'Shop genuine discounted items and television broadcast specials with clear original and discounted ETB pricing.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/live-tv')}
          className="px-5 py-3 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold inline-flex items-center gap-2 self-start md:self-auto shrink-0 cursor-pointer"
        >
          <Tv className="w-4 h-4" />
          <span>{t(lang, 'watchLiveTv')}</span>
        </button>
      </div>

      {tvOffers.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-[#172D45] dark:text-[#F1F5F9] mb-4">
            {lang === 'am' ? 'የቲቪ ልዩ ቅናሾች' : 'TV-Featured Deals'}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {tvOffers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-xl font-bold text-[#172D45] dark:text-[#F1F5F9] mb-4">
          {lang === 'am' ? 'ሁሉም ቅናሽ ያላቸው ምርቶች' : 'All Discounted Products'}
        </h2>
        {deals.length === 0 ? (
          <div className="p-10 bg-[#F7F8FA] dark:bg-[#111E2F] rounded-xl border border-[#E8EBF0] dark:border-[#243850] text-center text-sm text-[#6B7280] dark:text-[#94A3B8]">
            {lang === 'am' ? 'በአሁኑ ጊዜ የቀረቡ ቅናሾች የሉም።' : 'No active promotional discounts right now.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {deals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
