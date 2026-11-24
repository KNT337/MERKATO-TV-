import { Check, Copy, Download, Monitor, Printer, QrCode } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { Product } from '../types';
import {
  buildLocalPreviewProductUrl,
  buildPermanentProductUrl,
  formatETB,
  getProductTitle,
} from '../utils/format';
import {
  downloadQrPng,
  downloadQrSvg,
  exportBroadcastQrGraphicPng,
  generateQrDataUrl,
  printSingleQr,
} from '../utils/qrExport';

interface ProductQRPanelProps {
  product: Product;
  compact?: boolean;
  showAdminExports?: boolean;
}

export const ProductQRPanel: React.FC<ProductQRPanelProps> = ({
  product,
  compact = false,
  showAdminExports = true,
}) => {
  const { lang, siteSettings, showToast } = useStore();
  const [usePreviewOrigin, setUsePreviewOrigin] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const productionDomain = siteSettings?.production_domain || 'https://merkatotv.et';
  const permanentUrl = usePreviewOrigin
    ? buildLocalPreviewProductUrl(product.slug, true)
    : buildPermanentProductUrl(product.slug, productionDomain, true);

  useEffect(() => {
    let active = true;
    generateQrDataUrl(permanentUrl, compact ? 240 : 320).then((url) => {
      if (active) setQrDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [permanentUrl, compact]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(permanentUrl.replace('?qr=1', ''));
      setCopied(true);
      showToast(t(lang, 'copied'));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Copy failed');
    }
  };

  return (
    <div id="qr" className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E8EBF0] dark:border-[#243850]">
        <div className="flex items-center gap-2">
          <QrCode className="w-5 h-5 text-[#F7941D]" />
          <div>
            <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9]">
              {lang === 'am' ? 'የምርት QR ኮድ (ለቲቪ እና ለሞባይል)' : 'Unique Product QR Code'}
            </h3>
            <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] font-mono">SKU: {product.sku}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setUsePreviewOrigin((v) => !v)}
          className="text-[11px] font-medium text-[#6B7280] dark:text-[#94A3B8] hover:text-[#172D45] dark:hover:text-white underline cursor-pointer"
        >
          {usePreviewOrigin ? 'Use Production Domain' : 'Test Local URL'}
        </button>
      </div>

      <div className={`mt-4 flex ${compact ? 'flex-col items-center text-center' : 'flex-col sm:flex-row items-center gap-5'}`}>
        {/* Keep QR code box white in both themes for reliable phone camera scanning */}
        <div className="p-3 bg-white border-2 border-[#F7941D] rounded-xl shrink-0 text-center">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for ${product.name_en}`}
              className={compact ? 'w-40 h-40 object-contain' : 'w-44 h-44 object-contain'}
            />
          ) : (
            <div className="w-44 h-44 bg-[#F7F8FA] animate-pulse rounded-lg" />
          )}
          <div className="mt-2 py-1 px-2.5 bg-[#172D45] text-white text-[11px] font-bold tracking-wider rounded">
            {t(lang, 'scanToShop')}
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-3 w-full">
          <div>
            <div className="text-xs font-semibold text-[#E87500] dark:text-[#FFA238] uppercase tracking-wide">
              {lang === 'am' ? 'ስካን በማድረግ በቀጥታ ይዘዙ' : 'Scan with Phone Camera'}
            </div>
            <p className="text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9] mt-0.5 line-clamp-2">
              {getProductTitle(product, lang)}
            </p>
            <p className="text-sm font-bold text-[#E87500] dark:text-[#FFA238] tabular-nums mt-0.5">
              {formatETB(product.price_etb)}
            </p>
          </div>

          <div className="bg-[#F7F8FA] dark:bg-[#16263A] border border-[#E8EBF0] dark:border-[#243850] rounded-lg px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-[#202633] dark:text-[#DCE4EE] truncate">
              {permanentUrl.replace('?qr=1', '')}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:text-[#E87500] dark:hover:text-[#FFA238] inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? t(lang, 'copied') : t(lang, 'copyProductLink')}</span>
            </button>
          </div>

          {showAdminExports && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => downloadQrPng(permanentUrl, product.slug, 1024)}
                className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] hover:text-[#E87500] dark:hover:text-[#FFA238] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PNG (1024px)</span>
              </button>
              <button
                type="button"
                onClick={() => downloadQrSvg(permanentUrl, product.slug)}
                className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] hover:text-[#E87500] dark:hover:text-[#FFA238] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>SVG Vector</span>
              </button>
              <button
                type="button"
                onClick={() => qrDataUrl && printSingleQr(product, qrDataUrl, permanentUrl.replace('?qr=1', ''))}
                className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] hover:text-[#E87500] dark:hover:text-[#FFA238] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print QR</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  exportBroadcastQrGraphicPng({
                    product,
                    url: permanentUrl,
                    logoDataUrl: siteSettings?.logo_data_url,
                    lang,
                  })
                }
                className="px-3 py-2 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>TV Graphic PNG</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
