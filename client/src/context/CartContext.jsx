import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import api from '@/api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const GUEST_KEY = 'am_guest_cart';
const readGuest = () => {
  try { return JSON.parse(localStorage.getItem(GUEST_KEY)) || []; } catch { return []; }
};
const writeGuest = (items) => localStorage.setItem(GUEST_KEY, JSON.stringify(items));

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const merged = useRef(false);

  const loadServerCart = useCallback(async () => {
    const { data } = await api.get('/cart');
    setItems(data.cart.items);
  }, []);

  const hydrateGuest = useCallback(async () => {
    const raw = readGuest();
    if (raw.length === 0) return setItems([]);
    const results = await Promise.all(
      raw.map(async ({ product, qty }) => {
        try {
          const { data } = await api.get(`/products/${product}`);
          const p = data.product;
          return { product: p._id, name: p.name, slug: p.slug, price: p.price, comparePrice: p.comparePrice, image: p.images?.[0] || '', stock: p.stock, unit: p.unit, qty };
        } catch { return null; }
      })
    );
    setItems(results.filter(Boolean));
  }, []);

  useEffect(() => {
    if (authLoading) return;
    (async () => {
      if (user) {
        if (!merged.current) {
          merged.current = true;
          const guest = readGuest();
          if (guest.length) {
            try { await api.post('/auth/merge-cart', { items: guest }); localStorage.removeItem(GUEST_KEY); } catch { /* keep guest cart */ }
          }
        }
        await loadServerCart();
      } else {
        merged.current = false;
        await hydrateGuest();
      }
    })();
  }, [user, authLoading, loadServerCart, hydrateGuest]);

  const add = async (product, qty = 1) => {
    setBusy(true);
    try {
      if (user) {
        const { data } = await api.post('/cart', { productId: product._id, qty });
        setItems(data.cart.items);
      } else {
        const guest = readGuest();
        const line = guest.find((g) => g.product === product._id);
        const next = (line?.qty || 0) + qty;
        if (next > product.stock) throw new Error(`Only ${product.stock} left in stock.`);
        if (line) line.qty = next; else guest.push({ product: product._id, qty });
        writeGuest(guest);
        await hydrateGuest();
      }
      toast.success(`${product.name} added to cart`);
    } catch (e) {
      toast.error(e.message);
    } finally { setBusy(false); }
  };

  const setQty = async (productId, qty) => {
    setBusy(true);
    try {
      if (user) {
        const { data } = await api.put(`/cart/${productId}`, { qty });
        setItems(data.cart.items);
      } else {
        let guest = readGuest();
        if (qty < 1) guest = guest.filter((g) => g.product !== productId);
        else guest = guest.map((g) => (g.product === productId ? { ...g, qty } : g));
        writeGuest(guest);
        await hydrateGuest();
      }
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  const remove = async (productId) => {
    setBusy(true);
    try {
      if (user) {
        const { data } = await api.delete(`/cart/${productId}`);
        setItems(data.cart.items);
      } else {
        writeGuest(readGuest().filter((g) => g.product !== productId));
        await hydrateGuest();
      }
      toast.success('Removed from cart');
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  const clear = async () => {
    if (user) { try { await api.delete('/cart'); } catch { /* noop */ } }
    localStorage.removeItem(GUEST_KEY);
    setItems([]);
  };

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{ items, count, subtotal, busy, add, setQty, remove, clear, reload: user ? loadServerCart : hydrateGuest }}>
      {children}
    </CartContext.Provider>
  );
}
