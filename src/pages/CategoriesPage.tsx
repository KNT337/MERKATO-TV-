import { ArrowRight } from 'lucide-react';
import React from 'react';
import { CategoryIcon } from '../components/CategoryIcon';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';

export const CategoriesPage: React.FC = () => {
  const { lang, categories, products, navigate } = useStore();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="pb-5 border-b border-[#E8EBF0] dark:border-[#243850] mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'shopByCategory')}</h1>
        <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] mt-1">
          {lang === 'am'
            ? 'በመርካቶ ቲቪ ገበያ የሚቀርቡትን ሁሉንም የምርት ምድቦች ይመልከቱ።'
            : 'Explore all product departments available across Merkato TV Shopping.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {categories.map((cat) => {
          const count = products.filter((p) => p.category_slug === cat.slug).length;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => navigate(`/shop?category=${cat.slug}`)}
              className="group bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] hover:border-[#F7941D] rounded-xl overflow-hidden text-left transition-all cursor-pointer"
            >
              <div className="aspect-[16/10] bg-[#F7F8FA] dark:bg-[#16263A] overflow-hidden">
                <SafeImage
                  src={cat.image}
                  alt={lang === 'am' ? cat.name_am : cat.name_en}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[#172D45] dark:text-[#F1F5F9] font-bold text-sm group-hover:text-[#E87500] dark:group-hover:text-[#FFA238]">
                    <CategoryIcon name={cat.icon} className="w-4 h-4 text-[#F7941D] shrink-0" />
                    <span className="truncate">{lang === 'am' ? cat.name_am : cat.name_en}</span>
                  </div>
                  <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1 tabular-nums">
                    {count} {lang === 'am' ? 'ምርቶች' : 'items'}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#6B7280] dark:text-[#94A3B8] group-hover:text-[#E87500] dark:group-hover:text-[#FFA238] shrink-0" />
              </div>
            </button>
          );
        })}
      </div>
    </main>
  );
};
