import { Link } from 'react-router-dom';
import { Plus, ImageOff } from 'lucide-react';
import { taka, imgSrc } from '@/lib/format';
import { useCart } from '@/context/CartContext';

export default function ProductCard({ product }) {
  const { add, busy } = useCart();
  const off = product.comparePrice > product.price
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;
  const out = product.stock <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl2 border border-ink/10 bg-surface transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(136,19,55,.45)]">
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-sprout/50">
          {product.images?.[0] ? (
            <img
              src={imgSrc(product.images[0])}
              alt={product.name}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
            />
          ) : (
            <div className="grid h-full place-items-center text-leaf/40"><ImageOff size={28} /></div>
          )}
          {off > 0 && !out && (
            <span className="chip absolute left-3 top-3 bg-leaf text-white">{off}% off</span>
          )}
          {out && (
            <span className="chip absolute left-3 top-3 bg-black/80 text-white">Out of stock</span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:gap-2 sm:p-4">
        <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted sm:text-[11px]">{product.brand}</p>
        <Link to={`/product/${product.slug}`} className="line-clamp-2 text-xs font-medium leading-snug hover:text-leaf-700 sm:text-sm">
          {product.name}
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div>
            <p className="font-display text-base font-semibold text-ink sm:text-lg">{taka(product.price)}</p>
            {off > 0 && <p className="text-[11px] text-muted line-through sm:text-xs">{taka(product.comparePrice)}</p>}
            <p className="text-[10.5px] text-muted sm:text-[11px]">{product.unit}</p>
          </div>
          <button
            onClick={() => add(product, 1)}
            disabled={busy || out}
            aria-label={`Add ${product.name} to cart`}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-leaf text-white transition-transform duration-200 hover:scale-105 hover:bg-leaf-600 disabled:scale-100 disabled:bg-ink/15 sm:h-11 sm:w-11"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
