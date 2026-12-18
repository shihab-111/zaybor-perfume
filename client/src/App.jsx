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
    const animated = new WeakSet();
    const observed = new WeakSet();
    let rafCheck = 0;

    const animateIn = (el) => {
      if (!el || animated.has(el)) return;
      animated.add(el);
      if (reducedMotion || typeof el.animate !== 'function') return;

      const isMobile = window.innerWidth < 640;
      const dist = isMobile ? -32 : -60;
      const duration = isMobile ? 540 : 660;
      el.animate(
        [
          { opacity: 0.08, transform: `translate3d(${dist}px, 0, 0)` },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ],
        { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting) {
            io.unobserve(entry.target);
            animateIn(entry.target);
          }
        }
      },
      { threshold: 0, rootMargin: '0px' }
    );

    const checkInView = () => {
      rafCheck = 0;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const nodes = root.querySelectorAll('[data-reveal="left"]');
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (animated.has(node)) continue;
        const rect = node.getBoundingClientRect();
        if (rect.top < vh * 0.98 && rect.bottom > 0) {
          io.unobserve(node);
          animateIn(node);
        }
      }
    };

    const scheduleCheck = () => {
      if (!rafCheck) rafCheck = requestAnimationFrame(checkInView);
    };

    const scan = () => {
      const nodes = root.querySelectorAll('[data-reveal="left"]');
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (observed.has(node) || animated.has(node)) continue;
        observed.add(node);
        io.observe(node);
      }
      scheduleCheck();
    };

    scan();

    const mo = new MutationObserver(() => scan());
    mo.observe(root, { childList: true, subtree: true });

    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      if (rafCheck) cancelAnimationFrame(rafCheck);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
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
        <main className="flex-1"><Outlet /></main>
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