import { deret, emper, kaca, luas, selesai } from './ikon-ibadah.js';
import { cakram, kerucut, lempeng, muka, setangkup } from './ikon-sumbu.js';

/**
 * Shops, cafes, offices and museums read from photographs (docs/research/yogya-landmarks.md): the Malioboro street
 * front (Hamzah Batik, Kimia Farma, Teras Malioboro 1, the mall, two old gabled shops, Srikandi, the council building),
 * Taru Martani, The House of Raminten, Tempo Gelato, Museum Sonobudoyo and Dr. Yap eye hospital.
 * Frames follow ikon-sumbu.js: negative v points out of the building.
 */
const WHITE = 0xf1ede3, CREAM = 0xe8dcc0, DARK = 0x1c1a17, STONE = 0x6f6b64, TILE = 0xb0522f;
/** Louvred shutter leaf on a wall. */
const krepyak = (B, f, u, y, w, h, key, garis = key) => { B.pane(key, f, u, -0.08, y, w, h); B.R.krepyak(f, u, 0.08, y + 0.04, w, h - 0.08, garis); };
/** Shop floor under an awning: dark openings with roller-shutter boxes and piers. */
const KAIN = [0xb5402f, 0xd9a93a, 0x3f6fa0, 0xe8dfca, 0x7a4b8a, 0x3f7f5a], RAK = [0xe9ecec, 0xdfe6ea, 0xf4f4f0, 0x9fc3d9, 0xeef0ee, 0xcfe0d6];
const toko = (B, f, u, w, y, h, key, bay = 3.2, isi = KAIN) => deret(w, bay, (t, s, i) => { const c = u - w / 2 + t; B.pane(DARK, f, c, -0.05, y, s - 0.5, h); B.box(key, f, c - s / 2, -0.12, y - 0.1, 0.45, h + 0.4, 0.3); B.R.lis(f, c - s / 2 + 0.3, c + s / 2 - 0.3, y + h - 0.35, 0.34, 0, 0.16, 0x8d9294); for (let q = 0; q < 3; q++) B.box(isi[(i * 5 + q * 2) % 6], f, c - s * 0.25 + q * s * 0.25, -0.12, y + 0.25, s * 0.2, h * 0.5, 0.1); }); // batik or shelves on display

/** Hamzah Batik: white colonial front, a raised middle bay with three arches and a long pent roof over the shops. */
function hamzah(k, b, { dir }) {
  const { batch, offR, edges, sign, wallBox } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), q = wallBox(b.ring), E = 8.3, W = o.w, T = 0xc04a2a;
  B.prism(STONE, [offR(b.ring, 0.1)], -0.15, 0.4); B.prism(WHITE, [b.ring], 0.4, E); B.prism(WHITE, [offR(b.ring, 0.35)], E - 0.3, E + 0.1, { under: true }); B.hip(TILE, q, q.u0 - 0.5, q.u1 + 0.5, q.v0 - 0.5, q.v1 + 0.5, E + 0.1, E + 5);
  toko(B, F, o.u, W - 0.8, 0.4, 2.9, WHITE); emper(B, F, o.u, 4.5, W + 0.6, 3, T, 1.05); for (let i = 0; i <= 5; i++) B.box(0x4a3324, F, o.u + (i / 5 - 0.5) * (W - 0.6), -2.75, -0.1, 0.2, 3.65, 0.2);
  B.box(WHITE, F, o.u, -0.15, 4.5, W, 0.95, 0.3); for (const s of [-1, 1]) for (const t of [0.27, 0.41]) { const u = o.u + s * W * t; B.pane(WHITE, F, u, -0.05, 5.65, 2, 2.1); B.pane('grey', F, u, -0.11, 5.75, 1, 1.9); for (const e of [-1, 1]) krepyak(B, F, u + e * 0.78, 5.75, 0.5, 1.9, 0x5a4632, 0x6f5840); }
  { const w = W * 0.38, H = 11.4; B.box(WHITE, F, o.u, 1.4, 4.4, w, H - 4.4, 3.4); for (const [y, t] of [[H - 0.2, 0.5], [H + 0.15, 0.8], [E - 0.4, 0.3]]) B.box(WHITE, F, o.u, 1.4, y, w + t, 0.32, 3.4 + t); const g = k.frame(...F.P(o.u, -0.3), F.a); for (const s of [-1, 0, 1]) { B.arch(WHITE, g, s * w * 0.29, -0.05, 5.7, 1.75, 2.1); B.arch('grey', g, s * w * 0.29, -0.12, 5.8, 1.35, 2.05); } for (const s of [-1, 1]) for (const t of [0.15, 0.47]) B.box(WHITE, g, s * w * t, -0.12, 5.45, 0.3, H - 5.7, 0.24); for (const s of [-1, 0, 1]) B.pane('grey', g, s * w * 0.29, -0.06, 9.4, 1.2, 1); lempeng(B, WHITE, g, setangkup([[w * 0.3, H + 0.4], [w * 0.3, H + 1], [0, H + 1.9]]), -0.05, 0.3); }
  for (const e of edges(b.ring, 10)) if (e.n[0] * -F.v[0] + e.n[1] * -F.v[1] < 0.7) deret(e.l, 4.2, u => kaca(B, e.fr, u, 5.7, 1.2, 1.7));
  B.done(); sign(b, F.luar, 'HAMZAH BATIK', 4.68, 0.66, { off: 0.42, col: 'red' }); selesai(k, b, 14);
}

