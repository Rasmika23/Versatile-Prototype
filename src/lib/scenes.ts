/**
 * Bespoke SVG scenes standing in for photography until the client supplies originals.
 * Deterministic (seeded), dependency-free, and rendered at build time, so they never
 * produce broken image links or layout shift.
 */
import type { SceneKind, SceneTone } from '../data/prototype';

interface Palette {
  skyTop: string; skyBot: string; sun: string; sunGlow: number;
  sea1: string; sea2: string; far: string; mid: string; near: string; ground: string;
  palm: string; sand: string; haze: string; glow: string; roof: string; wall: string;
}

const PALETTES: Record<SceneTone, Palette> = {
  day: {
    skyTop: '#E6D6B4', skyBot: '#F6ECD8', sun: '#F3C680', sunGlow: 0.55,
    sea1: '#8DB0A6', sea2: '#4D7B70', far: '#AFC2A6', mid: '#73957B', near: '#416C54', ground: '#2C4E3E',
    palm: '#1C392C', sand: '#EBD8B4', haze: '#F8F3E9', glow: '#FFF3DA', roof: '#B8623A', wall: '#F4EBDB',
  },
  dusk: {
    skyTop: '#B97858', skyBot: '#F0C9A0', sun: '#FCE9C8', sunGlow: 0.75,
    sea1: '#93897E', sea2: '#4C5552', far: '#A98872', mid: '#7A6352', near: '#4E4237', ground: '#302C26',
    palm: '#1F1C18', sand: '#D6AE88', haze: '#F3D6B4', glow: '#FFD9A0', roof: '#7E3E22', wall: '#E5C9A6',
  },
  mist: {
    skyTop: '#DCDCD2', skyBot: '#F6F2E8', sun: '#FFFFFF', sunGlow: 0.6,
    sea1: '#B9C7BF', sea2: '#8EA49B', far: '#CDD5C6', mid: '#A8B8A3', near: '#7F9780', ground: '#5A7360',
    palm: '#3D5646', sand: '#E9E0CD', haze: '#F8F3E9', glow: '#FFFFFF', roof: '#A0705A', wall: '#F2EDE2',
  },
  jungle: {
    skyTop: '#16322A', skyBot: '#2F5B48', sun: '#E9D9B4', sunGlow: 0.35,
    sea1: '#2C5A4A', sea2: '#14302A', far: '#35624F', mid: '#264F3F', near: '#1A3D30', ground: '#112A21',
    palm: '#0B1D16', sand: '#3B604D', haze: '#2F5B48', glow: '#F2D9A2', roof: '#5E3A26', wall: '#D9CDB4',
  },
};

/* ── seeded random ── */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: string) {
  let a = hash(seed);
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (n: number) => Math.round(n * 10) / 10;

/* ── primitives ── */
/** Smooth ridge line through seeded points, closed to the bottom of the frame. */
function ridge(W: number, H: number, y0: number, amp: number, fill: string, rand: () => number, steps = 5, extra = '') {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) pts.push([(-0.08 + (1.16 * i) / steps) * W, y0 + (rand() - 0.5) * amp]);
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  d += ` L${r1(W * 1.1)} ${H + 2} L${r1(-W * 0.1)} ${H + 2}Z`;
  return { d, path: `<path d="${d}" fill="${fill}" ${extra}/>`, pts };
}

