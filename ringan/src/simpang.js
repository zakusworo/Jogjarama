/**
 * Who may drive over a junction. A vehicle stops at the mouth of the street until its whole way over the junction, up to a place
 * behind it where it fits, crosses nobody else's way. So nobody drives through anybody, and nobody stops in the middle.
 * No drawing here, so Node can test it.
 */
import { kena, kotak } from './kotak.js';

const LANGKAH = 1.3, A = kotak({ x: 0, z: 0 }), B = kotak({ x: 0, z: 0 }), isi = (o, P, i) => { o.x = P[i * 4]; o.z = P[i * 4 + 1]; o.ux = P[i * 4 + 2]; o.uz = P[i * 4 + 3]; return o; };

export class Simpang {
  constructor(L) { /* I: permits of vehicles, B: buses, which always have one, T: those who wait */ this.L = L; this.I = new Set(); this.B = []; this.T = new Map(); this.M = new Map(); this.cabang = L.keluar.map(() => []); for (const e of L.E) if (e.L >= 0.5) { this.cabang[e.a].push(e); if (e.b !== e.a) this.cabang[e.b].push(e); } }
  /** Must somebody who goes from street f to the next one look out for others? */
  perlu(f, g, nx) { return this.cabang[g ? f.a : f.b].length > 2 || nx[0] === f || f.lajur > nx[0].lajur; }
  /** Metres before the end of street f that must stay free when others pass: the width of what crosses, or the beginning of the bend. */
  mulut(f, g, nx) {
    const k = (f.id * 2 + g) * 65536 + nx[0].id * 2 + nx[1]; let m = this.M.get(k); if (m !== undefined) return m; const { L } = this, p = L.titik(f, g, f.L, 0, {}), q = L.titik(nx[0], nx[1], 0, 0, {}), lurus = p.ux * q.ux + p.uz * q.uz; m = 0.3; for (const h of this.cabang[g ? f.a : f.b]) if (h !== f && !(h === nx[0] && lurus > 0.9)) m = Math.max(m, h.w / 2 + 0.4); if (lurus < 0.97) m = Math.max(m, Math.min(7, f.L / 2, nx[0].L / 2)); this.M.set(k, m); return m;
  }
  hapus(b) { if (b.izin) for (const i of b.izin) this.I.delete(i); b.izin = null; this.T.delete(b); }
  kosongkan() { this.I.clear(); this.T.clear(); }
  /**
   * Metres that a vehicle may go before it has to stop for a junction ahead; 1e9 when it may pass. lampu: metres to a red light.
   * muka, gap: the vehicle ahead in its lane and the metres to it. A permit { b, P: poses on the way, od: metre of each, akhir: metre at which it ends, odN: metre of its last joint, masuk, keluar }.
   */
  minta(b, lampu, muka, gap) {
    const { L } = this; if (b.izin && b.tunggu > 1.2) for (let k = b.izin.length - 1; k >= 0 && b.od < b.izin[k].mulai - 0.3 && L.detak - b.izin[k].sejak > 2.5; k--) this.I.delete(b.izin.pop()); /* cannot use it now: others may */ if (b.izin) { while (b.izin.length && b.od > b.izin[0].akhir - 0.4) this.I.delete(b.izin.shift()); if (!b.izin.length) b.izin = null; }
    const sudah = b.izin ? b.izin.at(-1).odN : -1, jauh = 5 + b.v * 0.9 + b.v * b.v / 5; let f = b.e, g = b.d, D = f.L - b.s, i = 0; for (; i < b.lalu.length; i++) { if (D > jauh + 20) return 1e9; if (b.od + D > sudah + 0.3 && this.perlu(f, g, b.lalu[i])) break; D += b.lalu[i][0].L; f = b.lalu[i][0]; g = b.lalu[i][1]; }
    if (i === b.lalu.length) return 1e9; const henti = D - this.mulut(f, g, b.lalu[i]) - b.len / 2 - 0.2; if (henti > jauh || lampu < henti + 1.5) { this.T.delete(b); return 1e9; }
    const h = b.hal; if (muka && gap < henti && !muka.izin && muka.v < 3 || h && b.halD < henti && (h.v || 0) < 1 && !h.izin) { this.T.delete(b); return 1e9; } /* the one ahead goes first */
    const tahan = henti > 0.3 ? henti + (b.len > 3 ? 1.9 : 1.1) : Math.max(0, henti), R = this.T.get(b); if (R && L.detak < R.t) return Math.min(tahan, Math.max(0, R.henti - b.od));
    // How far: over every joint that follows so closely that there is no room to wait between
    let j = i, DN = D, akhir = 0; for (; ;) { const x = b.lalu[j], dari = j ? b.lalu[j - 1] : [b.e, b.d], lg = b.lalu[j + 1]; akhir = DN + this.mulut(x[0], 1 - x[1], [dari[0], 1 - dari[1]]) + b.len / 2 + 0.3; if (!lg) { akhir = Math.min(akhir, DN + x[0].L); break; } if (!this.perlu(x[0], x[1], lg) || DN + x[0].L - this.mulut(x[0], x[1], lg) - b.len / 2 - 0.2 >= akhir + 0.3) break; DN += x[0].L; j++; }
    const n = Math.min(90, Math.ceil(akhir / LANGKAH) + 1), P = new Float32Array(n * 4), v = L.bayangan(b); let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let k = 0; k < n; k++) { if (k) L.majukan(v, LANGKAH); L.poseJalur(v); P[k * 4] = v.x; P[k * 4 + 1] = v.z; P[k * 4 + 2] = v.ux; P[k * 4 + 3] = v.uz; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); }
    const m = b.len / 2 + 1, q = { b, P, n, od: b.od, akhir: b.od + akhir, odN: b.od + DN, mulai: b.od + henti, masuk: f.id * 2 + g, keluar: b.lalu[j], dari: Math.max(0, Math.floor(henti / LANGKAH)), x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m, y: b.y, t: 0, sebab: null }; q.sebab = this.larang(q, henti, DN, akhir);
    if (q.sebab) { q.t = L.detak + 0.2 + (b.id % 5) * 0.03; q.kapan = L.detak; q.henti = b.od + this.garis(q, henti); this.T.set(b, q); return Math.min(tahan, Math.max(0, q.henti - b.od)); } this.T.delete(b); q.sejak = L.detak; (b.izin ||= []).push(q); this.I.add(q); return 1e9;
  }
  /** Do two ways cross where both still have to go? waktu: not when the other is gone by then, or arrives only after this one is. */
  silang(q, r, waktu) {
    if (q.x0 > r.x1 || q.x1 < r.x0 || q.z0 > r.z1 || q.z1 < r.z0 || Math.abs(q.y - r.y) > 3) return false; const b = q.b, c = r.b; A.len = b.len + 0.5; A.lb = b.lb + 0.16; B.len = c.len; B.lb = c.lb; const awal = Math.max(0, Math.floor((c.od - r.od) / LANGKAH), waktu ? 0 : r.dari);
    for (let k = awal; k < r.n; k++) { isi(B, r.P, k); if (B.x < q.x0 - 4 || B.x > q.x1 + 4 || B.z < q.z0 - 4 || B.z > q.z1 + 4) continue; const tc = waktu && c.v > 1.5 ? ((k * LANGKAH + r.od - c.od) + c.len / 2) / Math.max(3, c.v) + 0.8 : 1e9, ta = waktu ? ((k * LANGKAH + r.od - c.od) - c.len / 2) / Math.max(6, c.v) - 1 : -1; for (let i = q.dari; i < q.n; i++) if (kena(isi(A, q.P, i), B) && (i * LANGKAH - b.len / 2) / Math.max(5, b.v) <= tc && Math.min(Math.sqrt(i * LANGKAH + b.len / 2), (i * LANGKAH + b.len / 2) / Math.max(0.1, b.v)) * 1.1 >= ta) return true; } return false;
  }
  /** Where to wait: at the mouth, or before it when somebody with a permit still has to pass through that place. */
  garis(q, henti) {
    const { b, P } = q; let k = q.dari, h = 1e9; A.len = b.len + 0.3; A.lb = b.lb + 0.16; for (const S of [this.I, this.B]) for (const r of S) { const c = r.b; if (c === b || q.x0 > r.x1 || q.x1 < r.x0 || q.z0 > r.z1 || q.z1 < r.z0 || Math.abs(q.y - r.y) > 3 || this.muka(q, c)) continue; B.len = c.len; B.lb = c.lb; for (let i = Math.max(0, Math.floor((c.od - r.od) / LANGKAH)); i < r.n && k > 0; i++) { isi(B, r.P, i); while (k > 0 && kena(isi(A, P, k), B)) h = --k * LANGKAH; } }
    return Math.min(henti, Math.max(h, b.izin ? b.izin.at(-1).akhir - b.od : 0));
  }
  /** Does c drive ahead on the same way? Then the other one follows it. */
  muka(q, c) { const { P, n, b } = q; for (let i = 1; i < n; i++) { const dx = c.x - P[i * 4], dz = c.z - P[i * 4 + 1]; if (Math.abs(dx) + Math.abs(dz) > 3) continue; const ux = P[i * 4 + 2], uz = P[i * 4 + 3]; if (Math.abs(dx * ux + dz * uz) <= LANGKAH && Math.abs(dx * uz - dz * ux) < (c.lb + b.lb) / 2 && ux * c.ux + uz * c.uz > 0.85) return i * LANGKAH > (c.len + b.len) / 2 - 0.4; } return false; }
  /** Does the one who asks stand in the way of the holder of r, and is its own way free of that one? Then it has to go first. */
  menahan(q, r) {
    const { b, P, n } = q, c = r.b; if (c.v > 1) return false; A.len = b.len; A.lb = b.lb; A.x = b.x; A.z = b.z; A.ux = b.ux; A.uz = b.uz; B.len = c.len + 0.8; B.lb = c.lb + 0.1; let ya = false; for (let i = Math.max(0, Math.floor((c.od - r.od) / LANGKAH)); i < r.n && !ya; i++) ya = kena(isi(B, r.P, i), A); if (!ya) return false;
    B.x = c.x; B.z = c.z; B.ux = c.ux; B.uz = c.uz; B.len = c.len; B.lb = c.lb; A.lb = b.lb + 0.12; for (let i = 0; i < n; i++) if (kena(isi(A, P, i), B) && !(i < 2 && (c.x - b.x) * b.ux + (c.z - b.z) * b.uz < 0)) return false; return true;
  }
  /** Why a vehicle may not pass now, or null. */
  larang(q, henti, DN, akhir) {
    const { L } = this, { b, P, n } = q, depan = c => (c.x - b.x) * b.ux + (c.z - b.z) * b.uz, X = q.keluar; let antre = 0;
    for (const S of [this.I, this.B]) for (const r of S) { const c = r.b; if (c === b) continue; if (r.keluar[0] === X[0] && r.keluar[1] === X[1] && !(c.e === X[0] && c.d === X[1]) && Math.abs(L.lat(X[0], c, r.keluar[2]) - L.lat(X[0], b, X[2])) < (c.lb + b.lb) / 2 + 0.15) antre += c.len + (c.len > 3 ? 2.2 : 1.3); if (r.masuk === q.masuk && depan(c) > (c.len + b.len) / 2 - 0.4) continue; if (!this.muka(q, c) && this.silang(q, r, true) && !this.menahan(q, r)) { q.oleh = c; return 'jalur'; } }
    // Bodies in the way of those without a permit: who waits, a bus, an ambulance
    A.len = b.len + 0.5; A.lb = b.lb + 0.16; for (const list of [L.A, L.bus, L.darurat]) for (const c of list) { if (c === b || c.izin || c.x < q.x0 - 14 || c.x > q.x1 + 14 || c.z < q.z0 - 14 || c.z > q.z1 + 14 || Math.abs((c.y || 0) - b.y) > 3 || depan(c) < -(c.len + b.len) / 2 || c.e === b.e && c.d === b.d && (c.s < b.s || c.s === b.s && c.id > b.id)) continue; const s = c.v > 1.5 ? c.v * 1.3 : 0; B.x = c.x + c.ux * s; B.z = c.z + c.uz * s; B.ux = c.ux; B.uz = c.uz; B.len = c.len; B.lb = c.lb || 2.4; for (let i = q.dari; i < n; i++) if (kena(isi(A, P, i), B)) { q.oleh = c; return 'badan'; } }
    // Room behind the junction
    let ekor = 1e9; for (const c of X[0].lin[X[1]]) if (c !== b && Math.abs(L.lat(X[0], c) - L.lat(X[0], b, X[2])) < (c.lb + b.lb) / 2 + 0.15) ekor = Math.min(ekor, c.s - c.len / 2 + (c.v > 2.5 ? Math.min(10, c.v * 1.2) : 0)); if (akhir - DN + b.len / 2 + (b.len > 3 ? 2 : 1.2) + antre > ekor) return 'penuh';
    // Whoever has waited longer goes first
    if (henti > -0.5) for (const [c, r] of this.T) if (c !== b && (r.sebab === 'jalur' || r.sebab === 'badan') && r.oleh !== b && c.lama > 5 && c.lama > b.lama && L.detak - r.kapan < 1 && !(r.masuk === q.masuk) && this.silang(q, r, false)) return 'antre'; return null;
  }
}
