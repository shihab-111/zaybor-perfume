import { useEffect, useRef } from 'react';

const POOL_SIZE = 44;

const STARDUST_COLORS = [
  '253, 164, 175', // Zaybor blush rose (#FDA4AF)
  '251, 207, 232', // Pastel petal pink (#FBCFE8)
  '253, 232, 238', // Pale silk pink (#FDE8EE)
  '254, 215, 170'  // Warm rose-gold shimmer tint
];

function createParticlePool() {
  return Array.from({ length: POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    age: 0,
    life: 1,
    size: 1.5,
    twinkleOffset: 0,
    color: STARDUST_COLORS[0]
  }));
}

function drawWingHalf(ctx, sign, flapScale, wingRadius) {
  ctx.save();
  ctx.scale(sign * flapScale, 1);

  // Subtle outer silk aura
  const auraGrad = ctx.createRadialGradient(
    wingRadius * 0.45,
    -wingRadius * 0.1,
    wingRadius * 0.08,
    wingRadius * 0.48,
    -wingRadius * 0.05,
    wingRadius * 1.15
  );
  auraGrad.addColorStop(0, 'rgba(253, 232, 238, 0.78)');
  auraGrad.addColorStop(0.45, 'rgba(253, 164, 175, 0.52)');
  auraGrad.addColorStop(0.82, 'rgba(244, 114, 182, 0.28)');
  auraGrad.addColorStop(1, 'rgba(136, 19, 55, 0.14)');

  // Upper forewing (graceful swallowtail-silk sweep)
  ctx.beginPath();
  ctx.moveTo(0, -wingRadius * 0.08);
  ctx.bezierCurveTo(
    wingRadius * 0.28,
    -wingRadius * 0.96,
    wingRadius * 1.14,
    -wingRadius * 0.94,
    wingRadius * 1.06,
    -wingRadius * 0.22
  );
  ctx.bezierCurveTo(
    wingRadius * 0.96,
    wingRadius * 0.12,
    wingRadius * 0.42,
    wingRadius * 0.18,
    0,
    wingRadius * 0.08
  );
  ctx.closePath();
  ctx.fillStyle = auraGrad;
  ctx.fill();

  ctx.lineWidth = 0.85;
  ctx.strokeStyle = 'rgba(253, 232, 238, 0.55)';
  ctx.stroke();

  // Delicate lower hindwing
  const hindGrad = ctx.createRadialGradient(
    wingRadius * 0.35,
    wingRadius * 0.38,
    wingRadius * 0.05,
    wingRadius * 0.35,
    wingRadius * 0.42,
    wingRadius * 0.82
  );
  hindGrad.addColorStop(0, 'rgba(253, 232, 238, 0.66)');
  hindGrad.addColorStop(0.55, 'rgba(253, 164, 175, 0.42)');
  hindGrad.addColorStop(1, 'rgba(159, 18, 57, 0.18)');

  ctx.beginPath();
  ctx.moveTo(0, wingRadius * 0.05);
  ctx.bezierCurveTo(
    wingRadius * 0.68,
    wingRadius * 0.08,
    wingRadius * 0.84,
    wingRadius * 0.54,
    wingRadius * 0.46,
    wingRadius * 0.84
  );
  ctx.bezierCurveTo(
    wingRadius * 0.22,
    wingRadius * 0.96,
    wingRadius * 0.04,
    wingRadius * 0.58,
    0,
    wingRadius * 0.22
  );
  ctx.closePath();
  ctx.fillStyle = hindGrad;
  ctx.fill();

  ctx.lineWidth = 0.75;
  ctx.strokeStyle = 'rgba(253, 205, 211, 0.45)';
  ctx.stroke();

  // Fine translucent silk venation
  ctx.beginPath();
  ctx.moveTo(wingRadius * 0.06, -wingRadius * 0.04);
  ctx.quadraticCurveTo(wingRadius * 0.5, -wingRadius * 0.42, wingRadius * 0.86, -wingRadius * 0.38);
  ctx.moveTo(wingRadius * 0.08, 0);
  ctx.quadraticCurveTo(wingRadius * 0.48, -wingRadius * 0.1, wingRadius * 0.82, -wingRadius * 0.08);
  ctx.moveTo(wingRadius * 0.06, wingRadius * 0.12);
  ctx.quadraticCurveTo(wingRadius * 0.36, wingRadius * 0.34, wingRadius * 0.46, wingRadius * 0.66);
  ctx.lineWidth = 0.6;
  ctx.strokeStyle = 'rgba(136, 19, 55, 0.30)';
  ctx.stroke();

  // Subtle rose-gold wingtip glint
  ctx.beginPath();
  ctx.arc(wingRadius * 0.86, -wingRadius * 0.36, Math.max(1.1, wingRadius * 0.055), 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 241, 242, 0.72)';
  ctx.fill();

  ctx.restore();
}

