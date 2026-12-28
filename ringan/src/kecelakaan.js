/**
 * Road accidents and the ambulance that comes for the injured. All of it is invented: how often it happens, who is hurt and
 * how long help takes are not statistics. Now and then a driver stops paying attention; what follows is motion: a collision
 * needs two bodies that touch at speed. Nobody dies here, and there is no blood.
 * No drawing here, so Node can test it.
 */
import { sentuh } from './kotak.js';
import { LAJU } from './lalin.js';
import { cariRute, Ambulans } from './ambulans.js';

/** Model of a motorcycle by its number; armada.js draws the same one. */
export const MOTORAN = ['bebek', 'matik', 'bonceng', 'bebek', 'matik', 'sport', 'keluarga', 'bebek', 'vespa', 'matik', 'bonceng', 'bronjong'];
/** Mean pause between accidents in simulated seconds, by setting. */
export const JEDA = { mati: Infinity, jarang: 300, sering: 60 };
const MASSA = { motor: 190, ojol: 250, sepeda: 85, becak: 180, andong: 550, mobil: 1250, sedan: 1300, pikap: 1600, truk: 5200 }, DUA = /motor|ojol|sepeda/, MAKS = 2, REBAH = 1.45, jepit = (v, a, b) => Math.max(a, Math.min(b, v)), halus = u => { u = jepit(u, 0, 1); return u * u * (3 - 2 * u); }, tuju = (a, b, d) => (Math.abs(b - a) <= d ? b : a + Math.sign(b - a) * d);
const anak = b => b.j === 'motor' && MOTORAN[b.id % MOTORAN.length] === 'keluarga', HELM = { rupa: 8 };
export const modelMotor = b => (b.j === 'sepeda' ? 'sepeda' : b.j === 'ojol' ? 'matik' : { bonceng: 'matik', keluarga: 'bebek', bronjong: 'bebek' }[MOTORAN[b.id % MOTORAN.length]] || MOTORAN[b.id % MOTORAN.length]);
const penumpang = b => (b.j === 'ojol' || b.j === 'motor' && MOTORAN[b.id % MOTORAN.length] === 'bonceng' ? 2 : DUA.test(b.j) ? 1 : 0);

/** Two bodies { m, I, vx, vz, w } hit each other along n; returns the change of speed of each. */
export function bentur(a, b, n) {
  const ujung = (p, s) => { const f = jepit((p.ux * n.nx + p.uz * n.nz) * 3 * s, -1, 1) * p.len / 2, g = jepit((-p.uz * n.nx + p.ux * n.nz) * 3 * s, -1, 1) * p.lb / 2; return [p.x + p.ux * f - p.uz * g, p.z + p.uz * f + p.ux * g]; }, [ax, az] = ujung(a, 1), [bx, bz] = ujung(b, -1), cx = (ax + bx) / 2, cz = (az + bz) / 2, ra = [cx - a.x, cz - a.z], rb = [cx - b.x, cz - b.z], v = (p, r) => [p.vx - p.w * r[1], p.vz + p.w * r[0]], silang = (r, x, z) => r[0] * z - r[1] * x;
  const va = v(a, ra), vb = v(b, rb), rx = vb[0] - va[0], rz = vb[1] - va[1], vn = rx * n.nx + rz * n.nz; if (vn >= 0) return [0, 0]; const tx = -n.nz, tz = n.nx, vt = rx * tx + rz * tz, massa = (x, z) => 1 / a.m + 1 / b.m + silang(ra, x, z) ** 2 / a.I + silang(rb, x, z) ** 2 / b.I, j = -1.15 * vn / massa(n.nx, n.nz), g = jepit(-vt / massa(tx, tz), -0.3 * j, 0.3 * j), jx = n.nx * j + tx * g, jz = n.nz * j + tz * g;
  a.vx -= jx / a.m; a.vz -= jz / a.m; a.w = jepit(a.w - silang(ra, jx, jz) / a.I, -5, 5); b.vx += jx / b.m; b.vz += jz / b.m; b.w = jepit(b.w + silang(rb, jx, jz) / b.I, -5, 5); const J = Math.hypot(jx, jz); return [J / a.m, J / b.m];
}
/** Moments of an accident, in the order in which they come. */
export const TAHAP = ['terjadi', 'dipanggil', 'menuju', 'dirawat', 'dibawa', 'bubar', 'selesai'];

