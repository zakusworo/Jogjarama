import { Lintasan } from './angkutan.js';
import { bahanOrang, bahanTapak } from './bahan.js';
import * as H from './hias.js';
import { rayaPada } from './kalender.js';
import { geoTapak } from './kendaraan.js';
import { Kerumunan } from './kerumunan.js';
import { Kawanan, Rombongan } from './mesin.js';
import { BAJU, sepasang } from './pejalan.js';
import { bibitKembang, Z, Zarah } from './zarah.js';

/**
 * Celebrations on the map: Santa over the churches, fireworks, dragon, food mountains, sky lanterns and the rest.
 * kalender.js says when, hias.js holds the shapes; what is known about each and what is invented stands in
 * docs/research/yogya-celebrations.md. A scene is built when its day comes and writes instances only, so a frame builds no
 * mesh. All of it is simulation.
 */
const TAU = 6.28319, MATI = [], o = {}, petak = (x, z) => Math.round(x / 4) * 8192 + Math.round(z / 4), acak = n => { const v = Math.sin(n * 91.345 + 47.853) * 43758.5453; return v - Math.floor(v); }, R = Math.random, antara = (a, b) => a + (b - a) * R();
/** Churches: middle, reach, and free ground in the yard, found from the outlines and streets of OpenStreetMap. */
const GEREJA = [
  [5879.8, 598.1, 28, [[5882.8, 579.6], [5901.3, 585.1], [5879.3, 574.6]]], [6792.8, 299.7, 20, [[6771.3, 304.2], [6772.3, 298.2], [6773.3, 292.2], [6766.3, 300.7]]],
  [7905.5, 995.3, 19, [[7923, 983.3], [7889.5, 986.3], [7892, 978.8], [7917, 1011.8], [7889, 990.3], [7888, 993.8], [7887.5, 997.8], [7889, 1007.8], [7893, 1008.3], [7897, 1008.8], [7901, 1009.3], [7887, 1001.8]], 'botol'],
  [6092.4, 2218.8, 29, [[6075.9, 2244.3], [6075.9, 2237.8], [6075.9, 2231.3], [6076.4, 2225.3]]], [5493.1, 2139.6, 35, [[5497.6, 2119.1], [5504.6, 2127.6], [5505.1, 2121.6], [5506.6, 2133.6]]], [4275, 3701.7, 20, [[4289, 3714.7], [4259, 3716.7], [4255, 3711.2]]],
  [4644.5, 1044.2, 29, [[4651.5, 1027.7], [4665.5, 1028.2], [4621.5, 1027.7], [4645.5, 1028.2]]], [5528.7, -205.6, 26, [[5515.2, -222.6], [5508.7, -222.6], [5521.2, -222.1]]], [5181, 1819.3, 16, [[5189.5, 1829.8], [5182.5, 1829.3], [5175.5, 1828.8]]], [4963.5, 896.3, 23, [[4971, 919.3], [4951, 917.8], [4957, 918.3]]],
  [6097.3, 1318.5, 16, [[6079.3, 1321], [6093.8, 1311.5]]], [6621.8, 2975.6, 17, [[6608.8, 2962.1], [6636.8, 2965.1], [6607.8, 2968.1]]], [3666.3, 2597.3, 19, [[3655.3, 2613.8], [3661.3, 2614.8], [3675.8, 2620.3]]], [4291.3, 1922.9, 19, [[4277.3, 1917.4], [4277.3, 1923.9], [4277.3, 1930.4]]],
];
/** Doors of five large mosques: x, z, direction of the first view. */
const MASJID = [[4962, 2333.5, 1.5], [5150, 4564, 0.2], [5672.8, 352, 0.8], [6872, -1062, 0.8], [6358, 2003, 0.6]];
/** Shapes with the largest number in one picture; `true` marks people, whose joints move. */
const BENTUK = {
  pohon: [H.pohonNatal, 60], botol: [H.pohonBotol, 14], rusaA: [() => H.rusa(1), 8], rusaB: [() => H.rusa(-1), 8], merahA: [() => H.rusa(1, true), 1], merahB: [() => H.rusa(-1, true), 1], seluncur: [H.seluncur, 1], kado: [H.kado, 12], kadoDiam: [() => H.kado(false), 24], telur: [H.telur, 90], kelinci: [H.kelinci, 12],
  untai6: [() => H.untaian(6.4, 4), 50], untai9: [() => H.untaian(9.6, 6), 40], kepalaNaga: [H.kepalaNaga, 1], badanNaga: [H.badanNaga, 16], ekorNaga: [H.ekorNaga, 1], mustika: [H.mustika, 1], singaA: [() => H.barongsai(1), 4], singaB: [() => H.barongsai(-1), 4], ogoh: [H.ogoh, 6],
  kakung: [() => H.gunungan('kakung'), 5], putri: [() => H.gunungan('putri'), 4], gajahA: [() => H.gajah(1), 2], gajahB: [() => H.gajah(-1), 2], wirabraja: [H.wirabraja, 48, true], lurik: [H.lurik, 48, true], genderang: [H.genderang, 16, true], pemikul: [H.pemikul, 64, true], abdi: [H.abdi, 96, true], panji: [H.panji, 12, true],
  obor: [H.obor, 60], masjid: [H.masjidLampion, 3], bulan: [H.bulan, 10], bedug: [H.gerobakBedug, 2], lampion: [H.lampionTerbang, 460], lentera: [H.lentera, 60], lilin: [H.lilin, 60], pocong: [H.pocong, 6], kunti: [H.kunti, 4],
  bendera: [H.bendera, 190], umbul: [H.umbul, 190], pinang: [H.pinang, 3], panjat0: [() => H.pemanjat(0), 8], panjat1: [() => H.pemanjat(1), 8], panjat2: [() => H.pemanjat(2), 8], kayon: [H.kayon, 2], ganesha: [H.ganesha, 1], semar: [H.semar, 1], penari: [H.penari, 48, true], naga2: [H.layangNaga, 90], sayap: [H.layangSayap, 16], gurita: [H.layangGurita, 4], odong: [H.odong, 24],
  lapakA: [() => H.lapak(0), 130], lapakB: [() => H.lapak(1), 130], gapura: [H.gapuraRamadan, 2], tali: [H.taliLampu, 50], santri: [H.santri, 90, true], duduk: [() => H.duduk(), 60], dudukB: [() => H.duduk('hijab'), 40],
  gong: [H.gong, 2], bonang: [H.bonang, 2], saron: [H.saron, 12], niyagaA: [() => H.niyaga(0), 20], niyagaB: [() => H.niyaga(1), 20], bakul: [H.bakul, 14], lampu: [H.lampu, 6], pemanahA: [() => H.pemanah(1), 14], pemanahB: [() => H.pemanah(0), 14], panah: [H.panah, 60], bandul: [H.bandul, 1],
};
/** Without a light of their own at night. */
const GELAP = new Set(['umbul', 'bendera', 'telur', 'kelinci', 'pinang', 'panjat0', 'panjat1', 'panjat2', 'kadoDiam', 'lentera', 'pemanahA', 'pemanahB', 'panah', 'bandul']), SENYAP = new Set(['suro', 'hantu', 'peziarah']);
const REDUP = new Set(['duduk', 'dudukB', 'lapakA', 'lapakB', 'bakul', 'niyagaA', 'niyagaB']), LURIK = [0x6d4a34, 0x3d4a66, 0x5a5550, 0x4a5a3c, 0x7a5a2c];
const NEON = [0x22e06a, 0xff3aa0, 0x28b4ff, 0xffb020, 0xa05aff, 0xff4030, 0x30ffe0], WARNA = [0xd8342c, 0xf0b428, 0x2f7fc8, 0x3aa05a, 0xe070a0, 0x8a50c0];

/** Shortest way along the streets through the points, on foot, so one-way signs do not count. */
export function rute(L, titik) {
  const N = L.keluar.length; if (!L.tetangga) { L.tetangga = Array.from({ length: N }, () => []); for (const e of L.E) if (!e.H && e.L > 0.4) { L.tetangga[e.a].push([e, 0, e.b]); L.tetangga[e.b].push([e, 1, e.a]); } }
  const dekat = ([x, z]) => { let b = 0, d = 1e18; for (let i = 0; i < N; i++) { if (!L.tetangga[i].length) continue; const q = (L.nx(i) - x) ** 2 + (L.nz(i) - z) ** 2; if (q < d) { d = q; b = i; } } return b; }, S = titik.map(dekat), P = [];
  for (let k = 1; k < S.length; k++) {
    const jarak = new Float64Array(N).fill(Infinity), dari = new Array(N), T = [[0, S[k - 1]]], isi = q => { let i = T.push(q) - 1; while (i) { const j = (i - 1) >> 1; if (T[j][0] <= T[i][0]) break; [T[i], T[j]] = [T[j], T[i]]; i = j; } }, ambil = () => { const a = T[0], b = T.pop(); if (T.length) { T[0] = b; let i = 0; for (;;) { let j = 2 * i + 1; if (j >= T.length) break; if (j + 1 < T.length && T[j + 1][0] < T[j][0]) j++; if (T[i][0] <= T[j][0]) break; [T[i], T[j]] = [T[j], T[i]]; i = j; } } return a; };
    jarak[S[k - 1]] = 0; while (T.length) { const [d, n] = ambil(); if (n === S[k]) break; if (d > jarak[n]) continue; for (const [e, arah, m] of L.tetangga[n]) if (d + e.L < jarak[m]) { jarak[m] = d + e.L; dari[m] = [e, arah, n]; isi([jarak[m], m]); } }
    const E = []; for (let n = S[k]; n !== S[k - 1]; n = dari[n][2]) { if (!dari[n]) return null; E.unshift(dari[n]); } for (const [e, arah] of E) { const Q = []; for (let i = 0; i < e.P.length; i += 2) Q.push([e.P[i], e.P[i + 1]]); if (arah) Q.reverse(); for (const q of Q) if (!P.length || Math.hypot(q[0] - P.at(-1)[0], q[1] - P.at(-1)[1]) > 0.3) P.push(q); }
  }
  return P.length > 1 ? new Lintasan(P.flat()) : null;
}

