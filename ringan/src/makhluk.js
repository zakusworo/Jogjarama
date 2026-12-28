/**
 * The kaiju and what sets each apart: size and pace, eyes and glow, voice, mouths and breath. Body, motions and battle are
 * shared (petarung.js, kaiju.js, laga.js). `napas.gaya`: `api` fire, `zamrud` green fire, `sinar` a straight ray, `air` a
 * jet of water, which knocks down but does not burn. Mouths are places from a joint, in heights; the first one leads.
 */
const badan = o => Object.freeze({ roam: 'kaiju', count: 1, crater: 0, ...o }), API = { gaya: 'api', rgb: [1, 0.7, 0.4], panas: true };
export const MAKHLUK = {
  kaiju: { warna: [1, 1, 1], nyala: 2.6, suara: 1, napas: API, mulut: [['kepala', [0, 0, 0.115]]] },
  kaijuTitan: { warna: [0.888, 0.871, 0.905], nyala: 3.4, suara: 1, napas: API, mulut: [['kepala', [0, 0, 0.115]]] },
  naga: { prof: badan({ H: 124, speed: 12, padR: 9, breathEvery: 16, reach: 390, lifetime: 140 }), warna: [1, 1, 1], nyala: 3, suara: 0.84, napas: { gaya: 'zamrud', rgb: [0.4, 1, 0.6], panas: true }, mulut: [['kepala', [0, -0.006, 0.132]], ['mukaKi', [0.019, -0.012, 0.116]], ['mukaKa', [-0.019, -0.012, 0.116]]], samping: [1, -1].map(s => ['samping1', 'samping2', 'samping3', 'muka'].map(k => k + (s > 0 ? 'Ki' : 'Ka'))) },
  baja: { prof: badan({ H: 82, speed: 8, padR: 6, breathEvery: 13, reach: 270, lifetime: 130 }), warna: [1, 1, 1], nyala: 3.2, suara: 0.72, mesin: true, napas: { gaya: 'sinar', rgb: [1, 0.3, 0.22], hex: 0xff2416, panas: true }, mulut: [['kepala', [0, -0.018, 0.150]]] },
  yuyu: { prof: badan({ H: 66, speed: 10, padR: 5, breathEvery: 12, reach: 230, lifetime: 130 }), warna: [1, 1, 1], nyala: 2.4, suara: 1.3, napas: { gaya: 'air', rgb: [0.7, 0.85, 1], panas: false }, mulut: [['kepala', [0, -0.016, 0.108]]] },
};
