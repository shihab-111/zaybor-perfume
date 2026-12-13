import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Pause } from 'lucide-react';

export default function BrandEssenceSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || userPaused) {
      video.pause();
      return;
    }

    let inView = false;

    const syncPlayback = () => {
      if (inView && !document.hidden && !userPaused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        syncPlayback();
      },
      { rootMargin: '180px 0px', threshold: 0.02 }
    );
    io.observe(section);

    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [userPaused]);

  return (
    <section ref={sectionRef} className="wrap relative z-10 mt-12 md:mt-16">
      <div className="relative min-h-[420px] w-full overflow-hidden rounded-[1.5rem] border border-white/14 bg-[#0A0507] shadow-soft sm:min-h-[470px] lg:min-h-[530px]">
        {/* Full-bleed campaign background video */}
        <video
          ref={videoRef}
          src="/assets/aistudio/videoplayback_4f313f5a.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center [transform:translate3d(0,0,0)]"
        />

        {/* Website burgundy-rose color grade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(136, 19, 55, 0.34) 0%, rgba(107, 15, 43, 0.22) 52%, rgba(253, 164, 175, 0.16) 100%)',
            mixBlendMode: 'multiply'
          }}
        />

        {/* Measured contrast scrim for crisp white text legibility over every frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0507]/95 via-[#140A0E]/55 to-[#0A0507]/25 lg:bg-gradient-to-r lg:from-[#0A0507]/92 lg:via-[#140A0E]/58 lg:to-[#0A0507]/18"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 60% at 15% 85%, rgba(136, 19, 55, 0.28), transparent 70%)'
          }}
        />

        {/* Subtle playback toggle */}
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? 'Play brand film' : 'Pause brand film'}
          className="absolute right-4 top-4 z-20 grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/40 text-white/85 backdrop-blur-md transition-colors hover:border-white hover:bg-white hover:text-[#0b1a26] sm:right-6 sm:top-6"
        >
          {userPaused ? <Play size={14} /> : <Pause size={14} />}
        </button>

        {/* Overlapping editorial brand copy directly over the video */}
        <div className="relative z-10 flex min-h-[420px] flex-col justify-end p-6 sm:min-h-[470px] sm:p-10 lg:min-h-[530px] lg:max-w-2xl lg:justify-center lg:p-14">
          <p className="text-xs font-medium tracking-[0.16em] text-rose-300/90 uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
            Zaybor Perfume · Haute Extrait
          </p>

          <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.35rem)] font-semibold leading-[1.04] text-white text-balance drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)]">
            Bottled intimacy, macerated to linger
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)]">
            Every Zaybor flacon is blended in small batches using aged Assam oud, crushed Damask rose, and warm amber at 28–35% extrait strength—crafted in Dhaka for twelve hours of effortless skin sillage.
          </p>

          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-wide text-rose-200/85 sm:text-[13px]">
            <span className="tabular-nums">28–35% Extrait oil</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">12+ hr longevity</span>
            <span aria-hidden="true">·</span>
            <span>Small-batch Dhaka atelier</span>
          </p>

          <div className="mt-6">
            <Link
              to="/shop"
              className="hdr-cta relative inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/75 bg-black/25 px-7 text-sm font-medium tracking-[-0.02em] text-white backdrop-blur-sm transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] active:scale-95"
            >
              <span>Explore Extraits</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