export class Perayaan {
  constructor(app) { this.app = app; this.k = {}; this.S = new Map(); this.L = []; this.t = 0; this.kosong = true; this.isi = new Set(); }
  /** Sets the celebrations of an hour. Returns true when they changed. */
  atur(hari, jam) {
    const L = rayaPada(hari, jam, this.app.peta.map), k = L.map(r => r.id).join(); if (k === this.kunci) return false; this.kunci = k; this.L = L; for (const id of [...this.S.keys()]) if (!L.some(r => r.id === id)) this.S.delete(id); for (const r of L) if (!this.S.has(r.id)) this.S.set(r.id, ADEGAN[r.id](this)); if (this.bahan) this.bahan.uniforms.uB.value.w = L.some(r => SENYAP.has(r.id)) ? 0 : 0.13; return true;
  }
  // tools of the scenes
  pakai(...N) {
    const M = this.app.M; this.bahan ||= bahanOrang(); for (const n of N) if (!this.k[n]) { const [f, max, orang] = BENTUK[n]; const q = this.k[n] = orang ? new Rombongan(M, f().geo(), max) : new Kawanan(M, f().geo(), 0.001, max); if (orang) q.mesh.material = this.bahan; else q.mesh.material.uniforms.uB.value.w = GELAP.has(n) ? 0 : REDUP.has(n) ? 0.06 : 0.17; }
    if (!this.tapak) { this.tapak = new Kawanan(M, geoTapak(-0.5, 0.5, 1), 0.01, 260); this.tapak.mesh.material = bahanTapak(false); this.tapak.mesh.renderOrder = 40; this.massa = new Kerumunan(M); for (const q of this.massa.semua) q.mesh.material = this.bahan; }
  }
  zarah() { return this.Q ||= new Zarah(this.app.M.scene, 9000); }
  dalam(x, y, z, jauh) { const p = this.app.K.c.position, d = Math.hypot(x - p.x, y - p.y, z - p.z) / (this.app.K.k || 1); return d < jauh && (d < 45 || this.tampak(x, z, y)); }
  taruh(n, x, y, z, ry, s = 1, warna = 0xffffff, jauh = 1500) { const q = this.k[n]; if (q.n >= q.max || !this.dalam(x, y, z, jauh)) return; q.tulis(q.n, x, y, z, ry, s); q.warna(q.n++, warna); }
  /** Somebody in costume; `s` is the way walked, which moves the legs. */
  jalan(n, x, y, z, ry, s, v = 1.1, sel = 0) { const q = this.k[n]; if (q.n >= q.max || !this.dalam(x, y, z, 420)) return; q.tulis(q.n, x, y, z, ry, 0.95 + sel % 7 * 0.012); q.langkah(q.n++, s / sepasang(1, v) * TAU % TAU, v ? 1 : 0, 0xffffff, sel * 37 % 255); this.bayang(x, y, z, ry, 0.6, 0.55); }
  orang(i, x, y, z, ry, s = 0, v = 0, warna) { if (this.massa.orang(i * 5 + (i >> 2), x, y, z, ry, v ? s / sepasang(1, v) * TAU % TAU : acak(i) * TAU, v ? 1 : 0, warna ?? BAJU[Math.floor(acak(i * 1.7) * BAJU.length)], i * 53 % 255, 0.93 + acak(i) * 0.12)) this.bayang(x, y, z, ry, 0.6, 0.55); }
  bayang(x, y, z, ry, l, w) { const q = this.tapak; if (q.n >= q.max || this.app.K.now.d > 400) return; q.tulis(q.n, x, y + 0.04, z, ry, 1); q.ukur(q.n++, l, w); }
  tinggi(x, z) { return this.app.K.tinggi(x, z); }
  /** Members of a procession on a line: [metres behind the head, metres to the side, function(pose, way)]. */
  arak(J, s0, A) { for (const [d, g, f] of A) { const s = s0 - d; if (s < 0.6 || s > J.L - 0.6) continue; J.at(s, o, g, 0.8); o.y = this.tinggi(o.x, o.z); this.isi.add(petak(o.x, o.z)); f(o, s, d); } }
  /** Is a vehicle in the way of a procession? It is not drawn there. */
  sibuk(b) { const q = this.isi; if (!q.size) return false; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (q.has(petak(b.x + i * 4, b.z + j * 4))) return true; return false; }
  /** Standing people in a ring who look at its middle. */
  lingkar(x, z, r, n, bibit = 0, dari = 0, sampai = TAU) { for (let i = 0; i < n; i++) { const a = dari + (i + 0.5) / n * (sampai - dari), q = r + acak(i + bibit) * 2.4, px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; this.orang(i + bibit, px, this.tinggi(px, pz), pz, Math.atan2(pz - z, x - px)); } }
  dengar(x, z, r) { const n = this.app.K.now; return Math.max(0, 1 - Math.hypot(x - n.x, z - n.z) / r) * Math.max(0, 1 - n.d / 1100); }

  maju(dt, hujan) {
    const { app } = this, { K, M, bencana } = app, on = this.S.size && !bencana.ada; if (this.Q) { this.Q.uAngin.value.set(app.angin[0], app.angin[1]); this.Q.maju(dt); } if (!on) { if (!this.kosong) { this.kosong = true; this.isi.clear(); for (const q of Object.values(this.k)) { q.n = 0; q.kirim(true); } this.tapak.n = 0; this.tapak.kirim(true); this.massa.mulai(K, () => false); this.massa.usai(); } return; }
    this.kosong = false; this.t += dt; this.dt = dt; this.hujan = hujan; const F = M.frustum; this.tampak ||= (x, z, y = 1) => { const q = this.titik ||= K.c.position.clone(); q.set(x, y + 1, z); if (F.containsPoint(q)) return true; q.y += 6; return F.containsPoint(q); };
    this.isi.clear(); for (const q of Object.values(this.k)) q.n = 0; this.tapak.n = 0; this.massa.mulai(K, this.tampak); for (const s of this.S.values()) s.maju(dt, this.t); for (const q of Object.values(this.k)) q.kirim(true); this.tapak.kirim(true); this.massa.usai();
  }
  /** Sounds as [loop, level] at the view. */
  suara() { return !this.S.size || this.app.bencana.ada ? MATI : [...this.S.values()].flatMap(s => s.suara?.() || MATI); }
}

/** Moment of a procession: how far its head has come since the hour `mulai`, starting again when the tail has left. */
const maju = (E, mulai, v, L, ekor) => { const d = ((E.app.detik / 3600 - mulai + 24) % 24) * 3600; return (d * v) % (L + ekor); };
const kembang = (E, x, y, z, warna, r, jenis = 0) => {
  const Q = E.zarah(), v = r * 1.6, n = jenis === 1 ? 80 : jenis === 2 ? 130 : 190, a0 = R() * TAU, m = antara(0.2, 0.8); Q.tambah(Z.kembang, x, y, z, 0, 0, 0, 0.22, r * 0.25, r * 0.12, bibitKembang(warna)); for (let i = 0; i < n; i++) { let a = R() * TAU, u = R() * 2 - 1, k = antara(0.86, 1); if (jenis === 1) { a = i / n * TAU + a0; u = Math.sin(a) * m; } const h = Math.sqrt(1 - u * u), w = jenis === 3 && i % 2 ? warna + 2 : warna; Q.tambah(Z.kembang, x, y, z, Math.cos(a) * h * v * k, u * v * k + (jenis === 2 ? v * 0.25 : 0), Math.sin(a) * h * v * k, jenis === 2 ? antara(3, 3.9) : antara(1.7, 2.5), 0.95, 0.35, bibitKembang(w)); }
};
const roket = (E, x, z, tinggi, warna, r, jenis) => { const Q = E.zarah(), y = E.tinggi(x, z), dx = antara(-7, 7), dz = antara(-7, 7); for (let i = 0; i < 12; i++) Q.tambah(Z.kembang, x, y + 2, z, dx, tinggi * 1.83, dz, 1.15, 0.9, 0.3, bibitKembang(1), i * 0.018); (E.nanti ||= []).push([E.t + 1.2, () => { kembang(E, x + dx * 0.53, y + tinggi, z + dz * 0.53, warna, r, jenis); E.app.suara.ledak(x, z, 0.55, 1.1, 260); }]); };
const jadwalkan = E => { if (E.nanti) E.nanti = E.nanti.filter(([t, f]) => { if (E.t < t) return true; f(); return false; }); };

