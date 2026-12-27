import { cakram, kerucut, lempeng, muka, setangkup } from './ikon-sumbu.js';

/**
 * Places of worship read from photographs (docs/research/yogya-landmarks.md): the churches of Pugeran, Margomulyo and
 * Kotabaru, the porch of HKBP, the mosques of Jogokariyan, Soko Tunggal, Dongkelan and the provincial council, the Hindu
 * temple Jagatnatha and the Chinese temple of Poncowinatan. Footprints stay as OSM maps them.
 * Frames follow ikon-sumbu.js: negative v points out of the building.
 */
const WHITE = 0xf1ede3, CREAM = 0xe9ddc0, DARK = 0x1c1a17, STONE = 0x77736b, GOLD = 0xc99a34, SIRAP = 0x393735, RED = 0xb3261f;
export const selesai = (k, b, top) => { k.FT[b.fid].top = top; };
/** Reach of a footprint in a frame: u0..u1 along the front, v0 (front) to v1 (back), and the middle. */
export const luas = (F, ring) => { const U = ring.map(q => (q[0] - F.cx) * F.u[0] + (q[1] - F.cz) * F.u[1]), V = ring.map(q => (q[0] - F.cx) * F.v[0] + (q[1] - F.cz) * F.v[1]), o = { u0: Math.min(...U), u1: Math.max(...U), v0: Math.min(...V), v1: Math.max(...V) }; return Object.assign(o, { u: (o.u0 + o.u1) / 2, v: (o.v0 + o.v1) / 2, w: o.u1 - o.u0, d: o.v1 - o.v0 }); };
export const salib = (B, F, u, v, y, h, key = WHITE) => { const t = Math.max(0.12, h * 0.1); B.box(key, F, u, v, y, t, h, t); B.box(key, F, u, v, y + h * 0.6, h * 0.62, t, t); };
/** Evenly spaced points along a length: fn(position, step, index). */
export const deret = (l, jarak, fn) => { const n = Math.max(1, Math.round(l / jarak)); for (let i = 0; i < n; i++) fn((i + 0.5) * l / n, l / n, i); };
/** Framed window: a painted surround, then the glass. */
export const kaca = (B, f, u, y, w, h, glass = 'grey', trim = WHITE) => { B.pane(trim, f, u, -0.05, y - 0.16, w + 0.34, h + 0.32); B.pane(glass, f, u, -0.12, y, w, h); };
/** Sloping awning along a wall: `y` at the wall, dropping `turun` over `d` metres. */
export const emper = (B, f, u, y, w, d, key, turun = 0.8, v = 0) => { const a = u - w / 2, c = u + w / 2; for (const [t, n] of [[0, 1], [-0.12, -1]]) B.quad(key, f.P3(a, v, y + t), f.P3(c, v, y + t), f.P3(c, v - d, y - turun + t), f.P3(a, v - d, y - turun + t), [-f.v[0] * 0.3 * n, n, -f.v[1] * 0.3 * n]); B.R.bibir(f.P3(a, v - d, y - turun), f.P3(c, v - d, y - turun), [-f.v[0], -f.v[1]], key); for (const s of [a, c]) B.R.bubungan([[f.P3(s, v, y), f.P3(s, v - d, y - turun)]], key, 0.18); };
const tiang = (B, F, u, v, y, r, h, key, n = 10) => { const [x, z] = F.P(u, v); B.drum(key, x, z, y, h, r, r, n); };
/** Four frames, one on each side of a square of half width r around (u, v), each looking outward. */
const sisi = (k, F, u, v, r) => [0, 1, 2, 3].map(q => { const a = F.a + q * Math.PI / 2, [x, z] = F.P(u, v), g = k.frame(x, z, a); return k.frame(...g.P(0, -r), a); });
/** Finial of a mosque roof. */
const mustaka = (B, F, u, v, y, key, s = 1) => { const [x, z] = F.P(u, v); B.lathe(key, x, z, y, [[0, 0.5], [0.15, 0.62], [0.4, 0.3], [0.75, 0.5], [1.1, 0.42], [1.4, 0.14], [1.7, 0.24], [2.3, 0.02]].map(q => q.map(t => t * s)), 10); };
const kubah = (B, x, z, y, r, key, seg = 24) => B.lathe(key, x, z, y, [[0, r * 0.94], [r * 0.18, r], [r * 0.45, r * 0.97], [r * 0.75, r * 0.78], [r, r * 0.48], [r * 1.14, r * 0.2], [r * 1.26, r * 0.06], [r * 1.6, 0.02]], seg);

/** Flat round plate on a wall. */
const piring = (B, key, f, v, y, r, n = 24) => { const P = i => f.P3(Math.cos(i / n * 6.2832) * r, v, y + Math.sin(i / n * 6.2832) * r); for (let i = 0; i < n; i++) B.tri(key, f.P3(0, v, y), P(i), P(i + 1), [-f.v[0], 0, -f.v[1]]); };

