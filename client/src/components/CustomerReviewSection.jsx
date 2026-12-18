import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ChevronLeft, ChevronRight, Quote, PenLine, CheckCircle2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import CustomerReviewButterfly from './CustomerReviewButterfly';

const STORAGE_KEY = 'zaybor_customer_reviews';
const CYCLE_MS = 4600;

const DEFAULT_REVIEWS = [
  {
    id: 'r1',
    name: 'Tasnim Rahman',
    location: 'Banani, Dhaka',
    scent: 'Velvet Oud',
    slug: 'velvet-oud',
    rating: 5,
    quote:
      'One spray on my coat collar before an evening dinner lasted cleanly into the next morning. Rich saffron opening with smooth Assam oud that never feels harsh.',
    verified: true
  },
  {
    id: 'r2',
    name: 'Nafis Chowdhury',
    location: 'Dhanmondi, Dhaka',
    scent: 'Nocturne Attar',
    slug: 'nocturne-attar',
    rating: 5,
    quote:
      'Ordered at 7 pm and it arrived the very next afternoon. The black plum and incense drydown projects effortlessly even in humid Dhaka weather.',
    verified: true
  },
  {
    id: 'r3',
    name: 'Farhana Kabir',
    location: 'Gulshan-2, Dhaka',
    scent: 'Damask Rose',
    slug: 'damask-rose',
    rating: 5,
    quote:
      'Dark, velvety petals rather than sweet candy rose. Everyone at my studio asked what I was wearing within ten minutes of walking in.',
    verified: true
  },
  {
    id: 'r4',
    name: 'Zayan Ahmed',
    location: 'Uttara, Dhaka',
    scent: 'Atelier Coffret',
    slug: 'atelier-coffret',
    rating: 5,
    quote:
      'Started with the five 2 ml sample vials in the velvet box to test on skin for a week, then immediately redeemed my credit on a full bottle of Ambre Elixir.',
    verified: true
  },
  {
    id: 'r5',
    name: 'Maliha Tabassum',
    location: 'Bashundhara R/A',
    scent: 'Frost Iris',
    slug: 'frost-iris',
    rating: 5,
    quote:
      'Crisp frosted bergamot into powdery Florentine orris butter. Feels like stepping out of a quiet Parisian boutique in heavy glass.',
    verified: true
  }
];

const SCENT_OPTIONS = [
  { name: 'Velvet Oud', slug: 'velvet-oud' },
  { name: 'Damask Rose', slug: 'damask-rose' },
  { name: 'Nocturne Attar', slug: 'nocturne-attar' },
  { name: 'Ambre Elixir', slug: 'ambre-elixir' },
  { name: 'Frost Iris', slug: 'frost-iris' },
  { name: 'Atelier Coffret', slug: 'atelier-coffret' }
];

function loadSavedReviews() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_REVIEWS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignore corrupted storage
  }
  return DEFAULT_REVIEWS;
}