/** Ways along the streets that end at a door, from up to `R` metres away: nearest street, then a search outwards on foot. */
export function jalanKe(L, x, z, R = 170, n = 8) {
  let b = null, d = 1e9; for (const e of L.E) { if (e.H || e.L < 2) continue; const c = L.nx(e.a) - x, g = L.nz(e.a) - z; if (Math.min(c * c + g * g, (L.nx(e.b) - x) ** 2 + (L.nz(e.b) - z) ** 2) > (e.L + 90) ** 2) continue; for (let s = 0; s <= e.L; s += 2) { L.titik(e, 0, s, 0, o); const q = Math.hypot(o.x - x, o.z - z); if (q < d) { d = q; b = [e, s, o.x, o.z]; } } }
  if (!b || d > 80) return []; const [e0, s0] = b, D = new Map([[e0.a, s0], [e0.b, e0.L - s0]]), dari = new Map(), T = [e0.a, e0.b], cabang = new Set(); rute(L, [[x, z]]);
  while (T.length) { T.sort((p, q) => D.get(q) - D.get(p)); const m = T.pop(); if (D.get(m) > R) continue; for (const [e, arah, k] of L.tetangga[m]) { const w = D.get(m) + e.L; if (e === e0 || w >= (D.get(k) ?? 1e9)) continue; D.set(k, w); dari.set(k, [e, arah, m]); cabang.add(m); T.push(k); } }
  return [...D.keys()].filter(k => !cabang.has(k) && D.get(k) > 25).slice(0, n).map(k => { const P = [], titik = (e, balik) => { const Q = []; for (let i = 0; i < e.P.length; i += 2) Q.push([e.P[i], e.P[i + 1]]); return balik ? Q.reverse() : Q; }; let m = k; while (dari.has(m)) { const [e, arah, p] = dari.get(m); P.push(...titik(e, !arah)); m = p; } const Q = titik(e0, m === e0.b), akhir = Q.filter(([u, v]) => (m === e0.a ? 1 : -1) * (b[1] - Math.hypot(u - e0.P[0], v - e0.P[1])) > 1); P.push(...akhir, [b[2], b[3]], [x, z]); return P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0.3); }).filter(P => P.length > 1).map(P => new Lintasan(P.flat()));
}
/** People who walk to a house of worship near the view and home again. T: doors; S: hours [first arrival, last, first departure, last]. */
function jemaah(E, T, S, tokoh) {
  const J = new Map(); let G = T[0];
  return { pusat: () => G, maju() {
    const q = E.app.K.now, dekat = T.filter(a => Math.hypot(a[0] - q.x, a[1] - q.z) < 420).sort((a, b) => Math.hypot(a[0] - q.x, a[1] - q.z) - Math.hypot(b[0] - q.x, b[1] - q.z)).slice(0, 3); if (dekat[0]) G = dekat[0]; const jam = E.app.detik / 3600;
    dekat.forEach((a, g) => { let W = J.get(a); if (!W) { W = jalanKe(E.app.lalin, a[0], a[1]); J.set(a, W); } if (!W.length) return; const n = g ? 40 : 110; for (let i = 0; i < n; i++) { const P = W[i % W.length], v = 1 + acak(i + 3) * 0.35, lama = P.L / v / 3600, sisi = (i % 2 ? 1 : -1) * (0.7 + acak(i + 9) * 1.1); for (const [a0, a1, b0, b1] of S) for (const [awal, akhir, balik] of [[a0, a1, 0], [b0, b1, 1]]) {
      const w = jam - awal - acak(i * 1.3 + g) * lama, k = Math.floor(w / lama), mulai = k * lama + acak(i * 1.3 + g) * lama, f = mulai / (akhir - awal); if (w < 0 || f > 1 || acak(i * 3.1 + k) > (balik ? 1 - f * 0.7 : 0.25 + f * 0.75)) continue; const u = (w / lama - k) * P.L, s = balik ? P.L - u : u; if (s < 0.5 || s > P.L - 0.5) continue;
      P.at(s, o, sisi * Math.min(1, (P.L - s) / 8), 0.6); tokoh(i + g * 120, o.x, E.tinggi(o.x, o.z), o.z, o.ry + balik * Math.PI, u, v); } } });
  } };
}

