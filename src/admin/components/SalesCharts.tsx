import { BarChart3, PieChart } from 'lucide-react';
import React from 'react';
import type { DailySalesPoint, OrderStatusBreakdownPoint } from '../types';

interface SalesChartsProps {
  dailySales: DailySalesPoint[];
  orderBreakdown: OrderStatusBreakdownPoint[];
  totalOrders: number;
}

const STATUS_COLORS: Record<string, string> = {
  'Order Received': 'bg-[#F7941D]',
  'Order Confirmed': 'bg-sky-500',
  'Preparing Order': 'bg-indigo-500',
  'Out for Delivery': 'bg-amber-600',
  Delivered: 'bg-emerald-500',
  Cancelled: 'bg-red-500',
};

export const SalesCharts: React.FC<SalesChartsProps> = ({
  dailySales,
  orderBreakdown,
  totalOrders,
}) => {
  const maxRevenue = Math.max(...dailySales.map((d) => d.revenue_etb), 0);
  const totalRevenue14d = dailySales.reduce((acc, d) => acc + d.revenue_etb, 0);
  const hasRevenueData = totalRevenue14d > 0 || dailySales.some((d) => d.orders_count > 0);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* 14-Day Revenue & Order Volume Chart */}
      <section className="xl:col-span-2 bg-white rounded-xl border border-[#E8EBF0] p-5 sm:p-6 flex flex-col justify-between">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#F7941D]" />
              <h2 className="text-base font-bold text-[#172D45]">14-Day Sales Revenue (ETB)</h2>
            </div>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Computed live from non-cancelled database orders over the last 14 days
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-[#6B7280] block">14-Day Total</span>
            <span className="text-base font-bold font-mono tabular-nums text-[#172D45]">
              ETB {Math.round(totalRevenue14d).toLocaleString('en-US')}
            </span>
          </div>
        </div>

        {!hasRevenueData ? (
          <div className="h-56 rounded-xl border border-dashed border-[#E8EBF0] bg-[#F7F8FA] flex flex-col items-center justify-center text-center px-6">
            <BarChart3 className="w-8 h-8 text-[#F7941D] mb-2 opacity-80" />
            <p className="text-sm font-semibold text-[#172D45]">No Recorded Sales Yet</p>
            <p className="text-xs text-[#6B7280] mt-1 max-w-md">
              Real sales metrics will populate here automatically as customers place orders on the storefront. No simulated figures are shown.
            </p>
          </div>
        ) : (
          <div className="h-56 flex items-end gap-2 pt-6 pb-2 border-b border-[#E8EBF0]">
            {dailySales.map((point) => {
              const heightPct = maxRevenue > 0 ? Math.max((point.revenue_etb / maxRevenue) * 100, point.orders_count > 0 ? 8 : 2) : 2;
              const shortDate = point.date.slice(5);
              return (
                <div
                  key={point.date}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                >
                  <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity absolute -top-2 z-10 px-2 py-1 rounded bg-[#172D45] text-white text-[10px] font-mono whitespace-nowrap shadow">
                    {point.date}: ETB {Math.round(point.revenue_etb).toLocaleString('en-US')} ({point.orders_count} ord)
                  </div>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[26px] rounded-t-md transition-all ${
                      point.revenue_etb > 0
                        ? 'bg-[#F7941D] group-hover:bg-[#E87500]'
                        : 'bg-[#E8EBF0]'
                    }`}
                  />
                  <span className="mt-2 text-[10px] font-mono text-[#6B7280] rotate-0 truncate">
                    {shortDate}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Order Status Breakdown */}
      <section className="bg-white rounded-xl border border-[#E8EBF0] p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-[#F7941D]" />
            <h2 className="text-base font-bold text-[#172D45]">Order Status Distribution</h2>
          </div>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Live breakdown across {totalOrders} database {totalOrders === 1 ? 'order' : 'orders'}
          </p>
        </div>

        {totalOrders === 0 ? (
          <div className="h-56 mt-4 rounded-xl border border-dashed border-[#E8EBF0] bg-[#F7F8FA] flex flex-col items-center justify-center text-center px-5">
            <PieChart className="w-8 h-8 text-[#F7941D] mb-2 opacity-80" />
            <p className="text-sm font-semibold text-[#172D45]">No Orders Placed Yet</p>
            <p className="text-xs text-[#6B7280] mt-1">
              Fulfillment stage counts will appear once the first customer order is saved in the database.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5 mt-5">
            {orderBreakdown.map((item) => {
              const pct = totalOrders > 0 ? Math.round((item.count / totalOrders) * 100) : 0;
              const barColor = STATUS_COLORS[item.status] || 'bg-[#172D45]';
              return (
                <div key={item.status}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-[#172D45]">{item.status}</span>
                    <span className="font-mono tabular-nums text-[#6B7280]">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F7F8FA] overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full ${barColor} transition-all`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
