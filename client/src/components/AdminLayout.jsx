import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, Package, ClipboardList, Images, Tags, Users, Store, Menu, X } from 'lucide-react';
import Logo from './Logo';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/banners', label: 'Banners', icon: Images },
  { to: '/admin/customers', label: 'Customers', icon: Users }
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);

  const item = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
      isActive ? 'bg-leaf text-white font-medium' : 'text-muted hover:bg-sprout hover:text-ink'
    }`;

  const Sidebar = (
    <nav className="flex h-full flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={item}>
          <Icon size={17} /> {label}
        </NavLink>
      ))}
      <Link to="/" className="mt-auto flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-muted hover:bg-sprout hover:text-ink">
        <Store size={17} /> View storefront
      </Link>
    </nav>
  );

  return (
    <div className="min-h-screen bg-wash">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-surface">
        <div className="wrap flex h-16 items-center gap-3">
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full border border-ink/12 lg:hidden" aria-label="Open admin menu">
            <Menu size={18} />
          </button>
          <Logo />
          <span className="chip ml-1 bg-sprout text-leaf-700">Admin</span>
        </div>
      </header>

      <div className="wrap grid gap-8 py-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 h-[calc(100vh-8rem)]">{Sidebar}</div>
        </aside>

        <main className="min-w-0"><Outlet /></main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 border-r border-ink/10 bg-surface p-5">
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full border border-ink/12" aria-label="Close menu"><X size={18} /></button>
            </div>
            <div className="h-[calc(100%-4rem)]">{Sidebar}</div>
          </aside>
        </div>
      )}
    </div>
  );
}
