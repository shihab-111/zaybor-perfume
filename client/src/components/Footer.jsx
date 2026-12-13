import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Facebook, Instagram, ArrowUpRight } from 'lucide-react';
import Logo from './Logo';

function WaveText({ text }) {
  return (
    <span aria-hidden="true" className="inline-flex flex-wrap">
      {Array.from(text).map((ch, i) => (
        <span
          key={`${i}-${ch}`}
          style={{ '--ci': i }}
          className="ftr-wave-char"
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  );
}

function WaveLink({ to, label, external = false }) {
  const cls =
    'ftr-wave-link inline-flex items-center text-sm text-white/65 transition-colors duration-200 hover:text-white focus-visible:text-white';
  if (external) {
    return (
      <a href={to} target="_blank" rel="noopener noreferrer" aria-label={label} className={cls}>
        <WaveText text={label} />
      </a>
    );
  }
  return (
    <Link to={to} aria-label={label} className={cls}>
      <WaveText text={label} />
    </Link>
  );
}

const WORDMARK = 'ZAYBOR PERFUME';

export default function Footer() {
  const footerRef = useRef(null);
  const parallaxRef = useRef(null);
  const rectRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        const inView = Boolean(entries[0]?.isIntersecting);
        setVisible(inView);
        if (inView) {
          el.classList.add('is-visible');
          el.classList.remove('ftr-paused');
        } else {
          el.classList.add('ftr-paused');
        }
      },
      { threshold: 0.06 }
    );
    io.observe(el);

    const onResize = () => {
      rectRef.current = null;
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const onPointerEnter = () => {
    if (footerRef.current) {
      rectRef.current = footerRef.current.getBoundingClientRect();
    }
  };

  const onPointerMove = (e) => {
    const el = footerRef.current;
    if (!el || !visible) return;
    if (!rectRef.current) rectRef.current = el.getBoundingClientRect();
    const rect = rectRef.current;
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    el.style.setProperty('--ftr-mx', `${xPct.toFixed(1)}%`);
    el.style.setProperty('--ftr-my', `${yPct.toFixed(1)}%`);

    if (parallaxRef.current) {
      const nx = (xPct / 100 - 0.5) * 24;
      const ny = (yPct / 100 - 0.5) * 16;
      parallaxRef.current.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
    }
  };

  const onPointerLeave = () => {
    if (parallaxRef.current) {
      parallaxRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  };

  return (
    <footer
      ref={footerRef}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="ftr-root ftr-paused relative mt-24 overflow-hidden bg-[#090406]/90 text-ink backdrop-blur-md"
    >
      {/* Top prismatic horizon hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(253,164,175,0.45) 28%, rgba(255,255,255,0.5) 50%, rgba(136,19,55,0.55) 72%, transparent 100%)'
        }}
      />

      {/* Atmospheric lavender/burgundy horizon haze + floating orbital perfume facets */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(68% 65% at 50% 102%, rgba(136, 19, 55, 0.34) 0%, rgba(253, 164, 175, 0.11) 42%, transparent 76%)'
          }}
        />

        <div
          ref={parallaxRef}
          className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          {/* Thin orbital ring */}
          <div className="ftr-orbit absolute left-1/2 top-[58%] h-[680px] w-[680px] rounded-full border border-white/[0.05]" />
          <div
            className="ftr-orbit absolute left-1/2 top-[60%] h-[440px] w-[440px] rounded-full border border-rose-300/[0.07]"
            style={{ animationDirection: 'reverse', animationDuration: '42s' }}
          />

          {/* Floating luminous scent spheres */}
          <span
            className="ftr-float-a absolute left-[10%] top-[22%] h-14 w-14 rounded-full border border-white/15 backdrop-blur-sm"
            style={{
              background: 'radial-gradient(circle at 30% 30%, rgba(253,164,175,0.32), rgba(136,19,55,0.06) 70%)'
            }}
          />
          <span
            className="ftr-float-b absolute right-[12%] top-[18%] h-20 w-20 rounded-full border border-white/10 backdrop-blur-sm"
            style={{
              background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.22), rgba(107,15,43,0.08) 72%)'
            }}
          />
          <span
            className="ftr-float-a absolute right-[28%] bottom-[24%] h-9 w-9 rounded-full border border-rose-200/20"
            style={{
              background: 'radial-gradient(circle at 35% 35%, rgba(253,164,175,0.36), transparent 72%)',
              animationDuration: '11s'
            }}
          />
        </div>
      </div>

      {/* Main Container */}
      <div className="wrap relative z-10 pt-16 sm:pt-20">
        {/* Teaser CTA row (Turion "Ready for your mission" equivalent) */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-12 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-rose-300/80 uppercase">
              Private Atelier · Dhaka
            </p>
            <h3 className="mt-2 font-display text-[clamp(2rem,4vw,3.35rem)] font-semibold leading-[1.04] text-white">
              Ready for your signature scent
            </h3>
          </div>

          <Link
            to="/shop"
            className="hdr-cta relative inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-white/75 bg-transparent px-7 text-sm font-medium tracking-[-0.01em] text-white transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] active:scale-95 md:self-auto"
          >
            <span>Explore Extraits</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* 4-column Navigation Grid */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              A modern Dhaka fragrance house. Small-batch extraits, aged oud, floral eaux de parfum and curated discovery sets delivered the next day.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-[0.14em] text-white/90 uppercase">
              Collections
            </h4>
            <ul className="mt-4 space-y-2.5">
              <li><WaveLink to="/shop?category=oud-and-woods" label="Oud & Woods" /></li>
              <li><WaveLink to="/shop?category=floral-and-rose" label="Floral & Rose" /></li>
              <li><WaveLink to="/shop?category=amber-and-musk" label="Amber & Musk" /></li>
              <li><WaveLink to="/shop?category=extrait-and-attar" label="Extrait & Attar" /></li>
              <li><WaveLink to="/shop?category=discovery-sets" label="Discovery Sets" /></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-[0.14em] text-white/90 uppercase">
              Atelier &amp; Account
            </h4>
            <ul className="mt-4 space-y-2.5">
              <li><WaveLink to="/shop" label="All Fragrances" /></li>
              <li><WaveLink to="/orders" label="Order History" /></li>
              <li><WaveLink to="/account" label="Delivery Addresses" /></li>
              <li><WaveLink to="/cart" label="Shopping Bag" /></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-[0.14em] text-white/90 uppercase">
              Reach Us
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/65">
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="shrink-0 text-rose-300" />
                <span>+880 1753744452</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="shrink-0 text-rose-300" />
                <span>hello@zayborperfume.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-rose-300" />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="https://www.facebook.com/profile.php?id=61593891156415"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/75 transition-[color,background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#0b1a26]"
              >
                <Facebook size={16} />
              </a>
              <a
                href="https://www.instagram.com/zaybor.perfume"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/75 transition-[color,background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#0b1a26]"
              >
                <Instagram size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom metadata bar */}
        <div className="flex flex-col gap-2 border-t border-white/10 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Zaybor Perfume. All rights reserved.</p>
          <p>Cash on delivery available across Dhaka · Free shipping over ৳2,000</p>
        </div>
      </div>

      {/* Massive Full-Bleed Architectural Closing Wordmark with Scroll Reveal & Cursor Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 select-none overflow-hidden px-3 pt-2 pb-1 sm:px-6"
      >
        <p className="ftr-giant-word mx-auto max-w-[1680px] text-center font-display text-[clamp(1.85rem,9.6vw,10.2rem)] font-bold leading-[0.82] tracking-[-0.04em] whitespace-nowrap">
          {Array.from(WORDMARK).map((ch, idx) => (
            <span
              key={`gw-${idx}`}
              style={{ '--gi': idx }}
              className="ftr-giant-ch"
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}