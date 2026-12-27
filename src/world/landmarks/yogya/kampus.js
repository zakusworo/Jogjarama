import { IBADAH_BUILD, serambiHKBP } from './ikon-ibadah.js';
import { IKON_BUILD } from './ikon-kota.js';
import { LAIN_BUILD } from './ikon-lain.js';
import { NIAGA_BUILD } from './ikon-niaga.js';
import { SUMBU_BUILD } from './ikon-sumbu.js';
import { UGM_BUILD } from './ugm.js';

export const KAMPUS_BUILDERS = { ...UGM_BUILD, ...IKON_BUILD, ...SUMBU_BUILD, ...LAIN_BUILD, ...IBADAH_BUILD, ...NIAGA_BUILD, modern: (k, b, p) => k.modern(b, p), none: () => {} };
/** One row of YOGYA_KAMPUS on its footprint; `front` names a front piece from ikon-kota.js or ikon-ibadah.js. */
export const buildKampus = (k, b, p) => KAMPUS_BUILDERS[p.build](k, b, typeof p.front === 'string' ? { ...p, front: p.front === 'serambiHKBP' ? serambiHKBP : IKON_BUILD[p.front] } : p);
