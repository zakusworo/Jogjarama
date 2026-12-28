"""Skeleton of everything that moves like the kaiju, shared by the scripts that shape a creature and by gerak_kaiju.py.

`bangun(jenis)` changes it for one creature: the dragon gets two more necks and wings, the crab gets walking legs at its
sides. The figure is 1 high, looks along +z and has its right side ("Ka") at -x.
"""
import numpy as np

# joints
JALUR = np.array([(0, 0.392, -0.085), (0, 0.372, -0.181), (0, 0.345, -0.258), (0, 0.316, -0.335), (0, 0.286, -0.411), (0, 0.254, -0.487), (0, 0.230, -0.565), (0, 0.213, -0.645), (0, 0.205, -0.727), (0, 0.205, -0.817), (0, 0.212, -0.9)])
TEBAL = np.array([0.112, 0.1, 0.088, 0.078, 0.068, 0.058, 0.049, 0.041, 0.033, 0.026, 0.012])
RUAS = 12
_s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(JALUR, axis=0), axis=1))])
_u = np.linspace(0, _s[-1], RUAS + 1)
EKOR, R_EKOR = np.stack([np.interp(_u, _s, JALUR[:, i]) for i in range(3)], 1), np.interp(_u, _s, TEBAL)
TULANG = {'akar': (None, (0, 0, 0)), 'pinggul': ('akar', (0, 0.395, -0.01)), 'perut': ('pinggul', (0, 0.455, -0.005)), 'dada': ('perut', (0, 0.53, 0.01)), 'punggung': ('dada', (0, 0.605, 0.03)), 'leher1': ('punggung', (0, 0.685, 0.075)), 'leher2': ('leher1', (0, 0.738, 0.118)), 'kepala': ('leher2', (0, 0.786, 0.165)), 'rahang': ('kepala', (0, 0.772, 0.180))}
SISI = {'bahu': ('punggung', (0.055, 0.655, 0.06)), 'lengan': ('bahu', (0.135, 0.64, 0.098)), 'siku': ('lengan', (0.160, 0.54, 0.122)), 'tangan': ('siku', (0.178, 0.485, 0.209)), 'jari': ('tangan', (0.187, 0.458, 0.252)), 'paha': ('pinggul', (0.105, 0.376, 0)), 'betis': ('paha', (0.105, 0.206, 0.131)), 'telapak': ('betis', (0.105, 0.055, 0)), 'ujung': ('telapak', (0.105, 0.022, 0.075))}
for k_, s_ in (('Ki', 1), ('Ka', -1)):
    for n_, (i_, (x_, y_, z_)) in SISI.items():
        TULANG[n_ + k_] = (i_ + k_ if i_ in SISI else i_, (x_ * s_, y_, z_))
for i in range(RUAS):
    TULANG[f'ekor{i}'] = (f'ekor{i - 1}' if i else 'pinggul', tuple(EKOR[i]))
SENDI = {k: np.array(v[1], float) for k, v in TULANG.items()}
NAMA = [k for k in TULANG if k != 'akar']


# flesh around the bones: segment, radius, and how softly it passes into the next one
DAGING = {'pinggul': [((0, 0.37, -0.02), (0, 0.42, 0.0), 0.115, 0.026)], 'perut': [((0, 0.46, 0.0), (0, 0.5, 0.012), 0.112, 0.026)], 'dada': [((0, 0.54, 0.018), (0, 0.575, 0.028), 0.118, 0.026)], 'punggung': [((0, 0.615, 0.035), (0, 0.66, 0.06), 0.112, 0.024)],
          'leher1': [((0, 0.69, 0.08), (0, 0.725, 0.107), 0.080, 0.018)], 'leher2': [((0, 0.742, 0.122), (0, 0.768, 0.145), 0.070, 0.016)], 'kepala': [((0, 0.80, 0.17), (0, 0.775, 0.31), 0.058, 0.012)]}
for k_, s_ in (('Ki', 1), ('Ka', -1)):
    t_ = lambda n: SENDI[n + k_]
    DAGING |= {'bahu' + k_: [((s_ * 0.075, 0.655, 0.066), (s_ * 0.12, 0.65, 0.088), 0.058, 0.018)], 'lengan' + k_: [(t_('lengan'), t_('siku'), 0.043, 0.013)], 'siku' + k_: [(t_('siku'), t_('tangan'), 0.036, 0.012)], 'tangan' + k_: [(t_('tangan'), t_('jari'), 0.03, 0.009)], 'jari' + k_: [(t_('jari'), (s_ * 0.197, 0.425, 0.303), 0.018, 0.008)],
               'paha' + k_: [((s_ * 0.108, 0.35, 0.02), t_('betis'), 0.075, 0.018)], 'betis' + k_: [(t_('betis'), t_('telapak'), 0.045, 0.013)], 'telapak' + k_: [((s_ * 0.105, 0.03, -0.04), (s_ * 0.105, 0.024, 0.06), 0.045, 0.011)], 'ujung' + k_: [((s_ * 0.105, 0.02, 0.09), (s_ * 0.105, 0.016, 0.15), 0.04, 0.010)]}
