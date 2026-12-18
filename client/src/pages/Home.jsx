import { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api, { getCategoriesCached } from '@/api/client';
import ProductCard from '@/components/ProductCard';
import PerfumeHeroBanner from '@/components/PerfumeHeroBanner';
import BrandEssenceSection from '@/components/BrandEssenceSection';
import { imgSrc } from '@/lib/format';

const PerfumeRingPortfolio = lazy(() => import('@/components/PerfumeRingPortfolio'));
const PerfumeVideoSection = lazy(() => import('@/components/PerfumeVideoSection'));
const CustomerReviewSection = lazy(() => import('@/components/CustomerReviewSection'));

export default function Home() {
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [fresh, setFresh] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getCategoriesCached(),
      api.get('/products?sort=newest&limit=8'),
      api.get('/products?limit=24')
    ])
      .then(([cats, n, all]) => {
        setCategories(cats);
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

      {/* ---------- Premium House Narrative & Animated Floral Bloom ---------- */}
      <BrandEssenceSection />

      {loading && categories.length === 0 ? (
        <section className="wrap mt-10 animate-pulse md:mt-14">
          <div className="h-8 w-48 rounded bg-ink/10" />
          <div className="mt-2 h-4 w-64 rounded bg-ink/8" />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="aspect-[4/5] rounded-xl2 bg-ink/10 sm:aspect-[3/4]" />
            ))}
          </div>
        </section>
      ) : null}

      {/* ---------- Categories ---------- */}
      <section id="collections" data-reveal="left" className="wrap mt-10 scroll-mt-24 md:mt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[clamp(1.65rem,3vw,2.6rem)] font-semibold">Shop by scent family</h2>
            <p className="mt-1.5 text-sm text-muted sm:text-base">Five fragrance families, blended in small batches for lasting projection.</p>
          </div>
          <Link to="/shop" className="btn-ghost">All fragrances <ArrowRight size={15} /></Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {categories.map((c) => (
            <Link key={c._id} to={`/shop?category=${c.slug}`} className="group relative overflow-hidden rounded-xl2 border border-ink/10 bg-surface">
              <div className="aspect-[4/5] bg-sprout/60 sm:aspect-[3/4]">
                {c.image ? (
                  <img src={imgSrc(c.image)} alt={c.name} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]" />
                ) : (
                  <div className="grid h-full place-items-center"><img src="/images/zaybor_logo.jpg" alt="Zaybor Perfume" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-14 w-14 rounded-lg object-cover opacity-70" /></div>
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-3.5 pt-10 sm:p-4 sm:pt-12">
                <p className="text-sm font-medium text-white sm:text-base">{c.name}</p>
                <p className="text-[11px] text-white/70 sm:text-xs">{c.productCount} scent{c.productCount === 1 ? '' : 's'}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- 3D Interactive Perfume Archive Ring ---------- */}
      <div className="mt-10 md:mt-16">
        <Suspense fallback={<div className="h-[540px] w-full" aria-hidden="true" />}>
          <PerfumeRingPortfolio products={allProducts} />
        </Suspense>
      </div>

      {/* ---------- Horizontal Side-Scrolling Video Atelier ---------- */}
      <Suspense fallback={<div className="wrap mt-12 h-[420px] md:mt-16" aria-hidden="true" />}>
        <PerfumeVideoSection />
      </Suspense>

      {/* ---------- New arrivals ---------- */}
      {fresh.length > 0 && (
        <section data-reveal="left" className="wrap mt-12 md:mt-16">
          <h2 className="font-display text-[clamp(1.65rem,3vw,2.6rem)] font-semibold">New releases</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-7 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {fresh.slice(0, 5).map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      {/* ---------- Animated Customer Reviews (right before Footer) ---------- */}
      <Suspense fallback={<div className="wrap mt-12 h-[340px] md:mt-16" aria-hidden="true" />}>
        <CustomerReviewSection />
      </Suspense>
    </div>
  );
}