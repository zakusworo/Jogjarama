import { acak } from './bentuk-kota.mjs';
import { JENIS } from './jala.mjs';
import { bungkus } from './normal.mjs';

/**
 * The parts of an ordinary building that stick out of its walls and roof: eaves, ridge caps, window hoods, sills, balconies,
 * pilasters, sun shades, porches. Every part is a box. A box is one record of 24 bytes and the shader makes its corners
 * (V_RINCI in ringan/src/bahan.js); as meshes they would make the files of the city four times as large. The page fetches them
 * for the tiles around the camera only. Windows are drawn by the shader too, so the grid here (width of a bay, height of a
 * floor, place of the openings) must match F_KOTA. Sizes and styles are chosen by the number of the building; none comes from a survey.
 */
export const PETAK_KECIL = 125; // side of the cells that are drawn or left out as a whole, in metres
/** Boxes of one tile: start, height, direction, length, reach from o to d, thickness, colour, code of the building, kind, slopes. */
export class Kotakan {
  constructor(ox, oz) { this.ox = ox; this.oz = oz; this.d = []; }
  tambah(x, y, z, ux, uz, len, o, d, th, c, seed, kind, turun, naik) { if (len > 0.01 && len < 600) this.d.push([x - this.ox, y, z - this.oz, Math.atan2(uz, ux), len, o, d, th, c, seed & 255, kind, turun, naik]); }
  /** Records sorted by cell, then from large parts to small ones; per cell [start, counts for far, middle and near, top, x0, z0, x1, z1]. */
  selesai() {
    const S = new Map(), T = 500 / PETAK_KECIL, sel = v => Math.max(0, Math.min(T - 1, Math.floor((v + 250) / PETAK_KECIL))); for (const b of this.d) { const k = sel(b[2]) * T + sel(b[0]), m = [b[4], b[6] - b[5], b[7]].sort((p, q) => p - q)[1]; (S.get(k) || S.set(k, [[], [], []]).get(k))[m >= 0.3 ? 0 : m >= 0.12 ? 1 : 2].push(b); }
    const n = this.d.length, buf = new ArrayBuffer(n * 24), v = new DataView(buf), daftar = []; let at = 0; const i16 = (o, q) => v.setInt16(o, Math.max(-32767, Math.min(32767, Math.round(q))), true), u16 = (o, q) => v.setUint16(o, Math.max(0, Math.min(65535, Math.round(q))), true);
    for (const [k, L] of [...S].sort((p, q) => p[0] - q[0])) { let top = 0; const awal = at, K = [1e9, 1e9, -1e9, -1e9]; for (const b of L.flat()) { const o = at++ * 24, [x, y, z, a, len, p, q, th, c, seed, kind, turun, naik] = b; top = Math.max(top, y + th + Math.max(0, naik)); for (const t of [0, len]) for (const e of [p, q]) { const X = x + Math.cos(a) * t - Math.sin(a) * e, Z = z + Math.sin(a) * t + Math.cos(a) * e; K[0] = Math.min(K[0], X); K[1] = Math.min(K[1], Z); K[2] = Math.max(K[2], X); K[3] = Math.max(K[3], Z); } i16(o, x * 50); i16(o + 2, y * 100); i16(o + 4, z * 50); i16(o + 6, a / Math.PI * 32767); u16(o + 8, len * 100); u16(o + 10, p * 100); u16(o + 12, q * 100); u16(o + 14, th * 100); for (let e = 0; e < 3; e++) v.setUint8(o + 16 + e, c[e]); v.setUint8(o + 19, seed); v.setUint8(o + 20, kind); v.setUint8(o + 21, Math.min(255, Math.round(turun * 100))); i16(o + 22, naik * 100); } daftar.push([awal, L[0].length, L[0].length + L[1].length, at - awal, Math.ceil(top), Math.floor(K[0]), Math.floor(K[1]), Math.ceil(K[2]), Math.ceil(K[3])]); }
    return { n, daftar, data: new Uint8Array(buf) };
  }
}
const terang = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const LISPLANG = [[222, 216, 202], [94, 66, 48], [72, 54, 42], [205, 198, 182], [122, 84, 56]], BETON = [176, 172, 162], LOGAM = [150, 156, 160], GELAP = [52, 55, 58], PIPA = [[196, 194, 186], [150, 152, 150], [120, 104, 88]], GERBANG = [[44, 47, 50], [58, 74, 62], [96, 66, 44]];

