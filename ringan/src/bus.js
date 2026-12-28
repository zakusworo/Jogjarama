/**
 * Buses between the other traffic. A bus follows its timetable, but red lights, closed crossings, vehicles and people hold it back,
 * and it makes up for the delay slowly. No drawing here, so Node can test it.
 */
import { posisi } from './angkutan.js';
import { kena, kotak } from './kotak.js';

const KOSONG = [null, 0, 0], o = {}, A = kotak({ x: 0, z: 0, len: 8.7, lb: 2.4 }), B = kotak({ x: 0, z: 0 }), LANGKAH = 1.3, N = 20, SABAR = 90;

/** Where the lines of buses meet signals and level crossings, and trains the crossings: fills `tanda` and `silang` of every line. */
export function tandai(layanan, lalin) {
  const G = new Map(), taruh = (x, z, q) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = (Math.floor(x / 60) + i) * 65536 + Math.floor(z / 60) + j; (G.get(k) || G.set(k, []).get(k)).push(q); } }; for (const S of lalin.simpang) for (const a of S.masuk) taruh(a.x, a.z, { a, x: a.x, z: a.z }); for (const g of lalin.lintas) taruh(g.x, g.z, { g, x: g.x, z: g.z }); const q = [0, 0], h = {};
  for (const l of layanan) {
    l.tanda = []; l.silang = []; const P = l.jalur, best = new Map(); for (let s = 0; s < P.L; s += 12) { P.titik(s, q); const c = G.get(Math.floor(q[0] / 60) * 65536 + Math.floor(q[1] / 60)); if (!c) continue; for (const t of c) { const d = Math.hypot(q[0] - t.x, q[1] - t.z); if (l.bus ? d > 14 : !t.g || d > 45) continue; if (t.a) { P.at(s, h, 0, 5); if (h.ux * Math.cos(t.a.arah) + h.uz * Math.sin(t.a.arah) < 0.8) continue; } const b = best.get(t), e = b?.at(-1); if (e && s - e.akhir < 60) { e.akhir = s; if (d < e.d) { e.d = d; e.s = s; } } else (b || best.set(t, []).get(t)).push({ d, s, akhir: s }); } }
    for (const [t, list] of best) for (const e of list) if (!l.bus) l.silang.push([t.g, e.s]); else if (t.g) l.tanda.push({ s: e.s - 14, g: t.g }); else { P.titik(e.s, q); P.at(e.s, h, 0, 5); l.tanda.push({ s: e.s + (t.x - q[0]) * h.ux + (t.z - q[1]) * h.uz, a: t.a }); } l.tanda.sort((a, b) => a.s - b.s);
  }
}

