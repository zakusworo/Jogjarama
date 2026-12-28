import { kena, kotak, sentuh } from './kotak.js';
import { Simpang } from './simpang.js';
/** Street traffic around the camera, traffic lights and level crossings. No drawing here, so Node can test it. */
export const LAJU = [16, 13, 11.5, 10.5, 9, 7.5, 6, 4.2], BOBOT = [5, 5, 6, 5, 3.4, 1.2, 0.55, 0.22];
const JENIS = { motor: [2, 1.12], ojol: [2, 1.08], mobil: [4.4, 1], sedan: [4.6, 1.02], pikap: [4.6, 0.92], truk: [7.2, 0.78], becak: [2.6, 0.33], andong: [5, 0.3], sepeda: [1.8, 1] };
/** Widths in metres, and how far slow vehicles keep from the left kerb. */
const LEBAR = { motor: 0.8, ojol: 0.8, sepeda: 0.6, becak: 1.1, andong: 1.6 }, TEPI = { sepeda: 0.5, becak: 0.8, andong: 1.1 }, KAUS = [0xc8453a, 0xe9e4d8, 0x2f7f78, 0x3d6fb0, 0xe6b53c, 0x37404f, 0x5b6f5a, 0xd96a2b];
const lebar = b => b.lb || (b.len > 3 ? 1.8 : 0.8);
const CAT = [0xe9e9e6, 0xe9e9e6, 0xc9ccd0, 0x9ea4aa, 0x2c2f33, 0x2c2f33, 0x7e1f22, 0x274a7a, 0x8a7d66, 0x3f5b52, 0xb8322c];
/** Share of the busiest hour, by hour. */
export const RAMAI = [0.1, 0.06, 0.05, 0.06, 0.14, 0.4, 0.85, 1, 0.86, 0.78, 0.78, 0.82, 0.86, 0.82, 0.8, 0.88, 1, 1, 0.9, 0.78, 0.66, 0.5, 0.32, 0.18];
export const ramai = jam => { const a = Math.floor(jam) % 24, f = jam - Math.floor(jam); return RAMAI[a] * (1 - f) + RAMAI[(a + 1) % 24] * f; };
const O = {}, O2 = {}, KOSONG = [];