/** Coconut palm silhouette. */
function palm(x: number, base: number, h: number, lean: number, color: string, rand: () => number) {
  const tx = x + lean, ty = base - h;
  const w = Math.max(2, h * 0.028);
  let s = `<path d="M${r1(x)} ${r1(base)} Q${r1(x + lean * 0.15)} ${r1(base - h * 0.55)} ${r1(tx)} ${r1(ty)}" stroke="${color}" stroke-width="${r1(w)}" fill="none" stroke-linecap="round"/>`;
  const fronds = 9;
  for (let i = 0; i < fronds; i++) {
    const a = (-170 + (160 * i) / (fronds - 1) + (rand() - 0.5) * 14) * (Math.PI / 180);
    const L = h * (0.3 + rand() * 0.12);
    const ex = tx + Math.cos(a) * L;
    const ey = ty + Math.sin(a) * L * 0.55 + L * 0.42;
    const cx = tx + Math.cos(a) * L * 0.55;
    const cy = ty + Math.sin(a) * L * 0.55 - L * 0.12;
    s += `<path d="M${r1(tx)} ${r1(ty)} Q${r1(cx)} ${r1(cy)} ${r1(ex)} ${r1(ey)}" stroke="${color}" stroke-width="${r1(w * 1.9)}" fill="none" stroke-linecap="round"/>`;
    // leaflets give each frond a feathered edge
    for (let k = 1; k <= 4; k++) {
      const t = k / 5;
      const px = (1 - t) * (1 - t) * tx + 2 * (1 - t) * t * cx + t * t * ex;
      const py = (1 - t) * (1 - t) * ty + 2 * (1 - t) * t * cy + t * t * ey;
      const ll = L * 0.16 * (1 - t * 0.5);
      s += `<path d="M${r1(px)} ${r1(py)} l${r1(Math.cos(a + 1.2) * ll)} ${r1(Math.abs(Math.sin(a + 1.2)) * ll + ll * 0.6)} M${r1(px)} ${r1(py)} l${r1(Math.cos(a - 1.2) * ll)} ${r1(Math.abs(Math.sin(a - 1.2)) * ll + ll * 0.6)}" stroke="${color}" stroke-width="${r1(w * 0.7)}" stroke-linecap="round"/>`;
    }
  }
  s += `<circle cx="${r1(tx)}" cy="${r1(ty + w)}" r="${r1(w * 1.6)}" fill="${color}"/>`;
  return s;
}

function shimmer(W: number, y0: number, y1: number, x: number, color: string, rand: () => number, n = 14) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const y = y0 + (y1 - y0) * t * t;
    const len = W * (0.02 + t * 0.12) * (0.6 + rand() * 0.8);
    const xx = x + (rand() - 0.5) * W * (0.05 + t * 0.3);
    s += `<rect x="${r1(xx - len / 2)}" y="${r1(y)}" width="${r1(len)}" height="${r1(1.5 + t * 3)}" rx="2" fill="${color}" opacity="${r1(0.25 + 0.45 * (1 - t)) }"/>`;
  }
  return s;
}