/** Pugeran church: a very wide low shingled pyramid, a lit storey with a second roof, a lantern with a needle spire. */
function pugeran(k, b, { dir }) {
  const { batch, offR, edges } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), OK = 0xc08a3e, W = 0xe8d6a6, U = o.w / 2, V = o.d / 2, E = 4.5, Y1 = 11.2;
  B.prism(STONE, [offR(b.ring, 0.12)], -0.15, 0.5); B.prism(W, [b.ring], 0.5, E); B.prism(OK, [offR(b.ring, 0.05)], 0.5, 1.5); B.prism(OK, [offR(b.ring, 0.06)], 2.35, 2.65); B.prism(W, [offR(b.ring, 1.2)], E - 0.35, E - 0.12, { under: true });
  for (const e of edges(b.ring, 3)) deret(e.l - 0.8, 4.4, (u, s) => { B.box(OK, e.fr, u + 0.4 - s / 2, -0.12, 0.5, 0.6, E - 0.7, 0.3); B.pane('grey', e.fr, u + 0.4, -0.1, 2.95, s - 1.3, 0.85); });
  B.frustum(SIRAP, F, o.u, o.v, U + 1.7, V + 1.7, E - 0.15, 3.9, 3.9, Y1); B.box(W, F, o.u, o.v, Y1 - 0.4, 6.6, 1.9, 6.6);
  for (const f of sisi(k, F, o.u, o.v, 3.3)) for (const u of [-2.2, -0.75, 0.75, 2.2]) B.pane('warm', f, u, -0.06, Y1 + 0.2, 1.1, 0.9);
  B.frustum(SIRAP, F, o.u, o.v, 5, 5, Y1 + 1.3, 1.15, 1.15, Y1 + 4); B.box(WHITE, F, o.u, o.v, Y1 + 3.9, 1.5, 1.5, 1.5); for (const f of sisi(k, F, o.u, o.v, 0.76)) B.pane(DARK, f, 0, -0.04, Y1 + 4.3, 1, 0.8);
  B.frustum(SIRAP, F, o.u, o.v, 1.6, 1.6, Y1 + 5.3, 0.62, 0.62, Y1 + 6); B.frustum(SIRAP, F, o.u, o.v, 0.62, 0.62, Y1 + 6, 0.05, 0.05, Y1 + 11); salib(B, F, o.u, o.v, Y1 + 10.8, 1.5, 0xd9d4c4);
  { const v = o.v0, w = 7; B.box(W, F, o.u, v - 0.4, -0.15, 2 * w - 1, 0.6, 5); for (const s of [-1, 1]) for (const q of [2.6, w - 0.8]) { B.box(OK, F, o.u + s * q, v - 2.4, 0.4, 0.6, 3.5, 0.6); B.box(STONE, F, o.u + s * q, v - 2.4, 0.4, 0.8, 0.7, 0.8); } // porch under its own hipped roof
    B.hip(SIRAP, F, o.u - w - 0.6, o.u + w + 0.6, v - 3.6, v + 9, 3.85, 8.3); B.box(W, F, o.u, v - 2.4, 3.3, 2 * w, 0.6, 0.5); B.pane(0x5b3a24, F, o.u, v - 0.06, 0.5, 3.4, 2.7); }
  { const u = o.u + 3, v = o.v0 - 10.5, [x, z] = F.P(u, v); B.box(0x5d5a54, F, u, v + 0.9, -0.15, 5.4, 2.4, 0.5); B.frustum(SIRAP, F, u, v + 0.9, 3.1, 1, 2.3, 2, 0.1, 3.1); B.box(0x232323, F, u, v - 0.6, -0.15, 1.7, 0.5, 1.7); B.box(0x2d2d2d, F, u, v - 0.6, 0.35, 1.1, 1.5, 1.1); // the Sacred Heart: white robe, red cloak, open arms
    const [X, Z] = F.P(u, v - 0.6); B.lathe(0xf2efe6, X, Z, 1.85, [[0, 0.36], [0.9, 0.27], [1.35, 0.3], [1.5, 0.12]], 10); B.box(0xa8322a, F, u, v - 0.42, 1.95, 0.62, 1.35, 0.16); for (const s of [-1, 1]) { B.box(0xa8322a, F, u + s * 0.4, v - 0.62, 2.85, 0.42, 0.22, 0.24); B.box(0xf2efe6, F, u + s * 0.68, v - 0.68, 2.9, 0.26, 0.16, 0.16); } B.lathe(0xc79a7a, X, Z, 3.33, [[0, 0.1], [0.12, 0.17], [0.3, 0.16], [0.42, 0.04]], 8); void x; void z; }
  B.done(); selesai(k, b, 24);
}

/** GPIB Marga Mulya (1857): white plastered nave under a tiled gable, round-headed windows with tiled hoods, a square entrance block. */
function margaMulya(k, b, { dir }) {
  const { batch, offR, edges, frame, sign } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), T = 0x9c4f38, E = 7.4, hw = o.w / 2, G = frame(...F.P(o.u, o.v), F.a + Math.PI / 2);
  B.prism(STONE, [offR(b.ring, 0.12)], -0.15, 0.6); B.prism(WHITE, [b.ring], 0.6, E); B.prism(WHITE, [offR(b.ring, 0.3)], E - 0.45, E, { under: true }); B.gable(T, WHITE, G, -o.d / 2 + 2.6, o.d / 2, hw, E, E + 5.6, 0.6);
  for (const e of edges(b.ring, 9)) { if (e.n[0] * -F.v[0] + e.n[1] * -F.v[1] > 0.6) continue; deret(e.l - 2, 4.6, (u, s) => { const c = u + 1; B.arch(WHITE, e.fr, c, -0.06, 2.1, 2.7, 2.5); B.arch('grey', e.fr, c, -0.14, 2.25, 2.1, 2.4); emper(B, e.fr, c, 5.0, 2.9, 1, T, 0.55); B.box(WHITE, e.fr, c - s / 2, -0.16, 0.6, 0.55, E - 1, 0.34); }); }
  const w = 11.4, D = 5.6, H = 11.4; B.box(WHITE, F, o.u, D / 2 - 0.35, -0.15, w, H + 0.15, D); for (const [y, q] of [[H - 0.1, 0.5], [H + 0.3, 0.9], [6.1, 0.3]]) B.box(WHITE, F, o.u, D / 2 - 0.35, y, w + q, 0.4, D + q); // entrance block and its cornices
  const P = k.frame(...F.P(o.u, 0), F.a); lempeng(B, WHITE, P, setangkup([[w / 2, H + 0.6], [w / 2, H + 1.4], [w * 0.28, H + 1.4], [0, H + 3]]), -0.4, 0.4); salib(B, P, 0, 0, H + 2.9, 1.7, 0x3a3a3a);
  B.arch(CREAM, P, 0, -0.4, 0.5, 3.4, 3); B.arch(0x4a3324, P, 0, -0.47, 0.5, 2.7, 3); for (const s of [-1, 1]) { B.arch(WHITE, P, s * 3.7, -0.4, 1.8, 1.7, 2.1); B.arch('grey', P, s * 3.7, -0.48, 1.9, 1.3, 2.1); for (const q of [w / 2 - 0.4, 2.3]) B.box(WHITE, P, s * q, -0.45, 0.4, 0.55, H - 0.8, 0.3); }
  B.arch(CREAM, P, 0, -0.4, 7, 1.7, 2.4); B.arch(0xcfc8b8, P, 0, -0.46, 7.1, 1.3, 2.4); salib(B, P, 0, -0.5, 7.4, 1.9, 0x5b5046);
  B.done(); sign(b, F.luar, 'GPIB MARGA MULYA', 5.45, 0.5, { off: 0.5, col: 'black' }); selesai(k, b, 17);
}

