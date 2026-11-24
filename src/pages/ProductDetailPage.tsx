import {
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Tv,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { ProductQRPanel } from '../components/ProductQRPanel';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { Product, Review } from '../types';
import { formatETB, getDiscountPercent, getProductTitle } from '../utils/format';

interface ProductDetailPageProps {
  slug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug }) => {
  const { lang, route, products, addToCart, wishlist, toggleWishlist, navigate, showToast } = useStore();

  const [product, setProduct] = useState<Product | null>(() => products.find((p) => p.slug === slug) || null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);

  // Review form
  const [reviewerName, setReviewerName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const isQrScan = route.includes('qr=1');
    fetch(`/api/products/${encodeURIComponent(slug)}${isQrScan ? '?qr=1' : ''}`)
      .then(async (r) => {
        if (!r.ok) throw new Error('Product not found');
        return r.json();
      })
      .then((data) => {
        if (!active) return;
        setProduct(data.product);
        setReviews(data.reviews || []);
        setSelectedColor(data.product.colors?.[0] || '');
        setSelectedSize(data.product.sizes?.[0] || '');
        setActiveImage(0);
        document.title = `${data.product.name_en} | Merkato TV Shopping`;
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      document.title = 'Merkato TV Shopping | መርካቶ ቲቪ ገበያ';
    };
  }, [slug, route]);

  if (loading && !product) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="aspect-[4/3] bg-[#F7F8FA] dark:bg-[#16263A] rounded-xl animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-[#F7F8FA] dark:bg-[#16263A] rounded w-3/4 animate-pulse" />
            <div className="h-6 bg-[#F7F8FA] dark:bg-[#16263A] rounded w-1/3 animate-pulse" />
            <div className="h-32 bg-[#F7F8FA] dark:bg-[#16263A] rounded animate-pulse" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9]">
          {lang === 'am' ? 'ምርቱ አልተገኘም።' : 'Product not found'}
        </h1>
        <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] mt-2">
          {lang === 'am'
            ? 'የጠየቁት ምርት ሊሰረዝ ወይም ሊቀየር ይችላል።'
            : 'The requested product URL could not be located.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-6 px-6 py-2.5 rounded-lg bg-[#F7941D] text-white text-sm font-bold cursor-pointer"
        >
          {t(lang, 'navShop')}
        </button>
      </main>
    );
  }

  const title = getProductTitle(product, lang);
  const discount = getDiscountPercent(product.price_etb, product.original_price_etb);
  const isWishlisted = wishlist.includes(product.id);
  const benefits = lang === 'am' ? product.benefits_am : product.benefits_en;

  const handleBuyNow = () => {
    addToCart(product, qty, selectedColor, selectedSize);
    navigate('/checkout');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: reviewerName,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit review');
      setReviews(data.reviews);
      setProduct({ ...product, rating: data.rating, review_count: data.review_count });
      setReviewerName('');
      setReviewComment('');
      showToast(lang === 'am' ? 'ግምገማዎ ተመዝግቧል።' : 'Thank you! Your review has been posted.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error posting review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#6B7280] dark:text-[#94A3B8] flex items-center gap-2 flex-wrap">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#172D45] dark:hover:text-white cursor-pointer">
          {t(lang, 'navHome')}
        </button>
        <span>/</span>
        <button
          type="button"
          onClick={() => navigate(`/shop?category=${product.category_slug}`)}
          className="hover:text-[#172D45] dark:hover:text-white capitalize cursor-pointer"
        >
          {product.category_slug.replace('-', ' ')}
        </button>
        <span>/</span>
        <span className="text-[#172D45] dark:text-[#F1F5F9] font-medium truncate">{title}</span>
      </nav>

      {/* Main Split: Left Gallery + Right Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] bg-[#F7F8FA] dark:bg-[#16263A] rounded-xl overflow-hidden border border-[#E8EBF0] dark:border-[#243850]">
            <SafeImage
              src={product.images[activeImage] || product.images[0]}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-16 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                    activeImage === i ? 'border-[#F7941D]' : 'border-[#E8EBF0] dark:border-[#243850]'
                  }`}
                >
                  <SafeImage src={img} alt={`${title} ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* QR Code Preview right under gallery on desktop */}
          <ProductQRPanel product={product} />
        </div>

        {/* Purchase Info */}
        <div className="lg:col-span-6 space-y-5">
          {product.is_tv_featured && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F7941D]/10 text-[#E87500] dark:text-[#FFA238] text-xs font-bold">
              <Tv className="w-4 h-4" />
              <span>
                {t(lang, 'featuredOnTv')}
                {product.tv_program_note ? ` · ${product.tv_program_note}` : ''}
              </span>
            </div>
          )}

          <div>
            <div className="text-xs font-semibold text-[#6B7280] dark:text-[#94A3B8] uppercase tracking-wider">
              {product.brand} · SKU: {product.sku}
              {product.is_demo ? ` · ${t(lang, 'demoProductNote')}` : ''}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#172D45] dark:text-[#F1F5F9] mt-1">{title}</h1>
            {lang === 'en' && product.name_am && (
              <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] mt-1">{product.name_am}</p>
            )}
          </div>

          <div className="flex items-center gap-3 text-sm tabular-nums">
            <div className="inline-flex items-center gap-1 font-semibold text-[#172D45] dark:text-[#F1F5F9]">
              <Star className="w-4 h-4 text-[#F7941D] fill-[#F7941D]" />
              <span>{product.rating.toFixed(1)}</span>
            </div>
            <span className="text-[#6B7280] dark:text-[#94A3B8]">·</span>
            <span className="text-[#6B7280] dark:text-[#94A3B8]">
              {product.review_count} {lang === 'am' ? 'ግምገማዎች' : 'reviews'}
            </span>
            <span className="text-[#6B7280] dark:text-[#94A3B8]">·</span>
            <span className={product.stock > 0 ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-red-600 dark:text-red-400 font-semibold'}>
              {product.stock > 0 ? `${t(lang, 'inStock')} (${product.stock})` : t(lang, 'outOfStock')}
            </span>
          </div>

          {/* Price */}
          <div className="p-4 bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl flex items-baseline gap-3 tabular-nums">
            <span className="text-3xl font-bold text-[#172D45] dark:text-[#F1F5F9]">{formatETB(product.price_etb)}</span>
            {product.original_price_etb && product.original_price_etb > product.price_etb && (
              <>
                <span className="text-base text-[#6B7280] dark:text-[#94A3B8] line-through">
                  {formatETB(product.original_price_etb)}
                </span>
                <span className="text-xs font-bold text-[#E87500] dark:text-[#FFA238]">
                  Save {discount}%
                </span>
              </>
            )}
          </div>

          <p className="text-sm sm:text-base text-[#202633] dark:text-[#DCE4EE] leading-relaxed">
            {lang === 'am' ? product.description_am : product.description_en}
          </p>

          {/* Variants */}
          {product.colors.length > 0 && (
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#172D45] dark:text-[#F1F5F9] mb-2">
                {lang === 'am' ? 'ቀለም' : 'Color / Finish'}: <span className="text-[#E87500] dark:text-[#FFA238]">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                      selectedColor === c
                        ? 'border-[#F7941D] bg-[#F7941D]/10 text-[#172D45] dark:text-[#F1F5F9]'
                        : 'border-[#E8EBF0] dark:border-[#243850] bg-white dark:bg-[#111E2F] text-[#6B7280] dark:text-[#94A3B8]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes.length > 0 && (
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#172D45] dark:text-[#F1F5F9] mb-2">
                {lang === 'am' ? 'መጠን / ሞዴል' : 'Size / Option'}: <span className="text-[#E87500] dark:text-[#FFA238]">{selectedSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                      selectedSize === s
                        ? 'border-[#F7941D] bg-[#F7941D]/10 text-[#172D45] dark:text-[#F1F5F9]'
                        : 'border-[#E8EBF0] dark:border-[#243850] bg-white dark:bg-[#111E2F] text-[#6B7280] dark:text-[#94A3B8]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-[#E8EBF0] dark:border-[#243850] rounded-lg bg-white dark:bg-[#111E2F]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-11 h-11 flex items-center justify-center text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46]"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold tabular-nums text-[#172D45] dark:text-[#F1F5F9]">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                className="w-11 h-11 flex items-center justify-center text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46]"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, qty, selectedColor, selectedSize)}
              className="flex-1 min-h-[44px] px-5 py-3 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{t(lang, 'addToCart')}</span>
            </button>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleBuyNow}
              className="min-h-[44px] px-5 py-3 rounded-lg bg-[#172D45] dark:bg-[#19324E] hover:bg-[#172D45]/90 dark:hover:bg-[#214063] text-white text-sm font-bold cursor-pointer disabled:opacity-50"
            >
              {t(lang, 'buyNow')}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`min-h-[44px] w-11 rounded-lg border flex items-center justify-center cursor-pointer ${
                isWishlisted
                  ? 'border-[#F7941D] bg-[#F7941D]/10 text-[#E87500] dark:text-[#FFA238]'
                  : 'border-[#E8EBF0] dark:border-[#243850] text-[#6B7280] dark:text-[#94A3B8] hover:text-[#172D45] dark:hover:text-white'
              }`}
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Benefits */}
          {benefits.length > 0 && (
            <div className="pt-3 border-t border-[#E8EBF0] dark:border-[#243850]">
              <h2 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mb-2">
                {lang === 'am' ? 'ዋና ጥቅሞች' : 'Key Benefits'}
              </h2>
              <ul className="space-y-1.5">
                {benefits.map((b, i) => (
                  <li key={i} className="text-sm text-[#202633] dark:text-[#DCE4EE] flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#F7941D] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Specs Table */}
          {product.specs.length > 0 && (
            <div className="pt-3 border-t border-[#E8EBF0] dark:border-[#243850]">
              <h2 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mb-2.5">
                {lang === 'am' ? 'ዝርዝር መግለጫዎች' : 'Specifications'}
              </h2>
              <div className="border border-[#E8EBF0] dark:border-[#243850] rounded-xl overflow-hidden divide-y divide-[#E8EBF0] dark:divide-[#243850]">
                {product.specs.map((sp, i) => (
                  <div key={i} className="grid grid-cols-2 px-4 py-2.5 text-xs sm:text-sm bg-white dark:bg-[#111E2F]">
                    <span className="font-medium text-[#6B7280] dark:text-[#94A3B8]">
                      {lang === 'am' ? sp.label_am : sp.label_en}
                    </span>
                    <span className="font-semibold text-[#172D45] dark:text-[#F1F5F9]">{sp.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warranty, Delivery, Return */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-[#F7F8FA] dark:bg-[#111E2F] rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs">
              <ShieldCheck className="w-4 h-4 text-[#F7941D] mb-1" />
              <div className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{lang === 'am' ? 'ዋስትና' : 'Warranty'}</div>
              <p className="text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                {(lang === 'am' ? product.warranty_am : product.warranty_en) || 'Standard partner warranty'}
              </p>
            </div>
            <div className="p-3 bg-[#F7F8FA] dark:bg-[#111E2F] rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs">
              <Truck className="w-4 h-4 text-[#F7941D] mb-1" />
              <div className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'deliveryInfo')}</div>
              <p className="text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                {lang === 'am' ? 'አዲስ አበባ 1–2 ቀን · ክልል 2–5 ቀን' : 'Addis Ababa 1–2 days · Regions 2–5 days'}
              </p>
            </div>
            <div className="p-3 bg-[#F7F8FA] dark:bg-[#111E2F] rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs">
              <RotateCcw className="w-4 h-4 text-[#F7941D] mb-1" />
              <div className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'returnPolicy')}</div>
              <p className="text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                {lang === 'am' ? 'በ7 ቀናት ውስጥ የመመለስ መብት' : '7-day inspection & return support'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="pt-8 border-t border-[#E8EBF0] dark:border-[#243850] grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-xl font-bold text-[#172D45] dark:text-[#F1F5F9]">
            {lang === 'am' ? 'የደንበኞች አስተያየቶች' : 'Customer Reviews'} ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#6B7280] dark:text-[#94A3B8]">
              {lang === 'am' ? 'ገና አስተያየት አልተጻፈም። የመጀመሪያው ይሁኑ!' : 'No reviews yet. Be the first to review this item.'}
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9]">{rev.customer_name}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E87500] dark:text-[#FFA238]">
                      <Star className="w-3.5 h-3.5 fill-[#F7941D] text-[#F7941D]" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="text-sm text-[#202633] dark:text-[#DCE4EE] mt-1.5">{rev.comment}</p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#94A3B8] mt-2">
                    {new Date(rev.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmitReview} className="lg:col-span-5 bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-3.5">
          <h3 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">
            {lang === 'am' ? 'አስተያየትዎን ያጋሩ' : 'Write a Review'}
          </h3>
          <div>
            <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
              {lang === 'am' ? 'ስምዎ' : 'Your Name'}
            </label>
            <input
              type="text"
              required
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="e.g. Abebe Kebede"
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:border-[#F7941D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
              {lang === 'am' ? 'ደረጃ' : 'Rating'}
            </label>
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] text-sm bg-white dark:bg-[#0D1826] text-[#202633] dark:text-[#F1F5F9]"
            >
              <option value={5}>5 Stars — Excellent</option>
              <option value={4}>4 Stars — Very Good</option>
              <option value={3}>3 Stars — Good</option>
              <option value={2}>2 Stars — Fair</option>
              <option value={1}>1 Star — Poor</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
              {lang === 'am' ? 'አስተያየት' : 'Comment'}
            </label>
            <textarea
              required
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] focus:border-[#F7941D] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submittingReview}
            className="w-full py-2.5 rounded-lg bg-[#172D45] dark:bg-[#19324E] hover:bg-[#172D45]/90 dark:hover:bg-[#214063] text-white text-sm font-semibold cursor-pointer"
          >
            {submittingReview ? 'Submitting...' : lang === 'am' ? 'አስተያየት ላክ' : 'Submit Review'}
          </button>
        </form>
      </section>
    </main>
  );
};
