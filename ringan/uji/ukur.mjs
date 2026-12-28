/**
 * Measures fixed views, one or more builds by turns: node ringan/uji/ukur.mjs [name=folder|url ...] [--sudut=a,b|semua] [--putaran=2] [--bingkai=90] [--foto=folder] [--json=file] [--lensa] [--tanpa-ukur]
 *   node ringan/uji/ukur.mjs lama=.cache/ukur/dasar baru=dist-ringan --foto=/tmp/foto
 * A folder is served here on a port of its own, and `code+files` puts two on top of each other: TANPA_PUBLIK=1 npx vite build -c ringan/vite.config.js ringan
 * builds the code alone, then baru=.cache/ukur/baru+ringan/public; without an argument dist-ringan is measured. Every build gets the same window, clock, date, weather and camera,
 * and the builds take turns in every round, because this kind of laptop slows down as it warms up.
 *
 * GPU time comes from EXT_disjoint_timer_query_webgl2, read some frames later and never waited for. The interval between frames is
 * the wall clock and includes the wait for the screen. Bytes of buffers are what the page asked for, not the memory of the card.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

/** Fixed views. cam: x, z, distance, yaw, pitch; without it the place `at` with its own angle. k: further words in the address. */
export const SUDUT = {
  atas: { map: 'kota', jam: 10, cam: [6375, 1700, 9000, 0.785, 0.95] },
  miring: { map: 'kota', jam: 16.5, cam: [5500, 1000, 4200, 0.4, 0.42] },
  tugu: { map: 'kota', jam: 12, at: 0, d: 260, p: 0.5 },
  tuguSore: { map: 'kota', jam: 17.3, at: 0, d: 260, p: 0.35, yaw: 2.2 },
  malioboro: { map: 'kota', jam: 9, at: 2, d: 130, p: 0.3 },
  malioboroMalam: { map: 'kota', jam: 19, at: 2, d: 130, p: 0.3 },
  kampung: { map: 'kota', jam: 9.5, cam: [5050, 1500, 170, 0.8, 0.5] },
  kotagede: { map: 'kota', jam: 9.5, at: 12, d: 220, p: 0.45 },
  stasiun: { map: 'kota', jam: 8, at: 1, d: 300, p: 0.5 },
  hujan: { map: 'kota', jam: 14, at: 3, d: 190, p: 0.4, k: { cuaca: 'hujan' } },
  badaiMalam: { map: 'kota', jam: 20, at: 3, d: 260, p: 0.4, k: { cuaca: 'badai' } },
  sejajar: { map: 'kota', jam: 9, at: 4, d: 700, p: 0.6, k: { sejajar: '' } },
  gang: { map: 'kota', jam: 9.5, cam: [3622, 634, 26, 4.34, 0.4] },
  jalan: { map: 'kota', jam: 9, at: 0, d: 32, p: 0.2 },
  langit: { map: 'kota', jam: 9.5, at: 0, d: 120, p: 0.07 },
  langitSore: { map: 'kota', jam: 17.2, cam: [5451, 60, 160, 4.71, 0.07] },
  bandara: { map: 'glagah', jam: 9, at: 1, d: 900, p: 0.4 },
  merapi: { map: 'merapi', jam: 7, at: 2, d: 1500, p: 0.3 },
  imogiri: { map: 'imogiri', jam: 8, at: 1, d: 300, p: 0.4 },
  baron: { map: 'baron', jam: 16, at: 0, d: 500, p: 0.35 },
  kelapa: { map: 'parangtritis', jam: 9, cam: [7937, 458, 34, 0.6, 0.12] },
  parangtritis: { map: 'parangtritis', jam: 17, at: 0, d: 600, p: 0.25 },
  prambanan: { map: 'prambanan', jam: 9, at: 0, d: 420, p: 0.4 },
};
const JENIS_BERKAS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
/** dir may name several folders, `code+files`: the first that has a file gives it. */
const layani = dir => new Promise(ok => { const akar = dir.split('+').map(d => path.resolve(d)), s = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), p = akar.map(d => path.join(d, u.endsWith('/') ? `${u}index.html` : u)).find((f, i) => f.startsWith(akar[i]) && fs.statSync(f, { throwIfNoEntry: false })?.isFile()); if (!p) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': JENIS_BERKAS[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0, '127.0.0.1', () => ok([`http://127.0.0.1:${s.address().port}/`, s])); });
const persen = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; }, bulat = (v, n = 2) => Math.round(v * 10 ** n) / 10 ** n;

