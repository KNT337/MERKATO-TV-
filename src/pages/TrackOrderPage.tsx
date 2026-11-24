import { Check, Package, Search, Truck, XCircle } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { Order, OrderStatus } from '../types';
import { formatETB } from '../utils/format';

const STEPS: OrderStatus[] = [
  'Order Received',
  'Order Confirmed',
  'Preparing Order',
  'Out for Delivery',
  'Delivered',
];

export const TrackOrderPage: React.FC = () => {
  const { lang, route } = useStore();

  const initialOrder = useMemo(() => {
    const q = route.includes('?') ? new URLSearchParams(route.split('?')[1]) : null;
    return q?.get('order') || '';
  }, [route]);

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<Partial<Order> | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_number: orderNumber, phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order not found');
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to locate order');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIndex = order?.status ? STEPS.indexOf(order.status) : -1;
  const isCancelled = order?.status === 'Cancelled';

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="text-center max-w-xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'trackOrderTitle')}</h1>
        <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] mt-2">
          {lang === 'am'
            ? 'የትዕዛዝ ሁኔታዎን ለማየት የትዕዛዝ ቁጥርዎን እና ትዕዛዙ የተሰጠበትን ስልክ ቁጥር ያስገቡ።'
            : 'Enter both your Order Number and the Phone Number used at checkout to securely view your delivery progress.'}
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-2xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
            {lang === 'am' ? 'የትዕዛዝ ቁጥር' : 'Order Number'}
          </label>
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g. MTV-26123456"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] font-mono text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:border-[#F7941D] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
            {lang === 'am' ? 'ስልክ ቁጥር' : 'Phone Number'}
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 0911000000"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:border-[#F7941D] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? 'Checking...' : lang === 'am' ? 'ትዕዛዝ ፈልግ' : 'Track Order'}</span>
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-sm text-red-700 dark:text-red-400 text-center font-medium">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E8EBF0] dark:border-[#243850]">
            <div>
              <span className="text-xs font-semibold text-[#6B7280] dark:text-[#94A3B8] uppercase">Order Reference</span>
              <h2 className="text-xl font-bold font-mono text-[#172D45] dark:text-[#F1F5F9]">{order.order_number}</h2>
              <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                {order.region} · {order.city} {order.subcity ? `· ${order.subcity}` : ''}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-xs text-[#6B7280] dark:text-[#94A3B8]">{order.payment_method}</div>
              <div className="text-lg font-bold text-[#E87500] dark:text-[#FFA238] tabular-nums">
                {formatETB(order.total_etb || 0)}
              </div>
            </div>
          </div>

          {isCancelled ? (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 flex items-center gap-3 text-red-700 dark:text-red-400">
              <XCircle className="w-6 h-6 shrink-0" />
              <div>
                <div className="font-bold text-sm">Order Cancelled</div>
                <div className="text-xs">This order has been cancelled. Contact support if you need assistance.</div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {STEPS.map((step, idx) => {
                const done = idx <= currentStepIndex;
                const active = idx === currentStepIndex;
                return (
                  <div
                    key={step}
                    className={`p-3 rounded-xl border ${
                      active
                        ? 'border-[#F7941D] bg-[#F7941D]/10'
                        : done
                          ? 'border-[#172D45]/20 dark:border-[#345070] bg-[#F7F8FA] dark:bg-[#16263A]'
                          : 'border-[#E8EBF0] dark:border-[#243850] bg-white dark:bg-[#0D1826] opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          done ? 'bg-[#F7941D] text-white' : 'bg-[#E8EBF0] dark:bg-[#243850] text-[#6B7280] dark:text-[#94A3B8]'
                        }`}
                      >
                        {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                      </div>
                      <span className="text-[11px] font-bold text-[#172D45] dark:text-[#F1F5F9]">{step}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Items & History */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div>
              <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mb-3 inline-flex items-center gap-1.5">
                <Package className="w-4 h-4 text-[#F7941D]" />
                <span>{lang === 'am' ? 'የታዘዙ ዕቃዎች' : 'Ordered Items'}</span>
              </h3>
              <div className="space-y-2">
                {(order.items || []).map((item, i) => (
                  <div key={i} className="flex justify-between text-xs p-2.5 bg-[#F7F8FA] dark:bg-[#16263A] rounded-lg tabular-nums">
                    <span className="font-semibold text-[#172D45] dark:text-[#F1F5F9]">
                      {item.quantity} × {lang === 'am' ? item.name_am || item.name_en : item.name_en}
                    </span>
                    <span className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{formatETB(item.price_etb * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] mb-3 inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#F7941D]" />
                <span>{lang === 'am' ? 'የሂደት ታሪክ' : 'Status Updates'}</span>
              </h3>
              <div className="space-y-2">
                {(order.status_history || []).map((h, i) => (
                  <div key={i} className="p-2.5 bg-[#F7F8FA] dark:bg-[#16263A] rounded-lg text-xs">
                    <div className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{h.status}</div>
                    <div className="text-[#6B7280] dark:text-[#94A3B8] mt-0.5">{h.note}</div>
                    <div className="text-[10px] text-[#6B7280] dark:text-[#94A3B8] mt-1 font-mono">
                      {new Date(h.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
