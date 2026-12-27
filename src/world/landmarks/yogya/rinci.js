/**
 * Parts of a landmark that are drawn only near the camera: window frames, sills, glazing bars, ridge caps, tile edges,
 * louvres. Each part is one box, stored as a record of 24 bytes (see ringan/bake/rincian.mjs), so a landmark can carry
 * hundreds of them. The records wait in ctx.RINCI until ringan/bake/panggang.mjs sorts them into the tiles.
 * Colours are sRGB numbers. On an edge frame negative v points out of the building, as in ikon-sumbu.js.
 */
const cahaya = (hex, k) => [hex >> 16, hex >> 8 & 255, hex & 255].reduce((t, v) => t << 8 | Math.max(0, Math.min(255, Math.round(v * k))), 0);
const lurus = v => (v / 255) ** 2.2, bulat = v => Math.round(255 * Math.min(1, v) ** (1 / 2.2));
/** Colour of a cap or tile end next to a roof: F_KOTA (ringan/src/bahan.js) draws red clay and dark shingles lighter than their stored colour. */
const genting = (hex, k) => { const c = [hex >> 16, hex >> 8 & 255, hex & 255].map(lurus), m = (c[0] + c[1] + c[2]) / 3, t = m < 0.045 ? [0.08, 0.078, 0.08] : c[0] > c[1] * 1.7 ? [0.23, 0.105, 0.068] : c, f = m < 0.045 ? 0.85 : 0.62; return c.reduce((h, v, i) => h << 8 | bulat((v * (1 - f) + t[i] * f) * k), 0); };
const KUSEN = { warm: 0xe8e2d4, blue: 0xb9c0c4, grey: 0xa9afb2 }; // frame colour when the builder painted none behind the glass