/** Runs in the page: wraps one frame of the app in a timer query and gathers `n` frames. */
const rekam = n => new Promise(ok => {
  const { app, M } = window.__j, gl = M.r.getContext(), X = gl.getExtension('EXT_disjoint_timer_query_webgl2'), asli = Object.getPrototypeOf(app).bingkai, gpu = [], cpu = [], jeda = [], tunggu = []; let lalu = 0, i = 0, panggil = 0, tri = 0;
  const baca = () => { while (tunggu.length && gl.getQueryParameter(tunggu[0], gl.QUERY_RESULT_AVAILABLE)) { const q = tunggu.shift(); if (!gl.getParameter(X.GPU_DISJOINT_EXT)) gpu.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); } };
  app.bingkai = function ukur(t, dt) {
    if (i >= n) { if (X) baca(); if (tunggu.length && i++ < n + 120) { asli.call(app, t, dt); return; } delete app.bingkai; ok({ gpu, cpu, jeda, panggil: panggil / n, tri: tri / n }); return; }
    if (lalu) jeda.push(t - lalu); lalu = t; const q = X && gl.createQuery(); if (q) gl.beginQuery(X.TIME_ELAPSED_EXT, q); const a = performance.now(); asli.call(app, t, dt); cpu.push(performance.now() - a); if (q) { gl.endQuery(X.TIME_ELAPSED_EXT); tunggu.push(q); baca(); } panggil += M.r.info.render.calls; tri += M.r.info.render.triangles; i++;
  };
});

/** Runs in the page: bytes of all buffers in the scenes, each counted once. */
const ingatan = () => { const { M } = window.__j, S = new Set(); let n = 0; for (const s of [M.scene, M.gelap]) s.traverse(o => { if (o.geometry) for (const a of [o.geometry.index, ...Object.values(o.geometry.attributes)]) { const q = a && (a.data?.array || a.array); if (q && !S.has(q)) { S.add(q); n += q.byteLength; } } }); return { penyangga: n, geometri: M.r.info.memory.geometries, tekstur: M.r.info.memory.textures, unduh: M.bytes, gl: [M.r.domElement.width, M.r.domElement.height] }; };
/** Views measured without --sudut: they cover both ends of the cost, and two builds take about a minute. */
export const INTI = ['atas', 'miring', 'tugu', 'malioboro', 'malioboroMalam', 'kampung', 'hujan'];
/** Runs in the page: puts clock, weather, projection and camera of a view in place. */
const atur = ({ s, i }) => { const { app, P, K } = window.__j, a = P.tempat[s.at ?? 0], jarak = 900 / a[3] / (2 * Math.tan(Math.PI / 12)), [x, z, d, yaw, pitch] = s.cam || [a[1], a[2], s.d ?? jarak, s.yaw ?? a[4], s.p ?? 0.66]; app.lepas(); app.cuaca = s.k?.cuaca || 'cerah'; app.laju = 1; app.detik = s.jam * 3600; app.armada.tunda.clear(); app.cahaya(); K.rata = !!s.k && 'sejajar' in s.k; app.M.dirty = true; K.pergi({ x, z, d, yaw, pitch }, true); window.__sudut = i; };
/** True when the tiles, the wall parts around the camera and the shadow map have arrived. */
const tenang = () => { const { M, K } = window.__j, p = K.c.position; if (!M.semua || M.jalanR || M.dirty) return false; for (const t of M.petak.values()) if (t.nr && !t.r?.length && t.box.distanceToPoint(p) / K.k < 560 && (t.gagalR || 0) < 4) return false; return true; };

