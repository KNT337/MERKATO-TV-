import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import React from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { formatETB, getProductTitle } from '../utils/format';

export const CartPage: React.FC = () => {
  const { lang, cart, updateCartQty, removeFromCart, navigate, siteSettings } = useStore();

  const subtotal = cart.reduce((acc, item) => acc + item.product.price_etb * item.quantity, 0);
  const defaultZone = siteSettings?.delivery_zones.find((z) => z.active);
  const estimatedFee = cart.length > 0 ? defaultZone?.fee_etb ?? 150 : 0;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="pb-5 border-b border-[#E8EBF0] dark:border-[#243850] mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'cart')}</h1>
      </div>

      {cart.length === 0 ? (
        <div className="bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-2xl p-12 text-center">
          <ShoppingBag className="w-14 h-14 text-[#6B7280]/40 dark:text-[#94A3B8]/40 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">
            {lang === 'am' ? 'የግዢ ጋሪዎ ባዶ ነው።' : 'Your shopping cart is empty'}
          </h2>
          <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] mt-1">
            {lang === 'am'
              ? 'በመርካቶ ቲቪ የሚቀርቡ ምርቶችን በመመልከት ወደ ጋሪዎ ይጨምሩ።'
              : 'Explore products demonstrated on Merkato TV and add items to your cart.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-5 px-6 py-3 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer"
          >
            {t(lang, 'continueShopping')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl divide-y divide-[#E8EBF0] dark:divide-[#243850]">
            {cart.map((item) => {
              const title = getProductTitle(item.product, lang);
              return (
                <div
                  key={`${item.product.id}-${item.selectedColor || ''}-${item.selectedSize || ''}`}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <div className="w-24 h-20 rounded-lg bg-[#F7F8FA] dark:bg-[#16263A] overflow-hidden border border-[#E8EBF0] dark:border-[#243850] shrink-0">
                    <SafeImage src={item.product.images[0]} alt={title} className="w-full h-full object-cover" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${item.product.slug}`)}
                      className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9] hover:text-[#E87500] dark:hover:text-[#FFA238] text-left"
                    >
                      {title}
                    </button>
                    <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                      SKU: {item.product.sku}
                      {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                      {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                    </p>
                    <div className="text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9] mt-1 tabular-nums">
                      {formatETB(item.product.price_etb)} {lang === 'am' ? 'በአንዱ' : 'each'}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center border border-[#E8EBF0] dark:border-[#243850] rounded-lg bg-white dark:bg-[#0D1826]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(item.product.id, item.quantity - 1, item.selectedColor, item.selectedSize)
                        }
                        className="w-9 h-9 flex items-center justify-center text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46]"
                        aria-label="Decrease"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold tabular-nums text-[#172D45] dark:text-[#F1F5F9]">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(item.product.id, item.quantity + 1, item.selectedColor, item.selectedSize)
                        }
                        className="w-9 h-9 flex items-center justify-center text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46]"
                        aria-label="Increase"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-right min-w-[100px] tabular-nums">
                      <div className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">
                        {formatETB(item.product.price_etb * item.quantity)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product.id, item.selectedColor, item.selectedSize)}
                      className="p-2 text-[#6B7280] dark:text-[#94A3B8] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                      aria-label="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">
              {lang === 'am' ? 'የትዕዛዝ ማጠቃለያ' : 'Order Summary'}
            </h2>

            <div className="space-y-2.5 text-sm border-b border-[#E8EBF0] dark:border-[#243850] pb-4 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#6B7280] dark:text-[#94A3B8]">{t(lang, 'subtotal')}</span>
                <span className="font-semibold text-[#172D45] dark:text-[#F1F5F9]">{formatETB(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280] dark:text-[#94A3B8]">
                  {t(lang, 'deliveryFee')} ({lang === 'am' ? 'ግምት' : 'from'})
                </span>
                <span className="font-semibold text-[#172D45] dark:text-[#F1F5F9]">{formatETB(estimatedFee)}</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline tabular-nums">
              <span className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'total')}</span>
              <span className="text-2xl font-bold text-[#E87500] dark:text-[#FFA238]">{formatETB(subtotal + estimatedFee)}</span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full min-h-[44px] py-3 px-4 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t(lang, 'proceedToCheckout')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="w-full py-2.5 px-4 rounded-lg border border-[#E8EBF0] dark:border-[#243850] bg-white dark:bg-[#16263A] text-[#172D45] dark:text-[#F1F5F9] text-sm font-semibold hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] cursor-pointer"
            >
              {t(lang, 'continueShopping')}
            </button>
          </aside>
        </div>
      )}
    </main>
  );
};