export class Lalin {
  constructor(peta, { seed = 7 } = {}) {
    let s = seed; this.rnd = () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const N = peta.simpul, q = 0.5; this.nx = i => N[i * 3] * q; this.nz = i => N[i * 3 + 1] * q; this.nama = peta.jalan; this.keluar = Array.from({ length: N.length / 3 }, () => []);
    this.E = peta.ruas.map(([a, b, k, w, ln, o, n, p, h, at], id) => { const P = [N[a * 3] * q, N[a * 3 + 1] * q, ...p.map(v => v * q), N[b * 3] * q, N[b * 3 + 1] * q], m = P.length / 2, S = [0]; for (let i = 1; i < m; i++) S.push(S[i - 1] + Math.hypot(P[i * 2] - P[i * 2 - 2], P[i * 2 + 1] - P[i * 2 - 1])); w /= 10; const wide = o ? w : w / 2; return { id, a, b, k, w, o, at: at || null, lawan: 0, tutupJam: false, n, P: Float64Array.from(P), S: Float64Array.from(S), L: S[m - 1], H: h ? Float64Array.from(h, v => v / 10) : null, lajur: Math.max(1, Math.floor(wide / 2.9)), stop: [null, null], lin: [[], []], ki: -w / 2, ka: w / 2, lintas: null, rintang: null, putus: false, tutup: false }; });
    for (const e of this.E) { if (e.L < 0.5) continue; this.keluar[e.a].push([e, 0]); if (!e.o) this.keluar[e.b].push([e, 1]); }
    this.sel = new Map(); for (const e of this.E) { if (e.L < 14) continue; const k = `${Math.floor((e.P[0] + e.P.at(-2)) / 500)},${Math.floor((e.P[1] + e.P.at(-1)) / 500)}`; (this.sel.get(k) || this.sel.set(k, []).get(k)).push(e); }
    this.petak = new Map(); for (const e of this.E) for (const k of this.kunci(Math.min(e.P[0], e.P.at(-2), ...e.P.filter((v, i) => !(i & 1))), Math.min(...e.P.filter((v, i) => i & 1)), Math.max(...e.P.filter((v, i) => !(i & 1))), Math.max(...e.P.filter((v, i) => i & 1)))) (this.petak.get(k) || this.petak.set(k, []).get(k)).push(e);
    this.bagi(); this.A = []; this.id = 0; this.sinyal(peta.sinyal || []); this.palang(peta.rel || [], peta.relTanjak); this.t = 0; this.detak = 0; this.rongsok = []; this.darurat = []; this.bus = []; this.orang = []; this.badan = new Map(); this.simpul = new Simpang(this); this.maya = { x: 0, y: 0, z: 0, ux: 1, uz: 0, ry: 0, len: 0, lb: 0, e: null, d: 0, s: 0, n: 0, next: null, prev: null, r: 0, rp: 0, jit: 0, tepi: 0, hindar: 0, j: '', akar: null, pv: [null, 0, 0], lane: 0 }; this.khusus = this.E.filter(e => e.at); this.aturJam(12);
  }
  /** Keys of the 100 m cells that a box touches. */
  kunci(x0, z0, x1, z1) { const o = []; for (let i = Math.floor(x0 / 100); i <= Math.floor(x1 / 100); i++) for (let j = Math.floor(z0 / 100); j <= Math.floor(z1 / 100); j++) o.push(i * 65536 + j); return o; }
  /** Streets that run side by side on the map can overlap, such as the two halves of a main road: each keeps to its own part, from ki to ka. */
  bagi() {
    const o = {}; for (const e of this.E) { e.ki = -e.w / 2; e.ka = e.w / 2; } for (const e of this.E) {
      if (e.L < 6 || e.k > 5 || e.H) continue; for (const t of [0.3, 0.5, 0.7]) { this.titik(e, 0, e.L * t, 0, o); for (const f of this.petak.get(Math.floor(o.x / 100) * 65536 + Math.floor(o.z / 100)) || []) {
        if (f === e || f.k > 5 || f.H || f.L < 6) continue; for (let i = 1; i < f.S.length; i++) { const x = f.P[i * 2 - 2], z = f.P[i * 2 - 1], l = f.S[i] - f.S[i - 1] || 1, ux = (f.P[i * 2] - x) / l, uz = (f.P[i * 2 + 1] - z) / l, c = ux * o.ux + uz * o.uz; if (Math.abs(c) < 0.93) continue; const m = ((o.x - x) * o.ux + (o.z - z) * o.uz) / c; if (m < 0 || m > l) continue; const g = (z + uz * m - o.z) * o.ux - (x + ux * m - o.x) * o.uz, a = Math.abs(g); if (a > (e.w + f.w) / 2 || a < 1.2) continue; const q = Math.max(1.15, a * e.w / (e.w + f.w) - 0.05); if (g > 0) e.ka = Math.min(e.ka, q); else e.ki = Math.max(e.ki, -q); }
      } } if (!e.o) { e.ki = Math.max(e.ki, -e.ka); e.ka = -e.ki; }
    }
  }
  /** Lateral place of a lane, metres to the right of the centre line; traffic keeps left. */
  geser(e, j) { return e.ki + (j + 0.5) * (e.o ? e.ka - e.ki : -e.ki) / e.lajur; }
  titik(e, d, s, g, o) {
    const u = Math.max(0, Math.min(e.L, d ? e.L - s : s)), S = e.S, P = e.P; let i = 1; while (i < S.length - 1 && S[i] < u) i++; const l = S[i] - S[i - 1] || 1, f = (u - S[i - 1]) / l, sg = d ? -1 : 1, ux = (P[i * 2] - P[i * 2 - 2]) / l * sg, uz = (P[i * 2 + 1] - P[i * 2 - 1]) / l * sg;
    o.x = P[i * 2 - 2] + (P[i * 2] - P[i * 2 - 2]) * f - uz * g; o.z = P[i * 2 - 1] + (P[i * 2 + 1] - P[i * 2 - 1]) * f + ux * g; o.y = e.H ? e.H[i - 1] + (e.H[i] - e.H[i - 1]) * f : 0; o.ux = ux; o.uz = uz; return o;
  }
  /** Nearest point of one street: { d: distance, s: metres from its beginning }. */
  jarakRuas(e, x, z) { let b = { d: 1e9, s: 0 }; for (let i = 1; i < e.S.length; i++) { const ax = e.P[i * 2 - 2], az = e.P[i * 2 - 1], ux = e.P[i * 2] - ax, uz = e.P[i * 2 + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))), d = Math.hypot(ax + ux * t - x, az + uz * t - z); if (d < b.d) b = { d, s: e.S[i - 1] + (e.S[i] - e.S[i - 1]) * t }; } return b; }
  dekatRuas(x, z, max) { let b = null; const list = new Set(this.kunci(x - max, z - max, x + max, z + max).flatMap(k => this.petak.get(k) || [])); for (const e of list) { for (let i = 1; i < e.S.length; i++) { const ax = e.P[i * 2 - 2], az = e.P[i * 2 - 1], ux = e.P[i * 2] - ax, uz = e.P[i * 2 + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))), d = Math.hypot(ax + ux * t - x, az + uz * t - z); if (d < max && (!b || d < b.d)) b = { e, d, s: e.S[i - 1] + (e.S[i] - e.S[i - 1]) * t }; } } return b; }

  masukKe(node) { if (!this.datang) { this.datang = this.keluar.map(() => []); for (const e of this.E) { this.datang[e.b].push([e, 0]); if (!e.o) this.datang[e.a].push([e, 1]); } } return this.datang[node]; }
  /** Groups the mapped signals into junctions. Every approach gets a green of its own, as at most junctions here. */
  sinyal(flat) {
    const p = []; for (let i = 0; i < flat.length; i += 2) p.push([flat[i], flat[i + 1], -1]); let n = 0; for (const a of p) { if (a[2] >= 0) continue; const st = [a]; a[2] = n; while (st.length) { const c = st.pop(); for (const b of p) if (b[2] < 0 && Math.hypot(b[0] - c[0], b[1] - c[1]) < 48) { b[2] = n; st.push(b); } } n++; }
    this.simpang = Array.from({ length: n }, (q, id) => ({ id, p: p.filter(a => a[2] === id), masuk: [] }));
    for (const S of this.simpang) {
      S.x = S.p.reduce((t, a) => t + a[0], 0) / S.p.length; S.z = S.p.reduce((t, a) => t + a[1], 0) / S.p.length; const add = (e, d, s) => { if (e.stop[d] || S.masuk.some(m => m.e === e && m.d === d)) return; const o = this.titik(e, d, s, 0, {}); S.masuk.push(e.stop[d] = { S, e, d, s, arah: Math.atan2(o.uz, o.ux), x: o.x, z: o.z, fase: 0 }); };
      for (const [x, z] of S.p) { const r = this.dekatRuas(x, z, 2.5); if (!r) continue; const { e, s } = r, end = s < 1.5 ? 0 : s > e.L - 1.5 ? 1 : -1; if (end >= 0) { const node = end ? e.b : e.a; for (const [f, g] of this.masukKe(node)) if (f.L >= 9) add(f, g, Math.max(f.L * 0.4, f.L - 9)); } else for (const d of e.o ? [0] : [0, 1]) { const o = this.titik(e, d, d ? e.L - s : s, 0, {}); if (S.p.length < 2 || o.ux * (S.x - x) + o.uz * (S.z - z) > 0) add(e, d, d ? e.L - s : s); } }
      const m = S.masuk.sort((a, b) => a.arah - b.arah); let f = -1, last = -9; for (const a of m) { if (a.arah - last > 0.7) f++; last = a.arah; a.fase = f; } if (f > 0 && m[0].arah + 6.283 - m.at(-1).arah < 0.7) for (const a of m) if (a.fase === f) a.fase = 0; S.fase = Math.max(1, new Set(m.map(a => a.fase)).size); S.hijau = S.fase > 3 ? 21 : S.fase > 2 ? 24 : 28; S.siklus = S.fase * (S.hijau + 5); S.mulai = (S.x * 7 + S.z * 13) % S.siklus;
      const names = []; for (const a of m) { const n = this.nama[a.e.n]; if (n && !names.includes(n)) names.push(n); } S.nama = names.slice(0, 2).map(n => n.replace(/^Jalan /, 'Jl. ')).join(' – ') || 'Simpang'; S.besar = Math.min(...m.map(a => a.e.k), 9);
    }
    this.simpang = this.simpang.filter(S => S.masuk.length > 1);
  }
  /** Signal pole of an approach: foot at the left kerb, unit vector of travel, and the two lamp heads as [x, y, z]. */
  tiang(a) { const { e, d } = a, w = e.w / 2, o = this.titik(e, d, Math.min(e.L, a.s + 0.6), 0, {}), g = -(w + 0.75), l = Math.min(4.2, w * 0.75 + 0.9), P = k => [o.x - o.uz * k, o.z + o.ux * k], [x, z] = P(g), [ax, az] = P(g + l); return { x, z, y: o.y, ux: o.ux, uz: o.uz, lengan: l, kepala: [[x, o.y + 2.7, z], [ax, o.y + 5.15, az]] }; }
  /** Lamp of an approach: { w: 'hijau' | 'kuning' | 'merah', sisa: seconds }. */
  lampu(a, t = this.t) { const S = a.S, L = S.hijau + 5, u = ((t + S.mulai) % S.siklus + S.siklus) % S.siklus, v = (u - a.fase * L + S.siklus) % S.siklus; return v < S.hijau ? { w: 'hijau', sisa: S.hijau - v } : v < S.hijau + 3 ? { w: 'kuning', sisa: S.hijau + 3 - v } : { w: 'merah', sisa: S.siklus - v }; }
  /** Places where a street crosses the railway at the same level. */
  palang(rel, tanjak) {
    this.lintas = []; const seg = []; for (const p of rel) for (let i = 2; i < p.length; i += 2) seg.push([p[i - 2], p[i - 1], p[i], p[i + 1]]);
    const near = new Map(); for (const q of seg) for (const k of this.kunci(Math.min(q[0], q[2]), Math.min(q[1], q[3]), Math.max(q[0], q[2]), Math.max(q[1], q[3]))) for (const e of this.petak.get(k) || []) (near.get(e) || near.set(e, new Set()).get(e)).add(q);
    for (const [e, list] of near) { if (e.H) continue; for (let i = 1; i < e.S.length; i++) { const ax = e.P[i * 2 - 2], az = e.P[i * 2 - 1], bx = e.P[i * 2], bz = e.P[i * 2 + 1]; for (const [cx, cz, dx, dz] of list) { if (Math.max(cx, dx) < Math.min(ax, bx) || Math.min(cx, dx) > Math.max(ax, bx) || Math.max(cz, dz) < Math.min(az, bz) || Math.min(cz, dz) > Math.max(az, bz)) continue; const D = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx); if (Math.abs(D) < 1e-6) continue; const t = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / D, u = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / D; if (t < 0 || t > 1 || u < 0 || u > 1) continue; const x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (tanjak?.some(r => x > r.from && x < r.to)) continue; let g = this.lintas.find(q => Math.hypot(q.x - x, q.z - z) < 40); if (!g) this.lintas.push(g = { x, z, e: new Map(), tutup: false, nama: this.nama[e.n] }); const s = e.S[i - 1] + (e.S[i] - e.S[i - 1]) * t, o = g.e.get(e) || [1e9, -1e9]; g.e.set(e, [Math.min(o[0], s), Math.max(o[1], s)]); g.nama ||= this.nama[e.n]; } } }
    for (const g of this.lintas) for (const e of g.e.keys()) (e.lintas ||= []).push(g);
  }

  /** Closes streets by name to motor vehicles; pedicabs and horse carts may stay. */
  aturTutup(re) { this.adaTutup = !!re; for (const e of this.E) e.tutup = !!re && re.test(this.nama[e.n] || ''); }
  /** Street rules that depend on the hour: one-way for some hours or for cars only, and streets without motor vehicles in the evening. */
  aturJam(jam) {
    jam = (jam % 24 + 24) % 24; const m = Math.floor(jam * 12); if (m === this.menit) return; this.menit = m; const dalam = J => J.some(([a, b]) => (a <= b ? jam >= a && jam < b : jam >= a || jam < b));
    for (const e of this.khusus) { const A = e.at, satu = A.a && (A.on ? dalam(A.on) : A.off ? !dalam(A.off) : true); e.lawan = satu ? (A.m ? 1 : 2) : 0; e.tutupJam = !!A.tutup && dalam(A.tutup); }
    this.sepedaan = jam > 5 && jam < 8.5 ? 0.13 : jam > 15.5 && jam < 18 ? 0.08 : jam > 20 || jam < 4.5 ? 0.015 : 0.045; this.malamBebas = this.khusus.some(e => e.tutupJam && /Malioboro/.test(this.nama[e.n]));
  }
  /** May this kind of vehicle use the street in direction d now? lawan: 1 bars cars from driving against it, 2 bars all but pedicabs and carts. */
  boleh(e, j, d = 0) { const pelan = j === 'becak' || j === 'andong'; return !e.putus && (pelan || j === 'sepeda' || !(e.tutup || e.tutupJam)) && !(d && e.lawan && !pelan && (e.lawan > 1 || !/motor|ojol|sepeda/.test(j))); }
  /** Cuts the streets inside a circle, for example in a crater. */
  putuskan(x, z, r) { for (const e of this.E) for (let i = 0; i < e.P.length; i += 2) if (Math.hypot(e.P[i] - x, e.P[i + 1] - z) < r) { e.putus = true; break; } }
  sambung() { for (const e of this.E) e.putus = false; }
  /** Takes the vehicles inside a circle off the street and returns them. */
  buang(x, z, r) { const o = this.A.filter(b => Math.hypot(b.x - x, b.z - z) < r); if (!o.length) return o; for (const b of o) { this.simpul.hapus(b); const l = b.e.lin[b.d], i = l.indexOf(b); if (i >= 0) l.splice(i, 1); } const s = new Set(o); this.A = this.A.filter(b => !s.has(b)); return o; }

  /** A street that leads nowhere else: few vehicles go in, so they do not queue to turn round. */
  buntu(e, d) { return !this.keluar[d ? e.a : e.b].some(([f]) => f !== e); }
  pilih(e, d, j) { // next street: prefer going on, larger streets and streets that are not full
    const node = d ? e.a : e.b; let c = this.keluar[node].filter(([f]) => f !== e); if (!c.length) return e.o || !this.boleh(e, j, 1 - d) ? null : [e, 1 - d]; { const b = c.filter(([f, g]) => this.boleh(f, j, g)); if (b.length) c = b; } if (c.length === 1) return c[0]; const o = this.titik(e, d, e.L, 0, O), ux = o.ux, uz = o.uz; let sum = 0; const w = c.map(([f, g]) => { const q = this.titik(f, g, 0, 0, O2), cos = ux * q.ux + uz * q.uz, v = BOBOT[f.k] * (cos > 0.8 ? 3 : cos > -0.5 ? 1 : 0.05) * (f.k > e.k + 1 ? 0.25 : 1) / (1 + 40 * (f.lin[g].length / (f.L * f.lajur / 6 + 1)) ** 2) * (this.boleh(f, j, g) ? 1 : 1e-4) * (this.buntu(f, g) ? 0.03 : 1); sum += v; return v; }); let r = this.rnd() * sum; for (let i = 0; i < c.length; i++) if ((r -= w[i]) <= 0) return c[i]; return c.at(-1);
  }
  lahir(cx, cz, R, tampak) {
    const a = this.rnd() * 6.283, r = Math.sqrt(this.rnd()) * R, k = `${Math.floor((cx + Math.cos(a) * r) / 250)},${Math.floor((cz + Math.sin(a) * r) / 250)}`, l = this.sel.get(k); if (!l) return; let e = l[Math.floor(this.rnd() * l.length)]; for (let i = 0; i < 3; i++) { const f = l[Math.floor(this.rnd() * l.length)]; if (BOBOT[f.k] * f.L > BOBOT[e.k] * e.L * (0.5 + this.rnd())) e = f; } if (this.rnd() * 3 > BOBOT[e.k]) return;
    const d = e.o ? 0 : this.rnd() < 0.5 ? 0 : 1, tepi = Math.min(9, e.L * 0.4), s = tepi + this.rnd() * (e.L - 2 * tepi), o = this.titik(e, d, s, 0, {}); if (tampak && tampak(o.x, o.z)) return; if (this.rongsok?.some(q => Math.abs(q.x - o.x) < 18 && Math.abs(q.z - o.z) < 18)) return; const pusat = this.wisata && Math.hypot(o.x - this.wisata[0], o.z - this.wisata[1]) < this.wisata[2], q = this.rnd(), j = e.k > 1 && this.rnd() < this.sepedaan ? 'sepeda' : pusat && q < 0.1 ? 'becak' : pusat && q < 0.13 ? 'andong' : q < 0.56 ? 'motor' : q < 0.66 ? 'ojol' : q < 0.85 ? 'mobil' : q < 0.94 ? 'sedan' : q < 0.98 || e.k > 5 ? 'pikap' : 'truk';
    if (!this.boleh(e, j, d) || e.k > 6 && !/motor|ojol|becak|sepeda/.test(j)) return; if (e.lin[d].length > e.L * e.lajur / 22) return; const kecil = /motor|ojol/.test(j), lane = /becak|andong|sepeda|truk/.test(j) ? 0 : Math.floor(this.rnd() * e.lajur), len = JENIS[j][0]; if (e.lin[d].some(b => Math.abs(b.s - s) < (len + b.len) / 2 + 3)) return;
    const b = { id: ++this.id, j, len, lb: LEBAR[j] || 1.8, tepi: TEPI[j] || 0, sendiri: j === 'sepeda' ? 3.4 + this.rnd() * 1.9 : 0, hindar: 0, miring: 0, f: JENIS[j][1] * (0.9 + this.rnd() * 0.2), e, d, s, lane, jit: kecil ? (this.rnd() - 0.5) * 1.7 : 0, v: 4, next: null, prev: null, r: 0, rp: 0, tunggu: 0, lama: 0, od: 0, izin: null, umur: 90 + this.rnd() * 240, warna: j === 'sepeda' ? KAUS[Math.floor(this.rnd() * KAUS.length)] : j === 'becak' ? [0xc6362e, 0x2f6fb0, 0x3f8a4e, 0xd9a12c][Math.floor(this.rnd() * 4)] : j === 'ojol' ? 0x6d7d8c : CAT[Math.floor(this.rnd() * CAT.length)], x: o.x, y: o.y, z: o.z, ry: Math.atan2(-o.uz, o.ux), ux: o.ux, uz: o.uz, lalu: [], belok: 1, merah: false, ingin: 9, lalai: 0, siasat: null, susul: null, celah: null, hal: null, halD: 99, halV: 0, sela: 1e9, cek: 0, baru: true, geser: 0, dekat: 99, Q: [], muka: null, jarak: 0, kayuh: 0 }; /* every field from the start: objects of one shape are quicker to read */ this.depan(b); this.sudut(b); this.poseJalur(b); if (this.A.some(c => Math.abs(c.x - b.x) < 14 && Math.abs(c.z - b.z) < 14 && Math.abs(c.y - b.y) < 3 && kena(b, c, 3, 0.3)) || [...this.bus, ...this.darurat].some(c => kena(b, c, 6, 1)) || this.orang.some(c => kena(b, c, 5, 0.4))) return; for (const I of this.simpul.I) if (b.x > I.x0 && b.x < I.x1 && b.z > I.z0 && b.z < I.z1) return; this.A.push(b); e.lin[d].push(b);
  }
  /** Keeps the next four streets of a vehicle decided, so it can see queues beyond short pieces of street. */
  depan(b) { while (b.lalu.length < 6) { const [e, d, ln] = b.lalu.at(-1) || [b.e, b.d, b.lane], q = this.pilih(e, d, b.j); if (!q) break; b.lalu.push([q[0], q[1], q[0].lajur > e.lajur && b.len < 6 ? Math.floor(this.rnd() * q[0].lajur) : Math.min(ln, q[0].lajur - 1)]); } b.next = b.lalu[0] || null; }
  sudut(b) { b.r = b.next ? Math.min(7, b.e.L / 2, b.next[0].L / 2) : 0; b.belok = 1; if (b.next) { const p = this.titik(b.e, b.d, b.e.L, 0, O), ux = p.ux, uz = p.uz, q = this.titik(b.next[0], b.next[1], 0, 0, O2); b.belok = ux * q.ux + uz * q.uz; } }
  /** Lateral place of a vehicle on a street, in lane ln: slow ones keep to the left kerb. */
  lat0(e, b, ln = b.lane) { return b.tepi ? Math.max(e.ki + 0.3, Math.min(e.o ? 0 : -0.35, e.ki + b.tepi)) : Math.max(e.o ? e.ki + 0.5 : Math.min(e.ki + 0.5, -b.lb / 2 - 0.1), Math.min(e.o ? e.ka - 0.5 : -b.lb / 2 - 0.1, this.geser(e, Math.min(ln, e.lajur - 1)) + b.jit)); }
  /** The same with the way it moves over to pass a slow one. */
  lat(e, b, ln) { const g = this.lat0(e, b, ln); return b.hindar ? Math.max(Math.min(g, this.kiri(e, b)), Math.min(Math.max(g, e.ka - b.lb / 2), g + b.hindar)) : g; }
  /** The furthest left that a vehicle can go; two wheels also use the edge of the pavement. */
  kiri(e, b) { return e.ki + b.lb / 2 - (b.lb < 1 && e.ki === -e.w / 2 ? 1 : 0.2); }
  /** Metres to move right to pass slow vehicles just ahead or alongside; 0 when there is no room or somebody comes the other way. */
  elak(b, v0) {
    const { e, d } = b, l = e.lin[d]; let p = 0, sisi = false; const lihat = (f, g, c, jarak) => { if (!c.tepi || c === b || (c.ingin ?? 9) > v0 * 0.85) return; p = Math.max(p, this.lat0(f, c) + (c.lb + b.lb) / 2 + 0.3 - this.lat0(f, b, f === e ? b.lane : b.next[2])); if (Math.abs(jarak) < (b.len + c.len) / 2 + 0.6) sisi = true; }, near = 9 + b.v * 1.8;
    for (const c of l) { const q = c.s - b.s; if (q > -(b.len + c.len) / 2 - 0.8 && q < near) lihat(e, d, c, q); } if (b.next && e.L - b.s < near) { const [f, g] = b.next; for (const c of f.lin[g]) if (e.L - b.s + c.s < near) lihat(f, g, c, 99); }
    if (e.L - b.s > 7 && b.s > b.rp) for (const c of b.Q) if (c.orang && !c.minta && !c.orang.nyeberang) { const f = (c.x - b.x) * b.ux + (c.z - b.z) * b.uz, k = (c.z - b.z) * b.ux - (c.x - b.x) * b.uz, m = b.lb / 2 + c.lb / 2 + 0.3; if (f > -b.len / 2 && f < near && k < 0.3 && k > -m) { p = Math.max(p, b.hindar + k + m); if (f < b.len / 2 + 0.5) sisi = true; } }
    if (p <= 0) return 0; const g = this.lat0(e, b) + p; if (g > e.w / 2 - b.lb / 2) return sisi ? b.hindar : 0; if (!e.o && g > -b.lb / 2 - 0.05 && !sisi) { if (g > b.lb / 2 + 0.3 || e.L - b.s < 14) return 0; const h = b.v * 4 + 30; for (const c of e.lin[1 - d]) { const q = e.L - c.s - b.s; if (q > -4 && q < h && -this.lat(e, c) - c.lb / 2 < g + b.lb / 2 + 0.25) return 0; } } return p;
  }
  /** Puts something that stands in the way, { x, z, ux, uz, len, lb }, on the streets that it covers. */
  pasangRintang(q) {
    this.angkatRintang(q); q.ruasnya = []; const R = Math.hypot(q.len, q.lb) / 2 + 12; for (const e of new Set(this.kunci(q.x - R, q.z - R, q.x + R, q.z + R).flatMap(k => this.petak.get(k) || []))) {
      if (e.H && Math.min(...e.H) - 3 > (q.y || 0)) continue; let b = null; for (let i = 1; i < e.S.length; i++) { const ax = e.P[i * 2 - 2], az = e.P[i * 2 - 1], l = e.S[i] - e.S[i - 1] || 1, ux = (e.P[i * 2] - ax) / l, uz = (e.P[i * 2 + 1] - az) / l, t = Math.max(0, Math.min(l, (q.x - ax) * ux + (q.z - az) * uz)), dx = q.x - ax - ux * t, dz = q.z - az - uz * t, d = Math.hypot(dx, dz); if (!b || d < b.d) b = { d, s: e.S[i - 1] + t, g: dz * ux - dx * uz, f: dx * ux + dz * uz, ux, uz }; }
      const c = Math.abs(b.ux * q.ux + b.uz * q.uz), n = Math.abs(b.ux * q.uz - b.uz * q.ux), a = (c * q.len + n * q.lb) / 2, l = (n * q.len + c * q.lb) / 2; if (Math.abs(b.g) - l > e.w / 2 || Math.abs(b.f) > a) continue; (e.rintang ||= []).push({ q, s: b.s, g: b.g, a, l }); q.ruasnya.push(e); if (!q.sumbu || b.d < q.sumbu[2]) q.sumbu = [b.ux, b.uz, b.d];
    }
  }
  angkatRintang(q) { for (const e of q.ruasnya || []) { e.rintang = e.rintang.filter(r => r.q !== q); if (!e.rintang.length) e.rintang = null; } q.ruasnya = null; }
  /** A shadow of a vehicle that can be sent ahead on its way, `sisi` metres beside its lane. There is only one. */
  bayangan(b, sisi = b.hindar) { const v = this.maya; v.akar = b; v.n = 0; v.e = b.e; v.d = b.d; v.lane = b.lane; v.s = b.s; v.next = b.next; v.prev = b.prev; v.r = b.r; v.rp = b.rp; v.jit = b.jit; v.tepi = b.tepi; v.j = b.j; v.y = b.y; v.ux = b.ux; v.uz = b.uz; v.len = b.len; v.lb = b.lb; v.hindar = sisi; return v; }
  majukan(v, m) { v.s += m; while (v.s >= v.e.L && v.next) { const p = v.pv; p[0] = v.e; p[1] = v.d; p[2] = v.lane; v.prev = p; v.rp = v.r; v.s -= v.e.L; v.e = v.next[0]; v.d = v.next[1]; v.lane = v.next[2] ?? v.lane; v.next = v.akar.lalu[++v.n] || null; v.r = v.next ? Math.min(7, v.e.L / 2, v.next[0].L / 2) : 0; } return v.s <= v.e.L; }
  /** Walks along the way that a vehicle is going to take, `sisi` metres beside its lane, and returns the first thing it would touch as { D: metres, q }. */
  temu(b, sisi, Q, jauh, awal, langkah, lega) {
    const v = this.bayangan(b, sisi); v.len = b.len + 0.3; v.lb = b.lb + lega; for (let D = awal; D <= jauh; D += langkah) { if (!this.majukan(v, D === awal ? awal : langkah)) return null; this.poseJalur(v); for (const q of Q) if (kena(v, q)) return { D, q, e: v.e, d: v.d, s: v.s }; } return null;
  }
  /** Fills Q with everything near the way ahead of a vehicle and beside it, and returns the first of it that it would touch: { D: metres that are free, v: how fast that goes the same way, c }. */
  halangan(b, grid) {
    const { Q } = b, h = Math.min(30, 3 + b.v * 0.9 + b.v * b.v / 7), x = b.x + b.ux * h, z = b.z + b.uz * h; Q.length = 0; for (let i = Math.floor((Math.min(b.x, x) - 7) / 12), i1 = Math.floor((Math.max(b.x, x) + 7) / 12); i <= i1; i++) for (let k = Math.floor((Math.min(b.z, z) - 7) / 12), k1 = Math.floor((Math.max(b.z, z) + 7) / 12); k <= k1; k++) for (const c of grid.get(i * 65536 + k) || KOSONG) if (c !== b && c.ux !== undefined && Math.abs((c.y || 0) - b.y) < 2.5 && (c.x - b.x) * b.ux + (c.z - b.z) * b.uz > -(b.len + c.len) / 2 - 1) Q.push(c);
    if (!Q.length) return null; const { e, d } = b; if (!b.susul && b.s >= b.rp && b.s + h < e.L - b.r) { const p = this.titik(e, d, b.s + h, this.lat(e, b), O); if (Math.abs((p.x - b.x) * b.uz - (p.z - b.z) * b.ux) < 0.12 && p.ux * b.ux + p.uz * b.uz > 0.999) { // straight on: no need to walk along the way
      let D = 1e9, siapa = null; for (const c of Q) { const dx = c.x - b.x, dz = c.z - b.z, m = Math.abs(c.ux * b.ux + c.uz * b.uz), n = Math.abs(c.ux * b.uz - c.uz * b.ux); if (Math.abs(dx * b.uz - dz * b.ux) > (b.lb + m * c.lb + n * c.len) / 2 + 0.1) continue; const f = dx * b.ux + dz * b.uz - (b.len + m * c.len + n * c.lb) / 2 - 0.05; if (f < D && !(c.minta && f < b.v * b.v / 6 + 0.8)) { D = f; siapa = c; } }
      if (D > h) return null; if (D > 0.7) return { D, v: Math.max(0, (siapa.v || 0) * (siapa.ux * b.ux + siapa.uz * b.uz)), c: siapa }; } }
    const v = this.bayangan(b); let lepas = null, D = 0, bebas = 0; for (; D <= h; D += D < 3 ? 0.6 : 1.3) {
      if (D && !this.majukan(v, D - bebas)) return null; this.poseJalur(v); for (const c of Q) if (kena(v, c, 0.1, 0.12) && !lepas?.includes(c) && !(c.minta && D < b.v * b.v / 6 + 0.8)) { if (D < 0.7) { const n = sentuh(b, c), m = sentuh(v, c); if (!m || n && m.d <= n.d + 0.01 || (c.x - b.x) * b.ux + (c.z - b.z) * b.uz < 0) { if (D) (lepas ||= []).push(c); continue; } } return { D: bebas, v: Math.max(0, (c.v || 0) * (c.ux * v.ux + c.uz * v.uz)), c }; } bebas = D;
    } return null;
  }
  /** Two that stand in each other's way, or somebody who does not move on: a place beside the lane where the way is free, or 0. */
  celah(b) { const l0 = this.lat0(b.e, b), a = this.kiri(b.e, b) - l0, z = b.e.ka - b.lb / 2 - l0; for (let k = 1; k < 12; k++) for (const h of [b.hindar - k * 0.3, b.hindar + k * 0.3]) if (h > a - 0.01 && h < z + 0.01 && !this.temu(b, h, b.Q, b.len / 2 + 6, 0, 0.8, 0.1)) return h; return null; }
  /** May a vehicle go ds metres on and stand `sisi` beside its lane? Not into anybody, nor deeper into whom it touches already. */
  muat(b, ds, sisi, dt) { const v = this.bayangan(b, sisi); this.majukan(v, ds); this.poseJalur(v); const q = b.susul; if (q) this.susulkan(v, q, Math.min(1, (q.t + dt) / q.T)); for (const L of [b.Q, this.rongsok]) for (const c of L) if (!c.minta && kena(v, c, 0, 0.02) && Math.abs((c.y || 0) - b.y) < 2.5) { const n = sentuh(v, c), m = sentuh(b, c); if (n && (!m || n.d > m.d + 0.002)) return false; } return true; }
  /**
   * What to do about wrecks, people on the street and a parked ambulance, by their outlines on the real path, also over a junction:
   * { p: metres to move beside the lane, or null when there is no room; sisa: metres that are free; q }, or null when the way is free.
   */
  selip(b) {
    if (b.ux === undefined) return null; const Q = [], R = 15 + b.v * 2.2; for (const q of this.rongsok) { const dx = q.x - b.x, dz = q.z - b.z; if (q === b || dx * dx + dz * dz > R * R || dx * b.ux + dz * b.uz < -6 || Math.abs((q.y || 0) - b.y) > 2.5) continue; const n = sentuh(b, q); if (n) { const m = sentuh({ x: b.x + b.ux * 0.6, z: b.z + b.uz * 0.6, ux: b.ux, uz: b.uz, len: b.len, lb: b.lb }, q); if (!m || m.d < n.d - 0.02 || dx * b.ux + dz * b.uz < 0) continue; } Q.push(q); } if (!Q.length) { b.siasat = null; return null; }
    const jauh = 9 + b.v * 2.2, T = this.detak; let S = b.siasat; if (!S || T > S.t || S.e !== b.e) {
      S = b.siasat = { t: T + 0.3 + (b.id % 5) * 0.05, e: b.e, p: 0, sisa: 99, q: null }; const lurus = this.temu(b, 0, Q, jauh, 0, 1.1, 0.4); if (lurus) {
        const l0 = this.lat0(b.e, b), kiri = this.kiri(b.e, b) - l0, kanan = b.e.w / 2 - b.lb / 2 + 0.2 - l0, kini = this.temu(b, b.hindar, Q, jauh, 0, 1.1, 0.2); S.q = lurus.q; S.sisa = kini ? kini.D : 99; S.p = null; let nilai = 1e9, lawan = null; const C = [b.hindar]; for (let h = 0.6; h < 9; h += 0.6) { if (-h >= kiri) C.push(-h); if (h <= kanan) C.push(h); }
        for (const h of C) { const seberang = !b.e.o && l0 + h > -b.lb / 2 + 0.05, n = Math.abs(h) + 0.4 * Math.abs(h - b.hindar) + (seberang ? 3 : 0); if (n >= nilai) continue; if (seberang && b.hindar + l0 < b.lb / 2 && !this.giliran(lurus.q, b)) { lawan ??= this.lawanDatang(b.e, b.d, b.e.L - b.s, b); if (lawan) continue; } if (this.temu(b, h, Q, jauh, 0, 1.1, 0.25)) continue; nilai = n; S.p = h; }
      }
    }
    const dekat = this.temu(b, b.hindar, Q, Math.min(jauh, 2.2 + b.v * b.v / 7), 0.35, 0.7, 0.06); if (!dekat && !S.q) return Math.abs(b.hindar) > 0.05 ? { p: 0, sisa: 99, q: null, e: b.e } : null; return { p: S.p, sisa: S.sisa, q: S.q || dekat.q, e: b.e, Q, rem: dekat ? Math.max(0, dekat.D - 0.7) : null, simpang: !!dekat && dekat.e !== b.e };
  }
  /** Is it the turn of the side that this vehicle comes from to use the free lane? */
  giliran(q, b) { return q.beri && q.beri === this.arahKe(q, b); }
  arahKe(q, b) { return q.sumbu && b.ux !== undefined && q.sumbu[0] * b.ux + q.sumbu[1] * b.uz < 0 ? -1 : 1; }
  /** Does somebody come the other way on this street? ujung: metres to its far end. */
  lawanDatang(f, g, ujung, b) { for (const c of f.lin[1 - g]) { const q = ujung - c.s; if (q > -3 && q < 30 + b.v * 4 && (c.v > 0.3 || q < 14)) return true; } return false; }
  /** Bystanders wave one side through at a time where only one lane is free. */
  aturGiliran() { const T = this.detak, S = new Set(); for (const e of this.berintang()) for (const r of e.rintang) S.add(r.q); for (const q of S) { if (q.beri && T > q.sampai) { q.beri = 0; q.jeda = T + 7; } if (!q.beri && q.minta && T > (q.jeda || 0)) { q.beri = q.minta; q.sampai = T + 11; } q.minta = 0; } }
  berintang() { const o = []; for (const q of this.rongsok || []) for (const e of q.ruasnya || []) if (e.rintang) o.push(e); return o; }
  /** Takes another street at the next junction, if there is one. */
  lainJalan(b) { if (b.izin || b.susul) return; this.simpul.hapus(b); const { x, z } = b, ry = Math.atan2(-b.uz, b.ux); const [e, d] = b.lalu[0]; for (let i = 0; i < 6; i++) { b.lalu = []; this.depan(b); if (b.next && (b.next[0] !== e || b.next[1] !== d)) break; } if (!b.next) { b.lalu = [[e, d, Math.min(b.lane, e.lajur - 1)]]; this.depan(b); } this.sudut(b); b.siasat = null; this.poseJalur(b); const dx = x - b.x, dz = z - b.z, a = Math.atan2(Math.sin(ry - b.ry), Math.cos(ry - b.ry)); if (Math.abs(dx) + Math.abs(dz) + Math.abs(a) > 0.02) b.susul = { x: dx, z: dz, a, t: 0, T: 2 }; this.pose(b); /* the new bend begins where the vehicle stands */ }
  /** Turns a vehicle round where the street is blocked for long. */
  putarBalik(b) { const { e, d } = b, s = e.L - b.s; if (e.o || !this.boleh(e, b.j, 1 - d) || e.lin[1 - d].some(c => Math.abs(c.s - s) < (c.len + b.len) / 2 + 2)) return false; const x = b.x, z = b.z, ry = b.ry; this.lepaskan(b); b.d = 1 - d; b.s = s; b.hindar = 0; b.lalu = []; b.prev = null; b.rp = 0; b.tunggu = 0; this.kembalikan(b, x, z, ry, 3.2); return true; }
  /** Takes a vehicle off the street, and puts it back at its place: from where it stands, it finds its lane again within T seconds. */
  lepaskan(b) { this.simpul.hapus(b); const l = b.e.lin[b.d], i = l.indexOf(b); if (i >= 0) l.splice(i, 1); this.A = this.A.filter(c => c !== b); }
  kembalikan(b, x, z, ry, T = 2.4) { this.depan(b); this.sudut(b); b.susul = null; this.pose(b); b.susul = { x: x - b.x, z: z - b.z, a: Math.atan2(Math.sin(ry - b.ry), Math.cos(ry - b.ry)), t: 0, T }; b.v = 0; const l = b.e.lin[b.d]; l.push(b); l.sort((p, q) => p.s - q.s); this.A.push(b); this.pose(b); }
  /** What an ambulance asks of a vehicle: { tepi: go to the kerb, maju: clear the way, also past a red light, v: at most this fast, henti: stop before the junction }. */
  hormati(b) {
    let o = null; for (const a of this.darurat) { const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz); if (d > 70) continue; const f = dx * b.ux + dz * b.uz, g = Math.abs(dx * b.uz - dz * b.ux), c = a.ux * b.ux + a.uz * b.uz, m = a.simpul?.get(b.d ? b.e.a : b.e.b); if (c > 0.5 && f < 2 && f > -60 && g < 14) o = { ...o, tepi: true, v: f > -45 && a.lewat.has(b.e) ? 6 : 3.2, maju: f > -45 && a.lewat.has(b.e) }; else if (c < -0.5 && f > -4 && f < 50 && g < 12) o = { ...o, tepi: true, v: Math.min(o?.v ?? 9, 4.5) }; if (m !== undefined && m < 50 && !a.lewat.has(b.e)) o = { ...o, henti: true }; } return o;
  }
  /** Pose with rounded corners, and the way back into the lane after a stop beside it. */
  pose(b) { this.poseJalur(b); const q = b.susul; if (!q) return; const u = q.t / q.T; if (u >= 1) { b.susul = null; return; } this.susulkan(b, q, u); }
  susulkan(b, q, u) { const k = 1 - u * u * (3 - 2 * u); b.x += q.x * k; b.z += q.z * k; b.ry += q.a * k; b.ux = Math.cos(b.ry); b.uz = -Math.sin(b.ry); }
  poseJalur(b) {
    const { e, d, s } = b; let P, Q, t; if (b.next && s > e.L - b.r) { P = this.titik(e, d, e.L - b.r, this.lat(e, b), O); Q = this.titik(b.next[0], b.next[1], b.r, this.lat(b.next[0], b, b.next[2]), O2); t = (s - e.L + b.r) / (2 * b.r || 1); } else if (b.prev && s < b.rp) { P = this.titik(b.prev[0], b.prev[1], b.prev[0].L - b.rp, this.lat(b.prev[0], b, b.prev[2]), O); Q = this.titik(e, d, b.rp, this.lat(e, b), O2); t = 0.5 + s / (2 * b.rp || 1); } else { const o = this.titik(e, d, s, this.lat(e, b), O); b.x = o.x; b.y = o.y; b.z = o.z; b.ux = o.ux; b.uz = o.uz; b.ry = Math.atan2(-o.uz, o.ux); return; }
    const l = Math.hypot(Q.x - P.x, Q.z - P.z) * 0.5, cx = (P.x + P.ux * l + Q.x - Q.ux * l) / 2, cz = (P.z + P.uz * l + Q.z - Q.uz * l) / 2, u = 1 - t; b.x = u * u * P.x + 2 * u * t * cx + t * t * Q.x; b.z = u * u * P.z + 2 * u * t * cz + t * t * Q.z; b.y = P.y * u + Q.y * t; const dx = u * (cx - P.x) + t * (Q.x - cx), dz = u * (cz - P.z) + t * (Q.z - cz), m = Math.hypot(dx, dz); if (m > 0.01) { b.ux = dx / m; b.uz = dz / m; b.ry = Math.atan2(-dz, dx); }
  }
  /** One step. `pusat`: circles [x, z, radius] that have traffic; `halang`: buses as { x, z, ux, uz, len, v }. */
  langkah(dt, t, pusat, want, tampak, halang = []) {
    this.t = t; this.detak += dt; if (this.rongsok?.length) this.aturGiliran(); this.aturJam(t / 3600); for (let i = 0; i < 24 && this.A.length < want; i++) { const p = pusat[i % pusat.length]; this.lahir(p[0], p[1], p[2], this.A.length > want * 0.5 ? tampak : null); }
    const segar = !this.grid || (this.umurGrid += dt) > 0.045; if (segar) { this.grid = new Map(); this.umurGrid = 0; } /* who is where: twenty times a second is enough */ const grid = this.grid, key = (x, z) => Math.floor(x / 12) * 65536 + Math.floor(z / 12), put = q => { if (!segar) return; const k = key(q.x, q.z), l = grid.get(k); if (l) l.push(q); else grid.set(k, [q]); }; for (const b of this.A) put(b); this.bus = []; this.orang = []; for (const h of halang) { let k = h; if (h.izin !== null) { k = this.badan.get(h.id) || this.badan.set(h.id, kotak(h)).get(h.id); k.x = h.x; k.z = h.z; k.ux = h.ux ?? 1; k.uz = h.uz || 0; k.v = h.v || 0; } put(k); (h.orang ? this.orang : this.bus).push(k); } for (const a of this.darurat) if (a.ux !== undefined && a.keadaan !== 'siap') put(a);
    for (const e of this.kena || []) for (const l of e.lin) if (l.length > 1) l.sort((a, b) => a.s - b.s);
    const kena = new Set(), dead = new Set(); this.macet = 0;
    for (const b of this.A) {
      const { e, d } = b, line = e.lin[d], wb = b.lb; let v0 = b.sendiri || LAJU[e.k] * b.f, lampu = 1e9, muka = null, gap = 200, vl = 99, merah = false, base = -b.s, f = e, g = d, ln = b.lane, from = line.indexOf(b) + 1; if (b.lalai > 0 && this.rongsok?.some(q => Math.abs(q.x - b.x) < 40 && Math.abs(q.z - b.z) < 40)) b.lalai = 0; const lengah = b.lalai > 0, S = this.rongsok?.length && !lengah ? this.selip(b) : null, H = this.darurat.length && !lengah && b.ux !== undefined ? this.hormati(b) : null; if (lengah) { b.lalai -= dt; v0 *= 1.2; }
      // Along the streets it is going to take: vehicles in its lane, red lights and closed crossings
      for (let n = 0; n < 7 && !lengah; n++) {
        const mine = this.lat(f, b, ln), l = f.lin[g]; for (let k = from; k < l.length; k++) { const c = l[k]; if (c === b || Math.abs(this.lat(f, c) - mine) > (wb + c.lb) / 2 + 0.15) continue; const q = base + c.s - (c.len + b.len) / 2; if (q < gap) { gap = q; vl = c.v; merah = !!c.merah; muka = c; } break; }
        const st = f.stop[g]; if (st && base + st.s > -0.5) { const q = base + st.s - b.len / 2; if (q > -1.5) { const w = this.lampu(st, t).w; if (!H?.maju && (w === 'merah' || (w === 'kuning' && q > b.v * 1.6))) { lampu = Math.min(lampu, Math.max(0, q)); if (q < gap) { gap = Math.max(0, q); vl = 0; merah = true; } } } }
        if (f.lintas) for (const x of f.lintas) if (x.tutup) { const q = x.e.get(f), w = base + (g ? f.L - q[1] : q[0]) - 5 - b.len / 2; if (w > -3 && w < gap) { lampu = gap = Math.max(0, w); vl = 0; merah = true; } }
        base += f.L; if (base > 45 || base > gap + 8 || !b.lalu[n]) break; [f, g, ln] = b.lalu[n]; from = 0;
      }
      if (S) { // a wreck, people on the street or a parked ambulance: past it slowly, or wait for the turn
        const sisi = S.q ? this.arahKe(S.q, b) : 1, geser = S.p === null ? 0 : Math.abs(S.p - b.hindar); if (S.rem !== null && S.rem !== undefined && S.rem < gap) { gap = S.rem; vl = 0; merah = true; }
        if (S.p === null) { const D = S.sisa - 1.2; if (S.sisa < 90 && D < gap) { gap = Math.max(0, D); vl = 0; merah = true; } if (b.tunggu > 5 && S.q) S.q.minta = sisi; if (b.tunggu > 9 && b.next && b.s < e.L - b.r && b.tunggu % 6 < dt) this.lainJalan(b); if (b.tunggu > 26 && b.tunggu % 5 < dt && this.putarBalik(b)) continue; } else if (S.q) v0 = Math.min(v0, 4.2, geser > 0.25 ? 1.1 + 0.8 * Math.max(0, S.sisa) / geser : 9);
      }
      if (this.rongsok?.length && !lengah) for (const [r, s] of this.didepan(b)) if (r.q.beri && r.q.beri !== this.arahKe(r.q, b) && s > 2 && s < 26 && s < gap) { gap = s; vl = 0; merah = true; } // the other side has its turn
      if (H) { if (H.v) v0 = Math.min(v0, H.v); if (H.henti) { const q = e.L - b.s - b.len / 2 - 4; if (q > -1 && q < 30 && q < gap) { gap = Math.max(0, q); vl = 0; merah = true; } } }
      b.ingin = v0; const left = e.L - b.s; if (b.belok < 0.75 && left < 22) v0 = Math.min(v0, 3.2 + left * 0.35); if (!b.next && left < 20) dead.add(b);
      // A junction needs a permit; then whatever stands or drives on the way ahead, by its outline
      let hal; if (!lengah && b.ux !== undefined) { const lihat = (b.cek -= dt) <= 0.001; if (lihat) b.sela = this.simpul.minta(b, lampu, muka, gap); if (b.sela < gap) { gap = b.sela; vl = 0; muka = null; } if (lihat) { b.cek = (b.v < 0.1 ? 0.17 : 0.085) + (b.id % 7) * 0.005; /* not all in the same frame */ b.baru = true; hal = this.halangan(b, grid); b.hal = hal && hal.c; b.halD = hal ? hal.D : 99; b.halV = hal ? hal.v : 0; } /* ten looks a second are enough; muat() watches every step */ if (b.hal && b.halD < gap) { gap = b.halD; vl = b.halV; muka = b.hal; } } else { b.Q.length = 0; b.hal = null; b.halD = 99; b.sela = 1e9; b.baru = true; } b.muka = muka; if (b.celah && (b.celah.t -= dt) < 0) b.celah = null; if (b.hal && !S?.q && b.tunggu > 2 && !b.celah && b.tunggu % 1.5 < dt && (b.hal.v || 0) < 0.3 && (b.hal.hal === b || !b.hal.e || b.tunggu > 8 && !b.hal.merah && b.hal.e !== e)) { const h = this.celah(b); if (h !== null) b.celah = { h, t: 7 }; }
      let dg; { const geser = (S && S.p !== null && !(b.celah && !S.q) ? S.p : b.celah ? b.celah.h : H?.tepi ? this.kiri(e, b) + (b.lb < 1 ? 1 : 0.2) - this.lat0(e, b) : b.tepi && b.j !== 'sepeda' ? 0 : lengah ? b.hindar : b.baru ? (b.geser = this.elak(b, v0)) : b.geser) - b.hindar, laju = Math.min(1.4, (H?.tepi ? 0.5 : 0.15) + b.v * (S ? 0.7 : 0.4));  dg = Math.max(-laju * dt, Math.min(laju * dt, geser)); } if (dg && (S?.Q || H)) for (const q of [...S?.Q || [], ...this.darurat]) { if (Math.abs(q.x - b.x) + Math.abs(q.z - b.z) > 12) continue; const n = sentuh({ x: b.x - b.uz * dg, z: b.z + b.ux * dg, ux: b.ux, uz: b.uz, len: b.len + 0.1, lb: b.lb + 0.1 }, q); if (n && (n.nz * b.ux - n.nx * b.uz) * dg > 0) { dg = 0; break; } } /* not sideways into it */ b.hindar += dg; if (Math.abs(b.hindar) < 0.01) b.hindar = 0; if (b.baru) { b.baru = false; b.dekat = 99; for (const c of b.Q) b.dekat = Math.min(b.dekat, Math.hypot(c.x - b.x, c.z - b.z) - (c.len + b.len) / 2 - 1.2 - ((c.v || 0) + b.v + 1) * 0.13); }
      const s0 = b.len > 3 ? 1.8 : 1, want2 = s0 + Math.max(0, b.v * 1.1 + b.v * (b.v - Math.min(vl, 30)) / 4.4), acc = 1.9 * (1 - (b.v / v0) ** 4 - (gap < 150 ? (want2 / Math.max(0.3, gap)) ** 2 : 0)); b.v = Math.max(0, b.v + Math.max(-7, acc) * dt); if (gap < 0.25) b.v = 0; b.merah = merah; let ds = Math.min(b.v * dt, Math.max(0, gap - 0.1)), mundur = 0; if ((b.dekat < 0 || this.rongsok.length && !lengah) && (ds || dg || b.susul) && !this.muat(b, ds, b.hindar, dt)) { if (dg && this.muat(b, ds, b.hindar - dg, dt)) b.hindar -= dg; else if (dg && !b.susul && this.muat(b, 0, b.hindar, dt)) ds = 0; else { ds = 0; b.hindar -= dg; mundur = dt; } dg = 0; if (!ds) b.v = 0; }
      b.tunggu = b.v < 0.4 ? b.tunggu + dt : 0; b.lama = b.v < 1 ? b.lama + dt : Math.max(0, b.lama - 3 * dt); if (b.v < 1) this.macet++; b.s += ds; b.od += ds; b.halD = Math.max(0, b.halD - ds); if (b.sela < 1e8) b.sela = Math.max(0, b.sela - ds); if (b.lama > 14 && !merah && b.next && !b.izin && b.s < e.L - b.r && b.v < 0.4 && b.lama % 6 < dt) this.lainJalan(b);
      if (b.s >= e.L) { line.splice(line.indexOf(b), 1); if (!b.next) { dead.add(b); continue; } b.s -= e.L; b.prev = [e, d, b.lane]; b.rp = b.r; [b.e, b.d, b.lane] = b.next; b.lalu.shift(); this.depan(b); this.sudut(b); b.e.lin[b.d].unshift(b); }
      if (b.e.putus || (b.e.tutup || b.e.tutupJam || b.e.lawan && b.d) && !this.boleh(b.e, b.j, b.d) && !tampak?.(b.x, b.z)) dead.add(b); kena.add(b.e); if (b.susul) b.susul.t += dt - mundur; const ry0 = b.ry; this.pose(b); if (dg) b.ry -= Math.atan2(dg / dt, Math.max(2.5, b.v)); if (b.lb < 1) { const r = Math.atan2(Math.sin(b.ry - ry0), Math.cos(b.ry - ry0)) / dt, m = Math.max(-0.5, Math.min(0.5, -Math.atan(b.v * r / 9.8))); b.miring += (m - b.miring) * (1 - Math.exp(-dt * 6)); } b.umur -= dt; let far = 9; for (const p of pusat) far = Math.min(far, Math.hypot(b.x - p[0], b.z - p[1]) / p[2]); if (far > 1.25 || b.tunggu > (b.merah || tampak?.(b.x, b.z) ? 170 : 60) || b.umur < 0 && !tampak?.(b.x, b.z) || this.A.length - dead.size > want + 30 && far > 0.6) dead.add(b);
    }
    if (dead.size) { for (const b of dead) { this.simpul.hapus(b); const l = b.e.lin[b.d], i = l.indexOf(b); if (i >= 0) l.splice(i, 1); } this.A = this.A.filter(b => !dead.has(b)); } this.kena = kena;
  }
  /** Obstacles ahead of a vehicle on its way, as [record, metres until it begins]. */
  didepan(b) { const o = []; let base = -b.s; for (const [f, g] of [[b.e, b.d], ...b.lalu]) { if (base > 30) break; if (f.rintang) for (const r of f.rintang) o.push([r, base + (g ? f.L - r.s : r.s) - r.a - b.len / 2]); base += f.L; } return o; }
  /** Vehicles waiting at each approach of a junction. */
  antrean(S) { return S.masuk.map(m => m.e.lin[m.d].filter(b => b.v < 1.2 && b.s < m.s + 2 && b.s > m.s - 90).length); }
  kosongkan() { for (const b of this.A) b.e.lin[b.d].length = 0; this.A = []; }
}
