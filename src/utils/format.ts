import { Product } from '../types';

export function formatETB(amount: number): string {
  const rounded = Math.round(amount);
  return `ETB ${rounded.toLocaleString('en-US')}`;
}

export function getDiscountPercent(price: number, original: number | null): number {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

export function isTemporaryPreviewHost(hostname: string): boolean {
  return (
    hostname.includes('run.app') ||
    hostname.includes('localhost') ||
    hostname.includes('127.0.0.1') ||
    hostname.includes('aistudio')
  );
}

export function buildPermanentProductUrl(
  slug: string,
  productionDomain: string,
  includeQrFlag = true
): string {
  const cleanDomain = (productionDomain || 'https://merkatotv.et').replace(/\/+$/, '');
  const base = `${cleanDomain}/product/${encodeURIComponent(slug)}`;
  return includeQrFlag ? `${base}?qr=1` : base;
}

export function buildLocalPreviewProductUrl(slug: string, includeQrFlag = true): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const base = `${origin}/product/${encodeURIComponent(slug)}`;
  return includeQrFlag ? `${base}?qr=1` : base;
}

export function getSafeMediaUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    if (trimmed.startsWith('data:image/')) return trimmed;
    return '';
  }
}

export function getSafeExternalUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function getProductTitle(product: Product, lang: 'en' | 'am'): string {
  return lang === 'am' && product.name_am ? product.name_am : product.name_en;
}
