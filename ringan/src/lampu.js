import * as THREE from 'three';
import { U } from './bahan.js';

/** Metres per cell of the light map. */
const KASAR = 8;

/** How bright a street is at night, 0 to 1, by its width: lanes of a kampung have a bulb here and there, wide streets have tall lamps. */
export const terangJalan = w => Math.min(1, 0.4 + Math.max(0, w - 3) * 0.08);

/**
 * Light of the street lamps over the whole map, one value for each 8 m, made once from the street graph. The shaders read
 * it at night, a few metres in front of a wall, so a front that faces a street is lit and the back of the house is not.
 * No lamp is surveyed: the brightness follows from the width of the street. The second value of a cell is the floodlight on
 * the sights of the city, which also reaches their roofs. That they are all lit is a guess.
 */
export function petaLampu(lalin, slab, sorot = []) {
  const [X0, Z0, X1, Z1] = slab, w = Math.ceil((X1 - X0) / KASAR), h = Math.ceil((Z1 - Z0) / KASAR), L = new Uint8Array(w * h * 2), tutup = (d, r) => Math.min(1, Math.max(0, (r - d) / KASAR + 0.5));
  for (const e of lalin.E) { const t = terangJalan(e.w) * 255, r1 = e.w / 2 + 3.5, r2 = e.w / 2 + 8, m = r2 + KASAR / 2, P = e.P; for (let k = 2; k < P.length; k += 2) { /* a bright strip on the street and a dim one beside it, by the distance of each cell to the piece of street */
    const ax = P[k - 2], az = P[k - 1], ux = P[k] - ax, uz = P[k + 1] - az, q = ux * ux + uz * uz || 1, i0 = Math.max(0, Math.floor((Math.min(ax, P[k]) - m - X0) / KASAR)), i1 = Math.min(w - 1, Math.floor((Math.max(ax, P[k]) + m - X0) / KASAR)), j0 = Math.max(0, Math.floor((Math.min(az, P[k + 1]) - m - Z0) / KASAR)), j1 = Math.min(h - 1, Math.floor((Math.max(az, P[k + 1]) + m - Z0) / KASAR));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X0 + (i + 0.5) * KASAR - ax, z = Z0 + (j + 0.5) * KASAR - az, f = Math.min(1, Math.max(0, (x * ux + z * uz) / q)), d = Math.hypot(x - ux * f, z - uz * f), v = t * (0.65 * tutup(d, r1) + 0.35 * tutup(d, r2)), n = (j * w + i) * 2; if (v > L[n]) L[n] = v; } } }
  for (const [x, z, r] of sorot) { const n = Math.ceil(r / KASAR) + 1, u = (x - X0) / KASAR - 0.5, v = (z - Z0) / KASAR - 0.5; for (let j = Math.max(0, Math.floor(v - n)); j <= Math.min(h - 1, v + n); j++) for (let i = Math.max(0, Math.floor(u - n)); i <= Math.min(w - 1, u + n); i++) { const k = 1 - THREE.MathUtils.smoothstep(Math.hypot(i - u, j - v) * KASAR, r * 0.45, r), q = (j * w + i) * 2 + 1; L[q] = Math.max(L[q], k * 255); } }
  const t = new THREE.DataTexture(L, w, h, THREE.RGFormat); t.unpackAlignment = 1;  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uCahaya.value?.dispose(); U.uCahaya.value = t; U.uCahayaB.value.set(X0, Z0, 1 / (w * KASAR), 1 / (h * KASAR)); return t;
}