/** Santo Antonius Kotabaru: a tall louvred tower with a pyramid cap beside a nave with a clerestory strip and low aisles. */
function kotabaru(k, b, p) {
  const { batch, offR, edges, wallBox, wings, frame } = k, B = batch(b.fid), o = wallBox(b.ring), T = p.roofTone, E = 3.9; let top = 0;
  B.prism(0x8c877c, [offR(b.ring, 0.12)], -0.15, 0.8); B.prism(WHITE, [b.ring], 0.8, E);
  for (const e of edges(b.ring, 4)) deret(e.l - 1, 3.4, u => { for (const q of [-0.62, 0.62]) kaca(B, e.fr, u + 0.5 + q, 1.6, 0.85, 1.45); });
  for (const [u0, u1, v0, v1] of wings(o, [b.ring]) || [[o.u0, o.u1, o.v0, o.v1]]) {
    const long = u1 - u0 >= v1 - v0, hw = Math.min(u1 - u0, v1 - v0) / 2, L = Math.max(u1 - u0, v1 - v0) / 2, f = frame(...o.P((u0 + u1) / 2, (v0 + v1) / 2), o.a + (long ? 0 : Math.PI / 2)), a = hw > 6 ? 3 : 0, H = a ? 7.6 : 5, h = hw - a; // aisles only beside the wide nave
    if (a) { B.frustum(T, f, 0, 0, L + 0.7, hw + 0.7, E - 0.1, L - 0.4, h, E + 1.7); B.box(WHITE, f, 0, 0, E, 2 * L - 1, H - E, 2 * h); for (const s of [0, Math.PI]) { const g = frame(...frame(f.cx, f.cz, f.a + s).P(0, -h), f.a + s); deret(2 * L - 3, 1.05, u => B.pane('blue', g, u - L + 1.5, -0.07, E + 2, 0.72, 1.35)); B.box(WHITE, g, 0, -0.1, E + 1.8, 2 * L - 2, 0.14, 0.26); } }
    const y = H + h * 1.02; B.gable(T, WHITE, f, -L + (a ? 0.5 : 0), L - (a ? 0.5 : 0), h, H, y, 0.8); top = Math.max(top, y);
    if (a) for (const s of [0, Math.PI]) { const g = frame(...frame(f.cx, f.cz, f.a + Math.PI / 2 + s).P(0, -L + 0.5), f.a + Math.PI / 2 + s); B.arch(WHITE, g, 0, -0.06, E + 1.4, 2.3, 3.2); B.arch('blue', g, 0, -0.14, E + 1.5, 1.8, 3.2); }
  }
  for (const t of p.towers) { const F = frame(t.at[0], t.at[1], o.a), w = t.w, h = t.h; B.box(WHITE, F, 0, 0, -0.15, w, h + 0.15, w); for (const y of [h - 4.3, h - 0.3]) B.box(WHITE, F, 0, 0, y, w + 0.5, 0.3, w + 0.5);
    for (const g of sisi(k, F, 0, 0, w / 2)) { for (const u of [-1.35, 0, 1.35]) { B.pane(0x33302c, g, u, -0.05, h - 3.7, 0.95, 3); B.R.krepyak(g, u, 0.05, h - 3.7, 0.95, 3, 0xcfc9ba); } B.pane('blue', g, 0, -0.06, 6, 0.5, 4.6); }
    B.frustum(T, F, 0, 0, w / 2 + 1.1, w / 2 + 1.1, h, 0.08, 0.08, h + 3); salib(B, F, 0, 0, h + 2.9, 2, 0x3a3a3a); top = Math.max(top, h + 5); }
  B.done(); selesai(k, b, top + 1);
}

/** HKBP: a sloping porch slab on columns with black feet, added to the plain body and its tower. */
export function serambiHKBP(k, B, F, p, b) {
  const g = k.frame(...F.P(0, 0), F.a + Math.PI / 2), W = Math.min(13, F.l), X = 0xf4f2ec; const S = (u, v, y) => g.P3(u, v, y), at = v => 4.3 - v * 0.22; // rises outward
  for (const [t, n] of [[0.45, 1], [0, -1]]) B.quad(n > 0 ? 0x8a8a86 : X, S(-W / 2, 0.5, at(0.5) + t), S(W / 2, 0.5, at(0.5) + t), S(W / 2, -6.6, at(-6.6) + t), S(-W / 2, -6.6, at(-6.6) + t), [0, n, 0]);
  B.quad(X, S(-W / 2, -6.6, at(-6.6)), S(W / 2, -6.6, at(-6.6)), S(W / 2, -6.6, at(-6.6) + 0.5), S(-W / 2, -6.6, at(-6.6) + 0.5), [-g.v[0], 0, -g.v[1]]); for (const s of [-1, 1]) B.quad(X, S(s * W / 2, 0.5, at(0.5)), S(s * W / 2, -6.6, at(-6.6)), S(s * W / 2, -6.6, at(-6.6) + 0.5), S(s * W / 2, 0.5, at(0.5) + 0.5), [g.u[0] * s, 0, g.u[1] * s]);
  B.box(0x77797a, g, 0, -2.6, -0.15, W + 0.6, 0.5, 6.4); for (let i = 0; i < 3; i++) B.box(0x8d8f90, g, 0, -6 - i * 0.4, -0.15, W * 0.6, 0.4 - i * 0.12, 0.42);
  for (const s of [-1, 1]) for (const v of [-1.8, -5]) { B.box(X, g, s * (W / 2 - 1.1), v, 0.3, 0.85, at(v) - 0.3, 0.85); B.box(0x24272a, g, s * (W / 2 - 1.1), v, 0.3, 1, 1.5, 1); } B.pane(0x5a3a26, g, 0, -0.08, 0.4, 3, 2.7); void b; void p;
}

