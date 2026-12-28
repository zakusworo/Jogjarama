import * as THREE from 'three';
import { bahanBenda, bahanGaya, bahanOrang, bahanRimba, MAT, RIMBA, U, uEye } from './bahan.js';
import { Hutan } from './hutan.js';
import { mobil } from './mobil.js';
import { ambil, buka } from './muat.js';
import { MUTU } from './mutu.js';
import { sepasang } from './pejalan.js';
import { motorParkir, orang, RUPA } from './sosok.js';

/** Distances in metres up to which the large, the middling and the small parts on the walls are drawn: eaves and hoods, then ledges, then railings. */
const RINCI = [430, 210, 95], BS = 2048, UJUNG = new THREE.Vector3(), rad = Math.PI / 180;
/** Pixels per metre below which a tile turns coarse, and the wider mark at which it turns fine again; the third drops middling parts of landmarks too. */
const KASAR = [1.05, 1.28, 0.5];
export const tingkatJauh = (px, lama = 0) => (px < KASAR[2] * (lama > 1 ? 1.2 : 1) ? 2 : px < KASAR[lama > 0 ? 1 : 0] ? 1 : 0);
/** Pixels per metre at a distance of one metre: `tinggi` is the height of the drawn picture, k the factor of the parallel projection. */
export const rapatan = (tinggi, fov, k = 1) => tinggi / (2 * Math.tan(fov * rad / 2) * k);
const kotakMesh = (ox, oz, k) => new THREE.Box3(new THREE.Vector3(ox + k[0], k[1], oz + k[2]), new THREE.Vector3(ox + k[3], k[4], oz + k[5]));

/** Parked vehicles near the camera; the baked shape of the same name is the one seen from afar. */
const PARKIR = { 'parkir:parkirMotor': s => motorParkir('matik', s), 'parkir:parkirMobil': s => mobil('mobil', 1, s), 'parkir:parkirSuv': s => mobil('suv', 1, s), 'parkir:parkirHatch': s => mobil('hatch', 1, s) };
/** Geometry over the baked bytes; nothing is copied or decoded here. */
export function geometri(file, c) {
  const [ab, at] = file.buf(c.b), [, ai, li] = file.buf(c.b + 1), g = new THREE.BufferGeometry();
  g.setAttribute('aPos', new THREE.BufferAttribute(new Int16Array(ab, at, c.n * 4), 4)); const ib = new THREE.InterleavedBuffer(new Uint8Array(ab, at + c.n * 8, c.n * 8), 8);
  g.setAttribute('aCol', new THREE.InterleavedBufferAttribute(ib, 4, 0, true)); g.setAttribute('aLook', new THREE.InterleavedBufferAttribute(ib, 4, 4, false)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(ab, ai, li / 2), 1)); return g;
}
/** Few triangles for a plant seen from far: a faceted ball of the crown's size and mean colour, on a thin stem if the crown starts high up. */
function bentukJauh(file, c, rupa) {
  const [ab, at] = file.buf(c.b), p = new Int16Array(ab, at, c.n * 4), l = new Uint8Array(ab, at + c.n * 8, c.n * 8), m = [0, 0, 0]; let top = 0, r = 0, w = 0, kaki = 1e9;
  for (let i = 0; i < c.n; i++) { const y = p[i * 4 + 1]; top = Math.max(top, y); if (l[i * 8 + 4] === 14) kaki = Math.min(kaki, y); r = Math.max(r, Math.hypot(p[i * 4], p[i * 4 + 2])); const g = l[i * 8 + 4] !== 22 && l[i * 8 + 1] >= l[i * 8] ? 1 : 0.02; w += g; for (let a = 0; a < 3; a++) m[a] += l[i * 8 + a] * g; }
  const N = 5, P = [], C = [], I = [], add = (x, y, z, k, n) => { P.push(Math.round(x), Math.round(y), Math.round(z), 0); C.push(...m.map(q => Math.min(255, q / w * k)), 255, 14, ...n.map(q => Math.round((q * 0.5 + 0.5) * 254) + 1)); return P.length / 4 - 1; }; const tinggi = kaki < 1e9 && kaki > top * 0.4; if (rupa) { rupa.r = r; rupa.top = top; rupa.kaki = tinggi ? kaki : 0; rupa.warna = m.map(q => Math.min(255, q / w) / 255); } const lo = add(0, tinggi ? kaki : top * 0.24, 0, 0.62, [0, -1, 0]), hi = add(0, top, 0, 1.1, [0, 1, 0]), ring = Array.from({ length: N }, (q, i) => { const a = i / N * 6.283, c = Math.cos(a), d = Math.sin(a); return add(c * r * 0.78, tinggi ? kaki + (top - kaki) * 0.38 : top * 0.6, d * r * 0.78, 0.92, [c * 0.94, 0.34, d * 0.94]); });
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; I.push(ring[j], ring[i], hi, ring[i], ring[j], lo); }
  if (tinggi) for (const [u, v] of [[1, 0], [0, 1]]) { const e = r * 0.1, q = [[-e, 0], [e, 0], [0, kaki * 1.15]].map(([a, y]) => { const k = add(a * u, y, a * v, 1, [0, 0.4, 1]); C.splice(-8, 5, 118, 84, 64, 255, 0); return k; }); I.push(...q, q[1], q[0], q[2]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('aPos', new THREE.BufferAttribute(Int16Array.from(P), 4)); const ib = new THREE.InterleavedBuffer(Uint8Array.from(C), 8); g.setAttribute('aCol', new THREE.InterleavedBufferAttribute(ib, 4, 0, true)); g.setAttribute('aLook', new THREE.InterleavedBufferAttribute(ib, 4, 4, false)); g.setIndex(I); return g;
}

/** Instances that move: the owner writes `n`, `pos`, `rot`, `sc` and `col` every frame. */
export class Kawanan {
  constructor(mesin, geo, unit, max, { daun = false } = {}) {
    this.pos = new Float32Array(max * 3); this.rot = new Float32Array(max); this.sc = new Float32Array(max).fill(1); this.col = new Uint8Array(max * 4).fill(127); this.max = max; this.n = 0;
    const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k of ['aPos', 'aCol', 'aLook']) g.setAttribute(k, geo.getAttribute(k)); const dyn = a => { a.setUsage(THREE.DynamicDrawUsage); return a; };
    g.setAttribute('iPos', dyn(new THREE.InstancedBufferAttribute(this.pos, 3))); g.setAttribute('iRot', dyn(new THREE.InstancedBufferAttribute(this.rot, 1))); g.setAttribute('iSc', dyn(new THREE.InstancedBufferAttribute(this.sc, 1))); g.setAttribute('iCol', dyn(new THREE.InstancedBufferAttribute(this.col, 4, true)));
    const poros = geo.userData.poros; if (poros) { this.jarak = new Float32Array(max); g.setAttribute('iJarak', dyn(new THREE.InstancedBufferAttribute(this.jarak, 1))); }
    this.g = g; this.mesh = new THREE.Mesh(g, bahanBenda({ unit, daun, poros }).gambar); this.mesh.frustumCulled = false; mesin.scene.add(this.mesh);
  }
  tulis(i, x, y, z, rot, s = 1) { this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z; this.rot[i] = rot; this.sc[i] = s; if (this.jarak) this.jarak[i] = 0; }
  /** Metres covered so far, for the wheels; call it after tulis(). */
  gelinding(i, d) { if (this.jarak) this.jarak[i] = d; }
  /** Length and width of a flat quad, carried in the colour. */
  ukur(i, l, w) { this.sc[i] = l; this.col[i * 4] = Math.min(255, w * 20); this.col[i * 4 + 1] = 0; }
  warna(i, hex) { this.col[i * 4] = (hex >> 16 & 255) * 0.498; this.col[i * 4 + 1] = (hex >> 8 & 255) * 0.498; this.col[i * 4 + 2] = (hex & 255) * 0.498; }
  /** Leans a vehicle into a bend, in radians. */
  miring(i, a) { this.col[i * 4 + 3] = Math.max(0, Math.min(254, Math.round(127 + a / 0.8 * 127))); }
  kirim(warna) { const n = this.n; this.g.instanceCount = n; this.mesh.visible = n > 0; if (!n) return; const up = (k, s) => { const a = this.g.getAttribute(k); a.clearUpdateRanges(); a.addUpdateRange(0, n * s); a.needsUpdate = true; }; up('iPos', 3); up('iRot', 1); up('iSc', 1); if (warna) up('iCol', 4); if (this.jarak) up('iJarak', 1); }
}

