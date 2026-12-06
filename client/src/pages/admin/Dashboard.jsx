import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, ShoppingBag, Users, Package, AlertTriangle } from 'lucide-react';
import api from '@/api/client';
import Spinner from '@/components/Spinner';
import { taka, dateShort, STATUS_STYLES, imgSrc } from '@/lib/format';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/stats/overview').then(({ data }) => setStats(data.stats)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Crunching the numbers" />;
  if (!stats) return <p className="text-muted">Stats are unavailable right now.</p>;

  const cards = [
    { label: 'Revenue', value: taka(stats.revenue), icon: TrendingUp, note: 'Excludes cancelled orders' },
    { label: 'Orders', value: stats.orders, icon: ShoppingBag, note: `${stats.byStatus.pending || 0} awaiting your review` },
    { label: 'Customers', value: stats.customers, icon: Users, note: 'Registered accounts' },
    { label: 'Products', value: stats.products, icon: Package, note: `${stats.lowStock.length} running low` }
  ];

  const max = Math.max(1, ...stats.revenueSeries.map((d) => d.total));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">How the shop is doing today.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, note }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">{label}</span>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-sprout text-leaf-700"><Icon size={16} /></span>
            </div>
            <p className="mt-3 font-display text-2xl font-semibold">{value}</p>
            <p className="mt-1 text-xs text-muted">{note}</p>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold">Revenue, last 30 days</h2>
        {stats.revenueSeries.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No paid orders in this window yet.</p>
        ) : (
          <div className="mt-6 flex h-40 items-end gap-1.5">
            {stats.revenueSeries.map((d) => (
              <div key={d._id} className="group relative flex-1" title={`${d._id}: ${taka(d.total)}`}>
                <div className="w-full rounded-t bg-leaf/80 transition-colors group-hover:bg-leaf" style={{ height: `${Math.max(4, (d.total / max) * 160)}px` }} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Latest orders</h2>
            <Link to="/admin/orders" className="text-sm text-leaf-700 hover:underline">All orders</Link>
          </div>
          <ul className="mt-4 divide-y divide-ink/8">
            {stats.recent.map((o) => (
              <li key={o._id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <Link to={`/admin/orders?q=${o.orderNumber}`} className="text-sm font-medium hover:text-leaf-700">{o.orderNumber}</Link>
                  <p className="truncate text-xs text-muted">{o.user?.name} · {dateShort(o.createdAt)}</p>
                </div>
                <span className={`chip ${STATUS_STYLES[o.status].cls}`}>{STATUS_STYLES[o.status].label}</span>
                <span className="text-sm font-medium">{taka(o.grandTotal)}</span>
              </li>
            ))}
            {stats.recent.length === 0 && <li className="py-4 text-sm text-muted">No orders yet.</li>}
          </ul>
        </div>

        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <AlertTriangle size={17} className="text-clay" /> Restock soon
          </h2>
          <ul className="mt-4 divide-y divide-ink/8">
            {stats.lowStock.map((p) => (
              <li key={p._id} className="flex items-center gap-3 py-3">
                <div className="h-10 w-10 overflow-hidden rounded-lg bg-sprout/50">
                  {p.images?.[0] && <img src={imgSrc(p.images[0])} alt="" className="h-full w-full object-cover" />}
                </div>
                <p className="min-w-0 flex-1 truncate text-sm">{p.name}</p>
                <span className={`chip ${p.stock === 0 ? 'bg-clay/15 text-clay' : 'bg-amber-500/15 text-amber-300'}`}>
                  {p.stock === 0 ? 'Out' : `${p.stock} left`}
                </span>
              </li>
            ))}
            {stats.lowStock.length === 0 && <li className="py-4 text-sm text-muted">Every product is well stocked.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