const ADEGAN = {
  pohon(E) { E.pakai('pohon', 'botol'); const A = GEREJA.flatMap(([, , , P, b], g) => P.map(([x, z], i) => [b || 'pohon', x, z, (b ? 0.95 : 1.2) + acak(g * 9 + i) * 0.3, acak(g + i * 5) * TAU])); return { lihat: () => [7894, 1000, 46, -0.7, 0.36], maju() { for (const [n, x, z, s, ry] of A) E.taruh(n, x, 0, z, ry, s); } }; },

  /** The sleigh circles the church nearest to the view and lets presents fall into its yard. */
  natal(E) {
    E.pakai('rusaA', 'rusaB', 'merahA', 'merahB', 'seluncur', 'kado', 'kadoDiam'); const B = E.app.peta.bangunan, atap = (x, z) => B.reduce((a, b) => { const d = Math.hypot(b[2] - x, b[3] - z); return d < a[0] ? [d, b[7]] : a; }, [40, 14])[1], G = GEREJA.map(([x, z, r, P]) => ({ x, z, P, y: atap(x, z) + 13, R: r + 13 })), J = [], K = []; let tuju = G[0], p = null, w = 0, nanti = 3, n = 0;
    const dekat = () => { const q = E.app.K.now; return G.reduce((a, b) => (Math.hypot(b.x - q.x, b.z - q.z) < Math.hypot(a.x - q.x, a.z - q.z) - 25 ? b : a), tuju); }, belakang = d => { let s = 0; for (let i = J.length - 1; i > 0; i--) { const a = J[i], b = J[i - 1], l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (s + l >= d) { const f = (d - s) / l; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, Math.atan2(-(a[2] - b[2]), a[0] - b[0])]; } s += l; } return null; };
    const mulai = () => { p = [tuju.x + tuju.R, tuju.y, tuju.z]; w = Math.PI / 2; J.length = 0; for (let i = 40; i >= 0; i--) J.push([p[0], p[1], p[2] - i]); }; tuju = dekat(); mulai(); let kini = [...p, 0];
    return {
      ikut: () => ({ x: kini[0], y: kini[1], z: kini[2] }), lihat: () => { const q = E.app.K.now; tuju = dekat(); if (Math.hypot(tuju.x - q.x, tuju.z - q.z) > 200) tuju = G[0]; mulai(); const h = tuju; return [h.x, h.z, 105, 0.7, 0.42]; }, langsung: true,
      maju(dt, t) {
        const h = dekat(); if (h !== tuju) { tuju = h; if (Math.hypot(h.x - p[0], h.z - p[2]) > 2200) mulai(); } const dx = p[0] - tuju.x, dz = p[2] - tuju.z, l = Math.hypot(dx, dz), a = Math.atan2(dz, dx) + 0.45, x = tuju.x + Math.cos(a) * tuju.R, z = tuju.z + Math.sin(a) * tuju.R, v = l > tuju.R * 3 ? 55 : 12.5, mau = Math.atan2(z - p[2], x - p[0]), beda = Math.atan2(Math.sin(mau - w), Math.cos(mau - w)); w += Math.max(-1.5 * dt, Math.min(1.5 * dt, beda)); const y = tuju.y + Math.sin(t * 0.55) * 2.2;
        p[0] += Math.cos(w) * v * dt; p[2] += Math.sin(w) * v * dt; p[1] += Math.max(-9 * dt, Math.min(9 * dt, y - p[1])); if (dt && Math.hypot(p[0] - J.at(-1)[0], p[2] - J.at(-1)[2]) > 0.4) { J.push([...p]); if (J.length > 90) J.shift(); }
        const lompat = Math.floor(t * 3.4), Q = E.zarah(); for (let i = 0; i < 9; i++) { const q = belakang(i ? 3.1 + ((i - 1) >> 1) * 3.05 : 0.3); if (!q) continue; const s = i ? (i % 2 ? 0.82 : -0.82) : 0, f = (lompat + i) % 2, X = q[0] + Math.sin(q[3]) * s, zz = q[2] + Math.cos(q[3]) * s; E.taruh((i ? 'rusa' : 'merah') + (f ? 'A' : 'B'), X, q[1] + 0.12 * Math.sin(t * 10.7 + i * Math.PI), zz, q[3], 1.5, 0xffffff, 2600); }
        const S = belakang(18.4); if (!S) return; kini = S; if (dt && Math.floor(t / 0.29) !== E.genta) { E.genta = Math.floor(t / 0.29); const c = E.app.K.now, v = Math.max(0, 1 - Math.hypot(S[0] - c.x, S[2] - c.z) / 260) * Math.max(0, 1 - c.d / 700); E.app.suara.gemerincing(v * 0.1); } E.taruh('seluncur', S[0], S[1] - 0.1, S[2], S[3], 1.7, 0xffffff, 2600); if (dt && R() < dt * 46) Q.tambah(Z.kembang, S[0] - Math.cos(S[3]) * 1.6 + antara(-0.6, 0.6), S[1] + antara(0, 0.7), S[2] + Math.sin(S[3]) * 1.6 + antara(-0.6, 0.6), antara(-0.7, 0.7), antara(-0.6, 0.4), antara(-0.7, 0.7), antara(1.2, 2.4), 0.3, 0.1, bibitKembang(R() < 0.7 ? 1 : 5));
        if ((nanti -= dt) < 0 && Math.hypot(S[0] - tuju.x, S[2] - tuju.z) < tuju.R * 1.6) { nanti = 3.2; const [gx, gz] = tuju.P[n % tuju.P.length]; if (K.length > 20) K.shift(); K.push({ x: S[0], y: S[1], z: S[2], gx: gx + antara(-2.2, 2.2), gz: gz + antara(-2.2, 2.2), h: S[1], w: WARNA[n++ % WARNA.length], t: 0 }); }
        for (const k of K) { k.y = Math.max(0, k.y - dt * 3.1); const u = 1 - k.y / k.h; if (k.y) E.taruh('kado', k.x + (k.gx - k.x) * u, k.y, k.z + (k.gz - k.z) * u, u * 3, 1.5, k.w, 900); else { k.t += dt; E.taruh('kadoDiam', k.gx, 0, k.gz, 3, Math.min(1.3, Math.max(0, 8 - k.t / 8)), k.w, 500); } }
      },
    };
  },

  /** Shells over the crossings where people gather, most of them at midnight. */
  tahunBaru(E) {
    E.pakai(); E.zarah(); const T = [[5470, 34], [5262, 2030], [5150, 2380], [6260, 560]]; let n = 0, nanti = 1;
    return { lihat: () => [5451, 3, 330, 2.6, 0.12, 62], maju(dt) {
      jadwalkan(E); const j = E.app.detik / 3600, puncak = j > 23.996 || j < 0.22; for (const [x, z, g] of [[5451, 3, 26], [5230, 2003, 24]]) E.lingkar(x, z, g, 46, x | 0); if ((nanti -= dt) > 0) return; nanti = puncak ? antara(0.1, 0.42) : antara(1.8, 5); const q = E.app.K.now, U = [...T].sort((a, b) => Math.hypot(a[0] - q.x, a[1] - q.z) - Math.hypot(b[0] - q.x, b[1] - q.z)), [x, z] = U[puncak ? (R() < 0.6 ? 0 : 1 + n % 3) : n % 2]; n++; roket(E, x + antara(-22, 22), z + antara(-22, 22), antara(85, puncak ? 165 : 125), Math.floor(R() * 7), antara(38, puncak ? 85 : 58), Math.floor(R() * 4));
    }, suara: () => [['gumam', 0.35 * Math.max(E.dengar(5451, 3, 160), E.dengar(5230, 2003, 160))]] };
  },

  imlek(E) {
    E.pakai('untai6', 'untai9', 'kepalaNaga', 'badanNaga', 'ekorNaga', 'mustika', 'singaA', 'singaB'); E.zarah(); const L = E.app.lalin, U = []; for (const e of L.E) if (/^Jalan Ketandan/.test(L.nama[e.n] || '') && e.w < 9) for (let s = 9; s < e.L - 6; s += 12) { L.titik(e, 0, s, 0, o); U.push([e.w > 6 ? 'untai9' : 'untai6', o.x, o.z, Math.atan2(-o.uz, o.ux)]); }
    const J = rute(L, [[5336, 1613], [5420, 1560], [5575, 1566], [5562, 1271]]), M = new Lintasan([5330, 969, 5302, 1203, 5281, 1365, 5265, 1491, 5238, 1711, 5222, 1836, 5204, 1977]), A = [], a = {}, b = {}; let kini = [5400, 1.4, 1560], petas = 2;
    for (let i = 0; i < 16; i++) A.push(i ? i * 1.78 - 0.02 : 0); const letak = (P, s, d, t, u) => { P.at(Math.max(1, Math.min(P.L - 1, s - d)), u, 0, 1); const g = Math.sin(d * 0.42 - t * 2) * Math.min(1.25, 0.35 + d * 0.12); u.x -= u.uz * g; u.z += u.ux * g; u.y = 2.02 + Math.sin(d * 0.6 - t * 2.9) * 0.36; return u; };
    return { ikut: () => ({ x: kini[0], y: kini[1], z: kini[2] }), lihat: () => [5295, -108, 46, 0.35, 0.36], maju(dt, t) {
      for (const [n, x, z, ry] of U) E.taruh(n, x, 0, z, ry); const j = E.app.detik / 3600, malam = j > 18 && j < 21, P = malam || !J ? M : J, s = maju(E, malam ? 18 : 9, 1.05, P.L, 34); let akhir = null;
      A.forEach((d, i) => { if (s - d < 1.2 || s - d > P.L - 1.2) return; letak(P, s, d - 0.45, t, a); letak(P, s, d + 0.45, t, b); const ry = Math.atan2(-(a.z - b.z), a.x - b.x), x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, y = (a.y + b.y) / 2; if (!i) kini = [x, y, z]; E.taruh(i ? i === 15 ? 'ekorNaga' : 'badanNaga' : 'kepalaNaga', x, y + (i ? 0 : 0.25), z, ry, i ? 1 : 1.15, i % 2 ? 0xe0a018 : 0xd02a20); E.orang(i * 8, x, 0, z, ry, s - d, 1.05, i % 2 ? 0xd02a20 : 0xe0b030); akhir = x; });
      if (akhir !== null) { letak(P, s, -2.2, t, a); E.taruh('mustika', a.x + Math.sin(t * 2.1) * 0.7, 2.2 + Math.sin(t * 3.3) * 0.4, a.z + Math.cos(t * 1.7) * 0.7, t); E.orang(3, a.x, 0, a.z, Math.atan2(-a.uz, a.ux), s, 1.05, 0xd02a20); }
      for (const [x, z, k] of [[5290.5, -106, 0], [5298, -104.5, 1], [5722, 2106, 2]]) { const f = Math.floor(t * 2.6 + k * 0.5) % 2, h = Math.max(0, Math.sin(t * 2.1 + k * 2)) ** 3 * 0.55, ry = -1.35 + Math.sin(t * 0.7 + k * 2.2) * 0.8; E.taruh(f ? 'singaA' : 'singaB', x + Math.sin(t * 0.5 + k) * 1.3, h, z + Math.cos(t * 0.43 + k) * 0.8, ry, 1, [0xd02a20, 0xe8a818, 0x2f8f50][k]); E.bayang(x + Math.sin(t * 0.5 + k) * 1.3, 0, z + Math.cos(t * 0.43 + k) * 0.8, ry, 2.6, 1); }
      E.lingkar(5294, -104.5, 10.5, 30, 60, 0.2, 2.95); if ((petas -= dt) < 0) { petas = antara(0.05, 0.13); if (Math.floor(t / 4) % 3 === 0 && E.app.K.now.d < 500) { const Q = E.zarah(), x = 5303 + antara(-0.3, 0.3), y = antara(0.4, 2.4), z = -103; for (let i = 0; i < 6; i++) Q.tambah(Z.kembang, x, y, z, antara(-5, 5), antara(-2, 5), antara(-5, 5), antara(0.15, 0.4), 0.12, 0.03, bibitKembang(i % 2)); Q.tambah(Z.debu, x, y, z, antara(-1, 1), 0.6, antara(-1, 1), 2.2, 0.3, 1.5); E.app.suara.ledak(x, z, 0.16, 0.12, 900); } }
    }, suara: () => [['gumam', 0.4 * E.dengar(5294, -108, 140)], ['gumam', 0.35 * E.dengar(kini[0], kini[2], 120)]] };
  },

  ogoh(E) {
    E.pakai('ogoh', 'panji', 'obor'); const J = new Lintasan([4849, -986, 4847, -900, 4838, -806]), N = 6, W = [0x3a6ab0, 0xb03028, 0x3a8a4a, 0x8a4a9a, 0xc8742a, 0x4a4a52]; const A = []; let kini = [J.p[0], 0, J.p[1]];
    for (let k = 0; k < N; k++) { const d = 8 + k * 15; for (let i = 0; i < 16; i++) { const p = i % 4, s = i >> 2, q = -1.8 + p * 1.2, [f, g] = s === 0 ? [2.2, q] : s === 1 ? [-2.2, q] : s === 2 ? [q, 2.05] : [q, -2.05]; A.push([d - f, g, (u, w) => E.orang(k * 16 + i, u.x, u.y, u.z, u.ry, w, 0.8, i % 3 ? 0x23262b : 0xf2f0ea)]); } A.push([d, 0, (u, w) => { const t = E.t, m = Math.sin(t * 0.7 + k) * 0.32; if (!k) kini = [u.x, u.y + 2.5, u.z]; E.taruh('ogoh', u.x, u.y + Math.abs(Math.sin(w * 3.4)) * 0.05, u.z, u.ry + m, 1, W[k]); E.bayang(u.x, u.y, u.z, u.ry, 4.6, 4.6); }]); }
    for (let i = 0; i < 4; i++) A.push([i * 1.6, i % 2 ? 1 : -1, (u, w) => { E.jalan('panji', u.x, u.y, u.z, u.ry, w, 0.8, i); }]); for (let i = 0; i < N * 9; i++) A.push([6 + i * 1.7, i % 2 ? 3.3 : -3.3, (u, w) => { E.orang(i + 90, u.x, u.y, u.z, u.ry, w, 0.8, 0xf2f0ea); E.taruh('obor', u.x + 0.2 * u.ux - 0.3 * u.uz, u.y + 0.75, u.z + 0.2 * u.uz + 0.3 * u.ux, 0, 1, 0xffffff, 700); }]);
    const S = () => maju(E, 15, 0.8, J.L, 14 + N * 15); return { ikut: () => ({ x: kini[0], y: kini[1], z: kini[2] }), lihat: () => [4846, -900, 84, 1.25, 0.15], maju() { E.arak(J, S(), A); for (let i = 0; i < 44; i++) { const x = 4838 - acak(i) * 5, z = -975 + i * 3.6; E.orang(i + 300, x, E.tinggi(x, z), z, 0); } }, suara: () => [['gumam', 0.45 * E.dengar(kini[0], kini[2], 130)]] };
  },

  takbiran(E) {
    E.pakai('obor', 'masjid', 'bulan', 'bedug', 'panji'); const J = rute(E.app.lalin, JALUR.takbiran), A = []; if (!J) return { maju() {} }; let kini = [5038, 0, 2303]; for (let i = 0; i < 4; i++) A.push([i * 1.5, i % 2 ? 0.8 : -0.8, (u, s) => E.jalan('panji', u.x, u.y, u.z, u.ry, s, 0.9, i)]);
    for (let k = 0; k < 3; k++) { const d = 12 + k * 24; A.push([d, 0, (u, s) => { if (!k) kini = [u.x, u.y + 1.5, u.z]; E.taruh('masjid', u.x, u.y, u.z, u.ry); E.bayang(u.x, u.y, u.z, u.ry, 3.2, 2.2); for (const g of [-0.6, 0.6]) E.orang(k * 2 + (g > 0), u.x + u.ux * 2.2 - u.uz * g, u.y, u.z + u.uz * 2.2 + u.ux * g, u.ry, s, 0.9, 0xf2f0ea); }]); if (k < 2) A.push([d + 7, 0, (u, s) => { E.taruh('bedug', u.x, u.y, u.z, u.ry); E.bayang(u.x, u.y, u.z, u.ry, 2.6, 1.6); for (const g of [-0.5, 0.5]) E.orang(k * 2 + 20 + (g > 0), u.x - u.ux * 1.9 - u.uz * g, u.y, u.z - u.uz * 1.9 + u.ux * g, u.ry, s, 0.9, 0x2f7f50); }]); }
    for (let i = 0; i < 72; i++) A.push([6 + Math.floor(i / 2) * 2.1, (i % 2 ? 1 : -1) * (2.1 + (i % 4 > 1 ? 0.8 : 0)), (u, s) => { E.orang(i + 40, u.x, u.y, u.z, u.ry, s, 0.9, i % 5 ? 0xf2f0ea : 0x2f7f50); E.taruh(i % 9 === 4 ? 'bulan' : 'obor', u.x + 0.22 * u.ux - 0.28 * u.uz, u.y + 0.75, u.z + 0.22 * u.uz + 0.28 * u.ux, u.ry, 1, 0xffffff, 700); }]); const S = () => maju(E, 18.4, 0.9, J.L, 86);
    return { ikut: () => ({ x: kini[0], y: kini[1], z: kini[2] }), lihat: () => { J.at(Math.max(1, Math.min(J.L - 1, S() - 20)), o, 0); return [o.x, o.z, 62, Math.atan2(o.ux, o.uz) + 0.6, 0.36]; }, maju() { E.arak(J, S(), A); const j = Math.floor(E.t / 1.5); if (j !== E.pukul) { E.pukul = j; const v = E.dengar(kini[0], kini[2], 260); if (v > 0.05 && j % 4 !== 3) E.app.suara.on && E.app.suara.sekali('jogja/bedug.mp3', 0.45 * v, j % 4 ? 1.12 : 1); } }, suara: () => [['gumam', 0.35 * E.dengar(kini[0], kini[2], 140)]] };
  },

  /** From the front hall of the palace past the banyans to the great mosque; two elephants lead one mountain to Pakualaman. */
  grebeg(E) {
    E.pakai('kakung', 'putri', 'gajahA', 'gajahB', 'wirabraja', 'lurik', 'genderang', 'pemikul', 'abdi', 'panji'); const J = new Lintasan([5141, 2464, 5148, 2425, 5156, 2392, 5156, 2352, 5154, 2322, 5140, 2312, 5112, 2314, 5070, 2324, 5030, 2333, 5004, 2335, 4984, 2334, 4970, 2331]), P = rute(E.app.lalin, JALUR.pakualaman), A = [], B = []; let kini = [5150, 1, 2420];
    const baris = (T, d, n, m, nama, jarak = 1.5) => { for (let i = 0; i < n * m; i++) T.push([d + Math.floor(i / m) * jarak, (i % m - (m - 1) / 2) * 1.25, (u, s) => E.jalan(nama, u.x, u.y, u.z, u.ry, s, 0.75, i)]); return d + n * jarak; }, gunung = (T, d, jenis, utama) => { T.push([d, 0, (u, s) => { if (utama) kini = [u.x, u.y + 2, u.z]; E.taruh(jenis, u.x, u.y + 0.04 * Math.sin(s * 5), u.z, u.ry); E.bayang(u.x, u.y, u.z, u.ry, 4.2, 1.9); }]); for (let i = 0; i < 8; i++) { const f = (i >> 1) - 1.5; T.push([d - f * 1.18 - Math.sign(f) * 0.25, i % 2 ? 0.62 : -0.62, (u, s) => E.jalan('pemikul', u.x, u.y, u.z, u.ry, s, 0.75, i)]); } return d + 5; };
    let d = baris(A, 0, 2, 2, 'panji'); d = baris(A, d + 1, 2, 4, 'genderang'); d = baris(A, d + 1, 8, 4, 'wirabraja'); d = gunung(A, d + 3, 'kakung', true); d = gunung(A, d + 1, 'putri'); d = gunung(A, d + 1, 'kakung'); d = gunung(A, d + 1, 'putri'); d = gunung(A, d + 1, 'kakung'); d = baris(A, d, 5, 4, 'abdi'); d = baris(A, d + 1, 8, 4, 'lurik');
    let e = baris(B, 0, 1, 2, 'panji'); for (const k of [0, 1]) { B.push([e + 3 + k * 6, 0, (u, s) => { E.taruh(Math.floor(s / 0.95 + k * 0.5) % 2 ? 'gajahA' : 'gajahB', u.x, u.y, u.z, u.ry); E.bayang(u.x, u.y, u.z, u.ry, 4, 1.8); }]); for (const g of [-1.5, 1.5]) B.push([e + 1.5 + k * 6, g, (u, s) => E.jalan('abdi', u.x, u.y, u.z, u.ry, s, 0.75, k)]); } e = baris(B, e + 13, 3, 2, 'wirabraja'); e = gunung(B, e + 2, 'kakung'); const S = () => maju(E, 9.2, 0.75, J.L, d + 200);
    return { ikut: () => ({ x: kini[0], y: kini[1], z: kini[2] }), lihat: () => { const s = Math.max(1, Math.min(J.L - 1, S() - 20)); J.at(s, o, 0); return [o.x, o.z, 74, Math.atan2(o.ux, o.uz) + 0.75, 0.36]; }, maju() { E.arak(J, S(), A); if (P) E.arak(P, maju(E, 9.4, 0.75, P.L, e), B); for (let i = 0; i < 60; i++) { J.at(6 + (i >> 1) * 7, o, i % 2 ? 5.6 + acak(i) * 1.6 : -5.6 - acak(i) * 1.6, 0.8); if (J.p.length && (6 + (i >> 1) * 7) < J.L - 40) E.orang(i + 200, o.x, 0, o.z, o.ry + (i % 2 ? Math.PI / 2 : -Math.PI / 2)); } }, suara: () => [['gumam', 0.4 * E.dengar(kini[0], kini[2], 150)], ['gamelan-keraton', 0.3 * E.dengar(5141, 2464, 220)]] };
  },

  paskah(E) {
    E.pakai('telur', 'kelinci'); const T = GEREJA.flatMap(([x, z, , P], g) => P.flatMap(([a, b], i) => [0, 1].map(k => { const w = acak(g * 31 + i * 7 + k) * TAU; return [a + Math.cos(w) * 1.6, b + Math.sin(w) * 1.6, g * 5 + i * 3 + k, 0.55 + acak(g + i + k) * 0.45]; })));
    return { lihat: () => [7894, 1000, 40, -0.7, 0.5], maju(dt, t) { for (const [x, z, i, s] of T) E.taruh('telur', x, 0, z, i, s, WARNA[i % 6], 500); const q = E.app.K.now, G = GEREJA.reduce((a, b) => (Math.hypot(b[0] - q.x, b[1] - q.z) < Math.hypot(a[0] - q.x, a[1] - q.z) ? b : a)); G[3].forEach(([x, z], i) => { const u = t * 0.32 + i * 2.1, f = u % 1, k = Math.floor(u), diam = f > 0.55, g = diam ? 1 : f / 0.55, a = n => [x + (acak(n * 3 + i) - 0.5) * 3.4, z + (acak(n * 5 + i + 9) - 0.5) * 3.4], [x0, z0] = a(k), [x1, z1] = a(k + 1), h = diam ? 0 : Math.abs(Math.sin(g * Math.PI * 3)) * 0.28; E.taruh('kelinci', x0 + (x1 - x0) * g, h, z0 + (z1 - z0) * g, Math.atan2(-(z1 - z0), x1 - x0), 1.15, 0xffffff, 300); E.bayang(x0 + (x1 - x0) * g, 0, z0 + (z1 - z0) * g, 0, 0.5, 0.35); }); } };
  },

  /** Paper lanterns rise beside a Buddhist temple. The release itself is held at Borobudur, outside the maps. */
  waisak(E) {
    E.pakai('lampion', 'lilin'); const [x, z, l, w0] = E.app.peta.map === 'prambanan' ? [4831, -1778, 60, 34] : [6843, 338, 38, 9], N = 420, y0 = E.tinggi(x, z), A = Array.from({ length: N }, (_, i) => [x + (acak(i) - 0.5) * l, z + (acak(i + 500) - 0.5) * w0, acak(i + 900), 0.85 + acak(i + 1300) * 0.35, acak(i + 1700) * TAU]);
    return { lihat: () => [x, z, 150, 0.35, 0.09, 26], maju(dt, t) { const [ax, az] = E.app.angin; A.forEach(([a, b, f, s, w], i) => { const T = 150, u = (t / T + f) % 1, h = u * T, y = y0 + 1.2 + h * 1.35 + Math.sin(h * 0.3 + w) * 0.7, k = Math.min(1, u * 22) * Math.min(1, (1 - u) * 6); E.taruh('lampion', a + ax * h * 0.32 + Math.sin(h * 0.12 + w) * 4, y, b + az * h * 0.32 + Math.cos(h * 0.1 + w) * 4, w, s * k * (1 + Math.min(1, E.app.K.now.d / 900) * 0.8), 0xffffff, 5000); }); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt((i + 1) / 47) / 2, px = x + Math.cos(a) * r * l, pz = z + Math.sin(a) * r * w0; E.orang(i, px, E.tinggi(px, pz), pz, a, 0, 0, i % 3 ? 0xf2f0ea : 0xe0902a); if (i % 3 === 0) E.taruh('lilin', px + 0.6, E.tinggi(px, pz), pz, a, 1, 0xffffff, 300); } } };
  },

  /** The silent walk around the fortress, by the clock: it takes more than an hour. */
  suro(E) {
    E.pakai('abdi', 'panji', 'lentera'); const J = rute(E.app.lalin, JALUR.beteng), A = []; if (!J) return { maju() {} }; let kini = [J.p[0], 0, J.p[1]]; for (let i = 0; i < 6; i++) A.push([i * 1.6, i % 2 ? 0.7 : -0.7, (u, s) => { if (!i) kini = [u.x, u.y + 1.5, u.z]; E.jalan('panji', u.x, u.y, u.z, u.ry, s, 1.05, i); }]);
    for (let i = 0; i < 88; i++) A.push([11 + (i >> 1) * 1.35, i % 2 ? 0.75 : -0.75, (u, s) => { E.jalan('abdi', u.x, u.y, u.z, u.ry, s, 1.05, i); if (i % 6 < 2) E.taruh('lentera', u.x - 0.32 * u.uz * (i % 2 ? 1 : -1), u.y + 0.2, u.z + 0.32 * u.ux * (i % 2 ? 1 : -1), u.ry, 1, 0xffffff, 700); }]); for (let i = 0; i < 260; i++) A.push([73 + (i >> 2) * 1.3 + acak(i) * 0.5, (i % 4 - 1.5) * 0.85 + acak(i + 7) * 0.3, (u, s) => E.orang(i, u.x, u.y, u.z, u.ry, s, 1.05)]);
    const S = () => maju(E, 0.02, 1.05, J.L, 180); return { ikut: () => ({ x: kini[0], y: kini[1], z: kini[2] }), lihat: () => { J.at(Math.max(1, Math.min(J.L - 1, S() - 24)), o, 0); return [o.x, o.z, 58, Math.atan2(o.ux, o.uz) + 0.6, 0.38]; }, maju() { E.arak(J, S(), A); } };
  },

  layang(E) {
    E.pakai('naga2', 'sayap', 'gurita'); const X = 6332, Zz = 520, P = Array.from({ length: 21 }, (_, i) => ({ x: X - 190 + (i % 7) * 62 + acak(i) * 26, z: Zz - 26 + Math.floor(i / 7) * 22 + acak(i + 40) * 9, h: 34 + acak(i + 80) * 60, j: i % 7 === 3 ? 2 : i % 5 === 1 ? 1 : 0, w: WARNA[i % 6], f: acak(i + 120) * TAU }));
    return { lihat: () => [X, Zz - 20, 200, 0.35, 0.1, 40], maju(dt, t) {
      const [ax, az] = E.app.angin, l = Math.hypot(ax, az) || 1, ux = ax / l, uz = az / l, ry = Math.atan2(uz, -ux); P.forEach((p, i) => { const y0 = E.tinggi(p.x, p.z), g = Math.sin(t * 0.5 + p.f) * 5, d = p.h * 0.95, x = p.x + ux * d - uz * g, z = p.z + uz * d + ux * g, y = y0 + p.h + Math.sin(t * 0.8 + p.f) * 2.5; E.orang(i, p.x, y0, p.z, Math.atan2(-uz, ux)); if (p.j === 0) E.taruh('sayap', x, y, z, ry + Math.sin(t + p.f) * 0.16, 2.6, p.w, 2600); else if (p.j === 1) E.taruh('gurita', x, y, z, ry + Math.sin(t * 0.6 + p.f) * 0.1, 2, p.w, 2600); else for (let k = 0; k < 28; k++) { const q = k * 1.6, a = Math.sin(t * 1.5 - k * 0.24 + p.f); E.taruh('naga2', x + ux * q - uz * a * 0.05 * k, y + q * 0.28 + Math.sin(t * 1.9 - k * 0.3) * (0.3 + k * 0.035), z + uz * q + ux * a * 0.05 * k, ry, k ? 1.6 - k * 0.018 : 2.6, k % 2 ? 0xf0b428 : p.w, 2600); } });
      E.lingkar(X, Zz - 10, 26, 34, 300); }, suara: () => [['gumam', 0.25 * E.dengar(X, Zz, 200)]] };
  },

  umbul(E) {
    E.pakai('bendera', 'umbul'); let A = [], kunci = ''; const L = E.app.lalin, bebas = (e, s, h) => E.app.armada.kaki.bebas(e, 0, s, h);
    return { lihat: () => [5405, 380, 62, -0.12, 0.24], maju() { const n = E.app.K.now, k = `${Math.round(n.x / 60)},${Math.round(n.z / 60)}`; if (k !== kunci) { kunci = k; A = []; const S = new Set(L.kunci(n.x - 260, n.z - 260, n.x + 260, n.z + 260).flatMap(q => L.petak.get(q) || [])); for (const e of S) if (!e.H && e.L > 26 && e.w > 4) for (let s = 12; s < e.L - 11; s += 21) for (const h of [-1, 1]) { if (A.length > 360 || !bebas(e, s, h)) continue; L.titik(e, 0, s, h * (e.w / 2 + 0.7), o); A.push([(Math.round(s / 21) + e.id) % 3 ? 'bendera' : 'umbul', o.x, o.z, Math.atan2(-o.uz, o.ux) + (h > 0 ? Math.PI : 0), WARNA[(e.id + Math.round(s)) % 6]]); } } const t = E.t; for (const [m, x, z, ry, w] of A) E.taruh(m, x, 0, z, ry + Math.sin(t * 0.9 + x) * 0.16, 1, w, 420); } };
  },

  /** Stalls on both sides of the street of the mosque of Jogokariyan, with buyers between them. */
  ramadan(E) {
    E.pakai('lapakA', 'lapakB', 'gapura', 'tali', 'santri'); const L = E.app.lalin, J = rute(L, [[4925, 4540], [5522, 4587]]); if (!J) return { maju() {} }; const A = [], U = [], kaki = E.app.armada.kaki, W = [0x2f9a6a, 0xd8453a, 0xe8b030, 0x2f78c0, 0xf0ece2, 0xe07a30, 0x7a52b0], simpang = []; for (const e of L.E) for (const n of [e.a, e.b]) { const x = L.nx(n), z = L.nz(n); if (x > 4900 && x < 5540 && z > 4500 && z < 4620 && !/Jogokaryan$/.test(L.nama[e.n] || '')) simpang.push([x, z, e.w / 2 + 2.2]); }
    for (let s = 14, i = 0; s < J.L - 12; s += 2.35, i++) for (const h of [-1, 1]) { J.at(s, o, h * 3.6, 0.8); if (simpang.some(([x, z, r]) => Math.hypot(o.x - x, o.z - z) < r) || Math.hypot(o.x - 5154, o.z - 4564) < 6 && h > 0) continue; A.push([i % 2 ? 'lapakA' : 'lapakB', o.x, o.z, o.ry + h * Math.PI / 2, W[Math.floor(acak(i * 2 + (h > 0)) * 7)], s]); } for (let s = 20; s < J.L - 10; s += 15) { J.at(s, o, 0, 0.8); U.push([o.x, o.z, o.ry]); }
    return { lihat: () => [5196, 4562, 44, 1.42, 0.3], maju(dt, t) {
      const c = E.app.K.now; for (const [n, x, z, ry, w, s] of A) { if (Math.hypot(x - c.x, z - c.z) > 330) continue; E.taruh(n, x, 0, z, ry, 1, w, 520); const i = Math.round(s * 3 + ry * 7); E.orang(Math.abs(i), x - Math.cos(ry) * 0.72, 0, z + Math.sin(ry) * 0.72, ry); if (acak(i) < 0.62) E.orang(Math.abs(i) + 7, x + Math.cos(ry) * 1.05, 0, z - Math.sin(ry) * 1.05, ry + Math.PI); }
      for (const [x, z, ry] of U) E.taruh('tali', x, 0, z, ry, 1, 0xffffff, 700); for (const s of [6, J.L - 6]) { J.at(s, o, 0, 1); E.taruh('gapura', o.x, 0, o.z, o.ry, 1, 0xffffff, 1500); }
      for (let i = 0; i < 150; i++) { const v = 0.45 + acak(i) * 0.4, k = i % 2 ? 1 : -1, s = ((t * v * k + acak(i + 50) * J.L) % J.L + J.L) % J.L; if (s < 1 || s > J.L - 1) continue; J.at(s, o, k * (0.35 + acak(i + 20) * 1.1), 0.6); if (Math.hypot(o.x - c.x, o.z - c.z) > 320) continue; const ry = o.ry + (k < 0 ? Math.PI : 0); if (i % 4 === 1) E.jalan('santri', o.x, 0, o.z, ry, s * k + 1e3, v, i); else E.orang(i + 400, o.x, 0, o.z, ry, s * k + 1e3, v); }
    }, suara: () => [['gumam', 0.55 * E.dengar(5154, 4562, 260)]] };
  },

  /** The two gamelans of the palace in the pavilions of the great mosque: they play in turn, north and south. */
  sekaten(E) {
    E.pakai('gong', 'bonang', 'saron', 'niyagaA', 'niyagaB', 'duduk', 'dudukB', 'bakul', 'lampu'); const G = [[4993.2, 2289.8, -1], [4984.6, 2377.8, 1]], Y = 1.02, B = [[4975, 2322], [4975, 2326], [4975, 2343], [4975, 2347], [4967, 2338.5], [4985, 2338.5], [4990, 2338.5], [4966, 2329], [4980, 2329], [4986, 2329]];
    const main = () => { const j = E.app.detik / 3600; return j >= 20 && j < 23 || (E.app.hari + 4) % 7 !== 5 && (j >= 8 && j < 11 || j >= 14 && j < 17); }, giliran = () => (Math.floor(E.app.detik / 900) % 2);
    return { lihat: () => [4985, 2373, 20, 3.05, 0.14], maju(dt, t) {
      const on = main(), kini = giliran(); G.forEach(([x, z, h], g) => {
        const m = on && g === kini, hd = h > 0 ? Math.PI / 2 : -Math.PI / 2, tata = (n, u, v, ry = 0, w) => E.taruh(n, x + u, Y, z - v * h, hd + ry, 1, w ?? 0xffffff, 500), pemain = (i, u, v, ry) => tata(m && Math.sin(t * (2.6 + i % 3) + i * 1.9) > 0 ? 'niyagaB' : 'niyagaA', u, v, ry);
        tata('gong', 0, -2.9); for (const u of [-3, 0, 3]) tata('lampu', u, 0.4); tata('bonang', 0, 1.6, Math.PI); if (on) pemain(0, 0, 2.45, Math.PI); for (let i = 0; i < 6; i++) { const u = (i % 3 - 1) * 2.6, v = i < 3 ? 0.2 : -1.35; tata('saron', u, v); if (on) pemain(i + 1, u, v - 0.62, 0); } if (on) for (const s of [-1, 1]) pemain(8 + s, s * 1.5, -2.2, Math.PI);
        for (let i = 0; i < (on ? 30 : 6); i++) { const u = (i % 10 - 4.5) * 1.15 + acak(i + g * 40) * 0.5, v = 6.6 + Math.floor(i / 10) * 1.25 + acak(i + 7) * 0.4; E.taruh(i % 3 ? 'duduk' : 'dudukB', x + u, 0, z - v * h, h > 0 ? -Math.PI / 2 : Math.PI / 2, 1, BAJU[Math.floor(acak(i * 1.7 + g) * BAJU.length)], 400); }
      });
      B.forEach(([x, z], i) => { E.taruh('bakul', x, 0, z, z > 2333 ? Math.PI / 2 : -Math.PI / 2, 1, WARNA[i % 6], 400); if (i % 2) E.orang(i + 60, x + 0.5, 0, z + (z > 2333 ? -1.7 : 1.7), z > 2333 ? -Math.PI / 2 : Math.PI / 2); });
      for (let i = 0; i < 26; i++) { const v = 0.5 + acak(i) * 0.3, r = 26, s = (t * v + acak(i + 9) * 2 * r) % (2 * r), k = s < r ? s : 2 * r - s, tegak = i % 2, x = tegak ? 4972 + acak(i + 4) * 2 : 4970 + k, z = tegak ? 2306 + k * 1.9 : 2334 + acak(i + 5) * 2, maju = s < r; E.orang(i + 120, x, 0, z, tegak ? (maju ? -Math.PI / 2 : Math.PI / 2) : maju ? 0 : Math.PI, s, v); }
    }, suara: () => { if (!main()) return [['gumam', 0.2 * E.dengar(4978, 2334, 90)]]; const [x, z] = G[giliran()]; return [['gamelan-keraton', 0.6 * E.dengar(x, z, 170)], ['gumam', 0.25 * E.dengar(4978, 2334, 90)]]; } };
  },

  /** Archers of the palace sit in a row and shoot at one hanging stick, 30 metres away. */
  jemparingan(E) {
    E.pakai('pemanahA', 'pemanahB', 'panah', 'bandul', 'duduk', 'dudukB'); const T = [5072.6, 2925.5], N = 12, A = Array.from({ length: N }, (_, i) => { const x = 5061.6 + i * 1.28, z = 2954.6 + (i % 2) * 0.25; return { x, z, ry: Math.atan2(z - T[1], T[0] - x), d: Math.hypot(x - T[0], z - T[1]) }; }), F = 0.95;
    return { lihat: () => [5069, 2945, 33, 0.12, 0.46], maju(dt, t) {
      E.taruh('bandul', T[0], 0, T[1], -Math.PI / 2, 1, 0xffffff, 500); const babak = Math.floor(t / 40); A.forEach((p, i) => {
        const u = (t + i * 3.1) % 10, k = Math.floor((t + i * 3.1) / 10), lepas = u > 7; E.taruh(u > 3.5 && !lepas ? 'pemanahA' : 'pemanahB', p.x, 0, p.z, p.ry, 1, LURIK[i % 5], 400); E.bayang(p.x, 0, p.z, 0, 1, 0.9); const letak = n => [T[0] + (acak(n * 3.7 + i) - 0.5) * 1.9, 0.4 + acak(n * 5.1 + i) * 0.95, T[1] - 1.0]; const [bx, by, bz] = letak(k);
        if (lepas && u < 7 + F) { const f = (u - 7) / F, h = Math.sin(f * Math.PI) * 1.6; E.taruh('panah', p.x + (bx - p.x) * f, 0.52 + (by - 0.52) * f + h, p.z + (bz - p.z) * f, p.ry, 1, 0xffffff, 300); } for (let n = Math.max(0, babak * 4); n < k + (u >= 7 + F); n++) { const q = letak(n); if (k - n < 4) E.taruh('panah', q[0], q[1], q[2], p.ry, 1, 0xffffff, 160); } });
      for (let i = 0; i < 26; i++) E.taruh(i % 3 ? 'duduk' : 'dudukB', 5060.5 + (i % 13) * 1.3 + acak(i) * 0.4, 0, 2959.5 + Math.floor(i / 13) * 1.5, Math.PI / 2, 1, BAJU[Math.floor(acak(i * 1.7) * BAJU.length)], 300); for (let i = 0; i < 9; i++) E.orang(i + 30, 5079 - acak(i) * 0.8, 0, 2932 + i * 2.2, Math.PI);
    }, suara: () => [['gumam', 0.15 * E.dengar(5069, 2950, 70)]] };
  },

  /** Men on their way to Friday prayers at five large mosques, and home again. Nobody is shown praying. */
  jumatan(E) { E.pakai('santri'); const J = jemaah(E, MASJID, [[11.25, 11.95, 12.42, 12.62]], (i, x, y, z, ry, s, v) => (i % 5 < 3 ? E.jalan('santri', x, y, z, ry, s, v, i) : E.orang([0, 2, 6, 7][i % 4] * 5, x, y, z, ry, s, v))); return { lihat: () => { const q = E.app.K.now, g = MASJID.reduce((a, b) => (Math.hypot(b[0] - q.x, b[1] - q.z) < Math.hypot(a[0] - q.x, a[1] - q.z) ? b : a)); return [g[0], g[1], 62, g[2], 0.42]; }, maju: J.maju }; },

  misa(E) { E.pakai(); const T = GEREJA.map(([x, z, , P]) => { const p = P.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? b : a)); return [...p, 0.6]; }), J = jemaah(E, T, [6, 8.5, 16.5].map(m => [m - 0.5, m - 0.03, m + 1.1, m + 1.25]), (i, x, y, z, ry, s, v) => E.orang(i, x, y, z, ry, s, v)); return { lihat: () => { const q = E.app.K.now, g = T.reduce((a, b) => (Math.hypot(b[0] - q.x, b[1] - q.z) < Math.hypot(a[0] - q.x, a[1] - q.z) ? b : a)); return [g[0], g[1], 66, g[2], 0.42]; }, maju: J.maju }; },

  /** Teams climb greased trunks for the prizes on top; again and again they slide down. */
  merdeka(E) {
    E.pakai('pinang', 'panjat0', 'panjat1', 'panjat2'); const T = [[5001, 3170], [5023, 3166], [5045, 3171]];
    return { lihat: () => [5023, 3172, 44, 1.9, 0.24], maju(dt, t) { T.forEach(([x, z], k) => { E.taruh('pinang', x, 0, z, k); E.lingkar(x, z, 6.5, 26, 100 * k); const T0 = 26 + k * 5, u = (t + k * 9) % T0 / T0, naik = Math.min(1, u / 0.78), lorot = u > 0.78 ? ((u - 0.78) / 0.22) ** 2 : 0; for (let lapis = 0; lapis < 4; lapis++) { const h = lapis * 1.55, on = Math.min(1, Math.max(0, naik * 5 - lapis)), y = Math.max(0, (h * on) * (1 - lorot) + Math.sin(t * 5 + lapis) * 0.05 * on), n = lapis ? 4 - lapis : 4; if (on <= 0 && lapis) continue; for (let i = 0; i < n; i++) { const a = i / n * TAU + lapis * 0.9 + k; E.taruh(`panjat${k}`, x - Math.cos(a) * 0.12, y, z + Math.sin(a) * 0.12, a, 1, 0xffffff, 500); } } }); }, suara: () => [['gumam', 0.5 * E.dengar(5023, 3168, 120)]] };
  },

  wayang(E) {
    E.pakai('kayon', 'ganesha', 'semar', 'penari', 'panji', 'obor'); const J = new Lintasan([5281, 1365, 5265, 1491, 5238, 1711, 5222, 1836, 5204, 1977]), A = []; let kini = [5270, 1, 1450], d = 0; for (let i = 0; i < 4; i++) A.push([i * 1.5, i % 2 ? 1.2 : -1.2, (u, s) => E.jalan('panji', u.x, u.y, u.z, u.ry, s, 0.7, i)]); d = 13;
    for (const n of ['kayon', 'ganesha', 'semar', 'kayon']) { const q = d; A.push([q, 0, u => { if (n === 'ganesha') kini = [u.x, 2.6, u.z]; E.taruh(n, u.x, u.y, u.z, u.ry); E.bayang(u.x, u.y, u.z, u.ry, 6.4, 2.8); }]); for (let i = 0; i < 12; i++) A.push([q + 6 + (i >> 2) * 1.9, (i % 4 - 1.5) * 1.5, (u, s) => E.jalan('penari', u.x, u.y, u.z, u.ry + Math.sin(E.t * 1.6 + (i >> 2)) * 0.45, s, 0.7, i)]); d += 19; }
    const S = () => maju(E, 18.95, 0.7, J.L, d + 6); return { ikut: () => ({ x: kini[0], y: kini[1], z: kini[2] }), lihat: () => { J.at(Math.max(1, Math.min(J.L - 1, S() - 30)), o, 0); return [o.x, o.z, 56, Math.atan2(o.ux, o.uz) + 0.65, 0.28]; }, maju() { E.arak(J, S(), A); const c = Math.max(0, Math.min(J.L, S() - 30)); for (let i = 0; i < 110; i++) { const s = c - 60 + (i >> 1) * 2.2; if (s < 1 || s > J.L - 1) continue; const g = 6.6 + acak(i) * 1.8; J.at(s, o, i % 2 ? g : -g, 0.8); E.orang(i + 400, o.x, 0, o.z, o.ry + (i % 2 ? Math.PI / 2 : -Math.PI / 2)); } }, suara: () => [['gumam', 0.45 * E.dengar(kini[0], kini[2], 150)], ['gamelan-ramayana', 0.4 * E.dengar(kini[0], kini[2], 170)]] };
  },

  /** Ghosts of the tales told about the night before Jumat Kliwon. */
  hantu(E) {
    E.pakai('pocong', 'kunti'); return { lihat: () => [5022, 3206, 58, 0.5, 0.26], maju(dt, t) { for (let i = 0; i < 5; i++) { const f = t * 1.15 + i * 0.37, k = Math.floor(f), u = f - k, a = i * 1.26 + 0.05 * (k + u), r = 27 + i * 3.4 + Math.sin(k * 0.3 + i) * 2, x = 5022.6 + Math.cos(a) * r, z = 3206 + Math.sin(a) * r * 0.9, h = Math.sin(u * Math.PI) * 0.5; E.taruh('pocong', x, h, z, -a - Math.PI / 2, 1, 0xffffff, 400); E.bayang(x, 0, z, 0, 0.7, 0.5); } [[5010.4, 3207.4], [5034.9, 3208.2]].forEach(([x, z], i) => { const a = t * 0.21 * (i ? -1 : 1) + i * 2, r = 9.5; E.taruh('kunti', x + Math.cos(a) * r, 2.6 + Math.sin(t * 0.7 + i) * 1.3, z + Math.sin(a) * r, i ? Math.PI / 2 - a : -Math.PI / 2 - a, 1.1, 0xffffff, 400); }); } };
  },

  /** Pilgrims at the shrine and on the beach; a green shimmer far out stands for the tale of the queen of the south sea. */
  peziarah(E) {
    E.pakai('lilin', 'lentera', 'abdi'); E.zarah(); const J = new Lintasan([6601, 381, 6601, 403, 6595, 451, 6590, 487, 6584, 560, 6572, 604, 6560, 640]), A = Array.from({ length: 34 }, (_, i) => [(i >> 1) * 4.6, i % 2 ? 0.7 : -0.7, (u, s) => { if (i % 3) E.orang(i, u.x, u.y, u.z, u.ry, s, 0.8, i % 2 ? 0x37404f : 0xe9e4d8); else { E.jalan('abdi', u.x, u.y, u.z, u.ry, s, 0.8, i); E.taruh('lentera', u.x - 0.3 * u.uz, u.y + 0.2, u.z + 0.3 * u.ux, u.ry, 1, 0xffffff, 500); } }]), C = Array.from({ length: 26 }, (_, i) => [6476 + i * 4 + acak(i) * 2, 611 + i * 1.3 - acak(i + 30) * 9]);
    return { lihat: () => [6552, 612, 80, 2.95, 0.2], maju(dt, t) { const s = maju(E, 20, 0.8, J.L, 0); for (const k of [0, 1, 2, 3]) E.arak(J, s + (k - 1) * 80, A); C.forEach(([x, z], i) => { const y = E.tinggi(x, z); E.taruh('lilin', x, y, z, i, 1.2, 0xffffff, 500); if (i % 2) E.orang(i + 60, x - 0.9, y, z - 1.1, -Math.PI / 2, 0, 0, 0x5b4632); }); if (dt && R() < dt * 26) { const a = R() * TAU, r = Math.sqrt(R()) * 22; E.zarah().tambah(Z.kembang, 6520 + Math.cos(a) * r + Math.sin(t * 0.05) * 40, 1 + R() * 2, 830 + Math.sin(a) * r * 0.5, 0, antara(3, 11), 0, antara(2.5, 4.2), 1, 0.3, bibitKembang(2)); } }, suara: () => MATI };
  },

  odong(E) {
    E.pakai('odong'); const J = rute(E.app.lalin, JALUR.odong); if (!J) return { maju() {} }; const N = 22; let kini = [5024, 0.8, 3260]; return { ikut: () => ({ x: kini[0], y: kini[1], z: kini[2] }), lihat: () => [5024, 3266, 52, 0.3, 0.4], maju(dt, t) { for (let i = 0; i < N; i++) { const s = (t * 1.7 + i * J.L / N + acak(i) * 9) % J.L; J.at(Math.max(1.2, Math.min(J.L - 1.2, s)), o, -1.7, 1.1); if (!i) kini = [o.x, 0.8, o.z]; E.taruh('odong', o.x, 0, o.z, o.ry, 1, NEON[i % NEON.length], 900); E.bayang(o.x, 0, o.z, o.ry, 3.2, 1.7); } }, suara: () => [['gumam', 0.3 * E.dengar(5024, 3204, 130)]] };
  },
};
/** Points that the processions pass; the streets between them are found on the map. */
const JALUR = {
  beteng: [[5139, 2590], [4275, 2370], [4228, 3320], [5594, 3520], [5690, 2330], [5402, 2300], [5230, 2260]], takbiran: [[5010, 2300], [5038, 2250], [5260, 2250], [5260, 2440], [5040, 2440], [5038, 2303], [5010, 2335]], pakualaman: [[5230, 2240], [5230, 2003], [6446, 1960]], odong: [[4965, 3150], [5085, 3150], [5085, 3262], [4965, 3262], [4965, 3150]],
};
export { ADEGAN, GEREJA, JALUR, MASJID };
