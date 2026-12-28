/**
 * What a tile looks like from far away, without a second mesh in the files.
 *
 * Ordinary buildings: one record of 24 bytes each (Kasar). The page draws it as a box with a hipped, gabled or flat roof,
 * ten triangles, once a metre is about one pixel (V_KASAR in ringan/src/bahan.js). Buildings that such a box would misstate,
 * tall or large ones with an irregular outline, keep their mesh: it lies first in the buffer of the tile, and `r` of the
 * chunk says how much of the index they take. Damage is only shown on the full meshes, so a damaged city uses those.
 *
 * Landmarks: the index is sorted by the size of the connected piece, so that finials, bars and steps can be left out.
 */
const BUTIR = 24;
export class Kasar {
  constructor(ox, oz) { this.ox = ox; this.oz = oz; this.d = []; }
  /** L and W: half sizes of the roof; h: eaves; naik: height of the roof above them; R: half length of the ridge. */
  tambah({ x, z, ux, uz, L, W, h, naik = 0, R = L, dinding, atap, jenis, jenisAtap, seed }) { this.d.push([x - this.ox, z - this.oz, Math.atan2(uz, ux), h, L, W, naik, L > 0 ? R / L : 0, jenis, seed & 255, dinding, naik > 0 ? 1 : 0, atap, jenisAtap]); }
  selesai() {
    const n = this.d.length, v = new DataView(new ArrayBuffer(n * BUTIR)), j = (q, m) => Math.max(0, Math.min(m, Math.round(q)));
    this.d.forEach(([x, z, a, h, L, W, naik, R, jenis, seed, dinding, tepi, atap, jenisAtap], i) => { const o = i * BUTIR; v.setInt16(o, Math.round(x * 50), true); v.setInt16(o + 2, Math.round(z * 50), true); v.setInt16(o + 4, Math.round(a / Math.PI * 32767), true); v.setUint16(o + 6, j(h * 100, 65535), true); v.setUint16(o + 8, j(L * 100, 65535), true); v.setUint16(o + 10, j(W * 100, 65535), true); v.setUint8(o + 12, j(naik * 20, 255)); v.setUint8(o + 13, j(R * 255, 255)); v.setUint8(o + 14, jenis); v.setUint8(o + 15, seed); for (let e = 0; e < 3; e++) { v.setUint8(o + 16 + e, dinding[e]); v.setUint8(o + 20 + e, atap[e]); } v.setUint8(o + 19, tepi); v.setUint8(o + 23, jenisAtap); });
    return { n, data: new Uint8Array(v.buffer) };
  }
}

/** Size classes of the pieces: 2 stays always, 1 goes when a pixel covers about 2 m, 0 when it covers about 1 m. */
export const kelasBagian = (a, b, c) => { const [, m, l] = [a, b, c].sort((p, q) => p - q); return l < 2 || m < 0.3 ? 0 : l < 4 || m < 0.8 ? 1 : 2; };
/** Sorts the triangles of a chunk from Jala.finish() by the size of their connected piece; sets c.r = [indices of large pieces, of large and middling ones]. */
export function urutBagian(c) {
  const P = new Int16Array(c.vb.buffer, c.vb.byteOffset, c.n * 4), I = new Uint16Array(c.ib.buffer, c.ib.byteOffset, c.ni), U = Int32Array.from({ length: c.n }, (_, i) => i), akar = i => { while (U[i] !== i) i = U[i] = U[U[i]]; return i; }, S = new Map();
  for (let i = 0; i < c.n; i++) { const k = (P[i * 4] + 32768) * 4294967296 + (P[i * 4 + 1] + 32768) * 65536 + P[i * 4 + 2] + 32768, j = S.get(k); if (j === undefined) S.set(k, i); else U[akar(i)] = akar(j); }
  for (let i = 0; i < c.ni; i += 3) { U[akar(I[i])] = akar(I[i + 1]); U[akar(I[i + 1])] = akar(I[i + 2]); }
  const K = new Map(); for (let i = 0; i < c.n; i++) { const a = akar(i), b = K.get(a) || K.set(a, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]).get(a); for (let e = 0; e < 3; e++) { const v = P[i * 4 + e] * c.scale; if (v < b[e]) b[e] = v; if (v > b[e + 3]) b[e + 3] = v; } }
  const T = [[], [], []], kelas = new Map(); for (const [a, b] of K) kelas.set(a, kelasBagian(b[3] - b[0], b[4] - b[1], b[5] - b[2])); for (let i = 0; i < c.ni; i += 3) T[kelas.get(akar(I[i]))].push(I[i], I[i + 1], I[i + 2]);
  const baru = Uint16Array.from(T[2].concat(T[1], T[0])); return { ...c, ib: new Uint8Array(baru.buffer), r: [T[2].length, T[2].length + T[1].length] };
}