/** Kimia Farma: white two-storey corner building with two raised gables on the street and a blue sign. */
function kimiaFarma(k, b, { dir }) {
  const { batch, offR, edges, sign, wallBox } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), q = wallBox(b.ring), E = 7.7, W = o.w;
  B.prism(STONE, [offR(b.ring, 0.1)], -0.15, 0.45); B.prism(0xf6f5f0, [b.ring], 0.45, E); B.prism(0xf6f5f0, [offR(b.ring, 0.6)], E - 0.22, E + 0.05, { under: true }); B.prism(0xdfddd6, [offR(b.ring, 0.08)], 3.9, 4.15); B.hip(TILE, q, q.u0 - 0.8, q.u1 + 0.8, q.v0 - 0.8, q.v1 + 0.8, E, E + 4.4);
  toko(B, F, o.u, W - 0.8, 0.4, 2.8, 0xf6f5f0, 3.2, RAK); emper(B, F, o.u, 3.8, W + 0.2, 2.3, 0x3f5f8a, 0.55);
  for (const s of [-1, 1]) { const g = k.frame(...F.P(o.u + s * W * 0.27, 0), F.a), w = W * 0.2; lempeng(B, 0xf6f5f0, g, setangkup([[w, 4.2], [w, E + 0.9], [w * 0.72, E + 1.1], [w * 0.6, E + 1.9], [0, E + 3.3]]), -0.45, 0.2); for (const [u, y] of [[-w + 0.2, E + 0.9], [w - 0.2, E + 0.9], [0, E + 3.2]]) { B.box(0xf6f5f0, g, u, -0.12, y, 0.42, 0.35, 0.5); kerucut(B, 0xf6f5f0, ...g.P(u, -0.12), y + 0.35, 0.2, 0.8, 8); } const h = k.frame(...g.P(0, -0.45), g.a); for (const t of [-1.05, 0, 1.05]) kaca(B, h, t, 4.9, 0.72, 1.9); B.pane(0xdfddd6, h, 0, -0.04, 7.15, 2.9, 0.2); cakram(B, 0x8d9294, h, 0, -0.08, E + 1.7, 0.4, 12); }
  for (const t of [-0.42, 0.42]) B.R.lis(F, o.u + t - 0.4, o.u + t + 0.4, 4.9, 1.9, 0, 0.05, 0x9aa4ab); for (const e of edges(b.ring, 8)) if (e.n[0] * -F.v[0] + e.n[1] * -F.v[1] < 0.7) deret(e.l, 3.4, u => kaca(B, e.fr, u, 4.9, 1.5, 1.8));
  B.done(); sign(b, F.luar, 'KIMIA FARMA', 4.15, 0.62, { off: 0.55, col: 'blue' }); selesai(k, b, 12);
}

/** Teras Malioboro 1: a wide cream market hall behind yellow letters and a mint-green tent. */
function terasMalioboro(k, b, { dir }) {
  const { batch, offR, edges, sign, frame } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), E = 7, W = 0xe3d9b8, G = frame(...F.P(o.u, o.v), F.a + Math.PI / 2), hw = o.w / 2;
  B.prism(STONE, [offR(b.ring, 0.1)], -0.15, 0.35); B.prism(W, [b.ring], 0.35, E); B.gable(0x8c8f8d, W, G, -o.d / 2, o.d / 2, hw, E, E + hw * 0.42, 0.9);
  for (const e of edges(b.ring, 14)) { const depan = e.n[0] * -F.v[0] + e.n[1] * -F.v[1] > 0.7; if (!depan) deret(e.l, 5.4, (u, s) => { B.box(W, e.fr, u - s / 2, -0.2, 0.3, 0.6, E - 0.4, 0.4); B.pane('grey', e.fr, u, -0.08, 4.2, s - 1.6, 1.8); B.pane(0x8f978c, e.fr, u, -0.06, 0.5, s - 1.6, 3); }); }
  deret(o.w - 1, 5.2, (u, s) => { const c = o.u - (o.w - 1) / 2 + u; B.pane(DARK, F, c, -0.05, 0.35, s - 1.1, 3.8); B.box(W, F, c - s / 2, -0.25, 0.3, 0.8, E - 0.3, 0.5); B.box(0x2f6f57, F, c, -0.2, 4.2, s - 0.8, 0.5, 0.4); for (let i = -2; i <= 2; i++) B.box(0xc9be9a, F, c + i * (s - 1.2) / 5, -0.1, 4.9, 0.14, 1.7, 0.16); }); // lattice over the gates
  for (let i = -6; i <= 6; i++) { const u = i * hw / 7, h = (hw - Math.abs(u)) * 0.42; if (h > 0.9) B.box(0xc9be9a, F, o.u + u, -0.1, E + 0.3, 0.2, h - 0.6, 0.18); } for (const s of [-1, 1]) for (const t of [0.12, 0.3]) B.R.miring(F, o.u + s * hw, E + 0.2, o.u, E + hw * 0.42 - t * 4, 0.2, 0, 0.16, 0xc9be9a);
  { const u = o.u - 4.6, v = o.v0 - 5.2, M = 0x6fd0b0; for (const s of [-1, 1]) for (const t of [-1, 1]) B.box(0xb9bdbb, F, u + s * 2.4, v + t * 2.4, -0.1, 0.1, 2.7, 0.1); B.frustum(M, F, u, v, 2.6, 2.6, 2.5, 1, 1, 3.5, false); B.frustum(M, F, u, v, 1, 1, 3.5, 0.06, 0.06, 5.6, false); for (const [a, c] of [[0, 1], [1, 0]]) for (const s of [-1, 1]) B.box(M, F, u + a * s * 2.6, v + c * s * 2.6, 2.15, a ? 0.05 : 5.2, 0.4, a ? 5.2 : 0.05); }
  { const v = o.v0 - 6.4; B.box(0x35383a, F, o.u + 2.6, v + 0.15, 0.05, 8.4, 0.08, 0.5); for (const s of [-1, 0, 1]) B.box(0x35383a, F, o.u + 2.6 + s * 3.9, v + 0.15, 0, 0.07, 2.5, 0.07); }
  B.done(); const L = frame(...F.luar.P(0, 0), F.luar.a), P = F.P(o.u + 2.6, 0), g = frame(P[0], P[1], L.a); sign(b, g, 'teras', 1.45, 1, { off: 6.4 - o.v0, col: 'yellow' }); sign(b, g, 'malioboro', 0.3, 1, { off: 6.4 - o.v0, col: 'yellow' }); selesai(k, b, 14);
}