export class Kecelakaan {
  constructor(lalin, kaki, { rumahSakit = [], slab = null, seed = 23 } = {}) {
    let s = seed; this.rnd = () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    this.L = lalin; this.kaki = kaki; this.slab = slab; this.K = []; this.A = []; this.parkir = []; this.id = 0; this.t = 0; this.cek = 0; this.minta = null; this.mode = 'jarang'; this.jumlah = 0; lalin.rongsok = []; this.RS = rumahSakit.map(([nama, x, z]) => { const r = this.gerbang(x, z); return r && { nama, x, z, e: r.e, s: r.s }; }).filter(Boolean); this.jadwal();
  }
  /** The street at which a hospital is reached: a wider one, if it is about as near. */
  gerbang(x, z) { let b = null; for (const max of [60, 120, 220]) { for (const k of new Set(this.L.kunci(x - max, z - max, x + max, z + max))) for (const e of this.L.petak.get(k) || []) { if (e.L < 6 || e.k > 6) continue; const r = this.L.jarakRuas(e, x, z), n = r.d + e.k * 9; if (r.d < max && (!b || n < b.n)) b = { e, s: r.s, d: r.d, n }; } if (b) return b; } return null; }
  jadwal() { const T = JEDA[this.mode]; this.nanti = T === Infinity ? Infinity : T * jepit(-Math.log(1 - this.rnd()), 0.35, 2.2); }
  atur(mode) { this.mode = JEDA[mode] ? mode : 'jarang'; this.jadwal(); }
  /** Asks for an accident near a point; it comes as soon as the traffic there gives an occasion. */
  sekarang(x, z) { this.minta = { x, z, t: 40, R: 260 }; }
  get ada() { return this.K.length > 0 || this.A.length > 0 || this.parkir.length > 0; }
  kosongkan() { for (const q of [...this.L.rongsok]) this.L.angkatRintang(q); this.L.rongsok = []; this.L.darurat = []; for (const p of this.kaki?.A || []) this.lupakan(p); this.K = []; this.A = []; this.parkir = []; this.minta = null; this.jadwal(); }
  lupakan(p) { p.saksi = p.lihat = p.tuju = null; }
  halangi(q) { this.L.pasangRintang(q); if (!this.L.rongsok.includes(q)) this.L.rongsok.push(q); }
  bebaskan(q) { this.L.angkatRintang(q); const i = this.L.rongsok.indexOf(q); if (i >= 0) this.L.rongsok.splice(i, 1); }
  tinggi(x, z) { const r = this.L.dekatRuas(x, z, 14); if (!r?.e.H) return 0; const { e, s } = r; let i = 1; while (i < e.S.length - 1 && e.S[i] < s) i++; const f = (s - e.S[i - 1]) / (e.S[i] - e.S[i - 1] || 1); return e.H[i - 1] + (e.H[i] - e.H[i - 1]) * jepit(f, 0, 1); }
  /** A point beside the street, on the side that is nearer. */
  tepi(x, z, m = 0.9) { const r = this.L.dekatRuas(x, z, 25); if (!r) return [x, z]; const o = this.L.titik(r.e, 0, r.s, 0, {}), g = (z - o.z) * o.ux - (x - o.x) * o.uz, w = (g > 0 ? 1 : -1) * (r.e.w / 2 + m); return [o.x - o.uz * w, o.z + o.ux * w]; }

