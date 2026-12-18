import { useEffect, useLayoutEffect, useRef, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Cloud,
  Grip,
  Leaf,
  Package,
  Truck,
  Heart,
  X,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { taka } from '@/lib/format';
import './perfumeHero.css';

const FREE_SHIPPING_GOAL = 2000;
const WISHLIST_KEY = 'am_perfume_wishlist';
const GIANT_SCALE_CACHE = new Map();

function hexRgba(hex, alpha) {
  const clean = (hex || '#14070B').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const THEMES = {
  Glacier: {
    bgA: '#0B070C', bgB: '#18293D', bgDeep: '#0A0507', glow: '#38BDF8',
    ink: '#FBF3F5', sub: '#C4D7EA', esp: '#1E3A5F', gold: '#BAE6FD',
    burnt: '#38BDF8', tip: '#7DD3FC', pale: '#E0F2FE', sh: '#000000',
    disc: '#132030', keyInk: '#0F253E', hexS: '#38BDF8'
  },
  Aqua: {
    bgA: '#0A080C', bgB: '#112F38', bgDeep: '#0A0507', glow: '#2DD4BF',
    ink: '#FBF3F5', sub: '#BDE2DF', esp: '#134E4A', gold: '#99F6E4',
    burnt: '#2DD4BF', tip: '#5EEAD4', pale: '#CCFBF1', sh: '#000000',
    disc: '#10282F', keyInk: '#113C3B', hexS: '#2DD4BF'
  },
  Olive: {
    bgA: '#0B0907', bgB: '#222B16', bgDeep: '#0A0507', glow: '#84CC16',
    ink: '#FBF3F5', sub: '#CED8B6', esp: '#365314', gold: '#D9F99D',
    burnt: '#84CC16', tip: '#A3E635', pale: '#ECFCCB', sh: '#000000',
    disc: '#1B2312', keyInk: '#283E0E', hexS: '#84CC16'
  },
  Volt: {
    bgA: '#0B0B09', bgB: '#232614', bgDeep: '#0A0507', glow: '#C8F04A',
    ink: '#FBF3F5', sub: '#D4DBB2', esp: '#2E3412', gold: '#E4F5A8',
    burnt: '#C8F04A', tip: '#C8F04A', pale: '#F0F9CC', sh: '#000000',
    disc: '#1E2112', keyInk: '#1E220C', hexS: '#C8F04A'
  },
  Sandstone: {
    bgA: '#0D0706', bgB: '#362011', bgDeep: '#0A0507', glow: '#F59E0B',
    ink: '#FBF3F5', sub: '#E5CAAE', esp: '#78350F', gold: '#FDE68A',
    burnt: '#F59E0B', tip: '#FBBF24', pale: '#FEF3C7', sh: '#000000',
    disc: '#29190D', keyInk: '#4A2208', hexS: '#F59E0B'
  },
  Burgundy: {
    bgA: '#0E0508', bgB: '#4C0519', bgDeep: '#0A0507', glow: '#9F1239',
    ink: '#FBF3F5', sub: '#D4B2BC', esp: '#6B0F2B', gold: '#FDA4AF',
    burnt: '#FB7185', tip: '#FDA4AF', pale: '#FDE8EE', sh: '#000000',
    disc: '#2A111A', keyInk: '#2B0712', hexS: '#881337'
  },
  Coral: {
    bgA: '#0D0507', bgB: '#421218', bgDeep: '#0A0507', glow: '#FB7185',
    ink: '#FBF3F5', sub: '#E4B8BE', esp: '#881337', gold: '#FECDD3',
    burnt: '#FB7185', tip: '#FDA4AF', pale: '#FFE4E6', sh: '#000000',
    disc: '#2E0F14', keyInk: '#4A1410', hexS: '#FB7185'
  },
  Rose: {
    bgA: '#0C0509', bgB: '#3B0E22', bgDeep: '#0A0507', glow: '#EC4899',
    ink: '#FBF3F5', sub: '#E2B8CA', esp: '#831843', gold: '#FBCFE8',
    burnt: '#F472B6', tip: '#F9A8D4', pale: '#FCE7F3', sh: '#000000',
    disc: '#2A0D1B', keyInk: '#4A1626', hexS: '#EC4899'
  },
  Ember: {
    bgA: '#0D0605', bgB: '#3D160C', bgDeep: '#0A0507', glow: '#F97316',
    ink: '#FBF3F5', sub: '#E5BEAE', esp: '#7C2D12', gold: '#FED7AA',
    burnt: '#FB923C', tip: '#FDBA74', pale: '#FFEDD5', sh: '#000000',
    disc: '#2A120A', keyInk: '#431607', hexS: '#F97316'
  },
  Lavender: {
    bgA: '#0A060E', bgB: '#261642', bgDeep: '#0A0507', glow: '#A78BFA',
    ink: '#FBF3F5', sub: '#D1C4E9', esp: '#4C1D95', gold: '#DDD6FE',
    burnt: '#A78BFA', tip: '#C4B5FD', pale: '#EDE9FE', sh: '#000000',
    disc: '#1F1435', keyInk: '#2A1E52', hexS: '#A78BFA'
  },
  Navy: {
    bgA: '#08070E', bgB: '#151F42', bgDeep: '#0A0507', glow: '#60A5FA',
    ink: '#FBF3F5', sub: '#C2CEE8', esp: '#1E3A8A', gold: '#FDE047',
    burnt: '#60A5FA', tip: '#93C5FD', pale: '#DBEAFE', sh: '#000000',
    disc: '#121A36', keyInk: '#172554', hexS: '#60A5FA'
  },
  Panda: {
    bgA: '#0A0608', bgB: '#262126', bgDeep: '#0A0507', glow: '#CBD5E1',
    ink: '#FBF3F5', sub: '#CBC6CD', esp: '#332C33', gold: '#F1F5F9',
    burnt: '#E2E8F0', tip: '#CBD5E1', pale: '#F8FAFC', sh: '#000000',
    disc: '#1F1B1F', keyInk: '#151515', hexS: '#CBD5E1'
  }
};

const PERFUMES = [
  {
    num: '01',
    name: 'Frost Iris',
    slug: 'frost-iris',
    theme: 'Glacier',
    concentration: '28% EDP',
    unit: '50 ml',
    price: 3850,
    isNew: false,
    image: '/images/perfume_hero_noir_1796572568246.jpg',
    filter: 'hue-rotate(190deg) saturate(0.75) brightness(1.08) contrast(1.04)',
    line1: 'Florentine orris butter chilled with frosted bergamot.',
    line2: 'Crisp iris sillage for luminous day-to-evening wear.',
    notes: { top: 'Frosted Bergamot · Aldehydes', heart: 'Florentine Orris Butter', base: 'White Cedar · Cashmere Musk' }
  },
  {
    num: '02',
    name: 'Azure Vetiver',
    slug: 'azure-vetiver',
    theme: 'Aqua',
    concentration: '28% EDP',
    unit: '50 ml',
    price: 3600,
    isNew: true,
    image: '/images/perfume_amber_elixir_1796572570674.jpg',
    filter: 'hue-rotate(155deg) saturate(1.15) brightness(1.05)',
    line1: 'Sea salt air layered over smoky Haitian vetiver root.',
    line2: 'Clean mineral driftwood crafted for humid city miles.',
    notes: { top: 'Sea Salt · Petitgrain', heart: 'Haitian Vetiver Root', base: 'Driftwood · Mineral Ambergris' }
  },
  {
    num: '03',
    name: 'Moss Cedar',
    slug: 'moss-cedar',
    theme: 'Olive',
    concentration: '30% Extrait',
    unit: '50 ml',
    price: 3950,
    isNew: false,
    image: '/images/perfume_oud_velvet_1796572569512.jpg',
    filter: 'hue-rotate(82deg) saturate(0.85) brightness(1.06)',
    line1: 'Crushed cypress and oakmoss over charred Atlas cedar.',
    line2: 'Grounded forest woods macerated in small batches.',
    notes: { top: 'Crushed Cypress · Cardamom', heart: 'Oakmoss · Atlas Cedar', base: 'Mysore Sandalwood · Patchouli' }
  },
  {
    num: '04',
    name: 'Citron Noir',
    slug: 'citron-noir',
    theme: 'Volt',
    concentration: '32% Extrait',
    unit: '50 ml',
    price: 4400,
    isNew: false,
    image: '/images/perfume_hero_noir_1796572568246.jpg',
    filter: 'hue-rotate(55deg) saturate(1.2) contrast(1.12)',
    line1: 'Electric yuzu zest cut through smoked birch and elemi.',
    line2: 'Sharp nocturnal contrast that holds well past midnight.',
    notes: { top: 'Electric Yuzu · Black Pepper', heart: 'Charred Elemi Resin', base: 'Smoked Birch · Dark Vetiver' }
  },
  {
    num: '05',
    name: 'Dune Amber',
    slug: 'dune-amber',
    theme: 'Sandstone',
    concentration: '30% Extrait',
    unit: '50 ml',
    price: 4100,
    isNew: false,
    image: '/images/perfume_amber_elixir_1796572570674.jpg',
    filter: 'sepia(0.25) saturate(1.1) brightness(1.04)',
    line1: 'Warm desert myrrh folded into nutmeg and benzoin.',
    line2: 'Sun-baked resinous sweetness without heavy sugar.',
    notes: { top: 'Spiced Nutmeg · Saffron', heart: 'Warm Desert Myrrh', base: 'Benzoin Resin · Toasted Tonka' }
  },
  {
    num: '06',
    name: 'Velvet Oud',
    slug: 'velvet-oud',
    theme: 'Burgundy',
    concentration: '32% Extrait',
    unit: '50 ml',
    price: 4850,
    isNew: false,
    image: '/images/perfume_oud_velvet_1796572569512.jpg',
    filter: 'contrast(1.04) saturate(1.08)',
    line1: 'Black saffron & aged Assam oud on smoked labdanum.',
    line2: 'Hand-poured 50 ml extrait with twelve-hour projection.',
    notes: { top: 'Black Saffron · Cardamom', heart: 'Aged Assam Oud', base: 'Smoked Labdanum · Guaiac Wood' }
  },
  {
    num: '07',
    name: 'Saffron Bloom',
    slug: 'saffron-bloom',
    theme: 'Coral',
    concentration: '28% EDP',
    unit: '50 ml',
    price: 3950,
    isNew: true,
    image: '/images/perfume_rose_crimson_1796572568988.jpg',
    filter: 'hue-rotate(-14deg) saturate(1.18) brightness(1.05)',
    line1: 'Red saffron threads steeped in jasmine and wild honey.',
    line2: 'Radiant golden warmth made for twilight gatherings.',
    notes: { top: 'Red Saffron · Blood Orange', heart: 'Jasmine Sambac', base: 'Wildflower Honey · Warm Amber' }
  },
  {
    num: '08',
    name: 'Damask Rose',
    slug: 'damask-rose',
    theme: 'Rose',
    concentration: '30% EDP',
    unit: '50 ml',
    price: 3900,
    isNew: true,
    image: '/images/perfume_rose_crimson_1796572568988.jpg',
    filter: 'saturate(1.12) brightness(1.03)',
    line1: 'Crushed pink pepper over dark Turkish damask rose.',
    line2: 'Velvet patchouli heart softened with cashmere musk.',
    notes: { top: 'Crushed Pink Pepper · Bergamot', heart: 'Turkish Damask Rose', base: 'Velvet Patchouli · Cashmere Musk' }
  },
  {
    num: '09',
    name: 'Ambre Elixir',
    slug: 'ambre-elixir',
    theme: 'Ember',
    concentration: '32% Extrait',
    unit: '50 ml',
    price: 4250,
    isNew: false,
    image: '/images/perfume_amber_elixir_1796572570674.jpg',
    filter: 'saturate(1.15) contrast(1.05)',
    line1: 'Spiced mandarin glowing above golden labdanum resin.',
    line2: 'Roasted tonka bean and suede for lingering amber trails.',
    notes: { top: 'Spiced Mandarin · Clove', heart: 'Golden Labdanum Resin', base: 'Roasted Tonka · White Suede' }
  },
  {
    num: '10',
    name: 'Iris Minuit',
    slug: 'iris-minuit',
    theme: 'Lavender',
    concentration: '28% EDP',
    unit: '50 ml',
    price: 3450,
    isNew: false,
    image: '/images/perfume_discovery_set_1796572570125.jpg',
    filter: 'hue-rotate(-48deg) saturate(1.08) brightness(1.05)',
    line1: 'Wild lavender and ripe cherry draped in velvet peony.',
    line2: 'Soft bourbon vanilla finish balanced on dark iris.',
    notes: { top: 'Wild Lavender · Morello Cherry', heart: 'Velvet Peony · Iris', base: 'Bourbon Vanilla · Soft Musk' }
  },
  {
    num: '11',
    name: 'Nocturne Attar',
    slug: 'nocturne-attar',
    theme: 'Navy',
    concentration: '35% Pure Oil',
    unit: '100 ml',
    price: 5600,
    isNew: false,
    image: '/images/perfume_hero_noir_1796572568246.jpg',
    filter: 'hue-rotate(215deg) saturate(1.15) brightness(0.98) contrast(1.08)',
    line1: 'Roasted black plum & frankincense tears over agarwood.',
    line2: 'Our deepest concentration for unhurried evening wear.',
    notes: { top: 'Roasted Black Plum · Clove', heart: 'Frankincense Tears', base: 'Black Vanilla · Agarwood' }
  },
  {
    num: '12',
    name: 'Atelier Coffret',
    slug: 'atelier-coffret',
    theme: 'Panda',
    concentration: 'Discovery',
    unit: '5 × 2 ml set',
    price: 1650,
    isNew: true,
    image: '/images/perfume_discovery_set_1796572570125.jpg',
    filter: 'grayscale(0.92) contrast(1.12)',
    line1: 'Five 2 ml glass atomizers inside a velvet presentation box.',
    line2: 'Test our flagship extraits on skin before unsealing a flacon.',
    notes: { top: 'Velvet Oud · Damask Rose', heart: 'Ambre Elixir · Frost Iris', base: 'Nocturne Attar · ৳500 Voucher' }
  }
];

const START_INDEX = 5; // #06 Velvet Oud (Burgundy)

function HexBadge({ className = '', children }) {
  return (
    <div className={`ph-hex ${className}`}>
      <div
        aria-hidden="true"
        className="ph-hexSvg"
        style={{
          filter: 'drop-shadow(0 calc(2.5 * var(--u)) 0 color-mix(in srgb, var(--ph-tip) 55%, transparent))'
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'var(--ph-hexS)',
            clipPath: 'polygon(50% 4%, 93% 27%, 93% 73%, 50% 96%, 7% 73%, 7% 27%)'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 'calc(4 * var(--u))',
            background: '#ffffff',
            clipPath: 'polygon(50% 4%, 93% 27%, 93% 73%, 50% 96%, 7% 73%, 7% 27%)'
          }}
        />
      </div>
      <div className="ph-hexInner">{children}</div>
    </div>
  );
}

export default function PerfumeHeroBanner({ products = [] }) {
  const { add, count, subtotal } = useCart();
  const { user } = useAuth();

  const [idx, setIdx] = useState(START_INDEX);
  const [preIntro, setPreIntro] = useState(true);
  const [noThemeTr, setNoThemeTr] = useState(true);
  const [giantState, setGiantState] = useState(() => ({
    batch: 0,
    words: PERFUMES[START_INDEX].name.toUpperCase().split(' ')
  }));
  const [displayNum, setDisplayNum] = useState(PERFUMES[START_INDEX].num);
  const [displayName, setDisplayName] = useState(PERFUMES[START_INDEX].name);
  const [displaySub, setDisplaySub] = useState(`${PERFUMES[START_INDEX].concentration} · ${PERFUMES[START_INDEX].theme}`);
  const [notesModalOpen, setNotesModalOpen] = useState(false);
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
    } catch {
      return [];
    }
  });
  const [animSubtotal, setAnimSubtotal] = useState(subtotal);
  const [flyer, setFlyer] = useState(null);

  const stageRef = useRef(null);
  const colorWashRef = useRef(null);
  const giantRef = useRef(null);
  const shadowInnerRef = useRef(null);
  const bottleWrapRef = useRef(null);
  const bottleFloatRef = useRef(null);
  const bottleLayerRefs = useRef([]);
  const railRef = useRef(null);
  const trackRef = useRef(null);
  const thumbRefs = useRef([]);
  const pillRef = useRef(null);
  const bKeyRef = useRef(null);
  const badgeRef = useRef(null);
  const numRef = useRef(null);
  const nameRef = useRef(null);
  const subRef = useRef(null);

  const idxRef = useRef(START_INDEX);
  const busyRef = useRef(false);
  const queuedRef = useRef(null);
  const tokenRef = useRef(0);
  const introDoneRef = useRef(false);
  const autoplayStoppedRef = useRef(false);
  const autoplayTimerRef = useRef(null);
  const reducedMotionRef = useRef(false);
  const bobStartRef = useRef(0);
  const prevSubtotalRef = useRef(subtotal);

  // Pointer parallax state
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });

  const currentPerfume = PERFUMES[idx];

  const matchedProduct = useMemo(() => {
    const p = PERFUMES[idx];
    return (
      products.find((prod) => prod.slug === p.slug || prod.name.toLowerCase() === p.name.toLowerCase()) || {
        _id: p.slug,
        name: p.name,
        slug: p.slug,
        price: p.price,
        comparePrice: Math.round(p.price * 1.12),
        stock: 20,
        unit: p.unit,
        images: [p.image]
      }
    );
  }, [idx, products]);

  // Apply theme CSS variables and cross-browser stage backdrop color
  const applyTheme = useCallback((themeName, instant = false) => {
    const stage = stageRef.current;
    const t = THEMES[themeName] || THEMES.Burgundy;
    if (!stage) return;
    if (instant) setNoThemeTr(true);
    Object.entries(t).forEach(([key, value]) => {
      stage.style.setProperty(`--ph-${key}`, value);
    });
    stage.style.backgroundColor = hexRgba(t.bgA, 0.72);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t.bgA);
    if (instant) {
      requestAnimationFrame(() => setNoThemeTr(false));
    }
  }, []);

  // Measure giant split text width relative to "VELVET OUD" (per mobile/desktop layout)
  const updateGiantScale = useCallback((modelName) => {
    const stage = stageRef.current;
    if (!stage) return;
    const isMob = window.innerWidth <= 820;
    const cacheKey = `${modelName}:${isMob ? 'm' : 'd'}`;
    if (GIANT_SCALE_CACHE.has(cacheKey)) {
      stage.style.setProperty('--gk', GIANT_SCALE_CACHE.get(cacheKey));
      return;
    }
    const probe = document.createElement('div');
    probe.style.cssText =
      'position:absolute;visibility:hidden;pointer-events:none;white-space:nowrap;font-family:SG,"Plus Jakarta Sans",sans-serif;font-weight:900;letter-spacing:-0.05em;font-size:100px;display:flex;align-items:center;';
    const buildProbe = (str) => {
      probe.innerHTML = '';
      const words = str.toUpperCase().split(' ');
      words.forEach((w, wi) => {
        const s = document.createElement('span');
        s.textContent = w;
        probe.appendChild(s);
        if (wi < words.length - 1) {
          const sp = document.createElement('span');
          sp.style.width = isMob ? '0.36em' : '1.1em';
          sp.style.display = 'inline-block';
          probe.appendChild(sp);
        }
      });
      return probe.getBoundingClientRect().width / 100;
    };
    stage.appendChild(probe);
    const refEm = buildProbe(PERFUMES[START_INDEX].name);
    const curEm = buildProbe(modelName);
    stage.removeChild(probe);
    const gk = curEm > 0 ? Math.min(1, refEm / curEm) : 1;
    const gkStr = gk.toFixed(4);
    if (!document.fonts || document.fonts.status === 'loaded') {
      GIANT_SCALE_CACHE.set(cacheKey, gkStr);
    }
    stage.style.setProperty('--gk', gkStr);
  }, []);

  // Sync rail scroll & Select pill position
  const syncSelectorPosition = useCallback((targetIdx, animatePill = true) => {
    const rail = railRef.current;
    const track = trackRef.current;
    const thumb = thumbRefs.current[targetIdx];
    const pill = pillRef.current;
    if (!rail || !track || !thumb || !pill) return;

    const thumbCenter = thumb.offsetLeft + thumb.offsetWidth / 2;
    const railWidth = rail.clientWidth;
    const maxScroll = Math.max(0, track.scrollWidth - railWidth);
    const offset = Math.max(0, Math.min(thumbCenter - railWidth / 2, maxScroll));
    track.style.transform = `translateX(${-offset}px)`;

    const pillTargetX = thumbCenter - pill.offsetWidth / 2;
    if (animatePill && !reducedMotionRef.current && introDoneRef.current) {
      const currentTransform = getComputedStyle(pill).transform;
      const anim = pill.animate(
        [
          { transform: currentTransform === 'none' ? `translateX(${pillTargetX}px)` : currentTransform },
          { transform: `translateX(${pillTargetX}px)` }
        ],
        { duration: 500, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'forwards' }
      );
      anim.onfinish = () => {
        pill.style.transform = `translateX(${pillTargetX}px)`;
        anim.cancel();
      };
    } else {
      pill.style.transform = `translateX(${pillTargetX}px)`;
    }
  }, []);

  // Stop autoplay permanently on any user interaction
  const stopAutoplay = useCallback(() => {
    autoplayStoppedRef.current = true;
    if (autoplayTimerRef.current) {
      clearInterval(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
  }, []);

  // Slide-swap helper for right-panel text masks (never gets stuck hidden on rapid mobile switches)
  const slideMaskText = useCallback((el, setter, nextVal) => {
    if (!el || reducedMotionRef.current || typeof el.animate !== 'function') {
      setter(nextVal);
      return;
    }
    el.getAnimations().forEach((a) => a.cancel());
    let swapped = false;
    const commitIn = () => {
      if (swapped) return;
      swapped = true;
      setter(nextVal);
      el.getAnimations().forEach((a) => a.cancel());
      requestAnimationFrame(() => {
        const inAnim = el.animate(
          [
            { transform: 'translateY(100%)', opacity: 0 },
            { transform: 'translateY(0%)', opacity: 1 }
          ],
          { duration: 260, easing: 'cubic-bezier(.22, 1, .36, 1)' }
        );
        inAnim.onfinish = () => inAnim.cancel();
      });
    };
    const outAnim = el.animate(
      [
        { transform: 'translateY(0%)', opacity: 1 },
        { transform: 'translateY(-100%)', opacity: 0 }
      ],
      { duration: 150, easing: 'ease-in', fill: 'forwards' }
    );
    const guard = setTimeout(commitIn, 190);
    outAnim.onfinish = () => {
      clearTimeout(guard);
      commitIn();
    };
  }, []);

  // Switch perfume colourway
  const go = useCallback(
    (nextIdx, fromAutoplay = false) => {
      if (!fromAutoplay) stopAutoplay();
      const clamped = Math.max(0, Math.min(PERFUMES.length - 1, nextIdx));
      if (clamped === idxRef.current) return;

      if (busyRef.current) {
        queuedRef.current = clamped;
        return;
      }

      const prevIdx = idxRef.current;
      const dir = clamped > prevIdx ? 1 : -1;
      const nextPerfume = PERFUMES[clamped];

      if (reducedMotionRef.current) {
        idxRef.current = clamped;
        setIdx(clamped);
        applyTheme(nextPerfume.theme, true);
        updateGiantScale(nextPerfume.name);
        setGiantState((prev) => ({
          batch: prev.batch + 1,
          words: nextPerfume.name.toUpperCase().split(' ')
        }));
        setDisplayNum(nextPerfume.num);
        setDisplayName(nextPerfume.name);
        setDisplaySub(`${nextPerfume.concentration} · ${nextPerfume.theme}`);
        syncSelectorPosition(clamped, false);
        return;
      }

      busyRef.current = true;
      const myToken = ++tokenRef.current;

      // Update state & theme
      idxRef.current = clamped;
      setIdx(clamped);
      applyTheme(nextPerfume.theme, false);
      syncSelectorPosition(clamped, true);

      // Simple radial product-color bloom animation behind centerpiece
      if (colorWashRef.current) {
        const washAnim = colorWashRef.current.animate(
          [
            { opacity: 0.25, transform: 'scale(0.84)' },
            { opacity: 1, transform: 'scale(1.06)', offset: 0.45 },
            { opacity: 0.88, transform: 'scale(1)' }
          ],
          { duration: 640, easing: 'cubic-bezier(.22, 1, .36, 1)' }
        );
        washAnim.onfinish = () => washAnim.cancel();
      }

      // Bottle layers: crisp out (220ms), in (440ms delayed 140ms)
      const prevLayer = bottleLayerRefs.current[prevIdx];
      const nextLayer = bottleLayerRefs.current[clamped];
      let prevAnim = null;

      if (prevLayer) {
        prevLayer.classList.add('is-transitioning');
        prevAnim = prevLayer.animate(
          [
            { transform: 'translateX(0%) rotate(0deg)', opacity: 1 },
            { transform: `translateX(${-dir * 32}%) rotate(${-dir * 6}deg)`, opacity: 0 }
          ],
          { duration: 220, easing: 'cubic-bezier(.45, 0, .55, 1)', fill: 'forwards' }
        );
        prevAnim.onfinish = () => {
          prevLayer.classList.remove('is-transitioning');
          prevAnim.cancel();
        };
      }

      if (nextLayer) {
        nextLayer.classList.add('is-transitioning');
        const inAnim = nextLayer.animate(
          [
            { transform: `translateX(${dir * 32}%) rotate(${dir * 6}deg)`, opacity: 0 },
            { transform: 'translateX(0%) rotate(0deg)', opacity: 1 }
          ],
          { duration: 440, delay: 140, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' }
        );
        inAnim.onfinish = () => {
          nextLayer.classList.remove('is-transitioning');
          inAnim.cancel();
          busyRef.current = false;
          if (queuedRef.current !== null && queuedRef.current !== idxRef.current) {
            const q = queuedRef.current;
            queuedRef.current = null;
            go(q, true);
          } else {
            queuedRef.current = null;
          }
        };
      } else {
        setTimeout(() => {
          busyRef.current = false;
        }, 580);
      }

      // Shadow dip
      if (shadowInnerRef.current) {
        shadowInnerRef.current.animate(
          [{ opacity: 1 }, { opacity: 0.4, offset: 0.35 }, { opacity: 1 }],
          { duration: 600, easing: 'ease-in-out' }
        );
      }

      // Right-panel text slides
      slideMaskText(numRef.current, setDisplayNum, nextPerfume.num);
      slideMaskText(nameRef.current, setDisplayName, nextPerfume.name);
      slideMaskText(subRef.current, setDisplaySub, `${nextPerfume.concentration} · ${nextPerfume.theme}`);

      // Giant split letters: keep old nodes intact while exiting, then mount new batch and animate before paint
      const giant = giantRef.current;
      if (giant) {
        const oldChars = Array.from(giant.querySelectorAll('.ph-ch'));
        const outAnims = oldChars.map((ch, k) => {
          ch.getAnimations().forEach((a) => a.cancel());
          return ch.animate(
            [
              { transform: 'translateY(0%)', opacity: 1 },
              { transform: 'translateY(105%)', opacity: 0 }
            ],
            { duration: 190, delay: Math.min(70, k * 9), easing: 'cubic-bezier(.5, 0, .75, 0)', fill: 'forwards' }
          );
        });

        Promise.race([
          Promise.allSettled(outAnims.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 280))
        ]).then(() => {
          if (tokenRef.current !== myToken) return;
          updateGiantScale(nextPerfume.name);
          setGiantState({
            batch: myToken,
            words: nextPerfume.name.toUpperCase().split(' ')
          });
        });
      }
    },
    [applyTheme, slideMaskText, stopAutoplay, syncSelectorPosition, updateGiantScale]
  );

  // Animate newly mounted giant background letters before browser paints (zero flicker/snap)
  useLayoutEffect(() => {
    if (giantState.batch === 0 || reducedMotionRef.current || !giantRef.current) return;
    const chars = Array.from(giantRef.current.querySelectorAll('.ph-ch'));
    const anims = chars.map((ch, k) => {
      const a = ch.animate(
        [
          { transform: 'translateY(105%)', opacity: 0 },
          { transform: 'translateY(0%)', opacity: 1 }
        ],
        { duration: 460, delay: Math.min(160, k * 20), easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'both' }
      );
      a.onfinish = () => a.cancel();
      return a;
    });
    return () => anims.forEach((a) => a.cancel());
  }, [giantState.batch]);

  // Sync shipping bar count-up animation whenever CartContext.subtotal changes
  useEffect(() => {
    const start = prevSubtotalRef.current;
    const end = subtotal;
    prevSubtotalRef.current = end;
    if (start === end || reducedMotionRef.current) {
      setAnimSubtotal(end);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / 900);
      const eased = 1 - Math.pow(1 - p, 3);
      setAnimSubtotal(Math.round(start + (end - start) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [subtotal]);

  // Initial mount: apply theme, measure giant word, run crisp intro, visibility-aware rAF parallax/float
  useEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    applyTheme(PERFUMES[START_INDEX].theme, true);
    updateGiantScale(PERFUMES[START_INDEX].name);
    syncSelectorPosition(START_INDEX, false);

    let cancelled = false;
    let rafId = 0;
    let isVisible = true;
    let cachedU = 1;
    let isMobileMode = false;
    let pxNodes = [];
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    const refreshMetrics = () => {
      const stage = stageRef.current;
      if (!stage) return;
      cachedU = parseFloat(getComputedStyle(stage).getPropertyValue('--u')) || 1;
      isMobileMode = window.innerWidth <= 820 || window.innerWidth <= window.innerHeight;
      pxNodes = Array.from(stage.querySelectorAll('.ph-px')).map((el) => ({
        el,
        d: Number(el.getAttribute('data-d') || 0)
      }));
    };
    refreshMetrics();

    const tick = (now) => {
      rafId = 0;
      if (cancelled || !isVisible || document.hidden) return;

      const uVal = cachedU;
      const usePointer = !isMobileMode && finePointer;

      if (usePointer) {
        const pt = pointerTargetRef.current;
        const pc = pointerCurrentRef.current;
        pc.x += (pt.x - pc.x) * 0.09;
        pc.y += (pt.y - pc.y) * 0.09;

        for (let i = 0; i < pxNodes.length; i++) {
          const { el, d } = pxNodes[i];
          el.style.translate = `${(-pc.x * d * uVal).toFixed(2)}px ${(-pc.y * d * 0.6 * uVal).toFixed(2)}px`;
        }
      }

      const bob = introDoneRef.current
        ? Math.sin(((now - bobStartRef.current) / 4000) * Math.PI * 2)
        : 0;

      if (bottleFloatRef.current) {
        const pc = pointerCurrentRef.current;
        const rx = usePointer ? -pc.y * 5 : 0;
        const ry = usePointer ? pc.x * 9 : 0;
        const tx = usePointer ? pc.x * 8 * uVal : 0;
        const ty = bob * -7 * uVal;
        bottleFloatRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
      }

      if (shadowInnerRef.current && introDoneRef.current) {
        shadowInnerRef.current.style.transform = `scale(${(1 + bob * 0.05).toFixed(3)}, 1)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (cancelled || reducedMotionRef.current || !introDoneRef.current || !isVisible || document.hidden) return;
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const startLoops = () => {
      if (reducedMotionRef.current || cancelled) return;
      bobStartRef.current = performance.now();

      autoplayTimerRef.current = setInterval(() => {
        if (autoplayStoppedRef.current || !isVisible || document.hidden) return;
        const next = (idxRef.current + 1) % PERFUMES.length;
        go(next, true);
      }, 4200);

      ensureLoop();
    };

    const runIntro = () => {
      if (cancelled) return;
      const stage = stageRef.current;
      if (!stage) return;

      if (reducedMotionRef.current) {
        setPreIntro(false);
        introDoneRef.current = true;
        return;
      }

      setPreIntro(false);

      stage.querySelectorAll('.ph-ch').forEach((ch, k) => {
        const a = ch.animate(
          [{ transform: 'translateY(105%)' }, { transform: 'translateY(0%)' }],
          { duration: 580, delay: 40 + Math.min(180, k * 22), easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' }
        );
        a.onfinish = () => a.cancel();
      });

      if (bottleFloatRef.current) {
        const a = bottleFloatRef.current.animate(
          [
            { transform: 'translate3d(0, -4%, 0) scale(.96)' },
            { transform: 'translate3d(0, 0, 0) scale(1)' }
          ],
          { duration: 540, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' }
        );
        a.onfinish = () => a.cancel();
      }

      if (shadowInnerRef.current) {
        const a = shadowInnerRef.current.animate(
          [
            { opacity: 0, transform: 'scale(.6, .7)' },
            { opacity: 1, transform: 'scale(1, 1)' }
          ],
          { duration: 600, delay: 140, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' }
        );
        a.onfinish = () => a.cancel();
      }

      const fadeUp = (sel, delay, dist = 12, stagger = 0) => {
        stage.querySelectorAll(sel).forEach((el, k) => {
          const a = el.animate(
            [
              { opacity: 0, transform: `translateY(calc(${dist} * var(--u)))` },
              { opacity: 1, transform: 'translateY(0)' }
            ],
            { duration: 460, delay: delay + k * stagger, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' }
          );
          a.onfinish = () => a.cancel();
        });
      };

      fadeUp('.ph-acct', 160, 12);
      fadeUp('.ph-prodHeading', 180, 12);
      fadeUp('.ph-row', 210, 10, 45);
      fadeUp('.ph-desc', 280, 12);
      fadeUp('.ph-shipInner', 320, 12);
      fadeUp('.ph-actInner', 340, 8, 35);

      stage.querySelectorAll('.ph-arrow, .ph-thumb').forEach((el, k) => {
        const isSel = el.classList.contains('is-selected');
        const lift = window.innerWidth <= 820 ? -14 : -31;
        const endTf = isSel ? `translateY(calc(${lift} * var(--u))) scale(1)` : 'scale(1)';
        const startTf = isSel ? `translateY(calc(${lift} * var(--u))) scale(.65)` : 'scale(.65)';
        const a = el.animate(
          [
            { opacity: 0, transform: startTf },
            { opacity: 1, transform: endTf }
          ],
          { duration: 420, delay: 200 + Math.min(220, k * 20), easing: 'cubic-bezier(.34, 1.56, .64, 1)', fill: 'backwards' }
        );
        a.onfinish = () => a.cancel();
      });

      if (pillRef.current) {
        const a = pillRef.current.animate(
          [
            { opacity: 0, clipPath: 'inset(60% 0 0 0 round 999px)' },
            { opacity: 1, clipPath: 'inset(0 round 999px)' }
          ],
          { duration: 420, delay: 280, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' }
        );
        a.onfinish = () => a.cancel();
      }

      setTimeout(() => {
        if (cancelled) return;
        introDoneRef.current = true;
        startLoops();
      }, 720);
    };

    // Start reveal immediately after first frame paint (race with image decode max 90ms)
    const firstImgReady = new Promise((resolve) => {
      const img = new Image();
      img.onload = resolve;
      img.onerror = resolve;
      img.src = PERFUMES[START_INDEX].image;
    });
    const maxWait = new Promise((resolve) => setTimeout(resolve, 90));
    Promise.race([firstImgReady, maxWait]).then(() => {
      if (!cancelled) requestAnimationFrame(runIntro);
    });

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) ensureLoop();
        else stopLoop();
      },
      { threshold: 0.02 }
    );
    if (stageRef.current) io.observe(stageRef.current);

    const onVisChange = () => {
      if (document.hidden) stopLoop();
      else ensureLoop();
    };
    document.addEventListener('visibilitychange', onVisChange);

    const onResize = () => {
      refreshMetrics();
      updateGiantScale(PERFUMES[idxRef.current].name);
      syncSelectorPosition(idxRef.current, false);
    };
    window.addEventListener('resize', onResize, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) updateGiantScale(PERFUMES[idxRef.current].name);
      });
    }

    return () => {
      cancelled = true;
      stopLoop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, [applyTheme, go, syncSelectorPosition, updateGiantScale]);

  // Add to bag with quadratic Bézier flyer -> B key -> real CartContext
  const handleAddToBag = useCallback(() => {
    stopAutoplay();
    const activePerfume = PERFUMES[idxRef.current];
    const bottleRect = bottleWrapRef.current?.getBoundingClientRect();
    const keyRect = bKeyRef.current?.getBoundingClientRect();

    if (bottleRect && keyRect && !reducedMotionRef.current) {
      const startX = bottleRect.left;
      const startY = bottleRect.top;
      const endX = keyRect.left + keyRect.width / 2 - bottleRect.width / 2;
      const endY = keyRect.top + keyRect.height / 2 - bottleRect.height / 2;
      const ctrlX = (startX + endX) / 2 + (endX - startX) * 0.1;
      const ctrlY = Math.min(startY, endY) - 160;

      const keyframes = [];
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const inv = 1 - t;
        const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
        const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
        const sc = 1 - 0.9 * t;
        const rot = -18 * t;
        keyframes.push({
          transform: `translate3d(${x - startX}px, ${y - startY}px, 0) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`,
          opacity: t > 0.92 ? (1 - t) / 0.08 : 1
        });
      }

      setFlyer({
        id: Date.now(),
        left: startX,
        top: startY,
        width: bottleRect.width,
        height: bottleRect.height,
        image: activePerfume.image,
        filter: activePerfume.filter,
        keyframes
      });
    } else {
      add(matchedProduct, 1);
    }
  }, [add, matchedProduct, stopAutoplay]);

  // Animate flyer DOM element when mounted, and update cart + key squish on finish
  const flyerElRef = useRef(null);
  useEffect(() => {
    if (!flyer || !flyerElRef.current) return;
    const anim = flyerElRef.current.animate(flyer.keyframes, {
      duration: 950,
      easing: 'cubic-bezier(.45, 0, .35, 1)',
      fill: 'forwards'
    });
    anim.onfinish = () => {
      setFlyer(null);
      add(matchedProduct, 1);

      if (badgeRef.current && !reducedMotionRef.current) {
        badgeRef.current.animate(
          [{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: 0.55 }, { transform: 'scale(1)' }],
          { duration: 480, easing: 'cubic-bezier(.34, 1.56, .64, 1)' }
        );
      }
      if (bKeyRef.current && !reducedMotionRef.current) {
        bKeyRef.current.animate(
          [
            { transform: 'scale(1, 1)' },
            { transform: 'scale(1.28, 0.8)', offset: 0.35 },
            { transform: 'scale(0.9, 1.1)', offset: 0.68 },
            { transform: 'scale(1, 1)' }
          ],
          { duration: 520, easing: 'ease-out' }
        );
      }
    };
  }, [flyer, add, matchedProduct]);

  const toggleWishlist = useCallback(() => {
    stopAutoplay();
    const p = PERFUMES[idxRef.current];
    setWishlist((prev) => {
      const exists = prev.includes(p.slug);
      const next = exists ? prev.filter((s) => s !== p.slug) : [...prev, p.slug];
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      toast.success(exists ? `Removed ${p.name} from wishlist` : `Saved ${p.name} to wishlist`);
      return next;
    });
  }, [stopAutoplay]);

  // Horizontal trackpad wheel stepping (vertical wheel scrolls page normally), keyboard arrows & hotkeys, touch swipe
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    // Horizontal wheel gesture state (so vertical wheel lets users scroll down the store)
    let armed = true;
    let lastEventTs = 0;
    let lastDir = 0;
    let prevMag = 0;
    let history = [];
    let lastStepTs = 0;
    let pendingDir = 0;
    let stepTimer = null;

    const requestStep = (dir) => {
      const now = performance.now();
      const elapsed = now - lastStepTs;
      if (elapsed >= 420) {
        lastStepTs = now;
        go(idxRef.current + dir);
      } else {
        pendingDir = dir;
        if (!stepTimer) {
          stepTimer = setTimeout(() => {
            stepTimer = null;
            if (pendingDir !== 0) {
              const d = pendingDir;
              pendingDir = 0;
              lastStepTs = performance.now();
              go(idxRef.current + d);
            }
          }, 420 - elapsed);
        }
      }
    };

    const onWheel = (e) => {
      const isMobile = window.innerWidth <= 820 || window.innerWidth <= window.innerHeight;
      if (isMobile) return;

      const mult = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1;
      const rawDx = e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const dx = rawDx * mult;
      const dy = e.deltaY * mult;
      if (!e.shiftKey && (Math.abs(dx) <= Math.abs(dy) || Math.abs(dx) < 2)) return;
      if (Math.abs(dx) < 2) return;

      e.preventDefault();
      stopAutoplay();

      const now = performance.now();
      const mag = Math.abs(dx);
      const dir = Math.sign(dx);

      if (now - lastEventTs > 180 || (lastDir !== 0 && dir !== lastDir)) {
        history = [];
        armed = true;
      }
      if (mag < prevMag * 0.97) {
        armed = true;
      }

      const avg = history.length ? history.reduce((a, b) => a + b, 0) / history.length : 0;
      const isFirst = history.length === 0;
      const impulse = armed && (isFirst || mag > avg * 1.35 + 2);
      const sustained = history.length >= 2 && mag >= avg * 0.98 && mag >= 8 && now - lastStepTs >= 1200;

      if (impulse) {
        armed = false;
        requestStep(dir);
      } else if (sustained) {
        requestStep(dir);
      }

      history = [...history.slice(-3), mag];
      prevMag = mag;
      lastEventTs = now;
      lastDir = dir;
    };

    // Touch swipe
    let touchStartX = 0;
    let touchStartY = 0;
    const onTouchStart = (e) => {
      if (!e.touches[0]) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };
    const onTouchEnd = (e) => {
      if (!e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        stopAutoplay();
        go(idxRef.current + (dx < 0 ? 1 : -1));
      }
    };

    // Pointer hover parallax
    const onPointerMove = (e) => {
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTargetRef.current = { x: Math.max(-1, Math.min(1, nx)), y: Math.max(-1, Math.min(1, ny)) };
    };
    const onPointerLeave = () => {
      pointerTargetRef.current = { x: 0, y: 0 };
    };

    // Keyboard shortcuts (ignore if typing in input/textarea)
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') go(idxRef.current + 1);
      else if (e.key === 'ArrowLeft') go(idxRef.current - 1);
      else if (e.key === 'b' || e.key === 'B') handleAddToBag();
      else if (e.key === 'y' || e.key === 'Y') toggleWishlist();
      else if (e.key === 'x' || e.key === 'X') {
        stopAutoplay();
        setNotesModalOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setNotesModalOpen(false);
      }
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('touchstart', onTouchStart, { passive: true });
    stage.addEventListener('touchend', onTouchEnd, { passive: true });
    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      if (stepTimer) clearTimeout(stepTimer);
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('touchstart', onTouchStart);
      stage.removeEventListener('touchend', onTouchEnd);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [go, handleAddToBag, stopAutoplay, toggleWishlist]);

  const fillPct = Math.min(100, Math.max(8, (animSubtotal / FREE_SHIPPING_GOAL) * 100));
  const freeShippingUnlocked = animSubtotal >= FREE_SHIPPING_GOAL;
  const isWishlisted = wishlist.includes(currentPerfume.slug);
  const memberPoints = user ? 2230 + count * 120 : 2230;
  const activeTheme = THEMES[currentPerfume.theme] || THEMES.Burgundy;

  return (
    <section
      ref={stageRef}
      aria-label="Signature perfume collection selector"
      className={`ph-stage ${preIntro ? 'ph-pre' : ''} ${noThemeTr ? 'ph-notr' : ''}`}
    >
      {/* Cross-browser color theme backdrop layer */}
      <div
        aria-hidden="true"
        className="ph-stageBg"
        style={{
          background: `radial-gradient(75% 42% at 50% 48%, ${hexRgba(activeTheme.glow, 0.42)} 0%, transparent 72%), linear-gradient(180deg, ${hexRgba(activeTheme.bgA, 0.68)} 0%, ${hexRgba(activeTheme.bgB, 0.72)} 54%, ${hexRgba(activeTheme.bgDeep, 0.82)} 100%)`
        }}
      />
      {/* 1. Account block */}
      <div className="ph-acct ph-tl ph-px" data-d="8">
        <HexBadge className="ph-acctHex">
          <div className="ph-avatarBox">
            <img
              src={currentPerfume.image}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              style={{ filter: currentPerfume.filter }}
            />
          </div>
        </HexBadge>
        <div className="ph-acctMeta">
          <span className="ph-acctLabel">Scent points</span>
          <span className="ph-acctPoints">{memberPoints.toLocaleString()}</span>
        </div>
        <span className="ph-goldPill">GOLD</span>
      </div>

      {/* 2. Right Product panel */}
      <div className="ph-prod ph-tr ph-px" data-d="8">
        <span className="ph-prodHeading">PERFUMES</span>

        <div className="ph-prodList">
          <div className="ph-row ph-rowHead">
            <HexBadge className="ph-hexHead">
              <span className="ph-slideMask">
                <span ref={numRef} className="ph-slideInner ph-modelNum">
                  {displayNum}
                </span>
              </span>
            </HexBadge>
            <div className="ph-headText">
              <span className="ph-slideMask">
                <span ref={nameRef} className="ph-slideInner ph-modelName">
                  {displayName}
                </span>
              </span>
              <span className="ph-slideMask">
                <span ref={subRef} className="ph-slideInner ph-modelSub">
                  {displaySub}
                </span>
              </span>
            </div>
          </div>

          <div className="ph-row ph-rowFeature">
            <HexBadge className="ph-hexFeat">
              <Cloud className="ph-featIcon" strokeWidth={2.2} />
            </HexBadge>
            <div>
              <p className="ph-featTitle">12-hour sillage</p>
              <p className="ph-featSub">EXTRAIT</p>
            </div>
          </div>

          <div className="ph-row ph-rowFeature">
            <HexBadge className="ph-hexFeat">
              <Grip className="ph-featIcon" strokeWidth={2.2} />
            </HexBadge>
            <div>
              <p className="ph-featTitle">Small-batch</p>
              <p className="ph-featSub">MACERATED</p>
            </div>
          </div>

          <div className="ph-row ph-rowFeature">
            <HexBadge className="ph-hexFeat">
              <Leaf className="ph-featIcon" strokeWidth={2.2} />
            </HexBadge>
            <div>
              <p className="ph-featTitle">Botanical oils</p>
              <p className="ph-featSub">PURE</p>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={colorWashRef}
        className="ph-colorWash"
        aria-hidden="true"
        style={{
          background: `radial-gradient(58% 48% at 50% 48%, ${hexRgba(activeTheme.glow, 0.44)} 0%, ${hexRgba(activeTheme.bgB, 0.24)} 52%, transparent 78%)`
        }}
      />

      {/* 3, 4, 5. Center hero slot (Giant Name + Shadow + Perfume Bottle) */}
      <div className="ph-heroSlot">
        <div ref={giantRef} className="ph-giant ph-c ph-px" data-d="14" aria-hidden="true">
          {giantState.words.map((word, wi) => (
            <span key={`${giantState.batch}-${word}-${wi}`} className="contents">
              <span className="ph-w">
                {Array.from(word).map((ch, ci) => (
                  <span key={`${giantState.batch}-${ch}-${ci}`} className="ph-ch">
                    {ch}
                  </span>
                ))}
              </span>
              {wi < giantState.words.length - 1 && <span className="ph-giantSpacer" />}
            </span>
          ))}
        </div>

        <div className="ph-shadow ph-c" aria-hidden="true">
          <div ref={shadowInnerRef} className="ph-shadowInner" />
        </div>

        <div ref={bottleWrapRef} className="ph-bottleWrap ph-c">
          <div ref={bottleFloatRef} className="ph-bottleFloat">
            {PERFUMES.map((p, i) => {
              const shouldRenderImg = Math.abs(i - idx) <= 1 || i === START_INDEX;
              return (
                <div
                  key={p.num}
                  ref={(el) => (bottleLayerRefs.current[i] = el)}
                  className={`ph-bottleLayer ${i === idx ? 'is-active' : ''}`}
                >
                  <div className="ph-flaconFrame">
                    {shouldRenderImg && (
                      <img
                        src={p.image}
                        alt={p.name}
                        loading={i === START_INDEX || i === idx ? 'eager' : 'lazy'}
                        decoding={i === START_INDEX ? 'sync' : 'async'}
                        fetchpriority={i === START_INDEX ? 'high' : 'low'}
                        referrerPolicy="no-referrer"
                        className="ph-flaconImg"
                        style={{ filter: p.filter }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 6. 12-Colourway Selector rail */}
      <div className="ph-sel ph-c ph-px" data-d="5">
        <button
          type="button"
          onClick={() => go(idx - 1)}
          disabled={idx === 0}
          aria-label="Previous fragrance"
          className="ph-arrow"
        >
          <ChevronLeft size={18} strokeWidth={3.2} />
        </button>

        <div ref={railRef} className="ph-rail">
          <div ref={trackRef} className="ph-track">
            <div ref={pillRef} className="ph-selectPill" aria-hidden="true">
              <div className="ph-selectGlyph">
                <div className="ph-selectRing" />
              </div>
              <span className="ph-selectLabel">Select</span>
            </div>

            {PERFUMES.map((p, i) => (
              <button
                key={p.num}
                ref={(el) => (thumbRefs.current[i] = el)}
                type="button"
                onClick={() => go(i)}
                aria-label={`Select ${p.name} (${p.theme})`}
                aria-pressed={i === idx}
                className={`ph-thumb ${i === idx ? 'is-selected' : ''}`}
              >
                {p.isNew && <span className="ph-newDot" aria-hidden="true" />}
                <span className="ph-disc">
                  <img
                    src={p.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="ph-discImg"
                    style={{ filter: p.filter }}
                  />
                </span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => go(idx + 1)}
          disabled={idx === PERFUMES.length - 1}
          aria-label="Next fragrance"
          className="ph-arrow"
        >
          <ChevronRight size={18} strokeWidth={3.2} />
        </button>
      </div>

      {/* 7. Description */}
      <p className="ph-desc ph-bl ph-px" data-d="6">
        {currentPerfume.line1}
        <br />
        {currentPerfume.line2}
      </p>

      {/* 8. Shipping progress bar */}
      <div className="ph-ship ph-bc ph-px" data-d="6">
        <div className="ph-shipInner flex items-center gap-[inherit]">
          <HexBadge className="ph-shipHex">
            <Package size={18} strokeWidth={2.3} />
            <span className="ph-shipNub" aria-hidden="true" />
          </HexBadge>

          <div className="ph-barWrap">
            <div className="ph-barFill" style={{ width: `${fillPct}%` }}>
              <span className="ph-barTip" aria-hidden="true" />
            </div>
            <span className="ph-barLabel">
              {taka(Math.min(FREE_SHIPPING_GOAL, animSubtotal))} /{' '}
              <span className="ph-barGoal">{taka(FREE_SHIPPING_GOAL)}</span>
            </span>
          </div>

          <span className="ph-shipText">
            <Truck size={16} strokeWidth={2.3} />
            {freeShippingUnlocked ? 'you ship free' : 'free shipping'}
          </span>
        </div>
      </div>

      {/* 9. Console Action Keys (X / Y / B) */}
      <div className="ph-actionsRow">
        <button
          type="button"
          onClick={() => {
            stopAutoplay();
            setNotesModalOpen(true);
          }}
          className="ph-act ph-actX ph-bl ph-px"
          data-d="6"
        >
          <span className="ph-actInner flex items-center gap-[inherit]">
            <span className="ph-keyCircle">X</span>
            <span>Notes guide</span>
          </span>
        </button>

        <button
          type="button"
          onClick={toggleWishlist}
          className="ph-act ph-actY ph-bc ph-px"
          data-d="6"
        >
          <span className="ph-actInner flex items-center gap-[inherit]">
            <span className="ph-keyCircle">Y</span>
            <span className="inline-flex items-center gap-1.5">
              {isWishlisted && <Heart size={15} className="fill-current" />}
              Wishlist
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={handleAddToBag}
          className="ph-act ph-actB ph-br ph-px"
          data-d="6"
        >
          <span className="ph-actInner flex items-center gap-[inherit]">
            <span ref={bKeyRef} className="ph-keyCircle">
              B
              <span ref={badgeRef} className={`ph-bagBadge ${count > 0 ? 'is-visible' : ''}`}>
                {count}
              </span>
            </span>
            <span>Add to bag &nbsp;{taka(currentPerfume.price)}</span>
          </span>
        </button>
      </div>

      {/* Flying bottle arc layer */}
      {flyer && (
        <div
          ref={flyerElRef}
          aria-hidden="true"
          className="ph-flyer"
          style={{
            left: `${flyer.left}px`,
            top: `${flyer.top}px`,
            width: `${flyer.width}px`,
            height: `${flyer.height}px`
          }}
        >
          <div className="ph-bottleLayer is-active">
            <div className="ph-flaconFrame">
              <img
                src={flyer.image}
                alt=""
                referrerPolicy="no-referrer"
                className="ph-flaconImg"
                style={{ filter: flyer.filter }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Scent Notes & Bottle Guide Modal (triggered by X) */}
      {notesModalOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setNotesModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl2 border border-ink/15 bg-surface p-6 text-ink shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sprout px-3 py-1 text-xs font-medium text-leaf-700">
                  <Sparkles size={12} /> {currentPerfume.concentration} · {currentPerfume.unit}
                </span>
                <h3 className="mt-3 font-display text-3xl font-semibold">{currentPerfume.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setNotesModalOpen(false)}
                aria-label="Close notes guide"
                className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 text-muted hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-5 space-y-3 rounded-xl border border-ink/10 bg-wash p-4 text-sm">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Top Notes</p>
                <p className="mt-0.5 font-medium text-ink">{currentPerfume.notes.top}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Heart Notes</p>
                <p className="mt-0.5 font-medium text-ink">{currentPerfume.notes.heart}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Base Notes</p>
                <p className="mt-0.5 font-medium text-ink">{currentPerfume.notes.base}</p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <Link
                to={`/product/${matchedProduct.slug}`}
                onClick={() => setNotesModalOpen(false)}
                className="btn-primary flex-1"
              >
                View full bottle <ArrowRight size={15} />
              </Link>
              <button
                type="button"
                onClick={() => {
                  setNotesModalOpen(false);
                  handleAddToBag();
                }}
                className="btn-ghost"
              >
                Add · {taka(currentPerfume.price)}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