/** Walkers, runners and cyclists: each also carries the phase of its step and its gait. */
export class Rombongan extends Kawanan {
  constructor(mesin, geo, max) { super(mesin, geo, 0.001, max); this.gerak = new Float32Array(max * 2); const a = new THREE.InstancedBufferAttribute(this.gerak, 2); a.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute('iGerak', a); this.mesh.material = Rombongan.bahan ||= bahanOrang(); }
  /** fase in radians; gaya 0 stands, 1 walks, 2 runs, 3 rides; sel picks hair, trousers and skin. */
  langkah(i, fase, gaya, hex, sel) { this.gerak[i * 2] = fase; this.gerak[i * 2 + 1] = gaya; this.warna(i, hex); this.col[i * 4 + 3] = sel; }
  kirim() { super.kirim(true); if (!this.n) return; const a = this.g.getAttribute('iGerak'); a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 2); a.needsUpdate = true; }
}

/** Light from below: the colour of the soil plus the sunlight that the ground throws back. */
function pantulTanah() { const c = U.uSunC.value, g = U.uGnd.value, k = Math.max(0, U.uSun.value.y); U.uGndP.value.setRGB(g.r + c.r * k * 0.062, g.g + c.g * k * 0.054, g.b + c.b * k * 0.043); }

/** Limits the meshes of a tile to what level e needs: without the houses that come as records, or without the small parts of landmarks. */
function potong(t, e) {
  for (const m of t.m?.bangunan || []) { const n = e && t.kasar ? m.userData.r : m.userData.n; if (m.geometry.drawRange.count !== n) m.geometry.setDrawRange(0, n); m.userData.isi = n; }
  for (const m of t.m?.tengara || []) { const r = m.userData.r, n = e && r ? r[e > 1 ? 0 : 1] : m.userData.n; if (m.geometry.drawRange.count !== n) m.geometry.setDrawRange(0, n); m.userData.isi = n; }
}

