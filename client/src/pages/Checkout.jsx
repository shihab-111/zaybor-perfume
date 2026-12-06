import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Banknote, Smartphone, CreditCard, MapPin } from 'lucide-react';
import api from '@/api/client';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { taka, imgSrc } from '@/lib/format';

const SHIPPING_INSIDE = 60;
const SHIPPING_OUTSIDE = 140;
const FREE_OVER = 2000;

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const saved = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [form, setForm] = useState({
    fullName: saved?.fullName || user?.name || '',
    phone: saved?.phone || user?.phone || '',
    line1: saved?.line1 || '',
    line2: saved?.line2 || '',
    area: saved?.area || '',
    city: saved?.city || 'Dhaka',
    postcode: saved?.postcode || ''
  });
  const [deliveryZone, setDeliveryZone] = useState('inside_dhaka');
  const [payment, setPayment] = useState('cod');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  if (items.length === 0) {
    return (
      <div className="wrap py-20 text-center">
        <h1 className="text-2xl font-semibold">There is nothing to check out</h1>
        <Link to="/shop" className="btn-primary mt-6">Go to the shop</Link>
      </div>
    );
  }

  const shippingFlat = deliveryZone === 'outside_dhaka' ? SHIPPING_OUTSIDE : SHIPPING_INSIDE;
  const shipping = subtotal >= FREE_OVER ? 0 : shippingFlat;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { shippingAddress: form, paymentMethod: payment, note, deliveryZone };
      if (!user) payload.items = items.map((i) => ({ product: i.product, qty: i.qty }));

      const { data } = await api.post('/orders', payload);
      await clear();

      if (user) {
        toast.success('Order placed. We will confirm it shortly.');
        navigate(`/orders/${data.order._id}`);
      } else {
        toast.success(`Order placed! Your order number is ${data.order.orderNumber} — save it to track your order.`, { duration: 8000 });
        navigate('/');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const methods = [
    { id: 'cod', icon: Banknote, title: 'Cash on delivery', body: 'Now available. Pay the rider at your door.', badge: 'New' },
    { id: 'bkash', icon: Smartphone, title: 'bKash', body: 'We will send payment details after confirming.' },
    { id: 'card', icon: CreditCard, title: 'Card', body: 'Pay by card at the door on delivery.' }
  ];

  return (
    <div className="wrap py-8">
      <h1 className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-semibold">Checkout</h1>
      <p className="mt-2 text-muted">Cash on delivery is available — nothing to pay until it arrives.</p>

      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg font-semibold">Where should we deliver?</h2>

            <div className="mt-5">
              <label className="label">Delivery area</label>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${deliveryZone === 'inside_dhaka' ? 'border-leaf bg-sprout/40' : 'border-ink/12 hover:border-leaf/50'}`}
                >
                  <input type="radio" name="zone" value="inside_dhaka" checked={deliveryZone === 'inside_dhaka'} onChange={() => setDeliveryZone('inside_dhaka')} className="sr-only" />
                  <MapPin size={18} className="mt-0.5 shrink-0 text-leaf" />
                  <div>
                    <p className="text-sm font-medium">Inside Dhaka</p>
                    <p className="text-xs text-muted">Delivery fee: {taka(SHIPPING_INSIDE)}</p>
                  </div>
                </label>
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${deliveryZone === 'outside_dhaka' ? 'border-leaf bg-sprout/40' : 'border-ink/12 hover:border-leaf/50'}`}
                >
                  <input type="radio" name="zone" value="outside_dhaka" checked={deliveryZone === 'outside_dhaka'} onChange={() => setDeliveryZone('outside_dhaka')} className="sr-only" />
                  <MapPin size={18} className="mt-0.5 shrink-0 text-leaf" />
                  <div>
                    <p className="text-sm font-medium">Outside Dhaka</p>
                    <p className="text-xs text-muted">Delivery fee: {taka(SHIPPING_OUTSIDE)}</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="fullName">Full name</label>
                <input id="fullName" className="field" value={form.fullName} onChange={set('fullName')} required />
              </div>
              <div>
                <label className="label" htmlFor="phone">Phone number</label>
                <input id="phone" className="field" value={form.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" required />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="line1">House and road</label>
                <input id="line1" className="field" value={form.line1} onChange={set('line1')} placeholder="House 12, Road 5" required />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="line2">Flat, floor or landmark <span className="font-normal text-muted">(optional)</span></label>
                <input id="line2" className="field" value={form.line2} onChange={set('line2')} />
              </div>
              <div>
                <label className="label" htmlFor="area">Area</label>
                <input id="area" className="field" value={form.area} onChange={set('area')} placeholder="Dhanmondi" />
              </div>
              <div>
                <label className="label" htmlFor="city">City</label>
                <input id="city" className="field" value={form.city} onChange={set('city')} required />
              </div>
              <div>
                <label className="label" htmlFor="postcode">Postcode</label>
                <input id="postcode" className="field" value={form.postcode} onChange={set('postcode')} />
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-semibold">How would you like to pay?</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {methods.map(({ id, icon: Icon, title, body, badge }) => (
                <label
                  key={id}
                  className={`cursor-pointer rounded-xl border p-4 transition-colors ${payment === id ? 'border-leaf bg-sprout/40' : 'border-ink/12 hover:border-leaf/50'}`}
                >
                  <input type="radio" name="payment" value={id} checked={payment === id} onChange={() => setPayment(id)} className="sr-only" />
                  <div className="flex items-center justify-between">
                    <Icon size={18} className="text-leaf" />
                    {badge && <span className="chip bg-leaf text-white">{badge}</span>}
                  </div>
                  <p className="mt-2 text-sm font-medium">{title}</p>
                  <p className="mt-0.5 text-xs text-muted">{body}</p>
                </label>
              ))}
            </div>

            <label className="label mt-6" htmlFor="note">Delivery note <span className="font-normal text-muted">(optional)</span></label>
            <textarea id="note" rows="3" className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Call before arriving, gate code, etc." />
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="card p-6">
            <h2 className="text-lg font-semibold">Your order</h2>
            <ul className="mt-4 space-y-3">
              {items.map((i) => (
                <li key={i.product} className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-sprout/50">
                    {i.image && <img src={imgSrc(i.image)} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{i.name}</p>
                    <p className="text-xs text-muted">Qty {i.qty}</p>
                  </div>
                  <span className="text-sm">{taka(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2 border-t border-ink/8 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{taka(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{shipping === 0 ? 'Free' : taka(shipping)}</dd></div>
              <div className="flex justify-between border-t border-ink/8 pt-2 text-base font-semibold">
                <dt>Total</dt><dd className="font-display">{taka(subtotal + shipping)}</dd>
              </div>
            </dl>

            <button type="submit" disabled={saving} className="btn-primary mt-6 w-full py-3">
              {saving ? 'Placing order…' : 'Place order'}
            </button>
            <p className="mt-3 text-center text-xs text-muted">You can cancel free of charge until we pack it.</p>
          </div>
        </aside>
      </form>
    </div>
  );
}