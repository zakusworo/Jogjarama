import { Halus } from './halus.js';

/**
 * Passenger cars built for this engine: a skin over cross-sections, with open wheel arches, a curved nose and windscreen,
 * pillars, lamps, bumpers, mirrors and spoked wheels. The shapes are general types and copy no make.
 * x forward, y up, z right, metres; wheels touch y = 0. Kinds: 0 plain, 13 lamp, 19 paint of the instance, 37 car glass, 38 bright metal.
 *
 * A type lists its roof line `atas` and its window line `sabuk` as [x, y] from tail to nose, half width w and half width of the roof rw,
 * the windscreen `depan` and rear window `blkg` as ranges of x, the side windows `kaca` and the dark pillars `tiang` between them.
 */
const CAT = 19, LAMPU = 13, KACA = 37, KROM = 38, HITAM = 0x1b1d20, KARET = 0x17181a, PUTIH = 0xe4eaee, MERAH = 0xb81a14, KUNING = 0xff9a22;
export const TIPE = {
  mobil: { w: 0.865, rw: 0.62, r: 0.31, roda: [-1.32, 1.36], ambang: 0.23, tiang: [[-1.42, -1.33], [-0.42, -0.33]], kaca: [-1.98, 1.24], depan: [0.58, 1.3], blkg: [-2.13, -1.96], rel: [-1.6, 0.2, 1.7],
    atas: [[-2.18, 1.02], [-2.13, 1.2], [-1.96, 1.57], [-1.6, 1.66], [-0.6, 1.7], [0.2, 1.68], [0.58, 1.6], [1.3, 1.05], [1.75, 0.98], [2.08, 0.86], [2.2, 0.74]], sabuk: [[-2.18, 0.98], [-1.9, 1.03], [0, 0.98], [1.3, 0.96], [1.75, 0.92], [2.08, 0.81], [2.2, 0.7]] },
  suv: { w: 0.925, rw: 0.68, r: 0.38, roda: [-1.36, 1.46], ambang: 0.34, hitam: true, tiang: [[-1.5, -1.4], [-0.42, -0.32]], kaca: [-2.02, 1.14], depan: [0.6, 1.2], blkg: [-2.25, -2.06], rel: [-1.8, 0.2, 1.86],
    atas: [[-2.32, 1.1], [-2.25, 1.32], [-2.06, 1.7], [-1.6, 1.81], [-0.4, 1.85], [0.3, 1.82], [0.6, 1.74], [1.2, 1.24], [1.8, 1.18], [2.2, 1.06], [2.36, 0.9]], sabuk: [[-2.32, 1.06], [-2, 1.15], [0, 1.11], [1.2, 1.1], [1.8, 1.08], [2.2, 0.99], [2.36, 0.86]] },
  hatch: { w: 0.835, rw: 0.59, r: 0.295, roda: [-1.16, 1.18], ambang: 0.21, tiang: [[-0.4, -0.31]], kaca: [-1.42, 0.94], depan: [0.34, 0.98], blkg: [-1.75, -1.46],
    atas: [[-1.83, 0.92], [-1.75, 1.08], [-1.46, 1.4], [-1.05, 1.49], [-0.25, 1.52], [0.12, 1.49], [0.34, 1.43], [0.98, 0.99], [1.4, 0.92], [1.72, 0.79], [1.84, 0.67]], sabuk: [[-1.83, 0.88], [-1.6, 0.96], [0, 0.92], [0.98, 0.9], [1.4, 0.86], [1.72, 0.74], [1.84, 0.63]] },
  mewah: { w: 0.925, rw: 0.7, r: 0.34, roda: [-1.5, 1.52], ambang: 0.22, kisi: true, tiang: [[-1.62, -1.5], [-0.5, -0.4]], kaca: [-2.18, 1.48], depan: [0.82, 1.55], blkg: [-2.38, -2.22],
    atas: [[-2.44, 1.1], [-2.38, 1.3], [-2.22, 1.73], [-1.8, 1.85], [-0.5, 1.89], [0.45, 1.86], [0.82, 1.77], [1.55, 1.14], [1.95, 1.06], [2.3, 0.94], [2.44, 0.81]], sabuk: [[-2.44, 1.05], [-2.2, 1.09], [0, 1.04], [1.55, 1.03], [1.95, 0.99], [2.3, 0.89], [2.44, 0.77]] },
  sedan: { w: 0.905, rw: 0.61, r: 0.32, roda: [-1.4, 1.44], ambang: 0.2, tiang: [[-0.46, -0.37]], kaca: [-1.34, 1.06], depan: [0.4, 1.12], blkg: [-1.74, -1.02],
    atas: [[-2.38, 0.86], [-2.3, 0.97], [-1.74, 1.03], [-1.02, 1.36], [-0.5, 1.44], [0.05, 1.45], [0.4, 1.38], [1.12, 0.98], [1.7, 0.91], [2.2, 0.77], [2.36, 0.65]], sabuk: [[-2.38, 0.82], [-2.2, 0.9], [-1.74, 0.95], [0, 0.92], [1.12, 0.9], [1.7, 0.85], [2.2, 0.72], [2.36, 0.61]] },
  pikap: { w: 0.9, rw: 0.67, r: 0.37, roda: [-1.36, 1.5], ambang: 0.34, hitam: true, bak: [-2.4, -0.92], tiang: [[0.14, 0.23]], kaca: [-0.68, 1.24], depan: [0.7, 1.3], blkg: [-0.83, -0.72],
    atas: [[-2.48, 1.08], [-2.4, 1.09], [-0.92, 1.1], [-0.83, 1.12], [-0.72, 1.62], [-0.45, 1.72], [0.2, 1.75], [0.45, 1.72], [0.7, 1.64], [1.3, 1.2], [1.85, 1.14], [2.26, 1.02], [2.42, 0.87]], sabuk: [[-2.48, 1.05], [-0.9, 1.07], [1.3, 1.07], [1.85, 1.04], [2.26, 0.95], [2.42, 0.83]] },
  /* A van with a closed body, two red stripes and a lamp bar; red lamps are those that the traffic law gives to ambulances */
  ambulans: { w: 0.94, rw: 0.79, r: 0.33, roda: [-1.55, 1.62], ambang: 0.25, tiang: [[0.52, 0.62]], kaca: [0.62, 1.72], depan: [1.18, 1.95], blkg: [-2.58, -2.42],
    atas: [[-2.62, 1.3], [-2.58, 1.62], [-2.42, 2.1], [-1.9, 2.2], [0, 2.22], [0.8, 2.2], [1.18, 2.08], [1.95, 1.22], [2.3, 1.07], [2.5, 0.92], [2.6, 0.78]], sabuk: [[-2.62, 1.22], [-2.4, 1.24], [0, 1.2], [1.95, 1.12], [2.3, 1.0], [2.5, 0.88], [2.6, 0.74]],
    hias(B, rinci) { for (const s of [-1, 1]) for (const [y, h] of [[0.98, 0.13], [0.86, 0.045]]) B.balok(-2.28, 1.12, y, y + h, Math.min(s * 0.9, s * 0.956), Math.max(s * 0.9, s * 0.956), 0xc3201b); B.balok(0.78, 1.02, 2.17, 2.25, -0.6, 0.6, 0x23262a); if (rinci > 1) for (const z of [-0.3, 0.3]) B.balok(-2.63, -2.6, 1.35, 1.85, z - 0.24, z + 0.24, 0x15181b, { k: KACA }); } },
};