/** The mall of Malioboro: salmon walls, a tall sign block on the corner and a row of small white-edged gables along the street. */
function malMalioboro(k, b, { dir }) {
  const { batch, offR, edges, sign, frame } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), P = 0xe3a582, P2 = 0xf0c7a8, E = 15.6; B.prism(STONE, [offR(b.ring, 0.1)], -0.15, 0.6); B.prism(P, [b.ring], 0.6, E); for (const y of [5.2, 10.2]) B.prism(P2, [offR(b.ring, 0.12)], y, y + 0.5, { under: true }); B.prism(WHITE, [offR(b.ring, 0.3)], E - 0.3, E + 0.2, { under: true }); B.prism(0x8f918e, [offR(b.ring, -0.3)], E + 0.15, E + 0.3);
  for (const e of edges(b.ring, 12)) { const f = e.fr, jalan = e.n[0] * -F.v[0] + e.n[1] * -F.v[1] > 0.7; deret(e.l - 1, 8.4, (t, s) => { const u = t + 0.5; B.pane('blue', f, u, -0.08, 0.6, s - 1.2, 3.6); B.box(P2, f, u - s / 2, -0.3, 0.3, 0.9, E - 0.6, 0.6); for (const y of [6.3, 11.2]) for (const q of [-1.7, 0, 1.7]) B.pane('grey', f, u + q, -0.08, y, 0.95, 2.6);
    if (jalan) { const g = frame(...f.P(u, 0), f.a), w = s * 0.42; lempeng(B, P2, g, setangkup([[w, E - 1], [w, E + 0.8], [0, E + 4.6]]), -0.5, 0.6); for (const a of [-1, 1]) { B.quad(0xa8452f, g.P3(a * (w + 0.5), -0.8, E + 0.45), g.P3(0, -0.8, E + 4.75), g.P3(0, 2.6, E + 4.75), g.P3(a * (w + 0.5), 2.6, E + 0.45), [g.u[0] * a, 1, g.u[1] * a]); B.R.miring(g, a * (w + 0.5), E + 0.2, 0, E + 4.5, 0.32, 0.4, 0.86, WHITE); } B.pane('grey', frame(...g.P(0, -0.5), g.a), 0, -0.05, E + 0.9, 1.1, 1.5); emper(B, f, u, 4.9, s - 0.6, 1.9, 0x9c3f34, 0.6); } }); }
  { const c = k.wallBox(b.ring), g = frame(...F.P(o.u1 - 7.5, 0), F.a), f = frame(...F.P(o.u0 + 7.5, 0), F.a), ut = g.P(0, 0)[1] < f.P(0, 0)[1] ? g : f; B.box(P, ut, 0, 7, 0.6, 14, 23.4, 14.6); B.box(WHITE, ut, 0, 7, 23.8, 14.6, 0.5, 15.2); B.box(0x33373b, ut, 0, 5, 24.3, 11, 3.4, 0.9); B.box(0x33373b, ut, 0, 7, 24.3, 0.5, 2, 3); for (const y of [16.5, 19.6]) for (const q of [-4, 0, 4]) B.pane('grey', ut, q, -0.36, y, 2.2, 1.4); for (const [y, h, col] of [[12.6, 2.2, 0xf4f2ec], [8.8, 2.2, 0xd9662a], [5.6, 1.9, 0x23262a]]) B.box(col, ut, -2, -0.55, y, 6.4, h, 0.3); void c; // corner block; the sign boards stay blank
    B.done(); sign(b, frame(...ut.P(0, 4.5), F.luar.a), 'MALIOBORO', 25.2, 1.25, { off: 0.05 }); }
  selesai(k, b, 28);
}