export async function ukur(sumber, { sudut = INTI, putaran = 2, bingkai = 90, foto = null, lensa = false, ukuran = [1440, 900], tanpaUkur = false, tambah = {} } = {}) {
  for (const v of sudut) if (!SUDUT[v]) throw new Error(`Unknown view ${v}. Known: ${Object.keys(SUDUT).join(', ')}`);
  const tutup = [], S = []; for (const [nama, q] of sumber) { if (/^https?:/.test(q)) S.push([nama, q]); else { const [url, s] = await layani(q); tutup.push(s); S.push([nama, url]); } }
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=gl-egl'] }), hasil = {}; if (foto) fs.mkdirSync(foto, { recursive: true });
  for (const map of new Set(sudut.map(v => SUDUT[v].map))) {
    const P = []; for (const [nama, url] of S) { // one after the other, so that the loading times can be compared
      const c = await b.newContext({ viewport: { width: ukuran[0], height: ukuran[1] } }), p = await c.newPage(), salah = []; p.on('pageerror', e => salah.push(e.message)); p.on('console', m => { if (m.type() === 'error') salah.push(m.text()); }); await p.goto(`${url}?${new URLSearchParams({ map, jam: 9, tanggal: '2026-06-16', polos: '', miniatur: lensa ? 1 : 0, mutu: 'tinggi', ...tambah })}`); await Promise.race([p.waitForFunction('window.__siap', null, { timeout: 40000 }), new Promise((_, no) => { p.once('pageerror', e => no(new Error(`${nama}: ${e.message}`))); })]); const muat = await p.evaluate(() => [window.__awal, window.__siap].map(Math.round)); await p.evaluate(() => { window.__j.app.bingkai = () => {}; }); P.push({ nama, p, c, salah, muat }); console.log(`${map.padEnd(15)} ${nama.padEnd(8)} first picture ${muat[0]} ms, all tiles ${muat[1]} ms`);
    }
    for (const v of sudut.filter(q => SUDUT[q].map === map)) {
      const R = hasil[v] = {}; for (const { nama, p, muat } of P) { await p.bringToFront(); await p.evaluate(() => { delete window.__j.app.bingkai; }); await p.evaluate(atur, { s: SUDUT[v], i: v }); await p.waitForTimeout(250); await p.waitForFunction(tenang, null, { timeout: 20000 }).catch(() => console.log(`${v} ${nama}: not everything arrived in 20 s`)); await p.waitForTimeout(450); if (foto) await p.screenshot({ path: path.join(foto, `${v}-${nama}.png`) }); await p.evaluate(() => { window.__j.app.bingkai = () => {}; }); R[nama] = { awal: muat[0], siap: muat[1], gpu: [], cpu: [], jeda: [] }; }
      if (tanpaUkur) continue;
      for (let i = 0; i < putaran; i++) for (const { nama, p } of i % 2 ? [...P].reverse() : P) { await p.bringToFront(); await p.evaluate(() => { delete window.__j.app.bingkai; }); await p.waitForTimeout(150); const r = await p.evaluate(rekam, bingkai); await p.evaluate(() => { window.__j.app.bingkai = () => {}; }); const o = R[nama]; o.gpu.push(...r.gpu); o.cpu.push(...r.cpu); o.jeda.push(...r.jeda); o.panggil = r.panggil; o.tri = r.tri; }
      for (const { nama, p, salah } of P) { const o = R[nama]; Object.assign(o, await p.evaluate(ingatan)); for (const k of ['gpu', 'cpu', 'jeda']) o[k] = { med: bulat(persen(o[k], 0.5)), p95: bulat(persen(o[k], 0.95)), n: o[k].length }; o.salah = [...salah]; console.log(`${v.padEnd(15)} ${nama.padEnd(8)} GPU ${String(o.gpu.med).padStart(6)} p95 ${String(o.gpu.p95).padStart(6)} | frame ${String(o.jeda.med).padStart(6)} p95 ${String(o.jeda.p95).padStart(6)} | CPU ${String(o.cpu.med).padStart(5)} | ${String(Math.round(o.panggil)).padStart(5)} calls ${(o.tri / 1e6).toFixed(2).padStart(5)} M tri | ${bulat(o.penyangga / 1e6, 0)} MB buffers, ${bulat(o.unduh / 1e6, 1)} MB files`); }
    }
    for (const { nama, c, salah } of P) { if (salah.length) console.log(`${map} ${nama}: ERRORS ${salah.slice(0, 2).join(' / ').slice(0, 600)}`); await c.close(); }
  }
  await b.close(); for (const s of tutup) s.close(); return hasil;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = process.argv.slice(2), op = k => arg.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3), sumber = arg.filter(a => !a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [path.basename(a), a] : [a.slice(0, i), a.slice(i + 1)]; });
  const h = await ukur(sumber.length ? sumber : [['kini', 'dist-ringan']], { ...(op('sudut') ? { sudut: op('sudut') === 'semua' ? Object.keys(SUDUT) : op('sudut').split(',') } : {}), putaran: +(op('putaran') || 2), bingkai: +(op('bingkai') || 90), foto: op('foto'), lensa: arg.includes('--lensa'), tanpaUkur: arg.includes('--tanpa-ukur'), tambah: Object.fromEntries(new URLSearchParams(op('alamat') || '')) }); if (op('json')) fs.writeFileSync(op('json'), JSON.stringify(h, null, 1));
}