export class Mesin {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false, alpha: false }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.autoClear = false; r.info.autoReset = false; r.toneMapping = THREE.ACESFilmicToneMapping; // both only touch the built-in materials of the disaster actors: the city shaders write finished colours
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; this.gelap = new THREE.Scene(); this.petak = new Map(); this.siap = 0; this.dirty = true; this.frustum = new THREE.Frustum();
    this.peta = new THREE.WebGLRenderTarget(BS, BS, { depthTexture: new THREE.DepthTexture(BS, BS, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
    const d = this.peta.depthTexture; d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; U.uShT.value = d; U.uShP.value = 1 / BS; this.sc = new THREE.OrthographicCamera(); this.shKey = null;
    const sky = new THREE.BufferGeometry(); sky.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new THREE.Mesh(sky, MAT.langit); m.frustumCulled = false; m.renderOrder = 8; this.scene.add(m); // after the buildings, before the ground, which writes no depth
    this.jam = 9; this.cuaca = 'cerah'; this.mutu = MUTU.tinggi; this.dahulu = 400; // tiles nearer than this lay down their depth first, so that hidden walls are not shaded
  }
  async muat(map, dasar, onProgress) {
    this.dir = `${dasar}peta/${map}/`; const bytes = b => { this.bytes = (this.bytes || 0) + b; }, [peta, tanah, bentuk] = await Promise.all([ambil(`${this.dir}peta.json.gz`, bytes).then(b => JSON.parse(new TextDecoder().decode(b))), ambil(`${this.dir}dasar.bin.gz`, bytes).then(buka), ambil(`${this.dir}bentuk.bin.gz`, bytes).then(buka)]);
    this.info = peta; const [X0, Z0, X1, Z1] = peta.slab, t = tanah.teduh, [ab, o, l] = tanah.buf(t.b); const tex = new THREE.DataTexture(new Uint8Array(ab, o, l), t.w, t.h, THREE.RedFormat); tex.unpackAlignment = 1; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true; U.uTeduh.value = tex; U.uTeduhB.value.set(X0, Z0, 1 / (t.w * t.s), 1 / (t.h * t.s)); U.uSlab.value.set(X0, Z0, X1, Z1);
    { const g = new THREE.BufferGeometry(), e = 32000; g.setAttribute('aPos', new THREE.BufferAttribute(Int16Array.from([-e, 0, -e, 0, -e, 0, e, 0, e, 0, e, 0, e, 0, -e, 0]), 4)); const ib = new THREE.InterleavedBuffer(Uint8Array.from([0, 1, 2, 3].flatMap(() => [...(peta.map === 'kota' ? [0x9a, 0x92, 0x7c] : [0x84, 0x8f, 0x5c]), 255, 8, 0, 0, 0])), 8); g.setAttribute('aCol', new THREE.InterleavedBufferAttribute(ib, 4, 0, true)); g.setAttribute('aLook', new THREE.InterleavedBufferAttribute(ib, 4, 4, false)); g.setIndex([0, 1, 2, 0, 2, 3]); this.taruh(new THREE.Mesh(g, MAT.dasarRapat), (X0 + X1) / 2, (Z0 + Z1) / 2, 1.3, 9); }
    tanah.layers.forEach((L, i) => { for (const c of L.c) { const m = new THREE.Mesh(geometri(tanah, c), L.n === 'marka' || L.n === 'ombak' ? MAT.dasar : MAT.dasarRapat); this.taruh(m, c.o[0], c.o[1], c.s, 10 + i); m.userData.box = kotakMesh(c.o[0], c.o[1], c.k); (this.datar ||= []).push(m); } });
    this.bentuk = bentuk.bentuk.map(b => b && { n: b.n, t: b.t, s: b.c[0].s, g: geometri(bentuk, b.c[0]), j: null, tri: b.c[0].i / 3 }); { const R = this.rimba = bahanRimba(); let n = 0; bentuk.bentuk.forEach((b, i) => { if (b?.t !== 1) return; const u = {}, B = this.bentuk[i], s = b.c[0].s; B.j = bentukJauh(bentuk, b.c[0], u); if (n >= RIMBA) throw new Error('too many kinds of plants'); B.no = n; R.e.uRimba.value[n].set(u.r * s, u.top * s, u.kaki * s, 0); R.e.uRimbaC.value[n++].set(...u.warna, 1); }); } for (const b of this.bentuk) { const p = b && PARKIR[b.n]; if (p) { b.j = b.g; b.g = p(b.s).geo(); } } this.jejak = bentuk.jejak.map(j => { const [q, a, n] = bentuk.buf(j.b), b = this.bentuk[j.id], k = new Kawanan(this, b.g, b.s, j.m); k.n = j.m; for (let i = 0; i < j.m; i++) if (j.w) { k.col[i * 4] = 127 * lin2s(j.w[i * 3]); k.col[i * 4 + 1] = 127 * lin2s(j.w[i * 3 + 1]); k.col[i * 4 + 2] = 127 * lin2s(j.w[i * 3 + 2]); } const d = new Int16Array(q, a, n / 2), o = /^pengunjung(\d+)/.exec(j.n); return o ? { ...j, d, ...this.pengunjung(+o[1], j, d, k) } : { ...j, d, k }; });
    this.bb = this.bentuk.map(b => b && bahanBenda({ q: [0.01, 0.05, 0.01], rot: 6.28318 / 255, skala: 1 / 40, unit: b.s, daun: b.t === 1 })); this.hutan = new Hutan(this);
    const T = peta.tile; for (const [i, j, top, bytes, nr] of peta.petak) this.petak.set(`${i}_${j}`, { i, j, bytes, nr, state: 0, x: X0 + (i + 0.5) * T, z: Z0 + (j + 0.5) * T, box: new THREE.Box3(new THREE.Vector3(X0 + i * T - 60, -3, Z0 + j * T - 60), new THREE.Vector3(X0 + (i + 1) * T + 60, top, Z0 + (j + 1) * T + 60)), top });
    onProgress?.(0.2); return peta;
  }
  /** Visitors with a recorded walk get walking legs: the way covered so far, per walker and per step of the record. */
  pengunjung(a, j, d, lama) {
    this.scene.remove(lama.mesh); const k = new Rombongan(this, orang(RUPA[a % RUPA.length]).geo(), j.m), jauh = new Float32Array(j.m * j.len); k.n = j.m; const W = [0x3d6fb0, 0xe9e4d8, 0xc8453a, 0x2f7f78, 0xd99fae, 0xe6b53c]; for (let i = 0; i < j.m; i++) { k.langkah(i, 0, 0, W[(a * 5 + i) % 6], (a * 41 + i * 67) % 255); for (let f = 1; f < j.len; f++) { const p = (f * j.m + i) * 4, q = p - j.m * 4; jauh[f * j.m + i] = jauh[(f - 1) * j.m + i] + Math.hypot(d[p] - d[q], d[p + 2] - d[q + 2]) * j.sc; } } return { k, jauh };
  }
  taruh(m, x, z, s, order = 0) { m.position.set(x, 0, z); m.scale.setScalar(s); m.updateMatrix(); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = order; this.scene.add(m); return m; }
  /** Fetches missing tiles, nearest to (x, z) first, a few at a time. */
  alir(x, z) {
    this.jalan ??= 0; if (this.jalan >= 6 || this.semua) return; let n = 0; const wait = []; for (const t of this.petak.values()) if (!t.state) wait.push(t); if (!wait.length) { this.semua = this.jalan === 0; return; }
    wait.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)); while (this.jalan < 6 && n < wait.length) { const t = wait[n++]; t.state = 1; this.jalan++; ambil(`${this.dir}t_${t.i}_${t.j}.bin.gz`, b => { this.bytes += b; }).then(buka).then(f => (this.antre ||= []).push([t, f])).catch(e => { t.state = 0; t.gagal = (t.gagal || 0) + 1; if (t.gagal > 3) { t.state = 9; console.error(e.message); } }).finally(() => { this.jalan--; }); }
  }
  /** Fetches the parts on the walls for the nearest tile that lacks them, one or two at a time, once the tile itself stands; frees those left far behind. */
  alirRinci(p, k = 1) {
    let b = null, m = RINCI[0] + 160; for (const t of this.petak.values()) { if (t.state !== 2 || !t.nr) continue; const d = t.box.distanceToPoint(p) / k; if (t.r) { if (t.r.length && d > RINCI[0] * 4) this.lepasRinci(t); } else if (d < m) { m = d; b = t; } } if (!b || (this.jalanR ||= 0) >= 2) return;
    b.r = []; this.jalanR++; ambil(`${this.dir}r_${b.i}_${b.j}.bin.gz`, n => { this.bytes += n; }).then(buka).then(f => this.bangunRinci(b, f)).catch(e => { b.gagalR = (b.gagalR || 0) + 1; if (b.gagalR < 4) b.r = null; else console.error(e.message); }).finally(() => { this.jalanR--; });
  }
  /** The corners and their order are shared by all cells, so they are taken off before a cell is freed. */
  lepasRinci(t) { for (const { m, s, g } of t.r) { m.removeFromParent(); s.removeFromParent(); g.index = null; g.deleteAttribute('aPos'); g.dispose(); } t.r = null; this.dirty = true; }
  bangunRinci(t, f) {
    const [ab, at, len] = f.buf(0), a = new THREE.InstancedInterleavedBuffer(new Int16Array(ab.slice(at, at + len)), 12);
    if (!this.sudut) { const g = this.sudut = new THREE.BufferGeometry(); g.setAttribute('aPos', new THREE.BufferAttribute(Uint8Array.from([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1]), 3)); g.setIndex([4, 5, 6, 4, 6, 7, 1, 0, 3, 1, 3, 2, 3, 7, 6, 3, 6, 2, 0, 1, 5, 0, 5, 4, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5]); }
    t.r = f.sel.map(([awal, n1, n2, n3, top, x0, z0, x1, z1]) => {
      const g = new THREE.InstancedBufferGeometry(), at = o => new THREE.InterleavedBufferAttribute(a, 4, awal * 12 + o); g.index = this.sudut.index; g.setAttribute('aPos', this.sudut.getAttribute('aPos')); g.setAttribute('iAsal', at(0)); g.setAttribute('iUk', at(4)); g.setAttribute('iBy', at(8)); g.instanceCount = n1;
      const m = this.taruh(new THREE.Mesh(g, MAT.rinci), t.x, t.z, 1), s = new THREE.Mesh(g, MAT.bayangRinci); m.visible = false; s.position.set(t.x, 0, t.z); s.frustumCulled = false; s.visible = false; this.gelap.add(s); return { m, s, g, n: [n1, n2, n3], box: new THREE.Box3(new THREE.Vector3(t.x + x0, -1, t.z + z0), new THREE.Vector3(t.x + x1, top + 1, t.z + z1)) };
    }); this.dirty = true;
  }
  /** Puts at most `max` fetched tiles into the scene per frame. */
  pasang(max = 2) { for (let k = 0; k < max && this.antre?.length; k++) { const [t, f] = this.antre.shift(); this.bangun(t, f); t.state = 2; this.siap++; this.dirty = true; } }
  bangun(t, f) {
    t.m = {}; t.g = {}; for (const [l, cs] of Object.entries(f.l)) { t.m[l] = []; t.g[l] = []; for (const c of cs) { const g = geometri(f, c); const m = this.taruh(new THREE.Mesh(g, MAT.kota), f.ox, f.oz, c.s); t.m[l].push(m); if (l === 'bangunan' || l === 'tengara') { m.userData.dalam = this.taruh(new THREE.Mesh(g, MAT.dalam), f.ox, f.oz, c.s, -1); m.userData.dalam.visible = false; } const s = new THREE.Mesh(g, MAT.bayang); s.position.set(f.ox, 0, f.oz); s.scale.setScalar(c.s); s.frustumCulled = false; this.gelap.add(s); t.g[l].push(s); m.userData.r = c.r; m.userData.n = c.i; this.tri = (this.tri || 0) + c.i / 3; } }
    if (f.kasar) this.bangunKasar(t, f);
    { // all plants of the tile lie in one buffer, the kind in the spare byte of a record; each kind also draws its part of it
      const P = f.t.filter(q => this.bentuk[q[0]].t === 1), N = P.reduce((s, q) => s + q[1], 0); t.hijau = null; if (N) {
        const raw = new Uint8Array(N * 12), awal = new Map(); let i = 0; for (const [id, n, b] of P) { const [ab, at] = f.buf(b); raw.set(new Uint8Array(ab, at, n * 12), i * 12); awal.set(id, i); for (const e = i + n, no = this.bentuk[id].no; i < e; i++) raw[i * 12 + 11] = no; }
        const a = new THREE.InstancedInterleavedBuffer(new Int16Array(raw.buffer), 6), c = new THREE.InstancedInterleavedBuffer(raw, 12); t.hijau = { a, c, awal }; const g = new THREE.InstancedBufferGeometry(); if (!this.bola) { const R = Array.from({ length: 5 }, (q, k) => [Math.cos(k / 5 * 6.283), 0.5, Math.sin(k / 5 * 6.283), 0]), I = []; for (let k = 0; k < 5; k++) { const j = (k + 1) % 5; I.push(2 + j, 2 + k, 1, 2 + k, 2 + j, 0); } I.push(7, 8, 9, 8, 7, 9, 10, 11, 12, 11, 10, 12); this.bola = [new THREE.BufferAttribute(Float32Array.from([0, 0, 0, 0, 0, 1, 0, 0, ...R.flat(), -1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, -1, 1, 0, 0, 1, 1, 0, 1, 0, 1]), 4), new THREE.BufferAttribute(Uint16Array.from(I), 1)]; }
        g.index = this.bola[1]; g.setAttribute('aBagian', this.bola[0]); g.setAttribute('iPos', new THREE.InterleavedBufferAttribute(a, 3, 0)); for (const [k, s, o, l] of [['iRot', 1, 6], ['iSc', 1, 7], ['iCol', 3, 8, true], ['iJenis', 1, 11]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(c, s, o, !!l)); g.instanceCount = N; const m = t.rimba = this.taruh(new THREE.Mesh(g, this.rimba.gambar), f.ox, f.oz, 1), s = t.rimbaB = new THREE.Mesh(g, this.rimba.bayang); m.visible = s.visible = false; s.position.set(f.ox, 0, f.oz); s.frustumCulled = false; this.gelap.add(s);
      } }
    t.tanam = f.t.map(([id, n, b]) => {
      const B = this.bentuk[id], M = this.bb[id], q0 = B.t === 1 ? t.hijau.awal.get(id) : 0; let a, c; if (B.t === 1) ({ a, c } = t.hijau); else { const [ab, at] = f.buf(b), raw = ab.slice(at, at + n * 12); a = new THREE.InstancedInterleavedBuffer(new Int16Array(raw), 6); c = new THREE.InstancedInterleavedBuffer(new Uint8Array(raw), 12); }
      const make = src => { const g = new THREE.InstancedBufferGeometry(); g.index = src.index; for (const k of ['aPos', 'aCol', 'aLook']) g.setAttribute(k, src.getAttribute(k)); g.setAttribute('iPos', new THREE.InterleavedBufferAttribute(a, 3, q0 * 6)); g.setAttribute('iRot', new THREE.InterleavedBufferAttribute(c, 1, q0 * 12 + 6)); g.setAttribute('iSc', new THREE.InterleavedBufferAttribute(c, 1, q0 * 12 + 7)); g.setAttribute('iCol', new THREE.InterleavedBufferAttribute(c, 3, q0 * 12 + 8, true)); g.instanceCount = n; return g; };
      const add = (g, bahan = M.gambar) => { const m = this.taruh(new THREE.Mesh(g, bahan), f.ox, f.oz, 1), s = new THREE.Mesh(g, M.bayang); s.position.set(f.ox, 0, f.oz); s.frustumCulled = false; this.gelap.add(s); return [m, s]; };
      if (B.j && B.t === 1) { const s = new THREE.Mesh(make(B.g), M.bayang); s.position.set(f.ox, 0, f.oz); s.frustumCulled = false; this.gelap.add(s); return { id, n, p: a.array.subarray(q0 * 6, (q0 + n) * 6), r: c.array.subarray(q0 * 12, (q0 + n) * 12), ox: f.ox, oz: f.oz, pohon: true, dekat: [null, s], jauh: null, kecil: false, parkir: false, tri: B.tri * n }; } // near ones are drawn by hutan.js
      const dekat = add(make(B.g)); return { dekat, jauh: B.j ? add(make(B.j), M.jauh || M.gambar) : null, kecil: !B.t && B.tri > 0, parkir: B.t === 2, tri: B.tri * n };
    });
  }
  /** The ordinary buildings of a tile as records of 24 bytes (ringan/bake/kasar.mjs). Files from before have none; such tiles keep their mesh at every distance. */
  bangunKasar(t, f) {
    const [n, b] = f.kasar, [ab, at, len] = f.buf(b), a = new THREE.InstancedInterleavedBuffer(new Int16Array(ab.slice(at, at + len)), 12), I = o => new THREE.InterleavedBufferAttribute(a, 4, o);
    if (!this.rumah) { /* sides along and across, level, face whose light the corner carries */ const g = this.rumah = new THREE.BufferGeometry(); g.setAttribute('aPos', new THREE.BufferAttribute(Int8Array.from([-1, 1, 0, 0, 1, 1, 0, 0, 1, -1, 0, 1, -1, 1, 1, 0, 1, 1, 1, 0, 1, -1, 1, 1, -1, 1, 2, 2, 1, 1, 2, 3, 1, -1, 2, 4, -1, -1, 2, 5, 1, 0, 3, 2, -1, 0, 3, 2]), 4)); g.setIndex([1, 4, 0, 4, 3, 0, 1, 4, 2, 4, 5, 2, 7, 10, 6, 10, 11, 6, 8, 10, 7, 9, 11, 8, 11, 10, 8, 6, 11, 9]); }
    const g = new THREE.InstancedBufferGeometry(); g.index = this.rumah.index; g.setAttribute('aPos', this.rumah.getAttribute('aPos')); g.setAttribute('iTempat', I(0)); g.setAttribute('iUk', I(4)); g.setAttribute('iBy', I(8)); g.instanceCount = n;
    const m = t.kasar = this.taruh(new THREE.Mesh(g, MAT.kasar), f.ox, f.oz, 1), s = t.kasarB = new THREE.Mesh(g, MAT.bayangKasar); m.visible = s.visible = false; s.position.set(f.ox, 0, f.oz); s.frustumCulled = false; this.gelap.add(s);
  }
  ukuran(w, h) { this.w = w; this.h = h; this.r.setSize(w, h, false); this.rt?.dispose(); this.rt = null; this.rt2?.dispose(); this.rt2 = null; this.lensa?.ukuran(); }
  /** Full-size picture with its depth, for the drawn style and the miniature lens. Built-in materials treat it like the page itself (tone curve, display colours). */
  sasaranGaya() { if (this.rt) return this.rt; const p = this.r.getPixelRatio(), w = Math.round(this.w * p), h = Math.round(this.h * p); this.rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType), generateMipmaps: false, colorSpace: THREE.SRGBColorSpace }); this.rt.texture.internalFormat = 'RGBA8'; this.rt.isXRRenderTarget = true; return this.rt; }
  /** Drawn style: inks the edges and flattens the light. */
  lukis(cam, ke = null) { if (!this.kuas) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.kuas = new THREE.Mesh(g, bahanGaya()); this.kuas.frustumCulled = false; this.sg = new THREE.Scene(); this.sg.add(this.kuas); } const u = this.kuas.material.uniforms; u.uC.value = this.rt.texture; u.uD.value = this.rt.depthTexture; u.uP.value.set(1 / this.rt.width, 1 / this.rt.height, cam.near, cam.far); this.r.setRenderTarget(ke); this.r.render(this.sg, this.sc); this.r.setRenderTarget(null); }

  /** Sun, sky and lamps for an hour of the day at Yogyakarta. */
  cahaya(jam, cuaca = this.cuaca) {
    this.jam = jam; this.cuaca = cuaca; const now = new Date(this.saat ?? Date.now()), hari = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5), dek = -23.44 * Math.cos(rad * 360 / 365 * (hari + 10)) * rad, lat = -7.79 * rad, H = (jam + 0.357 - 12) * 15 * rad;
    const naik = Math.asin(Math.sin(lat) * Math.sin(dek) + Math.cos(lat) * Math.cos(dek) * Math.cos(H)), e = -Math.cos(dek) * Math.sin(H), n = Math.cos(lat) * Math.sin(dek) - Math.sin(lat) * Math.cos(dek) * Math.cos(H), t = naik / rad;
    const day = THREE.MathUtils.smoothstep(t, -5, 12), gold = THREE.MathUtils.smoothstep(t, -4, 3) * (1 - THREE.MathUtils.smoothstep(t, 6, 28)), awan = { cerah: 0, berawan: 0.62, hujan: 0.9, badai: 0.97 }[cuaca] || 0, basah = cuaca === 'hujan' || cuaca === 'badai', malam = 1 - THREE.MathUtils.smoothstep(t, -7, 5), L = t > -1 ? 1 : 0;
    const s = U.uSun.value; if (t > 1.5) s.set(e, Math.sin(naik), -n).normalize(); else s.set(0.38, 0.8, 0.46).normalize(); // moonlight keeps the shapes readable at night
    U.uNight.value = Math.max(malam, awan > 0.95 ? 0.32 : awan > 0.8 ? 0.1 : 0); const kuat = t > 1.5 ? THREE.MathUtils.smoothstep(t, 1.5, 16) * 3.7 * (1 - awan * 0.86) : 0.17 * malam; U.uSunC.value.setRGB(1, 0.94 - gold * 0.24, 0.84 - gold * 0.44).multiplyScalar(kuat); if (L === 0 || t <= 1.5) U.uSunC.value.setRGB(0.55, 0.68, 1).multiplyScalar(kuat);
    const mix = (a, b, k) => a + (b - a) * k, abu = awan * day; U.uSky.value.setRGB(mix(0.042, 0.215, day) + gold * 0.08, mix(0.052, 0.275, day) - gold * 0.03, mix(0.084, 0.38, day) - gold * 0.13).lerp(new THREE.Color(0.56, 0.6, 0.65).multiplyScalar(day), awan * 0.8); U.uGnd.value.setRGB(mix(0.02, 0.17, day), mix(0.017, 0.142, day), mix(0.016, 0.104, day));
    U.uFog.value.setRGB(mix(0.018, 0.66, day) + gold * 0.22, mix(0.026, 0.76, day) - gold * 0.08, mix(0.05, 0.86, day) - gold * 0.36).lerp(new THREE.Color(0.58, 0.61, 0.64).multiplyScalar(Math.max(0.05, day)), awan * 0.85); MAT.langit.uniforms.uZen.value.setRGB(mix(0.006, 0.10, day), mix(0.010, 0.27, day), mix(0.030, 0.62, day)).lerp(new THREE.Color(0.4, 0.44, 0.5).multiplyScalar(Math.max(0.04, day)), awan * 0.85);
    this.kabut = cuaca === 'badai' ? 1 / 3600 : basah ? 1 / 5200 : 1 / 24000; U.uWet.value = basah ? 1 : 0; U.uAwan.value = t > 2 ? { cerah: 0.42, berawan: 0.75 }[cuaca] || 0 : 0; U.uTutup.value = { cerah: 0.3, berawan: 0.72, hujan: 0.95, badai: 1 }[cuaca] ?? 0.3; U.uKabS.value.setRGB(0.1 * day + 0.5 * gold, 0.09 * day + 0.2 * gold, 0.07 * day + 0.02 * gold).multiplyScalar(t > 0 ? 1 - awan * 0.9 : Math.max(0, 1 + t / 5) * (1 - awan * 0.9)); this.bulan(now, hari, dek, lat, H); U.uExp.value = mix(1.15, 0.5, day) * (1 + abu * 0.36 + gold * day * 0.4); this.tinggiMatahari = t; if (cuaca === 'badai') for (const c of [U.uSky, U.uFog, MAT.langit.uniforms.uZen]) c.value.multiplyScalar(0.62);
    this.asli = { sun: U.uSunC.value.clone(), sky: U.uSky.value.clone(), gnd: U.uGnd.value.clone(), fog: U.uFog.value.clone(), kabS: U.uKabS.value.clone(), zen: MAT.langit.uniforms.uZen.value.clone() };
  }
  /** Place and phase of the moon from its age; good to a few degrees. */
  bulan(now, hari, dek, lat, H) { const f = ((now - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 % 29.530588 + 29.530588) % 29.530588 / 29.530588 * 2 * Math.PI, d = Math.asin(Math.sin(23.44 * rad) * Math.sin(2 * Math.PI * (hari - 80) / 365.25 + f)), h = H - f, u = Math.sin(lat) * Math.sin(d) + Math.cos(lat) * Math.cos(d) * Math.cos(h), e = -Math.cos(d) * Math.sin(h), n = Math.cos(lat) * Math.sin(d) - Math.sin(lat) * Math.cos(d) * Math.cos(h), m = MAT.langit.uniforms; m.uBulan.value.set(e, u, -n).normalize(); m.uFase.value = f; }
  /** Light of the frame: the hour, plus a flash, minus the ash in the air. */
  nyala(kilat, rgb, abu) { const a = this.asli; if (!a) return; const g = 1 - abu * 0.62; U.uSunC.value.copy(a.sun).multiplyScalar(1 - abu * 0.8); U.uGnd.value.copy(a.gnd).multiplyScalar(g); U.uKabS.value.copy(a.kabS).multiplyScalar(1 - abu); U.uSky.value.copy(a.sky).multiplyScalar(g); U.uFog.value.copy(a.fog).lerp(ABU, abu * 0.75 * Math.min(1, a.fog.g * 2)); MAT.langit.uniforms.uZen.value.copy(a.zen).lerp(ABU, abu * 0.8 * Math.min(1, a.fog.g * 2)); this.kabutKini = this.kabut * (1 + abu * 3.4); if (kilat > 0.002) { U.uSky.value.r += rgb[0] * kilat; U.uSky.value.g += rgb[1] * kilat; U.uSky.value.b += rgb[2] * kilat; U.uFog.value.r += rgb[0] * kilat * 0.6; U.uFog.value.g += rgb[1] * kilat * 0.6; U.uFog.value.b += rgb[2] * kilat * 0.6; } }

  /** Redraws the shadow map only when the view, the sun or the loaded tiles have changed enough to show. */
  bayangan(k) {
    const n = k.now, R = Math.min(3000, Math.max(80, n.d * 0.78)), s = U.uSun.value, o = this.shKey, t = performance.now(), ahead = Math.cos(n.pitch) * R * 0.32, cx = n.x - Math.sin(n.yaw) * ahead, cz = n.z - Math.cos(n.yaw) * ahead;
    if (o && !(this.dirty && t - o.t > (this.segera ? 36 : this.aktor?.length ? 150 : 350)) && Math.hypot(cx - o.x, cz - o.z) < R * 0.1 && Math.abs(R / o.R - 1) < 0.16 && s.dot(o.s) > 0.99996) return false;
    const c = this.sc, step = 2 * R / BS, up = Math.abs(s.y) > 0.98 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0); c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 9000; U.uShB.value = (step * 1.4 + 0.12) / 9000; c.up.copy(up); c.position.set(cx, n.y, cz).addScaledVector(s, 4500); c.lookAt(cx, n.y, cz); c.updateMatrixWorld();
    const p = new THREE.Vector3(0, 0, 0).applyMatrix4(c.matrixWorldInverse); c.left += -(p.x % step); c.right += -(p.x % step); c.bottom += -(p.y % step); c.top += -(p.y % step); c.updateProjectionMatrix(); // whole texels, so edges do not crawl
    U.uShM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); const reach = R * 1.5 + 420, small = R < 700, near = R < 900;
    for (const q of this.petak.values()) { if (q.state !== 2) continue; const on = Math.hypot(q.x - cx, q.z - cz) < reach + q.top * 1.5; for (const l in q.g) for (const m of q.g[l]) m.visible = on && l !== 'kabel' && (l !== 'kecil' || small); const jauh = !!q.kasar && R > 1400 && U.uRusak.value < 0.5 && !this.penuh; if (q.kasar) q.kasarB.visible = on && jauh; if (on) potong(q, jauh ? 1 : 0); if (q.rimbaB) q.rimbaB.visible = on && !near; for (const v of q.tanam) { v.dekat[1].visible = on && (v.parkir ? !v.jauh && R < 420 : v.jauh || v.pohon ? near : small || v.tri > 20000); if (v.jauh) v.jauh[1].visible = on && (v.parkir ? R < 420 : !near); } for (const s of q.r || []) { s.s.visible = R < 330 && Math.max(Math.abs((s.box.min.x + s.box.max.x) / 2 - cx), Math.abs((s.box.min.z + s.box.max.z) / 2 - cz)) < R + 110; s.g.instanceCount = s.n[R < 130 ? 1 : 0]; } }
    this.r.setRenderTarget(this.peta); this.r.clear(true, true, false); this.r.render(this.gelap, c); for (const a of this.aktor || []) { const b = this.sa ||= Object.assign(new THREE.Scene(), { matrixWorldAutoUpdate: false, overrideMaterial: new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }) }); b.children = [a.S.bayang || a.S.root]; this.r.render(b, c); } this.r.setRenderTarget(null); this.shKey = { x: cx, z: cz, R, s: s.clone(), t }; this.dirty = false; this.bayangKe = (this.bayangKe || 0) + 1; return true;
  }
  jalanJejak(t, cam, d) { for (const j of this.jejak) { const on = d < 2600 && Math.hypot(j.o[0] - cam.x, j.o[1] - cam.z) < 2400; j.k.mesh.visible = on; if (!on) continue; const u = (t * j.fps) % (j.len - 1), a = Math.floor(u), f = u - a, D = j.d, m = j.m, end = Math.min(1, Math.min(u, j.len - 1 - u) / 1.5); for (let i = 0; i < m; i++) { const p = (a * m + i) * 4, q = p + m * 4; let r0 = D[p + 3], r1 = D[q + 3]; if (r1 - r0 > 16384) r1 -= 32767; if (r0 - r1 > 16384) r1 += 32767; j.k.tulis(i, j.o[0] + (D[p] + (D[q] - D[p]) * f) * j.sc, (D[p + 1] + (D[q + 1] - D[p + 1]) * f) / 50, j.o[1] + (D[p + 2] + (D[q + 2] - D[p + 2]) * f) * j.sc, (r0 + (r1 - r0) * f) / 32767 * 6.28318, j.s[i] * end); if (j.jauh) { const w0 = j.jauh[a * m + i], w1 = j.jauh[(a + 1) * m + i], v = (w1 - w0) * j.fps, G = j.k.gerak, g = v > 2.2 ? 2 : 1; G[i * 2] = (w0 + (w1 - w0) * f) / sepasang(g, Math.max(0.6, v)) * 6.28318 % 6.28318; G[i * 2 + 1] = Math.min(g, v * 2.5); } } j.k.kirim(true); j.k.mesh.visible = true; } }

  /** Chooses what this camera sees and draws it. In a directed shot of giants (`hemat`) the lens blurs the distance, so trees turn simple sooner. */
  gambar(cam, pusat, target = null, kotak = null, k = 1) {
    U.uDekat.value = 1 / k; const Q = this.mutu, pohon = this.hemat ? 220 : Q.pohon, utama = !kotak && !target, rapat = rapatan(target ? target.height : (kotak ? kotak[3] : this.h) * this.r.getPixelRatio(), cam.fov, k), gaya = this.gaya && utama, lensa = utama && this.lensa?.kuat > 0.01; if (gaya || lensa) target = this.sasaranGaya(); cam.updateMatrixWorld(); this.frustum.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); U.uSunV.value.copy(U.uSun.value).transformDirection(cam.matrixWorldInverse); pantulTanah(); uEye.value.copy(cam.position); U.uMata.value.copy(cam.position); U.uFogD.value = Math.min(this.kabutKini || this.kabut, 1 / (pusat.d * 4.5)); MAT.langit.uniforms.uInv.value.copy(new THREE.Matrix4().extractRotation(cam.matrixWorld)).multiply(cam.projectionMatrixInverse); let shown = 0;
    for (const m of this.datar || []) m.visible = this.frustum.intersectsBox(m.userData.box);
    for (const t of this.petak.values()) { if (t.state !== 2) continue; const on = this.frustum.intersectsBox(t.box), d = on ? t.box.distanceToPoint(cam.position) / k : 1e9; shown += on; const utuh = U.uRusak.value < 0.5, jauh = d > 1500, e = on && utuh && !this.penuh ? tingkatJauh(rapat / d / Q.kasar, utama ? t.tk : 0) : 0; if (utama) t.tk = e; if (on) potong(t, e); if (t.kasar) t.kasar.visible = on && e > 0; for (const l in t.m) for (const m of t.m[l]) { m.visible = on && m.userData.isi !== 0 && (l === 'kabel' ? d < 240 : l !== 'kecil' || d < (this.hemat ? 600 : 1000) * Q.kecil); const satu = utuh && l === 'bangunan'; m.material = jauh ? satu ? MAT.jauhL : MAT.jauh : satu ? MAT.kotaL : MAT.kota; const q = m.userData.dalam; if (q) { q.visible = m.visible && d < this.dahulu; q.material = satu ? MAT.dalamL : MAT.dalam; } } t.dekatPohon = d < pohon; if (t.rimba) t.rimba.visible = on && !t.dekatPohon && d < 7000; for (const v of t.tanam) { const near = t.dekatPohon; if (v.pohon) continue; v.dekat[0].visible = on && (v.parkir ? d < (v.jauh ? 90 : 420) : v.jauh ? near : d < 1500 || v.tri > 20000); if (v.jauh) v.jauh[0].visible = on && (v.parkir ? d >= 90 && d < 420 : !near && d < 7000); } for (const s of t.r || []) { const e = on && this.frustum.intersectsBox(s.box) ? s.box.distanceToPoint(cam.position) / k * (this.hemat ? 1.8 : 1) / Q.rinci : 1e9, n = s.n[e < RINCI[2] ? 2 : e < RINCI[1] ? 1 : 0]; s.m.visible = e < RINCI[0] && n > 0; s.g.instanceCount = n; } }
    this.hutan.pilih(cam, this.frustum, k, pohon, this.hutan.siap !== this.siap); this.hutan.siap = this.siap;
    if (kotak) { const [x, y, w, h] = kotak, b = this.h - y - h; this.r.setViewport(x, b, w, h); this.r.setScissor(x, b, w, h); this.r.setScissorTest(true); } // a second view inside the page, such as a junction camera
    this.r.setRenderTarget(target); this.r.clear(true, true, false); this.r.render(this.scene, cam); if (target) this.r.setRenderTarget(null); if (lensa) { const R = this.rt; if (gaya) { this.rt2 ||= new THREE.WebGLRenderTarget(R.width, R.height, { depthBuffer: false, generateMipmaps: false }); this.lukis(cam, this.rt2); } this.lensa.lukis(this.r, cam, (gaya ? this.rt2 : R).texture, R.depthTexture, R.width, R.height); } else if (gaya) this.lukis(cam); if (kotak) { this.r.setScissorTest(false); this.r.setViewport(0, 0, this.w, this.h); } else this.tampak = shown;
  }
}
const ABU = new THREE.Color(0.2, 0.19, 0.185);
const lin2s = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