/** Old shop with two curved gables in cream plaster, tall oval windows and an arcade over the pavement. */
function tokoCorona(k, b, { dir }) {
  const { batch, offR, edges, frame, wallBox, sign } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), q = wallBox(b.ring), W = 0xe6d7b2, C = 0xc9b283, E = 8.6; B.prism(STONE, [offR(b.ring, 0.05)], -0.15, 0.4); B.prism(W, [b.ring], 0.4, E); B.hip(0x7a4a3a, q, q.u0 + 0.6, q.u1 - 0.2, q.v0 - 0.2, q.v1 + 0.2, E, E + 4);
  toko(B, F, o.u, o.w - 0.6, 0.4, 3, W); B.box(W, F, o.u, -0.9, 3.9, o.w, 0.4, 1.9); B.box(C, F, o.u, -1.8, 3.7, o.w, 0.7, 0.16);
  for (const s of [-1, 1]) { const g = frame(...F.P(o.u + s * o.w / 4, 0), F.a), w = o.w / 4 - 0.12, P = [[w, 4.3], [w, E - 0.4]]; for (let i = 0; i <= 8; i++) { const t = i / 8; P.push([w * (1 - t) ** 0.62, E - 0.2 + 3.9 * t ** 1.5]); } lempeng(B, W, g, setangkup(P), -0.3, 0.25); const h = frame(...g.P(0, -0.3), g.a); for (const [u, a, y, l] of [[0, 1.15, 5, 3.6], [-w * 0.62, 0.62, 5.2, 2.3], [w * 0.62, 0.62, 5.2, 2.3]]) { B.arch(C, h, u, -0.05, y - 0.1, a + 0.3, l); B.arch('grey', h, u, -0.12, y, a, l); } B.box(C, h, 0, -0.1, 4.55, 2 * w, 0.22, 0.2); for (const e of [-1, 1]) B.box(C, h, e * (w - 0.12), -0.08, 4.6, 0.24, E - 5, 0.2); cakram(B, C, h, 0, -0.1, E + 1.3, 0.4, 14); B.box(C, h, 0, 0.2, E + 3.55, 0.5, 0.5, 0.5); }
  B.done(); sign(b, F.luar, 'BATIK CORONA', 3.86, 0.42, { off: 1.95, col: 'red' }); void edges; selesai(k, b, 14);
}

/** Old shop with a tall stepped gable in white and blue bands. */
function tokoBiru(k, b, { dir }) {
  const { batch, offR, frame, wallBox, sign } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), q = wallBox(b.ring), W = 0xe9edf0, L = 0x6d96c4, E = 9; B.prism(STONE, [offR(b.ring, 0.05)], -0.15, 0.4); B.prism(W, [b.ring], 0.4, E); B.gable(0x7a4a3a, W, frame(...F.P(o.u, o.v), F.a + Math.PI / 2), -o.d / 2 + 0.4, o.d / 2, o.w / 2, E, E + 4.4, 0.2); void q;
  toko(B, F, o.u, o.w - 0.6, 0.4, 3, W); emper(B, F, o.u, 4, o.w, 2, 0x4a6f9c, 0.5); const R = [[o.w / 2, 4.2], [o.w / 2, E + 0.4]]; for (let i = 0; i < 6; i++) { const u = o.w / 2 * (1 - (i + 1) / 7.4), y = E + 0.4 + i * 1.12; R.push([u, y], [u, y + 1.12]); } R.push([0, E + 7.8]);
  const g = frame(...F.P(o.u, 0), F.a); lempeng(B, W, g, setangkup(R), -0.4, 0.3); const h = frame(...g.P(0, -0.4), g.a); for (let i = 0; i < 6; i++) { const u = o.w / 2 * (1 - (i + 0.35) / 7.4), y = E + 0.4 + i * 1.12; B.box(L, h, 0, -0.06, y - 0.14, 2 * u, 0.24, 0.16); for (const s of [-1, 1]) B.box(L, h, s * (u - 0.35), 0.2, y, 0.42, 0.3, 0.6); }
  for (const u of [-o.w * 0.3, 0, o.w * 0.3]) { kaca(B, h, u, 5, 1.3, 2.6, 'grey', L); for (const s of [-1, 1]) B.box(L, h, u + s * o.w * 0.15, -0.08, 4.4, 0.26, E - 4.2, 0.18); } for (const u of [-1.1, 1.1]) kaca(B, h, u, E + 1, 0.85, 1.7, 'grey', L); kaca(B, h, 0, E + 3.6, 0.8, 1.5, 'grey', L); B.box(L, g, 0, 0, E + 7.2, 0.5, 1.3, 0.5); kerucut(B, L, ...g.P(0, 0), E + 8.5, 0.24, 1, 8);
  B.done(); sign(b, F.luar, 'BATIK BOROBUDUR', 4.15, 0.4, { off: 0.5, col: 'blue' }); selesai(k, b, 19);
}

