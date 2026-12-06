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
    zoomFrom: 1.06,
    zoomTo: 1.18,
    panX: -16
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
    zoomTo: 1.16,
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

function VideoReelCard({ film, activeId, onActivate }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(film.id === 'velvet-oud');
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [streamReady, setStreamReady] = useState(false);

  // Sync with parent active card if another video is manually started
  useEffect(() => {
    if (activeId && activeId !== film.id && playing) {
      setPlaying(false);
    }
  }, [activeId, film.id, playing]);

  // Synthesize real HTML5 video frames via offscreen canvas captureStream
  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof HTMLCanvasElement.prototype.captureStream !== 'function') return;

    const canvas = document.createElement('canvas');
    canvas.width = 540;
    canvas.height = 840;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = film.poster;

    let rafId = 0;
    let stream = null;
    let elapsed = 0;
    let lastTs = performance.now();

    const particles = Array.from({ length: 16 }, (_, idx) => ({
      x: ((idx * 67) % 100) / 100,
      y: ((idx * 43) % 100) / 100,
      r: 1.2 + (idx % 3) * 0.9,
      speed: 0.015 + (idx % 4) * 0.008
    }));

    const renderFrame = (now) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      if (playing) {
        elapsed = (elapsed + dt) % film.duration;
        setProgress(elapsed / film.duration);
      }

      const t = elapsed / film.duration;
      const ease = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
      const scale = film.zoomFrom + (film.zoomTo - film.zoomFrom) * ease;
      const shiftX = (ease - 0.5) * film.panX;

      ctx.fillStyle = '#0A0507';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (img.complete && img.naturalWidth > 0) {
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const boxAspect = canvas.width / canvas.height;
        let dw = canvas.width;
        let dh = canvas.height;
        if (imgAspect > boxAspect) {
          dh = canvas.height * scale;
          dw = dh * imgAspect;
        } else {
          dw = canvas.width * scale;
          dh = dw / imgAspect;
        }
        const dx = (canvas.width - dw) / 2 + shiftX;
        const dy = (canvas.height - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
      }

      // Subtle atmospheric deep-maroon vignette + drifting light motes
      const grad = ctx.createRadialGradient(
        canvas.width * 0.5,
        canvas.height * 0.35,
        60,
        canvas.width * 0.5,
        canvas.height * 0.5,
        canvas.height * 0.75
      );
      grad.addColorStop(0, film.tint);
      grad.addColorStop(1, 'rgba(10, 5, 7, 0.55)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = 'rgba(253, 164, 175, 0.28)';
      particles.forEach((p) => {
        const py = ((p.y - t * p.speed * 10) % 1 + 1) % 1;
        ctx.beginPath();
        ctx.arc(p.x * canvas.width, py * canvas.height, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      rafId = requestAnimationFrame(renderFrame);
    };

    try {
      stream = canvas.captureStream(24);
      video.srcObject = stream;
      video.play().catch(() => {});
      setStreamReady(true);
      rafId = requestAnimationFrame(renderFrame);
    } catch {
      setStreamReady(false);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((tr) => tr.stop());
    };
  }, [film, playing]);

  const togglePlay = () => {
    const next = !playing;
    setPlaying(next);
    if (next) onActivate(film.id);
    if (videoRef.current) {
      if (next) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }
  };

  return (
    <article className="group relative flex w-[78vw] max-w-[295px] shrink-0 snap-start flex-col overflow-hidden rounded-xl2 border border-ink/12 bg-surface shadow-soft sm:w-[300px] sm:max-w-none lg:w-[320px]">
      <div className="relative aspect-[9/14] w-full overflow-hidden bg-wash">
        <img
          src={film.poster}
          alt={film.title}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover transition-transform duration-1000 ${
            playing && !streamReady ? 'scale-110' : 'scale-100'
          }`}
        />
        <video
          ref={videoRef}
          poster={film.poster}
          playsInline
          loop
          muted={muted}
          aria-label={`${film.title} perfume film`}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            streamReady ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Scrim for guaranteed 4.5:1+ legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/20" />

        {/* Top control bar: Play/Pause + Sound */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? `Pause ${film.title}` : `Play ${film.title}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md transition-colors hover:border-leaf-700 hover:bg-leaf"
          >
            {playing ? <Pause size={16} /> : <Play size={16} className="translate-x-[1px]" />}
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute video' : 'Mute video'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/85 backdrop-blur-md transition-colors hover:text-white"
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>

        {/* Clickable center play hit area */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? `Pause ${film.title}` : `Play ${film.title}`}
          className="absolute inset-x-0 bottom-36 top-16 cursor-pointer focus-visible:ring-inset"
        />

        {/* Bottom editorial info & progress bar */}
        <div className="absolute inset-x-0 bottom-0 p-5">
          <div className="flex items-center justify-between text-xs text-white/75 tabular-nums">
            <span>{film.family}</span>
            <span>
              {formatClock(progress * film.duration)} / {formatClock(film.duration)}
            </span>
          </div>

          <h3 className="mt-1.5 font-display text-2xl font-semibold leading-tight text-white">
            {film.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/75">
            {film.notes}
          </p>

          {/* Progress track */}
          <div className="mt-3.5 h-1 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-leaf-700 transition-[width] duration-150"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>

          <Link
            to={film.to}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-leaf-700 transition-colors hover:text-white"
          >
            Shop this scent <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function PerfumeVideoSection() {
  const railRef = useRef(null);
  const [activeId, setActiveId] = useState('velvet-oud');

  const scrollBy = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <section className="wrap mt-24" aria-labelledby="scent-films-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="scent-films-heading"
            className="font-display text-[clamp(1.85rem,3.2vw,2.9rem)] font-semibold"
          >
            Inside the atelier
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Scroll sideways to explore each fragrance film, its scent pyramid, and the bottle behind it.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Scroll videos left"
            className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-surface text-ink transition-colors hover:border-leaf hover:text-leaf-700"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Scroll videos right"
            className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-surface text-ink transition-colors hover:border-leaf hover:text-leaf-700"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="rail mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-4 scroll-smooth touch-pan-x sm:gap-5"
      >
        {FILMS.map((film) => (
          <VideoReelCard
            key={film.id}
            film={film}
            activeId={activeId}
            onActivate={setActiveId}
          />
        ))}
      </div>
    </section>
  );
}
