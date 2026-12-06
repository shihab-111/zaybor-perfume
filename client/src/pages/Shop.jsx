import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, PackageSearch, X } from 'lucide-react';
import api from '@/api/client';
import ProductCard from '@/components/ProductCard';
import Spinner from '@/components/Spinner';
import Empty from '@/components/Empty';

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Best selling' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' }
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ products: [], pages: 0, total: 0, page: 1 });
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const category = params.get('category') || '';
  const q = params.get('q') || '';
  const sort = params.get('sort') || 'newest';
  const min = params.get('min') || '';
  const max = params.get('max') || '';
  const page = Number(params.get('page') || 1);

  const patch = (next) => {
    const merged = Object.fromEntries(params);
    Object.entries(next).forEach(([k, v]) => (v === '' || v == null ? delete merged[k] : (merged[k] = v)));
    if (!('page' in next)) delete merged.page;
    setParams(merged);
  };

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products?${params.toString()}&limit=12`)
      .then(({ data }) => setData(data))
      .catch(() => setData({ products: [], pages: 0, total: 0, page: 1 }))
      .finally(() => setLoading(false));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [params]);

  const activeCat = categories.find((c) => c.slug === category);
  const hasFilters = category || q || min || max;

  const Filters = (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-sm font-semibold">Scent family</p>
        <div className="flex flex-col gap-1">
          <button onClick={() => patch({ category: '' })} className={`rounded-lg px-3 py-2 text-left text-sm ${!category ? 'bg-sprout font-medium text-leaf-700' : 'text-muted hover:bg-sprout/50'}`}>
            All fragrances
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              onClick={() => patch({ category: c.slug })}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${category === c.slug ? 'bg-sprout font-medium text-leaf-700' : 'text-muted hover:bg-sprout/50'}`}
            >
              {c.name} <span className="text-xs">{c.productCount}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold">Price range (৳)</p>
        <div className="flex items-center gap-2">
          <input type="number" min="0" placeholder="Min" defaultValue={min} onBlur={(e) => patch({ min: e.target.value })} className="field" />
          <span className="text-muted">–</span>
          <input type="number" min="0" placeholder="Max" defaultValue={max} onBlur={(e) => patch({ max: e.target.value })} className="field" />
        </div>
      </div>

      {hasFilters && (
        <button onClick={() => setParams({})} className="btn-ghost w-full">
          <X size={15} /> Clear filters
        </button>
      )}
    </div>
  );

  return (
    <div className="wrap py-10">
      <header className="mb-6">
        <h1 className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-semibold">
          {q ? `Results for “${q}”` : activeCat ? activeCat.name : 'Everything in store'}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {activeCat?.description || `${data.total} product${data.total === 1 ? '' : 's'} available right now.`}
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="card sticky top-24 p-5">{Filters}</div>
        </aside>

        <div>
          <div className="mb-5 flex items-center gap-3">
            <button onClick={() => setFiltersOpen(true)} className="btn-ghost lg:hidden">
              <SlidersHorizontal size={15} /> Filters
            </button>
            <select value={sort} onChange={(e) => patch({ sort: e.target.value })} className="field ml-auto w-auto" aria-label="Sort products">
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          {loading ? (
            <Spinner label="Fetching products" />
          ) : data.products.length === 0 ? (
            <Empty
              icon={PackageSearch}
              title="Nothing matched that"
              body="Try a different scent family, a wider price range, or a simpler search term."
              actionLabel="Browse all fragrances"
              actionTo="/shop"
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                {data.products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>

              {data.pages > 1 && (
                <nav className="mt-10 flex items-center justify-center gap-2">
                  <button disabled={page <= 1} onClick={() => patch({ page: page - 1 })} className="btn-ghost">Previous</button>
                  <span className="px-3 text-sm text-muted">Page {data.page} of {data.pages}</span>
                  <button disabled={page >= data.pages} onClick={() => patch({ page: page + 1 })} className="btn-ghost">Next</button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* mobile filter sheet */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setFiltersOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-y-auto rounded-t-xl2 border-t border-ink/10 bg-surface p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Filters</h2>
              <button onClick={() => setFiltersOpen(false)} className="grid h-9 w-9 place-items-center rounded-full border border-ink/12" aria-label="Close filters">
                <X size={18} />
              </button>
            </div>
            {Filters}
            <button onClick={() => setFiltersOpen(false)} className="btn-primary mt-6 w-full">Show {data.total} results</button>
          </div>
        </div>
      )}
    </div>
  );
}
