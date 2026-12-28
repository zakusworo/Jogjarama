/** Outlines of vehicles and people: turned boxes { x, z, ux, uz, len, lb }. */

/** A plain copy with the same fields every time, which is quicker to read than many kinds of objects. */
export const kotak = q => ({ x: q.x, y: q.y || 0, z: q.z, ux: q.ux ?? 1, uz: q.uz || 0, len: q.len || 0, lb: q.lb || (q.orang ? 0.6 : 2.4), v: q.v || 0, orang: q.orang || null, minta: false, izin: null, e: null, hal: null, merah: false });

/** Overlap of two boxes: the way out from a to b as { nx, nz, d }, or null. */
export function sentuh(a, b) {
  const dx = b.x - a.x, dz = b.z - a.z; let o = null; for (const q of [a, b]) for (const [nx, nz] of [[q.ux, q.uz], [-q.uz, q.ux]]) { const r = p => Math.abs(p.ux * nx + p.uz * nz) * p.len / 2 + Math.abs(p.ux * nz - p.uz * nx) * p.lb / 2, s = dx * nx + dz * nz, d = r(a) + r(b) - Math.abs(s); if (d <= 0) return null; if (!o || d < o.d) { const m = s < 0 ? -1 : 1; o = { nx: nx * m, nz: nz * m, d }; } } return o;
}
/** Do they touch? The same test without the way out, for the many questions of every step. p and l widen a by so many metres in all. */
export function kena(a, b, p = 0, l = 0) {
  const dx = b.x - a.x, dz = b.z - a.z, al = (a.len + p) / 2, aw = (a.lb + l) / 2, bl = b.len / 2, bw = b.lb / 2, R = al + aw + bl + bw; if (dx > R || dx < -R || dz > R || dz < -R) return false;
  const c = Math.abs(a.ux * b.ux + a.uz * b.uz), s = Math.abs(a.ux * b.uz - a.uz * b.ux);
  return Math.abs(dx * a.ux + dz * a.uz) < al + c * bl + s * bw && Math.abs(dx * a.uz - dz * a.ux) < aw + s * bl + c * bw && Math.abs(dx * b.ux + dz * b.uz) < bl + c * al + s * aw && Math.abs(dx * b.uz - dz * b.ux) < bw + s * al + c * aw;
}
