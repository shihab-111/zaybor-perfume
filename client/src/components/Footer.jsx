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
    'ftr-wave-link inline-flex min-h-[21px] items-center text-[12px] font-medium leading-tight text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)] transition-colors duration-200 hover:text-white focus-visible:text-white sm:min-h-[28px] sm:text-[14.5px]';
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
      className="ftr-root relative mt-7 overflow-hidden bg-[#12040d] text-white sm:mt-10 md:mt-14"
    >
      {/* Top prismatic horizon hairline harmonized with nebula & Zaybor rose-gold */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(253,164,175,0.58) 26%, rgba(251,191,36,0.48) 50%, rgba(192,132,252,0.52) 74%, transparent 100%)'
        }}
      />

      {/* Footer Video Background (web-optimized nebula, harmonized with Zaybor plum-burgundy & rose-gold palette) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <video
          ref={videoRef}
          src={shouldLoad ? '/assets/aistudio/motionsites-background-a836581f_f3d42b5e.mp4' : undefined}
          poster="/assets/aistudio/footer_nebula_poster.jpg"
          autoPlay={shouldLoad}
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload="none"
          className="h-full w-full object-cover object-[50%_54%] opacity-90 [transform:translate3d(0,0,0)] sm:object-[50%_48%]"
        />

        {/* Plum-burgundy color harmonizer: blends indigo/amber nebula cleanly into Zaybor's rose-wine identity */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(125deg, rgba(42, 6, 22, 0.56) 0%, rgba(88, 12, 42, 0.34) 45%, rgba(136, 19, 55, 0.16) 72%, rgba(26, 8, 28, 0.50) 100%)'
          }}
        />

        {/* Soft edge contrast veil so footer text stays razor-sharp while nebula glow shines through */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16, 4, 11, 0.66) 0%, rgba(22, 5, 16, 0.18) 40%, rgba(12, 3, 9, 0.78) 100%)'
          }}
        />
      </div>

      <div data-reveal="left" className="relative z-10">
        {/* Main Container — compact (~60%) on phone, proportional full footer on PC */}
        <div className="wrap pt-3.5 sm:pt-8">
        {/* Compact Teaser CTA row */}
        <div className="flex flex-row items-center justify-between gap-2.5 border-b border-white/20 pb-2.5 sm:flex-col sm:items-start sm:gap-3 sm:pb-5 md:flex-row md:items-end">
          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold tracking-[0.18em] text-rose-100 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:text-[11px] sm:tracking-[0.2em]">
              Private Atelier · Dhaka
            </p>
            <h3 className="mt-0.5 font-display text-[1.08rem] font-semibold leading-[1.08] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)] sm:mt-1 sm:text-[1.85rem] lg:text-[2.2rem]">
              Ready for your signature scent
            </h3>
          </div>

          <Link
            to="/shop"
            className="hdr-cta relative inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/85 bg-black/35 px-3 text-[11px] font-medium tracking-[-0.01em] text-white whitespace-nowrap backdrop-blur-sm transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] active:scale-95 sm:h-10 sm:gap-2 sm:px-6 sm:text-sm md:self-auto"
          >
            <span>Explore Extraits</span>
            <ArrowUpRight size={13} className="sm:h-[15px] sm:w-[15px]" />
          </Link>
        </div>

        {/* Navigation Grid (compact 2-column on mobile, 4-column on PC) */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 py-3 sm:gap-x-5 sm:gap-y-5 sm:py-6 lg:grid-cols-4 lg:gap-8">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <Logo light />
              <div className="flex items-center gap-1.5 sm:hidden">
                <a
                  href="https://www.facebook.com/profile.php?id=61593891156415"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="grid h-7 w-7 place-items-center rounded-full border border-white/45 bg-black/30 text-white backdrop-blur-sm transition-[color,background-color,border-color,transform] duration-300 active:scale-95"
                >
                  <Facebook size={13} />
                </a>
                <a
                  href="https://www.instagram.com/zaybor.perfume"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="grid h-7 w-7 place-items-center rounded-full border border-white/45 bg-black/30 text-white backdrop-blur-sm transition-[color,background-color,border-color,transform] duration-300 active:scale-95"
                >
                  <Instagram size={13} />
                </a>
              </div>
            </div>
            <p className="mt-1 line-clamp-1 max-w-xs text-[11px] leading-snug text-white/85 drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)] sm:mt-2.5 sm:line-clamp-none sm:text-sm sm:leading-relaxed sm:text-white/90">
              A modern Dhaka fragrance house. Small-batch extraits, aged oud, and discovery sets delivered the next day.
            </p>
          </div>

          <div>
            <h4 className="text-[10px] font-semibold tracking-[0.14em] text-rose-100 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:text-xs sm:tracking-[0.15em]">
              Collections
            </h4>
            <ul className="mt-1 space-y-0 sm:mt-2 sm:space-y-1">
              <li><WaveLink to="/shop?category=oud-and-woods" label="Oud & Woods" /></li>
              <li><WaveLink to="/shop?category=floral-and-rose" label="Floral & Rose" /></li>
              <li><WaveLink to="/shop?category=amber-and-musk" label="Amber & Musk" /></li>
              <li><WaveLink to="/shop?category=extrait-and-attar" label="Extrait & Attar" /></li>
              <li><WaveLink to="/shop?category=discovery-sets" label="Discovery Sets" /></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-semibold tracking-[0.14em] text-rose-100 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:text-xs sm:tracking-[0.15em]">
              Atelier &amp; Account
            </h4>
            <ul className="mt-1 space-y-0 sm:mt-2 sm:space-y-1">
              <li><WaveLink to="/shop" label="All Fragrances" /></li>
              <li><WaveLink to="/orders" label="Order History" /></li>
              <li><WaveLink to="/account" label="Delivery Addresses" /></li>
              <li><WaveLink to="/cart" label="Shopping Bag" /></li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <h4 className="text-[10px] font-semibold tracking-[0.14em] text-rose-100 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:text-xs sm:tracking-[0.15em]">
              Reach Us
            </h4>
            <ul className="mt-1 flex flex-wrap gap-x-3.5 gap-y-1 text-[11.5px] font-medium text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)] sm:mt-2 sm:gap-x-5 sm:gap-y-1.5 sm:text-[14px] lg:flex-col lg:gap-x-0">
              <li className="flex items-center gap-1.5 sm:gap-2">
                <Phone size={12} className="shrink-0 text-rose-200 sm:h-[14px] sm:w-[14px]" />
                <span>+880 1753744452</span>
              </li>
              <li className="flex items-center gap-1.5 sm:gap-2">
                <Mail size={12} className="shrink-0 text-rose-200 sm:h-[14px] sm:w-[14px]" />
                <span>hello@zayborperfume.com</span>
              </li>
              <li className="flex items-center gap-1.5 sm:gap-2">
                <MapPin size={12} className="shrink-0 text-rose-200 sm:h-[14px] sm:w-[14px]" />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
            <div className="mt-3 hidden items-center gap-2 sm:flex">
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
        <div className="flex flex-col gap-0.5 border-t border-white/20 py-2 text-[10px] leading-tight text-white/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)] sm:flex-row sm:items-center sm:justify-between sm:gap-1 sm:py-2.5 sm:text-xs">
          <p>© {new Date().getFullYear()} Zaybor Perfume. All rights reserved.</p>
          <p>Cash on delivery across Dhaka · Free shipping over ৳2,000</p>
        </div>
      </div>

      {/* Compact Full-Bleed Architectural Closing Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 select-none overflow-hidden px-3 pt-0.5 pb-1 sm:px-6 sm:pb-1.5"
      >
        <p className="ftr-giant-word mx-auto max-w-[1680px] text-center font-display text-[clamp(1.25rem,6.6vw,6.4rem)] font-bold leading-[0.86] tracking-[-0.04em] whitespace-nowrap drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)] sm:text-[clamp(1.75rem,7.5vw,6.4rem)]">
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