/** Masjid Jogokariyan: two storeys in cream and turquoise, a balcony on round columns, a pale dome, a tiered minaret and a fence of pointed arches. */
function jogokariyan(k, b, { dir }) {
  const { batch, offR, edges, sign } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), W = 0xe9e4cd, T = 0x2ba79c, T2 = 0x55c0b4, D = 0x9fd6cf, E = 8.4, M = 4.3;
  B.prism(0x5b6a68, [offR(b.ring, 0.1)], -0.15, 0.5); B.prism(W, [b.ring], 0.5, E); B.prism(T, [offR(b.ring, 0.35)], M - 0.3, M + 0.15, { under: true }); B.prism(T, [offR(b.ring, 1.3)], E - 0.1, E + 0.55, { under: true }); B.prism(WHITE, [offR(b.ring, 1.05)], E - 0.35, E - 0.1, { under: true }); B.prism(0xa9aeac, [offR(b.ring, 0.7)], E + 0.5, E + 0.65);
  for (const e of edges(b.ring, 4)) { if (Math.abs(e.n[0] * F.v[0] + e.n[1] * F.v[1] + 1) < 0.15) continue; deret(e.l - 1, 3.5, (u, s) => { const c = u + 0.5; B.pane(T, e.fr, c, -0.05, 1.1, 2.3, 2.5); B.pane('blue', e.fr, c, -0.12, 1.25, 2, 2.2); B.arch(T, e.fr, c, -0.05, 5, 1.9, 1.6, 0.9); B.arch('blue', e.fr, c, -0.12, 5.12, 1.5, 1.5, 0.9); B.box(T2, e.fr, c - s / 2, -0.12, 0.5, 0.35, E - 0.8, 0.26); }); }
  const w = o.w - 1, u = o.u; B.box(W, F, u, -1.1, M - 0.25, w, 0.4, 2.4); for (let i = 0; i <= 4; i++) { const q = u + (i / 4 - 0.5) * (w - 0.8); tiang(B, F, q, -2, -0.1, 0.24, E, T, 12); B.box(WHITE, F, q, -2, M + 0.1, 0.62, 0.3, 0.62); B.box(WHITE, F, q, -2, E - 0.5, 0.62, 0.3, 0.62); } // balcony on round columns
  B.box(T, F, u, -2.25, M + 1.05, w, 0.12, 0.12); deret(w, 0.32, q => B.R.tiang(F, u - w / 2 + q, -2.25, M + 0.15, 0.06, 0.95, T2)); B.pane('blue', F, u, -0.08, 0.6, w * 0.6, 2.8); for (const s of [-1, 0, 1]) { B.arch(T, F, u + s * 4.6, -0.05, M + 0.3, 2.3, 2, 0.9); B.arch('blue', F, u + s * 4.6, -0.12, M + 0.35, 1.9, 1.9, 0.9); }
  { const [x, z] = F.P(o.u, o.v + 1); B.drum(W, x, z, E + 0.5, 1.9, 4.5, 4.4, 24); B.drum(T, x, z, E + 2.3, 0.3, 4.7, 4.7, 24); for (let i = 0; i < 12; i++) { const f = k.frame(x, z, (i + 0.5) / 12 * 6.2832), g = k.frame(...f.P(4.46, 0), f.a + Math.PI / 2); B.arch('blue', g, 0, -0.05, E + 0.9, 0.9, 0.7, 0.9); } kubah(B, x, z, E + 2.6, 4.4, D, 28); }
  { const [x, z] = F.P(o.u1 - 2.2, o.v1 - 2.6); let y = E + 0.5; for (const [r, h] of [[1.5, 4.6], [1.2, 4], [0.95, 3.4]]) { B.drum(T2, x, z, y, h, r, r * 0.94, 12); for (let i = 0; i < 6; i++) { const f = k.frame(x, z, i / 6 * 6.2832); B.box(WHITE, f, r * 0.97, 0, y + 0.5, 0.1, h - 1, 0.14); } y += h; B.drum(T, x, z, y, 0.28, r + 0.65, r + 0.75, 14); B.drum(T, x, z, y + 0.9, 0.08, r + 0.72, r + 0.72, 14); for (let i = 0; i < 12; i++) { const f = k.frame(x, z, i / 12 * 6.2832); B.box(T2, f, r + 0.66, 0, y + 0.25, 0.07, 0.7, 0.07); } y += 0.28; } B.drum(WHITE, x, z, y, 1.5, 0.75, 0.75, 10); kubah(B, x, z, y + 1.4, 1, T, 14); } // minaret
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const q = o.u + s * ((w - 0.8) / 8 * 3 + (i - 0.5) * 2.3), g = k.frame(...F.P(q, -2), F.a); /* between the columns: the lane runs 3 m from the wall */ lempeng(B, T, g, setangkup([[1.05, -0.1], [1.05, 1.3], [0.6, 1.95], [0, 2.5]]), -0.1, 0.1, [{ u: 0, y: 0.35, w: 1.4, h: 0.75, tip: 0.35 }]); B.box(WHITE, g, 1.17, 0, -0.1, 0.3, 1.9, 0.3); for (const t of [-0.4, 0, 0.4]) B.R.tiang(g, t, 0, 0.35, 0.05, 1.3, 0x1f6f68); }
  B.done(); sign(b, F.luar, 'MASJID JOGOKARIYAN', M + 0.55 - 0.95, 0.5, { off: 2.4, col: 'teal' }); selesai(k, b, E + 16);
}

