import * as THREE from 'three';
import { bahanBenda } from './bahan.js';

/**
 * Plants near the camera, chosen one by one. A tile is 500 m wide, so drawing whole tiles computes thousands of trees that
 * stand behind the camera. Here only those in view are written into a few fixed buffers, nearest first, so that a crown in
 * front hides the leaves behind it before they are shaded.
 *
 * The vertex shader drops the sprays of leaves one by one between 110 and 420 m. Each step in TINGKAT has an index without
 * the sprays that are gone at its distance anyway, so the picture stays the same.
 */
const TINGKAT = [0, 190, 270, 420], BATAS = [520, 220];
/** Upper edges of the distance classes in metres, for the order from near to far; the last class holds the simple far shape. */
const KELAS = [25, 50, 80, 115, 150, 190, 230, 270, 340, 420, 520], JAUH = KELAS.length, LANGKAH = Uint8Array.from([...KELAS.map(e => TINGKAT.findLastIndex(d => d < e)), TINGKAT.length]);
const kelas = d => { let e = 0; while (e < JAUH - 1 && d >= KELAS[e]) e++; return e; };
const pudar = d => { const t = Math.min(1, Math.max(0, (d - 110) / 310)); return t * t * (3 - 2 * t); };
/** The share of a spray in the shader: fract(dot(aLook.yzw, ...)) in V_BENDA. */
export const undi = (y, z, w) => { const v = y * 0.371 + z * 0.713 + w * 0.137; return v - Math.floor(v); };

/** Index of a plant without the sprays that the shader has dropped at distance d: the solid core, then the sprays that are left. Close up both are one. */
export function indeksTingkat(index, look, d) {
  if (d <= 110) return [index, null]; const s = pudar(d) - 0.002, I = [], H = []; for (let i = 0; i < index.length; i += 3) { const v = index[i] * 8 + 4, helai = look[v] === 22; if (!helai || undi(look[v + 1], look[v + 2], look[v + 3]) >= s) (helai ? H : I).push(index[i], index[i + 1], index[i + 2]); } return [Uint16Array.from(I), H.length ? Uint16Array.from(H) : null];
}

/** One buffer of plants of one shape and one step. It grows when a view needs more, which is rare. */
class Lapis {
  /** potong: pairs of an index and its material. The first is drawn before all the others, so that it can hide them. */
  constructor(mesin, src, potong) { this.src = src; this.n = 0; this.max = 0; this.m = potong.map(([index, bahan], i) => { const m = new THREE.Mesh(src, bahan); m.userData.index = index; m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = i; mesin.scene.add(m); return m; }); this.besar(64); }
  besar(max) {
    const lama = this.max; this.max = max; this.pos = new Float32Array(max * 3); this.rupa = new Uint8Array(max * 8);
    this.a = new THREE.InstancedBufferAttribute(this.pos, 3); this.b = new THREE.InstancedInterleavedBuffer(this.rupa, 8); this.a.setUsage(THREE.DynamicDrawUsage); this.b.setUsage(THREE.DynamicDrawUsage);
    for (const m of this.m) { if (lama) m.geometry.dispose(); const g = m.geometry = new THREE.InstancedBufferGeometry(); g.index = m.userData.index; for (const k of ['aPos', 'aCol', 'aLook']) g.setAttribute(k, this.src.getAttribute(k)); g.setAttribute('iPos', this.a); g.setAttribute('iRot', new THREE.InterleavedBufferAttribute(this.b, 1, 0)); g.setAttribute('iSc', new THREE.InterleavedBufferAttribute(this.b, 1, 1)); g.setAttribute('iCol', new THREE.InterleavedBufferAttribute(this.b, 3, 2, true)); }
  }
  kirim() { const n = this.n; for (const m of this.m) { m.visible = n > 0; m.geometry.instanceCount = n; } if (!n) return; this.a.clearUpdateRanges(); this.a.addUpdateRange(0, n * 3); this.a.needsUpdate = true; this.b.clearUpdateRanges(); this.b.addUpdateRange(0, n * 8); this.b.needsUpdate = true; }
}

