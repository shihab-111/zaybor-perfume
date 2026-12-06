import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, ShieldCheck, RefreshCw } from 'lucide-react';
import api from '@/api/client';
import ProductCard from '@/components/ProductCard';
import PerfumeHeroBanner from '@/components/PerfumeHeroBanner';
import PerfumeRingPortfolio from '@/components/PerfumeRingPortfolio';
import PerfumeVideoSection from '@/components/PerfumeVideoSection';
import { imgSrc } from '@/lib/format';

export default function Home() {
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [fresh, setFresh] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get('/products?sort=newest&limit=8'),
      api.get('/products?limit=24')
    ])
      .then(([c, n, all]) => {
        setCategories(c.data.categories);
        setFresh(n.data.products);
        setAllProducts(all.data.products);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* ---------- Animated 12-Colourway Perfume Hero Banner ---------- */}
      <PerfumeHeroBanner products={allProducts} />

      {/* ---------- Promises (hidden on mobile view) ---------- */}
      <section className="wrap mt-12 relative z-10 hidden gap-4 md:grid md:grid-cols-3">
        {[
          { icon: ShieldCheck, title: '28–35% Extrait oils', body: 'Macerated in small batches for 12-hour skin longevity.' },
          { icon: Truck, title: 'Next-day delivery', body: 'Order by 9pm, arrives tomorrow inside Dhaka.' },
          { icon: RefreshCw, title: 'Sample-first returns', body: 'Test the 2 ml vial first. Unopened flacons return in 7 days.' }
        ].map(({ icon: Icon, title, body }) => (
          <div key={title} className="card flex items-start gap-4 p-6">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sprout text-leaf-700"><Icon size={19} /></span>
            <div>
              <p className="font-medium">{title}</p>
              <p className="mt-1 text-sm text-muted">{body}</p>
            </div>
          </div>
        ))}
      </section>

      {loading && categories.length === 0 ? (
        <section className="wrap mt-14 animate-pulse md:mt-24">
          <div className="h-8 w-48 rounded bg-ink/10" />
          <div className="mt-2 h-4 w-64 rounded bg-ink/8" />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="aspect-[4/5] rounded-xl2 bg-ink/10 sm:aspect-[3/4]" />
            ))}
          </div>
        </section>
      ) : null}

      {/* ---------- Categories ---------- */}
      <section id="collections" className="wrap mt-14 scroll-mt-28 md:mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.75rem)] font-semibold">Shop by scent family</h2>
            <p className="mt-2 text-muted">Five fragrance families, blended in small batches for lasting projection.</p>
          </div>
          <Link to="/shop" className="btn-ghost">All fragrances <ArrowRight size={15} /></Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => (
            <Link key={c._id} to={`/shop?category=${c.slug}`} className="group relative overflow-hidden rounded-xl2 border border-ink/10 bg-surface">
              <div className="aspect-[4/5] bg-sprout/60 sm:aspect-[3/4]">
                {c.image ? (
                  <img src={imgSrc(c.image)} alt={c.name} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]" />
                ) : (
                  <div className="grid h-full place-items-center"><img src="/images/zaybor_logo.jpg" alt="Zaybor Perfume" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-14 w-14 rounded-lg object-cover opacity-70" /></div>
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4 pt-12">
                <p className="font-medium text-white">{c.name}</p>
                <p className="text-xs text-white/70">{c.productCount} scent{c.productCount === 1 ? '' : 's'}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- 3D Interactive Perfume Archive Ring ---------- */}
      <PerfumeRingPortfolio products={allProducts} />

      {/* ---------- Horizontal Side-Scrolling Video Atelier ---------- */}
      <PerfumeVideoSection />

      {/* ---------- New arrivals ---------- */}
      {fresh.length > 0 && (
        <section className="wrap mt-24">
          <h2 className="font-display text-[clamp(1.75rem,3vw,2.75rem)] font-semibold">New releases</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {fresh.slice(0, 5).map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}