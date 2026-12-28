/**
 * Sound of the city. What each place sounds like is in tempat-suara.js. Recordings and the synthesised loops of
 * ringan/bake/suara.mjs are listed in public/audio/CREDITS.md; crickets and explosions are made here. Nothing is loaded
 * before the visitor turns the sound on, and a loop that has been silent for a while is let go again.
 */
import { pasaran } from './jadwal.js';
import { TEMPAT_SUARA, deruJalan, racik, waktuSalat } from './tempat-suara.js';

const REKAMAN = { pasar: 'reg_market', jalan: 'reg_street_indo', ramai: 'reg_city_traffic', hujan: 'rain_light', badai: 'rain_storm', burung: 'reg_park_birds', kereta: 'train_rail_indo', heli: 'heli_light', peron: 'train_station_amb' }, GUNTUR = [0, 1, 2, 3, 4].map(i => `thunder_${i}.mp3`);
/** Sounds that come once in a while: files, shortest and longest pause in seconds. */
const SESEKALI = { pengumuman: [['station_pa_indo.mp3'], 70, 130], pesawat: [['jet_flyby_a.mp3', 'jet_flyby_b.mp3'], 60, 140] }, MANUSIA = ['gumam', 'pasar', 'angklung', 'gamelan-keraton', 'gamelan-ramayana', 'perak', 'sapu', 'genta'];
export const berkasSuara = k => (SESEKALI[k] ? SESEKALI[k][0] : [REKAMAN[k] ? `${REKAMAN[k]}.mp3` : `jogja/${k}.mp3`]);