/**
 * Bar on a wall from t0 to t1 along it, y to y + th high, standing out from o to d metres; `turun` lowers its outer edge.
 * E = { x, z, ux, uz, nx, nz }: start of the wall, its direction, and the direction out of the building.
 */
export function lis(G, E, t0, t1, y, th, d, c, s, { o = 0, turun = 0, naik = 0, kind = JENIS.polos } = {}) { G.tambah(E.x + E.ux * t0, y, E.z + E.uz * t0, E.ux, E.uz, t1 - t0, o, d, th, c, s, kind, turun, naik); }
/** Beam from A to B, both [x, y, z], w wide and th high, its lower side on the line. */
function balokMiring(G, A, B, w, th, c, s) { const l = Math.hypot(B[0] - A[0], B[2] - A[2]); if (l < 0.05) return; const ux = (B[0] - A[0]) / l, uz = (B[2] - A[2]) / l; G.tambah(A[0] + uz * w / 2, A[1], A[2] - ux * w / 2, ux, uz, l, 0, w, th, c, s, JENIS.polos, 0, B[1] - A[1]); }
/** Eaves, boards and ridge caps of a roof over a rectangle. Q(a, b, y): point in the frame of the building; T: its lines (see bentuk-kota.mjs). */
export function rinciAtap(G, Q, T, c, s, k) {
  const { L, W, l, w, y, puncak, R, pelana, seng, patah } = T, lb = LISPLANG[Math.floor(k * LISPLANG.length)], t = 0.2, b = terang(c, seng ? 0.86 : 1.13), tepi = (A, B, d) => { const m = Math.hypot(B[0] - A[0], B[2] - A[2]), ux = (B[0] - A[0]) / m, uz = (B[2] - A[2]) / m; lis(G, { x: A[0], z: A[2], ux, uz, nx: -uz, nz: ux }, 0, m, y - t, t - 0.015, d, lb, s); }, cap = (p, q, e) => balokMiring(G, [p[0], p[1] - 0.05, p[2]], [q[0], q[1] - 0.05, q[2]], e, 0.15, b, s);
  tepi(Q(-L, w, y), Q(L, w, y), W - w); tepi(Q(L, -w, y), Q(-L, -w, y), W - w); cap(Q(-R, 0, puncak), Q(R, 0, puncak), seng ? 0.36 : 0.3);
  if (pelana) { for (const e of [-1, 1]) for (const f of [-1, 1]) { const A = Q(e * (L - 0.03), f * W, y - t * 0.9), B = Q(e * (L - 0.03), 0, puncak - t * 0.9); balokMiring(G, A, B, 0.06, t * 1.1, lb, s); } return; }
  tepi(Q(l, w, y), Q(l, -w, y), L - l); tepi(Q(-l, -w, y), Q(-l, w, y), L - l);
  for (const e of [-1, 1]) for (const f of [-1, 1]) if (patah) { cap(Q(e * L, f * W, y), Q(e * patah.L, f * patah.W, patah.y), 0.26); cap(Q(e * patah.L, f * patah.W, patah.y), Q(e * R, 0, puncak), 0.26); } else cap(Q(e * L, f * W, y), Q(e * R, 0, puncak), 0.26);
}
/** The same for a roof that follows an irregular outline: out and inn are its lower and upper edge, r the walls. */
export function rinciAtapBebas(G, r, out, inn, y, y2, c, s, k) {
  const n = r.length, lb = LISPLANG[Math.floor(k * LISPLANG.length)]; if (n > 40) return;
  for (let i = 0; i < n; i++) { const p = r[(i + n - 1) % n], q = r[i], e = r[(i + 1) % n], sudut = (q[0] - p[0]) * (e[1] - q[1]) - (q[1] - p[1]) * (e[0] - q[0]), l1 = Math.hypot(q[0] - p[0], q[1] - p[1]), l2 = Math.hypot(e[0] - q[0], e[1] - q[1]); if (l2 > 0.4) { const ux = (e[0] - q[0]) / l2, uz = (e[1] - q[1]) / l2; lis(G, { x: q[0], z: q[1], ux, uz, nx: -uz, nz: ux }, 0, l2, y - 0.2, 0.185, 0.45, lb, s); } if (Math.abs(sudut) > l1 * l2 * 0.35) balokMiring(G, [out[i][0], y - 0.05, out[i][1]], [inn[i][0], y2 - 0.05, inn[i][1]], 0.26, 0.15, terang(c, 1.13), s); }
}

