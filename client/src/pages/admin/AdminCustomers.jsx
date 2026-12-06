import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Ban, CheckCircle2, ChevronDown } from 'lucide-react';
import api from '@/api/client';
import Spinner from '@/components/Spinner';
import { taka, dateShort, STATUS_STYLES } from '@/lib/format';

export default function AdminCustomers() {
  const [data, setData] = useState({ users: [], pages: 0, page: 1 });
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [detail, setDetail] = useState(null);

  const load = (query = q, page = 1) => {
    setLoading(true);
    api.get(`/users?q=${encodeURIComponent(query)}&page=${page}`)
      .then(({ data }) => setData(data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => load(), []); // eslint-disable-line

  const expand = async (u) => {
    if (open === u._id) return setOpen(null);
    setOpen(u._id);
    setDetail(null);
    try {
      const { data } = await api.get(`/users/${u._id}`);
      setDetail(data);
    } catch (e) { toast.error(e.message); }
  };

  const toggleBlock = async (u) => {
    if (!confirm(`${u.isBlocked ? 'Restore' : 'Suspend'} ${u.name}?`)) return;
    try {
      const { data } = await api.put(`/users/${u._id}/block`);
      setData((d) => ({ ...d, users: d.users.map((x) => (x._id === u._id ? { ...x, isBlocked: data.isBlocked } : x)) }));
      toast.success(data.isBlocked ? 'Account suspended.' : 'Account restored.');
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Customers</h1>
      <p className="mt-1 text-sm text-muted">Everyone who has an account, and what they have ordered.</p>

      <form onSubmit={(e) => { e.preventDefault(); load(q); }} className="relative mt-6 max-w-sm">
        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input className="field pl-10" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>

      {loading ? <Spinner label="Loading customers" /> : (
        <div className="mt-6 space-y-3">
          {data.users.map((u) => (
            <div key={u._id} className="card overflow-hidden">
              <div className="flex flex-wrap items-center gap-4 p-4">
                <button onClick={() => expand(u)} className="flex items-center gap-3 text-left">
                  <ChevronDown size={16} className={`transition-transform ${open === u._id ? 'rotate-180' : ''}`} />
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-sprout font-medium text-leaf-700">
                    {u.name.charAt(0).toUpperCase()}
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{u.name}</span>
                    <span className="block text-xs text-muted">{u.email}</span>
                  </span>
                </button>

                <div className="ml-auto flex flex-wrap items-center gap-4 text-sm">
                  <span className="text-muted">{u.orders} order{u.orders === 1 ? '' : 's'}</span>
                  <span className="font-display font-semibold">{taka(u.spent)}</span>
                  {u.role === 'admin' && <span className="chip bg-sprout text-leaf-700">Admin</span>}
                  {u.isBlocked && <span className="chip bg-clay/10 text-clay">Suspended</span>}
                  {u.role !== 'admin' && (
                    <button onClick={() => toggleBlock(u)} className="btn-ghost h-9 px-3 text-xs">
                      {u.isBlocked ? <><CheckCircle2 size={14} /> Restore</> : <><Ban size={14} /> Suspend</>}
                    </button>
                  )}
                </div>
              </div>

              {open === u._id && (
                <div className="border-t border-ink/8 bg-sprout/20 p-5">
                  {!detail ? <p className="text-sm text-muted">Loading order history…</p> : detail.orders.length === 0 ? (
                    <p className="text-sm text-muted">This customer has not ordered yet.</p>
                  ) : (
                    <ul className="space-y-2">
                      {detail.orders.map((o) => (
                        <li key={o._id} className="flex flex-wrap items-center gap-3 rounded-xl bg-surface p-3 text-sm">
                          <span className="font-medium">{o.orderNumber}</span>
                          <span className={`chip ${STATUS_STYLES[o.status].cls}`}>{STATUS_STYLES[o.status].label}</span>
                          <span className="text-xs text-muted">{dateShort(o.createdAt)} · {o.items.length} item{o.items.length === 1 ? '' : 's'}</span>
                          <span className="ml-auto font-medium">{taka(o.grandTotal)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ))}
          {data.users.length === 0 && <p className="card p-10 text-center text-muted">No customers match that search.</p>}

          {data.pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button disabled={data.page <= 1} onClick={() => load(q, data.page - 1)} className="btn-ghost">Previous</button>
              <span className="px-3 text-sm text-muted">Page {data.page} of {data.pages}</span>
              <button disabled={data.page >= data.pages} onClick={() => load(q, data.page + 1)} className="btn-ghost">Next</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
