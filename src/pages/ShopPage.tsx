import { Filter, Search, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';

export const ShopPage: React.FC = () => {
  const { lang, route, categories, products, navigate } = useStore();

  const searchParams = useMemo(() => {
    const queryStr = route.includes('?') ? route.split('?')[1] : '';
    return new URLSearchParams(queryStr);
  }, [route]);

  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialFilter = searchParams.get('filter') || '';
  const initialSort = searchParams.get('sort') || 'featured';

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(60000);
  const [sortBy, setSortBy] = useState(initialSort);
  const [visibleCount, setVisibleCount] = useState(12);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params if route changes via top navigation
  React.useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'all');
    setQuery(searchParams.get('q') || '');
    setSortBy(searchParams.get('sort') || 'featured');
  }, [searchParams]);

  const brands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.brand));
    return Array.from(set).sort();
  }, [products]);

  const filtered = useMemo(() => {
    let list = [...products];
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name_en.toLowerCase().includes(q) ||
          p.name_am.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category_slug === selectedCategory);
    }
    if (selectedBrand !== 'all') {
      list = list.filter((p) => p.brand === selectedBrand);
    }
    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }
    if (initialFilter === 'bestseller') {
      list = list.filter((p) => p.is_bestseller);
    }
    list = list.filter((p) => p.price_etb <= maxPrice);

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price_etb - b.price_etb);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price_etb - a.price_etb);
        break;
      case 'newest':
        list.sort((a, b) => b.id - a.id);
        break;
      default:
        list.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
        break;
    }

    return list;
  }, [products, query, selectedCategory, selectedBrand, inStockOnly, maxPrice, sortBy, initialFilter]);

  const visibleProducts = filtered.slice(0, visibleCount);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedBrand('all');
    setInStockOnly(false);
    setMaxPrice(60000);
    setSortBy('featured');
    navigate('/shop');
  };

  const FiltersPanel = (
    <div className="space-y-6">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#172D45] dark:text-[#F1F5F9] mb-2">
          {lang === 'am' ? 'ፍለጋ' : 'Search'}
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7280] dark:text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'searchPlaceholder')}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:border-[#F7941D] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#172D45] dark:text-[#F1F5F9] mb-2">
          {lang === 'am' ? 'ምድብ' : 'Category'}
        </label>
        <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#F7941D] text-white font-semibold'
                : 'text-[#202633] dark:text-[#DCE4EE] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46]'
            }`}
          >
            {lang === 'am' ? 'ሁሉም ምድቦች' : 'All Categories'}
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setSelectedCategory(c.slug)}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                selectedCategory === c.slug
                  ? 'bg-[#F7941D] text-white font-semibold'
                  : 'text-[#202633] dark:text-[#DCE4EE] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46]'
              }`}
            >
              {lang === 'am' ? c.name_am : c.name_en}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#172D45] dark:text-[#F1F5F9] mb-2">
          {lang === 'am' ? 'ብራንድ' : 'Brand'}
        </label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] text-sm bg-white dark:bg-[#0D1826] text-[#202633] dark:text-[#F1F5F9] focus:border-[#F7941D] focus:outline-none"
        >
          <option value="all">{lang === 'am' ? 'ሁሉም ብራንዶች' : 'All Brands'}</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#172D45] dark:text-[#F1F5F9] mb-2">
          <span>{lang === 'am' ? 'ከፍተኛ ዋጋ (ETB)' : 'Max Price (ETB)'}</span>
          <span className="tabular-nums text-[#E87500] dark:text-[#FFA238]">ETB {maxPrice.toLocaleString()}</span>
        </div>
        <input
          type="range"
          min={1000}
          max={60000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#F7941D]"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-[#202633] dark:text-[#DCE4EE] cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="rounded accent-[#F7941D] w-4 h-4"
        />
        <span>{lang === 'am' ? 'በመጋዘን ያሉ ብቻ' : 'In Stock Only'}</span>
      </label>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] cursor-pointer"
      >
        {lang === 'am' ? 'ማጣሪያዎችን አጽዳ' : 'Reset Filters'}
      </button>
    </div>
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E8EBF0] dark:border-[#243850] mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#172D45] dark:text-[#F1F5F9]">
            {initialFilter === 'bestseller'
              ? t(lang, 'bestSellers')
              : t(lang, 'navShop')}
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] mt-1 tabular-nums">
            {filtered.length} {lang === 'am' ? 'ምርቶች ተገኝተዋል' : 'products found'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden px-3.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] bg-white dark:bg-[#111E2F] text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9] inline-flex items-center gap-1.5"
          >
            <Filter className="w-4 h-4 text-[#F7941D]" />
            <span>{lang === 'am' ? 'ማጣሪያ' : 'Filters'}</span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="px-3.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm font-medium text-[#172D45] dark:text-[#F1F5F9] focus:border-[#F7941D] focus:outline-none"
          >
            <option value="featured">{lang === 'am' ? 'ተመራጭ ምርቶች' : 'Sort: Featured'}</option>
            <option value="newest">{lang === 'am' ? 'አዲስ የገቡ' : 'Sort: Newest'}</option>
            <option value="price-asc">{lang === 'am' ? 'ዋጋ፡ ከዝቅተኛ ወደ ከፍተኛ' : 'Price: Low to High'}</option>
            <option value="price-desc">{lang === 'am' ? 'ዋጋ፡ ከከፍተኛ ወደ ዝቅተኛ' : 'Price: High to Low'}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 sticky top-28">
            {FiltersPanel}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {visibleProducts.length === 0 ? (
            <div className="bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-12 text-center">
              <p className="text-base font-semibold text-[#172D45] dark:text-[#F1F5F9]">
                {lang === 'am' ? 'ምንም ተዛማጅ ምርት አልተገኘም።' : 'No products matched your filters.'}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 px-5 py-2.5 rounded-lg bg-[#F7941D] text-white text-sm font-semibold hover:bg-[#E87500] cursor-pointer"
              >
                {lang === 'am' ? 'ሁሉንም ምርቶች አሳይ' : 'Show All Products'}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
                {visibleProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {visibleCount < filtered.length && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="px-6 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#243850] bg-white dark:bg-[#111E2F] hover:border-[#F7941D] text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9] cursor-pointer"
                  >
                    {lang === 'am' ? 'ተጨማሪ ምርቶችን ጫን' : 'Load More Products'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white dark:bg-[#111E2F] border-r border-[#E8EBF0] dark:border-[#243850] h-full p-5 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E8EBF0] dark:border-[#243850]">
              <h2 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="text-[#172D45] dark:text-[#F1F5F9]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FiltersPanel}
          </div>
        </div>
      )}
    </main>
  );
};