export class Bus {
  constructor(lalin) { this.L = lalin; this.tunda = new Map(); this.sisi = new Map(); this.sabar = new Map(); this.jejak = new Map(); }
  /** Metres that a bus moves to the right for wrecks and people who lie on the street. */
  geser(id, lay, s, dt) {
    const M = this.sisi; let v = M.get(id) || 0, mau = 0; if (this.L.rongsok.length) { lay.jalur.at(s, o, -2.2, 3); const jauh = this.L.rongsok.filter(q => Math.abs(q.x - o.x) < 40 && Math.abs(q.z - o.z) < 40); for (const q of jauh) { const dx = q.x - o.x, dz = q.z - o.z, f = dx * o.ux + dz * o.uz, g = dz * o.ux - dx * o.uz, c = Math.abs(q.ux * o.ux + q.uz * o.uz), l = (c * q.lb + (1 - c) * q.len) / 2 + 1.2 + 0.4; if (f > -8 && f < 26 && Math.abs(g) < l) mau = Math.max(mau, g + l); } } if (!mau && !v) return 0; v += Math.max(-1.3 * dt, Math.min(1.3 * dt, Math.min(4.6, mau) - v)); if (!mau && Math.abs(v) < 0.02) { M.delete(id); return 0; } M.set(id, v); return v;
  }
  /** Poses for the next metres of its line, which vehicles at junctions keep free, in the form of a permit of Simpang. */
  jalan(r, lay, s, sisi) {
    let q = this.jejak.get(r.id); if (!q) { const b = kotak({ x: 0, z: 0, len: 8.7, lb: 2.4 }); b.od = 0; q = { b, P: new Float32Array(N * 4), n: N, od: 0, akhir: 0, masuk: -1, keluar: KOSONG, dari: 0, y: 0, x0: 0, x1: 0, z0: 0, z1: 0, s: 1e9 }; this.jejak.set(r.id, q); }
    const { b, P } = q; b.x = r.x; b.z = r.z; b.ux = r.ux; b.uz = r.uz; b.v = r.v; b.od = s; if (s < q.s || s > q.s + 3) { q.s = q.od = s; q.akhir = s + N * LANGKAH; q.x0 = q.z0 = 1e9; q.x1 = q.z1 = -1e9; for (let k = 0; k < N; k++) { lay.jalur.at(Math.min(lay.jalur.L, s + k * LANGKAH), o, sisi - 2.2, 3); P[k * 4] = o.x; P[k * 4 + 1] = o.z; P[k * 4 + 2] = o.ux; P[k * 4 + 3] = o.uz; q.x0 = Math.min(q.x0, o.x - 5); q.x1 = Math.max(q.x1, o.x + 5); q.z0 = Math.min(q.z0, o.z - 5); q.z1 = Math.max(q.z1, o.z + 5); } } q.t = this.L.detak; return q;
  }
  /** Metres that are free ahead of a bus, by outline; whoever drives across counts where it will be in a moment. */
  bebas(r, q, orang) {
    q.c = null; const v = r.v, jauh = 3 + v * 1.2 + v * v / 5, D = []; for (const L of [this.L.A, orang]) for (const c of L) { if (Math.abs(c.x - r.x) > 26 || Math.abs(c.z - r.z) > 26 || c.minta) continue; const f = (c.x - r.x) * r.ux + (c.z - r.z) * r.uz; if (f < -4.5 || f < 3 && kena(r, c)) continue; /* beside it: watched while the bus turns, unless it touches already */ D.push(c); } for (const w of this.jejak.values()) if (w !== q && this.L.detak - w.t < 1 && Math.abs(w.b.x - r.x) < 26 && Math.abs(w.b.z - r.z) < 26 && (w.b.x - r.x) * r.ux + (w.b.z - r.z) * r.uz > 0) D.push(w.b);
    if (!D.length) return 99; for (let k = Math.max(0, Math.floor((q.b.od - q.od) / LANGKAH)), m = -1; k < N; k++) { const d = q.od + k * LANGKAH - q.b.od; if (d > jauh) break; if (d < 0) continue; A.x = q.P[k * 4]; A.z = q.P[k * 4 + 1]; A.ux = q.P[k * 4 + 2]; A.uz = q.P[k * 4 + 3]; for (const c of D) { const samping = (c.x - r.x) * r.ux + (c.z - r.z) * r.uz < 3.5; if (samping ? d < 3 && kena(A, c, 0, 0.06) : kena(A, c, 0.4, 0.1)) { q.c = c; return Math.max(0, d - 0.4); } if ((c.v || 0) > 1 && Math.abs(c.ux * A.ux + c.uz * A.uz) < 0.8) { B.x = c.x + c.ux * c.v * 0.7; B.z = c.z + c.uz * c.v * 0.7; B.ux = c.ux; B.uz = c.uz; B.len = c.len; B.lb = c.lb; if (kena(A, B, 0.4, 0.1)) return Math.max(0, d - 0.4); } } }
    return 99;
  }
  /** One step of a bus r of the timetable. `ramai`: signals count; `dekat`: vehicles and people are around it; `orang`: people as diJalan() gives them. */
  langkah(r, detik, dt, { ramai, dekat = true, cepat, orang = [] }) {
    const { lay } = r, d = this.tunda.get(r.id) || 0, t = Math.max(0, r.t - d), s = posisi(lay, t), sisi = this.geser(r.id, lay, s, dt), laju = posisi(lay, t + 1) - s; r.tunda = d; lay.jalur.at(s, o, -2.2 + sisi, 3); r.t = t; r.s = s; r.x = o.x; r.y = 0; r.z = o.z; r.ry = o.ry; r.ux = o.ux; r.uz = o.uz; r.len = 8.7; r.lb = 2.4; const kini = this.sabar.get(r.id) || this.sabar.set(r.id, { k: 1, t: 0 }).get(r.id); r.v = laju * kini.k; if (!ramai || cepat > 10 || !(dt > 0)) { kini.k = 1; r.v = laju; return r; }
    let gap = 99; for (const q of lay.tanda) { const g = q.s - s - 4.2; if (g < -3) continue; if (g > 30) break; if (q.a ? this.L.lampu(q.a, detik).w === 'merah' : q.g.tutup) gap = Math.min(gap, Math.max(0, g)); }
    const j = dekat ? this.jalan(r, lay, s, sisi) : null, b = j && kini.t < SABAR ? this.bebas(r, j, orang) : 99; kini.t = b < 1 ? kini.t + (j.c?.merah || j.c?.v > 0.5 ? 0 : dt) : Math.max(0, kini.t - dt * (kini.t > SABAR ? 5 : 1)); if (kini.t > SABAR && kini.t < SABAR + 1) kini.t = SABAR + 15; gap = Math.min(gap, b);
    /* brakes and pulls away smoothly: k is the share of the speed in the timetable */ const mau = laju < 0.05 ? 1 : Math.min(1, Math.max(0, gap - 0.8) / (laju * 1.7)); kini.k += Math.max(-2.2 * dt, Math.min(0.25 * dt, mau - kini.k)); if (gap < 0.9) kini.k = 0; this.tunda.set(r.id, kini.k > 0.98 ? Math.max(0, d - dt * 0.22) : Math.min(600, d + dt * (1 - kini.k))); return r;
  }
  /** Tells the junctions which buses are near. */
  umumkan() { const L = this.L; L.simpul.B = []; for (const [id, q] of this.jejak) if (L.detak - q.t > 1.5) this.jejak.delete(id); else L.simpul.B.push(q); }
}
