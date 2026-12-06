import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import api from '@/api/client';
import Spinner from '@/components/Spinner';
import ProductForm from './ProductForm';
import { taka, imgSrc } from '@/lib/format';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // product object or 'new'

  const load = async () => {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([
        api.get(`/products?includeInactive=true&limit=48&q=${encodeURIComponent(q)}`),
        api.get('/categories?all=true')
      ]);
      setProducts(p.data.products);
      setCategories(c.data.categories);
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const remove = async (p) => {
    if (!confirm(`Delete “${p.name}”? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${p._id}`);
      setProducts((list) => list.filter((x) => x._id !== p._id));
      toast.success('Product deleted.');
    } catch (e) { toast.error(e.message); }
  };

  const onSaved = () => { setEditing(null); load(); };

  if (editing) {
    return (
      <ProductForm
        product={editing === 'new' ? null : editing}
        categories={categories}
        onCancel={() => setEditing(null)}
        onSaved={onSaved}
      />
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <p className="mt-1 text-sm text-muted">Add stock, change prices, hide items from the shop.</p>
        </div>
        <button onClick={() => setEditing('new')} className="btn-primary ml-auto"><Plus size={16} /> Add product</button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); load(); }} className="relative mt-6 max-w-sm">
        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input className="field pl-10" placeholder="Search by name or brand" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>

      {loading ? <Spinner label="Loading products" /> : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-ink/8 text-left text-xs text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Stock</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-sprout/30">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-sprout/50">
                        {p.images?.[0] && <img src={imgSrc(p.images[0])} alt="" className="h-full w-full object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{p.name}</p>
                        <p className="text-xs text-muted">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted">{p.category?.name || '—'}</td>
                  <td className="px-5 py-3">{taka(p.price)}</td>
                  <td className="px-5 py-3">
                    <span className={p.stock === 0 ? 'text-clay' : p.stock <= 5 ? 'text-amber-300' : ''}>{p.stock}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`chip ${p.isActive ? 'bg-sprout text-leaf-700' : 'bg-ink/8 text-muted'}`}>
                      {p.isActive ? 'Live' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setEditing(p)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-sprout" aria-label={`Edit ${p.name}`}><Pencil size={15} /></button>
                      <button onClick={() => remove(p)} className="grid h-9 w-9 place-items-center rounded-lg text-clay hover:bg-clay/10" aria-label={`Delete ${p.name}`}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan="6" className="px-5 py-10 text-center text-muted">No products match that search. Add your first one above.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