/** Masjid Soko Tunggal: an open limasan hall on white posts, the two-tier roof carried by one pillar, and a white gate on the lane. */
function sokoTunggal(k, b, { dir }) {
  const { batch, offR, sign } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), U = o.w / 2, G = 0x2f7d4a, R = 0xa8452f, m = o.v0 + o.d * 0.5, red = g => { for (const [P, Q] of g) B.R.balok([P[0], P[1] + 0.06, P[2]], [Q[0], Q[1] + 0.06, Q[2]], 0.34, 0.2, R); };
  B.prism(0xb8794a, [b.ring], -0.15, 0.55); B.prism(STONE, [offR(b.ring, 0.25)], -0.15, 0.3);
  const tier = (cv, U0, V0, y0, U1, V1, y1) => { B.frustum(SIRAP, F, o.u, cv, U0, V0, y0, U1, V1, y1); red([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [F.P3(o.u + s * U0, cv + t * V0, y0), F.P3(o.u + s * U1, cv + t * V1, y1)])); };
  { const V = (m - o.v0) / 2, c = o.v0 + V; tier(c, U + 0.9, V + 0.9, 3.5, U * 0.62, V * 0.5, 5); tier(c, U * 0.62, V * 0.5, 5, U * 0.42, 0.06, 8.6); red([[F.P3(o.u - U * 0.42, c, 8.6), F.P3(o.u + U * 0.42, c, 8.6)]]); // pendopo
    for (const s of [-1, 1]) for (const q of [0.33, 0.95]) for (const t of [-0.9, -0.3, 0.4]) { B.box(0xf4f2ec, F, o.u + s * q * U, c + t * V, 0.55, 0.26, 3.2, 0.26); B.box(0x26262a, F, o.u + s * q * U, c + t * V, 0.5, 0.55, 0.6, 0.55); }
    const renda = (f, l) => deret(l, 0.42, u => { B.R.lis(f, u - l / 2 - 0.15, u - l / 2 + 0.15, 3.05, 0.34, -0.02, 0.03, 0xf0ede2); }); renda(k.frame(...F.P(o.u, o.v0 - 0.7), F.a), 2 * U + 1.4); for (const s of [-1, 1]) renda(k.frame(...F.P(o.u + s * (U + 0.7), c), F.a + s * Math.PI / 2), 2 * V + 1.2); }
  { const V = (o.v1 - m) / 2, c = m + V, S = 3.6; B.box(WHITE, F, o.u, c, 0.5, 2 * U - 1.4, 3.1, 2 * V - 0.8); B.box(G, F, o.u, c, 0.5, 2 * U - 1.34, 0.9, 2 * V - 0.74); tier(c, U + 0.9, V + 0.9, 3.45, S + 0.2, S + 0.2, 6.6); B.box(WHITE, F, o.u, c, 6.3, 2 * S - 0.6, 1.2, 2 * S - 0.6); for (const f of sisi(k, F, o.u, c, S - 0.3)) for (const u of [-2, -0.7, 0.7, 2]) B.pane('warm', f, u, -0.06, 6.65, 0.95, 0.6);
    tier(c, S + 1, S + 1, 7.4, 0.12, 0.12, 12.4); mustaka(B, F, o.u, c, 12.2, G, 0.9); for (const f of [k.frame(...F.P(o.u, o.v1 - 0.4), F.a + Math.PI), ...[-1, 1].map(s => k.frame(...F.P(o.u + s * (U - 0.7), c), F.a + s * Math.PI / 2))]) for (const u of [-3, 0, 3]) kaca(B, f, u, 1.6, 1.3, 1.5, 'warm', G); }
  { const g = k.frame(4734.5, 3028.4, 0.14), Q = (s, u) => k.frame(...g.P(s * u, 0), g.a); // gate with curved shoulders, a small stepped gable and two stepped posts
    lempeng(B, 0xf4f2ec, g, setangkup([[2.5, -0.1], [2.5, 4], [1.9, 4], [1.9, 4.4], [1.1, 4.7], [0.6, 5.2], [0, 5.35]]), -0.25, 0.25, [{ u: 0, y: 0, w: 3, h: 2.6, tip: null }]); for (let i = -4; i <= 4; i++) B.box(0xb98f5c, g, i * 0.33, 0.05, 0.05, 0.12, 2.5, 0.08); B.box(0xb98f5c, g, 0, 0.05, 1.2, 3, 0.14, 0.1); emper(B, g, 0, 3.4, 4.4, 1.2, 0xc25a3c, 0.5, -0.25);
    for (const s of [-1, 1]) { const f = Q(s, 2.9); B.box(0xf4f2ec, f, 0, 0, -0.1, 0.95, 4.1, 0.9); for (const [y, w] of [[4, 1.2], [4.25, 0.9], [4.6, 1.05], [4.85, 0.7]]) B.box(0xf4f2ec, f, 0, 0, y, w, 0.28, w); kerucut(B, G, ...f.P(0, 0), 5.1, 0.28, 0.9, 8); B.box(0xd9b32e, f, 0, 0, 5.1, 0.42, 0.14, 0.42);
      const h = Q(s, 4.45), c = [[1.1, -0.1], [1.1, 2.5], [0.75, 3.05], [0.2, 3.3], [-0.5, 3.35], [-1.1, 3.6], [-1.1, -0.1]].map(q => [q[0] * s, q[1]]); lempeng(B, 0xf4f2ec, h, s > 0 ? c.reverse() : c, -0.2, 0.2, [{ u: -0.1 * s, y: 0, w: 1.15, h: 1.7 }], { closed: false }); for (const q of [-0.3, 0, 0.3]) B.box(0x3f3f3c, h, q - 0.1 * s, 0, 0, 0.05, 2.2, 0.05); }
    const L = Q(-1, 5.5); lempeng(B, 0xf4f2ec, L, [[0, -0.1], [0, 2.5], [-1, 1.9], [-2.4, 1.6], [-14, 1.6], [-14, -0.1]], -0.15, 0.15); B.R.lis(k.frame(...L.P(0, -0.15), L.a), -14, -2.2, 1.5, 0.16, 0, 0.12, 0xdedace); }
  B.done(); void sign; selesai(k, b, 15);
}

/** Pathok Negara mosque of Dongkelan: white walls, a two-tier orange roof with dark ridges, a limasan porch and a lattice mast for the loudspeakers. */
function dongkelan(k, b, { dir }) {
  const { batch, offR, edges } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), T = 0xb5532c, E = 3.7, hv = 4.9, c = o.v1 - hv, GR = 0x2f6f4c;
  B.prism(0xb9a88e, [offR(b.ring, 0.25)], -0.15, 0.55); B.prism(WHITE, [b.ring], 0.55, E); B.prism(0xd9d2c0, [offR(b.ring, 0.8)], E - 0.2, E - 0.05, { under: true });
  for (const e of edges(b.ring, 2.6)) deret(e.l - 0.6, 3.1, u => kaca(B, e.fr, u + 0.3, 1.35, 1.25, 1.7, 'warm', GR));
  const lama = (P, Q) => B.R.balok(P, Q, 0.3, 0.26, 0x4a3a34), rb = (cv, U0, V0, y0, U1, V1, y1) => { B.frustum(T, F, o.u, cv, U0, V0, y0, U1, V1, y1); for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) lama(F.P3(o.u + s * U0, cv + t * V0, y0), F.P3(o.u + s * U1, cv + t * V1, y1)); };
  rb(c, o.w / 2 + 1, hv + 1, E, 3.7, 3.4, 6.6); B.box(WHITE, F, o.u, c, 6.2, 6.4, 1.5, 6); for (const f of sisi(k, F, o.u, c, 3.05)) for (const u of [-1.8, 0, 1.8]) B.pane('warm', f, u, -0.16, 6.75, 1.2, 0.6); rb(c, 4.5, 4.3, 7.4, 0.14, 0.14, 11.6); mustaka(B, F, o.u, c, 11.4, 0x2a2a2a, 1);
  { const v0 = o.v0 - 0.6, v1 = c - hv + 1.4, u = 2.2, w = 7.4; B.hip(T, F, u - w, u + w, v0, v1, E + 0.02, E + 3); lama(F.P3(u - w + (v1 - v0) / 2, (v0 + v1) / 2, E + 3), F.P3(u + w - (v1 - v0) / 2, (v0 + v1) / 2, E + 3)); } // porch
  { const u = o.u0 + 4, v = o.v1 + 1.6, H = 15, at = (s, t, y) => { const r = 0.9 - y / H * 0.35; return F.P3(u + s * r, v + t * r, y); }, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const [a, d] = [C[i], C[(i + 1) % 4]]; for (let y = 0; y < H; y += 2.5) { B.R.balok(at(...a, y), at(...d, y + 2.5), 0.07, 0.07, 0x8c9296); B.R.balok(at(...a, y), at(...d, y), 0.07, 0.07, 0x8c9296); } const f = k.frame(...F.P(u + a[0] * 0.72, v + a[1] * 0.72), F.a); B.box(0x8c9296, f, 0, 0, 0, 0.12, H, 0.12); } // mast
    B.box(0x9aa0a2, F, u, v, H, 1.7, 0.12, 1.7); const [x, z] = F.P(u, v); kubah(B, x, z, H + 0.9, 0.6, 0xc9ccc8, 12); B.drum(0x9aa0a2, x, z, H, 0.9, 0.12, 0.12, 6); for (const s of [-1, 1]) B.box(0xd8d8d2, F, u + s * 0.6, v, H - 1, 0.5, 0.45, 0.6); }
  B.done(); selesai(k, b, 17);
}

