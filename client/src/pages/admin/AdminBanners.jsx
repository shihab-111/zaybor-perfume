import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Upload, X } from 'lucide-react';
import api from '@/api/client';
import Spinner from '@/components/Spinner';
import { imgSrc } from '@/lib/format';

const blank = { title: '', subtitle: '', ctaLabel: 'Shop now', ctaLink: '/shop', placement: 'hero', order: 0, isActive: true };

export default function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/banners?all=true').then(({ data }) => setBanners(data.banners)).catch((e) => toast.error(e.message)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData();
    Object.entries(form).filter(([k]) => !['_id', 'image', 'createdAt', 'updatedAt', '__v'].includes(k)).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('image', file);
    try {
      if (form._id) await api.put(`/banners/${form._id}`, fd);
      else await api.post('/banners', fd);
      toast.success(form._id ? 'Banner updated.' : 'Banner added.');
      setForm(null); setFile(null); load();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const remove = async (b) => {
    if (!confirm(`Delete the banner “${b.title}”?`)) return;
    try { await api.delete(`/banners/${b._id}`); toast.success('Banner deleted.'); load(); }
    catch (e) { toast.error(e.message); }
  };

  const toggle = async (b) => {
    const fd = new FormData();
    fd.append('isActive', String(!b.isActive));
    try { await api.put(`/banners/${b._id}`, fd); load(); } catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Home banners</h1>
          <p className="mt-1 text-sm text-muted">Active banners rotate on the home page in the order you set.</p>
        </div>
        <button onClick={() => { setForm({ ...blank }); setFile(null); }} className="btn-primary ml-auto"><Plus size={16} /> Add banner</button>
      </div>

      {form && (
        <form onSubmit={save} className="card mt-6 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{form._id ? 'Edit banner' : 'New banner'}</h2>
            <button type="button" onClick={() => setForm(null)} className="grid h-9 w-9 place-items-center rounded-full border border-ink/12" aria-label="Close"><X size={16} /></button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="btitle">Headline</label>
              <input id="btitle" className="field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="bsub">Supporting line</label>
              <input id="bsub" className="field" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="bcta">Button text</label>
              <input id="bcta" className="field" value={form.ctaLabel} onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="blink">Button link</label>
              <input id="blink" className="field" value={form.ctaLink} onChange={(e) => setForm({ ...form, ctaLink: e.target.value })} placeholder="/shop?category=oud-and-woods" />
            </div>
            <div>
              <label className="label" htmlFor="border">Display order</label>
              <input id="border" type="number" className="field" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
            </div>
            <div className="flex items-end gap-4">
              <label className="flex h-20 w-32 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-ink/15 text-muted hover:border-leaf">
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files[0])} />
                {file ? <img src={URL.createObjectURL(file)} alt="" className="h-full w-full object-cover" />
                  : form.image ? <img src={imgSrc(form.image)} alt="" className="h-full w-full object-cover" />
                  : <Upload size={18} />}
              </label>
              <label className="mb-2 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-leaf" />
                Live
              </label>
            </div>
          </div>

          <button type="submit" disabled={busy} className="btn-primary mt-6">{busy ? 'Saving…' : 'Save banner'}</button>
        </form>
      )}

      {loading ? <Spinner label="Loading banners" /> : (
        <div className="mt-6 space-y-3">
          {banners.map((b) => (
            <div key={b._id} className="card flex flex-wrap items-center gap-4 p-4">
              <div className="h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-leaf-deep">
                {b.image && <img src={imgSrc(b.image)} alt="" className="h-full w-full object-cover opacity-80" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{b.title}</p>
                <p className="truncate text-xs text-muted">{b.subtitle}</p>
                <p className="mt-1 text-xs text-muted">{b.ctaLabel} → {b.ctaLink} · order {b.order}</p>
              </div>
              <button onClick={() => toggle(b)} className={`chip ${b.isActive ? 'bg-sprout text-leaf-700' : 'bg-ink/8 text-muted'}`}>
                {b.isActive ? 'Live' : 'Hidden'}
              </button>
              <div className="flex gap-1">
                <button onClick={() => { setForm({ ...b }); setFile(null); }} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-sprout" aria-label="Edit banner"><Pencil size={15} /></button>
                <button onClick={() => remove(b)} className="grid h-9 w-9 place-items-center rounded-lg text-clay hover:bg-clay/10" aria-label="Delete banner"><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
          {banners.length === 0 && <p className="card p-10 text-center text-muted">No banners yet. Add one to fill the home page hero.</p>}
        </div>
      )}
    </div>
  );
}
