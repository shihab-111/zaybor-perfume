import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import api from '@/api/client';
import Spinner from '@/components/Spinner';
import Empty from '@/components/Empty';
import { taka, dateShort, STATUS_STYLES, imgSrc } from '@/lib/format';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/mine').then(({ data }) => setOrders(data.orders)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading your orders" />;

  return (
    <div className="wrap py-8">
      <h1 className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-semibold">Your orders</h1>

      {orders.length === 0 ? (
        <div className="mt-8">
          <Empty icon={Package} title="No orders yet" body="Once you place an order it will appear here with live status." actionLabel="Start shopping" actionTo="/shop" />
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {orders.map((o) => {
            const s = STATUS_STYLES[o.status];
            return (
              <Link key={o._id} to={`/orders/${o._id}`} className="card block p-5 transition-colors hover:border-leaf">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-display font-semibold">{o.orderNumber}</span>
                  <span className={`chip ${s.cls}`}>{s.label}</span>
                  <span className="text-xs text-muted">{dateShort(o.createdAt)}</span>
                  <span className="ml-auto font-display text-lg font-semibold">{taka(o.grandTotal)}</span>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  {o.items.slice(0, 5).map((i, idx) => (
                    <div key={idx} className="h-11 w-11 overflow-hidden rounded-lg bg-sprout/50">
                      {i.image && <img src={imgSrc(i.image)} alt="" className="h-full w-full object-cover" />}
                    </div>
                  ))}
                  <span className="ml-1 text-xs text-muted">
                    {o.items.length} item{o.items.length === 1 ? '' : 's'}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