/** Everything on the walls. `terbuka(x, z)`: no other building there; `jalan(x, z)`: beside a main street; `gang(x, z, m)`: within m metres of any street. */
export function rinciDinding(G, r, { h, kind, seed, wall, datar, atap, terbuka, jalan, gang }) {
  const s = seed & 255, K = kind, H = Math.round(h * 2) / 2, n0 = Math.max(1, Math.floor(H / (K === JENIS.kantor ? 3.7 : 3.3) + 0.45)), fh = H / n0, bay = K === JENIS.kantor ? 1.9 + s % 5 * 0.32 : K === JENIS.ruko ? 3.6 : 2.5 + s % 7 * 0.22, gaya = K === JENIS.kantor ? s % 5 : K === JENIS.ruko ? s % 4 : 9, topi = acak(seed + 313), W1 = terang(wall, 0.93), W2 = terang(wall, 1.06); let u0 = 0, teras = null, pagar = null;
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = u0; u0 += l; if (l < 1.2) continue; const ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, E = { x: p[0], z: p[1], ux, uz, nx: -uz, nz: ux }, di = (t, d) => [E.x + ux * t + E.nx * d, E.z + uz * t + E.nz * d], bebas = (t, d = 0.9) => terbuka(...di(t, d));
    if (!bebas(l / 2)) continue; const depan = jalan(...di(l / 2, 2)), B = (t0, t1, y, th, d, c = W1, o) => lis(G, E, t0, t1, y, th, d, c, s, o);
    const petak = (x0, x1, f, max = 40) => { let n = 0; for (let c = Math.ceil(u / bay - x0); (c + x1) * bay <= u + l && n < max; c++, n++) { const a = (c + x0) * bay - u, b = (c + x1) * bay - u; if (bebas((a + b) / 2)) f(a, b, c); } };
    if (datar) B(-0.12, l + 0.12, h - 0.2, 0.18, 0.13, W2); /* lip of the parapet */
    if (l < 2.2) continue;
    if (K !== JENIS.kantor && h > 3 && acak(seed + i * 131) < 0.5) { const t = acak(seed + i * 137) < 0.5 ? 0.12 : l - 0.2; if (bebas(t, 0.3)) B(t, t + 0.08, 0.1, h - 0.35, 0.1, PIPA[seed % 3], { o: 0.02 }); } /* drainpipe beside a corner */
    if (K === JENIS.rumah && !pagar && l > 5 && h < 9 && acak(seed + i * 151) < 0.55) { const d = [2.6, 3.4][seed >> 3 & 1]; if (gang(...di(l / 2, d + 1.6), 2.5) && [0, 0.25, 0.5, 0.75, 1].every(t => bebas(l * t, d + 0.45) && bebas(l * t, d * 0.55) && !gang(...di(l * t, d + 0.25), 0.1))) pagar = { E, l, d }; }
    const balkon = (y, a, b, d) => { B(a, b, y - 0.08, 0.13, d, BETON); if (s & 8) { B(a, b, y + 0.05, 0.85, d, W2, { o: d - 0.1 }); for (const t of [a, b - 0.1]) B(t, t + 0.1, y + 0.05, 0.85, d - 0.1, W2); } else { B(a, b, y + 0.92, 0.05, d, GELAP, { o: d - 0.05 }); B(a, b, y + 0.45, 0.03, d - 0.01, GELAP, { o: d - 0.04 }); for (let t = 0; t < 5; t++) { const e = a + (b - a - 0.05) * t / 4; B(e, e + 0.05, y + 0.05, 0.88, d, GELAP, { o: d - 0.05 }); } for (const t of [a, b - 0.05]) B(t, t + 0.05, y + 0.92, 0.05, d, GELAP); } };
    if (K === JENIS.rumah || gaya === 3 && K === JENIS.ruko) { // windows with a hood of concrete, and sills above the ground floor
      for (let lv = K === JENIS.ruko ? 1 : 0; lv < n0; lv++) petak(0.2, 0.8, (a, b) => { if (topi < 0.6) B(a, b, (lv + 0.795) * fh, 0.07, topi < 0.35 ? 0.5 : 0.32, W2, { turun: 0.05 }); if (lv) B(a + 0.07 * bay - 0.05, b - 0.07 * bay + 0.05, (lv + 0.3) * fh - 0.09, 0.07, 0.1, W2); }, 12);
      if (K === JENIS.rumah && l > 4.6 && h > 3 && !teras && acak(seed + i * 71) < 0.62) { const d = 1.9, m = Math.min(5.2, l * 0.6), a = (l - m) * (0.25 + acak(seed + 17) * 0.5), b = a + m; if (gang(...di(l / 2, 4.5), 3.5) && [a, (a + b) / 2, b].every(t => bebas(t, d + 0.5) && !gang(...di(t, d + 0.2), 0.1))) teras = { E, a, b, d }; } }
    else if (K === JENIS.ruko) {
      if (depan && topi < 0.7) B(0, l, fh * 0.99, 0.13, 0.55, BETON);
      if (gaya === 0) for (let lv = 1; lv < n0; lv++) { B(0.1, l - 0.1, (lv + 0.82) * fh, 0.09, 0.42, W2); B(0.1, l - 0.1, (lv + 0.24) * fh, 0.08, 0.14, W2); }
      else if (gaya === 1 && n0 > 1) { const y0 = fh * 1.1, y1 = h - 0.32, c = terang(wall, 0.8); B(0.05, l - 0.05, y0 - 0.1, 0.1, 0.18, c); B(0.05, l - 0.05, y1, 0.1, 0.18, c); for (const t of [0.05, l - 0.2]) B(t, t + 0.15, y0, y1 - y0, 0.18, c); }
      else if (gaya === 2) for (let lv = 1; lv < n0; lv++) petak(0.04, 0.96, (a, b) => balkon(lv * fh + 0.05, a, b, 0.85), 10); }
    else if (K === JENIS.kantor && h < 90) {
      if (gaya === 0) for (let lv = 1; lv <= n0; lv++) B(0, l, (lv - 0.17) * fh, 0.12, 0.22, W2);
      else if (gaya === 1) petak(0, 0, a => { if (a > 0.1 && a < l - 0.1) B(a - 0.035, a + 0.035, 0.2, H - 0.5, 0.13, LOGAM); });
      else if (gaya === 2) for (let lv = 1; lv < n0; lv++) petak(0.06, 0.94, (a, b) => balkon(lv * fh + 0.05, a, b, 0.75), 14);
      else if (gaya === 3) petak(0.165, 0.235, (a, b) => B(a - 0.06, b + 0.06, 0, H - 0.25, 0.3, W1));
      else for (let lv = 0; lv < n0; lv++) B(0.05, l - 0.05, (lv + 0.81) * fh, 0.09, 0.72, W2, { turun: 0.04 }); }
  }
  if (pagar) { // garden wall between a house and its lane: a low wall with posts, bars on some of them, and a gate
    const { E, l, d } = pagar, jeruji = acak(seed + 163) < 0.55, tw = jeruji ? 0.6 : 1.15, g = Math.min(2.8, l * 0.4), a = (l - g) * (acak(seed + 167) < 0.5 ? 0.12 : 0.82), th = 0.14, c = terang(wall, 0.9), D = (t0, t1, y, h1, c1, e = 0) => lis(G, E, t0, t1, y, h1, d + e, c1, s, { o: d - th - e });
    for (const [t0, t1] of [[0, a], [a + g, l]]) { const m = t1 - t0; if (m < 0.3) continue; D(t0, t1, -0.05, tw + 0.05, c); D(t0, t1, tw, 0.06, W2, 0.03); if (jeruji) { const n = Math.min(14, Math.max(2, Math.round(m / 0.42))); for (let k = 1; k < n; k++) { const t = t0 + m * k / n; D(t - 0.02, t + 0.02, tw, 0.75, GELAP, -0.05); } D(t0, t1, tw + 0.72, 0.05, GELAP, -0.04); } }
    for (const t of [0, a - 0.24, a + g, l - 0.24]) if (t >= 0) D(t, t + 0.24, -0.05, 1.6, W2, 0.05);
    for (let k = 0; k <= 8; k++) { const t = a + 0.05 + (g - 0.14) * k / 8; D(t, t + 0.04, 0.12, 1.2, GERBANG[seed % 3], -0.05); } for (const y of [0.12, 0.7, 1.3]) D(a, a + g, y, 0.05, GERBANG[seed % 3], -0.05);
    for (const t of [th, l]) lis(G, { x: E.x + E.ux * t, z: E.z + E.uz * t, ux: E.nx, uz: E.nz, nx: -E.ux, nz: -E.uz }, 0, d - th, -0.05, tw + 0.05, th, c, s); // side walls back to the house
  }
  if (teras) { const { E, a, b, d } = teras, seng = !atap || atap[0] > 1; /* porch: floor, two posts, a beam and a roof of tiles or sheet metal */ lis(G, E, a, b, -0.05, 0.19, d, [158, 150, 138], s); for (const t of [a + 0.08, b - 0.21]) lis(G, E, t, t + 0.13, 0.1, 2.28, d - 0.12, W2, s, { o: d - 0.25 }); lis(G, E, a, b, 2.36, 0.12, d - 0.1, W1, s, { o: d - 0.26 }); lis(G, E, a - 0.25, b + 0.25, 2.8, 0.06, d + 0.3, atap?.c || LOGAM, s, { turun: 0.36, kind: seng ? JENIS.seng : JENIS.genteng }); }
}

