/** Rules of the robot battle: who fights whom and how it may end. */

/** Opponents of the robot and how tall it is built against each. */
export const LAWAN = { kaiju: { jenis: 'kaiju', H: 74 }, kaijuTitan: { jenis: 'kaiju', H: 146 }, naga: { jenis: 'kaiju', H: 128 }, baja: { jenis: 'kaiju', H: 85 }, yuyu: { jenis: 'kaiju', H: 70, tanpa: ['hangus'] }, colossus: { jenis: 'tripod', H: 172 }, titan: { jenis: 'tripod', H: 386 }, scouts: { jenis: 'piring', H: 62 }, mothership: { jenis: 'induk', H: 150 } };
/** Robots to choose from: model file, colour of light and beam, and the colours of the smoke behind trunk, left arm, right arm, left leg and right leg. The word for its weapon is `s-<id>` in bahasa.js. */
export const ROBOT = { jagabaya: { nama: 'Jagabaya', model: 'robot', rgb: [0.5, 0.85, 1], sinar: 0x5fc8ff, garis: 0x9fe4ff, asap: [0, 1, 2, 3, 4] }, rimbaraya: { nama: 'Rimbaraya', model: 'rimbaraya', rgb: [1, 0.78, 0.36], sinar: 0xffb43c, garis: 0xffdc9a, asap: [4, 1, 0, 3, 3] } };
export const pilihRobot = (v, acak = Math.random) => { const L = Object.keys(ROBOT); return L.includes(v) ? v : v === 'acak' ? L[Math.min(L.length - 1, Math.floor(acak() * L.length))] : L[0]; };
/** Endings: who wins, and which opponents can play it. Each is a method `a_name` of Laga in laga.js. */
export const AKHIR = {
  tebasan: { h: 'menang' }, sinarDada: { h: 'menang' }, tendangan: { h: 'menang' }, kerisTerbang: { h: 'menang' }, lemparan: { h: 'menang', l: ['kaiju', 'tripod', 'piring'] }, damai: { h: 'menang' }, kabur: { h: 'menang' },
  dayaHabis: { h: 'kalah' }, meledak: { h: 'kalah' }, cerai: { h: 'kalah' }, hangus: { h: 'kalah', l: ['kaiju', 'tripod', 'induk'] }, terlempar: { h: 'kalah', l: ['kaiju', 'tripod'] }, kepala: { h: 'kalah', l: ['kaiju'] }, diculik: { h: 'kalah', l: ['piring', 'induk'] },
  rubuhBersama: { h: 'seri' }, keLangit: { h: 'seri' }, gencatan: { h: 'seri' },
};
export const HASIL = ['acak', 'menang', 'kalah', 'seri'];
export const cocok = (akhir, lawan) => (!AKHIR[akhir].l || AKHIR[akhir].l.includes(LAWAN[lawan].jenis)) && !LAWAN[lawan].tanpa?.includes(akhir);
/** Picks an ending. `sudah` lists the endings seen so far, the latest last: new ones come first, and never the same twice in a row. */
export function pilihAkhir(lawan, hasil, sudah = [], acak = Math.random) {
  if (hasil === 'acak' || !HASIL.includes(hasil)) { const r = acak(); hasil = r < 0.45 ? 'menang' : r < 0.85 ? 'kalah' : 'seri'; } const L = Object.keys(AKHIR).filter(k => AKHIR[k].h === hasil && cocok(k, lawan)), baru = L.filter(k => !sudah.includes(k)), lain = L.filter(k => k !== sudah.at(-1)), D = baru.length ? baru : lain.length ? lain : L; return D[Math.min(D.length - 1, Math.floor(acak() * D.length))];
}
