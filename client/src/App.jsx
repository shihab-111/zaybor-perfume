import { Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect, useRef, Suspense, lazy } from 'react';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AmbientBackground from '@/components/AmbientBackground';
import { RequireAuth, RequireAdmin } from '@/components/ProtectedRoute';

import Home from '@/pages/Home';

const AdminLayout = lazy(() => import('@/components/AdminLayout'));
const Shop = lazy(() => import('@/pages/Shop'));
const ProductDetail = lazy(() => import('@/pages/ProductDetail'));
const Cart = lazy(() => import('@/pages/Cart'));
const Checkout = lazy(() => import('@/pages/Checkout'));
const Orders = lazy(() => import('@/pages/Orders'));
const OrderDetail = lazy(() => import('@/pages/OrderDetail'));
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const Account = lazy(() => import('@/pages/Account'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const Dashboard = lazy(() => import('@/pages/admin/Dashboard'));
const AdminProducts = lazy(() => import('@/pages/admin/AdminProducts'));
const AdminOrders = lazy(() => import('@/pages/admin/AdminOrders'));
const AdminCategories = lazy(() => import('@/pages/admin/AdminCategories'));
const AdminBanners = lazy(() => import('@/pages/admin/AdminBanners'));
const AdminCustomers = lazy(() => import('@/pages/admin/AdminCustomers'));

function useScrollRevealLeft(containerRef) {
  const { pathname } = useLocation();

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const getNodes = () => root.querySelectorAll('[data-reveal="left"]');
    const clearNode = (el) => {
      if (!el) return;
      el.classList.remove('reveal-pending', 'reveal-in');
      el.style.opacity = '';
      el.style.transform = '';
      el.style.transition = '';
      el.style.willChange = '';
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      getNodes().forEach(clearNode);
      return;
    }

    // Track state per element: 'pending' | 'animating' | 'done'
    const states = new WeakMap();
    const timers = new WeakMap();
    const pendingRafs = new WeakMap();
    let scrollRaf = 0;

    const getDuration = () => (window.innerWidth < 640 ? 680 : 820);

    const cancelPending = (el) => {
      const t = timers.get(el);
      if (t) {
        window.clearTimeout(t);
        timers.delete(el);
      }
      const r = pendingRafs.get(el);
      if (r) {
        cancelAnimationFrame(r);
        pendingRafs.delete(el);
      }
    };

    const markDone = (el) => {
      cancelPending(el);
      clearNode(el);
      states.set(el, 'done');
    };

    const prime = (el) => {
      if (states.get(el) === 'pending') return;
      cancelPending(el);
      el.classList.remove('reveal-in');
      el.classList.add('reveal-pending');
      states.set(el, 'pending');
    };

    const startReveal = (el, needsPaintFrame = false) => {
      const state = states.get(el);
      if (state === 'animating' || state === 'done') return;

      cancelPending(el);
      states.set(el, 'animating');

      const run = () => {
        // Confirm element is still marked animating before triggering transition
        if (states.get(el) !== 'animating') return;

        el.classList.remove('reveal-pending');
        el.classList.add('reveal-in');

        const finish = (e) => {
          if (e && (e.target !== el || e.propertyName !== 'transform')) return;
          el.removeEventListener('transitionend', finish);
          if (states.get(el) === 'animating') markDone(el);
        };
        el.addEventListener('transitionend', finish);

        const t = window.setTimeout(() => {
          el.removeEventListener('transitionend', finish);
          if (states.get(el) === 'animating') markDone(el);
        }, getDuration() + 140);
        timers.set(el, t);
      };

      if (needsPaintFrame) {
        el.classList.remove('reveal-in');
        el.classList.add('reveal-pending');
        // Commit initial offscreen transform in the browser before transitioning
        void el.offsetWidth;
        const r1 = requestAnimationFrame(() => {
          const r2 = requestAnimationFrame(run);
          pendingRafs.set(el, r2);
        });
        pendingRafs.set(el, r1);
      } else {
        // Ensure pending class style was flushed before swapping to reveal-in
        void el.offsetWidth;
        run();
      }
    };

    const evaluate = (isInitial = false) => {
      scrollRaf = 0;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight
      );
      const atBottom = scrollY + vh >= docHeight - 28;
      const triggerY = vh * 0.86;
      const rearmY = vh + 110;
      const nodes = getNodes();

      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        const state = states.get(el);
        const rect = el.getBoundingClientRect();

        // Already scrolled past the top of viewport -> ensure crisp visible state
        if (rect.bottom <= 0) {
          if (state !== 'done') markDone(el);
          continue;
        }

        // Far below the viewport -> prime (or re-arm when scrolling back up) so next scroll replays smoothly
        if (rect.top > rearmY) {
          if (state !== 'pending') prime(el);
          continue;
        }

        // Entering viewport cleanly from below (or at bottom of page so Footer never stays hidden)
        if (rect.top <= triggerY || atBottom) {
          if (state === 'pending') {
            startReveal(el, false);
          } else if (!state) {
            if (isInitial && rect.top < vh * 0.55) {
              markDone(el);
            } else {
              startReveal(el, true);
            }
          }
          continue;
        }

        // Between triggerY and rearmY -> wait primed right below threshold so slide starts inside view
        if (!state) {
          prime(el);
        }
      }
    };

    const scheduleEval = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(() => evaluate(false));
    };

    // Initial synchronous setup for first paint
    evaluate(true);

    // Re-evaluate as images/fonts/lazy sections load and shift layout heights
    const mo = new MutationObserver(scheduleEval);
    mo.observe(root, { childList: true, subtree: true });

    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(scheduleEval) : null;
    if (ro) ro.observe(root);

    window.addEventListener('scroll', scheduleEval, { passive: true });
    window.addEventListener('resize', scheduleEval, { passive: true });
    window.addEventListener('load', scheduleEval, { passive: true });

    return () => {
      mo.disconnect();
      if (ro) ro.disconnect();
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener('scroll', scheduleEval);
      window.removeEventListener('resize', scheduleEval);
      window.removeEventListener('load', scheduleEval);
      getNodes().forEach((el) => {
        cancelPending(el);
        clearNode(el);
      });
    };
  }, [containerRef, pathname]);
}

function StoreLayout() {
  const layoutRef = useRef(null);
  useScrollRevealLeft(layoutRef);

  return (
    <div ref={layoutRef} className="relative flex min-h-screen flex-col">
      <AmbientBackground />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1 overflow-x-clip"><Outlet /></main>
        <Footer />
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-leaf border-t-transparent" />
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Toaster
        position="top-center"
        toastOptions={{
          style: { background: '#1E0F15', color: '#FBF3F5', border: '1px solid rgba(253,164,175,0.2)', fontSize: '14px', borderRadius: '12px' },
          success: { iconTheme: { primary: '#9F1239', secondary: '#fff' } }
        }}
      />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<RequireAuth><Orders /></RequireAuth>} />
            <Route path="/orders/:id" element={<RequireAuth><OrderDetail /></RequireAuth>} />
            <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
            <Route index element={<Dashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="banners" element={<AdminBanners />} />
            <Route path="customers" element={<AdminCustomers />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}