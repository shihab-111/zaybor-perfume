import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play, Pause, Volume2, VolumeX, ArrowRight } from 'lucide-react';

const FILMS = [
  {
    id: 'velvet-oud',
    title: 'Velvet Oud Nocturne',
    family: 'Oud & Woods',
    duration: 14,
    notes: 'Black Saffron · Aged Assam Oud · Smoked Labdanum',
    poster: '/images/perfume_oud_velvet_1796572569512.jpg',
    to: '/shop?category=oud-and-woods',
    tint: 'rgba(136, 19, 55, 0.28)',
    zoomFrom: 1.02,
    zoomTo: 1.14,
    panX: 14
  },
  {
    id: 'crimson-rose',
    title: 'Rose de Minuit',
    family: 'Floral & Rose',
    duration: 12,
    notes: 'Pink Pepper · Damask Rose · Dark Patchouli',
    poster: '/images/perfume_rose_crimson_1796572568988.jpg',
    to: '/shop?category=floral-and-rose',
    tint: 'rgba(190, 18, 60, 0.26)',
    zoomFrom: 1.05,
    zoomTo: 1.16,
    panX: -14
  },
  {
    id: 'noir-extrait',
    title: 'L’Ombre Rouge Extrait',
    family: 'Extrait & Attar',
    duration: 16,
    notes: 'Roasted Plum · Smoked Incense · Black Vanilla',
    poster: '/images/perfume_hero_noir_1796572568246.jpg',
    to: '/shop?category=extrait-and-attar',
    tint: 'rgba(107, 15, 43, 0.30)',
    zoomFrom: 1.0,
    zoomTo: 1.13,
    panX: 10
  },
  {
    id: 'amber-elixir',
    title: 'Ambre Souverain',
    family: 'Amber & Musk',
    duration: 15,
    notes: 'Cardamom · Warm Benzoin · Golden Tonka',
    poster: '/images/perfume_amber_elixir_1796572570674.jpg',
    to: '/shop?category=amber-and-musk',
    tint: 'rgba(180, 83, 9, 0.22)',
    zoomFrom: 1.03,
    zoomTo: 1.15,
    panX: -12
  },
  {
    id: 'discovery-coffret',
    title: 'The Atelier Coffret',
    family: 'Discovery Sets',
    duration: 12,
    notes: 'Five 2 ml Signature Extraits · Velvet Presentation',
    poster: '/images/perfume_discovery_set_1796572570125.jpg',
    to: '/shop?category=discovery-sets',
    tint: 'rgba(136, 19, 55, 0.25)',
    zoomFrom: 1.01,
    zoomTo: 1.12,
    panX: 12
  }
];

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `0:${String(s).padStart(2, '0')}`;
}

