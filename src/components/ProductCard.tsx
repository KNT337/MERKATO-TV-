import { Heart, QrCode, ShoppingCart, Star, Tv } from 'lucide-react';
import React from 'react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { Product } from '../types';
import { formatETB, getDiscountPercent, getProductTitle } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { lang, navigate, addToCart, wishlist, toggleWishlist } = useStore();
  const discount = getDiscountPercent(product.price_etb, product.original_price_etb);
  const isWishlisted = wishlist.includes(product.id);
  const title = getProductTitle(product, lang);
  const outOfStock = product.stock <= 0;

  return (
    <article className="group bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative bg-[#F7F8FA] dark:bg-[#16263A] aspect-[4/3] overflow-hidden">
        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7941D] cursor-pointer"
          aria-label={title}
        >
          <SafeImage
            src={product.images[0]}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
            isWishlisted
              ? 'bg-[#F7941D] border-[#F7941D] text-white'
              : 'bg-white/95 dark:bg-[#111E2F]/90 border-[#E8EBF0] dark:border-[#243850] text-[#6B7280] dark:text-[#94A3B8] hover:text-[#F7941D]'
          }`}
        >
          <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#6B7280] dark:text-[#94A3B8] mb-1">
            <span className="truncate uppercase tracking-wide">{product.brand}</span>
            {product.is_tv_featured ? (
              <span className="inline-flex items-center gap-1 text-[#E87500] dark:text-[#FFA238] shrink-0">
                <Tv className="w-3 h-3" />
                <span>{lang === 'am' ? 'በቲቪ የቀረበ' : 'On Merkato TV'}</span>
              </span>
            ) : discount > 0 ? (
              <span className="text-[#E87500] dark:text-[#FFA238] font-semibold shrink-0">-{discount}%</span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => navigate(`/product/${product.slug}`)}
            className="text-left w-full focus-visible:outline-none cursor-pointer"
          >
            <h3 className="text-sm sm:text-[15px] font-semibold text-[#172D45] dark:text-[#F1F5F9] leading-snug line-clamp-2 group-hover:text-[#E87500] dark:group-hover:text-[#FFA238] transition-colors">
              {title}
            </h3>
          </button>

          <div className="flex items-center gap-1.5 mt-1.5 text-xs text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
            <Star className="w-3.5 h-3.5 text-[#F7941D] fill-[#F7941D]" />
            <span className="font-medium text-[#202633] dark:text-[#DCE4EE]">{product.rating.toFixed(1)}</span>
            <span aria-hidden="true">·</span>
            <span>{outOfStock ? t(lang, 'outOfStock') : t(lang, 'inStock')}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-[#E8EBF0]/70 dark:border-[#243850]">
          <div className="flex items-baseline gap-2 mb-2.5 tabular-nums">
            <span className="text-base sm:text-[17px] font-bold text-[#172D45] dark:text-[#F1F5F9]">
              {formatETB(product.price_etb)}
            </span>
            {product.original_price_etb && product.original_price_etb > product.price_etb && (
              <span className="text-xs text-[#6B7280] dark:text-[#94A3B8] line-through">
                {formatETB(product.original_price_etb)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, 1)}
              className={`flex-1 min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                outOfStock
                  ? 'bg-[#E8EBF0] dark:bg-[#1B2E46] text-[#6B7280] dark:text-[#94A3B8] cursor-not-allowed'
                  : 'bg-[#F7941D] hover:bg-[#E87500] text-white cursor-pointer'
              }`}
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>{outOfStock ? t(lang, 'outOfStock') : t(lang, 'addToCart')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/product/${product.slug}#qr`)}
              title="View Product QR Code"
              aria-label="View Product QR Code"
              className="min-h-[40px] w-10 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] hover:text-[#E87500] dark:hover:text-[#FFA238] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