/** Mosque of the provincial council on Malioboro: cream walls with a round-arched arcade and a tower on a stone foot. */
function masjidDprd(k, b, { dir }) {
  const { batch, offR, edges, frame } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), W = 0xe8e2c4, E = 7.4; B.prism(0x8c8579, [offR(b.ring, 0.15)], -0.15, 0.6); B.prism(W, [b.ring], 0.6, E); for (const [y, q] of [[4.4, 0.25], [E - 0.3, 0.7]]) B.prism(WHITE, [offR(b.ring, q)], y, y + 0.4, { under: true });
  for (const e of edges(b.ring, 2.6)) { deret(e.l - 0.4, 3.2, (u, s) => { const c = u + 0.2; B.arch(WHITE, e.fr, c, -0.06, 0.7, s * 0.78, 1.9); B.arch(0x3a3f3a, e.fr, c, -0.12, 0.7, s * 0.62, 1.9); B.arch(WHITE, e.fr, c, -0.06, 5.1, 1.3, 0.8, 0.9); B.arch('warm', e.fr, c, -0.13, 5.2, 0.95, 0.7, 0.9); tiang(B, e.fr, c - s / 2, -0.16, 0.6, 0.2, 2.3, WHITE, 8); }); B.box(W, e.fr, e.l / 2, 0.15, E, e.l, 0.9, 0.3); }
  { const f = frame(...F.P(o.u1 - 4, o.v0 + 5), F.a); B.box(0x8a7a66, f, 0, 0, -0.15, 3.2, 5, 3.2); B.box(W, f, 0, 0, 4.8, 2.7, 7, 2.7); B.box(WHITE, f, 0, 0, 11.6, 3.4, 0.35, 3.4); for (const g of sisi(k, f, 0, 0, 1.36)) { B.arch(WHITE, g, 0, -0.04, 8.6, 1.4, 1.5, 0.9); B.arch(0x33302c, g, 0, -0.09, 8.7, 1.05, 1.4, 0.9); } kubah(B, ...f.P(0, 0), 11.9, 1.4, 0x9fb7a6, 16); }
  B.done(); selesai(k, b, 16);
}

/** Tower of a Balinese gate: stacked blocks that shrink upward, with horns on every ledge. */
const meru = (B, F, u, v, w, d, y, h, n, key, tepi) => { for (let i = 0; i < n; i++) { const s = 1 - i / n * 0.72, q = h / n; B.box(key, F, u, v, y + i * q, w * s, q * 0.72, d * s); B.box(tepi, F, u, v, y + (i + 0.68) * q, w * s + 0.35, q * 0.16, d * s + 0.35); B.box(key, F, u, v, y + (i + 0.8) * q, w * s + 0.12, q * 0.2, d * s + 0.12); for (const a of [-1, 1]) for (const c of [-1, 1]) B.box(tepi, F, u + a * (w * s / 2 + 0.05), v + c * (d * s / 2 + 0.05), y + (i + 0.84) * q, 0.18, q * 0.42, 0.18); } kerucut(B, tepi, ...F.P(u, v), y + h, Math.max(0.16, w * 0.12), h * 0.2, 6); };

/** Pura Jagatnatha: a grey stone gate with three towers and gilded doors, a walled court and a tall padmasana wrapped in yellow cloth. */
function jagatnatha(k, b, { dir }) {
  const { batch, frame } = k, B = batch(b.fid), F = muka(k, b.ring, dir), q = luas(F, b.ring), o = { ...q, v1: Math.min(q.v1, 18.2) }, A = 0x77746d, A2 = 0x99958b, BT = 0x8f7f72, Y = 0xe2b62a; o.v0 = q.v0; o.d = o.v1 - o.v0;
  for (const [f, l] of [[frame(...F.P(o.u, o.v0 + 0.3), F.a), o.w], [frame(...F.P(o.u, o.v1 - 0.3), F.a + Math.PI), o.w], ...[-1, 1].map(s => [frame(...F.P(o.u + s * (o.w / 2 - 0.3), o.v0 + o.d / 2), F.a + s * Math.PI / 2), o.d])]) for (const [a, c] of f.a === F.a ? [[-l / 2, -4.6], [4.6, l / 2]] : [[-l / 2, l / 2]]) { B.box(A, f, (a + c) / 2, 0, -0.15, c - a, 0.75, 0.6); B.box(BT, f, (a + c) / 2, 0, 0.6, c - a, 1.3, 0.42); B.box(A2, f, (a + c) / 2, 0, 1.9, c - a, 0.25, 0.7); deret(c - a, 3.4, (t, s) => { B.box(A, f, a + t - s / 2, 0, -0.15, 0.7, 2.6, 0.8); kerucut(B, A2, ...f.P(a + t - s / 2, 0), 2.45, 0.3, 0.7, 4); }); }
  { const v = o.v0 + 0.6; for (const s of [-1, 1]) { B.box(A, F, o.u + s * 1.75, v, -0.15, 1.5, 4.6, 2.3); meru(B, F, o.u + s * 4.1, v, 1.9, 1.9, -0.15, 6.6, 4, A, A2); } B.box(A, F, o.u, v, 3.5, 5.2, 1, 2.4); meru(B, F, o.u, v, 4.2, 2.3, 4.4, 5.4, 4, A, A2); B.box(Y, F, o.u, v - 0.4, 0.45, 2, 3, 0.16); for (const s of [-1, 1]) { B.box(0x8c5a1c, F, o.u + s * 0.5, v - 0.5, 0.7, 0.72, 2.4, 0.06); B.box(0x7a2a22, F, o.u + s * 1.1, v - 0.5, 0.45, 0.14, 3.1, 0.2); } // roofed gate
    for (let i = 0; i < 3; i++) B.box(A2, F, o.u, v - 1.4 - i * 0.4, -0.15, 3, 0.6 - i * 0.18, 0.42); for (const s of [-1, 1]) { const [x, z] = F.P(o.u + s * 2.7, v - 1.9); B.lathe(A2, x, z, 0, [[0, 0.5], [0.6, 0.42], [1, 0.5], [1.5, 0.34], [2, 0.3], [2.3, 0.06]], 8); B.drum(Y, x, z, 0.62, 0.55, 0.52, 0.52, 8); } }
  { const u = o.u, v = o.v1 - 4.6; B.box(A, F, u, v, -0.15, 6.4, 0.9, 6.2); B.drum(A2, ...F.P(u, v), 0.7, 0.7, 2.9, 2.4, 12); for (let i = 0; i < 12; i++) { const f = frame(...F.P(u, v), i / 12 * 6.2832); B.box(A2, f, 2.6, 0, 0.75, 0.5, 0.55, 0.8); } let y = 1.4; for (const [w, h] of [[4, 0.9], [3.2, 1.3], [2.6, 1.4], [2.1, 1.5]]) { B.box(A, F, u, v, y, w, h, w); B.box(A2, F, u, v, y + h - 0.2, w + 0.4, 0.25, w + 0.4); y += h; } // padmasana on its lotus
    B.box(Y, F, u, v, 3.7, 2.66, 0.8, 2.66); B.box(WHITE, F, u, v, 5.1, 2.18, 0.4, 2.18); B.box(A, F, u, v + 0.85, y, 2.1, 2.3, 0.4); lempeng(B, A2, frame(...F.P(u, v + 0.6), F.a), setangkup([[1.25, y + 2], [1.4, y + 2.6], [0.6, y + 2.9], [0, y + 3.7]]), 0, 0.4); for (const s of [-1, 1]) B.box(A, F, u + s * 0.9, v, y, 0.3, 1, 1.7); cakram(B, GOLD, frame(...F.P(u, v + 0.6), F.a), 0, -0.05, y + 1.9, 0.45, 10);
    for (const s of [-1, 1]) { const [x, z] = F.P(u + s * 3.9, v - 2.4); B.drum(0x8a6a3e, x, z, 0, 3.3, 0.05, 0.05, 6); B.drum(s > 0 ? Y : WHITE, x, z, 3, 0.5, 1, 0.08, 12); } }
  for (const s of [-1, 1]) { const c = o.u + s * (o.w / 2 - 3.3), v = o.v0 + 6.8; B.box(A2, F, c, v, -0.15, 4.6, 0.9, 6); for (const a of [-1, 1]) for (const d of [-1, 0, 1]) B.box(0x6b4326, F, c + a * 1.9, v + d * 2.5, 0.7, 0.16, 2.5, 0.16); B.frustum(0x4a3f36, F, c, v, 3, 3.7, 3, 0.1, 1.1, 5.4); } // open pavilions
  B.done(); selesai(k, b, 13);
}