export function renderScene(kind: SceneKind, tone: SceneTone, W: number, H: number, seed: string): string {
  const P = PALETTES[tone];
  const rand = rng(`${seed}-${kind}-${tone}`);
  const id = `s${hash(seed + kind + tone + W).toString(36)}`;
  const defs = `<defs>
    <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.skyTop}"/><stop offset="1" stop-color="${P.skyBot}"/></linearGradient>
    <linearGradient id="${id}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sea1}"/><stop offset="1" stop-color="${P.sea2}"/></linearGradient>
    <radialGradient id="${id}glow"><stop offset="0" stop-color="${P.glow}" stop-opacity="${P.sunGlow}"/><stop offset="1" stop-color="${P.glow}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset="1" stop-color="${P.haze}" stop-opacity=".55"/></linearGradient>
    <radialGradient id="${id}vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
  </defs>`;
  const sky = `<rect width="${W}" height="${H}" fill="url(#${id}sky)"/>`;
  const sun = (cx: number, cy: number, r: number) =>
    `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 4)}" fill="url(#${id}glow)"/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${P.sun}"/>`;
  const vignette = `<rect width="${W}" height="${H}" fill="url(#${id}vig)"/>`;
  let body = '';

  switch (kind) {
    case 'coast': {
      const hz = H * 0.56;
      body += sun(W * 0.68, H * 0.36, W * 0.045);
      // headland on the left horizon
      body += `<path d="M0 ${r1(hz - H * 0.09)} C${r1(W * 0.1)} ${r1(hz - H * 0.12)} ${r1(W * 0.24)} ${r1(hz - H * 0.03)} ${r1(W * 0.44)} ${r1(hz + 1)} L0 ${r1(hz + 1)}Z" fill="${P.far}"/>`;
      body += `<rect y="${r1(hz)}" width="${W}" height="${r1(H - hz)}" fill="url(#${id}sea)"/>`;
      body += shimmer(W, hz + 4, H * 0.8, W * 0.68, P.glow, rand);
      body += `<path d="M0 ${r1(H * 0.8)} C${r1(W * 0.3)} ${r1(H * 0.74)} ${r1(W * 0.62)} ${r1(H * 0.86)} ${W} ${r1(H * 0.84)} L${W} ${H} L0 ${H}Z" fill="${P.sand}"/>`;
      body += `<path d="M0 ${r1(H * 0.8)} C${r1(W * 0.3)} ${r1(H * 0.74)} ${r1(W * 0.62)} ${r1(H * 0.86)} ${W} ${r1(H * 0.84)}" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/>`;
      body += ridge(W, H, H * 0.95, H * 0.04, P.ground, rand, 4).path;
      body += palm(W * 0.1, H * 1.02, H * 0.86, W * 0.09, P.palm, rand);
      body += palm(W * 0.2, H * 1.02, H * 0.6, W * 0.05, P.palm, rand);
      body += palm(W * 0.92, H * 1.02, H * 0.55, -W * 0.04, P.palm, rand);
      break;
    }
    case 'hillside': {
      const hz = H * 0.42;
      body += sun(W * 0.25, H * 0.24, W * 0.035);
      body += `<rect y="${r1(hz)}" width="${W}" height="${r1(H - hz)}" fill="url(#${id}sea)"/>`;
      body += shimmer(W, hz + 3, H * 0.52, W * 0.25, P.glow, rand, 8);
      body += ridge(W, H, H * 0.5, H * 0.1, P.far, rand, 4).path;
      const layers = [ [0.6, P.mid], [0.72, P.near], [0.86, P.ground] ] as const;
      for (const [y, c] of layers) {
        const r = ridge(W, H, H * y, H * 0.09, c, rand, 4);
        body += r.path;
        // terrace contour lines
        for (let k = 1; k <= 3; k++) body += `<path d="${r.d.split(' L')[0]}" transform="translate(0 ${r1(k * H * 0.028)})" stroke="${P.haze}" stroke-opacity=".18" stroke-width="2" fill="none"/>`;
      }
      body += palm(W * 0.78, H * 0.92, H * 0.55, W * 0.03, P.palm, rand);
      body += palm(W * 0.86, H * 0.95, H * 0.42, -W * 0.02, P.palm, rand);
      body += `<rect width="${W}" height="${H}" fill="url(#${id}haze)" opacity=".5"/>`;
      break;
    }
    case 'paddy': {
      const hz = H * 0.52;
      body += sun(W * 0.58, H * 0.3, W * 0.03);
      body += ridge(W, H, hz - H * 0.05, H * 0.05, P.far, rand, 6).path;
      for (let i = 0; i < 12; i++) body += palm(W * (0.02 + i * 0.09 + rand() * 0.03), hz + 4, H * (0.14 + rand() * 0.1), (rand() - 0.5) * 12, P.mid, rand);
      body += `<rect y="${r1(hz)}" width="${W}" height="${r1(H - hz)}" fill="${P.near}"/>`;
      body += `<rect y="${r1(hz)}" width="${W}" height="${r1(H - hz)}" fill="url(#${id}haze)" opacity=".7"/>`;
      const vx = W * 0.5;
      for (let i = -14; i <= 14; i++) body += `<path d="M${r1(vx + i * W * 0.012)} ${r1(hz)} L${r1(vx + i * W * 0.12)} ${H}" stroke="${P.ground}" stroke-opacity=".45" stroke-width="2"/>`;
      for (let k = 0; k < 7; k++) { const y = hz + (H - hz) * Math.pow(k / 7, 1.8); body += `<path d="M0 ${r1(y)} L${W} ${r1(y)}" stroke="${P.haze}" stroke-opacity=".2" stroke-width="${r1(1 + k * 0.6)}"/>`; }
      body += palm(W * 0.8, H * 0.96, H * 0.62, W * 0.04, P.palm, rand);
      break;
    }
    case 'lagoon': {
      const hz = H * 0.54;
      body += sun(W * 0.42, H * 0.32, W * 0.04);
      body += ridge(W, H, hz - H * 0.02, H * 0.05, P.near, rand, 8).path;
      body += `<rect y="${r1(hz)}" width="${W}" height="${r1(H - hz)}" fill="url(#${id}sea)"/>`;
      body += `<ellipse cx="${r1(W * 0.42)}" cy="${r1(hz + H * 0.14)}" rx="${r1(W * 0.05)}" ry="${r1(H * 0.13)}" fill="${P.glow}" opacity=".25"/>`;
      for (let i = 0; i < 16; i++) { const y = hz + 6 + i * (H - hz) / 16; body += `<path d="M${r1(rand() * W * 0.6)} ${r1(y)} h${r1(W * (0.1 + rand() * 0.3))}" stroke="${P.haze}" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>`; }
      const bx = W * 0.32, by = H * 0.72;
      body += `<path d="M${r1(bx)} ${r1(by)} q${r1(W * 0.07)} ${r1(H * 0.04)} ${r1(W * 0.14)} 0 l${r1(-W * 0.015)} ${r1(H * 0.025)} h${r1(-W * 0.11)}z" fill="${P.palm}"/>`;
      body += `<path d="M${r1(bx + W * 0.07)} ${r1(by)} v${r1(-H * 0.12)}" stroke="${P.palm}" stroke-width="3"/>`;
      for (let i = 0; i < 30; i++) { const x = rand() * W * 0.3; body += `<path d="M${r1(x)} ${H} q${r1((rand() - 0.5) * 20)} ${r1(-H * 0.1)} ${r1((rand() - 0.5) * 30)} ${r1(-H * (0.12 + rand() * 0.14))}" stroke="${P.palm}" stroke-width="2.5" fill="none"/>`; }
      body += palm(W * 0.9, H * 0.62, H * 0.4, -W * 0.02, P.palm, rand);
      break;
    }
    case 'ridge': {
      const hz = H * 0.46;
      body += sun(W * 0.2, H * 0.3, W * 0.04);
      body += `<rect y="${r1(hz)}" width="${W}" height="${r1(H - hz)}" fill="url(#${id}sea)"/>`;
      body += shimmer(W, hz + 3, H * 0.62, W * 0.2, P.glow, rand, 10);
      const rd = `M${-W * 0.05} ${r1(H * 0.98)} C${r1(W * 0.3)} ${r1(H * 0.8)} ${r1(W * 0.55)} ${r1(H * 0.6)} ${r1(W * 1.05)} ${r1(H * 0.56)} L${W * 1.05} ${H} L${-W * 0.05} ${H}Z`;
      body += `<path d="${rd}" fill="${P.near}"/>`;
      body += `<path d="M${r1(W * 0.3)} ${r1(H * 0.92)} C${r1(W * 0.5)} ${r1(H * 0.8)} ${r1(W * 0.7)} ${r1(H * 0.72)} ${r1(W * 0.96)} ${r1(H * 0.7)}" stroke="${P.haze}" stroke-dasharray="10 9" stroke-width="2.5" fill="none" opacity=".75"/>`;
      for (const [x, y] of [[0.3, 0.92], [0.55, 0.79], [0.75, 0.72], [0.96, 0.7]]) body += `<rect x="${r1(W * x - 3)}" y="${r1(H * y - H * 0.05)}" width="6" height="${r1(H * 0.05)}" fill="${P.roof}"/>`;
      body += palm(W * 0.84, H * 0.75, H * 0.48, W * 0.03, P.palm, rand);
      body += palm(W * 0.92, H * 0.74, H * 0.36, -W * 0.02, P.palm, rand);
      break;
    }
    case 'estate': {
      body += sun(W * 0.72, H * 0.18, W * 0.03);
      body += ridge(W, H, H * 0.62, H * 0.05, P.far, rand, 6).path;
      for (let i = 0; i < 10; i++) body += palm(W * (i * 0.11 + rand() * 0.04), H * 0.66, H * 0.34, (rand() - 0.5) * 20, P.mid, rand);
      body += `<rect width="${W}" height="${H}" fill="url(#${id}haze)" opacity=".5"/>`;
      body += ridge(W, H, H * 0.8, H * 0.04, P.near, rand, 6).path;
      for (let i = 0; i < 6; i++) body += palm(W * (0.04 + i * 0.19 + rand() * 0.05), H * 0.86, H * 0.62, (rand() - 0.5) * 50, P.near, rand);
      body += ridge(W, H, H * 0.94, H * 0.03, P.ground, rand, 6).path;
      body += palm(W * 0.14, H * 1.04, H * 0.95, W * 0.05, P.palm, rand);
      body += palm(W * 0.7, H * 1.04, H * 0.88, -W * 0.03, P.palm, rand);
      break;
    }
    case 'villa': {
      body += sun(W * 0.8, H * 0.28, W * 0.035);
      body += ridge(W, H, H * 0.55, H * 0.1, P.far, rand, 4).path;
      body += ridge(W, H, H * 0.66, H * 0.06, P.mid, rand, 5).path;
      const x = W * 0.3, w = W * 0.52, y = H * 0.44, h = H * 0.3;
      body += `<rect x="${r1(x - W * 0.03)}" y="${r1(y - H * 0.03)}" width="${r1(w + W * 0.06)}" height="${r1(H * 0.035)}" fill="${P.wall}"/>`;
      body += `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${P.wall}" opacity=".92"/>`;
      for (let i = 0; i < 4; i++) body += `<rect x="${r1(x + w * 0.05 + i * w * 0.235)}" y="${r1(y + h * 0.18)}" width="${r1(w * 0.19)}" height="${r1(h * 0.72)}" fill="${tone === 'dusk' || tone === 'jungle' ? P.glow : P.sea2}" opacity="${tone === 'dusk' || tone === 'jungle' ? 0.85 : 0.55}"/>`;
      body += `<rect x="${r1(x + w * 0.6)}" y="${r1(y - H * 0.16)}" width="${r1(w * 0.4)}" height="${r1(H * 0.13)}" fill="${P.wall}"/>`;
      body += `<rect x="${r1(x + w * 0.64)}" y="${r1(y - H * 0.13)}" width="${r1(w * 0.32)}" height="${r1(H * 0.08)}" fill="${tone === 'dusk' || tone === 'jungle' ? P.glow : P.sea2}" opacity=".6"/>`;
      body += `<rect y="${r1(y + h)}" width="${W}" height="${r1(H - y - h)}" fill="${P.ground}"/>`;
      body += `<path d="M${r1(x - W * 0.05)} ${r1(y + h + H * 0.04)} h${r1(w * 0.95)} l${r1(-W * 0.04)} ${r1(H * 0.1)} h${r1(-w * 0.95)}z" fill="${P.sea1}"/>`;
      body += `<path d="M${r1(x)} ${r1(y + h + H * 0.07)} h${r1(w * 0.5)}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
      body += palm(W * 0.12, H * 1.02, H * 0.85, W * 0.06, P.palm, rand);
      body += palm(W * 0.92, H * 1.02, H * 0.7, -W * 0.05, P.palm, rand);
      break;
    }
    case 'chambers': {
      body += sun(W * 0.22, H * 0.22, W * 0.03);
      body += ridge(W, H, H * 0.5, H * 0.08, P.far, rand, 4).path;
      const x = W * 0.22, w = W * 0.56, y = H * 0.46, h = H * 0.3;
      body += `<path d="M${r1(x - W * 0.04)} ${r1(y)} L${r1(x + w / 2)} ${r1(y - H * 0.17)} L${r1(x + w + W * 0.04)} ${r1(y)}Z" fill="${tone === 'jungle' ? P.mid : '#3F6A52'}"/>`;
      body += `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${P.wall}"/>`;
      for (let i = 0; i < 5; i++) {
        const ax = x + w * 0.06 + i * w * 0.19, aw = w * 0.13, ay = y + h * 0.3;
        body += `<path d="M${r1(ax)} ${r1(y + h)} V${r1(ay + aw / 2)} A${r1(aw / 2)} ${r1(aw / 2)} 0 0 1 ${r1(ax + aw)} ${r1(ay + aw / 2)} V${r1(y + h)}Z" fill="${P.near}" opacity=".85"/>`;
      }
      body += `<rect y="${r1(y + h)}" width="${W}" height="${r1(H - y - h)}" fill="${P.ground}"/>`;
      for (let i = 0; i < 14; i++) { const cx = rand() * W, r = W * (0.025 + rand() * 0.04); body += `<circle cx="${r1(cx)}" cy="${r1(y + h + r * 0.4)}" r="${r1(r)}" fill="${rand() > 0.5 ? P.near : P.mid}"/>`; }
      body += palm(W * 0.08, H * 1.02, H * 0.8, W * 0.05, P.palm, rand);
      body += palm(W * 0.9, H * 1.02, H * 0.9, -W * 0.06, P.palm, rand);
      break;
    }
    case 'town': {
      body += sun(W * 0.75, H * 0.25, W * 0.03);
      body += ridge(W, H, H * 0.5, H * 0.08, P.far, rand, 5).path;
      let bx = -W * 0.02;
      while (bx < W) {
        const bw = W * (0.08 + rand() * 0.08), bh = H * (0.12 + rand() * 0.1), by = H * 0.66 - bh;
        body += `<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(bw)}" height="${r1(bh)}" fill="${P.wall}" opacity="${r1(0.75 + rand() * 0.25)}"/>`;
        body += `<path d="M${r1(bx - 6)} ${r1(by)} L${r1(bx + bw / 2)} ${r1(by - H * 0.06)} L${r1(bx + bw + 6)} ${r1(by)}Z" fill="${P.roof}"/>`;
        body += `<rect x="${r1(bx + bw * 0.3)}" y="${r1(by + bh * 0.35)}" width="${r1(bw * 0.25)}" height="${r1(bh * 0.4)}" fill="${P.near}" opacity=".7"/>`;
        bx += bw + W * 0.012;
      }
      body += `<rect y="${r1(H * 0.66)}" width="${W}" height="${r1(H * 0.34)}" fill="${P.ground}"/>`;
      body += `<path d="M${r1(W * 0.42)} ${r1(H * 0.66)} L${r1(W * 0.58)} ${r1(H * 0.66)} L${r1(W * 0.95)} ${H} L${r1(W * 0.05)} ${H}Z" fill="${P.mid}" opacity=".6"/>`;
      for (let k = 0; k < 6; k++) { const t = k / 6, y = H * 0.68 + (H * 0.32) * t * t; body += `<rect x="${r1(W * 0.5 - (2 + t * 10))}" y="${r1(y)}" width="${r1(4 + t * 20)}" height="${r1(3 + t * 14)}" fill="${P.haze}" opacity=".8"/>`; }
      body += `<path d="M0 ${r1(H * 0.18)} Q${r1(W * 0.5)} ${r1(H * 0.3)} ${W} ${r1(H * 0.16)}" stroke="${P.palm}" stroke-width="1.5" fill="none" opacity=".6"/>`;
      body += palm(W * 0.08, H * 1.02, H * 0.78, W * 0.05, P.palm, rand);
      break;
    }
    case 'portrait': {
      body = `<rect width="${W}" height="${H}" fill="${P.haze}"/>`;
      const ax = W * 0.14, aw = W * 0.72, top = H * 0.08;
      body += `<path d="M${r1(ax)} ${H} V${r1(top + aw / 2)} A${r1(aw / 2)} ${r1(aw / 2)} 0 0 1 ${r1(ax + aw)} ${r1(top + aw / 2)} V${H}Z" fill="url(#${id}sky)"/>`;
      body += `<clipPath id="${id}arch"><path d="M${r1(ax)} ${H} V${r1(top + aw / 2)} A${r1(aw / 2)} ${r1(aw / 2)} 0 0 1 ${r1(ax + aw)} ${r1(top + aw / 2)} V${H}Z"/></clipPath>`;
      body += `<g clip-path="url(#${id}arch)">`;
      body += ridge(W, H, H * 0.58, H * 0.06, P.far, rand, 4).path;
      body += palm(W * 0.24, H * 0.75, H * 0.45, W * 0.03, P.mid, rand);
      body += palm(W * 0.8, H * 0.78, H * 0.4, -W * 0.03, P.mid, rand);
      const cx = W * 0.5;
      body += `<path d="M${r1(cx - W * 0.33)} ${H} C${r1(cx - W * 0.31)} ${r1(H * 0.74)} ${r1(cx - W * 0.16)} ${r1(H * 0.66)} ${r1(cx)} ${r1(H * 0.66)} C${r1(cx + W * 0.16)} ${r1(H * 0.66)} ${r1(cx + W * 0.31)} ${r1(H * 0.74)} ${r1(cx + W * 0.33)} ${H}Z" fill="${P.palm}"/>`;
      body += `<rect x="${r1(cx - W * 0.05)}" y="${r1(H * 0.56)}" width="${r1(W * 0.1)}" height="${r1(H * 0.12)}" rx="${r1(W * 0.03)}" fill="${P.palm}"/>`;
      body += `<ellipse cx="${r1(cx)}" cy="${r1(H * 0.46)}" rx="${r1(W * 0.115)}" ry="${r1(W * 0.14)}" fill="${P.palm}"/>`;
      body += `<path d="M${r1(cx - W * 0.04)} ${r1(H * 0.67)} L${r1(cx)} ${r1(H * 0.76)} L${r1(cx + W * 0.04)} ${r1(H * 0.67)}" fill="${P.wall}" opacity=".85"/>`;
      body += `</g>`;
      return `${defs}${body}`;
    }
  }
  return `${defs}${sky}${body}${vignette}`;
}

export const RATIOS = {
  '3:2': [1200, 800],
  '16:9': [1600, 900],
  '4:5': [960, 1200],
  '1:1': [1000, 1000],
  '21:9': [2100, 900],
} as const;
export type Ratio = keyof typeof RATIOS;
