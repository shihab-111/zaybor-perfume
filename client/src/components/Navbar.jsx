import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Search, ShoppingBag, User, Menu, X, LayoutDashboard, Package, LogOut, Truck } from 'lucide-react';
import Logo from './Logo';
import AnnouncementBar from './AnnouncementBar';
import api from '@/api/client';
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
  const mobileInputRef = useRef(null);
  const location = useLocation();
  const activeCategory = params.get('category');

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    if (mobileSearch) mobileInputRef.current?.focus();
  }, [mobileSearch]);

  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  const submit = (e) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
    setMobileSearch(false);
  };

  const linkCls = ({ isActive }) =>
    `whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition-colors ${
      isActive ? 'bg-sprout text-leaf-700 font-medium' : 'text-muted hover:text-ink'
    }`;

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-ink/8 glass">
      <AnnouncementBar />
      <div className="wrap flex h-[64px] items-center gap-2 sm:h-[72px] sm:gap-4">
        <button
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/12 sm:h-10 sm:w-10 lg:hidden"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        <Logo />

        <button
          type="button"
          onClick={() => setMobileSearch((s) => !s)}
          aria-label={mobileSearch ? 'Close search' : 'Search fragrances'}
          aria-expanded={mobileSearch}
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors md:hidden ${
            mobileSearch ? 'border-leaf bg-sprout text-leaf-700' : 'border-ink/12 text-ink hover:border-leaf'
          }`}
        >
          {mobileSearch ? <X size={16} /> : <Search size={16} />}
        </button>

        <form onSubmit={submit} className="ml-2 hidden flex-1 md:block">
          <div className="relative max-w-lg">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search oud, damask rose, amber, discovery set…"
              className="field pl-10"
              aria-label="Search products"
            />
          </div>
        </form>

        <nav className="ml-auto hidden items-center gap-1 lg:flex">
  <NavLink to="/" className={linkCls} end>Home</NavLink>
  <Link to="/shop" className={linkCls({ isActive: location.pathname === '/shop' && !activeCategory })}>
    Shop
  </Link>
  {categories.slice(0, 3).map((c) => (
    <Link key={c._id} to={`/shop?category=${c.slug}`} className={linkCls({ isActive: activeCategory === c.slug })}>
      {c.name}
    </Link>
  ))}
</nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 lg:ml-2">
                   <Link to="/cart" className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/12 hover:border-leaf sm:h-10 sm:w-10" aria-label={`Cart, ${count} items`}>
            <ShoppingBag size={17} />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-leaf px-1 text-[11px] font-semibold text-white">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenu((m) => !m)}
                onBlur={() => setTimeout(() => setMenu(false), 150)}
                className="flex h-9 items-center gap-2 rounded-full border border-ink/12 pl-1.5 pr-2.5 hover:border-leaf sm:h-10 sm:pr-3"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-leaf text-xs font-semibold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden text-sm sm:inline">{user.name.split(' ')[0]}</span>
              </button>
              {menu && (
                               <div className="card absolute right-0 z-50 mt-2 w-52 overflow-hidden p-1.5">
                  {isAdmin && (
                    <Link to="/admin" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-sprout">
                      <LayoutDashboard size={16} /> Admin dashboard
                    </Link>
                  )}
                  <Link to="/orders" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-sprout">
                    <Package size={16} /> My orders
                  </Link>
                  <Link to="/account" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-sprout">
                    <User size={16} /> Account
                  </Link>
                  <button
                    onClick={() => { logout(); navigate('/'); }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-clay hover:bg-clay/8"
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
                        <Link to="/login" className="btn-dark h-9 shrink-0 whitespace-nowrap px-3 text-xs sm:h-10 sm:px-4 sm:text-sm">Sign in</Link>
          )}
        </div>
      </div>

      {mobileSearch && (
        <div className="wrap relative z-0 pb-3 md:hidden">
          <form onSubmit={submit} className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                ref={mobileInputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setMobileSearch(false)}
                placeholder="Search oud, rose, amber…"
                className="field pl-10"
                aria-label="Search products"
              />
            </div>
            <button
              type="submit"
              className="btn-primary h-10 shrink-0 px-4 text-xs"
            >
              Go
            </button>
          </form>
        </div>
      )}

    </header>

      <div className={`fixed inset-0 z-[100] lg:hidden ${open ? '' : 'pointer-events-none'}`}>
        <div
          className={`absolute inset-0 bg-black/70 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setOpen(false)}
        />
        <aside
          className={`absolute left-0 top-0 h-full w-[82%] max-w-xs overflow-y-auto border-r border-ink/10 bg-surface p-5 shadow-xl transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <div className="flex items-center justify-between">
            <Logo />
            <button onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full border border-ink/12" aria-label="Close menu">
              <X size={18} />
            </button>
          </div>

          <nav className="mt-6 flex flex-col gap-1">
            <Link to="/" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm hover:bg-sprout">Home</Link>
            <Link to="/shop" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm hover:bg-sprout">Shop everything</Link>
            <p className="px-3 pb-1 pt-4 text-xs font-medium text-muted">Categories</p>
            {categories.map((c) => (
              <Link key={c._id} to={`/shop?category=${c.slug}`} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm hover:bg-sprout">
                {c.name}
              </Link>
            ))}
            <div className="mt-4 border-t border-ink/8 pt-4">
              <Link to="/orders" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-sprout">
                <Truck size={16} /> Track my orders
              </Link>
              {isAdmin && (
                <Link to="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-sprout">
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