export class Hutan {
  constructor(mesin) {
    this.M = mesin; this.kunci = new Float64Array(34); this.jenis = []; this.calon = new Int32Array(4096); this.ember = new Uint8Array(4096); this.asal = []; this.hitung = new Int32Array(JAUH + 2); this.awal = new Int32Array(TINGKAT.length + 2); this.bid = new Float64Array(24);
    mesin.bentuk.forEach((b, id) => {
      if (b?.t !== 1) return; const B = bahanBenda({ rot: 6.28318 / 255, skala: 1 / 40, unit: b.s, daun: true }), look = b.g.getAttribute('aLook').data.array, r = b.g.getAttribute('aPos').array; let jari = 0; for (let i = 0; i < r.length; i += 4) jari = Math.max(jari, Math.hypot(r[i], r[i + 1], r[i + 2]) * b.s / 40);
      const penuh = b.g.index.array, L = TINGKAT.map(d => { const [inti, helai] = indeksTingkat(penuh, look, d); return new Lapis(mesin, b.g, d ? [[new THREE.BufferAttribute(inti, 1), B.inti], ...(helai ? [[new THREE.BufferAttribute(helai, 1), B.helai]] : [])] : [[b.g.index, B.gambar]]); }); L.push(new Lapis(mesin, b.j, [[b.j.index, B.jauh]])); this.jenis[id] = { L, jari };
    });
  }
  lebar() { const lama = [this.calon, this.ember]; this.calon = new Int32Array(lama[0].length * 2); this.calon.set(lama[0]); this.ember = new Uint8Array(lama[1].length * 2); this.ember.set(lama[1]); }
  /** Fills the buffers for this camera. Tiles whose plants are all far keep their own mesh and are not touched. */
  pilih(cam, frustum, k, hemat, baru) {
    const K = this.kunci, a = cam.matrixWorld.elements, b = cam.projectionMatrix.elements; let sama = !baru && K[32] === k && K[33] === +hemat; for (let i = 0; i < 16; i++) { if (K[i] !== a[i] || K[16 + i] !== b[i]) sama = false; K[i] = a[i]; K[16 + i] = b[i]; } K[32] = k; K[33] = +hemat; if (sama) return;
    const batas = BATAS[+hemat], ex = cam.position.x, ey = cam.position.y, ez = cam.position.z, F = this.bid; frustum.planes.forEach((p, i) => { F[i * 4] = p.normal.x; F[i * 4 + 1] = p.normal.y; F[i * 4 + 2] = p.normal.z; F[i * 4 + 3] = p.constant; });
    for (let id = 0; id < this.jenis.length; id++) {
      const J = this.jenis[id]; if (!J) continue; const H = this.hitung.fill(0), A = this.asal; let n = 0, m = 0;
      for (const t of this.M.petak.values()) { if (!t.dekatPohon) continue; for (let q = 0; q < t.tanam.length; q++) { const v = t.tanam[q]; if (v.id !== id) continue; A[m] = v; const P = v.p, R = v.r;
        for (let i = 0; i < v.n; i++) {
          const x = v.ox + P[i * 6] * 0.01, y = P[i * 6 + 1] * 0.05, z = v.oz + P[i * 6 + 2] * 0.01, r = J.jari * R[i * 12 + 7]; let lihat = true; for (let e = 0; e < 24 && lihat; e += 4) lihat = F[e] * x + F[e + 1] * y + F[e + 2] * z + F[e + 3] > -r; if (!lihat) continue;
          const d = Math.sqrt((x - ex) * (x - ex) + (y - ey) * (y - ey) + (z - ez) * (z - ez)) / k; if (d > 7000) continue; if (n === this.calon.length) this.lebar();
          this.calon[n] = m << 16 | i; const e = this.ember[n++] = d >= batas ? JAUH : kelas(d); H[e + 1]++;
        } m++; } }
      /* H becomes the first place of each class, W the first place of each step */
      const L = J.L, W = this.awal; for (let e = 1; e < H.length; e++) H[e] += H[e - 1]; for (let e = JAUH; e >= 0; e--) W[LANGKAH[e]] = H[e]; W[L.length] = n; for (let s = 0; s < L.length; s++) { L[s].n = W[s + 1] - W[s]; if (L[s].n > L[s].max) L[s].besar(Math.ceil(L[s].n * 1.5)); }
      for (let c = 0; c < n; c++) {
        const e = this.ember[c], s = LANGKAH[e], l = L[s], o = H[e]++ - W[s], v = A[this.calon[c] >>> 16], i = this.calon[c] & 65535, P = v.p, R = v.r, w = o * 8, g = i * 12;
        l.pos[o * 3] = v.ox + P[i * 6] * 0.01; l.pos[o * 3 + 1] = P[i * 6 + 1] * 0.05; l.pos[o * 3 + 2] = v.oz + P[i * 6 + 2] * 0.01; for (let q = 0; q < 5; q++) l.rupa[w + q] = R[g + 6 + q];
      }
      for (const l of L) l.kirim();
    }
  }
}
