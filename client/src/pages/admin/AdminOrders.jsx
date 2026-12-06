import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Check, X, ChevronDown } from 'lucide-react';
import api from '@/api/client';
import Spinner from '@/components/Spinner';
import { taka, dateTime, STATUS_STYLES, imgSrc } from '@/lib/format';

const TABS = ['all', 'pending', 'accepted', 'packed', 'shipped', 'delivered', 'cancelled'];
const NEXT = { pending: 'accepted', accepted: 'packed', packed: 'shipped', shipped: 'delivered' };

export default function AdminOrders() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ orders: [], pages: 0, total: 0, page: 1 });
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(null);
  const [q, setQ] = useState(params.get('q') || '');

  const status = params.get('status') || 'all';
  const page = Number(params.get('page') || 1);

  const load = () => {
    setLoading(true);
    api.get(`/orders?${params.toString()}`)
      .then(({ data }) => setData(data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [params]); // eslint-disable-line

  const patch = (next) => {
    const merged = Object.fromEntries(params);
    Object.entries(next).forEach(([k, v]) => (v === '' || v == null ? delete merged[k] : (merged[k] = v)));
    if (!('page' in next)) delete merged.page;
    setParams(merged);
  };

  const setStatus = async (order, nextStatus) => {
    const note = nextStatus === 'cancelled' ? prompt('Why is this order being cancelled?') : '';
    if (nextStatus === 'cancelled' && note === null) return;
    try {
      const { data: res } = await api.put(`/orders/${order._id}/status`, { status: nextStatus, note });
      setData((d) => ({ ...d, orders: d.orders.map((o) => (o._id === order._id ? { ...res.order, user: o.user } : o)) }));
      toast.success(`Order marked ${STATUS_STYLES[nextStatus].label.toLowerCase()}.`);
    } catch (e) { toast.error(e.message); }
  };

  const togglePaid = async (order) => {
    try {
      const { data: res } = await api.put(`/orders/${order._id}/payment`);
      setData((d) => ({ ...d, orders: d.orders.map((o) => (o._id === order._id ? { ...res.order, user: o.user } : o)) }));
      toast.success(res.order.isPaid ? 'Marked paid.' : 'Marked unpaid.');
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Orders</h1>
      <p className="mt-1 text-sm text-muted">Accept, pack, ship or cancel — and see exactly what each customer bought.</p>

      <div className="rail mt-6 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => patch({ status: t === 'all' ? '' : t })}
            className={`chip whitespace-nowrap px-3.5 py-1.5 ${status === t ? 'bg-leaf text-white' : 'bg-surface text-muted hover:text-ink'}`}
          >
            {t === 'all' ? 'All' : STATUS_STYLES[t].label}
          </button>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); patch({ q }); }} className="relative mt-4 max-w-sm">
        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input className="field pl-10" placeholder="Search order number" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>

      {loading ? <Spinner label="Loading orders" /> : data.orders.length === 0 ? (
        <p className="card mt-6 p-10 text-center text-muted">No orders in this view yet.</p>
      ) : (
        <div className="mt-6 space-y-3">
          {data.orders.map((o) => {
            const s = STATUS_STYLES[o.status];
            const expanded = open === o._id;
            return (
              <div key={o._id} className="card overflow-hidden">
                <div className="flex flex-wrap items-center gap-3 p-5">
                  <button onClick={() => setOpen(expanded ? null : o._id)} className="flex items-center gap-2 text-left">
                    <ChevronDown size={16} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
                    <span className="font-display font-semibold">{o.orderNumber}</span>
                  </button>
                  <span className={`chip ${s.cls}`}>{s.label}</span>
                  <span className="text-xs text-muted">{dateTime(o.createdAt)}</span>

                  <div className="ml-auto flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg font-semibold">{taka(o.grandTotal)}</span>
                    <button onClick={() => togglePaid(o)} className={`chip ${o.isPaid ? 'bg-sprout text-leaf-700' : 'bg-ink/8 text-muted'}`}>
                      {o.isPaid ? 'Paid' : 'Unpaid'}
                    </button>

                    {NEXT[o.status] && (
                      <button onClick={() => setStatus(o, NEXT[o.status])} className="btn-primary h-9 px-4 text-xs">
                        <Check size={14} /> Mark {STATUS_STYLES[NEXT[o.status]].label.toLowerCase()}
                      </button>
                    )}
                    {['pending', 'accepted', 'packed'].includes(o.status) && (
                      <button onClick={() => setStatus(o, 'cancelled')} className="btn-ghost h-9 px-3 text-xs text-clay hover:border-clay">
                        <X size={14} /> Cancel
                      </button>
                    )}
                  </div>
                </div>

                {expanded && (
                  <div className="grid gap-6 border-t border-ink/8 bg-sprout/20 p-5 lg:grid-cols-[1fr_300px]">
                    <div>
                      <h3 className="text-sm font-semibold">Items</h3>
                      <ul className="mt-3 space-y-2">
                        {o.items.map((i, idx) => (
                          <li key={idx} className="flex items-center gap-3 rounded-xl bg-surface p-3">
                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-sprout/50">
                              {i.image && <img src={imgSrc(i.image)} alt="" className="h-full w-full object-cover" />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm">{i.name}</p>
                              <p className="text-xs text-muted">{taka(i.price)} × {i.qty}</p>
                            </div>
                            <span className="text-sm font-medium">{taka(i.price * i.qty)}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 text-sm text-muted">
                        Subtotal {taka(o.itemsTotal)} · Delivery {o.shippingFee === 0 ? 'free' : taka(o.shippingFee)} · Payment {o.paymentMethod.toUpperCase()}
                      </p>
                      {o.note && <p className="mt-2 rounded-lg bg-surface px-3 py-2 text-xs">Customer note: {o.note}</p>}
                      {o.cancelReason && <p className="mt-2 text-xs text-clay">Cancelled: {o.cancelReason}</p>}
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold">Customer</h3>
                      <div className="mt-3 rounded-xl bg-surface p-4 text-sm">
                        <p className="font-medium">{o.user?.name}</p>
                        <p className="text-muted">{o.user?.email}</p>
                        <p className="mt-3 text-muted">{o.shippingAddress.fullName} · {o.shippingAddress.phone}</p>
                        <p className="text-muted">
                          {[o.shippingAddress.line1, o.shippingAddress.line2, o.shippingAddress.area, o.shippingAddress.city, o.shippingAddress.postcode].filter(Boolean).join(', ')}
                        </p>
                      </div>

                      <h3 className="mt-5 text-sm font-semibold">Activity</h3>
                      <ol className="mt-3 space-y-2 text-xs text-muted">
                        {o.history.map((h, i) => (
                          <li key={i}>{STATUS_STYLES[h.status]?.label || h.status} · {dateTime(h.at)} {h.by ? `· ${h.by}` : ''}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {data.pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button disabled={page <= 1} onClick={() => patch({ page: page - 1 })} className="btn-ghost">Previous</button>
              <span className="px-3 text-sm text-muted">Page {data.page} of {data.pages}</span>
              <button disabled={page >= data.pages} onClick={() => patch({ page: page + 1 })} className="btn-ghost">Next</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
