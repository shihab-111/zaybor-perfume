import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '@/context/CartContext';
import { taka } from '@/lib/format';
import './perfumeRing.css';

const PRINTS_DATA = [
  {
    no: '01', title: 'Wool Oud', slug: 'velvet-oud', price: 4850,
    image: '/images/perfume_oud_velvet_1796572569512.jpg',
    w: 197, h: 378, gap: 96, kx: 0.5, ky: 0.2, placeholder: '#33172f', border: false,
    series: 'Oud & Woods', mood: 'Nocturnal',
    notes: ['Aged Assam oud steeped with dark wool and saffron,', 'poured slowly in our cellar after midnight', 'for warm lingering winter sillage.']
  },
  {
    no: '02', title: 'Clear Iris', slug: 'frost-iris', price: 3850,
    image: '/images/perfume_hero_noir_1796572568246.jpg',
    w: 293, h: 438, gap: 62, kx: 0.5, ky: 0.5, placeholder: '#2b2029', border: false,
    series: 'Floral & Rose', mood: 'Luminous',
    notes: ['Florentine orris butter chilled with bergamot', 'under one studio lamp to catch the glass,', 'and white cedar as a cool base.']
  },
  {
    no: '03', title: 'Damask Rose', slug: 'damask-rose', price: 3900,
    image: '/images/perfume_rose_crimson_1796572568988.jpg',
    w: 222, h: 333, gap: 16, kx: 0.5, ky: 0.5, placeholder: '#3c2a45', border: false,
    series: 'Floral & Rose', mood: 'Tailored',
    notes: ['Crushed pink pepper against dark Turkish petals,', 'where every oil drop bends the evening light,', 'and cashmere musk warms the skin.']
  },
  {
    no: '04', title: 'Citron Noir', slug: 'citron-noir', price: 4400,
    image: '/images/perfume_hero_noir_1796572568246.jpg',
    w: 216, h: 374, gap: 30, kx: 0.5, ky: 0.5, placeholder: '#4a3d50', border: true,
    series: 'Extrait & Attar', mood: 'Nocturnal',
    notes: ['Sharp yuzu rind cut through charred birch wood', 'macerated in small smoked glass vessels', 'until the citrus turns deep and resinous.']
  },
  {
    no: '05', title: 'Iris Minuit', slug: 'iris-minuit', price: 3450,
    image: '/images/perfume_discovery_set_1796572570125.jpg',
    w: 233, h: 370, gap: 74, kx: 0.5, ky: 0.5, placeholder: '#30212f', border: false,
    series: 'Floral & Rose', mood: 'Velvet',
    notes: ['Wild lavender folded into ripe dark cherry,', 'resting gently over powdery iris butter', 'and soft Madagascar vanilla pod.']
  },
  {
    no: '06', title: 'Moss Cedar', slug: 'moss-cedar', price: 3950,
    image: '/images/perfume_oud_velvet_1796572569512.jpg',
    w: 217, h: 404, gap: 48, kx: 0.65, ky: 0.5, placeholder: '#3f2a48', border: false,
    series: 'Oud & Woods', mood: 'Botanical',
    notes: ['Crushed cypress needles and damp oakmoss', 'layered across seasoned Atlas cedarwood', 'as the evening mist settles over the road.']
  },
  {
    no: '07', title: 'Dune Amber', slug: 'dune-amber', price: 4100,
    image: '/images/perfume_amber_elixir_1796572570674.jpg',
    w: 384, h: 400, gap: 48, kx: 0.5, ky: 0.75, placeholder: '#38263b', border: false,
    series: 'Amber & Musk', mood: 'Resinous',
    notes: ['Warm desert myrrh steeped in spiced nutmeg', 'with golden benzoin tears and tonka bean', 'glowing softly under warm lamps.']
  },
  {
    no: '08', title: 'Azure Vetiver', slug: 'azure-vetiver', price: 3600,
    image: '/images/perfume_discovery_set_1796572570125.jpg',
    w: 336, h: 360, gap: 48, kx: 0.5, ky: 0.35, placeholder: '#35293a', border: false,
    series: 'Oud & Woods', mood: 'Mineral',
    notes: ['Clean sea salt breeze over Haitian vetiver root,', 'caught between cool rainwater and driftwood', 'for crisp city nights after rain.']
  },
  {
    no: '09', title: 'Velvet Oud', slug: 'velvet-oud', price: 4850,
    image: '/images/perfume_oud_velvet_1796572569512.jpg',
    w: 376, h: 432, gap: 48, kx: 0.5, ky: 0.2, placeholder: '#5b465f', border: false,
    series: 'Oud & Woods', mood: 'Nocturnal',
    notes: ['Black saffron threads over aged Assam oud,', 'anchored with smoked labdanum resin', 'at 32% pure extrait concentration.']
  },
  {
    no: '10', title: 'Saffron Bloom', slug: 'saffron-bloom', price: 3950,
    image: '/images/perfume_rose_crimson_1796572568988.jpg',
    w: 344, h: 384, gap: 48, kx: 0.5, ky: 0.75, placeholder: '#3a2f3d', border: false,
    series: 'Amber & Musk', mood: 'Spiced',
    notes: ['Crimson saffron filaments steeped in jasmine', 'and wildflower honey from Sundarban blooms', 'for radiant twilight warmth.']
  },
  {
    no: '11', title: 'Nocturne Attar', slug: 'nocturne-attar', price: 5600,
    image: '/images/perfume_hero_noir_1796572568246.jpg',
    w: 392, h: 416, gap: 48, kx: 0.5, ky: 0.65, placeholder: '#443448', border: true,
    series: 'Extrait & Attar', mood: 'Profiles',
    notes: ['Roasted black plum and frankincense tears,', 'aged alcohol-free in dark copper vessels', 'until the agarwood turns velvety smooth.']
  },
  {
    no: '12', title: 'Ambre Elixir', slug: 'ambre-elixir', price: 4250,
    image: '/images/perfume_amber_elixir_1796572570674.jpg',
    w: 328, h: 372, gap: 48, kx: 0.5, ky: 0.3, placeholder: '#392638', border: false,
    series: 'Amber & Musk', mood: 'Warm Amber',
    notes: ['Spiced mandarin over golden labdanum resin,', 'roasted tonka bean and soft white suede', 'blended in small numbered editions.']
  },
  {
    no: '13', title: 'Atelier Coffret', slug: 'atelier-coffret', price: 1650,
    image: '/images/perfume_discovery_set_1796572570125.jpg',
    w: 368, h: 420, gap: 48, kx: 0.5, ky: 0.3, placeholder: '#33283a', border: false,
    series: 'Discovery Sets', mood: 'Curated',
    notes: ['Five 2 ml glass atomizers in burgundy velvet,', 'made to test every oil slowly on skin', 'before unsealing a full-sized flacon.']
  },
  {
    no: '14', title: 'Rose Nocturne', slug: 'damask-rose', price: 3900,
    image: '/images/perfume_rose_crimson_1796572568988.jpg',
    w: 373, h: 392, gap: 48, kx: 0.5, ky: 0.2, placeholder: '#3b2230', border: false,
    series: 'Floral & Rose', mood: 'Tailored',
    notes: ['Velvet damask petals cut with dark patchouli,', 'bottled late in cool dark-glass flacons', 'with an intimate close-to-skin drydown.']
  }
];

const START_INDEX = 2; // "03 / 14 DAMASK ROSE"

const THEME_LIGHT = { page: '#FBF3F5', pageAlpha: 0.94, ink: '#4C0519', muted: '#8C5A68', dot: '#E4CBD3', pageRgb: [251 / 255, 243 / 255, 245 / 255], inkRgb: [76 / 255, 5 / 255, 25 / 255], dotRgb: [228 / 255, 203 / 255, 211 / 255] };
const THEME_DARK = { page: '#140A0E', pageAlpha: 0.0, ink: '#FBF3F5', muted: '#D5BAC3', dot: '#D9A7B8', pageRgb: [20 / 255, 10 / 255, 14 / 255], inkRgb: [251 / 255, 243 / 255, 245 / 255], dotRgb: [217 / 255, 167 / 255, 184 / 255] };

// Cubic Bezier solver for x in [0,1]
function cubicBezier(x1, y1, x2, y2) {
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const mt = 1 - t;
      const cx = 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t - x;
      const dx = 3 * mt * mt * x1 + 6 * mt * t * (x2 - x1) + 3 * t * t * (1 - x2);
      if (Math.abs(dx) < 1e-5) break;
      t = Math.max(0, Math.min(1, t - cx / dx));
    }
    const mt = 1 - t;
    return 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t;
  };
}

const easeOpen = cubicBezier(0.25, 1, 0.5, 1);
const easeRollUp = cubicBezier(0.86, 0, 0.07, 1);
const easeClose = cubicBezier(0.65, 0.04, 0.4, 1);
const easeStep = cubicBezier(0.45, 0, 0.12, 1);
const easeSoak = cubicBezier(0.22, 0.24, 0.6, 0.84);
const easeDrop = cubicBezier(0.65, 0.04, 0.4, 1);

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const hexToRgb255 = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// Matrix math (column-major 4x4)
function makePerspective(fovYRad, aspect, near, far, lensShiftNdcY) {
  const f = 1 / Math.tan(fovYRad / 2);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[9] = lensShiftNdcY;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function makeLookAt(eye, target) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  const zLen = Math.hypot(zx, zy, zz) || 1;
  zx /= zLen; zy /= zLen; zz /= zLen;
  let xx = zz; // up=(0,1,0) cross z -> (zz, 0, -zx)
  let xy = 0;
  let xz = -zx;
  const xLen = Math.hypot(xx, xz) || 1;
  xx /= xLen; xz /= xLen;
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;
  const out = new Float32Array(16);
  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}

function mulMat4(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function projectPoint(m, x, y, z, W, H) {
  const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
  const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
  const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (cw <= 0.01) return null;
  const ndcX = cx / cw;
  const ndcY = cy / cw;
  return {
    x: (ndcX * 0.5 + 0.5) * W,
    y: (-ndcY * 0.5 + 0.5) * H,
    w: cw
  };
}

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) || 'Shader error');
  }
  return s;
}

