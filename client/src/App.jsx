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

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const primed = new WeakSet();
    const revealed = new WeakSet();
    const timers = new Set();
    let rafId = 0;

    const getOffset = () => (window.innerWidth < 640 ? -48 : -84);
    const getDuration = () => (window.innerWidth < 640 ? 620 : 760);

    const clearInline = (el) => {
      if (!el) return;
      el.style.opacity = '';
      el.style.transform = '';
      el.style.transition = '';
      el.style.willChange = '';
    };

    const reveal = (el, immediate = false) => {
      if (!el || revealed.has(el)) return;
      revealed.add(el);

      if (reducedMotion || immediate) {
        clearInline(el);
        return;
      }

      if (primed.has(el)) {
        const dur = getDuration();
        el.style.transition = `opacity ${Math.round(dur * 0.85)}ms cubic-bezier(0.22, 1, 0.36, 1), transform ${dur}ms cubic-bezier(0.22, 1, 0.36, 1)`;
        // Next frame guarantees browser commits starting offscreen transform before interpolating
        requestAnimationFrame(() => {
          el.style.opacity = '1';
          el.style.transform = 'translate3d(0, 0, 0)';
        });

        const cleanup = () => clearInline(el);
        const onEnd = (e) => {
          if (e.target === el && e.propertyName === 'transform') {
            el.removeEventListener('transitionend', onEnd);
            cleanup();
          }
        };
        el.addEventListener('transitionend', onEnd);
        const t = window.setTimeout(() => {
          el.removeEventListener('transitionend', onEnd);
          cleanup();
        }, dur + 140);
        timers.add(t);
      } else if (typeof el.animate === 'function') {
        const dist = getOffset();
        const dur = getDuration();
        el.style.willChange = 'transform, opacity';
        const anim = el.animate(
          [
            { opacity: 0, transform: `translate3d(${dist}px, 0, 0)` },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' }
          ],
          { duration: dur, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        anim.onfinish = () => clearInline(el);
      }
    };

    const checkVisible = () => {
      rafId = 0;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const triggerY = vh * 0.92;
      const nodes = root.querySelectorAll('[data-reveal="left"]');

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (revealed.has(node)) continue;
        const rect = node.getBoundingClientRect();

        // Already scrolled past top of viewport -> ensure visible immediately
        if (rect.bottom <= 0) {
          io.unobserve(node);
          reveal(node, true);
          continue;
        }

        // Entered viewport cleanly from below -> animate smoothly from left
        if (rect.top <= triggerY) {
          io.unobserve(node);
          reveal(node, false);
        }
      }
    };

    const scheduleCheck = () => {
      if (!rafId) rafId = requestAnimationFrame(checkVisible);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting || entry.boundingClientRect.bottom <= 0) {
            io.unobserve(entry.target);
            reveal(entry.target, entry.boundingClientRect.bottom <= 0);
          }
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px -8% 0px' }
    );

    const scan = (isInitial = false) => {
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const nodes = root.querySelectorAll('[data-reveal="left"]');

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (revealed.has(node) || primed.has(node)) continue;

        const rect = node.getBoundingClientRect();
        if (reducedMotion || rect.bottom <= 0) {
          revealed.add(node);
          clearInline(node);
          continue;
        }

        if (rect.top <= vh * 0.92) {
          // Initial load items already inside viewport stay visible; lazily mounted visible sections glide in
          reveal(node, isInitial);
        } else {
          // Safely below fold -> prime starting left offset smoothly before it enters view
          primed.add(node);
          node.style.opacity = '0';
          node.style.transform = `translate3d(${getOffset()}px, 0, 0)`;
          node.style.willChange = 'transform, opacity';
          io.observe(node);
        }
      }
    };

    scan(true);

    const mo = new MutationObserver(() => {
      scan(false);
      scheduleCheck();
    });
    mo.observe(root, { childList: true, subtree: true });

    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
      timers.forEach((t) => window.clearTimeout(t));
      root.querySelectorAll('[data-reveal="left"]').forEach(clearInline);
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