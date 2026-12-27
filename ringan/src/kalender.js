import { pasaran } from './jadwal.js';

/**
 * Celebrations of Yogyakarta and the days on which they show themselves on the map. Pure functions, so Node can test
 * them. Moving dates of 2026 and 2027 follow the joint decree of three ministers on public holidays, those of 2028 are estimates; other dates and all
 * hours are explained in docs/research/yogya-celebrations.md. The scenes are simulated and stand in perayaan.js.
 */
const HARI = 864e5, WIB = 7 * 36e5;
/** Days since 1 January 1970 in Yogyakarta. */
export const hariIni = ms => Math.floor((ms + WIB) / HARI);
export const hariDari = teks => Math.round(Date.parse(`${teks}T00:00:00Z`) / HARI);
export const teksHari = h => new Date(h * HARI).toISOString().slice(0, 10);
/** Moment of an hour of such a day. */
export const saatHari = (h, detik = 0) => h * HARI - WIB + detik * 1000;
/** Days that the date field accepts. No decree fixes the moving dates from TAKSIR on; they are estimates. */
export const BATAS = ['2026-01-01', '2028-12-31'], TAKSIR = '2028-01-01';

const pasar = (h, a, b) => { const q = pasaran(saatHari(h)); return q.d === a && q.p === b; }, KLIWON = 4;
/**
 * id; pada: days as 'MM-DD' of every year, full dates, or [first, last]; atau `uji` for a rule; jam: from and to, more than 24
 * runs into the next day; di: maps with a scene; lihat: [map, hour to start at]; hias: decoration only, not a celebration of its own;
 * tutup: streets without motor vehicles meanwhile; tiap: word for how often something ordinary comes back.
 */
