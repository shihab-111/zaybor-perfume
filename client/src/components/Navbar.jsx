import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Search, ShoppingBag, User, Menu, X, LayoutDashboard, Package, LogOut, Truck } from 'lucide-react';
import Logo from './Logo';
import { getCategoriesCached } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [categories, setCategories] = useState([]);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [desktopSearch, setDesktopSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoverIdx, setHoverIdx] = useState(null);
  const [bagPop, setBagPop] = useState(false);
  const [capsule, setCapsule] = useState({ x: 0, w: 0, visible: false });

  const headerRef = useRef(null);
  const hdrRectRef = useRef(null);
  const navRef = useRef(null);
  const navLinkRefs = useRef([]);
  const mobileInputRef = useRef(null);
  const desktopInputRef = useRef(null);
  const prevCountRef = useRef(count);

  const location = useLocation();
  const activeCategory = params.get('category');

  useEffect(() => {
    getCategoriesCached().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setMobileSearch(false);
    setDesktopSearch(false);
  }, [location.pathname]);

  useEffect(() => {
    if (mobileSearch) {
      const t = setTimeout(() => mobileInputRef.current?.focus(), 110);
      return () => clearTimeout(t);
    }
  }, [mobileSearch]);

  useEffect(() => {
    if (desktopSearch) {
      const t = setTimeout(() => desktopInputRef.current?.focus(), 120);
      return () => clearTimeout(t);
    }
  }, [desktopSearch]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    let last = window.scrollY > 12;
    setScrolled(last);
    const onScroll = () => {
      const next = window.scrollY > 12;
      if (next !== last) {
        last = next;
        setScrolled(next);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (count > prevCountRef.current) {
      setBagPop(true);
      const t = setTimeout(() => setBagPop(false), 520);
      prevCountRef.current = count;
      return () => clearTimeout(t);
    }
    prevCountRef.current = count;
  }, [count]);

  const navItems = useMemo(() => {
    const base = [
      { key: 'home', label: 'Home', to: '/' },
      { key: 'shop', label: 'Shop', to: '/shop' }
    ];
    const cats = categories.slice(0, 3).map((c) => ({
      key: `cat-${c._id}`,
      label: c.name,
      to: `/shop?category=${c.slug}`,
      slug: c.slug
    }));
    return [...base, ...cats];
  }, [categories]);

  const activeNavIdx = useMemo(() => {
    if (location.pathname === '/') return 0;
    if (location.pathname === '/shop') {
      if (!activeCategory) return 1;
      const idx = navItems.findIndex((item) => item.slug === activeCategory);
      return idx !== -1 ? idx : 1;
    }
    return -1;
  }, [location.pathname, activeCategory, navItems]);

  const targetNavIdx = hoverIdx !== null ? hoverIdx : activeNavIdx;

  const syncCapsule = useCallback(() => {
    if (targetNavIdx < 0) {
      setCapsule((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const el = navLinkRefs.current[targetNavIdx];
    if (!el) return;
    const x = el.offsetLeft;
    const w = el.offsetWidth;
    setCapsule((prev) =>
      prev.x === x && prev.w === w && prev.visible ? prev : { x, w, visible: true }
    );
  }, [targetNavIdx]);

  useLayoutEffect(() => {
    syncCapsule();
  }, [syncCapsule, navItems.length]);

  useEffect(() => {
    const onResize = () => {
      hdrRectRef.current = null;
      syncCapsule();
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [syncCapsule]);

  const onHeaderPointerEnter = () => {
    if (headerRef.current) {
      hdrRectRef.current = headerRef.current.getBoundingClientRect();
    }
  };

  const onHeaderPointerMove = (e) => {
    const el = headerRef.current;
    if (!el) return;
    if (!hdrRectRef.current) {
      hdrRectRef.current = el.getBoundingClientRect();
    }
    const rect = hdrRectRef.current;
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    el.style.setProperty('--hdr-x', `${px.toFixed(1)}%`);
    el.style.setProperty('--hdr-y', `${py.toFixed(1)}%`);
  };

  const submit = (e) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
    setMobileSearch(false);
    setDesktopSearch(false);
  };

  return (
    <>
      <header
        ref={headerRef}
        onPointerEnter={onHeaderPointerEnter}
        onPointerMove={onHeaderPointerMove}
        style={{
          fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
          textShadow: '0 1px 6px rgb(0 0 0 / 0.18)'
        }}
        className={`hdr-enter sticky top-0 z-40 w-full pt-[env(safe-area-inset-top)] transition-[background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'bg-[#0a0507]/95 shadow-[0_12px_36px_rgba(0,0,0,0.45)] md:bg-[#0a0507]/90 md:backdrop-blur-xl'
            : 'bg-[#0a0507]/85 md:bg-[#0a0507]/65 md:backdrop-blur-md'
        }`}
      >
        {/* Cursor-tracking glass specular wash */}
        <div className="hdr-ambient pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true" />

        {/* GPU-composited prismatic hairline border along bottom edge */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden opacity-55"
          aria-hidden="true"
        >
          <div className="hdr-rim hdr-rim-bar" />
        </div>

        <div className="relative mx-auto flex h-[58px] w-full max-w-[1680px] items-center justify-between gap-2 px-3 sm:px-4 md:h-[66px] md:px-6 lg:grid lg:h-[74px] lg:grid-cols-[1fr_auto_1fr] lg:gap-4 lg:px-10">
          {/* Left Zone: Drawer button + Animated Logo */}
          <div className="flex min-w-0 shrink items-center gap-2 sm:gap-3 lg:shrink-0 lg:justify-self-start">
            <button
              type="button"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/25 text-white/90 transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] active:scale-95 sm:h-9 sm:w-9 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={15} />
            </button>

            <Logo light />
          </div>

          {/* Middle Zone: Centered Frosted Glass Pill Navigation on PC */}
          <div className="hidden min-w-0 items-center justify-center md:flex lg:justify-self-center">
            <span className="truncate px-2 whitespace-nowrap text-[14px] leading-[1.2] tracking-[-0.04em] text-white/80 lg:hidden">
              Artisanal Extraits &amp; Aged Oud
            </span>

            <nav
              ref={navRef}
              aria-label="Primary navigation"
              onPointerLeave={() => setHoverIdx(null)}
              className="relative hidden items-center rounded-full border border-white/[0.14] bg-white/[0.04] p-1 backdrop-blur-sm lg:flex"
            >
              {/* Gliding frosted glass capsule */}
              <div
                aria-hidden="true"
                style={{
                  width: `${capsule.w}px`,
                  transform: `translate3d(${capsule.x}px, -50%, 0)`,
                  opacity: capsule.visible ? 1 : 0
                }}
                className="hdr-nav-capsule pointer-events-none absolute left-0 top-1/2 h-[34px] rounded-full"
              />

              {navItems.map((item, idx) => {
                const isActive = idx === activeNavIdx;
                const isTarget = idx === targetNavIdx;
                return (
                  <Link
                    key={item.key}
                    ref={(el) => {
                      navLinkRefs.current[idx] = el;
                    }}
                    to={item.to}
                    onPointerEnter={() => setHoverIdx(idx)}
                    onFocus={() => setHoverIdx(idx)}
                    onBlur={() => setHoverIdx(null)}
                    className={`relative z-10 whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-[15px] xl:px-4 xl:text-[16px] leading-[1.2] tracking-[-0.04em] transition-colors duration-300 ${
                      isTarget || isActive
                        ? 'text-white font-medium'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Zone: Mobile Search + Desktop Morphing Search + Bag + Account/Sign In */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5 lg:justify-self-end">
            {/* Mobile search trigger placed cleanly beside Bag with zero overlap */}
            <button
              type="button"
              onClick={() => setMobileSearch((s) => !s)}
              aria-label={mobileSearch ? 'Close search' : 'Search fragrances'}
              aria-expanded={mobileSearch}
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-[color,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 sm:h-9 sm:w-9 md:hidden ${
                mobileSearch
                  ? 'border-white bg-white text-[#0b1a26]'
                  : 'border-white/30 text-white/90 hover:border-white hover:bg-white hover:text-[#0b1a26]'
              }`}
            >
              {mobileSearch ? <X size={14} /> : <Search size={14} />}
            </button>

            {/* Desktop GPU-composited search bar (fixed width form scaled via transform+opacity, zero reflow/flash) */}
            <div className="relative hidden h-[36px] w-[36px] shrink-0 md:block lg:h-[38px] lg:w-[38px]">
              <button
                type="button"
                onClick={() => setDesktopSearch(true)}
                aria-label="Search fragrances"
                aria-expanded={desktopSearch}
                className={`grid h-full w-full place-items-center rounded-full border border-white/35 bg-transparent text-white transition-[opacity,transform,background-color,color,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] ${
                  desktopSearch ? 'pointer-events-none scale-90 opacity-0' : 'scale-100 opacity-100'
                }`}
              >
                <Search size={15} />
              </button>

              <form
                onSubmit={submit}
                style={{
                  transform: desktopSearch
                    ? 'translate3d(0, -50%, 0) scaleX(1)'
                    : 'translate3d(10px, -50%, 0) scaleX(0.32)',
                  opacity: desktopSearch ? 1 : 0
                }}
                className={`absolute right-0 top-1/2 z-20 flex h-[36px] w-60 origin-right items-center overflow-hidden rounded-full border border-white/35 bg-[#160a0f]/95 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity] lg:h-[38px] lg:w-64 ${
                  desktopSearch ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <button
                  type="submit"
                  tabIndex={desktopSearch ? 0 : -1}
                  aria-label="Submit fragrance search"
                  className="grid h-full w-[38px] shrink-0 place-items-center text-white/75 transition-colors hover:text-white"
                >
                  <Search size={15} />
                </button>

                <input
                  ref={desktopInputRef}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && setDesktopSearch(false)}
                  placeholder="Search oud, rose…"
                  aria-label="Search fragrances input"
                  tabIndex={desktopSearch ? 0 : -1}
                  className="h-full min-w-0 flex-1 bg-transparent pr-8 text-[14px] tracking-[-0.02em] text-white placeholder:text-white/55 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => setDesktopSearch(false)}
                  tabIndex={desktopSearch ? 0 : -1}
                  aria-label="Close search"
                  className="absolute right-2.5 grid h-6 w-6 place-items-center rounded-full text-white/65 transition-colors hover:text-white"
                >
                  <X size={14} />
                </button>
              </form>
            </div>

            {/* Shopping bag */}
            <Link
              to="/cart"
              className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/35 bg-transparent text-white transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] hover:[text-shadow:none] active:scale-95 sm:h-9 sm:w-9 lg:h-[38px] lg:w-[38px] ${
                bagPop ? 'hdr-bag-pop' : ''
              }`}
              aria-label={`Cart, ${count} items`}
            >
              <ShoppingBag size={14} />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-leaf px-1 text-[10px] font-semibold text-white ring-1 ring-white/40 transition-transform duration-300 sm:h-5 sm:min-w-5 sm:text-[11px]">
                  {count}
                </span>
              )}
            </Link>

            {/* Primary CTA / Account trigger */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenu((m) => !m)}
                  onBlur={() => setTimeout(() => setMenu(false), 150)}
                  className="hdr-cta relative flex h-8 items-center gap-1.5 rounded-full border border-white/75 bg-transparent px-1 text-[12.5px] tracking-[-0.04em] text-white transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] hover:[text-shadow:none] active:scale-95 sm:h-9 sm:gap-2 sm:pl-1.5 sm:pr-3 sm:text-[13px] md:text-[14px] lg:h-[38px] lg:pr-4 lg:text-[16px]"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-leaf text-[11px] font-semibold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[84px] truncate sm:inline">{user.name.split(' ')[0]}</span>
                </button>
                {menu && (
                  <div className="card absolute right-0 z-50 mt-2 w-52 overflow-hidden p-1.5 [text-shadow:none]">
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-sprout"
                      >
                        <LayoutDashboard size={16} /> Admin dashboard
                      </Link>
                    )}
                    <Link
                      to="/orders"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-sprout"
                    >
                      <Package size={16} /> My orders
                    </Link>
                    <Link
                      to="/account"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-sprout"
                    >
                      <User size={16} /> Account
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        navigate('/');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-clay hover:bg-clay/8"
                    >
                      <LogOut size={16} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="hdr-cta relative inline-flex h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-white/75 bg-transparent px-3 text-[12px] font-normal leading-[1.2] tracking-[-0.03em] text-white transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] hover:[text-shadow:none] focus-visible:border-white focus-visible:bg-white focus-visible:text-[#0b1a26] active:scale-95 sm:h-9 sm:min-w-[84px] sm:px-4 sm:text-[13px] md:min-w-[112px] md:text-[14px] lg:h-[38px] lg:min-w-[140px] lg:text-[16px]"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>

        {/* GPU-composited floating mobile search bar (no header layout reflow or blur jitter) */}
        <div
          style={{
            transform: mobileSearch ? 'translate3d(0, 0, 0)' : 'translate3d(0, -10px, 0)',
            opacity: mobileSearch ? 1 : 0
          }}
          className={`absolute inset-x-0 top-full z-30 border-b border-white/15 bg-[#0d0609]/95 px-4 py-3 shadow-[0_18px_36px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity] md:hidden ${
            mobileSearch ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <form onSubmit={submit} className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/60"
              />
              <input
                ref={mobileInputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setMobileSearch(false)}
                placeholder="Search oud, rose, amber…"
                tabIndex={mobileSearch ? 0 : -1}
                className="h-10 w-full rounded-full border border-white/25 bg-white/[0.08] pl-9 pr-4 text-sm text-white placeholder:text-white/55 focus:border-white focus:outline-none"
                aria-label="Search products"
              />
            </div>
            <button
              type="submit"
              tabIndex={mobileSearch ? 0 : -1}
              className="h-10 shrink-0 rounded-full border border-white/75 px-4 text-xs font-medium text-white transition-colors hover:bg-white hover:text-[#0b1a26]"
            >
              Search
            </button>
          </form>
        </div>
      </header>

      {/* Mobile slide-out navigation drawer with staggered items */}
      <div className={`fixed inset-0 z-[100] lg:hidden ${open ? '' : 'pointer-events-none'}`}>
        <div
          className={`absolute inset-0 bg-black/70 backdrop-blur-[2px] transition-opacity duration-300 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setOpen(false)}
        />
        <aside
          className={`absolute left-0 top-0 h-full w-[82%] max-w-xs overflow-y-auto border-r border-white/10 bg-[#0d0609]/95 p-5 shadow-2xl backdrop-blur-xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between">
            <Logo light />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-white transition-colors hover:bg-white hover:text-[#0b1a26]"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="mt-6 flex flex-col gap-1">
            {[
              { label: 'Home', to: '/' },
              { label: 'Shop everything', to: '/shop' },
              ...categories.map((c) => ({ label: c.name, to: `/shop?category=${c.slug}` }))
            ].map((item, idx) => (
              <Link
                key={item.to + item.label}
                to={item.to}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${50 + idx * 35}ms` : '0ms' }}
                className={`rounded-lg px-3 py-2.5 text-sm transition-[opacity,transform,background-color] duration-300 hover:bg-white/10 ${
                  open ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0'
                }`}
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-4 border-t border-white/10 pt-4">
              <Link
                to="/orders"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-white/10"
              >
                <Truck size={16} /> Track my orders
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-white/10"
                >
                  <LayoutDashboard size={16} /> Admin dashboard
                </Link>
              )}
            </div>
          </nav>
        </aside>
      </div>
    </>
  );
}