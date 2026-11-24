import {
  Activity,
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  QrCode,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import React from 'react';
import { SalesCharts } from '../components/SalesCharts';
import { useAdminAuth } from '../context/AdminAuthContext';

function formatEtb(amount: number): string {
  return `ETB ${Math.round(amount).toLocaleString('en-US')}`;
}

export const AdminOverviewPage: React.FC = () => {
  const { overview, overviewLoading, overviewError, refreshOverview, staffUser } = useAdminAuth();

  if (overviewLoading && !overview) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-xl bg-white border border-[#E8EBF0] p-4 animate-pulse"
            >
              <div className="h-3 w-24 bg-[#E8EBF0] rounded mb-3" />
              <div className="h-6 w-20 bg-[#E8EBF0] rounded" />
            </div>
          ))}
        </div>
        <div className="h-72 rounded-xl bg-white border border-[#E8EBF0] animate-pulse" />
      </div>
    );
  }

  if (overviewError && !overview) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-8 text-center max-w-lg mx-auto my-10">
        <AlertTriangle className="w-10 h-10 text-red-600 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-[#172D45]">Database Connection Error</h2>
        <p className="text-sm text-[#6B7280] mt-1">{overviewError}</p>
        <button
          type="button"
          onClick={() => refreshOverview()}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-semibold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry Database Query</span>
        </button>
      </div>
    );
  }

  if (!overview) return null;

  const { metrics, charts, best_selling_products, low_stock_products, recent_activity } = overview;
  const topBestSeller = best_selling_products[0] || null;

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatEtb(metrics.total_sales_etb),
      sub: 'Non-cancelled database orders',
      icon: DollarSign,
      accent: 'text-[#E87500] bg-[#F7941D]/10',
    },
    {
      label: "Today's Revenue",
      value: formatEtb(metrics.todays_revenue_etb),
      sub: new Date().toISOString().slice(0, 10),
      icon: TrendingUp,
      accent: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Total Orders',
      value: metrics.total_orders.toLocaleString('en-US'),
      sub: 'All recorded customer orders',
      icon: ShoppingBag,
      accent: 'text-[#172D45] bg-[#F7F8FA]',
    },
    {
      label: 'Pending Orders',
      value: metrics.pending_orders.toLocaleString('en-US'),
      sub: 'Awaiting fulfillment or delivery',
      icon: Clock,
      accent: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Completed Orders',
      value: metrics.completed_orders.toLocaleString('en-US'),
      sub: 'Marked as Delivered',
      icon: CheckCircle2,
      accent: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Total Customers',
      value: metrics.total_customers.toLocaleString('en-US'),
      sub: 'Registered accounts in DB',
      icon: Users,
      accent: 'text-[#172D45] bg-[#F7F8FA]',
    },
    {
      label: 'Total Products',
      value: metrics.total_products.toLocaleString('en-US'),
      sub: 'Active SKUs in database',
      icon: Package,
      accent: 'text-[#E87500] bg-[#F7941D]/10',
    },
    {
      label: 'Low Stock Products',
      value: metrics.low_stock_count.toLocaleString('en-US'),
      sub: 'Items with stock ≤ 10 units',
      icon: AlertTriangle,
      accent: metrics.low_stock_count > 0 ? 'text-red-600 bg-red-50' : 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'QR Code Scans',
      value: metrics.total_qr_scans.toLocaleString('en-US'),
      sub: 'TV & product QR scans tracked',
      icon: QrCode,
      accent: 'text-[#172D45] bg-[#F7F8FA]',
    },
    {
      label: 'Best-Selling Product',
      value: topBestSeller ? `${topBestSeller.units_sold} sold` : 'No sales yet',
      sub: topBestSeller ? topBestSeller.name_en : 'Empty until first order',
      icon: Award,
      accent: 'text-[#E87500] bg-[#F7941D]/10',
    },
  ];

  return (
    <div className="space-y-6">
      {overviewError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between gap-3"
        >
          <span>{overviewError}</span>
          <button
            type="button"
            onClick={() => refreshOverview()}
            className="underline cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Welcome Context */}
      <div className="bg-white rounded-xl border border-[#E8EBF0] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[#172D45]">
            Welcome, {staffUser?.name || 'Administrator'}
          </p>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Connected live to SQLite production store (`data/merkato.db`) &middot; Role:{' '}
            <span className="font-semibold text-[#E87500]">{staffUser?.role}</span>
          </p>
        </div>
        <span className="text-[11px] font-mono text-[#6B7280] bg-[#F7F8FA] px-2.5 py-1 rounded border border-[#E8EBF0]">
          100% Real Database Figures
        </span>
      </div>

      {/* 10 Dashboard KPI Cards */}
      <section aria-label="Key Business Metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white rounded-xl border border-[#E8EBF0] p-4 flex flex-col justify-between hover:border-[#F7941D]/60 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-[#6B7280]">{card.label}</span>
                  <span className={`p-2 rounded-lg shrink-0 ${card.accent}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
                <div className="mt-3">
                  <p className="text-xl font-bold font-mono tabular-nums text-[#172D45] truncate">
                    {card.value}
                  </p>
                  <p className="text-[11px] text-[#6B7280] mt-1 truncate" title={card.sub}>
                    {card.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sales & Order Distribution Charts */}
      <SalesCharts
        dailySales={charts.daily_sales}
        orderBreakdown={charts.order_status_breakdown}
        totalOrders={metrics.total_orders}
      />

      {/* Best-Selling Products + Low Stock Watch + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Best-Selling Products Table */}
        <section className="bg-white rounded-xl border border-[#E8EBF0] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#F7941D]" />
              <h2 className="text-sm font-bold text-[#172D45]">Best-Selling Products</h2>
            </div>
            <span className="text-[11px] font-mono text-[#6B7280]">
              {best_selling_products.length} ranked
            </span>
          </div>

          {best_selling_products.length === 0 ? (
            <div className="flex-1 rounded-xl border border-dashed border-[#E8EBF0] bg-[#F7F8FA] p-6 flex flex-col items-center justify-center text-center min-h-[200px]">
              <Award className="w-7 h-7 text-[#F7941D] mb-2 opacity-80" />
              <p className="text-xs font-bold text-[#172D45]">No Product Sales Recorded</p>
              <p className="text-[11px] text-[#6B7280] mt-1">
                Product rankings are calculated strictly from real order items once orders are placed.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E8EBF0] text-[#6B7280]">
                    <th className="py-2 font-semibold">Product</th>
                    <th className="py-2 font-semibold text-right">Sold</th>
                    <th className="py-2 font-semibold text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EBF0]">
                  {best_selling_products.map((item) => (
                    <tr key={item.product_id}>
                      <td className="py-2.5 pr-2">
                        <p className="font-semibold text-[#172D45] truncate max-w-[160px]">
                          {item.name_en}
                        </p>
                        <p className="text-[10px] font-mono text-[#6B7280]">{item.sku}</p>
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums font-bold text-[#172D45]">
                        {item.units_sold}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-[#E87500] font-semibold">
                        {formatEtb(item.revenue_etb)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Low Stock Products Watch */}
        <section className="bg-white rounded-xl border border-[#E8EBF0] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#F7941D]" />
              <h2 className="text-sm font-bold text-[#172D45]">Low Stock Products</h2>
            </div>
            <span className="text-[11px] font-mono text-[#6B7280]">
              ≤ 10 units ({metrics.low_stock_count})
            </span>
          </div>

          {low_stock_products.length === 0 ? (
            <div className="flex-1 rounded-xl border border-dashed border-[#E8EBF0] bg-[#F7F8FA] p-6 flex flex-col items-center justify-center text-center min-h-[200px]">
              <CheckCircle2 className="w-7 h-7 text-emerald-600 mb-2" />
              <p className="text-xs font-bold text-[#172D45]">All Products Sufficiently Stocked</p>
              <p className="text-[11px] text-[#6B7280] mt-1">
                No SKU currently has 10 or fewer units remaining.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E8EBF0] text-[#6B7280]">
                    <th className="py-2 font-semibold">SKU / Name</th>
                    <th className="py-2 font-semibold text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EBF0]">
                  {low_stock_products.map((prod) => (
                    <tr key={prod.id}>
                      <td className="py-2.5 pr-2">
                        <p className="font-semibold text-[#172D45] truncate max-w-[190px]">
                          {prod.name_en}
                        </p>
                        <p className="text-[10px] font-mono text-[#6B7280]">{prod.sku}</p>
                      </td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`inline-block px-2 py-0.5 rounded font-mono tabular-nums font-bold ${
                            prod.stock <= 3
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {prod.stock} left
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Activity Feed */}
        <section className="bg-white rounded-xl border border-[#E8EBF0] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#F7941D]" />
              <h2 className="text-sm font-bold text-[#172D45]">Recent Activity</h2>
            </div>
            <span className="text-[11px] font-mono text-[#6B7280]">Live DB Log</span>
          </div>

          {recent_activity.length === 0 ? (
            <div className="flex-1 rounded-xl border border-dashed border-[#E8EBF0] bg-[#F7F8FA] p-6 flex flex-col items-center justify-center text-center min-h-[200px]">
              <Activity className="w-7 h-7 text-[#F7941D] mb-2 opacity-80" />
              <p className="text-xs font-bold text-[#172D45]">No Recent Activity</p>
              <p className="text-[11px] text-[#6B7280] mt-1">
                Orders, customer messages, and administrator audit events will stream here.
              </p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-72 pr-1">
              {recent_activity.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-lg bg-[#F7F8FA] border border-[#E8EBF0] flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#172D45] truncate">{ev.title}</span>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-white border border-[#E8EBF0] text-[#E87500] shrink-0">
                      {ev.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B7280] truncate">{ev.subtitle}</p>
                  <span className="text-[10px] font-mono text-[#6B7280]">
                    {ev.timestamp.replace('T', ' ').slice(0, 19)} UTC
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