/** Batik Srikandi: a narrow shop with a carved wooden upper floor and a green neon sign. */
function srikandi(k, b, { dir }) {
  const { batch, frame, sign, offR } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), W = 0x7a4a28, W2 = 0x9c6534; B.prism(0xe8dcc0, [b.ring], -0.15, 7.6); B.prism(W, [offR(b.ring, 0.3)], 7.4, 7.7, { under: true }); { const q = k.wallBox(b.ring); B.hip(TILE, q, q.u0 - 0.4, q.u1 + 0.4, q.v0 - 0.4, q.v1 + 0.4, 7.7, 9.4); }
  toko(B, F, o.u, o.w - 0.3, 0.1, 2.8, W, 2); B.box(0x12402a, F, o.u, -0.95, 3.05, o.w + 0.5, 1.5, 0.22); B.box(W, F, o.u, -0.5, 4.5, o.w + 0.3, 0.2, 1.3); B.pane('warm', F, o.u, -0.07, 4.75, o.w - 0.5, 2.3);
  for (let i = 0; i <= 3; i++) { const u = o.u + (i / 3 - 0.5) * o.w; B.box(W2, F, u, -0.95, 4.6, 0.2, 2.9, 0.2); B.box(W2, F, u, -0.95, 7, 0.42, 0.3, 0.42); if (i < 3) { const c = u + o.w / 6; for (let q = -2; q <= 2; q++) B.R.tiang(F, c + q * 0.2, -0.95, 4.7, 0.05, 0.75, W2); B.R.lis(F, c - 0.6, c + 0.6, 5.45, 0.09, 0.88, 1.02, W2); for (const s of [-1, 1]) B.R.miring(F, c + s * o.w / 6, 6.6, c, 7.25, 0.16, 0.88, 1, W2); B.box([0xb5402f, 0xd9a93a, 0x8a3f5a][i], F, c, -0.45, 4.7, 0.42, 1.55, 0.26); } }
  emper(B, F, o.u, 8, o.w + 0.8, 1.6, TILE, 0.55); B.done(); sign(b, F.luar, 'batik', 4.02, 0.3, { off: 1.12, col: 'neonMerah' }); sign(b, F.luar, 'srikandhi', 3.3, 0.6, { off: 1.12, col: 'neonHijau' }); void frame; selesai(k, b, 10);
}

/** Provincial council: white portico of round columns under a plain cornice, a low tiled roof and a bronze statue on the forecourt. */
function dprdDiy(k, b, { dir }) {
  const { batch, offR, edges, frame, sign, wallBox, wings } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), q = wallBox(b.ring), E = 7.2; B.prism(0x8f8b83, [offR(b.ring, 0.4)], -0.15, 0.7); B.prism(WHITE, [b.ring], 0.7, E); B.prism(WHITE, [offR(b.ring, 0.7)], E - 0.3, E + 0.1, { under: true });
  for (const [u0, u1, v0, v1] of wings(q, [b.ring]) || [[q.u0, q.u1, q.v0, q.v1]]) B.hip(TILE, q, u0 - 0.9, u1 + 0.9, v0 - 0.9, v1 + 0.9, E + 0.1, E + 0.1 + Math.min(u1 - u0, v1 - v0) * 0.24);
  for (const e of edges(b.ring, 5)) deret(e.l, 4, (u, s) => { kaca(B, e.fr, u, 1.5, 1.6, 3.3); B.box(WHITE, e.fr, u - s / 2, -0.14, 0.6, 0.6, E - 0.9, 0.3); });
  const w = Math.min(24, F.l + 1), D = 6; B.box(0x9c988f, F, 0, -D / 2, -0.15, w + 1, 0.85, D + 0.6); for (let i = 0; i < 3; i++) B.box(0xa8a49a, F, 0, -D - 0.5 - i * 0.4, -0.15, w * 0.7, 0.65 - i * 0.2, 0.42);
  for (let i = 0; i < 6; i++) { const u = (i / 5 - 0.5) * (w - 1.4), [x, z] = F.P(u, -D + 0.9); B.box(WHITE, F, u, -D + 0.9, 0.7, 1.25, 0.35, 1.25); B.drum(WHITE, x, z, 1.05, 4.7, 0.48, 0.4, 16); B.drum(WHITE, x, z, 5.75, 0.25, 0.42, 0.6, 16); B.box(WHITE, F, u, -D + 0.9, 6, 1.2, 0.25, 1.2); } B.box(WHITE, F, 0, -D / 2, 6.25, w, 1.4, D); B.box(WHITE, F, 0, -D / 2, 7.6, w + 1, 0.32, D + 0.9); B.box(WHITE, F, 0, -D / 2, 7.9, w - 0.6, 0.7, D - 0.6); B.pane(0x4a3324, F, 0, -0.08, 0.7, 3.4, 3.8);
  { const [x, z] = F.P(0, -14), f = frame(x, z, F.a), BR = 0x4a4438; B.box(0x77746d, f, 0, 0, -0.1, 3, 0.7, 3); B.box(0x8a877f, f, 0, 0, 0.6, 1.7, 2.6, 1.7); for (const s of [-1, 1]) B.box(BR, f, s * 0.24, 0, 3.2, 0.34, 1.7, 0.4); B.box(BR, f, 0, 0, 4.7, 1, 1.9, 0.62); B.lathe(BR, x, z, 6.6, [[0, 0.16], [0.2, 0.28], [0.45, 0.28], [0.65, 0.2], [0.75, 0.05]], 10); for (const s of [-1, 1]) B.box(BR, f, s * 0.62, -0.05, 4.7, 0.26, 1.7, 0.32); } // General Soedirman in his long coat
  B.done(); sign(b, F.luar, 'DPRD DIY', 6.65, 0.72, { off: D + 0.06, col: 'black' }); selesai(k, b, 14);
}

