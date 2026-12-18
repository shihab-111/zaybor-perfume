import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Pause } from 'lucide-react';

export default function BrandEssenceSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [userPaused, setUserPaused] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let inView = false;

    const syncPlayback = () => {
      const video = videoRef.current;
      const shouldPlay = inView && !document.hidden && !userPaused && !reducedMotion;
      window.dispatchEvent(new CustomEvent('zaybor:video-priority', { detail: { id: 'brand-essence', active: shouldPlay } }));
      if (!video || reducedMotion || userPaused) return;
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
        inView = Boolean(entries[0]?.isIntersecting);
        if (inView) setShouldLoad(true);
        syncPlayback();
      },
      { rootMargin: '260px 0px', threshold: 0.01 }
    );
    io.observe(section);

    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      window.dispatchEvent(new CustomEvent('zaybor:video-priority', { detail: { id: 'brand-essence', active: false } }));
    };
  }, [userPaused]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad) return;
    if (userPaused) {
      video.pause();
      window.dispatchEvent(new CustomEvent('zaybor:video-priority', { detail: { id: 'brand-essence', active: false } }));
    } else if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.play().catch(() => {});
    }
  }, [shouldLoad, userPaused]);

  return (
    <section ref={sectionRef} data-reveal="left" className="wrap relative z-10 mt-8 sm:mt-10 md:mt-14">
      <div className="relative flex min-h-[380px] w-full flex-col justify-end overflow-hidden rounded-[1.35rem] border border-white/14 bg-[#0A0507] shadow-soft sm:min-h-[450px] sm:rounded-[1.5rem] lg:min-h-[500px]">
        {/* Full-bleed campaign background video (loads smoothly as user approaches section) */}
        <video
          ref={videoRef}
          src={shouldLoad ? '/assets/aistudio/videoplayback_4f313f5a.mp4' : undefined}
          autoPlay={shouldLoad && !userPaused}
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center [transform:translate3d(0,0,0)]"
        />

        {/* Website burgundy-rose color grade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(76, 5, 25, 0.34) 0%, rgba(107, 15, 43, 0.22) 54%, rgba(253, 164, 175, 0.12) 100%)'
          }}
        />

        {/* Localized lower-edge scrim so the central video artwork remains completely open */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0507]/90 via-[#0A0507]/35 via-40% to-transparent lg:bg-gradient-to-tr lg:from-[#0A0507]/88 lg:via-[#0A0507]/28 lg:via-45% lg:to-transparent"
        />

        {/* Subtle playback toggle */}
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? 'Play brand film' : 'Pause brand film'}
          className="absolute right-3.5 top-3.5 z-20 grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/45 text-white/85 backdrop-blur-md transition-colors hover:border-white hover:bg-white hover:text-[#0b1a26] sm:right-5 sm:top-5"
        >
          {userPaused ? <Play size={14} /> : <Pause size={14} />}
        </button>

        {/* Compact overlapping brand copy anchored to lower edge */}
        <div className="relative z-10 max-w-md px-4 pb-4 pt-24 sm:px-8 sm:pb-7 lg:max-w-lg lg:px-10 lg:pb-9">
          <p className="text-[11px] font-medium tracking-[0.16em] text-rose-300/90 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.55)]">
            Zaybor · Haute Extrait
          </p>

          <h2 className="mt-1 font-display text-[1.6rem] font-semibold leading-[1.06] text-white text-balance drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] sm:text-3xl lg:text-[2.45rem]">
            Macerated to linger
          </h2>

          <p className="mt-1.5 text-xs leading-snug text-white/85 drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)] sm:text-sm">
            Aged Assam oud and Damask rose blended in small Dhaka batches at 28–35% extrait strength for twelve-hour sillage.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              to="/shop"
              className="hdr-cta relative inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-white/75 bg-black/35 px-4 text-xs font-medium tracking-[-0.01em] text-white backdrop-blur-sm transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] active:scale-95 sm:h-10 sm:px-5 sm:text-sm"
            >
              <span>Explore Extraits</span>
              <ArrowRight size={14} />
            </Link>

            <span className="hidden text-xs font-medium text-rose-200/80 sm:inline">
              28–35% Extrait · Dhaka atelier
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
