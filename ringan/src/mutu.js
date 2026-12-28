/**
 * How much the page draws. Three levels change distances only: from where buildings are drawn as records, how far the parts
 * on walls and the leaves of trees reach. The resolution never changes, and "high" is the full picture.
 *
 * On "auto" the level follows the time between frames. A screen of 60 Hz never reports less than 16.7 ms, so "fast enough"
 * is measured against the shortest interval that this screen has shown, not against a fixed number alone.
 */
export const MUTU = {
  rendah: { kasar: 1.7, rinci: 0.55, kecil: 0.6, pohon: 260 },
  sedang: { kasar: 1.25, rinci: 0.78, kecil: 0.8, pohon: 380 },
  tinggi: { kasar: 1, rinci: 1, kecil: 1, pohon: 520 }
};
export const URUTAN = Object.keys(MUTU), PILIHAN = ['otomatis', ...URUTAN];
/** Milliseconds: slower than TURUN for TAHAN_T lowers the level, faster than NAIK for TAHAN_N raises it, and after a change nothing moves for JEDA. */
const TURUN = 19, NAIK = 14, TAHAN_T = 2000, TAHAN_N = 6000, JEDA = 5000, SELA = 250;

export class Mutu {
  constructor(pilihan = 'otomatis') { this.pilih(pilihan); }
  /** 'otomatis' or a fixed level. */
  pilih(p) { this.pilihan = PILIHAN.includes(p) ? p : 'otomatis'; this.otomatis = this.pilihan === 'otomatis'; if (!this.otomatis) this.i = URUTAN.indexOf(this.pilihan); else this.i ??= URUTAN.length - 1; this.sabar = TAHAN_N; this.ulang(); }
  /** Forgets what was measured, after a pause, a change of level or a jump of the camera to an unloaded place. */
  ulang() { this.rata = 0; this.lambat = this.cepat = 0; this.diam = JEDA; }
  get nama() { return URUTAN[this.i]; }
  get nilai() { return MUTU[this.nama]; }
  /** One frame took `ms`; `sibuk` while tiles are still arriving. Returns true when the level changed. */
  catat(ms, sibuk = false) {
    if (!this.otomatis) return false; if (ms > SELA || sibuk) { this.ulang(); return false; } /* a hidden tab or a loading map says nothing about drawing */
    this.rata = this.rata ? this.rata + (ms - this.rata) * Math.min(1, ms / 400) : ms; this.layar = Math.min(this.layar ?? 1e9, Math.max(4, this.rata)); this.umur = (this.umur ?? 1e9) + ms; if (this.diam > 0) { this.diam -= ms; return false; }
    const cukup = Math.max(NAIK, Math.min(this.layar * 1.05, TURUN - 1)); this.lambat = this.rata > TURUN ? this.lambat + ms : 0; this.cepat = this.rata < cukup ? this.cepat + ms : 0;
    if (this.lambat >= TAHAN_T && this.i > 0) { if (this.dinaikkan && this.umur < 30000) this.sabar = Math.min(this.sabar * 2, 300000); /* the higher level did not hold: wait longer before the next try */ return this.ganti(-1); }
    if (this.cepat >= this.sabar && this.i < URUTAN.length - 1) return this.ganti(1); return false;
  }
  ganti(d) { this.i += d; this.dinaikkan = d > 0; this.umur = 0; this.ulang(); return true; }
}
