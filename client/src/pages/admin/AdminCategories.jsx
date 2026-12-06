import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Upload, X } from 'lucide-react';
import api from '@/api/client';
import Spinner from '@/components/Spinner';
import { imgSrc } from '@/lib/format';

const blank = { name: '', description: '', order: 0, isActive: true };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/categories?all=true').then(({ data }) => setCategories(data.categories)).catch((e) => toast.error(e.message)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData();
    Object.entries(form).filter(([k]) => k !== '_id' && k !== 'image').forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('image', file);
    try {
      if (form._id) await api.put(`/categories/${form._id}`, fd);
      else await api.post('/categories', fd);
      toast.success(form._id ? 'Category updated.' : 'Category added.');
      setForm(null); setFile(null); load();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const remove = async (c) => {
    if (!confirm(`Delete “${c.name}”?`)) return;
    try { await api.delete(`/categories/${c._id}`); toast.success('Category deleted.'); load(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Categories</h1>
          <p className="mt-1 text-sm text-muted">The scent families shoppers browse. Order controls where they appear.</p>
        </div>
        <button onClick={() => { setForm({ ...blank }); setFile(null); }} className="btn-primary ml-auto"><Plus size={16} /> Add category</button>
      </div>

      {form && (
        <form onSubmit={save} className="card mt-6 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{form._id ? 'Edit category' : 'New category'}</h2>
            <button type="button" onClick={() => setForm(null)} className="grid h-9 w-9 place-items-center rounded-full border border-ink/12" aria-label="Close"><X size={16} /></button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="cname">Name</label>
              <input id="cname" className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="label" htmlFor="corder">Display order</label>
              <input id="corder" type="number" className="field" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="cdesc">Description</label>
              <input id="cdesc" className="field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Shown at the top of the category page" />
            </div>
            <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
              <label className="flex h-20 w-28 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-ink/15 text-muted hover:border-leaf">
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files[0])} />
                {file ? <img src={URL.createObjectURL(file)} alt="" className="h-full w-full object-cover" />
                  : form.image ? <img src={imgSrc(form.image)} alt="" className="h-full w-full object-cover" />
                  : <Upload size={18} />}
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-leaf" />
                Show in the shop
              </label>
            </div>
          </div>

          <button type="submit" disabled={busy} className="btn-primary mt-6">{busy ? 'Saving…' : 'Save category'}</button>
        </form>
      )}

      {loading ? <Spinner label="Loading categories" /> : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c._id} className="card overflow-hidden">
              <div className="aspect-[5/2] bg-sprout/50">
                {c.image ? <img src={imgSrc(c.image)} alt="" className="h-full w-full object-cover" />
                  : <div className="grid h-full place-items-center"><img src="/images/zaybor_logo.jpg" alt="Zaybor Perfume" referrerPolicy="no-referrer" className="h-10 w-10 rounded-lg object-cover opacity-70" /></div>}
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{c.name}</p>
                  {!c.isActive && <span className="chip bg-ink/8 text-muted">Hidden</span>}
                </div>
                <p className="mt-1 text-xs text-muted">{c.productCount} product{c.productCount === 1 ? '' : 's'} · order {c.order}</p>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => { setForm({ ...c }); setFile(null); }} className="btn-ghost h-9 flex-1 text-xs"><Pencil size={14} /> Edit</button>
                  <button onClick={() => remove(c)} className="btn-ghost h-9 px-3 text-clay hover:border-clay" aria-label="Delete"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