for i in range(RUAS):
    DAGING[f'ekor{i}'] = [(EKOR[i], EKOR[i + 1], (R_EKOR[i] + R_EKOR[i + 1]) / 2, 0.016)]


def sendi(k, induk, p):
    TULANG[k] = (induk, tuple(p))


def rusuk(h, s):
    """Ribs of a wing: the three from the wrist, bent in the middle, the one from the elbow, and where the skin meets the waist."""
    b, c = (np.array(TULANG[f'sayap{i}{h}'][1], float) for i in (2, 3))
    q = lambda x, y, z: np.array([x * s, y, z])
    ujung = [q(0.735, 0.955, -0.185), q(0.700, 0.700, -0.205), q(0.565, 0.505, -0.205)]
    tekuk = [c + (u - c) * 0.5 + [0, 0.035 - 0.012 * i, 0.012] for i, u in enumerate(ujung)]
    siku = q(0.375, 0.440, -0.175)
    return ujung, tekuk, siku, b + (siku - b) * 0.5 + [s * 0.02, 0, 0.012], q(0.060, 0.470, -0.075)


def bangun(jenis):
    """Fits the skeleton to a creature. Must run before the joints are used."""
    if jenis == 'naga':
        for k, p in {'leher1': (0, 0.685, 0.055), 'leher2': (0, 0.772, 0.082), 'kepala': (0, 0.856, 0.128), 'rahang': (0, 0.842, 0.143)}.items():
            sendi(k, TULANG[k][0], p)
        DAGING.update({'leher1': [((0, 0.695, 0.06), (0, 0.76, 0.08), 0.052, 0.018)], 'leher2': [((0, 0.78, 0.085), (0, 0.84, 0.118), 0.042, 0.016)], 'kepala': [((0, 0.868, 0.135), (0, 0.85, 0.24), 0.045, 0.010)]})
        for h, s in (('Ki', 1), ('Ka', -1)):  # the necks beside the middle one, then the wings
            L = {'samping1': (0.062, 0.668, 0.04), 'samping2': (0.128, 0.728, 0.062), 'samping3': (0.182, 0.792, 0.098), 'muka': (0.212, 0.838, 0.150), 'dagu': (0.212, 0.824, 0.165), 'sayap1': (0.058, 0.648, -0.035), 'sayap2': (0.235, 0.835, -0.105), 'sayap3': (0.470, 0.80, -0.15)}
            for k, i in (('samping1', 'punggung'), ('samping2', 'samping1' + h), ('samping3', 'samping2' + h), ('muka', 'samping3' + h), ('dagu', 'muka' + h), ('sayap1', 'punggung'), ('sayap2', 'sayap1' + h), ('sayap3', 'sayap2' + h)):
                x, y, z = L[k]
                sendi(k + h, i, (x * s, y, z))
            q = lambda x, y, z: (x * s, y, z)
            DAGING.update({'samping1' + h: [(q(0.075, 0.68, 0.045), q(0.122, 0.722, 0.06), 0.048, 0.016)], 'samping2' + h: [(q(0.134, 0.734, 0.064), q(0.177, 0.786, 0.095), 0.041, 0.014)], 'samping3' + h: [(q(0.186, 0.797, 0.101), q(0.208, 0.83, 0.14), 0.037, 0.013)], 'muka' + h: [(q(0.212, 0.848, 0.156), q(0.212, 0.832, 0.255), 0.041, 0.010)]})
            a, b, c = (np.array(TULANG[f'sayap{i}{h}'][1], float) for i in (1, 2, 3))
            ujung, tekuk, siku, m, pinggang = rusuk(h, s)
            DAGING.update({'sayap1' + h: [(a, b, 0.024, 0.014)], 'sayap2' + h: [(b, c, 0.015, 0.010), (b, m, 0.009, 0.010), (m, siku, 0.005, 0.010)], 'sayap3' + h: [q_ for u, t in zip(ujung, tekuk) for q_ in ((c, t, 0.008, 0.010), (t, u, 0.005, 0.010))]})
    if jenis == 'yuyu':
        for h, s in (('Ki', 1), ('Ka', -1)):
            for i, (y, z) in enumerate(((0.60, -0.03), (0.545, -0.045), (0.49, -0.05))):
                sendi(f'kaki{i}{h}', 'dada' if i < 2 else 'perut', (0.115 * s, y, z))
    SENDI.clear()
    SENDI.update({k: np.array(v[1], float) for k, v in TULANG.items()})
    NAMA[:] = [k for k in TULANG if k != 'akar']