/** Taru Martani 1918: long white factory office with a dark stone foot, paired cream windows and a big dark roof; the workshops lie behind it. */
function taruMartani(k, b, { dir }) {
  const { batch, offR, edges, frame, sign } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), E = 7.8, W = 0xefe6d6, T = 0x393735, D = 15; B.prism(0x4d4a48, [offR(b.ring, 0.15)], -0.15, 1.5); B.prism(W, [b.ring], 1.5, E); B.prism(WHITE, [offR(b.ring, 0.5)], E - 0.25, E, { under: true });
  for (const e of edges(b.ring, 3)) deret(e.l - 1, 5, (t, s) => { const u = t + 0.5; for (const y of [2.1, 5.2]) for (const q of [-0.75, 0.75]) if (s > 3.4) kaca(B, e.fr, u + q, y, 1.15, 1.75, 'warm', 0xf6efda); B.box(W, e.fr, u - s / 2, -0.1, 1.4, 0.4, E - 1.6, 0.2); }); B.prism(0xd9cfba, [offR(b.ring, 0.1)], 4.35, 4.65);
  const w = o.w - 7, ukur = (v0, v1, h, key) => B.hip(key, F, o.u - w / 2 - 0.6, o.u + w / 2 + 0.6, v0, v1, E, E + h); ukur(o.v0 + 1.6, o.v0 + 1.6 + D, 5, T); { const v = o.v0 + 2.4 + D, n = Math.max(1, Math.round((o.v1 - 2 - v) / 13)), s = (o.v1 - 2 - v) / n; for (let i = 0; i < n; i++) ukur(v + i * s, v + (i + 1) * s - 0.7, 3.6, i % 2 ? 0x7c5a4c : 0x6d5146); } // office roof, then the workshops
  { const f = frame(...F.P(0, 0), F.a); B.box(W, f, 0, -1.8, 3.9, 11, 0.35, 3.9); for (const s of [-1, 1]) B.box(W, f, s * 5, -3.4, -0.1, 0.5, 4, 0.5); B.pane(0x5a3a24, f, 0, -0.08, 0.3, 3.2, 3.2); for (let i = 0; i < 9; i++) { const u = -16 + i * 4; B.box(0x2f2f2d, f, u, -9, 0, 0.09, 3.6, 0.09); if (i < 8) for (let q = 0; q < 5; q++) { const t = (q + 0.5) / 5; B.box('neonPutih', f, u + t * 4, -9, 3.5 - Math.sin(t * Math.PI) * 0.5, 0.14, 0.16, 0.14); } } } // canopy, and the string of lamps over the yard
  B.done(); sign(b, F.luar, 'TARU MARTANI 1918', 4.75, 0.7, { off: 0.62, col: 'red' }); selesai(k, b, 14);
}

/** The House of Raminten: small street front in wood and bamboo with climbing plants, a steep shingled roof and a green lit sign. */
function raminten(k, b, { dir }) {
  const { batch, wallBox, sign } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), q = wallBox(b.ring), K = 0x5a3a22, BM = 0xa8854a, H = 0x3f7a35; B.prism(0x6f655a, [b.ring], -0.15, 0.4); B.prism(0x7c5b3a, [b.ring], 0.4, 4.6);
  B.hip(0x393735, q, q.u0 - 1, q.u1 + 1, q.v0 - 1, q.v1 + 1, 4.5, 9.6); emper(B, F, o.u, 3.6, o.w * 0.7, 1.7, 0xa8332a, 0.45); B.pane(DARK, F, o.u, -0.05, 0.4, 2.4, 2.5); for (const s of [-1, 1]) B.box(K, F, o.u + s * 1.3, -0.1, 0.3, 0.2, 2.8, 0.2);
  for (const s of [-1, 1]) { const w = o.w / 2 - 1.7, c = o.u + s * (1.5 + w / 2); deret(w, 0.16, u => B.R.tiang(F, c - w / 2 + u, -0.08, 0.4, 0.11, 2.9, BM)); for (const y of [1.1, 2.4]) B.box(K, F, c, -0.14, y, w, 0.12, 0.12); for (let i = 0; i < 14; i++) { const u = c + ((i * 37) % 100 / 100 - 0.5) * w, y = 0.5 + (i * 53) % 100 / 100 * 3; B.box(i % 3 ? H : 0x5b9a45, F, u, -0.3, y, 0.5 + (i % 4) * 0.14, 0.42, 0.3); } const [x, z] = F.P(o.u + s * (o.w / 2 - 0.5), -0.9); B.lathe(0x8a4a30, x, z, 0, [[0, 0.24], [0.5, 0.34], [0.55, 0.3]], 8); B.lathe(H, x, z, 0.5, [[0, 0.2], [0.5, 0.5], [1.1, 0.36], [1.6, 0.05]], 7); }
  B.box(0x16351f, F, o.u, -0.7, 3.75, o.w * 0.86, 1.15, 0.2); B.done(); sign(b, F.luar, 'The House of', 4.48, 0.26, { off: 0.86, col: 'neonPutih' }); sign(b, F.luar, 'RAMINTEN', 3.86, 0.52, { off: 0.86, col: 'neonHijau' }); selesai(k, b, 11);
}

