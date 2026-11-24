import { Check, Copy, Download, Monitor, Printer, QrCode, RefreshCw, Search } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Language, Product } from '../types';
import { buildPermanentProductUrl, formatETB } from '../utils/format';
import {
  downloadQrPng,
  downloadQrSvg,
  exportBroadcastQrGraphicPng,
  generateQrDataUrl,
  printBulkQrSheet,
  printSingleQr,
} from '../utils/qrExport';

interface AdminQrTabProps {
  products: Product[];
  productionDomain: string;
  logoDataUrl?: string;
  lang: Language;
  staffToken: string;
  onRefresh: () => void;
  showToast: (msg: string) => void;
}

export const AdminQrTab: React.FC<AdminQrTabProps> = ({
  products,
  productionDomain,
  logoDataUrl,
  lang,
  staffToken,
  onRefresh,
  showToast,
}) => {
  const [search, setSearch] = useState('');
  const [qrMap, setQrMap] = useState<Record<number, string>>({});
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [regeneratingId, setRegeneratingId] = useState<number | null>(null);

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name_en.toLowerCase().includes(q) ||
      p.name_am.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      String(p.id) === q
    );
  });

  useEffect(() => {
    let active = true;
    Promise.all(
      filtered.map(async (p) => {
        const url = buildPermanentProductUrl(p.slug, productionDomain, true);
        const dataUrl = await generateQrDataUrl(url, 220);
        return [p.id, dataUrl] as const;
      })
    ).then((entries) => {
      if (!active) return;
      const map: Record<number, string> = {};
      entries.forEach(([id, dataUrl]) => {
        map[id] = dataUrl;
      });
      setQrMap(map);
    });
    return () => {
      active = false;
    };
  }, [filtered.length, productionDomain, search, products]);

  const handleCopy = async (p: Product) => {
    const url = buildPermanentProductUrl(p.slug, productionDomain, false);
    await navigator.clipboard.writeText(url);
    setCopiedId(p.id);
    showToast('Permanent product link copied');
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleRegenerate = async (p: Product) => {
    setRegeneratingId(p.id);
    try {
      const res = await fetch(`/api/admin/products/${p.id}/regenerate-qr`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${staffToken}` },
      });
      if (!res.ok) throw new Error('Could not regenerate QR');
      showToast(`QR token refreshed for ${p.sku} (permanent URL preserved)`);
      onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    } finally {
      setRegeneratingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9] flex items-center gap-2">
            <QrCode className="w-5 h-5 text-[#F7941D]" />
            <span>Product QR Code & TV Broadcast Management</span>
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1">
            Active Production Domain for QR Codes:{' '}
            <strong className="font-mono text-[#172D45] dark:text-[#F1F5F9]">{productionDomain}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B7280] dark:text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, SKU, or ID..."
              className="pl-9 pr-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] w-64"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              printBulkQrSheet(filtered, (slug) => buildPermanentProductUrl(slug, productionDomain, true))
            }
            className="px-4 py-2 rounded-lg bg-[#172D45] dark:bg-[#19324E] hover:bg-[#172D45]/90 dark:hover:bg-[#214063] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Bulk Print All QR ({filtered.length})</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((p) => {
          const permUrl = buildPermanentProductUrl(p.slug, productionDomain, true);
          const cleanUrl = buildPermanentProductUrl(p.slug, productionDomain, false);
          const qrImg = qrMap[p.id];

          return (
            <div key={p.id} className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-4 flex flex-col justify-between gap-4">
              <div className="flex gap-4">
                <div className="w-28 h-28 bg-white border border-[#E8EBF0] dark:border-[#243850] rounded-lg p-1.5 shrink-0 flex items-center justify-center">
                  {qrImg ? (
                    <img src={qrImg} alt={`QR ${p.sku}`} className="w-full h-full object-contain" />
                  ) : (
                    <div className="w-full h-full bg-[#E8EBF0] animate-pulse rounded" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-mono font-bold text-[#E87500] dark:text-[#FFA238]">
                    ID #{p.id} · {p.sku}
                  </div>
                  <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] line-clamp-2 mt-0.5">{p.name_en}</h3>
                  <div className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mt-1 tabular-nums">
                    {formatETB(p.price_etb)}
                  </div>
                  <div className="text-[11px] text-[#6B7280] dark:text-[#94A3B8] mt-1 tabular-nums">
                    QR Scans: <strong className="text-[#172D45] dark:text-[#F1F5F9]">{p.qr_scan_count}</strong>
                  </div>
                </div>
              </div>

              <div className="bg-[#F7F8FA] dark:bg-[#16263A] border border-[#E8EBF0] dark:border-[#243850] rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[#6B7280] dark:text-[#94A3B8] truncate">{cleanUrl}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(p)}
                  className="text-[11px] font-bold text-[#172D45] dark:text-[#F1F5F9] hover:text-[#E87500] dark:hover:text-[#FFA238] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {copiedId === p.id ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === p.id ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => downloadQrPng(permUrl, p.slug, 1024)}
                  className="px-2.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadQrSvg(permUrl, p.slug)}
                  className="px-2.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>SVG</span>
                </button>
                <button
                  type="button"
                  onClick={() => qrImg && printSingleQr(p, qrImg, cleanUrl)}
                  className="px-2.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRegenerate(p)}
                  disabled={regeneratingId === p.id}
                  className="px-2.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${regeneratingId === p.id ? 'animate-spin' : ''}`} />
                  <span>Refresh QR</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportBroadcastQrGraphicPng({
                      product: p,
                      url: permUrl,
                      logoDataUrl,
                      lang,
                    })
                  }
                  className="col-span-2 px-3 py-2 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Download TV Broadcast Graphic (1280×720 PNG)</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