function VideoReelCard({ film, playing, sectionVisible, onToggle }) {
  const imgRef = useRef(null);
  const barRef = useRef(null);
  const animRef = useRef(null);
  const elapsedRef = useRef(0);

  const [muted, setMuted] = useState(true);
  const [clockSec, setClockSec] = useState(0);

  // GPU-composited Ken Burns motion via WAAPI (paused offscreen or when inactive)
  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const anim = el.animate(
      [
        { transform: `translate3d(${(-film.panX * 0.5).toFixed(1)}px, 0, 0) scale(${film.zoomFrom})` },
        { transform: `translate3d(${(film.panX * 0.5).toFixed(1)}px, 0, 0) scale(${film.zoomTo})` },
        { transform: `translate3d(${(-film.panX * 0.5).toFixed(1)}px, 0, 0) scale(${film.zoomFrom})` }
      ],
      {
        duration: film.duration * 1000,
        iterations: Infinity,
        easing: 'ease-in-out'
      }
    );
    animRef.current = anim;
    if (!playing || !sectionVisible) anim.pause();

    return () => {
      anim.cancel();
      animRef.current = null;
    };
  }, [film.duration, film.panX, film.zoomFrom, film.zoomTo]);

  useEffect(() => {
    const anim = animRef.current;
    if (!anim) return;
    if (playing && sectionVisible) anim.play();
    else anim.pause();
  }, [playing, sectionVisible]);

  // Lightweight progress bar & 1Hz clock update ONLY while playing AND visible
  useEffect(() => {
    if (!playing || !sectionVisible) return;

    let rafId = 0;
    let lastTs = performance.now();
    let lastWholeSec = Math.floor(elapsedRef.current);

    const tick = (now) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      elapsedRef.current = (elapsedRef.current + dt) % film.duration;

      const pct = elapsedRef.current / film.duration;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
      }
      const wholeSec = Math.floor(elapsedRef.current);
      if (wholeSec !== lastWholeSec) {
        lastWholeSec = wholeSec;
        setClockSec(wholeSec);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [film.duration, playing, sectionVisible]);

  return (
    <article className="group relative flex w-[76vw] max-w-[290px] shrink-0 snap-start flex-col overflow-hidden rounded-xl2 border border-ink/12 bg-surface shadow-soft sm:w-[300px] sm:max-w-none lg:w-[320px]">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-wash sm:aspect-[9/14]">
        <img
          ref={imgRef}
          src={film.poster}
          alt={film.title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover will-change-transform"
        />

        {/* Atmospheric vignette + scrim for guaranteed legibility */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 35%, ${film.tint}, rgba(10, 5, 7, 0.52))`
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/20" />

        {/* Full-card touch/click play toggle overlay */}
        <button
          type="button"
          onClick={() => onToggle(film.id)}
          aria-label={playing ? `Pause ${film.title}` : `Play ${film.title}`}
          aria-pressed={playing}
          className="absolute inset-0 z-10 cursor-pointer touch-manipulation focus-visible:ring-inset"
        />

        {/* Center play affordance cue when paused on mobile/desktop */}
        {!playing && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center pb-14"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full border border-white/35 bg-black/55 text-white backdrop-blur-md transition-transform duration-200 group-hover:scale-110">
              <Play size={18} className="translate-x-[1px]" />
            </span>
          </div>
        )}

        {/* Top control bar: Play/Pause + Sound */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between p-3.5 sm:p-4">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggle(film.id);
            }}
            aria-label={playing ? `Pause ${film.title}` : `Play ${film.title}`}
            className="pointer-events-auto flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-colors hover:border-leaf-700 hover:bg-leaf active:scale-95"
          >
            {playing ? <Pause size={16} /> : <Play size={16} className="translate-x-[1px]" />}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMuted((m) => !m);
            }}
            aria-label={muted ? 'Unmute video' : 'Mute video'}
            className="pointer-events-auto flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/85 backdrop-blur-sm transition-colors hover:text-white active:scale-95"
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>

        {/* Bottom editorial info & composited progress bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-white/75 tabular-nums">
            <span>{film.family}</span>
            <span>
              {formatClock(clockSec)} / {formatClock(film.duration)}
            </span>
          </div>

          <h3 className="mt-1 font-display text-xl font-semibold leading-tight text-white sm:mt-1.5 sm:text-2xl">
            {film.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/75">
            {film.notes}
          </p>

          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/20 sm:mt-3.5">
            <div
              ref={barRef}
              className="h-full w-full origin-left rounded-full bg-leaf-700"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          <Link
            to={film.to}
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-auto mt-3.5 inline-flex items-center gap-1.5 touch-manipulation py-1 text-xs font-medium text-leaf-700 transition-colors hover:text-white sm:mt-4"
          >
            Shop this scent <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function PerfumeVideoSection() {
  const sectionRef = useRef(null);
  const railRef = useRef(null);
  const [playingId, setPlayingId] = useState('velvet-oud');
  const [sectionVisible, setSectionVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setSectionVisible(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.05, rootMargin: '120px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleToggle = (id) => {
    setPlayingId((cur) => (cur === id ? null : id));
  };

  const scrollBy = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 300, behavior: 'smooth' });
  };

  return (
    <section ref={sectionRef} data-reveal="left" className="wrap mt-12 md:mt-16" aria-labelledby="scent-films-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="scent-films-heading"
            className="font-display text-[clamp(1.65rem,3.2vw,2.6rem)] font-semibold"
          >
            Inside the atelier
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Swipe or tap any fragrance film to explore its scent pyramid and bottle.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Scroll videos left"
            className="grid h-11 w-11 touch-manipulation place-items-center rounded-full border border-ink/15 bg-surface text-ink transition-colors hover:border-leaf hover:text-leaf-700"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Scroll videos right"
            className="grid h-11 w-11 touch-manipulation place-items-center rounded-full border border-ink/15 bg-surface text-ink transition-colors hover:border-leaf hover:text-leaf-700"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="rail mt-6 flex snap-x snap-proximity gap-3.5 overflow-x-auto overscroll-x-contain pb-4 sm:mt-8 sm:gap-5"
      >
        {FILMS.map((film) => (
          <VideoReelCard
            key={film.id}
            film={film}
            playing={playingId === film.id}
            sectionVisible={sectionVisible}
            onToggle={handleToggle}
          />
        ))}
      </div>
    </section>
  );
}