function createProgram(gl, vsSrc, fsSrc) {
  const p = gl.createProgram();
  gl.attachShader(p, compileShader(gl, gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(p, compileShader(gl, gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) || 'Link error');
  }
  return p;
}

const BACKDROP_VS = `#version 300 es
in vec2 aPos;
out vec2 vPosPx;
uniform vec2 uRes;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
  vPosPx = vec2((aPos.x * 0.5 + 0.5) * uRes.x, (0.5 - aPos.y * 0.5) * uRes.y);
}`;

const DROP_FN = `
vec3 samplePageColor(vec2 px, vec3 oldCol, vec3 newCol, vec2 dropCenter, float dropE, float maxR, float timeSec) {
  if (dropE <= 0.0001) return oldCol;
  if (dropE >= 0.9999) return newCol;
  vec2 dv = px - dropCenter;
  float dist = length(dv);
  float ang = atan(dv.y, dv.x);
  float r = dropE * maxR * (1.0 + 0.05 * (1.0 - dropE) * sin(3.0 * ang + timeSec * 1.4));
  float mask = 1.0 - smoothstep(r - 1.0, r + 1.0, dist);
  return mix(oldCol, newCol, mask);
}
float samplePageAlpha(vec2 px, float oldAlpha, float newAlpha, vec2 dropCenter, float dropE, float maxR, float timeSec) {
  if (dropE <= 0.0001) return oldAlpha;
  if (dropE >= 0.9999) return newAlpha;
  vec2 dv = px - dropCenter;
  float dist = length(dv);
  float ang = atan(dv.y, dv.x);
  float r = dropE * maxR * (1.0 + 0.05 * (1.0 - dropE) * sin(3.0 * ang + timeSec * 1.4));
  float mask = 1.0 - smoothstep(r - 1.0, r + 1.0, dist);
  return mix(oldAlpha, newAlpha, mask);
}`;

const BACKDROP_FS = `#version 300 es
precision highp float;
in vec2 vPosPx;
out vec4 fragColor;
uniform vec3 uOldPage;
uniform vec3 uNewPage;
uniform float uOldPageAlpha;
uniform float uNewPageAlpha;
uniform vec2 uDropCenter;
uniform float uDropE;
uniform float uDropMaxR;
uniform float uTime;
${DROP_FN}
void main() {
  vec3 col = samplePageColor(vPosPx, uOldPage, uNewPage, uDropCenter, uDropE, uDropMaxR, uTime);
  float alpha = samplePageAlpha(vPosPx, uOldPageAlpha, uNewPageAlpha, uDropCenter, uDropE, uDropMaxR, uTime);
  fragColor = vec4(col * alpha, alpha);
}`;

const PRINT_VS = `#version 300 es
in vec2 aUV;
uniform mat4 uViewProj;
uniform vec2 uRes;
uniform float uCenterX;
uniform float uWidth;
uniform float uHeight;
uniform float uCurvature;
uniform float uRadius;
uniform float uSway;
uniform float uFlare;
uniform float uHemLift;

out vec2 vUV;
out vec3 vNormal;
out vec2 vPx;

void main() {
  vUV = aUV;
  float looseness = pow(aUV.y, 1.7);
  float xRail = uCenterX + (aUV.x - 0.5) * uWidth + uSway * looseness;
  float k = uCurvature;
  vec3 pos;
  vec3 norm;
  if (abs(k) < 0.000001) {
    pos = vec3(xRail, -uHeight * aUV.y + uHemLift * aUV.y * aUV.y, uRadius);
    norm = vec3(0.0, 0.0, 1.0);
  } else {
    float kx = k * xRail;
    float s = sin(kx);
    float c = cos(kx);
    float halfS = sin(kx * 0.5);
    pos = vec3(s / k, -uHeight * aUV.y + uHemLift * aUV.y * aUV.y, uRadius - 2.0 * halfS * halfS / k);
    norm = vec3(s, 0.0, c);
  }
  pos += norm * (uFlare * looseness);
  vNormal = norm;
  vec4 clip = uViewProj * vec4(pos, 1.0);
  gl_Position = clip;
  vPx = vec2((clip.x / clip.w * 0.5 + 0.5) * uRes.x, (0.5 - clip.y / clip.w * 0.5) * uRes.y);
}`;

const PRINT_FS = `#version 300 es
precision highp float;
in vec2 vUV;
in vec3 vNormal;
in vec2 vPx;
out vec4 fragColor;

uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uPrintRoll;
uniform float uVeil;
uniform float uFarSide;
uniform float uAspect;
uniform float uPhotoAspectA;
uniform float uPhotoAspectB;
uniform float uKeepX;
uniform float uKeepY;
uniform float uHasBorder;
uniform float uScreenHeightPx;

uniform vec3 uOldPage;
uniform vec3 uNewPage;
uniform vec2 uDropCenter;
uniform float uDropE;
uniform float uDropMaxR;
uniform float uTime;

uniform float uSoakActive;
uniform float uSoakE;
uniform float uSoakElapsed;
uniform vec2 uSoakOrigin;
uniform float uSoakNear;
uniform float uSoakFar;

${DROP_FN}

vec2 coverUV(vec2 uv, float pAspect, float phAspect, float kx, float ky) {
  vec2 cuv = uv;
  if (phAspect > pAspect) {
    float scale = pAspect / phAspect;
    cuv.x = (1.0 - scale) * kx + uv.x * scale;
  } else {
    float scale = phAspect / pAspect;
    cuv.y = (1.0 - scale) * ky + uv.y * scale;
  }
  return clamp(cuv, 0.002, 0.998);
}

vec3 sampleBlurred(sampler2D tex, vec2 baseUV, float pAspect, float phAspect, float kx, float ky, float spread) {
  if (spread <= 1.01) {
    return texture(tex, coverUV(baseUV, pAspect, phAspect, kx, ky)).rgb;
  }
  vec3 acc = vec3(0.0);
  float pxToUv = 1.0 / max(1.0, uScreenHeightPx);
  float lod = log2(max(1.0, 1.0 + 0.42 * (spread - 1.0)));
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float ang = fi * 2.39996;
    float rad = sqrt((fi + 0.5) / 10.0) * 0.62 * (spread - 1.0) * pxToUv;
    vec2 off = vec2(cos(ang), sin(ang)) * rad;
    vec2 suv = coverUV(clamp(baseUV + off, 0.0, 1.0), pAspect, phAspect, kx, ky);
    acc += textureLod(tex, suv, lod).rgb;
  }
  return acc * 0.1;
}

void main() {
  float effRoll = max(uPrintRoll, uVeil * uFarSide);
  if (vUV.y > 1.0 - effRoll) discard;

  vec2 uv = vUV;
  if (!gl_FrontFacing) uv.x = 1.0 - uv.x;

  vec2 photoUV = uv;
  float paperMask = 0.0;
  float imgAspect = uAspect;

  if (uHasBorder > 0.5) {
    float inSide = 0.062;
    float inTop = 0.062 * uAspect;
    float inBot = 1.55 * inTop;
    float innerW = 1.0 - 2.0 * inSide;
    float innerH = 1.0 - inTop - inBot;
    imgAspect = (innerW * uAspect) / max(0.01, innerH);
    photoUV = vec2((uv.x - inSide) / innerW, (uv.y - inTop) / innerH);
    float edgeX = min(smoothstep(inSide - 0.004, inSide + 0.004, uv.x), smoothstep(1.0 - inSide + 0.004, 1.0 - inSide - 0.004, uv.x));
    float edgeY = min(smoothstep(inTop - 0.004, inTop + 0.004, uv.y), smoothstep(1.0 - inBot + 0.004, 1.0 - inBot - 0.004, uv.y));
    paperMask = 1.0 - edgeX * edgeY;
  }

  vec3 photoCol;
  if (uSoakActive > 0.5) {
    vec2 pSpace = vec2(uv.x * uAspect, uv.y);
    vec2 diff = pSpace - uSoakOrigin;
    float dist = length(diff);
    float polAng = atan(diff.y, diff.x);
    float startR = uSoakNear - 0.5 * 0.56 - 0.03;
    float endR = uSoakFar + 0.34 + 0.03 + 0.01;
    float front = mix(startR, endR, uSoakE);
    float wave = 0.03 * (1.0 - 0.7 * uSoakE);
    float d = dist - front - wave * sin(3.0 * polAng + uTime * 0.7);
    float ramp = d >= 0.0 ? smoothstep(0.0, 0.5, d) : smoothstep(0.0, 0.34, -d);
    float wet = pow(1.0 - ramp, 2.0) * smoothstep(0.0, 0.14, uSoakElapsed);
    vec2 dir = dist > 0.0001 ? diff / dist : vec2(0.0);
    vec2 pushedUV = clamp(photoUV + dir * (wet * 0.02), 0.0, 1.0);
    float spread = 1.0 + (pow(2.0, 3.7 * wet) - 1.0) * (uScreenHeightPx / 600.0);
    vec3 colA = sampleBlurred(uTexA, pushedUV, imgAspect, uPhotoAspectA, uKeepX, uKeepY, spread);
    vec3 colB = sampleBlurred(uTexB, pushedUV, imgAspect, uPhotoAspectB, uKeepX, uKeepY, spread);
    float oldShare = smoothstep(-0.26, 0.26, d);
    photoCol = mix(colB, colA, oldShare);
  } else {
    photoCol = texture(uTexA, coverUV(photoUV, imgAspect, uPhotoAspectA, uKeepX, uKeepY)).rgb;
  }

  vec3 col = mix(photoCol, vec3(0.9608, 0.9490, 0.9647), paperMask);
  vec3 norm = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 lightDir = normalize(vec3(-0.45, 0.35, 0.82));
  col *= (0.9 + 0.12 * dot(norm, lightDir));

  if (!gl_FrontFacing) {
    vec3 pageCol = samplePageColor(vPx, uOldPage, uNewPage, uDropCenter, uDropE, uDropMaxR, uTime);
    float g = smoothstep(0.35, 0.9, pageCol.g);
    col = mix(col, pageCol, mix(0.22, 0.70, g)) + (1.0 - g) * 0.09;
  }

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const RAIL_VS = `#version 300 es
in vec3 aPos;
in vec3 aColorHint; // x: farSide, y: isDot (1=dot, 0=markerOuter, -1=markerInner), z: unused
uniform mat4 uViewProj;
uniform vec2 uRes;
out float vFarSide;
out float vKind;
out vec2 vPx;
void main() {
  vec4 clip = uViewProj * vec4(aPos, 1.0);
  gl_Position = clip;
  vFarSide = aColorHint.x;
  vKind = aColorHint.y;
  vPx = vec2((clip.x / clip.w * 0.5 + 0.5) * uRes.x, (0.5 - clip.y / clip.w * 0.5) * uRes.y);
}`;

const RAIL_FS = `#version 300 es
precision highp float;
in float vFarSide;
in float vKind;
in vec2 vPx;
out vec4 fragColor;

uniform vec3 uOldPage;
uniform vec3 uNewPage;
uniform float uOldPageAlpha;
uniform float uNewPageAlpha;
uniform vec3 uOldDot;
uniform vec3 uNewDot;
uniform vec3 uOldInk;
uniform vec3 uNewInk;
uniform vec2 uDropCenter;
uniform float uDropE;
uniform float uDropMaxR;
uniform float uTime;
uniform float uVeil;

${DROP_FN}

void main() {
  vec3 pageCol = samplePageColor(vPx, uOldPage, uNewPage, uDropCenter, uDropE, uDropMaxR, uTime);
  float pageAlpha = samplePageAlpha(vPx, uOldPageAlpha, uNewPageAlpha, uDropCenter, uDropE, uDropMaxR, uTime);
  if (vKind > 0.5) {
    vec3 dotCol = samplePageColor(vPx, uOldDot, uNewDot, uDropCenter, uDropE, uDropMaxR, uTime);
    float fade = clamp(uVeil * vFarSide, 0.0, 1.0);
    float outAlpha = mix(1.0, pageAlpha, fade);
    vec3 outRgb = mix(dotCol, pageCol * pageAlpha, fade);
    fragColor = vec4(outRgb, outAlpha);
  } else {
    vec3 inkCol = samplePageColor(vPx, uOldInk, uNewInk, uDropCenter, uDropE, uDropMaxR, uTime);
    fragColor = vec4(inkCol, 1.0);
  }
}`;

export default function PerfumeRingPortfolio({ products = [] }) {
  const { add } = useCart();

  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const wordmarkRef = useRef(null);
  const controlsRef = useRef(null);
  const captionRef = useRef(null);
  const darkBtnRef = useRef(null);
  const fileInputRef = useRef(null);
  const numbersRef = useRef([]);
  const projectRef = useRef(null);
  const thumbsWrapRef = useRef(null);
  const thumbBtnRefs = useRef([]);
  const capTitleRef = useRef(null);

  const [webglError, setWebglError] = useState(false);
  const [prints, setPrints] = useState(PRINTS_DATA);
  const [isDark, setIsDark] = useState(true);
  const [captionIndex, setCaptionIndex] = useState(START_INDEX);
  const [openIndex, setOpenIndex] = useState(null);
  const [wantedSlot, setWantedSlot] = useState(0);
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [thumbSprites, setThumbSprites] = useState({});

  const printsRef = useRef(PRINTS_DATA);
  const openIndexRef = useRef(null);
  const prevCapIdxRef = useRef(START_INDEX);
  const darkStateRef = useRef(true);
  const reducedMotionRef = useRef(false);

  // Mutable simulation engine state held in ref for 60/120fps WebGL loop
  const engineRef = useRef(null);

  // Initialize / run WebGL2 engine
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) {
      setWebglError(true);
      return;
    }

    let backdropProg, printProg, railProg;
    try {
      backdropProg = createProgram(gl, BACKDROP_VS, BACKDROP_FS);
      printProg = createProgram(gl, PRINT_VS, PRINT_FS);
      railProg = createProgram(gl, RAIL_VS, RAIL_FS);
    } catch {
      setWebglError(true);
      return;
    }

    const anisoExt = gl.getExtension('EXT_texture_filter_anisotropic');
    const maxAniso = anisoExt ? Math.min(8, gl.getParameter(anisoExt.MAX_TEXTURE_FILTER_ANISOTROPIC_EXT)) : 1;

    // Fullscreen quad for backdrop
    const quadVao = gl.createVertexArray();
    gl.bindVertexArray(quadVao);
    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const bPosLoc = gl.getAttribLocation(backdropProg, 'aPos');
    gl.enableVertexAttribArray(bPosLoc);
    gl.vertexAttribPointer(bPosLoc, 2, gl.FLOAT, false, 0, 0);

    // 10x10 grid mesh (CW front faces) — light vertex count with smooth cylindrical curvature
    const COLS = 10;
    const ROWS = 10;
    const verts = [];
    const indices = [];
    for (let r = 0; r <= ROWS; r++) {
      for (let c = 0; c <= COLS; c++) {
        verts.push(c / COLS, r / ROWS);
      }
    }
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i00 = r * (COLS + 1) + c;
        const i10 = i00 + 1;
        const i01 = i00 + (COLS + 1);
        const i11 = i01 + 1;
        indices.push(i00, i10, i11, i00, i11, i01);
      }
    }
    const printVao = gl.createVertexArray();
    gl.bindVertexArray(printVao);
    const printVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, printVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const pUvLoc = gl.getAttribLocation(printProg, 'aUV');
    gl.enableVertexAttribArray(pUvLoc);
    gl.vertexAttribPointer(pUvLoc, 2, gl.FLOAT, false, 0, 0);
    const printIbo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, printIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    // Dynamic rail VAO
    const railVao = gl.createVertexArray();
    gl.bindVertexArray(railVao);
    const railPosBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, railPosBuf);
    const rPosLoc = gl.getAttribLocation(railProg, 'aPos');
    gl.enableVertexAttribArray(rPosLoc);
    gl.vertexAttribPointer(rPosLoc, 3, gl.FLOAT, false, 0, 0);
    const railHintBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, railHintBuf);
    const rHintLoc = gl.getAttribLocation(railProg, 'aColorHint');
    gl.enableVertexAttribArray(rHintLoc);
    gl.vertexAttribPointer(rHintLoc, 3, gl.FLOAT, false, 0, 0);

    // Texture storage per image URL / visitor photo
    const texMap = new Map();
    const placeholderTextures = PRINTS_DATA.map((p) => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      const [r, g, b] = hexToRgb255(p.placeholder);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return { tex, aspect: p.w / p.h };
    });

    const uploadCanvasTexture = (srcImg) => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcImg);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (anisoExt) gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
      return { tex, aspect: (srcImg.naturalWidth || srcImg.width) / Math.max(1, srcImg.naturalHeight || srcImg.height) };
    };

    // Load local perfume photography into mipmapped textures
    const uniqueUrls = [...new Set(PRINTS_DATA.map((p) => p.image))];
    let wakeLoop = () => {};
    uniqueUrls.forEach((url) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        const entry = uploadCanvasTexture(img);
        texMap.set(url, entry);
        wakeLoop();
      };
      img.src = url;
    });

    // Simulation state
    const sim = {
      W: section.clientWidth || 1280,
      H: section.clientHeight || 720,
      tier: 'wide',
      S: 1,
      H0: 504,
      U: 1,
      R: 794,
      circ: 2 * Math.PI * 794,
      D: 1200,
      layout: [],

      pos: START_INDEX,
      target: START_INDEX,
      goal: START_INDEX,
      vel: 0,
      stiffness: 30,
      snapTimer: null,
      glides: [],
      dragging: false,
      dragMode: 'none',
      dragStartX: 0,
      dragStartY: 0,
      dragStartTarget: 0,
      dragStartTilt: 0,
      dragSamples: [],
      dragPan: 0,
      dragStartPan: 0,

      tiltGoalDeg: 0,
      tiltGoalSoft: 0,
      tiltDeg: 0,
      tiltVel: 0,

      pitch: 0,
      lift: 0,
      liftGoalSoft: 0,
      liftVel: 0,
      distance: 2000,
      distGoalSoft: 2000,
      distVel: 0,

      zoom: 1,
      zoomGoalSoft: 1,
      zoomVel: 0,

      openState: 'closed', // 'closed' | 'opening' | 'open' | 'closing'
      openIdx: null,
      P: 0,
      pStart: 0,
      pTarget: 0,
      pElapsed: 0,
      pDur: 2.4,
      pDelay: 0,
      veilA: 0,
      veilB: 0,
      veilMinOpen: 0,
      openElapsed: 0,
      rolls: [],
      ranks: [],
      prevOpenCaptionIdx: START_INDEX,
      wheelBlockUntil: 0,

      // Ink-soak state
      soakFromUrl: null,
      soakToUrl: null,
      soakStart: 0,
      soakActive: false,
      soakSlot: 0,
      soakWanted: 0,
      soakQueue: null,
      hoverTimer: null,

      // Theme drop state
      themeDark: true,
      dropActive: false,
      dropStart: 0,
      dropCenter: [0, 0],
      dropMaxR: 1600,
      oldTheme: THEME_DARK,
      newTheme: THEME_DARK,

      // Paper & ripple physics
      papers: [],
      rippleS: 0,
      rippleV: 0,
      rippleHist: new Float32Array(256),
      rippleHead: 0,
      prevRingPx: null,
      prevPrevRingPx: null,
      hiddenArr: [],
      visitorUrls: [],
      cachedAvoidRects: [],
      cachedHeadingTop: null,
      cachedThumbRowW: 240,
      cachedThumbH: 42
    };

    const refreshDomRects = () => {
      const sRect = section.getBoundingClientRect();
      sim.cachedAvoidRects = [wordmarkRef.current, controlsRef.current, captionRef.current]
        .filter(Boolean)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { l: r.left - sRect.left - 8, r: r.right - sRect.left + 8, t: r.top - sRect.top - 8, b: r.bottom - sRect.top + 8 };
        });
      const headingEl = projectRef.current?.querySelector('.pr-projHeading');
      sim.cachedHeadingTop = headingEl ? headingEl.getBoundingClientRect().top - sRect.top : null;
      if (thumbsWrapRef.current) {
        sim.cachedThumbRowW = thumbsWrapRef.current.offsetWidth || 240;
        sim.cachedThumbH = thumbsWrapRef.current.offsetHeight || 42;
      }
    };

    const computeLayout = (resetHistory = true) => {
      const W = section.clientWidth || 1280;
      const H = section.clientHeight || 720;
      sim.W = W;
      sim.H = H;
      const tier = W / H <= 1.05 ? 'tall' : H <= 520 || W <= 860 ? 'short' : 'wide';
      const rawDpr = window.devicePixelRatio || 1;
      const dpr = tier === 'tall' ? Math.min(1.35, rawDpr) : Math.min(1.65, rawDpr);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      sim.tier = tier;
      const fovDeg = tier === 'tall' ? 37 : 30;
      const tanHalfFov = Math.tan(((fovDeg * 0.5) * Math.PI) / 180);
      sim.fovDeg = fovDeg;
      const S =
        tier === 'tall'
          ? Math.min((0.40 * H) / 504, W / 490)
          : Math.min(W / 1180, Math.min(0.56 * H, Math.max(560, 0.315 * W)) / 504);
      sim.S = S;
      sim.H0 = 504 * S;
      sim.U = Math.max(S, 0.68);
      sim.D = (H / 2) / tanHalfFov;

      const list = printsRef.current;
      let cursor = 0;
      const gapMult = tier === 'tall' ? 0.62 : 1;
      const items = list.map((p) => {
        const w = p.w * S;
        const h = p.h * S;
        const g = p.gap * S * gapMult;
        const center = cursor + w / 2;
        cursor += w + g;
        return { w, h, g, center };
      });
      const minCirc = 2 * Math.PI * (tier === 'tall' ? 320 : 420) * S;
      const circ = Math.max(cursor, minCirc);
      if (circ > cursor && items.length > 0) {
        const extra = (circ - cursor) / items.length;
        let c2 = 0;
        items.forEach((it) => {
          it.g += extra;
          it.center = c2 + it.w / 2;
          c2 += it.w + it.g;
        });
      }
      sim.circ = circ;
      sim.R = circ / (2 * Math.PI);
      sim.layout = items;

      if (resetHistory) {
        sim.prevRingPx = null;
        sim.prevPrevRingPx = null;
      }
      if (sim.papers.length !== list.length) {
        sim.papers = list.map(() => ({ sway: 0, swayV: 0, flare: 0, flareV: 0 }));
        sim.rolls = new Array(list.length).fill(0);
        sim.ranks = new Array(list.length).fill(0);
        sim.hiddenArr = new Array(list.length).fill(0);
      }

      // Snap camera on resize
      const pRad = (sim.tiltDeg * Math.PI) / 180;
      const steep = 1 - Math.cos(pRad);
      const liftGoal = -sim.H0 * (0.546 - 0.322 * steep);
      const distGoal = Math.max(
        sim.R + sim.D,
        (2 * sim.R * Math.abs(Math.sin(pRad)) + sim.H0 * Math.cos(pRad)) / (0.92 * 2 * tanHalfFov),
        W < H ? (1.72 * sim.R) / (2 * tanHalfFov * (W / H)) : 0
      );
      if (sim.openState === 'closed') {
        sim.lift = sim.liftGoalSoft = liftGoal;
        sim.distance = sim.distGoalSoft = distGoal;
        sim.liftVel = 0;
        sim.distVel = 0;
      }
      refreshDomRects();
      wakeLoop();
    };

    const posToPx = (posFloat) => {
      const items = sim.layout;
      const n = items.length;
      if (n === 0) return 0;
      const wraps = Math.floor(posFloat / n);
      const rem = posFloat - wraps * n;
      const i0 = clamp(Math.floor(rem), 0, n - 1);
      const frac = clamp(rem - i0, 0, 1);
      const c0 = items[i0].center;
      const c1 = i0 + 1 < n ? items[i0 + 1].center : items[0].center + sim.circ;
      return wraps * sim.circ + c0 + (c1 - c0) * frac;
    };

    const getPrintPxDelta = (i) => {
      const items = sim.layout;
      if (!items[i]) return 0;
      const curPx = posToPx(sim.pos);
      let d = items[i].center - curPx;
      while (d > sim.circ / 2) d -= sim.circ;
      while (d < -sim.circ / 2) d += sim.circ;
      return d;
    };

    const getOpenBox = (pIdx) => {
      const item = sim.layout[pIdx];
      const W = sim.W;
      const H = sim.H;
      const U = sim.U;
      if (!item) return { zoom: 1, centerX: W * 0.27, top: H / 2 - 200 };
      const thumbH = sim.tier === 'tall' ? (W <= 560 ? 36 : 42) : sim.tier === 'short' ? 36 : W >= 2100 ? 90 : 54;
      if (sim.tier === 'wide') {
        const zoom = Math.max(1, Math.min((0.72 * H) / item.h, (0.42 * W) / item.w));
        return { zoom, centerX: 0.27 * W, top: H / 2 - zoom * (item.h / 2 + 8 * U) };
      }
      if (sim.tier === 'short') {
        const room = H - 72 - (thumbH + 8) - 10;
        const zoom = Math.max(0.4, Math.min(room / item.h, (0.39 * W) / item.w));
        return { zoom, centerX: 0.235 * W, top: 72 + (room - zoom * item.h) / 2 };
      }
      // tall / mobile portrait — use cached heading top (zero per-frame reflow)
      const head = W <= 560 ? 54 : 64;
      const headingTop = sim.cachedHeadingTop !== null ? sim.cachedHeadingTop : H * 0.56;
      const textTop = Math.max(H * 0.45, Math.min(H * 0.62, headingTop));
      const room = Math.max(105, textTop - 12 - (thumbH + 8) - head);
      const zoom = Math.max(0.48, Math.min(room / item.h, (0.72 * W) / item.w));
      return { zoom, centerX: W / 2, top: head + (room - zoom * item.h) / 2 };
    };

    let openTimerId = null;

    const openProject = (targetIdx) => {
      if (sim.openState === 'open' || sim.openState === 'opening') return;
      const n = printsRef.current.length;
      const curRounded = ((Math.round(sim.pos) % n) + n) % n;
      let delta = targetIdx - curRounded;
      while (delta > n / 2) delta -= n;
      while (delta < -n / 2) delta += n;
      const destPos = Math.round(sim.pos) + delta;

      sim.glides = [];
      sim.vel = 0;
      sim.target = sim.goal = sim.pos;
      if (Math.abs(destPos - sim.pos) > 0.001) {
        const extra = Math.max(0, Math.abs(delta) - 1);
        const dur = reducedMotionRef.current ? 0.01 : Math.min(1.25, 0.78 + 0.14 * extra);
        sim.glides.push({ delta: destPos - sim.pos, cur: 0, elapsed: 0, dur });
      }

      sim.openState = 'opening';
      sim.openIdx = targetIdx;
      sim.openElapsed = 0;
      sim.pStart = sim.P;
      sim.pTarget = 1;
      sim.pElapsed = 0;
      sim.pDelay = 0;
      sim.pDur = reducedMotionRef.current ? 0.01 : 0.85;
      sim.veilMinOpen = sim.veilB;
      sim.dragPan = 0;
      wakeLoop();
      requestAnimationFrame(refreshDomRects);
      sim.soakFromUrl = printsRef.current[targetIdx].image;
      sim.soakToUrl = null;
      sim.soakActive = false;
      sim.soakWanted = 0;
      sim.soakQueue = null;
      setWantedSlot(0);
      setOpenIndex(targetIdx);
      openIndexRef.current = targetIdx;

      for (let i = 0; i < n; i++) {
        let d = Math.abs(i - targetIdx);
        d = Math.min(d, n - d);
        sim.ranks[i] = Math.min(8, d);
      }

      const prEl = projectRef.current;
      if (prEl) {
        const lines = prEl.querySelectorAll('.pr-lineInner');
        lines.forEach((el, k) => {
          el.getAnimations().forEach((a) => a.cancel());
          el.animate(
            [{ transform: 'translateY(105%)' }, { transform: 'translateY(0%)' }],
            {
              duration: reducedMotionRef.current ? 10 : 650,
              delay: reducedMotionRef.current ? 0 : 420 + k * 40,
              easing: 'cubic-bezier(.22, 1, .36, 1)',
              fill: 'both'
            }
          );
        });
      }
      thumbBtnRefs.current.forEach((btn, k) => {
        if (!btn) return;
        btn.getAnimations().forEach((a) => a.cancel());
        btn.animate(
          [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }],
          {
            duration: reducedMotionRef.current ? 10 : 650,
            delay: reducedMotionRef.current ? 0 : 560 + k * 55,
            easing: 'cubic-bezier(.22, 1, .36, 1)',
            fill: 'both'
          }
        );
      });

      if (openTimerId) clearTimeout(openTimerId);
      openTimerId = setTimeout(() => {
        if (openIndexRef.current === targetIdx) {
          setCaptionIndex(targetIdx);
          prevCapIdxRef.current = targetIdx;
        }
      }, reducedMotionRef.current ? 10 : 750);
    };

    const closeProject = () => {
      if (sim.openState !== 'open' && sim.openState !== 'opening') return;
      if (openTimerId) {
        clearTimeout(openTimerId);
        openTimerId = null;
      }
      const wasFullyOpen = sim.P >= 0.9;
      sim.openState = 'closing';
      sim.openElapsed = 0;
      sim.pStart = sim.P;
      sim.pTarget = 0;
      sim.pElapsed = 0;
      sim.pDelay = reducedMotionRef.current ? 0 : 0.03;
      sim.pDur = reducedMotionRef.current ? 0.01 : 0.72;
      sim.tiltGoalDeg = 0;
      wakeLoop();
      if (wasFullyOpen) {
        sim.tiltDeg = 0;
        sim.tiltGoalSoft = 0;
        sim.tiltVel = 0;
        sim.pitch = 0;
      }
      // Lock current position smoothly so spring holds cleanly on the focused bottle
      sim.target = sim.goal = Math.round(sim.pos);

      if (sim.soakWanted !== 0 && sim.openIdx !== null) {
        const ownUrl = printsRef.current[sim.openIdx].image;
        startSoak(0, ownUrl);
      }

      const prEl = projectRef.current;
      if (prEl) {
        prEl.querySelectorAll('.pr-lineInner').forEach((el) => {
          el.getAnimations().forEach((a) => a.cancel());
          el.animate(
            [{ transform: getComputedStyle(el).transform }, { transform: 'translateY(105%)' }],
            { duration: reducedMotionRef.current ? 10 : 240, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' }
          );
        });
      }
      thumbBtnRefs.current.forEach((btn) => {
        if (!btn) return;
        btn.getAnimations().forEach((a) => a.cancel());
        btn.animate(
          [{ clipPath: getComputedStyle(btn).clipPath || 'inset(0)' }, { clipPath: 'inset(0 0 100% 0)' }],
          { duration: reducedMotionRef.current ? 10 : 240, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' }
        );
      });

      setOpenIndex(null);
      openIndexRef.current = null;
      canvas.focus({ preventScroll: true });
    };

    const startSoak = (slotIdx, nextUrl) => {
      if (sim.soakActive) {
        sim.soakQueue = { slotIdx, nextUrl };
        return;
      }
      if (sim.soakFromUrl === nextUrl && sim.soakWanted === slotIdx) return;
      sim.soakSlot = slotIdx;
      sim.soakWanted = slotIdx;
      setWantedSlot(slotIdx);
      sim.soakToUrl = nextUrl;
      sim.soakStart = performance.now() / 1000;
      sim.soakActive = true;
      wakeLoop();
    };

    const stepPrint = (dir) => {
      if (sim.openState === 'open' || sim.openState === 'opening') {
        closeProject();
        return;
      }
      const dur = reducedMotionRef.current ? 0.01 : 0.55;
      sim.glides.push({ delta: dir, cur: 0, elapsed: 0, dur });
      wakeLoop();
    };

    const toggleDark = () => {
      if (sim.dropActive) return;
      const btn = darkBtnRef.current;
      const sRect = section.getBoundingClientRect();
      const bRect = btn ? btn.getBoundingClientRect() : sRect;
      const cx = bRect.left - sRect.left + bRect.width / 2;
      const cy = bRect.top - sRect.top + bRect.height / 2;
      const maxCorner = Math.max(
        Math.hypot(cx, cy),
        Math.hypot(sim.W - cx, cy),
        Math.hypot(cx, sim.H - cy),
        Math.hypot(sim.W - cx, sim.H - cy)
      );

      const nextDark = !sim.themeDark;
      sim.oldTheme = sim.themeDark ? THEME_DARK : THEME_LIGHT;
      sim.newTheme = nextDark ? THEME_DARK : THEME_LIGHT;
      sim.themeDark = nextDark;
      darkStateRef.current = nextDark;
      setIsDark(nextDark);

      if (reducedMotionRef.current) {
        sim.dropActive = false;
        wakeLoop();
        return;
      }

      sim.dropCenter = [cx, cy];
      sim.dropMaxR = 1.12 * maxCorner + 8;
      sim.dropStart = performance.now() / 1000;
      sim.dropActive = true;
      section.classList.add('is-dropping');
      wakeLoop();
    };

    const setFrontView = () => {
      sim.tiltGoalDeg = 0;
      wakeLoop();
    };

    const loadVisitorFiles = async (fileList) => {
      const files = Array.from(fileList || [])
        .filter((f) => f.type.startsWith('image/'))
        .slice(0, 24);
      if (files.length === 0) return;

      const heights = [1, 0.74, 0.88, 0.66, 0.82];
      const nextPrints = [];
      const nextSprites = {};
      const urlsToRevoke = [...sim.visitorUrls];
      sim.visitorUrls = [];

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const objUrl = URL.createObjectURL(f);
        sim.visitorUrls.push(objUrl);
        await new Promise((res) => {
          const img = new Image();
          img.onload = () => {
            const maxSide = 1600;
            const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
            const c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(img.width * scale));
            c.height = Math.max(1, Math.round(img.height * scale));
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            texMap.set(objUrl, uploadCanvasTexture(c));

            const baseH = 504 * heights[i % heights.length];
            const hPx = Math.round(baseH / 4) * 4;
            const asp = clamp(img.width / Math.max(1, img.height), 0.68, 1.5);
            let wPx = Math.round((hPx * asp) / 8) * 8;
            wPx = Math.min(wPx, Math.round((1440 * 0.7) / 8) * 8);
            const cleanTitle = f.name.replace(/\.[^.]+$/, '') || `Print ${i + 1}`;
            nextPrints.push({
              no: String(i + 1).padStart(2, '0'),
              title: cleanTitle,
              slug: '',
              price: 3800,
              image: objUrl,
              w: wPx,
              h: hPx,
              gap: 32,
              kx: 0.5,
              ky: 0.5,
              placeholder: '#3a2a3e',
              border: false,
              series: 'Your photos',
              mood: 'As loaded',
              shot: String(new Date().getFullYear()),
              work: 'On this device only',
              notes: ['Your photograph, hung on the ring.', 'It has not been uploaded anywhere', 'and is gone when the page closes.']
            });
            nextSprites[i] = objUrl;
            res();
          };
          img.onerror = res;
          img.src = objUrl;
        });
      }

      if (nextPrints.length > 0) {
        urlsToRevoke.forEach((u) => URL.revokeObjectURL(u));
        printsRef.current = nextPrints;
        setPrints(nextPrints);
        setThumbSprites(nextSprites);
        sim.pos = sim.target = sim.goal = 0;
        sim.vel = 0;
        sim.glides = [];
        closeProject();
        computeLayout(true);
        setCaptionIndex(0);
        toast.success(`Loaded ${nextPrints.length} photo${nextPrints.length === 1 ? '' : 's'} onto the ring`);
      }
    };

    engineRef.current = {
      sim,
      openProject,
      closeProject,
      startSoak,
      stepPrint,
      toggleDark,
      setFrontView,
      loadVisitorFiles
    };

    computeLayout(true);

    let lastObservedW = section.clientWidth || 1280;
    let lastObservedH = section.clientHeight || 720;
    const ro = new ResizeObserver(() => {
      const nw = section.clientWidth || 1280;
      const nh = section.clientHeight || 720;
      if (Math.abs(nw - lastObservedW) <= 1 && Math.abs(nh - lastObservedH) <= 3) return;
      lastObservedW = nw;
      lastObservedH = nh;
      computeLayout(false);
    });
    ro.observe(section);
    if (document.fonts) {
      document.fonts.ready.then(() => computeLayout(false));
    }

    // Input handlers on canvas / section
    const onWheel = (e) => {
      if (e.ctrlKey) return;
      const now = performance.now() / 1000;
      const mult = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? sim.H : 1;
      const rawDx = e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const dx = rawDx * mult;
      const dy = e.deltaY * mult;

      // Keep vertical page scroll unobstructed so user can scroll the website smoothly
      if (!e.shiftKey && Math.abs(dx) <= Math.abs(dy)) return;
      if (Math.abs(dx) < 1) return;

      e.preventDefault();
      if (sim.openState === 'open' || sim.openState === 'opening') {
        closeProject();
        sim.wheelBlockUntil = now + 0.55;
        return;
      }
      if (now < sim.wheelBlockUntil) {
        sim.wheelBlockUntil = now + 0.18;
        return;
      }

      const cur = ((Math.round(sim.target) % printsRef.current.length) + printsRef.current.length) % printsRef.current.length;
      const stepPx = (sim.layout[cur]?.w || 260) + (sim.layout[cur]?.g || 48);
      sim.stiffness = 42;
      sim.target += dx / stepPx;
      wakeLoop();
      clearTimeout(sim.snapTimer);
      sim.snapTimer = setTimeout(() => {
        sim.target = Math.round(sim.target);
        wakeLoop();
      }, 110);
    };

    let activePointerId = null;

    const resetDrag = () => {
      sim.dragging = false;
      sim.dragMode = 'none';
      activePointerId = null;
      setIsGrabbing(false);
    };

    const onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      activePointerId = e.pointerId;
      sim.dragging = true;
      sim.dragMode = 'pending';
      sim.dragStartX = e.clientX;
      sim.dragStartY = e.clientY;
      sim.dragStartTarget = sim.target;
      sim.dragStartTilt = sim.tiltGoalDeg;
      sim.dragStartPan = sim.dragPan;
      sim.dragSamples = [{ x: e.clientX, t: performance.now() / 1000 }];
      setIsGrabbing(true);
      wakeLoop();
    };

    const onPointerMove = (e) => {
      if (!sim.dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      const dx = e.clientX - sim.dragStartX;
      const dy = e.clientY - sim.dragStartY;
      const now = performance.now() / 1000;
      sim.dragSamples.push({ x: e.clientX, t: now });
      if (sim.dragSamples.length > 6) sim.dragSamples.shift();

      const dragThreshold = e.pointerType === 'touch' ? 14 : 6;
      if (sim.dragMode === 'pending' && Math.hypot(dx, dy) > dragThreshold) {
        // On touch devices, vertical swipe must belong cleanly to page scrolling (no tilt lock!)
        if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx) * 1.1) {
          resetDrag();
          return;
        }
        if (sim.openState === 'open' || sim.openState === 'opening') {
          sim.dragMode = 'pan';
        } else {
          sim.dragMode = Math.abs(dx) >= Math.abs(dy) ? 'turn' : 'tilt';
        }
        try {
          if (activePointerId !== null) canvas.setPointerCapture(activePointerId);
        } catch {
          // ignore if capture is unavailable
        }
      }

      if (sim.dragMode === 'turn') {
        const cur = ((Math.round(sim.dragStartTarget) % printsRef.current.length) + printsRef.current.length) % printsRef.current.length;
        const stepPx = (sim.layout[cur]?.w || 260) + (sim.layout[cur]?.g || 48);
        sim.stiffness = 140;
        sim.glides = [];
        sim.target = sim.goal = sim.dragStartTarget - dx / stepPx;
      } else if (sim.dragMode === 'tilt') {
        sim.tiltGoalDeg = clamp(sim.dragStartTilt + dy * 0.28, -78, 84);
      } else if (sim.dragMode === 'pan' && sim.openIdx !== null) {
        const item = sim.layout[sim.openIdx];
        const box = getOpenBox(sim.openIdx);
        const halfW = (item.w * box.zoom) / 2;
        const maxPan = Math.max(0, halfW - (sim.W / 2 - 24));
        const basePan = sim.W / 2 - box.centerX;
        const nextPan = clamp(sim.dragStartPan + dx, basePan - maxPan - sim.W * 0.25, basePan + maxPan + sim.W * 0.25);
        sim.dragPan = nextPan;
      }
    };

    const onPointerUp = (e) => {
      if (!sim.dragging) return;
      const dx = e.clientX - sim.dragStartX;
      const wasMode = sim.dragMode;
      try {
        if (activePointerId !== null && canvas.hasPointerCapture(activePointerId)) {
          canvas.releasePointerCapture(activePointerId);
        }
      } catch {
        // ignore
      }
      resetDrag();

      if (wasMode === 'pending') {
        // Any click/tap on the canvas while open returns to the scrollable 3D ring
        if (sim.openState === 'open' || sim.openState === 'opening') {
          closeProject();
          return;
        }
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const k = (1 - sim.P * sim.P) / Math.max(1, sim.R);
        const lensShiftNdcY = (2 * (0.0714 * sim.H0 * (1 - (1 - Math.cos((sim.tiltDeg * Math.PI) / 180))) * (1 - sim.P))) / sim.H;
        const proj = makePerspective(((sim.fovDeg || 30) * Math.PI) / 180, sim.W / sim.H, 20, 16000, lensShiftNdcY);
        const pRad = ((sim.tiltDeg * Math.PI) / 180) * (1 - sim.P);
        const pan = 0;
        const view = makeLookAt([pan, sim.lift + Math.sin(pRad) * sim.distance, Math.cos(pRad) * sim.distance], [pan, sim.lift, 0]);
        const vp = mulMat4(proj, view);

        let bestIdx = null;
        let bestDist = Infinity;
        for (let i = 0; i < printsRef.current.length; i++) {
          const xCenter = getPrintPxDelta(i);
          const angle = xCenter / sim.R;
          if (Math.cos(angle) < 0.15) continue;
          const item = sim.layout[i];
          const kxL = k * (xCenter - item.w / 2);
          const kxR = k * (xCenter + item.w / 2);
          const xL = k < 1e-6 ? xCenter - item.w / 2 : Math.sin(kxL) / k;
          const zL = k < 1e-6 ? sim.R : sim.R - (2 * Math.sin(kxL * 0.5) * Math.sin(kxL * 0.5)) / k;
          const xR = k < 1e-6 ? xCenter + item.w / 2 : Math.sin(kxR) / k;
          const zR = k < 1e-6 ? sim.R : sim.R - (2 * Math.sin(kxR * 0.5) * Math.sin(kxR * 0.5)) / k;
          const tl = projectPoint(vp, xL, 0, zL, sim.W, sim.H);
          const br = projectPoint(vp, xR, -item.h, zR, sim.W, sim.H);
          if (!tl || !br) continue;
          const minX = Math.min(tl.x, br.x);
          const maxX = Math.max(tl.x, br.x);
          const minY = Math.min(tl.y, br.y);
          const maxY = Math.max(tl.y, br.y);
          if (px >= minX - 10 && px <= maxX + 10 && py >= minY - 10 && py <= maxY + 10) {
            if (tl.w < bestDist) {
              bestDist = tl.w;
              bestIdx = i;
            }
          }
        }
        if (bestIdx !== null) openProject(bestIdx);
        return;
      }

      if (wasMode === 'pan' && (sim.openState === 'open' || sim.openState === 'opening')) {
        // Horizontal swipe on mobile / unzoomed open print smoothly returns to the scrollable ring
        if ((e.pointerType === 'touch' || sim.tier === 'tall') && Math.abs(dx) > 45) {
          closeProject();
        }
        return;
      }

      if (wasMode === 'turn') {
        const cur = ((Math.round(sim.target) % printsRef.current.length) + printsRef.current.length) % printsRef.current.length;
        const stepPx = (sim.layout[cur]?.w || 260) + (sim.layout[cur]?.g || 48);
        const first = sim.dragSamples[0];
        const last = sim.dragSamples[sim.dragSamples.length - 1];
        const dt = first && last ? Math.max(0.016, last.t - first.t) : 0.1;
        const speed = first && last ? -(last.x - first.x) / stepPx / dt : 0;
        sim.stiffness = 38;
        if (Math.abs(speed) > 0.4) {
          const dest = sim.target + speed * 0.28;
          let rounded = Math.round(dest);
          if (speed > 0 && rounded < sim.goal) rounded = Math.ceil(sim.goal);
          if (speed < 0 && rounded > sim.goal) rounded = Math.floor(sim.goal);
          if (Math.abs(rounded - sim.target) < 0.14 * Math.abs(speed)) {
            rounded += Math.sign(speed);
          }
          sim.target = sim.goal = rounded;
        } else {
          sim.target = sim.goal = Math.round(sim.target);
        }
      }
    };

    const onPointerCancel = () => resetDrag();

    const onKeyDown = (e) => {
      if (document.activeElement?.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
      const inSection = section.contains(document.activeElement) || document.activeElement === document.body;
      if (!inSection) return;

      if (e.key === 'Escape') {
        closeProject();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepPrint(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepPrint(-1);
      } else if (e.key === 'ArrowUp' && sim.openState === 'closed') {
        e.preventDefault();
        sim.tiltGoalDeg = clamp(sim.tiltGoalDeg - 12, -78, 84);
        wakeLoop();
      } else if (e.key === 'ArrowDown' && sim.openState === 'closed') {
        e.preventDefault();
        sim.tiltGoalDeg = clamp(sim.tiltGoalDeg + 12, -78, 84);
        wakeLoop();
      } else if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === canvas) {
        e.preventDefault();
        if (sim.openState === 'closed') {
          const n = printsRef.current.length;
          const frontIdx = ((Math.round(sim.pos) % n) + n) % n;
          openProject(frontIdx);
        } else {
          closeProject();
        }
      }
    };

    const onDrop = (e) => {
      e.preventDefault();
      if (e.dataTransfer?.files?.length) loadVisitorFiles(e.dataTransfer.files);
    };
    const onDragOver = (e) => e.preventDefault();
    const onContextLost = (e) => e.preventDefault();
    const onContextRestored = () => window.location.reload();

    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('keydown', onKeyDown);
    section.addEventListener('drop', onDrop);
    section.addEventListener('dragover', onDragOver);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // Pre-allocate uniform locations
    const uBackdrop = {
      res: gl.getUniformLocation(backdropProg, 'uRes'),
      oldPage: gl.getUniformLocation(backdropProg, 'uOldPage'),
      newPage: gl.getUniformLocation(backdropProg, 'uNewPage'),
      oldPageAlpha: gl.getUniformLocation(backdropProg, 'uOldPageAlpha'),
      newPageAlpha: gl.getUniformLocation(backdropProg, 'uNewPageAlpha'),
      dropCenter: gl.getUniformLocation(backdropProg, 'uDropCenter'),
      dropE: gl.getUniformLocation(backdropProg, 'uDropE'),
      dropMaxR: gl.getUniformLocation(backdropProg, 'uDropMaxR'),
      time: gl.getUniformLocation(backdropProg, 'uTime')
    };

    const uPrint = {
      vp: gl.getUniformLocation(printProg, 'uViewProj'),
      res: gl.getUniformLocation(printProg, 'uRes'),
      centerX: gl.getUniformLocation(printProg, 'uCenterX'),
      width: gl.getUniformLocation(printProg, 'uWidth'),
      height: gl.getUniformLocation(printProg, 'uHeight'),
      curvature: gl.getUniformLocation(printProg, 'uCurvature'),
      radius: gl.getUniformLocation(printProg, 'uRadius'),
      sway: gl.getUniformLocation(printProg, 'uSway'),
      flare: gl.getUniformLocation(printProg, 'uFlare'),
      hemLift: gl.getUniformLocation(printProg, 'uHemLift'),
      texA: gl.getUniformLocation(printProg, 'uTexA'),
      texB: gl.getUniformLocation(printProg, 'uTexB'),
      printRoll: gl.getUniformLocation(printProg, 'uPrintRoll'),
      veil: gl.getUniformLocation(printProg, 'uVeil'),
      farSide: gl.getUniformLocation(printProg, 'uFarSide'),
      aspect: gl.getUniformLocation(printProg, 'uAspect'),
      photoAspectA: gl.getUniformLocation(printProg, 'uPhotoAspectA'),
      photoAspectB: gl.getUniformLocation(printProg, 'uPhotoAspectB'),
      keepX: gl.getUniformLocation(printProg, 'uKeepX'),
      keepY: gl.getUniformLocation(printProg, 'uKeepY'),
      hasBorder: gl.getUniformLocation(printProg, 'uHasBorder'),
      screenH: gl.getUniformLocation(printProg, 'uScreenHeightPx'),
      oldPage: gl.getUniformLocation(printProg, 'uOldPage'),
      newPage: gl.getUniformLocation(printProg, 'uNewPage'),
      dropCenter: gl.getUniformLocation(printProg, 'uDropCenter'),
      dropE: gl.getUniformLocation(printProg, 'uDropE'),
      dropMaxR: gl.getUniformLocation(printProg, 'uDropMaxR'),
      time: gl.getUniformLocation(printProg, 'uTime'),
      soakActive: gl.getUniformLocation(printProg, 'uSoakActive'),
      soakE: gl.getUniformLocation(printProg, 'uSoakE'),
      soakElapsed: gl.getUniformLocation(printProg, 'uSoakElapsed'),
      soakOrigin: gl.getUniformLocation(printProg, 'uSoakOrigin'),
      soakNear: gl.getUniformLocation(printProg, 'uSoakNear'),
      soakFar: gl.getUniformLocation(printProg, 'uSoakFar')
    };

    const uRail = {
      vp: gl.getUniformLocation(railProg, 'uViewProj'),
      res: gl.getUniformLocation(railProg, 'uRes'),
      oldPage: gl.getUniformLocation(railProg, 'uOldPage'),
      newPage: gl.getUniformLocation(railProg, 'uNewPage'),
      oldPageAlpha: gl.getUniformLocation(railProg, 'uOldPageAlpha'),
      newPageAlpha: gl.getUniformLocation(railProg, 'uNewPageAlpha'),
      oldDot: gl.getUniformLocation(railProg, 'uOldDot'),
      newDot: gl.getUniformLocation(railProg, 'uNewDot'),
      oldInk: gl.getUniformLocation(railProg, 'uOldInk'),
      newInk: gl.getUniformLocation(railProg, 'uNewInk'),
      dropCenter: gl.getUniformLocation(railProg, 'uDropCenter'),
      dropE: gl.getUniformLocation(railProg, 'uDropE'),
      dropMaxR: gl.getUniformLocation(railProg, 'uDropMaxR'),
      time: gl.getUniformLocation(railProg, 'uTime'),
      veil: gl.getUniformLocation(railProg, 'uVeil')
    };

    let lastTs = performance.now() / 1000;
    let rafId = 0;
    let isSectionVisible = true;
    let railPosArr = new Float32Array(2048);
    let railHintArr = new Float32Array(2048);

    const frame = (nowMs) => {
      rafId = 0;
      if (!isSectionVisible || document.hidden) return;
      const now = nowMs / 1000;
      const frameDt = clamp(now - lastTs, 1 / 240, 1 / 30);
      lastTs = now;
      const subDt = frameDt / 2;

      const list = printsRef.current;
      const n = list.length;

      // Two simulation substeps per frame
      for (let step = 0; step < 2; step++) {
        // Ring goal & spring
        if (reducedMotionRef.current) {
          sim.goal = sim.target;
          sim.pos = sim.goal;
          sim.vel = 0;
          sim.glides = [];
        } else {
          const gFrac = 1 - Math.exp(-5 * subDt);
          sim.goal += (sim.target - sim.goal) * gFrac;
          const k = sim.stiffness;
          const w = Math.sqrt(k);
          const acc = k * (sim.goal - sim.pos) - 2 * w * sim.vel;
          sim.vel += acc * subDt;
          sim.pos += sim.vel * subDt;

          for (let gi = sim.glides.length - 1; gi >= 0; gi--) {
            const g = sim.glides[gi];
            g.elapsed += subDt;
            const t = clamp(g.elapsed / g.dur, 0, 1);
            const nextVal = g.delta * easeStep(t);
            const stepDiff = nextVal - g.cur;
            sim.pos += stepDiff;
            sim.goal += stepDiff;
            sim.target += stepDiff;
            g.cur = nextVal;
            if (t >= 1) sim.glides.splice(gi, 1);
          }
        }

        // Paper & ripple physics
        const curPx = posToPx(sim.pos);
        if (sim.prevRingPx === null) {
          sim.prevRingPx = curPx;
          sim.prevPrevRingPx = curPx;
        }
        const vRing = (curPx - sim.prevRingPx) / subDt;
        const aRing = clamp((curPx - 2 * sim.prevRingPx + sim.prevPrevRingPx) / (subDt * subDt), -30000, 30000);
        const spin = vRing / Math.max(1, sim.R);
        sim.prevPrevRingPx = sim.prevRingPx;
        sim.prevRingPx = curPx;

        if (!reducedMotionRef.current) {
          // Rail ripple spring
          const rw = 2 * Math.PI * 2.4;
          const rAcc = 0.1 * aRing - rw * rw * sim.rippleS - 2 * 0.3 * rw * sim.rippleV;
          sim.rippleV += rAcc * subDt;
          sim.rippleS += sim.rippleV * subDt;
          sim.rippleHead = (sim.rippleHead + 1) % 256;
          sim.rippleHist[sim.rippleHead] = sim.rippleS;

          for (let i = 0; i < n; i++) {
            const ph = sim.layout[i]?.h || sim.H0;
            const paper = sim.papers[i];
            const pw = 2 * Math.PI * Math.sqrt(sim.H0 / ph);
            const sAcc = 0.85 * aRing - pw * pw * paper.sway - 2 * 0.34 * pw * paper.swayV;
            paper.swayV += sAcc * subDt;
            paper.sway = clamp(paper.sway + paper.swayV * subDt, -0.6 * ph, 0.6 * ph);

            const fAcc = spin * spin * sim.R - pw * pw * paper.flare - 2 * 0.7 * pw * paper.flareV;
            paper.flareV += fAcc * subDt;
            paper.flare = clamp(paper.flare + paper.flareV * subDt, 0, 0.8 * ph);
          }
        } else {
          sim.rippleS = 0;
          sim.papers.forEach((p) => { p.sway = 0; p.flare = 0; });
        }

        // Open / close progress P
        if (sim.openState === 'opening' || sim.openState === 'closing') {
          sim.openElapsed += subDt;
          if (sim.openElapsed >= sim.pDelay) {
            sim.pElapsed += subDt;
            const rawT = clamp(sim.pElapsed / sim.pDur, 0, 1);
            const eased = sim.pTarget === 1 ? easeOpen(rawT) : easeClose(rawT);
            sim.P = sim.pStart + (sim.pTarget - sim.pStart) * eased;
            if (rawT >= 1) {
              sim.P = sim.pTarget;
              if (sim.pTarget === 1) {
                sim.openState = 'open';
              } else {
                sim.openState = 'closed';
                sim.openIdx = null;
              }
            }
          }
          // Roll neighbors
          for (let i = 0; i < n; i++) {
            if (sim.openIdx === i) {
              sim.rolls[i] = 0;
              continue;
            }
            const rank = sim.ranks[i] || 1;
            if (sim.openState === 'opening') {
              const t = clamp((sim.openElapsed - rank * 0.04) / (reducedMotionRef.current ? 0.01 : 0.9), 0, 1);
              sim.rolls[i] = easeRollUp(t);
            } else {
              const t = clamp((sim.openElapsed - 0.1 - rank * 0.04) / (reducedMotionRef.current ? 0.01 : 0.85), 0, 1);
              sim.rolls[i] = 1 - easeClose(t);
            }
          }
        } else if (sim.openState === 'open') {
          sim.openElapsed += subDt;
          sim.P = 1;
          for (let i = 0; i < n; i++) sim.rolls[i] = i === sim.openIdx ? 0 : 1;
        } else {
          sim.P = 0;
          for (let i = 0; i < n; i++) sim.rolls[i] = 0;
        }

        // Cascaded veil approaches
        const flat = sim.P * sim.P;
        let veilGoal = 0;
        if (sim.openState === 'opening' || sim.openState === 'open') {
          veilGoal = Math.max(sim.veilMinOpen, smoothstep(0, 1.7, sim.openElapsed));
        } else if (sim.openState === 'closing') {
          veilGoal = clamp(14 * flat, 0, 1);
        }
        const vRate = veilGoal > sim.veilA ? 9 : 2.4;
        const vFrac = 1 - Math.exp(-vRate * subDt);
        sim.veilA += (veilGoal - sim.veilA) * vFrac;
        sim.veilB += (sim.veilA - sim.veilB) * vFrac;

        // Camera springs
        if (reducedMotionRef.current) {
          sim.tiltDeg = sim.tiltGoalSoft = sim.tiltGoalDeg;
          sim.pitch = (sim.tiltDeg * Math.PI) / 180 * (1 - sim.P);
        } else {
          const soft5 = 1 - Math.exp(-5 * subDt);
          sim.tiltGoalSoft += (sim.tiltGoalDeg - sim.tiltGoalSoft) * soft5;
          const tAcc = 25 * (sim.tiltGoalSoft - sim.tiltDeg) - 10 * sim.tiltVel;
          sim.tiltVel += tAcc * subDt;
          sim.tiltDeg += sim.tiltVel * subDt;
          sim.pitch = (sim.tiltDeg * Math.PI) / 180 * (1 - sim.P);
        }

        const pRad = sim.pitch;
        const steep = 1 - Math.cos(pRad);
        const tanHalfFov = Math.tan((((sim.fovDeg || 30) * 0.5) * Math.PI) / 180);
        const box = sim.openIdx !== null ? getOpenBox(sim.openIdx) : { zoom: 1, centerX: sim.W * 0.27, top: sim.H / 2 - sim.H0 / 2 };
        const ringDist = Math.max(
          sim.R + sim.D,
          (2 * sim.R * Math.abs(Math.sin(pRad)) + sim.H0 * Math.cos(pRad)) / (0.92 * 2 * tanHalfFov),
          sim.W < sim.H ? (1.72 * sim.R) / (2 * tanHalfFov * (sim.W / sim.H)) : 0
        );
        const openDist = sim.R + sim.D / box.zoom;
        const distTarget = ringDist * (1 - sim.P) + openDist * sim.P;

        const ringLift = -sim.H0 * (0.546 - 0.322 * steep);
        const openLift = (box.top - sim.H / 2) / box.zoom;
        const liftTarget = ringLift * (1 - sim.P) + openLift * sim.P;

        if (reducedMotionRef.current) {
          sim.lift = sim.liftGoalSoft = liftTarget;
          sim.distance = sim.distGoalSoft = distTarget;
          sim.zoom = sim.zoomGoalSoft = box.zoom;
        } else {
          const soft5 = 1 - Math.exp(-5 * subDt);
          sim.liftGoalSoft += (liftTarget - sim.liftGoalSoft) * soft5;
          const lAcc = 3.2 * 3.2 * (sim.liftGoalSoft - sim.lift) - 2 * 3.2 * sim.liftVel;
          sim.liftVel += lAcc * subDt;
          sim.lift += sim.liftVel * subDt;

          sim.distGoalSoft += (distTarget - sim.distGoalSoft) * soft5;
          const dAcc = 3 * 3 * (sim.distGoalSoft - sim.distance) - 2 * 3 * sim.distVel;
          sim.distVel += dAcc * subDt;
          sim.distance += sim.distVel * subDt;

          sim.zoomGoalSoft += (box.zoom - sim.zoomGoalSoft) * soft5;
          const zAcc = 3.5 * 3.5 * (sim.zoomGoalSoft - sim.zoom) - 2 * 3.5 * sim.zoomVel;
          sim.zoomVel += zAcc * subDt;
          sim.zoom += sim.zoomVel * subDt;
        }
      }

      // Caption follows round(pos) while closed
      if (sim.openState === 'closed') {
        const curCap = ((Math.round(sim.pos) % n) + n) % n;
        if (curCap !== prevCapIdxRef.current) {
          prevCapIdxRef.current = curCap;
          setCaptionIndex(curCap);
          requestAnimationFrame(refreshDomRects);
          if (capTitleRef.current && !reducedMotionRef.current) {
            const anim = capTitleRef.current.animate(
              [{ transform: 'translateY(105%)' }, { transform: 'translateY(0%)' }],
              { duration: 680, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'both' }
            );
            anim.onfinish = () => anim.cancel();
          }
        }
      }

      // Theme drop progress
      let dropE = 0;
      if (sim.dropActive) {
        const dtDrop = now - sim.dropStart;
        const tDrop = clamp(dtDrop / 1.9, 0, 1);
        dropE = easeDrop(tDrop);
        // Liquid radial-gradient clip for ink & muted text elements
        if (tDrop < 1) {
          const oldT = sim.oldTheme;
          const newT = sim.newTheme;
          const sRect = section.getBoundingClientRect();
          section.querySelectorAll('[data-ink-text]').forEach((el) => {
            const r = el.getBoundingClientRect();
            const ex = sim.dropCenter[0] - (r.left - sRect.left);
            const ey = sim.dropCenter[1] - (r.top - sRect.top);
            const cx = r.left - sRect.left + r.width / 2 - sim.dropCenter[0];
            const cy = r.top - sRect.top + r.height / 2 - sim.dropCenter[1];
            const ang = Math.atan2(cy, cx);
            const rad = dropE * sim.dropMaxR * (1 + 0.05 * (1 - dropE) * Math.sin(3 * ang + now * 1.4));
            const isMuted = el.getAttribute('data-ink-text') === 'muted';
            const nCol = isMuted ? newT.muted : newT.ink;
            const oCol = isMuted ? oldT.muted : oldT.ink;
            el.style.backgroundImage = `radial-gradient(circle at ${ex.toFixed(1)}px ${ey.toFixed(1)}px, ${nCol} ${rad.toFixed(1)}px, ${oCol} ${(rad + 1.5).toFixed(1)}px)`;
          });
        } else {
          sim.dropActive = false;
          section.classList.remove('is-dropping');
          section.querySelectorAll('[data-ink-text]').forEach((el) => {
            el.style.backgroundImage = '';
          });
        }
      }

      // Ink-soak update
      let soakE = 0;
      let soakElapsed = 0;
      if (sim.soakActive) {
        soakElapsed = now - sim.soakStart;
        const tSoak = clamp(soakElapsed / (reducedMotionRef.current ? 0.01 : 2.0), 0, 1);
        soakE = easeSoak(tSoak);
        if (tSoak >= 1) {
          sim.soakFromUrl = sim.soakToUrl;
          sim.soakToUrl = null;
          sim.soakActive = false;
          if (sim.soakQueue) {
            const q = sim.soakQueue;
            sim.soakQueue = null;
            startSoak(q.slotIdx, q.nextUrl);
          }
        }
      }

      // Camera matrices
      const flat = sim.P * sim.P;
      const kCurv = (1 - flat) / Math.max(1, sim.R);
      const steep = 1 - Math.cos(sim.pitch);
      const lensShiftPx = 0.0714 * sim.H0 * (1 - steep) * (1 - sim.P);
      const lensShiftNdcY = (2 * lensShiftPx) / sim.H;
      const proj = makePerspective(((sim.fovDeg || 30) * Math.PI) / 180, sim.W / sim.H, 20, 16000, lensShiftNdcY);
      const box = sim.openIdx !== null ? getOpenBox(sim.openIdx) : { zoom: 1, centerX: sim.W * 0.27, top: sim.H / 2 - sim.H0 / 2 };
      const openPan = sim.W / 2 - box.centerX;
      const pan = ((openPan + sim.dragPan) / Math.max(0.2, sim.zoom)) * sim.P;
      const eye = [pan, sim.lift + Math.sin(sim.pitch) * sim.distance, Math.cos(sim.pitch) * sim.distance];
      const view = makeLookAt(eye, [pan, sim.lift, 0]);
      const vp = mulMat4(proj, view);

      // Draw WebGL2 frame
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.frontFace(gl.CW);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // 1. Page backdrop (transparent in dark mode; liquid drop fills in light mode)
      if (sim.oldTheme.pageAlpha > 0 || sim.newTheme.pageAlpha > 0) {
        gl.disable(gl.DEPTH_TEST);
        gl.depthMask(false);
        gl.useProgram(backdropProg);
        gl.bindVertexArray(quadVao);
        gl.uniform2f(uBackdrop.res, sim.W, sim.H);
        gl.uniform3fv(uBackdrop.oldPage, sim.oldTheme.pageRgb);
        gl.uniform3fv(uBackdrop.newPage, sim.newTheme.pageRgb);
        gl.uniform1f(uBackdrop.oldPageAlpha, sim.oldTheme.pageAlpha);
        gl.uniform1f(uBackdrop.newPageAlpha, sim.newTheme.pageAlpha);
        gl.uniform2f(uBackdrop.dropCenter, sim.dropCenter[0], sim.dropCenter[1]);
        gl.uniform1f(uBackdrop.dropE, dropE);
        gl.uniform1f(uBackdrop.dropMaxR, sim.dropMaxR);
        gl.uniform1f(uBackdrop.time, now);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      // 2. Prints
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(printProg);
      gl.bindVertexArray(printVao);
      gl.uniformMatrix4fv(uPrint.vp, false, vp);
      gl.uniform2f(uPrint.res, sim.W, sim.H);
      gl.uniform1f(uPrint.curvature, kCurv);
      gl.uniform1f(uPrint.radius, sim.R);
      gl.uniform1f(uPrint.veil, sim.veilB);
      gl.uniform3fv(uPrint.oldPage, sim.oldTheme.pageRgb);
      gl.uniform3fv(uPrint.newPage, sim.newTheme.pageRgb);
      gl.uniform2f(uPrint.dropCenter, sim.dropCenter[0], sim.dropCenter[1]);
      gl.uniform1f(uPrint.dropE, dropE);
      gl.uniform1f(uPrint.dropMaxR, sim.dropMaxR);
      gl.uniform1f(uPrint.time, now);

      // Precompute screen bounding boxes for number occlusion
      const screenBounds = [];
      for (let i = 0; i < n; i++) {
        const p = list[i];
        const it = sim.layout[i];
        const paper = sim.papers[i];
        const xCenter = getPrintPxDelta(i);
        const angle = xCenter / sim.R;
        const farSide = smoothstep(0, 1, (Math.abs(angle) - Math.PI / 2) / (0.35 * Math.PI));
        const effRoll = Math.max(sim.rolls[i] || 0, sim.veilB * farSide);

        const drawnSway = 0.2 * it.h * Math.tanh(paper.sway / (0.2 * it.h));
        const drawnFlare = 0.34 * it.h * Math.tanh(paper.flare / (0.34 * it.h));
        const hemLift = ((drawnSway * drawnSway + drawnFlare * drawnFlare) / (2 * it.h)) * 0.7;

        const ptL = projectPoint(vp, kCurv < 1e-6 ? xCenter - it.w / 2 : Math.sin(kCurv * (xCenter - it.w / 2)) / kCurv, 0, kCurv < 1e-6 ? sim.R : sim.R - 2 * Math.pow(Math.sin(kCurv * (xCenter - it.w / 2) * 0.5), 2) / kCurv, sim.W, sim.H);
        const ptR = projectPoint(vp, kCurv < 1e-6 ? xCenter + it.w / 2 : Math.sin(kCurv * (xCenter + it.w / 2)) / kCurv, -it.h, kCurv < 1e-6 ? sim.R : sim.R - 2 * Math.pow(Math.sin(kCurv * (xCenter + it.w / 2) * 0.5), 2) / kCurv, sim.W, sim.H);
        if (ptL && ptR) {
          screenBounds.push({
            idx: i,
            minX: Math.min(ptL.x, ptR.x),
            maxX: Math.max(ptL.x, ptR.x),
            minY: Math.min(ptL.y, ptR.y),
            maxY: Math.max(ptL.y, ptR.y),
            cosA: Math.cos(angle),
            depth: (ptL.w + ptR.w) * 0.5
          });
        }

        if (effRoll >= 0.993) continue;

        const texEntryA = (sim.openIdx === i && sim.soakFromUrl ? texMap.get(sim.soakFromUrl) : texMap.get(p.image)) || placeholderTextures[i];
        const texEntryB = (sim.openIdx === i && sim.soakToUrl ? texMap.get(sim.soakToUrl) : texEntryA) || texEntryA;

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texEntryA.tex);
        gl.uniform1i(uPrint.texA, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, texEntryB.tex);
        gl.uniform1i(uPrint.texB, 1);

        gl.uniform1f(uPrint.centerX, xCenter);
        gl.uniform1f(uPrint.width, it.w);
        gl.uniform1f(uPrint.height, it.h);
        gl.uniform1f(uPrint.sway, drawnSway);
        gl.uniform1f(uPrint.flare, drawnFlare);
        gl.uniform1f(uPrint.hemLift, hemLift);
        gl.uniform1f(uPrint.printRoll, sim.rolls[i] || 0);
        gl.uniform1f(uPrint.farSide, farSide);
        gl.uniform1f(uPrint.aspect, it.w / it.h);
        gl.uniform1f(uPrint.photoAspectA, texEntryA.aspect);
        gl.uniform1f(uPrint.photoAspectB, texEntryB.aspect);
        gl.uniform1f(uPrint.keepX, p.kx);
        gl.uniform1f(uPrint.keepY, p.ky);
        gl.uniform1f(uPrint.hasBorder, p.border ? 1 : 0);
        gl.uniform1f(uPrint.screenH, it.h * (sim.openIdx === i ? sim.zoom : 1));

        // Soak shader uniforms for open print
        if (sim.openIdx === i && sim.soakActive) {
          const thumbW = sim.tier === 'tall' ? (sim.W <= 560 ? 52 : 60) : sim.tier === 'short' ? 48 : sim.W >= 2100 ? 120 : 72;
          const thumbH = Math.round(thumbW * 0.75);
          const thumbGap = sim.tier === 'tall' ? (sim.W <= 560 ? 7 : 8) : sim.tier === 'short' ? 6 : sim.W >= 2100 ? 18 : 12;
          const padTop = sim.tier === 'wide' ? 16 : 8;
          const ox = (sim.soakSlot * (thumbW + thumbGap) + thumbW / 2) / Math.max(0.2, box.zoom) / it.h;
          const oy = 1 + (padTop + thumbH / 2) / Math.max(0.2, box.zoom) / it.h;
          const pAsp = it.w / it.h;
          const dCorners = [
            Math.hypot(0 - ox, 0 - oy),
            Math.hypot(pAsp - ox, 0 - oy),
            Math.hypot(0 - ox, 1 - oy),
            Math.hypot(pAsp - ox, 1 - oy)
          ];
          const nearest = ox >= 0 && ox <= pAsp && oy >= 0 && oy <= 1 ? 0 : Math.min(...dCorners);
          const farthest = Math.max(...dCorners);
          gl.uniform1f(uPrint.soakActive, 1);
          gl.uniform1f(uPrint.soakE, soakE);
          gl.uniform1f(uPrint.soakElapsed, soakElapsed);
          gl.uniform2f(uPrint.soakOrigin, ox, oy);
          gl.uniform1f(uPrint.soakNear, nearest);
          gl.uniform1f(uPrint.soakFar, farthest);
        } else {
          gl.uniform1f(uPrint.soakActive, 0);
        }

        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }

      // 3. Rail dots & center marker (zero-GC pre-allocated typed arrays)
      const dotSize = 6.6 * sim.U;
      const dotRadius = dotSize * 0.5;
      const dotCenterY = 12.5 * sim.U;

      // Estimate max floats needed (dots + 4-strip hollow marker)
      let estFloats = 96;
      for (let i = 0; i < n; i++) {
        const it = sim.layout[i];
        const nextIt = sim.layout[(i + 1) % n];
        const dist = it.w / 2 + it.g + nextIt.w / 2;
        estFloats += Math.max(1, Math.round(dist / (16 * sim.U))) * 30 * 3;
      }
      if (railPosArr.length < estFloats) {
        railPosArr = new Float32Array(estFloats + 512);
        railHintArr = new Float32Array(estFloats + 512);
      }
      let pPtr = 0;

      for (let i = 0; i < n; i++) {
        const it = sim.layout[i];
        const nextIt = sim.layout[(i + 1) % n];
        const dist = it.w / 2 + it.g + nextIt.w / 2;
        const countDots = Math.max(1, Math.round(dist / (16 * sim.U)));
        const baseOffset = getPrintPxDelta(i);

        for (let d = 0; d < countDots; d++) {
          const xRail = baseOffset + (d / countDots) * dist;
          const angle = xRail / sim.R;
          const farSide = smoothstep(0, 1, (Math.abs(angle) - Math.PI / 2) / (0.35 * Math.PI));
          const delaySteps = Math.min(255, Math.round(((Math.abs(angle) / Math.PI) * 0.5) / subDt));
          const rVal = sim.rippleHist[(sim.rippleHead - delaySteps + 256) % 256];
          const shear = Math.tanh(rVal) * 0.9 * 0.6 * dotSize;

          let cx, cz, nx, nz;
          if (kCurv < 1e-6) {
            cx = xRail; cz = sim.R; nx = 0; nz = 1;
          } else {
            const kx = kCurv * xRail;
            cx = Math.sin(kx) / kCurv;
            cz = sim.R - (2 * Math.sin(kx * 0.5) * Math.sin(kx * 0.5)) / kCurv;
            nx = Math.sin(kx);
            nz = Math.cos(kx);
          }
          // Tangent along rail: (nz, 0, -nx)
          for (let s = 0; s < 10; s++) {
            const a0 = (s / 10) * Math.PI * 2;
            const a1 = ((s + 1) / 10) * Math.PI * 2;
            const lx0 = Math.cos(a0) * dotRadius + (Math.sin(a0) > 0 ? shear * Math.sin(a0) : 0);
            const ly0 = Math.sin(a0) * dotRadius;
            const lx1 = Math.cos(a1) * dotRadius + (Math.sin(a1) > 0 ? shear * Math.sin(a1) : 0);
            const ly1 = Math.sin(a1) * dotRadius;

            railPosArr[pPtr] = cx; railPosArr[pPtr + 1] = dotCenterY; railPosArr[pPtr + 2] = cz;
            railPosArr[pPtr + 3] = cx + nz * lx1; railPosArr[pPtr + 4] = dotCenterY + ly1; railPosArr[pPtr + 5] = cz - nx * lx1;
            railPosArr[pPtr + 6] = cx + nz * lx0; railPosArr[pPtr + 7] = dotCenterY + ly0; railPosArr[pPtr + 8] = cz - nx * lx0;
            railHintArr[pPtr] = farSide; railHintArr[pPtr + 1] = 1; railHintArr[pPtr + 2] = 0;
            railHintArr[pPtr + 3] = farSide; railHintArr[pPtr + 4] = 1; railHintArr[pPtr + 5] = 0;
            railHintArr[pPtr + 6] = farSide; railHintArr[pPtr + 7] = 1; railHintArr[pPtr + 8] = 0;
            pPtr += 9;
          }
        }
      }

      // Hollow center marker (4 border strips so center remains transparent)
      const mh = 8 * sim.U;
      const mi = 8 * sim.U - 3.5 * sim.U;
      const mZOuter = sim.R + 1.5;
      const pushRect = (x0, y0, x1, y1, zPos, kindVal) => {
        railPosArr[pPtr] = x0; railPosArr[pPtr + 1] = y1; railPosArr[pPtr + 2] = zPos;
        railPosArr[pPtr + 3] = x1; railPosArr[pPtr + 4] = y1; railPosArr[pPtr + 5] = zPos;
        railPosArr[pPtr + 6] = x1; railPosArr[pPtr + 7] = y0; railPosArr[pPtr + 8] = zPos;
        railPosArr[pPtr + 9] = x0; railPosArr[pPtr + 10] = y1; railPosArr[pPtr + 11] = zPos;
        railPosArr[pPtr + 12] = x1; railPosArr[pPtr + 13] = y0; railPosArr[pPtr + 14] = zPos;
        railPosArr[pPtr + 15] = x0; railPosArr[pPtr + 16] = y0; railPosArr[pPtr + 17] = zPos;
        for (let k = 0; k < 18; k += 3) {
          railHintArr[pPtr + k] = 0;
          railHintArr[pPtr + k + 1] = kindVal;
          railHintArr[pPtr + k + 2] = 0;
        }
        pPtr += 18;
      };
      pushRect(-mh, dotCenterY + mi, mh, dotCenterY + mh, mZOuter, 0);
      pushRect(-mh, dotCenterY - mh, mh, dotCenterY - mi, mZOuter, 0);
      pushRect(-mh, dotCenterY - mi, -mi, dotCenterY + mi, mZOuter, 0);
      pushRect(mi, dotCenterY - mi, mh, dotCenterY + mi, mZOuter, 0);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(railProg);
      gl.bindVertexArray(railVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, railPosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, railPosArr.subarray(0, pPtr), gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, railHintBuf);
      gl.bufferData(gl.ARRAY_BUFFER, railHintArr.subarray(0, pPtr), gl.DYNAMIC_DRAW);
      gl.uniformMatrix4fv(uRail.vp, false, vp);
      gl.uniform2f(uRail.res, sim.W, sim.H);
      gl.uniform3fv(uRail.oldPage, sim.oldTheme.pageRgb);
      gl.uniform3fv(uRail.newPage, sim.newTheme.pageRgb);
      gl.uniform1f(uRail.oldPageAlpha, sim.oldTheme.pageAlpha);
      gl.uniform1f(uRail.newPageAlpha, sim.newTheme.pageAlpha);
      gl.uniform3fv(uRail.oldDot, sim.oldTheme.dotRgb);
      gl.uniform3fv(uRail.newDot, sim.newTheme.dotRgb);
      gl.uniform3fv(uRail.oldInk, sim.oldTheme.inkRgb);
      gl.uniform3fv(uRail.newInk, sim.newTheme.inkRgb);
      gl.uniform2f(uRail.dropCenter, sim.dropCenter[0], sim.dropCenter[1]);
      gl.uniform1f(uRail.dropE, dropE);
      gl.uniform1f(uRail.dropMaxR, sim.dropMaxR);
      gl.uniform1f(uRail.time, now);
      gl.uniform1f(uRail.veil, sim.veilB);
      gl.drawArrays(gl.TRIANGLES, 0, pPtr / 3);
      gl.disable(gl.BLEND);

      // 4. Update DOM numbers overlay (using cached avoidRects — zero forced reflow)
      const avoidRects = sim.cachedAvoidRects;
      const frontIdx = ((Math.round(sim.pos) % n) + n) % n;

      for (let i = 0; i < n; i++) {
        const el = numbersRef.current[i];
        if (!el) continue;
        const it = sim.layout[i];
        const xCenter = getPrintPxDelta(i);
        const angle = xCenter / sim.R;
        const leadX = xCenter - it.w / 2 + 8 * sim.U;
        const ax = kCurv < 1e-6 ? leadX : Math.sin(kCurv * leadX) / kCurv;
        const az = kCurv < 1e-6 ? sim.R : sim.R - (2 * Math.sin(kCurv * leadX * 0.5) * Math.sin(kCurv * leadX * 0.5)) / kCurv;
        const pt = projectPoint(vp, ax, 30 * sim.U, az, sim.W, sim.H);

        if (!pt || pt.x < 8 || pt.x > sim.W - 28 || pt.y < 14 || pt.y > sim.H - 12) {
          el.style.opacity = '0';
          continue;
        }
        const drawY = pt.y - 8;
        const overlapsUi = avoidRects.some((ar) => pt.x >= ar.l && pt.x <= ar.r && drawY >= ar.t && drawY <= ar.b);
        if (overlapsUi) {
          el.style.opacity = '0';
          continue;
        }

        let targetHidden = 0;
        for (const sb of screenBounds) {
          if (sb.idx === i) continue;
          const depthDiff = pt.w - sb.depth;
          if (depthDiff <= 4) continue;
          const dxIn = Math.min(pt.x - sb.minX, sb.maxX - pt.x);
          const dyIn = Math.min(drawY - sb.minY, sb.maxY - drawY);
          const inside = Math.min(dxIn, dyIn);
          if (inside > -6) {
            const occ =
              smoothstep(0, 16, inside + 6) *
              clamp((sb.cosA - 0.08) / 0.3, 0, 1) *
              clamp((depthDiff - 4) / 60, 0, 1);
            if (occ > targetHidden) targetHidden = occ;
          }
        }
        sim.hiddenArr[i] += (targetHidden - sim.hiddenArr[i]) * (1 - Math.exp(-11 * frameDt));

        const roll = sim.rolls[i] || 0;
        const op = (0.28 + 0.72 * smoothstep(0, 0.7, Math.cos(angle * (1 - flat)) + 0.2)) * (1 - roll) * (1 - sim.hiddenArr[i]);
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${drawY.toFixed(1)}px, 0)`;
        if (i === frontIdx && sim.openState === 'closed') el.classList.add('is-front');
        else el.classList.remove('is-front');
      }

      // 5. Position open project thumbnail row below print's bottom-left
      if (thumbsWrapRef.current && sim.openIdx !== null) {
        const it = sim.layout[sim.openIdx];
        const xCenter = getPrintPxDelta(sim.openIdx);
        const blX = kCurv < 1e-6 ? xCenter - it.w / 2 : Math.sin(kCurv * (xCenter - it.w / 2)) / kCurv;
        const blZ = kCurv < 1e-6 ? sim.R : sim.R - (2 * Math.sin(kCurv * (xCenter - it.w / 2) * 0.5) * Math.sin(kCurv * (xCenter - it.w / 2) * 0.5)) / kCurv;
        const blPt = projectPoint(vp, blX, -it.h, blZ, sim.W, sim.H);
        if (blPt) {
          const pad = sim.tier === 'wide' ? 16 : 8;
          const rowW = sim.cachedThumbRowW;
          const maxLeft = sim.tier === 'short' ? sim.W * 0.47 - rowW - 10 : sim.W - rowW - 12;
          const clampedX = clamp(blPt.x, 12, Math.max(12, maxLeft));
          const thumbH = sim.cachedThumbH;
          const maxThumbY = sim.tier === 'tall' && sim.cachedHeadingTop !== null
            ? sim.cachedHeadingTop - thumbH - 8
            : sim.H - thumbH - 12;
          const clampedY = clamp(blPt.y + pad, 68, Math.max(68, maxThumbY));
          thumbsWrapRef.current.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
        }
      }

      // Smart idle sleep when all physics, springs, and transitions have settled
      let paperEnergy = 0;
      for (let i = 0; i < n; i++) {
        const p = sim.papers[i];
        paperEnergy += Math.abs(p.sway) + Math.abs(p.swayV) + Math.abs(p.flare) + Math.abs(p.flareV);
      }
      const isSettled =
        !sim.dragging &&
        sim.glides.length === 0 &&
        !sim.dropActive &&
        !sim.soakActive &&
        (sim.openState === 'closed' || sim.openState === 'open') &&
        Math.abs(sim.vel) < 0.0005 &&
        Math.abs(sim.target - sim.pos) < 0.0005 &&
        Math.abs(sim.tiltVel) < 0.001 &&
        Math.abs(sim.tiltGoalDeg - sim.tiltDeg) < 0.01 &&
        Math.abs(sim.liftVel) < 0.01 &&
        Math.abs(sim.distVel) < 0.01 &&
        Math.abs(sim.zoomVel) < 0.001 &&
        Math.abs(sim.rippleS) < 0.0005 &&
        Math.abs(sim.rippleV) < 0.001 &&
        paperEnergy < 0.01;

      if (!isSettled && isSectionVisible && !document.hidden) {
        rafId = requestAnimationFrame(frame);
      }
    };

    wakeLoop = () => {
      if (!isSectionVisible || document.hidden || rafId) return;
      lastTs = performance.now() / 1000;
      rafId = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isSectionVisible = entries[0]?.isIntersecting ?? true;
        if (isSectionVisible) {
          wakeLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01, rootMargin: '120px 0px' }
    );
    io.observe(section);

    const onVisChange = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && isSectionVisible) {
        wakeLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    wakeLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
      ro.disconnect();
      if (openTimerId) clearTimeout(openTimerId);
      clearTimeout(sim.snapTimer);
      clearTimeout(sim.hoverTimer);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('keydown', onKeyDown);
      section.removeEventListener('drop', onDrop);
      section.removeEventListener('dragover', onDragOver);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      sim.visitorUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const currentPrint = prints[openIndex !== null ? openIndex : captionIndex] || prints[START_INDEX];
  const activeThumbIndices = openIndex !== null
    ? [0, 1, 2, 3].map((k) => (openIndex + k) % prints.length)
    : [];

  const handleAddOpenPrint = () => {
    if (!currentPrint) return;
    const found = products.find((p) => p.slug === currentPrint.slug || p.name.toLowerCase() === currentPrint.title.toLowerCase()) || {
      _id: currentPrint.slug || `ring-${currentPrint.no}`,
      name: currentPrint.title,
      slug: currentPrint.slug || 'velvet-oud',
      price: currentPrint.price || 4200,
      comparePrice: Math.round((currentPrint.price || 4200) * 1.12),
      stock: 15,
      unit: '50 ml',
      images: [currentPrint.image]
    };
    add(found, 1);
  };

  return (
    <section
      ref={sectionRef}
      data-reveal="left"
      aria-label="3D Fragrance Archive Ring"
      className={`pr-section ${isDark ? '' : 'is-light'} ${openIndex !== null ? 'is-project-open' : ''}`}
    >
      {/* 1. WebGL2 Canvas */}
      {!webglError ? (
        <canvas
          ref={canvasRef}
          tabIndex={0}
          aria-label="A ring of perfume prints. Left and right arrows turn it, up and down tilt it, Enter opens the front bottle."
          className={`pr-canvas ${isGrabbing ? 'is-grabbing' : ''}`}
        />
      ) : (
        <p className="grid h-full place-items-center p-6 text-center normal-case">
          These prints need WebGL2. Please open the page in a current browser.
        </p>
      )}

      {/* 2. Projected print numbers layer */}
      <div className="pr-numbers" aria-hidden="true">
        {prints.map((p, i) => (
          <span
            key={p.no + i}
            ref={(el) => (numbersRef.current[i] = el)}
            data-ink-text={i === captionIndex ? 'ink' : 'muted'}
            className="pr-num"
          >
            {p.no}
          </span>
        ))}
      </div>

      {/* 3. Open Project overlay */}
      <div
        ref={projectRef}
        inert={openIndex === null ? '' : undefined}
        className={`pr-project ${openIndex !== null ? 'is-open' : ''}`}
      >
        <div className="pr-projHeading">
          <span className="pr-lineMask">
            <span className="pr-lineInner pr-projNo" data-ink-text="muted">
              NO {currentPrint.no} / {String(prints.length).padStart(2, '0')}
            </span>
          </span>
          <span className="pr-lineMask">
            <span className="pr-lineInner pr-projTitle" data-ink-text="ink">
              {currentPrint.title}
            </span>
          </span>
        </div>

        <div className="pr-facts">
          <span className="pr-lineMask"><span className="pr-lineInner pr-factLabel" data-ink-text="muted">SERIES</span></span>
          <span className="pr-lineMask"><span className="pr-lineInner pr-factVal" data-ink-text="ink">{currentPrint.series}</span></span>

          <span className="pr-lineMask"><span className="pr-lineInner pr-factLabel" data-ink-text="muted">MOOD</span></span>
          <span className="pr-lineMask"><span className="pr-lineInner pr-factVal" data-ink-text="ink">{currentPrint.mood}</span></span>

          <span className="pr-lineMask"><span className="pr-lineInner pr-factLabel" data-ink-text="muted">BATCH</span></span>
          <span className="pr-lineMask"><span className="pr-lineInner pr-factVal" data-ink-text="ink">{currentPrint.shot || String(2026 - ((openIndex ?? 0) % 3))}</span></span>

          <span className="pr-lineMask"><span className="pr-lineInner pr-factLabel" data-ink-text="muted">CRAFT</span></span>
          <span className="pr-lineMask"><span className="pr-lineInner pr-factVal" data-ink-text="ink">{currentPrint.work || 'Small-batch extraits'}</span></span>
        </div>

        <div className="pr-note">
          {(currentPrint.notes || []).map((line, li) => (
            <span key={li} className="pr-lineMask">
              <span className="pr-lineInner pr-noteLine" data-ink-text="ink">
                {line}
              </span>
            </span>
          ))}
        </div>

        <div className="pr-projActions">
          <button
            type="button"
            onClick={() => engineRef.current?.closeProject()}
            className="pr-backBtn"
            data-ink-text="ink"
          >
            <ArrowLeft size={14} /> RETURN TO RING
          </button>
          <button
            type="button"
            onClick={handleAddOpenPrint}
            className="pr-bagBtn"
            data-ink-text="muted"
          >
            ADD TO BAG · {taka(currentPrint.price || 3900)}
          </button>
          {currentPrint.slug && (
            <Link
              to={`/product/${currentPrint.slug}`}
              className="pr-viewBtn"
              data-ink-text="muted"
            >
              DETAILS
            </Link>
          )}
        </div>
      </div>

      {/* 4. 4 Thumbnails row */}
      <div
        ref={thumbsWrapRef}
        inert={openIndex === null ? '' : undefined}
        className="pr-thumbs"
      >
        {activeThumbIndices.map((pIdx, slot) => {
          const tp = prints[pIdx];
          return (
            <button
              key={`${pIdx}-${slot}`}
              ref={(el) => (thumbBtnRefs.current[slot] = el)}
              type="button"
              aria-label={`Preview ${tp.title}`}
              className={`pr-thumbBtn ${wantedSlot === slot ? 'is-wanted' : ''}`}
              style={{
                backgroundImage: `url("${thumbSprites[pIdx] || tp.image}")`,
                backgroundSize: 'cover',
                backgroundPosition: `${tp.kx * 100}% ${clamp(0.7 * tp.ky, 0, 1) * 100}%`
              }}
              onMouseEnter={() => {
                const eng = engineRef.current;
                if (!eng) return;
                clearTimeout(eng.sim.hoverTimer);
                eng.sim.hoverTimer = setTimeout(() => {
                  eng.startSoak(slot, tp.image);
                }, 60);
              }}
              onMouseLeave={() => {
                const eng = engineRef.current;
                if (eng) clearTimeout(eng.sim.hoverTimer);
              }}
              onClick={() => {
                const eng = engineRef.current;
                if (!eng) return;
                clearTimeout(eng.sim.hoverTimer);
                eng.startSoak(slot, tp.image);
              }}
            />
          );
        })}
      </div>

      {/* 5. Wordmark */}
      <h2 ref={wordmarkRef} className="pr-wordmark" data-ink-text="ink">
        ZAYBOR
      </h2>

      {/* 6. Top-right controls */}
      <div ref={controlsRef} className="pr-controls">
        <button
          ref={darkBtnRef}
          type="button"
          onClick={() => engineRef.current?.toggleDark()}
          data-ink-text="ink"
        >
          {isDark ? 'LIGHT' : 'DARK'}
        </button>
        <button
          type="button"
          onClick={() => engineRef.current?.setFrontView()}
          data-ink-text="ink"
        >
          FRONT VIEW
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          data-ink-text="ink"
        >
          LOAD PHOTOS
        </button>
      </div>

      {/* 6b. Bottom-left mobile/desktop step controls */}
      <div className="pr-ringNav" aria-label="Turn fragrance ring">
        <button
          type="button"
          onClick={() => engineRef.current?.stepPrint(-1)}
          aria-label="Previous fragrance"
          className="pr-navBtn"
          data-ink-text="ink"
        >
          <ChevronLeft size={14} /> <span className="pr-navLabel">PREV</span>
        </button>
        <button
          type="button"
          onClick={() => engineRef.current?.stepPrint(1)}
          aria-label="Next fragrance"
          className="pr-navBtn"
          data-ink-text="ink"
        >
          <span className="pr-navLabel">NEXT</span> <ChevronRight size={14} />
        </button>
      </div>

      {/* 7. Bottom-right caption */}
      <div ref={captionRef} className="pr-caption">
        <span className="pr-capCount" data-ink-text="ink">
          {String(captionIndex + 1).padStart(2, '0')} / {String(prints.length).padStart(2, '0')}
        </span>
        <span className="pr-capTitleMask">
          <span ref={capTitleRef} className="pr-capTitle" data-ink-text="ink">
            {prints[captionIndex]?.title}
          </span>
        </span>
      </div>

      {/* 8. Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        tabIndex={-1}
        className="pr-fileInput"
        onChange={(e) => {
          if (e.target.files?.length) engineRef.current?.loadVisitorFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </section>
  );
}
