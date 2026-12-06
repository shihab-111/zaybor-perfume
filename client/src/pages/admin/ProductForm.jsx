import { useState } from 'react';
import toast from 'react-hot-toast';
import { ChevronLeft, X, Upload } from 'lucide-react';
import api from '@/api/client';
import { imgSrc } from '@/lib/format';

export default function ProductForm({ product, categories, onCancel, onSaved }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    brand: product?.brand || 'Zaybor Perfume',
    category: product?.category?._id || product?.category || categories[0]?._id || '',
    price: product?.price ?? '',
    comparePrice: product?.comparePrice ?? '',
    stock: product?.stock ?? 0,
    unit: product?.unit || 'pc',
    tags: (product?.tags || []).join(', '),
    isFeatured: product?.isFeatured || false,
    isActive: product?.isActive ?? true
  });
  const [existing, setExisting] = useState(product?.images || []);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const pickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    if (existing.length + files.length + picked.length > 6) {
      return toast.error('Six images per product is the limit.');
    }
    setFiles((f) => [...f, ...picked]);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (existing.length + files.length === 0) return toast.error('Add at least one product photo.');
    setBusy(true);

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append('existingImages', JSON.stringify(existing));
    files.forEach((f) => fd.append('images', f));

    try {
      if (product) await api.put(`/products/${product._id}`, fd);
      else await api.post('/products', fd);
      toast.success(product ? 'Product updated.' : 'Product added.');
      onSaved();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  return (
    <div>
      <button onClick={onCancel} className="mb-6 flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ChevronLeft size={16} /> Back to products
      </button>

      <h1 className="text-2xl font-semibold">{product ? 'Edit product' : 'Add a product'}</h1>

      <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg font-semibold">Details</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label className="label" htmlFor="name">Product name</label>
                <input id="name" className="field" value={form.name} onChange={set('name')} required />
              </div>
              <div>
                <label className="label" htmlFor="description">Description</label>
                <textarea id="description" rows="4" className="field" value={form.description} onChange={set('description')} placeholder="What it is, why it is good, how it is used." />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="brand">Brand</label>
                  <input id="brand" className="field" value={form.brand} onChange={set('brand')} />
                </div>
                <div>
                  <label className="label" htmlFor="category">Category</label>
                  <select id="category" className="field" value={form.category} onChange={set('category')} required>
                    {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label" htmlFor="tags">Tags <span className="font-normal text-muted">(comma separated, helps search)</span></label>
                <input id="tags" className="field" value={form.tags} onChange={set('tags')} placeholder="oud, saffron, extrait, amber" />
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-semibold">Photos</h2>
            <p className="mt-1 text-sm text-muted">The first photo is what shoppers see in the grid. Up to six, 5MB each.</p>

            <div className="mt-4 flex flex-wrap gap-3">
              {existing.map((img) => (
                <div key={img} className="relative h-24 w-24 overflow-hidden rounded-xl border border-ink/10">
                  <img src={imgSrc(img)} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setExisting((e) => e.filter((x) => x !== img))}
                    className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/75 text-white" aria-label="Remove image">
                    <X size={13} />
                  </button>
                </div>
              ))}
              {files.map((f, i) => (
                <div key={i} className="relative h-24 w-24 overflow-hidden rounded-xl border border-leaf">
                  <img src={URL.createObjectURL(f)} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setFiles((list) => list.filter((_, idx) => idx !== i))}
                    className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/75 text-white" aria-label="Remove image">
                    <X size={13} />
                  </button>
                </div>
              ))}

              <label className="grid h-24 w-24 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-ink/15 text-muted hover:border-leaf hover:text-leaf">
                <input type="file" accept="image/*" multiple className="sr-only" onChange={pickFiles} />
                <Upload size={20} />
              </label>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg font-semibold">Pricing and stock</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label className="label" htmlFor="price">Selling price (৳)</label>
                <input id="price" type="number" min="0" step="1" className="field" value={form.price} onChange={set('price')} required />
              </div>
              <div>
                <label className="label" htmlFor="comparePrice">Was price (৳) <span className="font-normal text-muted">optional</span></label>
                <input id="comparePrice" type="number" min="0" step="1" className="field" value={form.comparePrice} onChange={set('comparePrice')} />
                <p className="mt-1 text-xs text-muted">Set this higher than the selling price to show a discount badge.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="stock">Stock</label>
                  <input id="stock" type="number" min="0" className="field" value={form.stock} onChange={set('stock')} required />
                </div>
                <div>
                  <label className="label" htmlFor="unit">Sold per</label>
                  <input id="unit" className="field" value={form.unit} onChange={set('unit')} placeholder="50 ml, 100 ml, 12 ml attar" />
                </div>
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-semibold">Visibility</h2>
            <label className="mt-4 flex items-center gap-3 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={set('isActive')} className="h-4 w-4 accent-leaf" />
              Show in the shop
            </label>
            <label className="mt-3 flex items-center gap-3 text-sm">
              <input type="checkbox" checked={form.isFeatured} onChange={set('isFeatured')} className="h-4 w-4 accent-leaf" />
              Feature on the home page
            </label>
          </section>

          <div className="flex gap-3">
            <button type="button" onClick={onCancel} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={busy} className="btn-primary flex-1">
              {busy ? 'Saving…' : product ? 'Save changes' : 'Add product'}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
