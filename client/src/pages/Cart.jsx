import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingCart, ArrowRight, Banknote } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { taka, imgSrc } from '@/lib/format';
import Empty from '@/components/Empty';

const FREE_OVER = 2000;

export default function Cart() {
  const { items, subtotal, setQty, remove, busy } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="wrap py-16">
        <Empty
          icon={ShoppingCart}
          title="Your cart is empty"
          body="Add a few things from the shop and they will show up here."
          actionLabel="Start shopping"
          actionTo="/shop"
        />
      </div>
    );
  }

    const toFree = Math.max(0, FREE_OVER - subtotal);

  return (
    <div className="wrap py-8">
      <h1 className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-semibold">Your cart</h1>
      <p className="mt-1 text-sm text-muted">{items.length} product{items.length === 1 ? '' : 's'} ready to go.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {items.map((i) => (
            <div key={i.product} className="card flex gap-4 p-4">
              <Link to={`/product/${i.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-sprout/50">
                {i.image && <img src={imgSrc(i.image)} alt="" className="h-full w-full object-cover" />}
              </Link>

              <div className="flex flex-1 flex-col">
                <Link to={`/product/${i.slug}`} className="text-sm font-medium leading-snug hover:text-leaf-700">{i.name}</Link>
                <p className="mt-0.5 text-xs text-muted">{taka(i.price)} per {i.unit}</p>
                {i.qty >= i.stock && <p className="mt-1 text-xs text-clay">That is all the stock we have.</p>}

                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-full border border-ink/12">
                    <button onClick={() => setQty(i.product, i.qty - 1)} disabled={busy} className="grid h-9 w-9 place-items-center rounded-full" aria-label="Decrease quantity">
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{i.qty}</span>
                    <button onClick={() => setQty(i.product, i.qty + 1)} disabled={busy || i.qty >= i.stock} className="grid h-9 w-9 place-items-center rounded-full disabled:opacity-40" aria-label="Increase quantity">
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-display text-base font-semibold">{taka(i.price * i.qty)}</span>
                    <button onClick={() => remove(i.product)} disabled={busy} className="text-muted hover:text-clay" aria-label={`Remove ${i.name}`}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="card p-6">
            <h2 className="text-lg font-semibold">Order summary</h2>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{taka(subtotal)}</dd></div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd className="text-sm text-muted">Calculated at checkout</dd>
              </div>
              <div className="flex justify-between border-t border-ink/8 pt-3 text-base font-semibold">
                <dt>Subtotal</dt><dd className="font-display">{taka(subtotal)}</dd>
              </div>
            </dl>

            {toFree > 0 && (
              <div className="mt-4 rounded-xl bg-sprout px-4 py-3 text-xs text-leaf-700">
                Add {taka(toFree)} more and delivery is free.
              </div>
            )}

            <button onClick={() => navigate('/checkout')} className="btn-primary mt-6 w-full py-3">
              Checkout <ArrowRight size={16} />
            </button>
            <Link to="/shop" className="btn-ghost mt-2 w-full">Keep shopping</Link>
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted">
              <Banknote size={14} className="text-leaf" /> Cash on delivery available
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}