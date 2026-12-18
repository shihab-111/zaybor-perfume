import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, ChevronLeft, Truck, ShieldCheck, ImageOff } from 'lucide-react';
import api from '@/api/client';
import Spinner from '@/components/Spinner';
import ProductCard from '@/components/ProductCard';
import { taka, imgSrc } from '@/lib/format';
import { useCart } from '@/context/CartContext';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { add, busy } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setQty(1);
    setActive(0);
    api
      .get(`/products/${slug}`)
      .then(({ data }) => { setProduct(data.product); setRelated(data.related); })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [slug]);

  if (loading) return <Spinner label="Loading product" />;
  if (!product) {
    return (
      <div className="wrap py-20 text-center">
        <h1 className="text-2xl font-semibold">This product is no longer listed</h1>
        <p className="mt-2 text-sm text-muted">It may have sold out or been removed.</p>
        <Link to="/shop" className="btn-primary mt-6">Browse the shop</Link>
      </div>
    );
  }

  const off = product.comparePrice > product.price
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100) : 0;
  const out = product.stock <= 0;

  const buyNow = async () => {
    await add(product, qty);
    navigate('/cart');
  };

  return (
    <div className="wrap py-8">
      <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ChevronLeft size={16} /> Back
      </button>

      <div className="grid gap-7 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="card aspect-square overflow-hidden bg-sprout/40 p-0">
            {product.images?.[active] ? (
              <img src={imgSrc(product.images[active])} alt={product.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-leaf/40"><ImageOff size={40} /></div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="rail mt-3 flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => setActive(i)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${i === active ? 'border-leaf' : 'border-transparent'}`}
                  aria-label={`View image ${i + 1}`}
                >
                  <img src={imgSrc(img)} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <Link to={`/shop?category=${product.category?.slug}`} className="chip bg-sprout text-leaf-700">
            {product.category?.name}
          </Link>
          <h1 className="mt-4 font-display text-[clamp(1.7rem,2.6vw,2.5rem)] font-semibold leading-tight">{product.name}</h1>
          <p className="mt-1 text-sm text-muted">{product.brand} · {product.unit}</p>

          <div className="mt-6 flex items-end gap-3">
            <span className="font-display text-4xl font-semibold">{taka(product.price)}</span>
            {off > 0 && (
              <>
                <span className="text-lg text-muted line-through">{taka(product.comparePrice)}</span>
                <span className="chip bg-leaf text-white">Save {off}%</span>
              </>
            )}
          </div>

          <p className="mt-2 text-sm">
            {out ? (
              <span className="text-clay">Out of stock — check back soon.</span>
            ) : product.stock <= 5 ? (
              <span className="text-clay">Only {product.stock} left in stock.</span>
            ) : (
              <span className="text-leaf-700">In stock, ready to ship.</span>
            )}
          </p>

          {product.description && (
            <p className="mt-6 max-w-prose text-sm leading-relaxed text-muted">{product.description}</p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-ink/12 bg-surface">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} className="grid h-11 w-11 place-items-center rounded-full disabled:opacity-40" aria-label="Decrease quantity">
                <Minus size={16} />
              </button>
              <span className="w-10 text-center text-sm font-medium">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} disabled={qty >= product.stock} className="grid h-11 w-11 place-items-center rounded-full disabled:opacity-40" aria-label="Increase quantity">
                <Plus size={16} />
              </button>
            </div>

            <button onClick={() => add(product, qty)} disabled={busy || out} className="btn-ghost h-11 px-6">
              <ShoppingBag size={16} /> Add to cart
            </button>
            <button onClick={buyNow} disabled={busy || out} className="btn-primary h-11 px-6">Buy now</button>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="card flex items-start gap-3 p-4">
              <Truck size={18} className="mt-0.5 shrink-0 text-leaf" />
              <div>
                <p className="text-sm font-medium">Next-day delivery</p>
                <p className="text-xs text-muted">Free on orders over ৳2,000 inside Dhaka.</p>
              </div>
            </div>
            <div className="card flex items-start gap-3 p-4">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-leaf" />
              <div>
                <p className="text-sm font-medium">Complimentary 2 ml vial</p>
                <p className="text-xs text-muted">Try on skin first before unsealing the full bottle.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section data-reveal="left" className="mt-12 md:mt-16">
          <h2 className="text-2xl font-semibold">More from {product.category?.name}</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