export class Suara {
  constructor(app) { this.app = app; this.on = false; this.buf = new Map(); this.lapis = {}; this.gagal = 0; this.nanti = {}; this.dengar = []; this.jamLalu = null; this.salat = waktuSalat(Date.now()); this.daftar = this.cari(app.peta); }
  /** Finds the places of the table on this map, by name or by a point. */
  cari(P) { const o = [], T = TEMPAT_SUARA[P.map] || {}; for (const [n, q] of Object.entries(T)) { const a = P.tempat.find(t => t[0] === n), b = a ? null : P.bangunan.find(t => t[0] === n), c = a || b ? null : P.area.find(t => t[0] === n), [x, z] = a ? [a[1], a[2]] : b || c ? [(b || c)[2], (b || c)[3]] : []; if (x === undefined) console.warn(`no place for the sound of ${n}`); else o.push({ ...q, n, x, z }); } return o; }
  /** The prayer times follow the date. */
  hari() { this.salat = waktuSalat(this.app.saat); }
  async nyala(v) {
    this.on = v; if (!v) { this.dengar = []; this.utama?.gain.setTargetAtTime(0, this.c.currentTime, 0.15); setTimeout(() => this.tidur(), 700); return; }
    this.buat(); await this.c.resume(); this.utama.gain.setTargetAtTime(0.8, this.c.currentTime, 0.4);
  }
  tidur() { if (!this.on && !this.tahan) this.c?.suspend(); }
  /** The battle music has ended; without the city sound nothing needs the sound system. */
  lepas() { if (this.app.bencana.laga) return; this.tahan = false; this.tidur(); }
  buat() {
    if (!this.c) { const c = this.c = new AudioContext(); this.utama = c.createGain(); this.utama.gain.value = 0; const k = this.kompres = c.createDynamicsCompressor(); this.utama.connect(k).connect(c.destination); this.alam = c.createGain(); this.alam.gain.value = 1.9; this.alam.connect(this.utama); const n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * 0.985 + (Math.random() * 2 - 1) * 0.06; d[i] = b * 3; } this.desau = n; this.jangkrik(); }
    return this.c;
  }
  muat(f) { if (!this.buf.has(f)) this.buf.set(f, fetch(`./audio/${f}`).then(r => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.arrayBuffer(); }).then(a => this.c.decodeAudioData(a)).catch(e => { this.gagal++; console.warn(e.message); return null; })); return this.buf.get(f); }
  /** Keeps a loop at a level and a speed. It is fetched when first heard and let go after half a minute of silence. */
  lapisan(k, v, laju = 1) {
    const t = this.c.currentTime; let l = this.lapis[k]; if (!l) { if (v < 0.01) return; l = this.lapis[k] = { g: this.c.createGain(), diam: t, laju }; l.g.gain.value = 0; l.g.connect(this.alam); const f = berkasSuara(k)[0]; this.muat(f).then(b => { if (!b || this.lapis[k] !== l) return; const s = l.s = this.c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = l.laju; s.connect(l.g); s.start(0, Math.random() * b.duration); }); }
    if (v > 0.004) l.diam = t; else if (t - l.diam > 30) { l.s?.stop(); l.g.disconnect(); delete this.lapis[k]; this.buf.delete(berkasSuara(k)[0]); return; } l.v = v; if (Math.abs(l.laju - laju) > 0.01) { l.laju = laju; l.s?.playbackRate.setTargetAtTime(laju, t, 0.8); } l.g.gain.setTargetAtTime(v, t, 0.5);
  }
  async sekali(f, v, laju = 1) { const b = await this.muat(f); if (!b || !this.on) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; s.playbackRate.value = laju; g.gain.value = v; s.connect(g).connect(this.alam); s.start(); }
  jangkrik() { const c = this.c, o = c.createOscillator(), m = c.createOscillator(), g = c.createGain(), h = c.createGain(); o.frequency.value = 4300; m.type = 'square'; m.frequency.value = 17; h.gain.value = 0.5; m.connect(h).connect(g.gain); g.gain.value = 0.5; this.serangga = c.createGain(); this.serangga.gain.value = 0; o.connect(g).connect(this.serangga).connect(this.alam); o.start(); m.start(); }
  /** Levels of all loops for the place under the camera, its height, the hour, the weather and what is going on. */
  adon() {
    const { K, detik, armada, cuacaKini: c, lalin, bencana } = this.app, n = K.now, h = detik / 3600, dekat = Math.max(0, 1 - n.d / 1700), malam = h < 5 || h > 18.3 ? 1 : 0, basah = c === 'hujan' ? 0.35 : c === 'badai' ? 0.08 : 1, gawat = bencana.aktif ? 0 : 1;
    const { s, redam } = racik(this.daftar, n.x, n.z, h, pasaran(this.app.saat).d, n.d), o = {}, tempat = Math.min(1, Object.values(s).reduce((a, q) => a + q[0], 0) * 1.6), deru = deruJalan(lalin.A, n.x, n.z, Math.min(220, n.d * 0.4)) * (1 - redam) * dekat;
    for (const k in s) o[k] = [s[k][0] * (MANUSIA.includes(k) ? basah * gawat : 1) * (/burung|perkutut|serangga|ayam/.test(k) ? basah * gawat : 1), s[k][1]];
    o.jalan = [0.34 * Math.min(1, deru * 1.5), 1]; o.ramai = [0.26 * Math.max(0, deru - 0.45) / 0.55, 1]; const naik = (k, v) => { if (v > (o[k]?.[0] || 0)) o[k] = [v, o[k]?.[1] || 1]; };
    if (!malam) naik('burung', 0.1 * dekat * (1 - deru) * (1 - tempat) * basah * gawat); if (h > 4.4 && h < 6.6 && this.app.peta.bangunan.length) naik('ayam', 0.14 * dekat * (1 - redam) * basah * gawat); naik('angin', 0.16 * Math.min(1, Math.max(0, n.d - 1100) / 1800)); o.hujan = [c === 'hujan' ? 0.42 : 0, 1]; o.badai = [c === 'badai' ? 0.62 : 0, 1];
    let ka = 0, an = 0, va = 0; for (const b of armada.ka) if (b.dalam && b.v > 1) ka = Math.max(ka, 1 - Math.hypot(b.x - n.x, b.z - n.z) / 380); for (const b of lalin.A) if (b.j === 'andong' && b.v > 0.4) { const v = 1 / (1 + ((b.x - n.x) ** 2 + (b.z - n.z) ** 2 + (n.d * 0.35) ** 2) / 1500); if (v > an) { an = v; va = b.v; } } o.kereta = [Math.max(0, ka) * dekat * 0.6, 1]; naik('andong', an * 0.4); if (an * 0.4 >= (o.andong?.[0] || 1)) o.andong[1] = Math.min(1.2, Math.max(0.8, va / 3.2));
    for (const [k, v] of this.app.raya?.suara() || []) naik(k, v * (/gumam|gamelan/.test(k) ? basah : 1));
    const he = this.app.udara?.heli; o.heli = [he?.on ? Math.max(0, 1 - Math.hypot(he.x - n.x, he.z - n.z) / 1500) * 0.45 : 0, 1]; return { o, malam, serangga: malam * dekat * 0.01 * (1 - deru * 0.8) * (1 - Math.min(1, tempat)) * basah };
  }
  segar() {
    if (!this.on || !this.c) return; const t = this.c.currentTime, { o, serangga } = this.adon(), n = this.app.K.now, h = this.app.detik / 3600; for (const k in this.lapis) if (!o[k]) o[k] = [0, this.lapis[k].laju];
    for (const k in o) if (!SESEKALI[k]) this.lapisan(k, o[k][0], o[k][1]); this.serangga.gain.setTargetAtTime(serangga, t, 0.6);
    for (const k in SESEKALI) { const v = o[k]?.[0] || 0, [F, a, b] = SESEKALI[k]; if (v < 0.03) { delete this.nanti[k]; continue; } this.nanti[k] ??= t + 2 + Math.random() * 6; if (t > this.nanti[k]) { this.sekali(F[Math.floor(Math.random() * F.length)], v, 0.96 + Math.random() * 0.08); this.nanti[k] = t + a + Math.random() * (b - a); } }
    const j = this.jamLalu; this.jamLalu = h; if (j !== null && h > j && h - j < 0.4) for (const P of this.daftar) if (P.bedug && this.salat.some(q => j < q && h >= q)) { const w = Math.max(0, 1 - Math.hypot(P.x - n.x, P.z - n.z) / 420) * Math.max(0, 1 - n.d / 1400); if (w > 0.05) this.sekali('jogja/bedug.mp3', P.bedug * w); }
    const sirene = this.sirene(); this.dengar = Object.entries(o).filter(q => q[1][0] >= 0.035).sort((a, b) => b[1][0] - a[1][0]).map(q => q[0]); if (serangga > 0.003) this.dengar.push('jangkrik'); if (sirene > 0.02) this.dengar.push('sirene');
  }
  /** Filtered noise with a decay: blasts, footfalls, falling walls. */
  ledak(x, z, kuat = 1, lama = 2.5, f = 220) { if (!this.on || !this.c) return; const n = this.app.K.now, d = Math.hypot(x - n.x, z - n.z) + n.d * 0.6, v = kuat / (1 + d / 700), t = this.c.currentTime + Math.min(6, d / 900); if (v < 0.02) return; const s = this.c.createBufferSource(), q = this.c.createBiquadFilter(), g = this.c.createGain(); s.buffer = this.desau; s.loop = true; q.type = 'lowpass'; q.frequency.setValueAtTime(f * 5, t); q.frequency.exponentialRampToValueAtTime(Math.max(40, f * 0.4), t + lama); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(Math.min(1.6, v), t + 0.03); g.gain.exponentialRampToValueAtTime(1e-3, t + lama); s.connect(q).connect(g).connect(this.utama); s.start(t, Math.random()); s.stop(t + lama + 0.1); }
  /** A collision: a dull blow, and sheet metal and glass that ring for a moment. */
  tabrak(x, z, kuat = 0.6) { if (!this.on || !this.c) return; const n = this.app.K.now, d = Math.hypot(x - n.x, z - n.z) + n.d * 0.6, v = kuat * 0.5 / (1 + d / 90); if (v < 0.01) return; this.ledak(x, z, kuat * 0.7, 0.45, 420); const t = this.c.currentTime + 0.02; for (const [f, l] of [[620, 0.35], [1130, 0.28], [1870, 0.22], [3400, 0.5], [4900, 0.4]]) { const o = this.c.createOscillator(), g = this.c.createGain(); o.type = f < 2000 ? 'square' : 'sine'; o.frequency.value = f * (0.94 + Math.random() * 0.12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.16, t + 0.005); g.gain.exponentialRampToValueAtTime(1e-4, t + l); o.connect(g).connect(this.utama); o.start(t); o.stop(t + l + 0.02); } }
  /** Siren of the nearest ambulance on duty: one tone that rises and falls, made here. */
  sirene() { const n = this.app.K.now; let v = 0; for (const a of this.app.armada.celaka.A) if (a.sirene) v = Math.max(v, 0.16 / (1 + ((Math.hypot(a.x - n.x, a.z - n.z) + n.d * 0.35) / 110) ** 2)); const c = this.c, t = c.currentTime; if (!this.raungan) { if (v < 0.004) return; const o = c.createOscillator(), m = c.createOscillator(), h = c.createGain(), q = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 950; m.type = 'triangle'; m.frequency.value = 0.32; h.gain.value = 380; m.connect(h).connect(o.frequency); q.type = 'bandpass'; q.frequency.value = 1100; q.Q.value = 0.8; g.gain.value = 0; o.connect(q).connect(g).connect(this.utama); o.start(); m.start(); this.raungan = { o, m, g, diam: t }; } const r = this.raungan; r.g.gain.setTargetAtTime(v < 0.004 ? 0 : v, t, 0.25); if (v >= 0.004) r.diam = t; else if (t - r.diam > 5) { r.o.stop(); r.m.stop(); r.g.disconnect(); this.raungan = null; } return v; }
  /** Sleigh bells: a few high partials that ring for a moment. */
  gemerincing(v) { if (!this.on || !this.c || v < 0.004) return; const t = this.c.currentTime; for (const f of [3150, 4270, 5480, 6900]) { const o = this.c.createOscillator(), g = this.c.createGain(), a = f * (0.98 + Math.random() * 0.04); o.frequency.value = a; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 2600 / a, t + 0.004); g.gain.exponentialRampToValueAtTime(1e-4, t + 0.24); o.connect(g).connect(this.utama); o.start(t); o.stop(t + 0.26); } }
  dengung(f0, f1, lama, v = 0.2) { if (!this.on || !this.c) return; const t = this.c.currentTime, o = this.c.createOscillator(), g = this.c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + lama); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + lama * 0.3); g.gain.exponentialRampToValueAtTime(1e-3, t + lama); const q = this.c.createBiquadFilter(); q.frequency.value = 900; o.connect(q).connect(g).connect(this.utama); o.start(t); o.stop(t + lama); }
  async guntur(jeda, v = 1) { if (!this.on || !this.c) return; const b = await this.muat(GUNTUR[Math.floor(Math.random() * 5)]); if (!b) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(this.utama); s.start(this.c.currentTime + jeda); }
}