/** Klenteng Poncowinatan (Tjen Ling Kiong): swallow-tail roof in three curved parts with four dragons, dragon columns, a yellow rail and mint side walls. */
function poncowinatan(k, b, { dir }) {
  const { batch, frame, sign } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), T = 0x8f4a36, MT = 0x8fcab4, BR = 0x8c3a2c, BL = 0x2f6f9a, Y = 0xe2b51f, W = 8.7, D = 13.4, c = -1.2 + o.u, P = 0.5, m = D * 0.45, G = 0x2f8a6a;
  const atap = (u0, u1, v0, v1, E, H, lift, N = 10) => { const w = (u1 - u0) / 2, h = (u0 + u1) / 2, mid = (v0 + v1) / 2, r = u => H + lift * Math.abs((u - h) / w) ** 2.6, e = u => E + lift * 0.45 * Math.abs((u - h) / w) ** 3; // tiled slopes that sag, then the ridge wall with its tails
    for (let i = 0; i < N; i++) { const a = u0 + i * 2 * w / N, d = a + 2 * w / N; for (const [v, q] of [[v0, -1], [v1, 1]]) { const y = u => (r(u) + e(u)) / 2 - 0.25, z = (v + mid) / 2; B.quad(T, F.P3(a, v, e(a)), F.P3(d, v, e(d)), F.P3(d, z, y(d)), F.P3(a, z, y(a)), [F.v[0] * q, 1.4, F.v[1] * q]); B.quad(T, F.P3(a, z, y(a)), F.P3(d, z, y(d)), F.P3(d, mid, r(d)), F.P3(a, mid, r(a)), [F.v[0] * q, 1.1, F.v[1] * q]); if (q < 0) B.R.bibir(F.P3(a, v, e(a)), F.P3(d, v, e(d)), [-F.v[0], -F.v[1]], T); }
      const u = (a + d) / 2, t = 1.1 * Math.abs((u - h) / w) ** 3; B.quad(BL, F.P3(a, mid - 0.2, r(a) - 0.1), F.P3(d, mid - 0.2, r(d) - 0.1), F.P3(d, mid - 0.2, r(d) + 0.6 + t), F.P3(a, mid - 0.2, r(a) + 0.6 + t), [-F.v[0], 0, -F.v[1]]); B.quad(BL, F.P3(a, mid + 0.2, r(a) - 0.1), F.P3(d, mid + 0.2, r(d) - 0.1), F.P3(d, mid + 0.2, r(d) + 0.6 + t), F.P3(a, mid + 0.2, r(a) + 0.6 + t), [F.v[0], 0, F.v[1]]); B.R.balok(F.P3(a, mid, r(a) + 0.6 + t), F.P3(d, mid, r(d) + 0.6 + t), 0.5, 0.16, Y); }
    for (const s of [-1, 1]) { const u = h + s * w; for (let i = 0; i < 4; i++) B.box(i % 2 ? BL : Y, F, u + s * (0.1 + i * 0.24), mid, r(u) + 1.2 + i * i * 0.14 + i * 0.2, 0.32, 0.5, 0.3); for (const [v] of [[v0], [v1]]) for (let i = 0; i < 5; i++) { const z = v + (mid - v) * (i + 0.5) / 5, y = e(u) + (r(u) - e(u)) * ((i + 0.5) / 5) ** 1.15; B.box(i % 2 ? Y : BL, F, u, z, y + 0.05, 0.36, 0.4, Math.abs(mid - v) / 5 + 0.05); } } return r; };
  B.box(0x85827c, F, o.u, -4.6, -0.12, o.w - 1, 0.17, 9.4); B.box(0x8d8a84, F, o.u, o.v, -0.15, o.w - 0.2, P + 0.15, o.d - 0.2); // paved forecourt and floor B.box(0x55524e, F, c, 0.3, -0.15, 2 * W, P + 0.2, 1);
  B.box(0x4a1c16, F, c, D * 0.62, P, 2 * W - 0.6, 4.4, D * 0.72); for (const u of [-5.6, 0, 5.6]) { B.box(0x2a1512, F, c + u, D * 0.25, P, 3.4, 3.3, 0.16); B.box(0x8c5a2a, F, c + u, D * 0.245, P + 3.3, 3.6, 0.5, 0.16); }
  for (let i = 0; i < 6; i++) { const u = c - W + 0.7 + i * (2 * W - 1.4) / 5, [x, z] = F.P(u, 1.2), naga = i === 2 || i === 3; B.drum(naga ? G : 0x8c241e, x, z, P, 4.2, 0.24, 0.24, 12); B.box(0x3a3a38, F, u, 1.2, P - 0.05, 0.75, 0.4, 0.75); B.box(Y, F, u, 1.2, P + 4, 0.7, 0.4, 0.7); if (naga) for (let q = 0; q < 14; q++) { const a = q * 0.75, f = frame(x, z, a); B.box(q % 3 ? Y : 0xd8432a, f, 0.27, 0, P + 0.4 + q * 0.25, 0.16, 0.22, 0.34); } } // dragons wind round the two middle posts
  B.box(0x8c241e, F, c, 1.2, P + 4.2, 2 * W, 0.6, 0.4); B.box(BL, F, c, 0.96, P + 4.3, 2 * W - 1, 0.24, 0.1); B.box(Y, F, c, 0.94, P + 4.66, 2 * W - 0.4, 0.1, 0.1); deret(2 * W - 2, 0.7, u => B.R.lis(k.frame(...F.P(c, 0.96), F.a), u - W + 0.85, u - W + 1.2, P + 3.9, 0.3, 0, 0.08, G));
  for (let i = 0; i < 8; i++) { const [x, z] = F.P(c - W + 1.8 + i * (2 * W - 3.6) / 7, 0.7), s = i === 3 || i === 4 ? 1.5 : 1; B.lathe(0xc8281e, x, z, P + 3.2 - (s - 1), [[0, 0.1], [0.1, 0.26], [0.32, 0.36], [0.54, 0.26], [0.64, 0.1]].map(q => q.map(t => t * s)), 10); B.drum(Y, x, z, P + 2.95 - (s - 1), 0.25, 0.05, 0.05, 5); }
  B.box(Y, F, c, 0.35, P + 1.05, 2 * W - 0.6, 0.12, 0.12); B.box(Y, F, c, 0.35, P + 0.15, 2 * W - 0.6, 0.1, 0.1); deret(2 * W - 0.6, 0.24, u => B.R.tiang(F, c - W + 0.3 + u, 0.35, P + 0.15, 0.045, 0.95, Y)); for (let i = 0; i <= 6; i++) B.box(Y, F, c - W + 0.3 + i * (2 * W - 0.6) / 6, 0.35, P, 0.16, 1.4, 0.16);
  const ra = atap(c - W - 0.4, c - W * 0.38, -0.7, D + 0.2, P + 5, P + 7.9, 1.05, 7), rb = atap(c + W * 0.38, c + W + 0.4, -0.7, D + 0.2, P + 5, P + 7.9, 1.05, 7), rc = atap(c - W * 0.4, c + W * 0.4, -0.9, D + 0.4, P + 5.3, P + 8.5, 0.95, 8); const mid = (-0.7 + D + 0.2) / 2;
  for (const [u, s, r] of [[c - W * 0.7, 1, ra], [c - 1.6, 1, rc], [c + 1.6, -1, rc], [c + W * 0.7, -1, rb]]) { for (let i = 0; i < 10; i++) { const t = i / 9; B.box([0x2f8a5a, Y, 0xd8792c][i % 3], F, u + s * (t - 0.6) * 1.9, mid, r(u) + 0.75 + 0.4 * Math.sin(t * 8) + t * t * 1.3, 0.34, 0.4, 0.34); } B.box(0xd8432a, F, u + s * 0.95, mid, r(u) + 2.1, 0.55, 0.38, 0.38); B.box(Y, F, u + s * 0.6, mid, r(u) + 2.45, 0.1, 0.5, 0.3); } // four dragons on the ridges
  B.lathe(0xe0522a, ...F.P(c, mid), rc(c) + 0.7, [[0, 0.1], [0.25, 0.34], [0.55, 0.36], [0.8, 0.14], [1.3, 0.02]], 10);
  for (const s of [-1, 1]) { const a = c + s * W, d = s < 0 ? o.u0 + 0.3 : o.u1 - 0.3, w = Math.abs(d - a), h = (a + d) / 2, f = frame(...F.P(h, 0), F.a); B.box(MT, F, h, 3, P, w, 3.7, 6); B.box(BR, F, h, 2.95, P, w + 0.06, 1.1, 6.06); piring(B, Y, f, -0.06, P + 2.5, Math.min(1.05, w * 0.3)); piring(B, 0xb88a1c, f, -0.1, P + 2.5, Math.min(0.72, w * 0.2)); piring(B, Y, f, -0.14, P + 2.5, Math.min(0.5, w * 0.14)); atap(h - w / 2 - 0.2, h + w / 2 + 0.2, -0.5, 6.3, P + 3.6, P + 5, 0.7, 6); // mint walls with a round yellow medallion
    const L = o.d - 7; B.box(MT, F, h, 6 + L / 2, P, w, 3.4, L); B.gable(T, MT, frame(...F.P(h, 6 + L / 2), F.a + Math.PI / 2), -L / 2, L / 2 - 0.5, w / 2, P + 3.4, P + 3.4 + w * 0.24, 0.3); const [x, z] = F.P(c + s * 4.4, -0.8); B.box(0x55524e, F, c + s * 4.4, -0.8, -0.1, 0.9, 0.7, 1.1); B.lathe(0x8b8a80, x, z, 0.6, [[0, 0.38], [0.4, 0.36], [0.65, 0.24], [0.9, 0.34], [1.2, 0.1]], 8); }
  { const v = o.v1 - 4.2, w = 2 * W; B.box(MT, F, c, v, P, w, 4.2, 7.6); atap(c - W - 0.2, c + W + 0.2, v - 4.3, v + 4, P + 4.2, P + 6.6, 0.9, 10); } // rear hall across the court
  B.done(); sign(b, F.luar, 'TJEN LING KIONG', P + 4.95, 0.36, { off: -0.9, col: 'gold' }); selesai(k, b, 13); void RED; void CREAM; void STONE;
}

export const IBADAH_BUILD = { pugeran, margaMulya, kotabaru, jogokariyan, sokoTunggal, dongkelan, masjidDprd, jagatnatha, poncowinatan };