/** Plastic water tank with a domed lid, round to the light: `n` sides. */
export function tangki(J, x, y, z, r, h, c, n = 10) {
  J.room(n * 3 + 1); const N = (a, b, d) => ({ h: bungkus(a), seed: bungkus(b), v: bungkus(d) }), c2 = terang(c, 0.86), V = Array.from({ length: n }, (q, i) => { const a = i / n * 6.28319, u = Math.cos(a), v = Math.sin(a); return [J.vert(x + u * r, y, z + v * r, c2, JENIS.halus, { ...N(u, 0, v), ao: 200 }), J.vert(x + u * r, y + h * 0.86, z + v * r, c, JENIS.halus, N(u * 0.96, 0.28, v * 0.96)), J.vert(x + u * r * 0.45, y + h * 1.02, z + v * r * 0.45, c, JENIS.halus, N(u * 0.35, 0.94, v * 0.35))]; }), m = J.vert(x, y + h * 1.05, z, c2, JENIS.halus, N(0, 1, 0));
  for (let i = 0; i < n; i++) { const a = V[i], b = V[(i + 1) % n]; J.quad(b[0], a[0], a[1], b[1]); J.quad(b[1], a[1], a[2], b[2]); J.idx.push(b[2], a[2], m); }
}
/** Dark grille on the face of a cooling unit; (nx, nz) is the way it faces. */
export function kisi(G, x, y, z, r, nx, nz, s) { lis(G, { x: x - nz * r, z: z + nx * r, ux: nz, uz: -nx, nx: -nx, nz: -nz }, 0, r * 2, y - r, r * 2, 0.02, [44, 47, 50], s, { o: 0 }); }