export function rinciKit(ctx) {
  const D = ctx.RINCI ||= [];
  /** Box along P to Q (both [x, z]) from height y, `naik` higher at Q; reaches from o to d metres to the side `keluar`. */
  const tambah = (P, Q, y, naik, th, o, d, hex, turun, keluar) => {
    let l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); if (l < 0.012 || !Number.isFinite(l + y + naik) || y > 320 || y < -5) return;
    let ux = (Q[0] - P[0]) / l, uz = (Q[1] - P[1]) / l; if (-uz * keluar[0] + ux * keluar[1] < 0) { P = Q; ux = -ux; uz = -uz; y += naik; naik = -naik; }
    const m = Math.min(0, o); D.push([P[0] - uz * m, y, P[1] + ux * m, ux, uz, l, o - m, d - m, th, hex, turun, naik]); // a record holds no negative distance: move its start instead
  };
  const luar = f => [-f.v[0], -f.v[1]];
  /** Bar on a wall from u0 to u1, y to y + th, standing out from o to d metres. `turun` lowers its outer edge. */
  const lis = (f, u0, u1, y, th, o, d, hex, turun = 0) => tambah(f.P(u0, 0), f.P(u1, 0), y, 0, th, o, d, hex, turun, luar(f));
  /** The same, rising from (u0, y0) to (u1, y1). */
  const miring = (f, u0, y0, u1, y1, th, o, d, hex) => tambah(f.P(u0, 0), f.P(u1, 0), y0, y1 - y0, th, o, d, hex, 0, luar(f));
  /** Beam between two points [x, y, z], w wide and th high, its lower side on the line. */
  const balok = (A, B, w, th, hex) => {
    const l = Math.hypot(B[0] - A[0], B[2] - A[2]); if (l < 0.02) return; const n = [-(B[2] - A[2]) / l, (B[0] - A[0]) / l], g = p => [p[0] - n[0] * w / 2, p[2] - n[1] * w / 2];
    tambah(g(A), g(B), A[1], B[1] - A[1], th, 0, w, hex, 0, n);
  };
  /** Upright post on a point of the frame. */
  const tiang = (f, u, v, y, w, h, hex) => tambah(f.P(u - w / 2, 0), f.P(u + w / 2, 0), y, 0, h, -v - w / 2, -v + w / 2, hex, 0, luar(f));

  /** Frame, glazing bars and sill of a rectangular window whose glass lies v outside the wall (v < 0). */
  const jendela = (f, u, v, y, w, h, hex) => {
    if (w < 0.42 || h < 0.5) return; const g = -v, t = Math.max(0.055, Math.min(0.12, Math.min(w, h) * 0.06)), d = g + 0.06, a = u - w / 2, b = u + w / 2, o = Math.max(0, g - 0.03), n = Math.min(40, Math.max(1, Math.round(w / (h > 3 ? 1.5 : 0.95)))), m = h > 5 ? Math.min(12, Math.round(h / 1.9)) : h > 1.7 ? 2 : 1;
    lis(f, a - t, b + t, y + h - t * 0.3, t, 0, d + 0.03, hex); lis(f, a - t - 0.06, b + t + 0.06, y - 0.08, 0.08, 0, d + 0.1, hex, 0.02); // head and sill
    for (const q of [a - t, b]) lis(f, q, q + t, y, h, 0, d, hex);
    for (let i = 1; i < n; i++) lis(f, a + w * i / n - 0.022, a + w * i / n + 0.022, y, h, o, d - 0.02, hex);
    for (let i = 1; i < m; i++) { const q = m === 2 ? y + h * 0.68 : y + h * i / m; lis(f, a, b, q - 0.02, 0.045, o, d - 0.02, hex); }
  };
  /** The same for an opening with a curved head: `P(i)` gives [u, y] along the head, i = 0..N. */
  const lengkung = (f, u, v, y, w, h, P, N, hex) => {
    if (w < 0.42 || h < 0.3) return; const g = -v, d = g + 0.07, o = Math.max(0, g - 0.03), t = Math.max(0.06, Math.min(0.16, w * 0.07)), top = P(N / 2)[1];
    for (let i = 0; i < N; i++) { const [a, p] = P(i), [b, q] = P(i + 1); miring(f, a, p - t * 0.2, b, q - t * 0.2, Math.max(t, Math.abs(q - p) * 0.3), 0, d, hex); }
    for (const q of [u - w / 2 - t * 0.7, u + w / 2 - t * 0.3]) lis(f, q, q + t, y, h, 0, d, hex); lis(f, u - w / 2 - 0.14, u + w / 2 + 0.14, y - 0.08, 0.09, 0, d + 0.1, hex, 0.02);
    lis(f, u - 0.025, u + 0.025, y, top - y, o, d - 0.02, hex); lis(f, u - w / 2, u + w / 2, y + h - 0.025, 0.05, o, d - 0.02, hex); if (h > 2.2) lis(f, u - w / 2, u + w / 2, y + h * 0.48, 0.05, o, d - 0.02, hex);
  };
  /** Caps along the hips and ridge of a tiled roof. */
  const bubungan = (garis, hex, w = 0.28) => { for (const [A, B] of garis) balok([A[0], A[1] - 0.05, A[2]], [B[0], B[1] - 0.05, B[2]], w, 0.16, genting(hex, 1.3)); };
  /** Lower edge of a roof, seen from below as a row of tile ends. `n` points out of the roof. */
  const bibir = (A, B, n, hex) => tambah([A[0], A[2]], [B[0], B[2]], A[1] - 0.09, B[1] - A[1], 0.12, -0.12, 0.05, genting(hex, 0.7), 0, n);
  /** Tile ends along the whole outline of a roof at height y. */
  const tepi = (ring, y, hex) => { for (const e of ctx.edges(ring, 0.4)) bibir([e.a[0], y, e.a[1]], [e.b[0], y, e.b[1]], e.n, hex); };
  /** Slats of a closed shutter or louvred door of width w and height h on a wall. */
  const krepyak = (f, u, d, y, w, h, hex) => { const n = Math.min(14, Math.max(3, Math.round(h / 0.2))); for (let i = 0; i < n; i++) lis(f, u - w * 0.42, u + w * 0.42, y + h * (i + 0.35) / n, h / n * 0.45, d - 0.02, d + 0.045, hex, 0.03); };
  return { D, tambah, lis, miring, balok, tiang, jendela, lengkung, bubungan, bibir, tepi, krepyak, cahaya, KUSEN };
}
