import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Facebook, Instagram } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-ink/10 bg-surface">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            A modern Dhaka fragrance house. Small-batch extraits, aged oud, floral eaux de parfum and curated discovery sets delivered the next day.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Collections</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link to="/shop?category=oud-and-woods" className="hover:text-leaf-700">Oud &amp; Woods</Link></li>
            <li><Link to="/shop?category=floral-and-rose" className="hover:text-leaf-700">Floral &amp; Rose</Link></li>
            <li><Link to="/shop?category=amber-and-musk" className="hover:text-leaf-700">Amber &amp; Musk</Link></li>
            <li><Link to="/shop?category=extrait-and-attar" className="hover:text-leaf-700">Extrait &amp; Attar</Link></li>
            <li><Link to="/shop?category=discovery-sets" className="hover:text-leaf-700">Discovery Sets</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Your account</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link to="/orders" className="hover:text-leaf-700">Order history</Link></li>
            <li><Link to="/account" className="hover:text-leaf-700">Delivery addresses</Link></li>
            <li><Link to="/cart" className="hover:text-leaf-700">Cart</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Reach us</h4>
          <ul className="mt-3 space-y-2.5 text-sm text-muted">
            <li className="flex items-center gap-2"><Phone size={15} className="text-leaf" /> +880 1753744452</li>
          <li className="flex items-center gap-2"><Mail size={15} className="text-leaf" /> hello@zayborperfume.com</li>
            <li className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 text-leaf" /> Dhaka, Bangladesh</li>
          </ul>
          <div className="mt-4 flex items-center gap-3">
            <a href="https://www.facebook.com/profile.php?id=61593891156415" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-9 w-9 place-items-center rounded-full border border-ink/12 text-muted hover:border-leaf hover:text-leaf-700">
              <Facebook size={16} />
            </a>
            <a href="https://www.instagram.com/zaybor.perfume" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-9 w-9 place-items-center rounded-full border border-ink/12 text-muted hover:border-leaf hover:text-leaf-700">
              <Instagram size={16} />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-ink/8">
        <div className="wrap flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Zaybor Perfume. All rights reserved.</p>
          <p>Cash on delivery now available across Dhaka · Free over ৳2,000</p>
        </div>
      </div>
    </footer>
  );
}