  /** One step. pusat: circles [x, z, radius] with traffic; bebas: the clock runs fast, so nothing new happens and the ambulance has free way. */
  langkah(dt, pusat, { bebas = false, tenang = false, bus = [] } = {}) {
    this.t += dt; if (!bebas && !tenang && pusat?.length && this.L.A.length) { this.niat(dt, pusat[0]); this.periksa(); }
    for (const K of this.K) this.urus(K, dt, bebas); for (const a of this.A) a.langkah(dt, { bebas, bus, rongsok: this.L.rongsok });
    for (const K of this.K) if (K.tahap === 'selesai' && (K.usai ??= this.t) < this.t - 25) K.buang = true; this.K = this.K.filter(K => !K.buang); this.A = this.A.filter(a => !a.pulang); this.L.darurat = this.A.filter(a => a.sirene);
  }
  /** Looks for a driver who is about to meet somebody, and lets their attention slip. */
  niat(dt, [cx, cz, R]) {
    const m = this.minta; if (m && (m.t -= dt) < 0) { this.minta = null; this.gagal = this.t; } this.nanti -= dt; if (!this.minta && this.nanti > 0 || this.K.filter(K => K.tahap !== 'selesai').length >= MAKS || (this.cek -= dt) > 0) return; this.cek = 0.6; const x = m?.x ?? cx, z = m?.z ?? cz, r = m?.R ?? Math.min(R, 420), dekat = this.L.A.filter(b => b.ux !== undefined && Math.hypot(b.x - x, b.z - z) < r + 40), orang = this.kaki?.A.filter(p => p.seberang && p.laju) || [], C = [];
    for (const b of dekat) {
      if (b.v < 4.5 || /becak|andong|sepeda/.test(b.j) || anak(b) || b.susul || b.e.lintas || b.e.rintang || Math.hypot(b.x - x, b.z - z) > r || this.K.some(K => Math.hypot(K.x - b.x, K.z - b.z) < 90)) continue;
      const lihat = (c, vx, vz, orangnya) => { const dx = c.x - b.x, dz = c.z - b.z; if (Math.abs(dx) + Math.abs(dz) > 60 || Math.abs((c.y || 0) - b.y) > 2) return; const ux = vx - b.ux * b.v, uz = vz - b.uz * b.v, v2 = ux * ux + uz * uz; if (v2 < 16) return; const T = -(dx * ux + dz * uz) / v2; if (T < 0.7 || T > 3.2) return; const d = Math.hypot(dx + ux * T, dz + uz * T); if (d < (orangnya ? 0.7 : 0.9)) C.push([orangnya ? 5 : DUA.test(b.j) || DUA.test(c.j) ? 2 : 1, b, c, T, orangnya]); };
      for (const c of dekat) if (c !== b && !anak(c) && !c.susul) lihat(c, c.ux * c.v, c.uz * c.v, false); for (const p of orang) lihat(p, p.ux * p.laju, p.uz * p.laju, true);
    }
    if (!C.length) return; let q = this.rnd() * C.reduce((a, c) => a + c[0], 0); const [, b, c, T, orangnya] = C.find(c => (q -= c[0]) <= 0) || C.at(-1); b.lalai = T + 1.3; if (orangnya) c.nekat = T + 1; else if (Math.abs(b.ux * c.ux + b.uz * c.uz) < 0.7) c.lalai = T + 1; this.cek = T + 1.4;
  }
  /** Do inattentive drivers touch somebody at speed now? */
  periksa() {
    for (const b of this.L.A) {
      if (!(b.lalai > 0) || b.ux === undefined || b.susul) continue; let kena = null; const laju = (c, v) => n => (b.ux * b.v - c.ux * v) * n.nx + (b.uz * b.v - c.uz * v) * n.nz;
      for (const c of this.L.A) { if (c === b || Math.abs(c.x - b.x) > 9 || Math.abs(c.z - b.z) > 9 || Math.abs(c.y - b.y) > 2 || c.ux === undefined || c.susul) continue; const n = sentuh(b, c); if (!n) continue; if (laju(c, c.v)(n) > 2.2 && !anak(c)) kena = [c, n]; else b.lalai = 0; break; }
      if (!kena) for (const p of this.kaki?.A || []) { if (p.saksi || Math.abs(p.x - b.x) > 6 || Math.abs(p.z - b.z) > 6) continue; const q = { x: p.x, z: p.z, ux: 1, uz: 0, len: 0.5, lb: 0.5 }, n = sentuh(b, q); if (n && laju(p, p.laju || 0)(n) > 2) { kena = [p, n, true]; break; } }
      if (kena) { this.tabrakan(b, ...kena); return; }
    }
  }
  benda(b) { const m = MASSA[b.j] || 1200, r = { b, j: b.j, x: b.x, y: b.y, z: b.z, ux: b.ux, uz: b.uz, ry: b.ry, len: b.len, lb: b.lb, m, I: m * (b.len ** 2 + b.lb ** 2) / 12, vx: b.ux * b.v, vz: b.uz * b.v, w: 0, rebah: b.miring || 0, tujuan: 0, warna: b.warna, jarak: b.jarak || 0, t: 0 }; this.L.lepaskan(b); b.lalai = 0; return r; }
  /** b runs into c, a vehicle or somebody on foot. */
  tabrakan(b, c, n, orangnya = false) {
    const nama = this.L.nama[b.e.n] || this.L.nama[(this.jalanBernama(b.x, b.z) || b.e).n] || '', K = { id: `i${++this.id}`, x: b.x + n.nx * b.len / 2, z: b.z + n.nz * b.len / 2, y: b.y, nama, t: 0, tahap: 'terjadi', rongsok: [], orang: [], jenis: orangnya ? 'pejalan' : DUA.test(b.j) || DUA.test(c.j) ? 'motor' : 'mobil', T: 24 + this.rnd() * 12, amb: null }; this.K.push(K); this.jumlah++; this.minta = null; this.jadwal(); const B = this.ikut(K, b);
    if (orangnya) { this.kaki.A = this.kaki.A.filter(p => p !== c); const q = { x: c.x, z: c.z, ux: 1, uz: 0, len: 0.5, lb: 0.5, m: 68, I: 6, vx: (c.ux || 0) * c.laju, vz: (c.uz || 0) * c.laju, w: 0 }, [, dv] = bentur(B, q, n); this.korban(K, { ...c, asal: c }, q.vx * 0.8, q.vz * 0.8, dv > 3.4); if (DUA.test(B.j) && this.rnd() < 0.7) this.jatuh(K, B, 2 + this.rnd(), b.v); const s = Math.hypot(B.vx, B.vz); if (s > 0.1) { B.vx *= 0.8; B.vz *= 0.8; } } else this.adu(K, B, this.ikut(K, c), n);
    K.kuat = Math.min(1, b.v / 11); this.bunyi?.('tabrak', K.x, K.z, K.kuat); this.kabar?.(K);
  }
  jalanBernama(x, z) { let o = null; for (const k of new Set(this.L.kunci(x - 90, z - 90, x + 90, z + 90))) for (const e of this.L.petak.get(k) || []) { if (!this.L.nama[e.n]) continue; const d = this.L.jarakRuas(e, x, z).d; if (d < 90 && (!o || d < o.d)) o = { d, n: e.n }; } return o; }
  ikut(K, b) { const r = this.benda(b); r.naik = penumpang(b); K.rongsok.push(r); return r; }
  adu(K, A, B, n) { const va = Math.hypot(A.vx, A.vz), vb = Math.hypot(B.vx, B.vz), [da, db] = bentur(A, B, n); A.x -= n.nx * n.d * B.m / (A.m + B.m); A.z -= n.nz * n.d * B.m / (A.m + B.m); B.x += n.nx * n.d * A.m / (A.m + B.m); B.z += n.nz * n.d * A.m / (A.m + B.m); if (DUA.test(A.j) && da > 1.2) this.jatuh(K, A, da, va); if (DUA.test(B.j) && db > 1.2) this.jatuh(K, B, db, vb); }
  /** A two-wheeler falls, and those on it come off. */
  jatuh(K, r, dv, v0) {
    if (r.tujuan) return; r.tujuan = REBAH; for (let i = 0; i < r.naik; i++) { const a = this.rnd() * 6.283, s = 0.6 + this.rnd() * 0.8, px = r.b.ux * v0, pz = r.b.uz * v0; this.korban(K, { rupa: HELM.rupa + (this.rnd() < 0.4 ? 1 : 0), warna: r.j === 'ojol' && !i ? 0x1f8f45 : [0x3d6fb0, 0xc8453a, 0xe9e4d8, 0x2f7f78, 0x37404f][Math.floor(this.rnd() * 5)], sel: Math.floor(this.rnd() * 255), sk: 1, x: r.x - r.ux * i * 0.5, z: r.z - r.uz * i * 0.5, motor: r }, (px + r.vx) / 2 + Math.cos(a) * s, (pz + r.vz) / 2 + Math.sin(a) * s, dv > 3.6); }
  }
  korban(K, p, vx, vz, luka) { const parah = luka && K.orang.filter(q => q.luka).length < 2, l = Math.hypot(vx, vz); K.orang.push({ ...p, i: `${K.id}k${K.orang.length}`, y: K.y, dy: 0.25, vy: 1.2 + Math.min(2.2, l * 0.25), vx, vz, ry: l > 0.3 ? Math.atan2(-vz, vx) : p.ry || 0, fase: this.rnd() < 0.5 ? 1 : 4, rebah: 0, luka: parah, keadaan: 'terpental', gaya: 4, laju: 0, bangun: 7 + this.rnd() * 7, t: 0 }); }

