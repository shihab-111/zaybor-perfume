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
    'ftr-wave-link inline-flex min-h-[28px] items-center text-[13.5px] font-medium text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)] transition-colors duration-200 hover:text-white focus-visible:text-white sm:text-[14.5px]';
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
  const videoRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isInView = false;

    const syncVideo = () => {
      const video = videoRef.current;
      const shouldPlay = isInView && !document.hidden && !reducedMotion;
      window.dispatchEvent(new CustomEvent('zaybor:video-priority', { detail: { id: 'footer-bg', active: shouldPlay } }));
      if (!video || reducedMotion) return;
      if (shouldPlay) {
        video.muted = true;
        video.defaultMuted = true;
        video.playsInline = true;
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const inView = Boolean(entries[0]?.isIntersecting);
        isInView = inView;
        if (inView) {
          el.classList.add('is-visible');
          setShouldLoad(true);
        }
        syncVideo();
      },
      { threshold: 0.01, rootMargin: '280px 0px' }
    );
    io.observe(el);

    const onVisChange = () => syncVideo();
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
      window.dispatchEvent(new CustomEvent('zaybor:video-priority', { detail: { id: 'footer-bg', active: false } }));
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.play().catch(() => {});
  }, [shouldLoad]);

  const onPointerMove = (e) => {
    const el = footerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    el.style.setProperty('--ftr-mx', `${xPct.toFixed(1)}%`);
    el.style.setProperty('--ftr-my', `${yPct.toFixed(1)}%`);
  };

  return (
    <footer
      ref={footerRef}
      onPointerMove={onPointerMove}
      className="ftr-root relative mt-10 overflow-hidden bg-[#1b050d] text-white md:mt-14"
    >
      {/* Top prismatic horizon hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(253,164,175,0.55) 28%, rgba(255,255,255,0.6) 50%, rgba(136,19,55,0.6) 72%, transparent 100%)'
        }}
      />

      {/* Footer Video Background (harmonized with Zaybor burgundy & rose palette for mobile and PC) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <video
          ref={videoRef}
          src={shouldLoad ? '/assets/aistudio/motionsites-background-27c4cfa0_710a6905.mp4' : undefined}
          autoPlay={shouldLoad}
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload="none"
          className="h-full w-full object-cover object-[72%_32%] opacity-90 [transform:translate3d(0,0,0)] sm:object-[70%_34%] md:object-[68%_38%]"
        />

        {/* Website color harmonizer: enriches neon crimson into Zaybor burgundy & blush rose */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(115deg, rgba(24, 5, 13, 0.72) 0%, rgba(76, 5, 25, 0.42) 48%, rgba(136, 19, 55, 0.16) 100%)'
          }}
        />

        {/* Subtle vertical edge veil for clear text contrast on mobile & desktop */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16, 4, 9, 0.52) 0%, rgba(16, 4, 9, 0.14) 44%, rgba(12, 3, 7, 0.70) 100%)'
          }}
        />
      </div>

      <div data-reveal="left" className="relative z-10">
        {/* Main Container — compact, proportional height matching site footer size */}
        <div className="wrap pt-6 sm:pt-8">
        {/* Compact Teaser CTA row */}
        <div className="flex flex-col justify-between gap-3 border-b border-white/20 pb-4 sm:pb-5 md:flex-row md:items-end">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.2em] text-rose-100 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:text-[11px]">
              Private Atelier · Dhaka
            </p>
            <h3 className="mt-1 font-display text-[1.4rem] font-semibold leading-[1.08] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)] sm:text-[1.85rem] lg:text-[2.2rem]">
              Ready for your signature scent
            </h3>
          </div>

          <Link
            to="/shop"
            className="hdr-cta relative inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-white/85 bg-black/35 px-5 text-xs font-medium tracking-[-0.01em] text-white backdrop-blur-sm transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] active:scale-95 sm:h-10 sm:px-6 sm:text-sm md:self-auto"
          >
            <span>Explore Extraits</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* Navigation Grid (balanced 2-column on mobile, 4-column on PC) */}
        <div className="grid grid-cols-2 gap-x-5 gap-y-5 py-5 sm:py-6 lg:grid-cols-4 lg:gap-8">
          <div className="col-span-2 lg:col-span-1">
            <Logo light />
            <p className="mt-2.5 max-w-xs text-[13px] leading-relaxed text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)] sm:text-sm">
              A modern Dhaka fragrance house. Small-batch extraits, aged oud, and discovery sets delivered the next day.
            </p>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold tracking-[0.15em] text-rose-100 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:text-xs">
              Collections
            </h4>
            <ul className="mt-2 space-y-1">
              <li><WaveLink to="/shop?category=oud-and-woods" label="Oud & Woods" /></li>
              <li><WaveLink to="/shop?category=floral-and-rose" label="Floral & Rose" /></li>
              <li><WaveLink to="/shop?category=amber-and-musk" label="Amber & Musk" /></li>
              <li><WaveLink to="/shop?category=extrait-and-attar" label="Extrait & Attar" /></li>
              <li><WaveLink to="/shop?category=discovery-sets" label="Discovery Sets" /></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold tracking-[0.15em] text-rose-100 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:text-xs">
              Atelier &amp; Account
            </h4>
            <ul className="mt-2 space-y-1">
              <li><WaveLink to="/shop" label="All Fragrances" /></li>
              <li><WaveLink to="/orders" label="Order History" /></li>
              <li><WaveLink to="/account" label="Delivery Addresses" /></li>
              <li><WaveLink to="/cart" label="Shopping Bag" /></li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <h4 className="text-[11px] font-semibold tracking-[0.15em] text-rose-100 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:text-xs">
              Reach Us
            </h4>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] font-medium text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)] sm:text-[14px] lg:flex-col lg:gap-x-0">
              <li className="flex items-center gap-2">
                <Phone size={14} className="shrink-0 text-rose-200" />
                <span>+880 1753744452</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="shrink-0 text-rose-200" />
                <span>hello@zayborperfume.com</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={14} className="shrink-0 text-rose-200" />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
            <div className="mt-3 flex items-center gap-2">
              <a
                href="https://www.facebook.com/profile.php?id=61593891156415"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/45 bg-black/30 text-white backdrop-blur-sm transition-[color,background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#0b1a26]"
              >
                <Facebook size={15} />
              </a>
              <a
                href="https://www.instagram.com/zaybor.perfume"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/45 bg-black/30 text-white backdrop-blur-sm transition-[color,background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#0b1a26]"
              >
                <Instagram size={15} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom metadata bar */}
        <div className="flex flex-col gap-1 border-t border-white/20 py-2.5 text-[11.5px] text-white/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:flex-row sm:items-center sm:justify-between sm:text-xs">
          <p>© {new Date().getFullYear()} Zaybor Perfume. All rights reserved.</p>
          <p>Cash on delivery across Dhaka · Free shipping over ৳2,000</p>
        </div>
      </div>

      {/* Compact Full-Bleed Architectural Closing Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 select-none overflow-hidden px-3 pt-0.5 pb-1.5 sm:px-6"
      >
        <p className="ftr-giant-word mx-auto max-w-[1680px] text-center font-display text-[clamp(1.75rem,7.5vw,6.4rem)] font-bold leading-[0.86] tracking-[-0.04em] whitespace-nowrap drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]">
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
      </div>
    </footer>
  );
}