/** Tempo Gelato in Prawirotaman: brick and dark wood, tall many-paned windows, a round clock over the door and lit letters with cones on the edge of the roof. */
function tempoGelato(k, b, { dir }) {
  const { batch, offR, edges, sign, frame } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), BT = 0x8a4a35, K = 0x33261d, E = 7.8; B.prism(0x3a3634, [offR(b.ring, 0.08)], -0.15, 0.5); B.prism(BT, [b.ring], 0.5, E); B.prism(K, [offR(b.ring, 0.45)], E - 0.4, E + 0.15, { under: true }); B.prism(K, [offR(b.ring, 0.12)], 3.75, 4.1); B.prism(0x6d6a66, [offR(b.ring, -0.3)], E + 0.1, E + 0.25);
  const w = o.w; for (const s of [-1, 1]) for (const y of [0.6, 4.4]) { B.pane(K, F, o.u + s * w * 0.31, -0.05, y - 0.05, w * 0.3 + 0.2, 3); B.pane('warm', F, o.u + s * w * 0.31, -0.12, y + 0.05, w * 0.3, 2.8); } B.pane(K, F, o.u, -0.05, 0.5, 2.6, 3.1); B.pane('warm', F, o.u, -0.12, 0.6, 2, 2.6); for (const s of [-0.5, -0.14, 0.14, 0.5]) B.box(K, F, o.u + s * (w - 0.3), -0.14, 0.4, 0.34, E - 0.7, 0.26);
  { const f = frame(...F.P(o.u, -0.15), F.a); cakram(B, K, f, 0, -0.04, 5.6, 1.15, 28); cakram(B, 0xf4efe0, f, 0, -0.44, 5.6, 0.98, 28); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; B.box(K, f, Math.cos(a) * 0.8, -0.56, 5.55 + Math.sin(a) * 0.8, 0.1, 0.1, 0.04); } B.box(K, f, 0, -0.8, 5.6, 0.07, 0.66, 0.05); B.box(K, f, 0.22, -0.8, 5.57, 0.46, 0.07, 0.05); }
  for (const e of edges(b.ring, 5)) if (e.n[0] * -F.v[0] + e.n[1] * -F.v[1] < 0.7) deret(e.l, 3.6, u => { for (const y of [1.2, 4.7]) kaca(B, e.fr, u, y, 1.4, 1.8, 'warm', K); }); for (const s of [-1, 1]) { const [x, z] = F.P(o.u + s * (w / 2 - 0.5), -0.3); B.lathe(0xd8a45a, x, z, E + 0.15, [[0, 0.04], [0.9, 0.26]], 10); B.lathe(s > 0 ? 0xf0b8c4 : 0xbfe0c0, x, z, E + 1.05, [[0, 0.28], [0.18, 0.34], [0.42, 0.24], [0.55, 0.05]], 10); } // cones
  for (const s of [-1, 1]) { B.box(0x6b4a30, F, o.u + s * 3.2, -2.4, 0, 1.6, 0.45, 0.5); B.box(K, F, o.u + s * 3.2, -2.15, 0.45, 1.6, 0.5, 0.08); } B.done(); sign(b, F.luar, 'TEMPO GELATO', E + 0.22, 0.78, { off: 0.3, col: 'neonPutih' }); selesai(k, b, 11);
}

/** Museum Sonobudoyo, front court: a white wall with pierced panels, a tiled gatehouse with iron doors, and the two-tier hall behind it. */
function sonobudoyo(k, b, { dir }) {
  const { batch, frame, sign, wallBox } = k, B = batch(b.fid), F = muka(k, b.ring, dir), o = luas(F, b.ring), T = 0xb5502e, E = 4.6, D = 6.4, c = (o.v0 + D + o.v1) / 2, V = (o.v1 - o.v0 - D) / 2; void wallBox;
  B.box(0x9c948a, F, o.u, c, -0.15, o.w + 0.8, 0.85, 2 * V + 0.8); B.box(WHITE, F, o.u, c, 0.7, o.w - 5, E - 0.7, 2 * V - 5); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (const [u, v] of [[o.u + (i / 4 - 0.5) * (o.w - 0.6), c + s * (V - 0.3)], [o.u + s * (o.w / 2 - 0.3), c + (i / 4 - 0.5) * (2 * V - 0.6)]]) { B.box(0x5a3a24, F, u, v, 0.7, 0.24, E - 0.8, 0.24); B.box(0x4a4a48, F, u, v, 0.6, 0.5, 0.45, 0.5); }
  B.frustum(T, F, o.u, c, o.w / 2 + 1.1, V + 1.1, E - 0.1, o.w * 0.3, V * 0.52, E + 2.5); B.box(WHITE, F, o.u, c, E + 2.1, o.w * 0.56, 0.9, V); B.frustum(T, F, o.u, c, o.w * 0.33, V * 0.62, E + 2.9, o.w * 0.17, 0.08, E + 6.6); { const f = frame(...F.P(o.u, c - V + 2.5), F.a); for (const u of [-5, 0, 5]) { B.pane(0x5a3a24, f, u, -0.05, 0.75, 2.1, 3); B.pane('warm', f, u, -0.1, 1.5, 1.6, 2.1); } }
  { const v = o.v0 + 1.7, w = 2.7; for (const s of [-1, 1]) { B.box(WHITE, F, o.u + s * w, v, -0.15, 1.6, 4.1, 2.8); B.box(0x9c948a, F, o.u + s * w, v, -0.15, 1.75, 0.7, 2.95); } B.box(WHITE, F, o.u, v, 3.5, 2 * w + 1.6, 0.7, 2.8); B.pane(0x23262a, F, o.u, v - o.v0 - 1.5 + o.v0, 0, 2 * w - 1.6, 3.5); for (let i = -4; i <= 4; i++) B.box(0x2f3236, F, o.u + i * 0.44, v - 0.7, 0, 0.09, 3.4, 0.09); for (const y of [0.4, 1.8, 3.1]) B.box(0x2f3236, F, o.u, v - 0.7, y, 2 * w - 1.6, 0.1, 0.1); for (const s of [-1, 1]) cakram(B, 0xb88a2c, frame(...F.P(o.u + s * 0.95, v - 0.8), F.a), 0, 0, 1.9, 0.4, 12);
    B.frustum(T, F, o.u, v, w + 2, 2.6, 4.1, w * 0.6, 0.9, 5.3); B.frustum(T, F, o.u, v, w * 0.6, 0.9, 5.3, w * 0.32, 0.06, 7); for (const s of [-1, 1]) kerucut(B, 0x8a3a22, ...F.P(o.u + s * w * 0.32, v), 6.9, 0.16, 0.6, 6); // gatehouse
    for (const s of [-1, 1]) { const g = frame(...F.P(o.u + s * 3.5, o.v0 + 1.2), F.a), pr = s > 0 ? [[0, -0.15], [14, -0.15], [14, 2.1], [2.6, 2.1], [1.5, 2.35], [0.7, 2.9], [0, 3.1]] : [[0, -0.15], [0, 3.1], [-0.7, 2.9], [-1.5, 2.35], [-2.6, 2.1], [-14, 2.1], [-14, -0.15]], lb = []; for (let i = 0; i < 8; i++) { const u = s * (3 + i * 1.42); lb.push({ u, y: 1.15, w: 0.5, h: 0.6, tip: null }); } lempeng(B, WHITE, g, pr, -0.16, 0.16, lb); B.box(0x8f877c, g, s * 7, 0, -0.15, 14, 0.8, 0.5); B.R.lis(frame(...g.P(0, -0.16), g.a), s > 0 ? 2.6 : -14, s > 0 ? 14 : -2.6, 2, 0.16, 0, 0.14, WHITE); for (const u of [4.4, 9.4, 13.6]) { B.box(WHITE, g, s * u, 0, -0.15, 0.7, 2.6, 0.7); B.lathe(WHITE, ...g.P(s * u, 0), 2.45, [[0, 0.3], [0.15, 0.45], [0.4, 0.42], [0.7, 0.2], [0.95, 0.02]], 8); } } } // wall with pierced panels and lotus finials
  B.done(); sign(b, frame(...F.P(o.u, o.v0 + 1.7 - 1.4), F.luar.a), 'SONOBUDOYO', 3.62, 0.36, { off: 0.04, col: 'black' }); selesai(k, b, 13);
}