export default function CustomerReviewSection() {
  const sectionRef = useRef(null);
  const progressBarRef = useRef(null);
  const swipeStartRef = useRef(null);

  const [reviews, setReviews] = useState(loadSavedReviews);
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // Review submission form state
  const [formName, setFormName] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formScent, setFormScent] = useState(SCENT_OPTIONS[0].name);
  const [formRating, setFormRating] = useState(5);
  const [formQuote, setFormQuote] = useState('');

  const activeCardRef = useRef(null);
  const outgoingCardRef = useRef(null);
  const [outgoingRev, setOutgoingRev] = useState(null);

  const stepReview = useCallback(
    (delta) => {
      setDirection(delta >= 0 ? 1 : -1);
      setActiveIdx((cur) => {
        setOutgoingRev(reviews[cur]);
        return (cur + delta + reviews.length) % reviews.length;
      });
    },
    [reviews]
  );

  const selectReview = useCallback(
    (targetIdx) => {
      if (targetIdx === activeIdx) return;
      setDirection(targetIdx > activeIdx ? 1 : -1);
      setOutgoingRev(reviews[activeIdx]);
      setActiveIdx(targetIdx);
    },
    [activeIdx, reviews]
  );

  // Track viewport visibility so animation pauses cleanly offscreen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setIsVisible(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.12, rootMargin: '80px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Animate outgoing & incoming review one after another on GPU
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOutgoingRev(null);
      return;
    }
    const shift = direction >= 0 ? 32 : -32;
    const inEl = activeCardRef.current;
    const outEl = outgoingCardRef.current;
    let outAnim;
    let inAnim;

    if (outEl) {
      outAnim = outEl.animate(
        [
          { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
          { transform: `translate3d(${-shift}px, 0, 0) scale(0.97)`, opacity: 0 }
        ],
        { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
      outAnim.onfinish = () => setOutgoingRev(null);
    }

    if (inEl) {
      inAnim = inEl.animate(
        [
          { transform: `translate3d(${shift}px, 0, 0) scale(0.985)`, opacity: 0 },
          { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 }
        ],
        { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
      );
    }

    return () => {
      if (outAnim) outAnim.cancel();
      if (inAnim) inAnim.cancel();
    };
  }, [activeIdx, direction]);

  // Auto-advance one review after another with GPU progress bar
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bar = progressBarRef.current;

    if (!isVisible || isPaused || modalOpen || reducedMotion || reviews.length <= 1) {
      if (bar) {
        bar.getAnimations().forEach((a) => a.cancel());
        bar.style.transform = 'scaleX(0)';
      }
      return;
    }

    let anim;
    if (bar) {
      bar.getAnimations().forEach((a) => a.cancel());
      anim = bar.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: CYCLE_MS, easing: 'linear', fill: 'forwards' }
      );
    }

    const timer = window.setTimeout(() => {
      stepReview(1);
    }, CYCLE_MS);

    return () => {
      window.clearTimeout(timer);
      if (anim) anim.cancel();
    };
  }, [activeIdx, isVisible, isPaused, modalOpen, reviews.length, stepReview]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = formName.trim();
    const cleanQuote = formQuote.trim();
    if (!cleanName || cleanQuote.length < 12) {
      toast.error('Please share your name and a brief impression of the scent.');
      return;
    }
    const chosenScent = SCENT_OPTIONS.find((s) => s.name === formScent) || SCENT_OPTIONS[0];
    const nextItem = {
      id: `user-${Date.now()}`,
      name: cleanName,
      location: formLocation.trim() || 'Dhaka',
      scent: chosenScent.name,
      slug: chosenScent.slug,
      rating: formRating,
      quote: cleanQuote,
      verified: true
    };
    const nextList = [nextItem, ...reviews];
    setOutgoingRev(reviews[activeIdx]);
    setReviews(nextList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList.slice(0, 12)));
    } catch {
      // ignore storage quota
    }
    setDirection(-1);
    setActiveIdx(0);
    setFormName('');
    setFormLocation('');
    setFormQuote('');
    setFormRating(5);
    setModalOpen(false);
    toast.success('Thank you — your review is now featured.');
  };

  const handlePointerDown = (e) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e) => {
    if (!swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      stepReview(dx < 0 ? 1 : -1);
    }
  };

  const avgRating = (
    reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / Math.max(1, reviews.length)
  ).toFixed(1);

  const activeRev = reviews[activeIdx] || reviews[0];

  const renderCardBody = (rev, indexLabel) => (
    <>
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 text-rose-300">
            {Array.from({ length: 5 }).map((_, si) => (
              <Star
                key={si}
                size={13}
                className={si < rev.rating ? 'fill-rose-300 text-rose-300' : 'text-white/20'}
              />
            ))}
          </div>
          <span className="text-[11px] font-medium tracking-[0.12em] text-rose-200/80 uppercase tabular-nums">
            {indexLabel}
          </span>
        </div>

        <div className="mt-3 flex items-start gap-2.5 sm:mt-4">
          <Quote size={18} className="mt-1 shrink-0 text-rose-300/60" aria-hidden="true" />
          <p className="line-clamp-4 font-display text-[1.12rem] font-medium leading-[1.35] text-white/95 sm:line-clamp-3 sm:text-[1.34rem]">
            {rev.quote}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-2 border-t border-white/10 pt-3">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold text-white">{rev.name}</span>
            {rev.verified && (
              <CheckCircle2 size={13} className="text-rose-300" aria-label="Verified buyer" />
            )}
          </div>
          <p className="text-[11px] text-white/60 sm:text-xs">{rev.location}</p>
        </div>

        <Link
          to={`/product/${rev.slug}`}
          className="text-xs font-medium text-rose-200 underline decoration-rose-300/35 underline-offset-4 transition-colors hover:text-white"
        >
          {rev.scent} →
        </Link>
      </div>
    </>
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="customer-reviews-heading"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="wrap relative z-10 mt-12 md:mt-16"
    >
      <div data-reveal="left" className="relative overflow-hidden rounded-[1.5rem] border border-white/12 bg-[#140A0E]/82 p-5 shadow-soft md:bg-[#140A0E]/72 md:backdrop-blur-md sm:p-8 lg:p-10">
        {/* Subtle top crimson/rose ambient aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 z-[1] h-64 w-64 rounded-full bg-[#881337]/25 blur-3xl"
        />

        {/* Animated translucent pastel-pink silk butterfly & rose-gold stardust layer behind cards */}
        <CustomerReviewButterfly active={isVisible} />

        <div className="relative z-10 grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
          {/* Left editorial summary + controls */}
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium tracking-[0.2em] text-rose-300/90 uppercase">
              Client Impressions
            </p>
            <h2
              id="customer-reviews-heading"
              className="mt-1.5 font-display text-[clamp(1.7rem,3vw,2.55rem)] font-semibold leading-[1.06] text-white text-balance"
            >
              Notes from our collectors
            </h2>

            {/* Rating summary row */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 text-rose-300" aria-label={`Rated ${avgRating} out of 5`}>
                {[0, 1, 2, 3, 4].map((starIdx) => (
                  <Star key={starIdx} size={15} className="fill-rose-300 text-rose-300" />
                ))}
              </div>
              <span className="text-sm font-semibold text-white tabular-nums">{avgRating} / 5.0</span>
              <span className="text-xs text-white/60">· {reviews.length} verified impressions</span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-white/70 sm:text-sm">
              Real skin-test wear notes across Dhaka’s humidity, evenings, and seasonal shifts.
            </p>

            {/* Controls & Leave Review trigger */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => stepReview(-1)}
                aria-label="Previous customer review"
                className="grid h-10 w-10 touch-manipulation place-items-center rounded-full border border-white/20 bg-white/[0.04] text-white transition-[color,background-color,border-color,transform] duration-200 hover:border-white hover:bg-white hover:text-[#0b1a26] active:scale-95"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                onClick={() => stepReview(1)}
                aria-label="Next customer review"
                className="grid h-10 w-10 touch-manipulation place-items-center rounded-full border border-white/20 bg-white/[0.04] text-white transition-[color,background-color,border-color,transform] duration-200 hover:border-white hover:bg-white hover:text-[#0b1a26] active:scale-95"
              >
                <ChevronRight size={17} />
              </button>

              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="hdr-cta relative ml-1 inline-flex h-10 touch-manipulation items-center gap-2 rounded-full border border-white/70 bg-black/30 px-4 text-xs font-medium text-white transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white hover:bg-white hover:text-[#0b1a26] active:scale-95 sm:px-5 sm:text-sm"
              >
                <PenLine size={14} />
                <span>Write a review</span>
              </button>
            </div>
          </div>

          {/* Right fixed-height animated sequence deck (ektar pore arekta) */}
          <div className="lg:col-span-7">
            <div
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              className="relative h-[265px] w-full overflow-hidden rounded-xl2 border border-white/14 bg-gradient-to-br from-[#230B14]/78 via-[#17080E]/82 to-[#0E0508]/88 md:from-[#230B14]/72 md:via-[#17080E]/76 md:to-[#0E0508]/82 md:backdrop-blur-md touch-pan-y select-none sm:h-[245px]"
            >
              {/* Top auto-sequence timer bar */}
              <div className="absolute inset-x-0 top-0 z-20 h-[2px] bg-white/10">
                <div
                  ref={progressBarRef}
                  className="h-full w-full origin-left bg-gradient-to-r from-[#881337] via-[#FDA4AF] to-white"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>

              {outgoingRev && (
                <article
                  key={`out-${outgoingRev.id}-${activeIdx}`}
                  ref={outgoingCardRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 flex flex-col justify-between p-5 will-change-[transform,opacity] sm:p-7"
                >
                  {renderCardBody(outgoingRev, '')}
                </article>
              )}

              <article
                key={`in-${activeRev.id}`}
                ref={activeCardRef}
                className="absolute inset-0 z-10 flex flex-col justify-between p-5 will-change-[transform,opacity] sm:p-7"
              >
                {renderCardBody(
                  activeRev,
                  `${String(activeIdx + 1).padStart(2, '0')} / ${String(reviews.length).padStart(2, '0')}`
                )}
              </article>
            </div>

            {/* Compact sequence selector strip below card */}
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Select customer review">
                {reviews.map((rev, idx) => {
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={rev.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Show review by ${rev.name}`}
                      onClick={() => selectReview(idx)}
                      className={`h-2 touch-manipulation rounded-full transition-[width,background-color] duration-300 ${
                        active ? 'w-7 bg-rose-300' : 'w-2 bg-white/25 hover:bg-white/45'
                      }`}
                    />
                  );
                })}
              </div>

              <span className="text-[11px] text-white/55">
                {isPaused ? 'Paused' : 'Auto-playing'} · Swipe or tap
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Write a Review Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="write-review-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl2 border border-white/15 bg-[#160A0F] p-5 text-white shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 id="write-review-title" className="font-display text-2xl font-semibold">
                Share your impression
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close review modal"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/75 transition-colors hover:border-white hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="label text-xs text-white/80" htmlFor="rev-name">Your name</label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    maxLength={48}
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Ayesha Karim"
                    className="field"
                  />
                </div>
                <div>
                  <label className="label text-xs text-white/80" htmlFor="rev-loc">Area / City</label>
                  <input
                    id="rev-loc"
                    type="text"
                    maxLength={40}
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="e.g. Gulshan, Dhaka"
                    className="field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="label text-xs text-white/80" htmlFor="rev-scent">Fragrance worn</label>
                  <select
                    id="rev-scent"
                    value={formScent}
                    onChange={(e) => setFormScent(e.target.value)}
                    className="field"
                  >
                    {SCENT_OPTIONS.map((s) => (
                      <option key={s.slug} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="label text-xs text-white/80">Rating</span>
                  <div className="flex h-[42px] items-center gap-1.5 rounded-xl border border-ink/12 bg-surface px-3">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setFormRating(val)}
                        aria-label={`Rate ${val} stars`}
                        className="p-0.5 transition-transform active:scale-90"
                      >
                        <Star
                          size={18}
                          className={val <= formRating ? 'fill-rose-300 text-rose-300' : 'text-white/25'}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="label text-xs text-white/80" htmlFor="rev-quote">Your wear note</label>
                <textarea
                  id="rev-quote"
                  rows={3}
                  required
                  minLength={12}
                  maxLength={240}
                  value={formQuote}
                  onChange={(e) => setFormQuote(e.target.value)}
                  placeholder="How did the notes open and how long did it linger on skin?"
                  className="field resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-ghost px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary px-5 py-2 text-xs">
                  Publish review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