const jepit = v => Math.max(0, Math.min(1, v)), halus = v => { v = jepit(v); return v * v * (3 - 2 * v); }, campur = (a, b, t) => a + (b - a) * t;
/** Curve through points that never overshoots them. */
function lengkung(P) {
  const n = P.length, d = [], m = []; for (let i = 0; i + 1 < n; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); for (let i = 0; i < n; i++) { const a = d[i - 1] ?? d[0], b = d[i] ?? d[n - 2]; m.push(a * b <= 0 ? 0 : 2 * a * b / (a + b)); }
  return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, u = t * t, v = u * t; return (2 * v - 3 * u + 1) * P[i][1] + (v - 2 * u + t) * h * m[i] + (3 * u - 2 * v) * P[i + 1][1] + (v - u) * h * m[i + 1]; };
}

function rakit(jenis, rinci, satuan) {
  const S = TIPE[jenis], B = new Halus(satuan, rinci < 2), { w: W, rw, r, roda, ambang } = S, X0 = S.atas[0][0], X1 = S.atas.at(-1)[0], atas = lengkung(S.atas), sabuk = lengkung(S.sabuk), RL = r + 0.055, SUDUT = 0.42, SEMPIT = 0.13, [D0, D1] = S.depan, [G0, G1] = S.blkg;
  const lebar = x => { const t = jepit(Math.max((x - X1 + SUDUT) / SUDUT, ((X0 + SUDUT * 0.7) - x) / (SUDUT * 0.7))); return W * (1 - SEMPIT * t * t); };
  // The nose bows in plan and leans back above the bumper; the tail does so less. Screens bulge in the middle
  const tekuk = (x, y, z) => { const q = (z / W) ** 2, a = halus((x - X1 + 0.8) / 0.8), b = halus((X0 + 0.6 - x) / 0.6), kd = x > D0 - 0.1 && x < D1 + 0.1 ? halus(1 - Math.abs((x - (D0 + D1) / 2) / (D1 - D0 + 0.2) * 2)) : 0, kb = x > G0 - 0.05 && x < G1 + 0.05 ? halus(1 - Math.abs((x - (G0 + G1) / 2) / (G1 - G0 + 0.1) * 2)) : 0; return x - a * (0.13 * q + 0.055 * ((y - 0.45) / 0.32) ** 2) + b * (0.07 * q + 0.03 * ((y - 0.6) / 0.4) ** 2) + (kd * 0.06 - kb * 0.04) * jepit(1 - (z / rw) ** 2) * jepit((y - sabuk(x)) * 8); };
  const bawah = x => { let y = ambang + 0.05 * halus((x - X1 + 0.35) / 0.35) + 0.1 * halus((X0 + 0.45 - x) / 0.45); for (const o of roda) { const d = Math.abs(x - o); if (d < RL) y = Math.max(y, r + Math.sqrt(RL * RL - d * d)); } return y; };
  const lekuk = x => roda.reduce((a, o) => Math.max(a, 1 - jepit((Math.abs(x - o) - RL * 0.7) / 0.2)), 0);
  /** Half a cross-section from the sill to the middle of the roof: [y, z]. */
  const irisan = x => {
    const w = lebar(x), b = sabuk(x), t = Math.max(b + 0.012, atas(x)), y0 = bawah(x), tg = Math.max(campur(ambang, b, 0.6), y0 + 0.05), k = halus((t - b - 0.03) / 0.3), rl = Math.min(0.1, (t - b) * 0.3), bl = 0.012 * lekuk(x), z1 = campur(w * 0.94, rw * Math.min(1, w / W + 0.03), 1), bak = S.bak && x < S.bak[1] + 0.01;
    const kabin = [[b + 0.012, w * 0.94], [t - rl, campur(w * 0.94, z1, 0.86)], [t - rl * 0.4, z1 * 0.965], [t - 0.012, z1 * 0.55], [t, 0]], kap = [0.18, 0.4, 0.66, 0.86, 1].map(f => { const a = f * 1.5708; return bak ? [b + 0.012, w * campur(0.95, 0.84, Math.min(1, f * 1.6))] : [b + (t - b) * Math.sin(a) ** 0.8, w * 0.955 * Math.cos(a)]; });
    return [[y0, w * 0.93 + bl], [campur(y0, tg, 0.42), w * 0.99 + bl], [tg, w + bl * 0.5], [b - 0.07, w * 0.985], [b, w * 0.955], ...kabin.map((q, i) => [campur(kap[i][0], q[0], k), campur(kap[i][1], q[1], k)])];
  };
  const X = [X0, X0 + 0.03, X0 + 0.12, X0 + 0.3, X1, X1 - 0.03, X1 - 0.12, X1 - 0.3, D0, D1, G0, G1, ...S.kaca, ...S.atas.map(q => q[0])]; for (const o of roda) { X.push(o - RL - 0.004, o + RL + 0.004); const n = [3, 5, 10][rinci]; for (let i = 0; i <= n; i++) X.push(o - Math.cos(i / n * Math.PI) * RL * 0.9995); }
  if (rinci) for (const t of S.tiang) X.push(...t); if (S.bak) X.push(...S.bak); if (rinci > 1) { for (const x of [D0, D1, G0, G1]) X.push(x - 0.025, x + 0.025); for (let x = X0; x < X1; x += 0.2) X.push(x); }
  X.sort((a, b) => a - b); const kunci = new Set([D0, D1, G0, G1, ...S.kaca, ...S.tiang.flat(), ...(S.bak || []), X0, X1]), rapat = [0.09, 0.03, 0.012][rinci], P = []; for (const x of X) { if (x < X0 - 1e-9 || x > X1 + 1e-9) continue; const l = P.at(-1); if (l === undefined || x - l > rapat || x - l > 0.0035 && (roda.some(o => Math.abs(Math.abs(x - o) - RL) < 0.006))) P.push(x); else if (kunci.has(x) && x - l > 1e-6 && !kunci.has(l)) P[P.length - 1] = x; }
  const J = rinci ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 2, 4, 5, 6, 7, 9], M = J.length, sisi = x => { const q = irisan(x); return J.map(j => q[j]); };
  // Grid over the whole car: right sill, roof, left sill
  const T = P.map(x => { const q = sisi(x), a = q.map(([y, z]) => [tekuk(x, y, z), y, z]); return [...a, ...a.slice(0, -1).reverse().map(([p, y, z]) => [p, y, -z])]; }), K = T[0].length, N = T.map(t => t.map(() => [0, 0, 0]));
  const sil = (a, b, c, d) => { const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]; return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; }, sat = n => { const l = Math.hypot(...n) || 1; return n.map(v => v / l); };
  for (let i = 0; i + 1 < T.length; i++) for (let j = 0; j + 1 < K; j++) { let n = sil(T[i][j], T[i + 1][j], T[i + 1][j + 1], T[i][j + 1]); const m = [(T[i][j][1] + T[i + 1][j + 1][1]) / 2 - 0.7, (T[i][j][2] + T[i + 1][j + 1][2]) / 2]; if (n[1] * m[0] + n[2] * m[1] < 0) n = n.map(v => -v); for (const q of [N[i][j], N[i + 1][j], N[i][j + 1], N[i + 1][j + 1]]) for (let a = 0; a < 3; a++) q[a] += n[a]; }
  const id = new Map(), titik = (i, j, c, k) => { const s = `${i}_${j}_${c}_${k}`; let v = id.get(s); if (v === undefined) id.set(s, v = B.v(T[i][j], sat(N[i][j]), c, k)); return v; }, badan = [0xffffff, CAT], kaca = [0x0e1114, KACA], hitam = [HITAM, 0];
  const bahan = (x, j) => { const a = J[j], b = J[j + 1], dalam = ([p, q]) => x > p && x < q; if (b <= 1 || (S.hitam && b <= (rinci ? 1 : 2) && x > X0 + 0.2 && x < X1 - 0.2 && rinci)) return S.hitam || b <= 1 && x > roda[0] + RL && x < roda[1] - RL ? hitam : badan; if (a === 4 && b === 5 && dalam(S.kaca)) return hitam; if (a >= 5 && b <= 6 && dalam(S.kaca)) return S.tiang.some(dalam) ? hitam : kaca; if (a >= 7 && (dalam(S.depan) || dalam(S.blkg))) return kaca; if (a >= 7 && S.bak && dalam(S.bak)) return null; return badan; };
  for (let i = 0; i + 1 < T.length; i++) for (let j = 0; j + 1 < K; j++) { const m = bahan((P[i] + P[i + 1]) / 2, j < M - 1 ? j : K - 2 - j); if (!m) continue; const [a, b, c, d] = [titik(i, j, ...m), titik(i + 1, j, ...m), titik(i + 1, j + 1, ...m), titik(i, j + 1, ...m)]; B.I.push(a, b, c, a, c, d); }
  // Nose and tail faces
  for (const [x, s] of [[X0, -1], [X1, 1]]) { const q = irisan(x), kol = rinci ? [-1, -0.8, -0.4, 0, 0.4, 0.8, 1] : [-1, 0, 1], baris = (rinci ? [0, 1, 2, 3, 4] : [0, 2, 4]).map(j => kol.map(u => [q[j][0], q[j][1] * u])); baris.push(kol.map(u => [campur(q[4][0], q[9][0], 1 - u ** 4), q[4][1] * u])); const V = baris.map(b => b.map(([y, z]) => B.v([tekuk(x, y, z), y, z], sat([s, (y - 0.5) * 0.35, z * 0.3]), 0xffffff, CAT))); for (let i = 0; i + 1 < V.length; i++) for (let j = 0; j + 1 < kol.length; j++) B.I.push(V[i][j], V[i][j + 1], V[i + 1][j + 1], V[i][j], V[i + 1][j + 1], V[i + 1][j]); }

  /** Place on the nose (s = 1) or the tail (s = -1) at height y and distance z from the middle, `o` in front of the skin. */
  const ujung = (s, y, z, o) => { const a = s > 0 ? SUDUT : SUDUT * 0.7, k = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.abs(z) / W) / SEMPIT)), x = s > 0 ? X1 - a * (1 - k) : X0 + a * (1 - k); return [tekuk(x, y, z) + s * o, y, z]; };
  /** Panel that follows the nose or the tail between heights y0 and y1 (at the inner, then the outer end) and from z0 to z1. */
  const muka = (s, [a0, a1], [b0, b1], z0, z1, o, c, k = 0, n = 4) => { const V = []; for (let i = 0; i <= n; i++) { const t = i / n, z = campur(z0, z1, t), u = [campur(a0, b0, t), campur(a1, b1, t)]; V.push(u.map(y => { const p = ujung(s, y, z, o), l = Math.max(0, Math.abs(z) / W - (1 - SEMPIT)) / SEMPIT; return B.v([p[0], y, z + Math.sign(z) * o * l], sat([s, 0.12, Math.sign(z) * l * 1.6]), c, k); })); } for (let i = 0; i < n; i++) B.I.push(V[i][0], V[i + 1][0], V[i + 1][1], V[i][0], V[i + 1][1], V[i][1]); };
  const dua = f => { f(1); f(-1); }, yh = atas(X1) - 0.05, yb = atas(X0) - 0.05, n = rinci > 1 ? 6 : 3, kisi = S.kisi ? 0.3 : 0.15;
  dua(z => { muka(1, [yh - 0.115, yh], [yh - 0.06, yh + 0.055], z * W * 0.5, z * W * 0.96, 0.012, 0x202327, 0, n); muka(1, [yh - 0.095, yh - 0.018], [yh - 0.045, yh + 0.035], z * W * 0.54, z * W * 0.94, 0.02, PUTIH, LAMPU, n); if (rinci) muka(1, [yh - 0.12, yh - 0.1], [yh - 0.07, yh - 0.05], z * W * 0.56, z * W * 0.93, 0.02, KUNING, LAMPU, 3);
    if (S.blkg[1] - S.blkg[0] < 0.25 && !S.bak) muka(-1, [yb - 0.28, yb + 0.06], [yb - 0.24, yb + 0.05], z * W * 0.7, z * W * 0.97, 0.016, MERAH, LAMPU, n); else muka(-1, [yb - 0.17, yb], [yb - 0.17, yb], z * W * 0.62, z * W * 0.97, 0.016, MERAH, LAMPU, n); });
  muka(1, [yh - 0.02 - kisi, yh - 0.02], [yh - 0.02 - kisi, yh - 0.02], -W * 0.47, W * 0.47, 0.012, 0x121416, 0, n); muka(1, [ambang + 0.09, ambang + 0.22], [ambang + 0.09, ambang + 0.22], -W * 0.62, W * 0.62, 0.05, 0x121416, 0, n);
  if (rinci) {
    for (let i = 0; i < (S.kisi ? 4 : 2); i++) { const y = yh - 0.045 - i * (S.kisi ? 0.072 : 0.07); muka(1, [y - 0.012, y], [y - 0.012, y], -W * 0.45, W * 0.45, 0.022, 0xd0d4d6, KROM, n); }
    muka(1, [ambang + 0.24, ambang + 0.35], [ambang + 0.24, ambang + 0.35], -0.23, 0.23, 0.056, 0xe9e9e4, 0, 1); muka(-1, [yb - 0.3, yb - 0.19], [yb - 0.3, yb - 0.19], -0.23, 0.23, 0.02, 0xe9e9e4, 0, 1);
  }
  // Bumpers: a bar with rounded edges across each end
  for (const [s, y, h, o] of [[1, ambang + 0.05, 0.31, 0.045], [-1, ambang + 0.13, 0.26, 0.05]]) { const Z = rinci > 1 ? [-0.985, -0.95, -0.86, -0.6, -0.25, 0.25, 0.6, 0.86, 0.95, 0.985] : [-0.985, -0.86, -0.4, 0.4, 0.86, 0.985]; B.kulit(Z.map(z => { const e = Math.abs(z) > 0.97 ? 0.2 : 1; return [[0, -0.12], [0.1, 0.6], [0.55, 1], [0.86, 0.9], [1, 0.3], [1, -0.5], [0, -0.5]].map(([f, g]) => { const p = ujung(s, y + h * f, z * W, o * g * e); return [p[0], y + h * f, z * W * 1.004]; }); }), 0xffffff, S.hitam && s < 0 ? 0 : CAT, { warna: S.hitam && s < 0 ? () => HITAM : null }); }

  // Wheels in dark wells
  const sudut = (m, f) => Array.from({ length: m + 1 }, (q, i) => f(i / m * Math.PI));
  for (const x of roda) for (const s of [-1, 1]) {
    const zl = W * 0.975, m = [4, 6, 12][rinci], zd = zl - 0.3; { const L = sudut(m, a => [x + Math.cos(a) * RL, r + Math.sin(a) * RL]), V = L.map(([p, y]) => [zl, zd].map(z => B.v([p, y, s * z], sat([x - p, r - y, 0]), 0x0c0d0e))), o = B.v([x, r, s * zd], [0, 0, s], 0x08090a); for (let i = 0; i < m; i++) { B.I.push(V[i][0], V[i + 1][0], V[i + 1][1], V[i][0], V[i + 1][1], V[i][1], o, V[i][1], V[i + 1][1]); } }
    if (rinci > 1) B.kulit(sudut(m, a => [[RL - 0.012, 0.004], [RL - 0.006, S.hitam ? 0.026 : 0.014], [RL + (S.hitam ? 0.055 : 0.022), S.hitam ? 0.02 : 0.008], [RL + (S.hitam ? 0.06 : 0.03), -0.02]].map(([q, z]) => [x + Math.cos(a) * q, r + Math.sin(a) * q, s * (lebar(x) + 0.012 + z)])), S.hitam ? HITAM : 0xffffff, S.hitam ? 0 : CAT, { tutup: [false, false] });
    const zr = s * (zl - 0.115), wr = 0.2; if (!rinci) { const V = Array.from({ length: 7 }, (q, i) => { const a = i / 7 * 6.28319; return B.v([x + Math.cos(a) * r, r + Math.sin(a) * r, s * (zl - 0.015)], [0, 0, s], i % 2 ? 0x2c2e31 : KARET); }); for (let i = 1; i < 6; i++) B.I.push(V[0], V[i], V[i + 1]); continue; }
    B.roda(x, r, zr, r, wr, { n: rinci > 1 ? 20 : 9, pelek: 0x25282b }); const rp = r * 0.68, z = s * (zl - 0.03), jeruji = S.kisi ? 7 : 5; if (rinci < 2) { const o = B.v([x, r, z], [0, 0, s], 0xb9bdc0), V = Array.from({ length: 8 }, (q, i) => B.v([x + Math.cos(i * 0.785398) * rp * 0.92, r + Math.sin(i * 0.785398) * rp * 0.92, z], [0, 0, s], 0x7d8286)); for (let i = 0; i < 8; i++) B.I.push(o, V[i], V[(i + 1) % 8]); continue; }
    B.putar(x, r, r, () => { const cincin = (a, b, za, zb, c, k, q = 20) => { const V = Array.from({ length: q }, (e, i) => { const t = i / q * 6.28319, u = Math.cos(t), v = Math.sin(t); return [[a, za], [b, zb]].map(([l, d]) => B.v([x + u * l, r + v * l, z + s * d], sat([u * 0.4, v * 0.4, s]), c, k)); }); for (let i = 0; i < q; i++) { const e = (i + 1) % q; B.I.push(V[i][0], V[e][0], V[e][1], V[i][0], V[e][1], V[i][1]); } };
    cincin(rp * 0.9, rp * 1.04, 0.004, 0.012, 0xc4c8ca, KROM); cincin(0.001, rp * 0.24, 0.012, 0.004, 0xaeb2b5, KROM, 8); for (let i = 0; i < jeruji; i++) { const t = i / jeruji * 6.28319 + 0.3, u = Math.cos(t), v = Math.sin(t), q = [[0.16, -0.12], [0.93, -0.085], [0.93, 0.085], [0.16, 0.12]].map(([l, d]) => B.v([x + (u * l - v * d) * rp, r + (v * l + u * d) * rp, z + s * (l > 0.5 ? 0.004 : 0.01)], [0, 0, s], 0xb4b9bc, KROM)); B.I.push(q[0], q[1], q[2], q[0], q[2], q[3]); } });
  }
  B.balok(X0 + 0.25, X1 - 0.3, ambang - 0.06, ambang + 0.12, -W * 0.62, W * 0.62, 0x101113);

  if (S.bak) { const [a, b] = S.bak, y0 = r + RL + 0.0, y1 = sabuk(a) + 0.01, z = W * 0.8, V = (p, q, u, m) => B.v([p, q, u], m, 0x2a2d30), F = (q, m) => { const i = q.map(p => V(...p, m)); B.I.push(i[0], i[1], i[2], i[0], i[2], i[3]); }; F([[a, y0, -z], [b, y0, -z], [b, y0, z], [a, y0, z]], [0, 1, 0]); dua(s => F([[a, y0, s * z], [b, y0, s * z], [b, y1, s * z], [a, y1, s * z]], [0, 0, -s])); F([[a, y0, -z], [a, y0, z], [a, y1, z], [a, y1, -z]], [1, 0, 0]); F([[b, y0, -z], [b, y0, z], [b, y1, z], [b, y1, -z]], [-1, 0, 0]); if (rinci > 1) dua(s => B.pipa([[-1.75, y1 - 0.02, s * (z + 0.03)], [-1.05, 1.5, s * (z - 0.08)], [-0.95, 1.52, s * (z - 0.1)]], 0.03, 0x1d1f22, { n: 6 })); }
  /** Distance of the flank from the middle at height y. */
  const panggul = (x, y) => { const q = irisan(x); for (let i = 0; i < 7; i++) if (y <= q[i + 1][0]) return campur(q[i][1], q[i + 1][1], jepit((y - q[i][0]) / Math.max(1e-6, q[i + 1][0] - q[i][0]))); return q[7][1]; };
  if (!rinci) return B;
  const yk = sabuk(D1) + 0.07, xk = campur(D0, D1, 0.72); dua(s => { const z = panggul(xk, sabuk(xk)); B.badan([[xk - 0.05, yk, 0.055, 0.085, 3], [xk + 0.03, yk, 0.07, 0.1, 2.6], [xk + 0.1, yk - 0.005, 0.03, 0.06, 2.2]], 0xffffff, { n: 8, k: CAT, z: s * (z + 0.1) }); B.balok(xk - 0.02, xk + 0.04, yk - 0.07, yk - 0.035, Math.min(s * (z - 0.02), s * (z + 0.1)), Math.max(s * (z - 0.02), s * (z + 0.1)), HITAM); });
  if (rinci < 2) return B;
  // Door gaps, handles, a rail on the roof, wipers, fin and exhaust
  const garis = (x, y0, y1, s, l, c = 0x0e0f10, k = 0) => { const V = []; for (let i = 0; i <= 4; i++) { const y = campur(y0, y1, i / 4), z = s * (panggul(x, y) + 0.004); V.push([B.v([x - l / 2, y, z], [0, 0.05, s], c, k), B.v([x + l / 2, y, z], [0, 0.05, s], c, k)]); } for (let i = 0; i < 4; i++) B.I.push(V[i][0], V[i][1], V[i + 1][1], V[i][0], V[i + 1][1], V[i + 1][0]); };
  const pintu = [...S.tiang.map(t => (t[0] + t[1]) / 2), D1 - 0.12]; if (S.bak) pintu.unshift(S.kaca[0] + 0.02); else if (S.tiang.length < 2) pintu.unshift(roda[0] + RL * 0.9);
  dua(s => { for (const x of pintu) garis(x, Math.max(bawah(x) + 0.06, ambang + 0.1), sabuk(x) - 0.005, s, 0.016); for (const x of pintu.slice(1)) { const y = sabuk(x) - 0.13, z = s * (panggul(x - 0.2, y) + 0.012); B.badan([[x - 0.29, y, 0.008, 0.008, 3], [x - 0.24, y, 0.019, 0.014, 3], [x - 0.13, y, 0.019, 0.014, 3], [x - 0.09, y, 0.008, 0.008, 3]], 0xc9cdd0, { n: 6, k: S.kisi ? KROM : CAT, z }); }
    if (S.rel) { const [a, b, y] = S.rel, z = s * rw * 0.93; B.pipa([[a, y - 0.05, z], [a + 0.12, y + 0.025, z], [b - 0.12, y + 0.02, z], [b, y - 0.05, z]], 0.02, 0x9ea3a6, { n: 5, k: KROM }); } });
  for (const z of [-0.42, 0.12]) { const f = (t, o) => { const x = campur(D1, D0, t), y = atas(x), q = tekuk(x, y, z); return [q + 0.02, y + 0.008, z + o]; }; B.pipa([f(0.05, 0), f(0.32, 0.4)], 0.011, 0x0d0e0f, { n: 3 }); }
  if (!S.bak) { const x = G1 + 0.22, y = atas(x); B.bilah([[[x + 0.12, y - 0.01, 0], [x - 0.1, y - 0.01, 0]], [[x - 0.02, y + 0.075, 0], [x - 0.1, y + 0.07, 0]]], 0.035, 0xffffff, { k: CAT }); }
  B.pipa([[X0 + 0.16, ambang + 0.04, W * 0.55], [X0 + 0.02, ambang + 0.03, W * 0.55]], 0.032, 0x8b8f92, { n: 7, k: KROM }); return B;
}

/** rinci 2: close to the camera; 1: across the street and in car parks; 0: a car park seen from above. */
export function mobil(jenis, rinci = 2, satuan = 0.0005) {
  const B = rakit(jenis, rinci, satuan), { P, N, I } = B; TIPE[jenis].hias?.(B, rinci);
  // Plates of both sides share one builder, so turn each triangle to the side its normals point to
  for (let i = 0; i < I.length; i += 3) {
    const [a, b, c] = [I[i], I[i + 1], I[i + 2]], u = P[b].map((v, k) => v - P[a][k]), w = P[c].map((v, k) => v - P[a][k]), n = [0, 1, 2].map(k => N[a][k] + N[b][k] + N[c][k]);
    if ((u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2] < 0) { I[i + 1] = c; I[i + 2] = b; }
  }
  return B;
}