function drawButterfly(ctx, x, y, headingRad, flapPhase, wingRadius) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(headingRad);

  // Soft atmospheric rose glow behind butterfly
  const halo = ctx.createRadialGradient(0, 0, 1, 0, 0, wingRadius * 1.85);
  halo.addColorStop(0, 'rgba(253, 164, 175, 0.24)');
  halo.addColorStop(0.55, 'rgba(136, 19, 55, 0.08)');
  halo.addColorStop(1, 'rgba(136, 19, 55, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, wingRadius * 1.85, 0, Math.PI * 2);
  ctx.fill();

  // Calm asymmetric-feeling silk foreshortening (never collapses completely to 0)
  const flapScale = 0.34 + 0.66 * (0.5 + 0.5 * Math.cos(flapPhase));

  drawWingHalf(ctx, -1, flapScale, wingRadius);
  drawWingHalf(ctx, 1, flapScale, wingRadius);

  // Slender tapered thorax & abdomen
  ctx.beginPath();
  ctx.ellipse(0, wingRadius * 0.06, Math.max(1.3, wingRadius * 0.075), wingRadius * 0.38, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(253, 232, 238, 0.85)';
  ctx.fill();

  // Delicate curved antennae
  ctx.beginPath();
  ctx.moveTo(-wingRadius * 0.04, -wingRadius * 0.28);
  ctx.quadraticCurveTo(-wingRadius * 0.16, -wingRadius * 0.52, -wingRadius * 0.24, -wingRadius * 0.54);
  ctx.moveTo(wingRadius * 0.04, -wingRadius * 0.28);
  ctx.quadraticCurveTo(wingRadius * 0.16, -wingRadius * 0.52, wingRadius * 0.24, -wingRadius * 0.54);
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = 'rgba(253, 205, 211, 0.65)';
  ctx.stroke();

  ctx.restore();
  return flapScale;
}

export default function CustomerReviewButterfly({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pool = createParticlePool();
    let poolCursor = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const updateSize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(width < 640 ? 1.5 : 1.75, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();

    const ro = new ResizeObserver(() => {
      updateSize();
      if (reducedMotion) renderStatic();
    });
    ro.observe(parent);

    function renderStatic() {
      ctx.clearRect(0, 0, width, height);
      const isCompact = width < 640;
      const wingRadius = isCompact ? 15 : 19;
      const bx = isCompact ? width * 0.82 : width * 0.44;
      const by = isCompact ? height * 0.28 : height * 0.26;
      drawButterfly(ctx, bx, by, -0.35, 0.35, wingRadius);

      // Subtle resting stardust glints
      const glints = [
        { dx: -14, dy: 14, r: 2.2 },
        { dx: 12, dy: 20, r: 1.7 },
        { dx: -4, dy: 28, r: 1.4 }
      ];
      glints.forEach((g) => {
        ctx.beginPath();
        ctx.arc(bx + g.dx, by + g.dy, g.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(253, 164, 175, 0.55)';
        ctx.fill();
      });
    }

    if (reducedMotion) {
      renderStatic();
      return () => ro.disconnect();
    }

    if (!active) {
      return () => ro.disconnect();
    }

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let spawnAccumulator = 0;

    const getPathPos = (tSec) => {
      const isCompact = width < 640;
      // Calm 15-second figure-eight glide spanning open section space behind cards
      const wOmega = (Math.PI * 2) / 15;
      const phase = tSec * wOmega;
      const cx = isCompact ? width * 0.52 : width * 0.49;
      const cy = isCompact ? height * 0.46 : height * 0.48;
      const rx = isCompact ? width * 0.34 : width * 0.36;
      const ry = isCompact ? height * 0.28 : height * 0.30;

      const x = cx + Math.sin(phase) * rx;
      const y = cy + Math.sin(phase * 2) * ry * 0.68 + Math.cos(phase * 0.5) * 8;
      return { x, y };
    };

    const spawnStardust = (bx, by, headingRad, flapScale, wingRadius) => {
      const cosH = Math.cos(headingRad);
      const sinH = Math.sin(headingRad);

      // Emit delicate specks from both left and right silk wingtips
      const side = Math.random() < 0.5 ? -1 : 1;
      const localX = side * wingRadius * 0.86 * flapScale;
      const localY = -wingRadius * (0.28 - Math.random() * 0.42);

      const wx = bx + localX * cosH - localY * sinH;
      const wy = by + localX * sinH + localY * cosH;

      const p = pool[poolCursor];
      poolCursor = (poolCursor + 1) % POOL_SIZE;

      p.active = true;
      p.x = wx + (Math.random() - 0.5) * 3;
      p.y = wy + (Math.random() - 0.5) * 3;
      p.vx = (Math.random() - 0.5) * 14 + side * 4;
      p.vy = 10 + Math.random() * 18;
      p.age = 0;
      p.life = 1.15 + Math.random() * 0.95;
      p.size = 1.1 + Math.random() * 1.9;
      p.twinkleOffset = Math.random() * Math.PI * 2;
      p.color = STARDUST_COLORS[Math.floor(Math.random() * STARDUST_COLORS.length)];
    };

    const frame = (now) => {
      if (document.hidden) {
        lastTs = now;
        rafId = requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      const isCompact = width < 640;
      const wingRadius = isCompact ? 15.5 : 19.5;

      // Figure-eight position + tangent heading
      const cur = getPathPos(elapsed);
      const ahead = getPathPos(elapsed + 0.06);
      const dx = ahead.x - cur.x;
      const dy = ahead.y - cur.y;
      const headingRad = Math.atan2(dy, dx) + Math.PI / 2;

      // Calm organic silk flap (~2.25 flaps/sec with subtle glide slowdown)
      const flapPhase = elapsed * 13.8 + Math.sin(elapsed * 1.3) * 0.65;
      const flapScale = 0.34 + 0.66 * (0.5 + 0.5 * Math.cos(flapPhase));

      // Spawn rose-gold stardust specks gently from wings
      spawnAccumulator += dt * (isCompact ? 14 : 18);
      while (spawnAccumulator >= 1) {
        spawnAccumulator -= 1;
        spawnStardust(cur.x, cur.y, headingRad, flapScale, wingRadius);
      }

      // Update & draw stardust particles behind butterfly wings
      for (let i = 0; i < POOL_SIZE; i++) {
        const p = pool[i];
        if (!p.active) continue;

        p.age += dt;
        if (p.age >= p.life) {
          p.active = false;
          continue;
        }

        const progress = p.age / p.life;
        p.x += (p.vx + Math.sin(elapsed * 3.2 + p.twinkleOffset) * 6) * dt;
        p.y += p.vy * dt;
        p.vx *= 0.985;

        const fade = Math.sin(Math.min(1, progress * 4.5) * (Math.PI / 2)) * (1 - progress);
        const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 9 + p.twinkleOffset);
        const alpha = Math.max(0, Math.min(1, fade * twinkle * 0.92));

        // Soft glowing rose-gold halo
        const glowR = p.size * 3.1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${(alpha * 0.28).toFixed(3)})`;
        ctx.fill();

        // Crisp luminous stardust core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 244, 246, ${(alpha * 0.92).toFixed(3)})`;
        ctx.fill();
      }

      // Draw translucent pastel-pink silk butterfly
      drawButterfly(ctx, cur.x, cur.y, headingRad, flapPhase, wingRadius);

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  );
}