/** Dr. Yap eye hospital: long low cream wings under orange tiles, an arched porch and a teal sign on the garden wall. */
function drYap(k, b, { dir }) {
  const { batch, offR, edges, frame, sign, wallBox, wings } = k, B = batch(b.fid), F = muka(k, b.ring, dir), q = wallBox(b.ring), W = 0xefe6bf, E = 4.7, T = 0xb85f38, TL = 0x4f8f86; B.prism(0x7c756a, [offR(b.ring, 0.1)], -0.15, 0.6); B.prism(W, [b.ring], 0.6, E); B.prism(WHITE, [offR(b.ring, 0.9)], E - 0.2, E, { under: true });
  for (const [u0, u1, v0, v1] of wings(q, [b.ring]) || [[q.u0, q.u1, q.v0, q.v1]]) B.hip(T, q, u0 - 1, u1 + 1, v0 - 1, v1 + 1, E, E + Math.min(6.4, Math.min(u1 - u0, v1 - v0) * 0.34));
  for (const e of edges(b.ring, 3)) deret(e.l - 0.6, 3.7, t => { const u = t + 0.3; kaca(B, e.fr, u, 1.5, 1.3, 2, 'warm', WHITE); for (const s of [-1, 1]) krepyak(B, e.fr, u + s * 1, 1.5, 0.6, 2, TL, 0x68a69c); });
  { const g = frame(...F.P(0, -3), F.a); lempeng(B, W, g, setangkup([[4.6, -0.1], [4.6, 4.9], [3.4, 5], [2.6, 5.9], [0, 6.6]]), -0.3, 0.3, [{ u: 0, y: 0, w: 3.2, h: 2.2 }, { u: -3.2, y: 0, w: 1.7, h: 2.2 }, { u: 3.2, y: 0, w: 1.7, h: 2.2 }]); for (const s of [-1, 1]) B.box(W, F, s * 4.4, -1.5, -0.1, 0.5, 4.8, 3); B.gable(T, W, frame(...F.P(0, -1.2), F.a + Math.PI / 2), -1.6, 3.4, 4.6, 4.4, 6.5, 0.2); B.box(WHITE, g, 0, -0.35, 4.55, 9.2, 0.2, 0.14); B.pane(0x4a3324, F, 0, -0.08, 0.5, 2.6, 2.7); } // arched porch
  { const f = frame(...F.P(-13, -7), F.a); B.box(0x7d766c, f, 0, 0, -0.1, 11, 1.4, 0.4); B.box(WHITE, f, 0, 0, 1.3, 11.3, 0.14, 0.6); for (const s of [-1, 1]) B.box(0x55504a, f, s * 5, 0, 1.4, 0.12, 0.35, 0.12); }
  B.done(); { const p = F.P(-13, -7.25); sign(b, frame(p[0], p[1], F.luar.a), 'RS MATA DR. YAP', 1.62, 0.74, { off: 0.05, col: 'teal' }); } selesai(k, b, 11);
}

export const NIAGA_BUILD = { hamzah, kimiaFarma, terasMalioboro, malMalioboro, tokoCorona, tokoBiru, srikandi, dprdDiy, taruMartani, raminten, tempoGelato, sonobudoyo, drYap };