  geser(q, dt, a) { const v = Math.hypot(q.vx, q.vz); if (v < 0.05 && Math.abs(q.w || 0) < 0.05) { q.vx = q.vz = q.w = 0; return false; } const x = q.x + q.vx * dt, z = q.z + q.vz * dt, r = this.L.dekatRuas(x, z, 24); if (r && r.d > r.e.w / 2 + 1.1 && r.d > (this.L.dekatRuas(q.x, q.z, 24)?.d ?? 0)) { q.vx *= 0.15; q.vz *= 0.15; } else { q.x = x; q.z = z; } const k = Math.max(0, v - a * dt) / (v || 1); q.vx *= k; q.vz *= k; return true; }
  /** Walks a person towards a point; true when there. */
  jalan(p, x, z, dt, v = 1.35) { const dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz), s = Math.min(l, v * dt); p.rebah = 0; if (l < 0.12) { p.gaya = 0; p.laju = 0; return true; } p.x += dx / l * s; p.z += dz / l * s; p.gaya = v > 2 ? 2 : 1; p.laju = v; p.ux = dx / l; p.uz = dz / l; const a = Math.atan2(-dz, dx) - p.ry; p.ry += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 7); p.fase = (p.fase + s / (v > 2 ? 0.5 + 0.55 * v : 0.72 + 0.5 * v) * 6.28318) % 6.28318; return false; }

  /** Everything that happens at one accident. */
  urus(K, dt, bebas) {
    K.t += dt; let gerak = false;
    for (const r of K.rongsok) {
      r.t += dt; if (r.lepas) continue; if (!r.diam) { const v = Math.hypot(r.vx, r.vz), g = this.geser(r, dt, r.tujuan ? 4.6 : DUA.test(r.j) ? 3.5 : 5.6); r.w *= Math.exp(-dt * 2.4); r.ry -= r.w * dt; r.ux = Math.cos(r.ry); r.uz = -Math.sin(r.ry); r.jarak += v * dt; gerak ||= g; if (v > 0.05) this.beruntun(K, r, v > 2.5 && !bebas && K.rongsok.length < 4); if (!g) { r.diam = true; r.y = this.tinggi(r.x, r.z); this.halangi(r); } else if ((r.tik = (r.tik || 0) - dt) < 0) { r.tik = 0.25; r.y = this.tinggi(r.x, r.z); this.halangi(r); } }
      if (r.tujuan !== r.rebah) r.rebah = r.tujuan > r.rebah ? Math.min(r.tujuan, r.rebah + dt * (1.2 + r.rebah * 5)) : tuju(r.rebah, r.tujuan, dt * 0.75);
    }
    for (const p of K.orang) this.urusOrang(K, p, dt); if (!K.saksi && K.t > 1.1) this.saksikan(K); const luka = K.orang.some(p => p.luka);
    if (K.tahap === 'terjadi' && luka && K.t > 7) this.tahap(K, 'dipanggil'); if (K.tahap === 'dipanggil' && K.t > 9 && !K.amb) this.panggil(K);
    if (K.amb) { const s = K.amb.keadaan; if (s === 'menuju' && K.tahap === 'dipanggil') this.tahap(K, 'menuju'); if (s === 'menolong' && K.tahap === 'menuju') this.tahap(K, 'dirawat'); if (K.tahap === 'dirawat' && /membawa|sampai/.test(s)) this.tahap(K, 'dibawa'); }
    if (K.tahap === 'terjadi' && !luka && K.t > K.T || K.tahap === 'dibawa' && K.t - K.tt > 6) this.tahap(K, 'bubar'); if (K.tahap === 'bubar') this.bubar(K, dt);
  }
  tahap(K, t) { K.tahap = t; K.tt = K.t; this.kabar?.(K); }
  /** Whoever slides may hit the next one. */
  beruntun(K, r, boleh) { for (const c of this.L.A) { if (Math.abs(c.x - r.x) > 8 || Math.abs(c.z - r.z) > 8 || c.ux === undefined || Math.abs(c.y - r.y) > 2) continue; const n = sentuh(r, c); if (!n) continue; if (!boleh || c.susul || anak(c) || (r.vx - c.ux * c.v) * n.nx + (r.vz - c.uz * c.v) * n.nz < 1.5) { r.x -= n.nx * n.d; r.z -= n.nz * n.d; const v = r.vx * n.nx + r.vz * n.nz; if (v > 0) { r.vx -= n.nx * v; r.vz -= n.nz * v; } continue; } this.adu(K, r, this.ikut(K, c), n); this.bunyi?.('tabrak', c.x, c.z, 0.5); return; } }
  urusOrang(K, p, dt) {
    p.t += dt; const s = p.keadaan; if (s === 'terpental') { p.rebah = Math.min(1, p.rebah + dt * 3.2); p.vy -= 9.8 * dt; p.dy = Math.max(0, p.dy + p.vy * dt); const g = this.geser(p, dt, p.dy > 0 ? 0.4 : 5.2); p.y = K.y + p.dy; p.gaya = 4; if (p.dy < 0.4 && !p.ke) { const q = this.kotakOrang(p); for (const L of [this.L.A, this.L.rongsok]) for (const c of L) { if (c === p.kotak || c.ux === undefined || Math.abs(c.x - q.x) + Math.abs(c.z - q.z) > 8) continue; const n = sentuh(c, q); if (n) { p.x += n.nx * n.d; p.z += n.nz * n.d; const v = p.vx * n.nx + p.vz * n.nz; if (v < 0) { p.vx -= n.nx * v; p.vz -= n.nz * v; } } } } if ((p.tik = (p.tik || 0) - dt) < 0) { p.tik = 0.25; this.halangiOrang(p); } if (!g && !p.dy && p.rebah === 1 && (!this.longgar(p, dt) || p.t > 6)) { p.keadaan = 'rebah'; p.t = 0; p.y = this.tinggi(p.x, p.z); this.halangiOrang(p); } }
    else if (s === 'rebah') { if (p.t < 5 && !p.diangkat && !p.rawat) { if (!p.ke && (p.tik = (p.tik || 0) - dt) < 0) { p.tik = 0.3; p.ke = undefined; } if (p.ke === undefined || p.ke) { if (this.longgar(p, dt)) this.halangiOrang(p); else p.ke = null; } } if (p.luka && !p.lebar && p.t > 5 && !p.rawat && (p.tik = (p.tik || 0) - dt) < 0) { p.tik = 0.7; const q = { ...this.kotakOrang(p), lb: 2.3 }; if (![this.L.A, this.A].some(L => L.some(c => c.ux !== undefined && Math.abs(c.x - q.x) + Math.abs(c.z - q.z) < 10 && sentuh(c, q)))) { p.lebar = true; this.bebaskan(p.kotak); this.halangi(p.kotak = q); } } /* room for those who help */ if (!p.luka && p.t > p.bangun) { p.keadaan = 'bangun'; p.t = 0; } } else if (s === 'bangun') { p.rebah = Math.max(0, 1 - p.t / 2.2); if (!p.rebah) { p.keadaan = 'menepi'; p.gaya = 0; p.laju = 0; this.bebaskan(p.kotak); p.arah = this.tepi(p.x, p.z, 0.7 + this.rnd() * 0.6); } }
    else if (s === 'menepi') { if (this.jalan(p, ...p.arah, dt, 1)) { p.keadaan = 'menunggu'; this.hadap(p, K); } }
  }
  hadap(p, q) { p.ry = Math.atan2(-(q.z - p.z), q.x - p.x); }
  /** Somebody who came to rest under a vehicle rolls to the nearest free place beside it; true while that goes on. */
  longgar(p, dt) {
    if (p.ke === undefined) { p.ke = null; const o = this.kotakOrang(p), D = [this.L.A, this.L.rongsok].flatMap(L => L.filter(c => c !== p.kotak && c.ux !== undefined && Math.hypot(c.x - o.x, c.z - o.z) < 9)), penuh = q => D.some(c => sentuh(c, q)); if (penuh(o)) cari: for (let r = 0.3; r < 6; r += 0.3) for (const putar of [0, 1.05, -1.05]) for (let i = 0; i < 12; i++) { const a = i * 0.5236, q = { ...o, ux: Math.cos(p.ry + putar), uz: -Math.sin(p.ry + putar), x: o.x + Math.cos(a) * r, z: o.z + Math.sin(a) * r }, w = this.L.dekatRuas(q.x, q.z, 20); if (!penuh(q) && (!w || w.d < w.e.w / 2 + 1.5)) { const m = p.fase < 3.14 ? -0.85 : 0.85; p.ke = [q.x - q.ux * m, q.z - q.uz * m, p.ry + putar]; break cari; } } }
    if (!p.ke) return false; const dx = p.ke[0] - p.x, dz = p.ke[1] - p.z, l = Math.hypot(dx, dz), s = Math.min(l, dt * 2.6); if (l < 0.02) { p.ry = p.ke[2]; return false; } p.ry += (p.ke[2] - p.ry) * s / l; p.x += dx / l * s; p.z += dz / l * s; return true;
  }
  kotakOrang(p) { const c = Math.cos(p.ry), s = -Math.sin(p.ry), m = p.fase < 3.14 ? -0.85 : 0.85; return { x: p.x + c * m, z: p.z + s * m, y: p.y, ux: c, uz: s, len: 1.8, lb: 0.7 }; }
  halangiOrang(p) { if (p.kotak) this.bebaskan(p.kotak); this.halangi(p.kotak = this.kotakOrang(p)); }
  /** People nearby stop and look; for somebody who is hurt, up to two come to help. */
  saksikan(K) {
    K.saksi = true; const A = (this.kaki?.A || []).filter(p => !p.saksi && Math.hypot(p.x - K.x, p.z - K.z) < 32).sort((a, b) => Math.hypot(a.x - K.x, a.z - K.z) - Math.hypot(b.x - K.x, b.z - K.z)), L = K.orang.filter(p => p.luka); let n = 0;
    for (const p of A) { if (L.length && n < 2) { const q = L[n % L.length], c = Math.cos(q.ry), s = -Math.sin(q.ry), m = q.fase < 3.14 ? -0.9 : 0.9, g = n % 2 ? 0.85 : -0.85; Object.assign(p, { saksi: K, tuju: [q.x + c * m - s * g, q.z + s * m + c * g], lihat: [q.x + c * m, q.z + s * m] }); n++; } else if (!p.seberang && this.rnd() < 0.7) Object.assign(p, { saksi: K, lihat: [K.x, K.z] }); }
  }
  /** Calls the ambulance of the hospital that is nearest by travel time. On a map without one it comes from the edge of the map. */
  panggil(K) {
    const r = this.L.dekatRuas(K.x, K.z, 40); if (!r) return this.tanpaBantuan(K); const RS = this.RS.filter(q => this.A.filter(a => a.rs === q && a.keadaan !== 'sampai').length < 2), rute = (RS.length ? cariRute(this.L, RS, r) : null) || cariRute(this.L, null, r, this.slab); if (!rute) return this.tanpaBantuan(K); K.amb = new Ambulans(this.L, rute, K, { id: `a${K.id}`, sistem: this, rs: rute.asal.nama === undefined ? null : rute.asal }); this.A.push(K.amb);
  }
  /** No street leads here any more: neighbours take the injured with them. */
  tanpaBantuan(K) { K.sendiri = true; for (const p of K.orang) if (p.luka) { p.luka = false; p.bangun = 4; p.t = 0; } K.tahap = 'terjadi'; K.T = K.t + 20; }
  /** The street and direction that suit a vehicle where it stands now. */
  jalur(r) { const b = r.b; let o = null; for (const k of new Set(this.L.kunci(r.x - 14, r.z - 14, r.x + 14, r.z + 14))) for (const e of this.L.petak.get(k) || []) { if (e.L < 3) continue; const q = this.L.jarakRuas(e, r.x, r.z); if (q.d > 14) continue; for (const d of e.o ? [0] : [0, 1]) { if (!this.L.boleh(e, b.j, d)) continue; const t = this.L.titik(e, d, d ? e.L - q.s : q.s, 0, {}), n = q.d + 7 * (1 - (t.ux * r.b.ux + t.uz * r.b.uz)); if (!o || n < o.n) o = { n, e, d, s: d ? e.L - q.s : q.s }; } } return o; }
  /** The street is cleared: whoever can drives on, the motorcycle of an injured rider is put at the side. */
  bubar(K, dt) {
    K.jeda = (K.jeda ?? 1.5) - dt; let sisa = 0;
    for (const r of K.rongsok) {
      if (r.lepas) continue; sisa++; const P = K.orang.filter(p => p.motor === r); if (DUA.test(r.j) && r.tujuan) { r.tujuan = 0; continue; } if (Math.abs(r.rebah) > 0.02 && r.naik) continue;
      if (P.length && P.some(p => p.keadaan === 'hilang' && !p.naik)) { if (r.pinggir ||= this.tepi(r.x, r.z, 0.2)) { const dx = r.pinggir[0] - r.x, dz = r.pinggir[1] - r.z, l = Math.hypot(dx, dz), s = Math.min(l, dt * 0.8); if (l > 0.1) { r.x += dx / l * s; r.z += dz / l * s; } else { this.bebaskan(r); r.lepas = 'parkir'; r.t = 0; this.parkir.push(r); } } continue; }
      if (P.length) { let siap = true; for (const p of P) if (p.keadaan !== 'hilang') { if (this.jalan(p, r.x - r.uz * 0.5, r.z + r.ux * 0.5, dt, 1.2)) { p.keadaan = 'hilang'; p.naik = true; } else siap = false; } if (!siap) continue; }
      if (K.jeda > 0) continue; K.jeda = 2.2; this.bebaskan(r); r.lepas = 'jalan'; const q = this.jalur(r); if (!q) continue; Object.assign(r.b, { e: q.e, d: q.d, s: Math.min(q.s, q.e.L - 0.5), lalu: [], prev: null, lama: 0, rp: 0, hindar: 0, miring: 0, tunggu: 0, lalai: 0, jarak: r.jarak, umur: Math.max(r.b.umur, 60) }); r.b.lane = Math.min(r.b.lane, q.e.lajur - 1); this.L.kembalikan(r.b, r.x, r.z, r.ry);
    }
    for (const p of K.orang) if (!p.motor && p.keadaan === 'menunggu') { p.keadaan = 'hilang'; const a = p.asal; if (a && this.kaki) { Object.assign(a, { x: p.x, z: p.z, ry: p.ry, nyeberang: 0, seberang: false, tunggu: 0, nekat: 0 }); this.kaki.A.push(a); } }
    if (!sisa && K.orang.every(p => p.keadaan === 'hilang')) { this.tahap(K, 'selesai'); for (const p of this.kaki?.A || []) if (p.saksi === K) this.lupakan(p); }
  }
}
export { halus, LAJU, sentuh };
