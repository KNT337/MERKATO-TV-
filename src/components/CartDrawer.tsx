import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import React from 'react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { formatETB, getProductTitle } from '../utils/format';
import { SafeImage } from './SafeImage';

export const CartDrawer: React.FC = () => {
  const {
    lang,
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
    navigate,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.product.price_etb * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40"
        onClick={() => setCartDrawerOpen(false)}
      />
      <aside className="relative w-full max-w-md bg-white dark:bg-[#111E2F] h-full flex flex-col shadow-2xl border-l border-[#E8EBF0] dark:border-[#243850]">
        <div className="px-5 py-4 border-b border-[#E8EBF0] dark:border-[#243850] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#F7941D]" />
            <h2 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">
              {t(lang, 'cart')} ({cart.reduce((a, b) => a + b.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#6B7280] dark:text-[#94A3B8] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] hover:text-[#172D45] dark:hover:text-white cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-12 h-12 text-[#E8EBF0] dark:text-[#243850] mx-auto mb-3" />
              <p className="text-sm font-medium text-[#6B7280] dark:text-[#94A3B8] mb-4">
                {lang === 'am' ? 'የግዢ ጋሪዎ ባዶ ነው።' : 'Your shopping cart is empty.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/shop');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#F7941D] text-white text-sm font-semibold hover:bg-[#E87500] cursor-pointer"
              >
                {t(lang, 'shopNow')}
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const title = getProductTitle(item.product, lang);
              return (
                <div
                  key={`${item.product.id}-${item.selectedColor || ''}-${item.selectedSize || ''}`}
                  className="flex gap-3 pb-4 border-b border-[#E8EBF0] dark:border-[#243850]"
                >
                  <div className="w-20 h-20 rounded-lg bg-[#F7F8FA] dark:bg-[#16263A] overflow-hidden shrink-0 border border-[#E8EBF0] dark:border-[#243850]">
                    <SafeImage src={item.product.images[0]} alt={title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setCartDrawerOpen(false);
                        navigate(`/product/${item.product.slug}`);
                      }}
                      className="text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:text-[#E87500] dark:hover:text-[#FFA238] text-left line-clamp-2 cursor-pointer"
                    >
                      {title}
                    </button>
                    {(item.selectedColor || item.selectedSize) && (
                      <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                        {[item.selectedColor, item.selectedSize].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <div className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mt-1 tabular-nums">
                      {formatETB(item.product.price_etb)}
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="inline-flex items-center border border-[#E8EBF0] dark:border-[#243850] rounded-lg">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.product.id, item.quantity - 1, item.selectedColor, item.selectedSize)
                          }
                          className="w-8 h-8 flex items-center justify-center text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.product.id, item.quantity + 1, item.selectedColor, item.selectedSize)
                          }
                          className="w-8 h-8 flex items-center justify-center text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.selectedColor, item.selectedSize)}
                        className="p-1.5 text-[#6B7280] dark:text-[#94A3B8] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-[#E8EBF0] dark:border-[#243850] bg-[#F7F8FA] dark:bg-[#16263A] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6B7280] dark:text-[#94A3B8] font-medium">{t(lang, 'subtotal')}</span>
              <span className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9] tabular-nums">{formatETB(subtotal)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/cart');
                }}
                className="py-2.5 px-3 rounded-lg border border-[#E8EBF0] dark:border-[#243850] bg-white dark:bg-[#111E2F] text-[#172D45] dark:text-[#F1F5F9] text-sm font-semibold hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] cursor-pointer"
              >
                {lang === 'am' ? 'ጋሪውን ይመልከቱ' : 'View Full Cart'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="py-2.5 px-3 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-semibold cursor-pointer"
              >
                {t(lang, 'proceedToCheckout')}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