const MAL = 'Malioboro|Margo Mulyo|Margomulyo|Ahmad Yani|Jenderal Ahmad Yani';
export const RAYA = [
  { id: 'natal', pada: ['12-24', '12-25'], jam: [5, 24], di: ['kota'], lihat: 19 },
  { id: 'pohon', pada: [['12-16', '12-31'], ['01-01', '01-06']], jam: [0, 24], di: ['kota'], lihat: 18.8, hias: true },
  { id: 'tahunBaru', pada: ['12-31'], jam: [19, 24.75], di: ['kota'], lihat: 23.985, tutup: `${MAL}|Panembahan Senopati|KH Ahmad Dahlan|Kyai Haji Ahmad Dahlan` },
  { id: 'ramadan', pada: [['2026-02-18', '2026-03-19'], ['2027-02-08', '2027-03-08'], ['2028-01-28', '2028-02-24']], jam: [15.5, 19], di: ['kota'], lihat: 17.1, tutup: 'Jogokaryan' },
  { id: 'imlek', pada: [['2026-02-17', '2026-03-03'], ['2027-02-06', '2027-02-20'], ['2028-01-26', '2028-02-09']], jam: [9, 23], di: ['kota'], lihat: 18.6, tutup: 'Ketandan.*' },
  { id: 'ogoh', pada: ['2026-03-18', '2027-03-07', '2028-03-25'], jam: [15, 22], di: ['prambanan'], lihat: 16.524 },
  { id: 'takbiran', pada: ['2026-03-20', '2027-03-09', '2028-02-25'], jam: [18.5, 24], di: ['kota'], lihat: 19.5, tutup: 'Alun Alun Utara|Alun-Alun Utara|Kauman' },
  { id: 'sekaten', pada: [['2026-08-20', '2026-08-25'], ['2027-08-09', '2027-08-14'], ['2028-07-28', '2028-08-02']], jam: [8, 23], di: ['kota'], lihat: 20.4 },
  { id: 'grebeg', pada: ['2026-03-21', '2026-05-27', '2026-08-26', '2027-03-10', '2027-05-17', '2027-08-15', '2028-02-26', '2028-05-05', '2028-08-03'], jam: [9, 12], di: ['kota'], lihat: 9.27 },
  { id: 'paskah', pada: ['2026-04-05', '2027-03-28', '2028-04-16'], jam: [5.5, 18], di: ['kota'], lihat: 7.5 },
  { id: 'waisak', pada: ['2026-05-31', '2027-05-20', '2028-05-09'], jam: [18.5, 24], di: ['prambanan', 'kalasan'], lihat: 19.5 },
  { id: 'suro', pada: ['2026-06-16', '2027-06-05', '2028-05-24'], jam: [24, 27], di: ['kota'], lihat: 24.73, tutup: 'Musikanan|Alun Alun Utara|Kauman|Haji Agus Salim|K\\. Haji Wakhid Hasyim|M\\. T\\. Haryono|Mayor Jenderal Sutoyo|Kolonel Sugiono|Brigadir Jenderal Katamso|Ibu Ruswo' },
  { id: 'layang', pada: [['2026-07-11', '2026-07-12'], ['2027-07-10', '2027-07-11'], ['2028-07-08', '2028-07-09']], jam: [8, 17.7], di: ['parangtritis'], lihat: 10 },
  { id: 'merdeka', pada: ['08-17'], jam: [7, 18], di: ['kota'], lihat: 9 },
  { id: 'umbul', pada: [['08-01', '08-31']], jam: [0, 24], di: ['kota'], lihat: 9, hias: true },
  { id: 'wayang', pada: ['10-07'], jam: [19, 23], di: ['kota'], lihat: 19.6, tutup: `${MAL}|Panembahan Senopati` },
  { id: 'hantu', uji: h => pasar(h, 4, KLIWON - 1), jam: [21, 28], di: ['kota'], lihat: 22 },
  { id: 'jemparingan', uji: h => pasar(h, 2, KLIWON - 1), jam: [15, 17.5], di: ['kota'], lihat: 15.6 },
  { id: 'peziarah', uji: h => pasar(h, 4, KLIWON - 1) || pasar(h, 1, KLIWON - 1), jam: [20, 28], di: ['parangtritis'], lihat: 21 },
  { id: 'odong', uji: () => true, jam: [18.3, 23.7], di: ['kota'], lihat: 19.5, tiap: 'tiapMalam' },
  { id: 'jumatan', uji: h => pasaran(saatHari(h)).d === 5, jam: [11.2, 12.8], di: ['kota'], lihat: 11.7, tiap: 'tiapJumat' },
  { id: 'misa', uji: h => pasaran(saatHari(h)).d === 0, jam: [5.4, 18], di: ['kota'], lihat: 8.3, tiap: 'tiapMinggu' },
];
export const raya = id => RAYA.find(r => r.id === id);

const cocok = (p, h, t = teksHari(h)) => { const [a, b] = Array.isArray(p) ? p : [p, p]; return a.length > 5 ? t >= a && t <= b : t.slice(5) >= a && t.slice(5) <= b; };
/** Does the celebration start on this day? */
export const mulaiPada = (r, h) => (r.uji ? r.uji(h) : r.pada.some(p => cocok(p, h)));
/** Celebrations at an hour of a day, on one map or on all. Hours after midnight belong to the evening before. */
export const rayaPada = (h, jam, map = null) => RAYA.filter(r => (!map || r.di.includes(map)) && [0, 1].some(k => jam + k * 24 >= r.jam[0] && jam + k * 24 < r.jam[1] && mulaiPada(r, h - k)));
/** Celebrations that begin on this day, without decorations and what happens every evening. */
export const rayaHari = (h, map = null) => RAYA.filter(r => !r.hias && !r.tiap && (!map || r.di.includes(map)) && mulaiPada(r, h));
/** Is this date of the celebration only an estimate? Fixed days and days of the Javanese week are not. */
export const taksiran = (r, h) => !!r.pada && teksHari(h) >= TAKSIR && r.pada.some(p => [p].flat()[0].length > 5);
/** The next day on which it begins, from day h on; null if none is known. */
export function berikut(r, h) { for (let i = 0; i < 1096; i++) if (mulaiPada(r, h + i)) return h + i; return null; }
/** Streets closed for the celebrations that are on, as one pattern, or null. */
export function tutupJalan(L) { const p = L.map(r => r.tutup).filter(Boolean).join('|'); return p ? new RegExp(`^Jalan (${p})$`) : null; }
