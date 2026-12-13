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
    'ftr-wave-link inline-flex items-center text-[13px] sm:text-sm text-white/65 transition-colors duration-200 hover:text-white focus-visible:text-white';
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
      { threshold: 0.05 }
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
      const nx = (xPct / 100 - 0.5) * 20;
      const ny = (yPct / 100 - 0.5) * 14;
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
      className="ftr-root ftr-paused relative mt-10 overflow-hidden bg-[#090406]/90 text-ink backdrop-blur-md md:mt-14"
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

      {/* Atmospheric burgundy horizon haze + floating orbital perfume facets */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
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
          <div className="ftr-orbit absolute left-1/2 top-[58%] h-[540px] w-[540px] rounded-full border border-white/[0.05] md:h-[640px] md:w-[640px]" />
          <div
            className="ftr-orbit absolute left-1/2 top-[60%] h-[340px] w-[340px] rounded-full border border-rose-300/[0.07] md:h-[420px] md:w-[420px]"
            style={{ animationDirection: 'reverse', animationDuration: '42s' }}
          />

          <span
            className="ftr-float-a absolute left-[8%] top-[20%] h-10 w-10 rounded-full border border-white/15 backdrop-blur-sm md:h-12 md:w-12"
            style={{
              background: 'radial-gradient(circle at 30% 30%, rgba(253,164,175,0.32), rgba(136,19,55,0.06) 70%)'
            }}
          />
          <span
            className="ftr-float-b absolute right-[10%] top-[18%] h-14 w-14 rounded-full border border-white/10 backdrop-blur-sm md:h-16 md:w-16"
            style={{
              background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.22), rgba(107,15,43,0.08) 72%)'
            }}
          />
          <span
            className="ftr-float-a absolute right-[26%] bottom-[22%] h-8 w-8 rounded-full border border-rose-200/20"
            style={{
              background: 'radial-gradient(circle at 35% 35%, rgba(253,164,175,0.36), transparent 72%)',
              animationDuration: '11s'
            }}
          />
        </div>
      </div>

      {/* Main Container */}
      <div className="wrap relative z-10 pt-7 sm:pt-9">
        {/* Compact Teaser CTA row */}
        <div className="flex flex-col justify-between gap-3.5 border-b border-white/10 pb-5 sm:pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium tracking-[0.18em] text-rose-300/80 uppercase">
              Private Atelier · Dhaka
            </p>
            <h3 className="mt-1 font-display text-[clamp(1.45rem,2.8vw,2.2rem)] font-semibold leading-[1.06] text-white">
              Ready for your signature scent
            </h3>
          </div>

          <Link
            to="/shop"
            className="hdr-cta relative inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-white/75 bg-transparent px-6 text-xs font-medium tracking-[-0.01em] text-white transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] active:scale-95 sm:h-10 sm:text-sm md:self-auto"
          >
            <span>Explore Extraits</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* Compact Navigation Grid (2-col on mobile so Collections & Atelier sit side-by-side) */}
        <div className="grid grid-cols-2 gap-x-5 gap-y-5 py-6 sm:py-7 lg:grid-cols-4 lg:gap-8">
          <div className="col-span-2 lg:col-span-1">
            <Logo light />
            <p className="mt-2.5 max-w-xs text-xs leading-relaxed text-white/60 sm:text-sm">
              A modern Dhaka fragrance house. Small-batch extraits, aged oud, and discovery sets delivered the next day.
            </p>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold tracking-[0.14em] text-white/90 uppercase">
              Collections
            </h4>
            <ul className="mt-2.5 space-y-1.5">
              <li><WaveLink to="/shop?category=oud-and-woods" label="Oud & Woods" /></li>
              <li><WaveLink to="/shop?category=floral-and-rose" label="Floral & Rose" /></li>
              <li><WaveLink to="/shop?category=amber-and-musk" label="Amber & Musk" /></li>
              <li><WaveLink to="/shop?category=extrait-and-attar" label="Extrait & Attar" /></li>
              <li><WaveLink to="/shop?category=discovery-sets" label="Discovery Sets" /></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold tracking-[0.14em] text-white/90 uppercase">
              Atelier &amp; Account
            </h4>
            <ul className="mt-2.5 space-y-1.5">
              <li><WaveLink to="/shop" label="All Fragrances" /></li>
              <li><WaveLink to="/orders" label="Order History" /></li>
              <li><WaveLink to="/account" label="Delivery Addresses" /></li>
              <li><WaveLink to="/cart" label="Shopping Bag" /></li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <h4 className="text-[11px] font-semibold tracking-[0.14em] text-white/90 uppercase">
              Reach Us
            </h4>
            <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-white/65 lg:flex-col lg:gap-x-0">
              <li className="flex items-center gap-2">
                <Phone size={14} className="shrink-0 text-rose-300" />
                <span>+880 1753744452</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="shrink-0 text-rose-300" />
                <span>hello@zayborperfume.com</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={14} className="shrink-0 text-rose-300" />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
            <div className="mt-3 flex items-center gap-2">
              <a
                href="https://www.facebook.com/profile.php?id=61593891156415"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/75 transition-[color,background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#0b1a26]"
              >
                <Facebook size={15} />
              </a>
              <a
                href="https://www.instagram.com/zaybor.perfume"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/75 transition-[color,background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#0b1a26]"
              >
                <Instagram size={15} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom metadata bar */}
        <div className="flex flex-col gap-1 border-t border-white/10 py-3 text-[11px] text-white/50 sm:flex-row sm:items-center sm:justify-between sm:text-xs">
          <p>© {new Date().getFullYear()} Zaybor Perfume. All rights reserved.</p>
          <p>Cash on delivery across Dhaka · Free shipping over ৳2,000</p>
        </div>
      </div>

      {/* Compact Full-Bleed Architectural Closing Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 select-none overflow-hidden px-3 pt-0.5 pb-1.5 sm:px-6"
      >
        <p className="ftr-giant-word mx-auto max-w-[1680px] text-center font-display text-[clamp(1.65rem,7.8vw,6.8rem)] font-bold leading-[0.86] tracking-[-0.04em] whitespace-nowrap">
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