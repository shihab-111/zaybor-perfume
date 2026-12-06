import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ChevronLeft, MapPin, CheckCircle2 } from 'lucide-react';
import api from '@/api/client';
import Spinner from '@/components/Spinner';
import { taka, dateTime, STATUS_STYLES, imgSrc } from '@/lib/format';

const FLOW = ['pending', 'accepted', 'packed', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order)).catch((e) => toast.error(e.message)).finally(() => setLoading(false));
  }, [id]);

  const cancel = async () => {
    if (!confirm('Cancel this order? Stock will be returned to the shop.')) return;
    setWorking(true);
    try {
      const { data } = await api.put(`/orders/${id}/cancel`, { reason: 'Changed my mind' });
      setOrder(data.order);
      toast.success('Order cancelled.');
    } catch (e) { toast.error(e.message); } finally { setWorking(false); }
  };

  if (loading) return <Spinner label="Loading order" />;
  if (!order) return <div className="wrap py-20 text-center text-muted">We could not find that order.</div>;

  const s = STATUS_STYLES[order.status];
  const step = FLOW.indexOf(order.status);
  const canCancel = ['pending', 'accepted'].includes(order.status);

  return (
    <div className="wrap py-8">
      <Link to="/orders" className="mb-6 flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ChevronLeft size={16} /> All orders
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-semibold">{order.orderNumber}</h1>
        <span className={`chip ${s.cls}`}>{s.label}</span>
        <span className="text-sm text-muted">Placed {dateTime(order.createdAt)}</span>
      </div>

      {order.status !== 'cancelled' ? (
        <ol className="mt-8 grid grid-cols-5 gap-1 sm:gap-2">
          {FLOW.map((f, i) => (
            <li key={f} className="text-center">
              <div className={`mx-auto grid h-9 w-9 place-items-center rounded-full ${i <= step ? 'bg-leaf text-white' : 'bg-sprout text-leaf-700/50'}`}>
                {i <= step ? <CheckCircle2 size={17} /> : <span className="text-xs">{i + 1}</span>}
              </div>
              <p className={`mt-2 break-words text-[10px] leading-tight sm:text-xs ${i <= step ? 'font-medium text-ink' : 'text-muted'}`}>{STATUS_STYLES[f].label}</p>
            </li>
          ))}
        </ol>
      ) : (
        <div className="mt-6 rounded-xl bg-clay/8 px-4 py-3 text-sm text-clay">
          This order was cancelled. {order.cancelReason}
        </div>
      )}

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="card p-6">
          <h2 className="text-lg font-semibold">Items</h2>
          <ul className="mt-4 divide-y divide-ink/8">
            {order.items.map((i, idx) => (
              <li key={idx} className="flex items-center gap-4 py-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-sprout/50">
                  {i.image && <img src={imgSrc(i.image)} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{i.name}</p>
                  <p className="text-xs text-muted">{taka(i.price)} × {i.qty}</p>
                </div>
                <span className="text-sm font-medium">{taka(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-ink/8 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{taka(order.itemsTotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{order.shippingFee === 0 ? 'Free' : taka(order.shippingFee)}</dd></div>
            <div className="flex justify-between border-t border-ink/8 pt-2 text-base font-semibold">
              <dt>Total</dt><dd className="font-display">{taka(order.grandTotal)}</dd>
            </div>
          </dl>
        </div>

        <aside className="space-y-6">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><MapPin size={17} className="text-leaf" /> Delivery</h2>
            <address className="mt-3 not-italic text-sm leading-relaxed text-muted">
              {order.shippingAddress.fullName}<br />
              {order.shippingAddress.phone}<br />
              {order.shippingAddress.line1}{order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}<br />
              {[order.shippingAddress.area, order.shippingAddress.city, order.shippingAddress.postcode].filter(Boolean).join(', ')}
            </address>
            <p className="mt-4 text-sm">
              <span className="text-muted">Payment: </span>
              {order.paymentMethod.toUpperCase()} · {order.isPaid ? <span className="text-leaf-700">Paid</span> : 'Not paid yet'}
            </p>
            {order.note && <p className="mt-3 rounded-lg bg-sprout px-3 py-2 text-xs text-leaf-700">Note: {order.note}</p>}

            {canCancel && (
              <button onClick={cancel} disabled={working} className="btn-ghost mt-5 w-full text-clay hover:border-clay">
                Cancel this order
              </button>
            )}
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold">Activity</h2>
            <ol className="mt-4 space-y-4">
              {order.history.map((h, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-leaf" />
                  <div>
                    <p className="text-sm font-medium">{STATUS_STYLES[h.status]?.label || h.status}</p>
                    <p className="text-xs text-muted">{dateTime(h.at)}{h.note ? ` · ${h.note}` : ''}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
