"""Plates of the giant robot Rimbaraya, for robot.py: blender -b --python robot.py -- robot <out.glb> rimbaraya [the rest as in robot.py]

The design is our own. Five machines after animals of the Javan forest make it up: a hawk-eagle is head and trunk, a
leopard the right arm, a rhinoceros the left arm, and a pair of banteng the legs, dark bull and red cow, both with the
white stockings of their kind. The animals look out from shoulders, chest and knees. Its weapon is a trident. Joints,
motions and the names of the bones are those of robot.py.
"""
import math

import numpy as np

import mesin as M
from lempeng import Bagian, geser, kotak8, kulit

HITAM, EMAS, TOSKA, JINGGA, PUTIH, COKELAT, BAJA, BILAH, MALAM = range(30, 39)
CAT = {HITAM: ((0.020, 0.021, 0.026), 0.28, 0.4), EMAS: ((0.68, 0.40, 0.09), 0.26, 0.95), TOSKA: ((0.010, 0.190, 0.200), 0.3, 0.3), JINGGA: ((0.62, 0.190, 0.018), 0.32, 0.2), PUTIH: ((0.62, 0.61, 0.57), 0.36, 0.1), COKELAT: ((0.235, 0.060, 0.022), 0.34, 0.25), BAJA: ((0.095, 0.10, 0.11), 0.45, 0.75), BILAH: ((0.52, 0.53, 0.56), 0.18, 0.95), MALAM: ((0.050, 0.036, 0.034), 0.34, 0.3)}
LAMPU, MATA = 0.62, 1.0  # glow numbers as in robot.py
TEBAL = {'siku': (1.18, 1.16), 'tangan': (1.22, 1.2), 'lengan': (1.12, 1.12), 'betis': (1.12, 1.16), 'telapak': (1.10, 1.12), 'paha': (1.08, 1.14)}


def pijar(k):
    """Lamps are gold, eyes turquoise."""
    return np.where(k > 0.8, k * np.array([0.10, 1.0, 0.82]), k / LAMPU * np.array([1.0, 0.60, 0.14]))


class Letak(Bagian):
    """Builds in a small space of its own and hands every face to `q`, scaled, turned and moved."""

    def __init__(self, q, c, s=1.0, R=np.eye(3)):
        super().__init__()
        self.q, self.c, self.s, self.R = q, np.array(c, float), s, R

    def muka(self, titik, pan, cat=0, nyala=0):
        t = [self.c + self.R @ (np.array([p[0] * self.cermin, p[1], p[2]], float) * self.s) for p in titik]
        self.q.muka(t[::self.cermin], pan[::self.cermin], cat, nyala)


def putarX(d):
    c, s = math.cos(math.radians(d)), math.sin(math.radians(d))
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def tanduk(q, L, r, cat, sisi=8, ujung=None):
    """Horn or claw: a tube along the points L that ends in a tip; `ujung` paints the last half."""
    L = np.array(L, float)
    n = 6
    t = np.linspace(0, len(L) - 1, n + 1)
    H = np.stack([np.interp(t, range(len(L)), L[:, i]) for i in range(3)], 1)
    H[1:-1] = (H[:-2] + 2 * H[1:-1] + H[2:]) / 4
    R, u = [], None
    for i in range(n + 1):
        d = H[min(n, i + 1)] - H[max(0, i - 1)]
        d /= np.linalg.norm(d)
        u = np.cross(d, [0, 0, 1] if abs(d[2]) < 0.9 else [0, 1, 0]) if u is None else u - d * (u @ d)
        u /= np.linalg.norm(u)
        v, w = np.cross(d, u), r * (1 - i / n) ** 0.7 + r * 0.04
        R.append([H[i] + (u * math.cos(a) + v * math.sin(a)) * w for a in np.arange(sisi) / sisi * math.tau])
    for i in range(n):
        for j in range(sisi):
            k = (j + 1) % sisi
            q.muka([R[i][j], R[i][k], R[i + 1][k], R[i + 1][j]], [(j * 0.4, i * 0.4), (j * 0.4 + 0.4, i * 0.4), (j * 0.4 + 0.4, i * 0.4 + 0.4), (j * 0.4, i * 0.4 + 0.4)], ujung if ujung is not None and i >= n // 2 else cat)
    q.muka(R[0][::-1], [(0, 0)] * sisi, cat)
    q.muka(R[n], [(0, 0)] * sisi, cat)


# heads of the animals: they look along +z, half as wide as 1

def macan(q, cat=JINGGA, taring=True):
    q.prisma('xy', [(-0.62, -0.50), (0.62, -0.50), (0.84, -0.10), (0.76, 0.46), (0.42, 0.70), (-0.42, 0.70), (-0.76, 0.46), (-0.84, -0.10)], -0.95, 0.42, cat, 0.10, susut=(0.86, 0.80), geser=(0, -0.05))
    q.prisma('zy', [(0.20, -0.42), (1.02, -0.36), (1.12, -0.10), (0.94, 0.08), (0.40, 0.42), (0.10, 0.44)], -0.30, 0.30, cat, 0.07)
    q.prisma('xy', [(-0.40, -0.40), (0.40, -0.40), (0.46, -0.16), (0.30, 0.02), (-0.30, 0.02), (-0.46, -0.16)], 0.36, 1.06, PUTIH, 0.06, susut=(0.80, 0.86))
    q.prisma('xy', [(-0.15, -0.02), (0, -0.12), (0.15, -0.02), (0.12, 0.08), (-0.12, 0.08)], 1.00, 1.17, HITAM, 0.02)
    q.prisma('xy', [(-0.34, -0.66), (0.34, -0.66), (0.44, -0.42), (-0.44, -0.42)], 0.0, 0.92, HITAM, 0.05, susut=(0.8, 0.9))
    for s in (1, -1):
        q.cermin = s
        q.prisma('xy', [(0.24, 0.10), (0.62, 0.24), (0.58, 0.36), (0.26, 0.24)], 0.34, 0.56, MATA_CAT, 0.02, nyala=MATA)
        q.prisma('xy', [(0.20, 0.24), (0.64, 0.38), (0.68, 0.50), (0.22, 0.38)], 0.30, 0.62, EMAS, 0.03)
        q.prisma('xy', [(0.40, 0.58), (0.82, 0.46), (0.90, 0.86), (0.70, 1.02), (0.48, 0.90)], -0.50, -0.22, cat, 0.05, susut=(0.84, 0.86))
        q.prisma('xy', [(0.52, 0.64), (0.76, 0.56), (0.80, 0.80), (0.68, 0.90), (0.56, 0.82)], -0.24, -0.18, HITAM, 0.02)
        for x, y, r in ((0.12, 0.56, 0.07), (0.34, 0.60, 0.06), (0.20, 0.44, 0.045)):
            q.prisma('xy', [(x - r, y), (x, y - r), (x + r, y), (x, y + r)], 0.30, 0.46, HITAM, 0.01)
        for z, y in ((-0.60, 0.20), (-0.30, -0.05), (-0.62, -0.20), (-0.20, 0.28)):
            q.prisma('zy', [(z - 0.10, y), (z, y - 0.10), (z + 0.10, y), (z, y + 0.10)], 0.70, 0.86, HITAM, 0.01)
        if taring:
            tanduk(q, [(0.26, -0.34, 0.92), (0.27, -0.56, 0.98), (0.24, -0.78, 0.94)], 0.075, PUTIH, 6)
    q.cermin = 1


def badak(q, cat=TOSKA):
    q.prisma('xy', [(-0.60, -0.62), (0.60, -0.62), (0.80, -0.10), (0.70, 0.50), (0.36, 0.72), (-0.36, 0.72), (-0.70, 0.50), (-0.80, -0.10)], -0.95, 0.40, cat, 0.10, susut=(0.80, 0.74), geser=(0, -0.10))
    q.prisma('zy', [(0.10, -0.66), (1.20, -0.62), (1.46, -0.34), (1.38, -0.06), (1.00, 0.02), (0.60, 0.16), (0.20, 0.48)], -0.40, 0.40, cat, 0.09)
    q.prisma('zy', [(0.80, -0.70), (1.36, -0.64), (1.54, -0.36), (1.34, -0.40), (0.86, -0.46)], -0.34, 0.34, EMAS, 0.05)
    tanduk(q, [(0, -0.04, 1.14), (0, 0.42, 1.34), (0, 1.02, 1.36)], 0.20, BILAH, 10, EMAS)
    tanduk(q, [(0, 0.12, 0.70), (0, 0.40, 0.80), (0, 0.62, 0.78)], 0.14, BILAH, 8)
    for s in (1, -1):
        q.cermin = s
        q.prisma('zy', [(0.30, 0.00), (0.62, -0.06), (0.60, 0.06), (0.32, 0.14)], 0.38, 0.52, MATA_CAT, 0.02, nyala=MATA)
        q.prisma('zy', [(0.20, 0.14), (0.66, 0.06), (0.66, 0.16), (0.22, 0.30)], 0.36, 0.60, EMAS, 0.03)
        q.prisma('xy', [(0.40, 0.56), (0.70, 0.42), (0.98, 0.82), (0.86, 1.06), (0.60, 0.92)], -0.60, -0.40, cat, 0.04, susut=(0.84, 0.84))
        for z in (-0.75, -0.30, 0.12):  # folds of the skin
            q.prisma('zy', [(z, -0.50), (z + 0.13, -0.50), (z + 0.20, 0.46), (z + 0.07, 0.46)], 0.66 - 0.10 * (z > 0), 0.83 - 0.14 * (z > 0), BAJA, 0.03)
    q.cermin = 1


def banteng(q, cat):
    q.prisma('xy', [(-0.40, -0.70), (0.40, -0.70), (0.58, -0.05), (0.60, 0.42), (0.34, 0.62), (-0.34, 0.62), (-0.60, 0.42), (-0.58, -0.05)], -0.60, 0.40, cat, 0.09, susut=(0.74, 0.82), geser=(0, -0.10))
    q.prisma('xy', [(-0.32, -0.88), (0.32, -0.88), (0.38, -0.60), (0.26, -0.40), (-0.26, -0.40), (-0.38, -0.60)], 0.0, 0.58, PUTIH, 0.07, susut=(0.84, 0.84))
    q.prisma('xy', [(-0.10, -0.20), (0.10, -0.20), (0.20, 0.44), (0, 0.58), (-0.20, 0.44)], 0.34, 0.48, EMAS, 0.03)
    for s in (1, -1):
        q.cermin = s
        q.prisma('xy', [(0.22, 0.02), (0.44, 0.10), (0.42, 0.22), (0.24, 0.14)], 0.24, 0.42, MATA_CAT, 0.02, nyala=MATA)
        q.prisma('xy', [(0.10, -0.74), (0.22, -0.70), (0.20, -0.60), (0.10, -0.62)], 0.52, 0.585, HITAM, 0.01)
        q.prisma('xy', [(0.56, 0.20), (1.00, 0.10), (1.06, 0.26), (0.58, 0.40)], -0.30, -0.12, cat, 0.03, susut=(0.8, 0.8))
        tanduk(q, [(0.34, 0.50, -0.06), (0.92, 0.62, 0.02), (1.26, 1.00, 0.16), (1.16, 1.52, 0.30)], 0.17, BILAH, 9, EMAS)
    q.cermin = 1


def elang(q):
    """Hawk-eagle: hooked beak and the upright crest it is known for."""
    q.prisma('zy', [(-0.80, -0.50), (0.20, -0.62), (0.60, -0.30), (0.62, 0.20), (0.24, 0.56), (-0.80, 0.62)], -0.62, 0.62, COKELAT, 0.14)
    q.prisma('zy', [(0.44, -0.30), (0.90, -0.34), (1.18, -0.78), (1.26, -0.30), (1.06, 0.06), (0.56, 0.24)], -0.26, 0.26, EMAS, 0.08)
    q.prisma('zy', [(0.36, -0.60), (0.82, -0.54), (0.90, -0.40), (0.44, -0.38)], -0.20, 0.20, HITAM, 0.03)
    for i, (h, z) in enumerate(((1.55, -0.60), (1.28, -0.30), (0.98, 0.0))):
        q.prisma('zy', [(z + 0.16, 0.46), (z - 0.16, 0.50), (z - 0.62, h), (z - 0.22, 0.52 + h * 0.36)], -0.10 + 0.02 * i, 0.10 - 0.02 * i, HITAM if i == 1 else EMAS, 0.02)
    for s in (1, -1):
        q.cermin = s
        q.prisma('zy', [(0.10, -0.02), (0.50, -0.06), (0.46, 0.12), (0.12, 0.14)], 0.56, 0.68, MATA_CAT, 0.02, nyala=MATA)
        q.prisma('zy', [(-0.10, 0.14), (0.62, 0.04), (0.66, 0.16), (-0.02, 0.34)], 0.50, 0.76, EMAS, 0.04)
    q.cermin = 1


MATA_CAT = PUTIH


def bulu(q, akar, ujung, lebar, z, cat, tepi, tebal=0.007):
    """One feather plate from a root to a tip, with a trim along the middle."""
    a, b = np.array(akar, float), np.array(ujung, float)
    d = b - a
    n = np.array([-d[1], d[0]]) / np.linalg.norm(d) * lebar
    q.prisma('xy', [tuple(p) for p in (a - n * 0.7, a + d * 0.70 - n, b, a + d * 0.78 + n * 0.8, a + n * 0.7)], z - tebal, z + tebal, cat, 0.002)
    q.prisma('xy', [tuple(p) for p in (a + d * 0.2 - n * 0.25, a + d * 0.80 - n * 0.3, a + d * 0.92, a + d * 0.80 + n * 0.3, a + d * 0.2 + n * 0.25)], z + tebal * 0.8, z + tebal * 1.5, tepi, 0.001)


def badan(B):
    q = B['pinggul']
    q.prisma('xy', [(-0.052, 0.43), (-0.024, 0.400), (0.024, 0.400), (0.052, 0.43), (0.068, 0.47), (0.070, 0.512), (-0.070, 0.512), (-0.068, 0.47)], -0.046, 0.046, HITAM, 0.006)
    q.prisma('xz', kotak8(0.080, 0.060), 0.492, 0.520, EMAS, 0.004)
    q.prisma('xy', [(-0.034, 0.506), (0.034, 0.506), (0.028, 0.452), (0, 0.404), (-0.028, 0.452)], 0.044, 0.066, PUTIH, 0.004, susut=(0.86, 0.9))
    q.prisma('xy', [(-0.018, 0.496), (0.018, 0.496), (0.014, 0.456), (0, 0.426), (-0.014, 0.456)], 0.064, 0.071, EMAS, 0.002)
    q = B['perut']
    for i in range(5):
        y, r = 0.514 + i * 0.0165, 0.050 + (i % 2) * 0.005
        q.prisma('xz', kotak8(r, r * 0.78), y, y + 0.0165, BAJA if i % 2 else HITAM, 0.003)
    for i in range(3):  # belly bands
        y, w = 0.520 + i * 0.024, 0.030 + 0.005 * i
        q.prisma('xy', [(-w, y), (w, y), (w + 0.005, y + 0.020), (0, y + 0.013), (-w - 0.005, y + 0.020)], 0.034, 0.055, EMAS if i == 1 else COKELAT, 0.003, susut=(0.9, 0.9))
    q = B['dada']
    q.prisma('xy', [(-0.066, 0.588), (0.066, 0.588), (0.118, 0.650), (0.134, 0.715), (0.120, 0.778), (0.062, 0.800), (-0.062, 0.800), (-0.120, 0.778), (-0.134, 0.715), (-0.118, 0.650)], -0.062, 0.050, HITAM, 0.009)
    for s in (1, -1):
        q.cermin = s
        # folded wing over the breast, three rows of feathers
        for i, (c, t) in enumerate(((COKELAT, EMAS), (EMAS, COKELAT), (COKELAT, EMAS))):
            for j in range(3):
                x = 0.030 + j * 0.030 + i * 0.006
                y = 0.772 - i * 0.030 - j * 0.004
                q.prisma('xy', [(x - 0.015, y), (x + 0.017, y + 0.006), (x + 0.020, y - 0.026), (x + 0.002, y - 0.050), (x - 0.014, y - 0.028)], 0.048 + 0.004 * j, 0.082 - i * 0.008 - 0.003 * j, c, 0.003, susut=(0.9, 0.9))
        q.prisma('xy', [(0.030, 0.784), (0.104, 0.772), (0.128, 0.744), (0.126, 0.768), (0.104, 0.794), (0.034, 0.802)], 0.042, 0.080, EMAS, 0.004)
        q.prisma('xy', [(0.022, 0.598), (0.062, 0.598), (0.094, 0.640), (0.080, 0.664), (0.030, 0.640)], 0.044, 0.068, BAJA, 0.004, susut=(0.9, 0.9))
        for i in range(3):
            y = 0.608 + i * 0.012
            q.prisma('xy', [(0.034 + i * 0.004, y), (0.058 + i * 0.008, y), (0.062 + i * 0.008, y + 0.006), (0.036 + i * 0.004, y + 0.006)], 0.064, 0.071, HITAM, 0.0015)
        q.prisma('zy', [(-0.05, 0.64), (0.036, 0.64), (0.042, 0.70), (0.03, 0.735), (-0.05, 0.735)], 0.112, 0.138, COKELAT, 0.005, susut=(0.8, 0.8))
        q.bubut([0.118, 0.748, 0], [1, 0, 0], [(0.0, 0), (0.034, 0), (0.034, 0.02), (0.027, 0.024), (0.027, 0.034), (0.0, 0.034)], 14, BAJA)
        q.prisma('xy', [(0.026, 0.796), (0.076, 0.790), (0.100, 0.812), (0.070, 0.850), (0.040, 0.836)], -0.040, 0.036, PUTIH, 0.005, susut=(0.9, 0.86))
        q.prisma('xy', [(0.068, 0.842), (0.098, 0.806), (0.108, 0.812), (0.074, 0.858)], -0.042, 0.028, EMAS, 0.002)
        # wings at rest: feathers that spread behind the shoulders
        for i, (u, w, c, t) in enumerate((((0.110, 1.010), 0.022, COKELAT, EMAS), ((0.186, 0.985), 0.024, HITAM, EMAS), ((0.246, 0.925), 0.024, COKELAT, EMAS), ((0.282, 0.845), 0.022, HITAM, EMAS), ((0.288, 0.762), 0.020, COKELAT, EMAS))):
            bulu(q, (0.050 + 0.004 * i, 0.735 - 0.018 * i), u, w, -0.100 - 0.0085 * i, c, t, 0.0045)
        q.bubut([0.044, 0.665, -0.112], [0.12, -0.92, -0.38], [(0.0, -0.05), (0.020, -0.05), (0.026, -0.03), (0.026, 0.012), (0.021, 0.02), (0.031, 0.056), (0.026, 0.056), (0.012, 0.02), (0.0, 0.018)], 14, lambda j: [BAJA, BAJA, PUTIH, EMAS, BAJA, BAJA, HITAM, HITAM][j], lambda j: LAMPU if j == 7 else 0)
    q.cermin = 1
    q.prisma('xy', [(-0.060, 0.640), (0.060, 0.640), (0.070, 0.70), (0.058, 0.788), (-0.058, 0.788), (-0.070, 0.70)], -0.058, -0.112, BAJA, 0.007, susut=(0.82, 0.86))
    # the eagle looks out from the chest; under its beak lies the core
    elang(Letak(q, [0, 0.728, 0.066], 0.054))
    q.bubut([0, 0.652, 0.050], [0, 0, 1], [(0.034, 0.0), (0.034, 0.016), (0.030, 0.021), (0.025, 0.021), (0.023, 0.015), (0.020, 0.019), (0.012, 0.024), (0.0, 0.026)], 6, lambda j: EMAS if j < 4 else PUTIH, lambda j: LAMPU if j > 3 else 0, fase=math.pi / 6)

    q = B['leher']
    q.bubut([0, 0.79, 0], [0, 1, 0], [(0.0, 0), (0.030, 0), (0.030, 0.012), (0.025, 0.015), (0.025, 0.024), (0.028, 0.027), (0.028, 0.036), (0.022, 0.05), (0.0, 0.05)], 14, lambda j: BAJA if j % 2 else HITAM)
    q = B['kepala']
    q.bubut([0, 0, 0.0], [0, 1, 0], [(0.0, 0.832), (0.030, 0.832), (0.038, 0.844), (0.0405, 0.866), (0.040, 0.890), (0.035, 0.908), (0.024, 0.921), (0.0, 0.927)], 12, HITAM, pipih=(1, 1.12), fase=math.pi / 12)
    q.prisma('xy', [(-0.024, 0.836), (-0.012, 0.820), (0.012, 0.820), (0.024, 0.836), (0.030, 0.876), (-0.030, 0.876)], 0.020, 0.051, PUTIH, 0.004, susut=(0.84, 0.86))
    q.prisma('zy', [(0.040, 0.822), (0.058, 0.826), (0.060, 0.842), (0.050, 0.856), (0.040, 0.858)], -0.010, 0.010, EMAS, 0.002)
    q.prisma('xy', [(-0.037, 0.888), (-0.035, 0.876), (-0.008, 0.866), (0.008, 0.866), (0.035, 0.876), (0.037, 0.888), (0, 0.878)], 0.026, 0.0500, PUTIH, 0.0015, nyala=MATA)
    # visor of the eagle: the beak comes down between the eyes
    q.prisma('zy', [(0.030, 0.884), (0.060, 0.880), (0.080, 0.862), (0.078, 0.884), (0.060, 0.906), (0.028, 0.922)], -0.012, 0.012, EMAS, 0.003)
    for s in (1, -1):
        q.cermin = s
        q.prisma('xy', [(0.008, 0.882), (0.044, 0.896), (0.050, 0.916), (0.010, 0.906)], 0.018, 0.060, COKELAT, 0.003, susut=(0.94, 0.9))
        q.prisma('zy', [(-0.026, 0.836), (0.020, 0.834), (0.030, 0.862), (0.016, 0.890), (-0.026, 0.890)], 0.034, 0.047, COKELAT, 0.003, susut=(0.8, 0.84))
        for i, (z, y, l) in enumerate(((-0.020, 0.900, 0.070), (-0.026, 0.884, 0.062), (-0.028, 0.866, 0.050))):  # feathers beside the helmet
            q.prisma('zy', [(z + 0.024, y - 0.010), (z + 0.018, y + 0.012), (z - l, y + l * 0.75), (z - l * 0.55, y + 0.004)], 0.043 + 0.004 * i, 0.049 + 0.004 * i, EMAS if i != 1 else TOSKA, 0.0015)
    q.cermin = 1
    for i, (z, h) in enumerate(((0.012, 0.968), (-0.010, 0.992), (-0.030, 0.984))):  # crest
        q.prisma('zy', [(z + 0.014, 0.914), (z - 0.012, 0.912), (z - 0.044, h), (z - 0.018, 0.944)], -0.0055 + 0.001 * i, 0.0055 - 0.001 * i, (EMAS, COKELAT, EMAS)[i], 0.0015)


def lengan(B, s, k, warna, kepala):
    q = B['bahu' + k]
    q.cermin = s
    q.bubut([0.186, 0.742, 0], [1, 0, 0], [(0.0, -0.032), (0.024, -0.032), (0.034, -0.016), (0.036, 0), (0.034, 0.016), (0.024, 0.030), (0.0, 0.032)], 14, BAJA)
    q.prisma('zy', [(-0.066, 0.716), (0.050, 0.716), (0.062, 0.760), (0.036, 0.800), (-0.044, 0.800), (-0.072, 0.764)], 0.160, 0.248, warna, 0.008, susut=(0.86, 0.86))
    q.prisma('zy', [(-0.070, 0.704), (0.054, 0.704), (0.060, 0.724), (-0.074, 0.724)], 0.158, 0.254, EMAS, 0.003)
    kepala(Letak(q, [0.206, 0.818, 0.012], 0.055, putarX(8)))
    for i in range(2):  # plates down the outer side
        q.prisma('zy', [(-0.046 + i * 0.008, 0.716 - i * 0.026), (0.040 - i * 0.008, 0.716 - i * 0.026), (0.030 - i * 0.008, 0.672 - i * 0.026), (-0.004, 0.660 - i * 0.026), (-0.036 + i * 0.008, 0.672 - i * 0.026)], 0.240 - i * 0.004, 0.252 - i * 0.004, EMAS if i else warna, 0.003)
    q = B['lengan' + k]
    q.cermin = s
    q.bubut([0.190, 0, 0], [0, 1, 0], [(0.0, 0.585), (0.022, 0.585), (0.022, 0.735), (0.0, 0.735)], 12, BAJA)
    q.prisma('xz', kotak8(0.030, 0.032, 0.190), 0.620, 0.700, HITAM, 0.005)
    for y in (0.632, 0.654, 0.676):
        q.prisma('xz', kotak8(0.032, 0.034, 0.190), y, y + 0.009, EMAS if y == 0.654 else BAJA, 0.002)
    q = B['siku' + k]
    q.cermin = s
    q.bubut([0.194, 0.588, 0], [1, 0, 0], [(0.0, -0.034), (0.018, -0.034), (0.026, -0.028), (0.026, 0.028), (0.018, 0.036), (0.0, 0.036)], 14, lambda j: EMAS if j in (0, 4) else BAJA)
    q.prisma('xy', [(0.158, 0.452), (0.234, 0.452), (0.242, 0.492), (0.232, 0.552), (0.218, 0.576), (0.172, 0.576), (0.160, 0.552), (0.150, 0.492)], -0.039, 0.039, warna, 0.007)
    q.prisma('xz', kotak8(0.045, 0.043, 0.196), 0.442, 0.460, EMAS, 0.003)
    for i in range(3):  # stripes on the forearm
        y = 0.480 + i * 0.028
        q.prisma('xy', [(0.164, y), (0.226, y + 0.006), (0.226, y + 0.016), (0.164, y + 0.010)], 0.036, 0.044, HITAM if warna == JINGGA else PUTIH, 0.002)
        q.prisma('zy', [(-0.028, y + 0.006), (0.028, y), (0.028, y + 0.010), (-0.028, y + 0.016)], 0.234, 0.246, HITAM if warna == JINGGA else PUTIH, 0.002)
    q.prisma('zy', [(-0.006, 0.470), (0.006, 0.470), (0.006, 0.560), (-0.006, 0.560)], 0.240, 0.2475, PUTIH, 0.001, nyala=LAMPU)
    for i in range(3):  # blades towards the elbow
        x = 0.180 + i * 0.016
        tanduk(q, [(x, 0.560, -0.030), (x, 0.596, -0.052), (x + (i - 1) * 0.004, 0.646, -0.056)], 0.0085, BILAH, 6)
    q = B['tangan' + k]
    q.cermin = s
    q.bubut([0.196, 0, 0], [0, 1, 0], [(0.0, 0.424), (0.020, 0.424), (0.020, 0.448), (0.0, 0.448)], 10, HITAM)
    q.prisma('xy', [(0.176, 0.388), (0.216, 0.388), (0.220, 0.402), (0.216, 0.430), (0.176, 0.430), (0.173, 0.402)], -0.027, 0.029, BAJA, 0.004)
    for i in range(4):
        z = -0.024 + i * 0.0132
        q.prisma('xy', [(0.172, 0.366), (0.206, 0.362), (0.219, 0.370), (0.222, 0.392), (0.206, 0.396), (0.176, 0.390)], z, z + 0.0122, HITAM, 0.0022)
    q.prisma('zy', [(0.004, 0.372), (0.030, 0.376), (0.036, 0.398), (0.026, 0.416), (0.010, 0.402)], 0.166, 0.178, HITAM, 0.003)
    q.prisma('zy', [(-0.028, 0.394), (0.030, 0.394), (0.026, 0.430), (-0.024, 0.430)], 0.216, 0.228, EMAS, 0.002)


def tungkai(B, s, k, warna):
    q = B['paha' + k]
    q.cermin = s
    q.bubut([0.074, 0.462, 0], [1, 0, 0], [(0.0, -0.036), (0.026, -0.036), (0.032, -0.024), (0.032, 0.026), (0.024, 0.034), (0.0, 0.034)], 14, BAJA)
    q.prisma('xz', kotak8(0.027, 0.029, 0.078), 0.262, 0.462, BAJA, 0.004)
    q.prisma('xy', [(0.042, 0.306), (0.120, 0.306), (0.128, 0.360), (0.120, 0.436), (0.050, 0.424), (0.038, 0.360)], -0.042, 0.044, warna, 0.008, susut=(0.92, 0.98))
    q.prisma('xy', [(0.056, 0.322), (0.108, 0.322), (0.112, 0.360), (0.084, 0.396), (0.054, 0.360)], 0.042, 0.053, EMAS, 0.003, susut=(0.86, 0.9))
    q.prisma('xy', [(0.028, 0.420), (0.094, 0.404), (0.108, 0.488), (0.030, 0.494)], 0.042, 0.066, HITAM, 0.004, susut=(0.86, 0.88))
    q.prisma('xy', [(0.040, 0.430), (0.084, 0.420), (0.094, 0.476), (0.041, 0.480)], 0.064, 0.070, EMAS, 0.002)
    for i in range(3):  # feathers of the eagle hang over the hip
        q.prisma('zy', [(-0.046 + i * 0.030, 0.486), (-0.020 + i * 0.030, 0.486), (-0.018 + i * 0.028, 0.420 + i * 0.006), (-0.032 + i * 0.028, 0.388 + i * 0.008), (-0.046 + i * 0.028, 0.420 + i * 0.006)], 0.114, 0.130 + 0.004 * (i % 2), COKELAT if i % 2 else EMAS, 0.003)
    q = B['betis' + k]
    q.cermin = s
    q.bubut([0.082, 0.262, 0], [1, 0, 0], [(0.0, -0.040), (0.022, -0.040), (0.029, -0.032), (0.029, 0.034), (0.022, 0.042), (0.0, 0.042)], 14, lambda j: EMAS if j in (0, 4) else BAJA)
    q.prisma('xy', [(0.038, 0.150), (0.132, 0.150), (0.136, 0.192), (0.118, 0.246), (0.048, 0.246), (0.032, 0.192)], -0.050, 0.044, warna, 0.008)
    q.prisma('xy', [(0.040, 0.074), (0.130, 0.074), (0.138, 0.112), (0.133, 0.152), (0.037, 0.152), (0.032, 0.112)], -0.046, 0.042, PUTIH, 0.007)
    q.prisma('xz', kotak8(0.054, 0.050, 0.085), 0.146, 0.158, EMAS, 0.003)
    q.prisma('xz', kotak8(0.055, 0.051, 0.085), 0.070, 0.086, EMAS, 0.004)
    q.prisma('xy', [(0.062, 0.092), (0.106, 0.092), (0.112, 0.140), (0.085, 0.166), (0.058, 0.140)], 0.038, 0.054, BAJA, 0.003, susut=(0.9, 0.92))
    q.prisma('xy', [(0.080, 0.100), (0.090, 0.100), (0.090, 0.144), (0.080, 0.144)], 0.0525, 0.057, PUTIH, 0.001, nyala=LAMPU)
    banteng(Letak(q, [0.083, 0.236, 0.040], 0.052, putarX(-6)), warna)
    q.prisma('zy', [(-0.042, 0.084), (-0.066, 0.108), (-0.074, 0.164), (-0.058, 0.222), (-0.042, 0.236)], 0.052, 0.116, BAJA, 0.006, susut=(1, 0.95))
    for i in range(3):
        y = 0.120 + i * 0.026
        q.prisma('xy', [(0.060, y), (0.108, y), (0.108, y + 0.012), (0.060, y + 0.012)], -0.068, -0.077, HITAM, 0.002)
    q.prisma('zy', [(-0.036, 0.100), (0.022, 0.100), (0.030, 0.150), (0.0, 0.226), (-0.036, 0.206)], 0.132, 0.143, EMAS, 0.003)
    q = B['telapak' + k]
    q.cermin = s
    q.prisma('zy', [(-0.074, 0.0), (0.110, 0.0), (0.116, 0.013), (-0.077, 0.013)], 0.036, 0.137, HITAM, 0.002)
    q.prisma('zy', [(-0.068, 0.012), (0.064, 0.012), (0.064, 0.056), (0.040, 0.066), (-0.048, 0.070), (-0.070, 0.048)], 0.041, 0.132, PUTIH, 0.006)
    for x0, x1 in ((0.038, 0.084), (0.088, 0.134)):  # split hoof
        q.prisma('zy', [(0.062, 0.010), (0.112, 0.010), (0.118, 0.024), (0.094, 0.046), (0.062, 0.060)], x0, x1, HITAM, 0.006)
    q.prisma('zy', [(0.054, 0.012), (0.068, 0.012), (0.068, 0.064), (0.054, 0.068)], 0.036, 0.137, EMAS, 0.003)
    q.prisma('zy', [(-0.076, 0.010), (-0.040, 0.010), (-0.040, 0.050), (-0.072, 0.044)], 0.038, 0.135, BAJA, 0.004)
    q.bubut([0.086, 0.066, -0.006], [1, 0, 0], [(0.0, -0.042), (0.020, -0.042), (0.026, -0.034), (0.026, 0.034), (0.020, 0.042), (0.0, 0.042)], 12, BAJA)


def trisula(q, pusat):
    """Trident along +z from the fist, as long as the keris of the other robot."""
    x, y, z = pusat
    q.bubut([x, y, z], [0, 0, 1], [(0.0, -0.150), (0.008, -0.140), (0.016, -0.124), (0.016, -0.112), (0.0100, -0.104), (0.0100, 0.420), (0.017, 0.428), (0.020, 0.446), (0.014, 0.470), (0.0, 0.472)], 10, lambda j: HITAM if j == 4 else EMAS)
    for w in (0.10, 0.24, 0.34):
        q.bubut([x, y, z + w], [0, 0, 1], [(0.0, 0), (0.0135, 0), (0.0135, 0.012), (0.0, 0.012)], 10, EMAS)

    def bilah(L, w, t):
        """Flat blade along the points (y, z) with a glowing groove on both sides."""
        L = np.array(L, float)
        n = 14
        u = np.linspace(0, len(L) - 1, n + 1)
        H = np.stack([np.interp(u, range(len(L)), L[:, i]) for i in (0, 1)], 1)
        H[1:-1] = (H[:-2] + 2 * H[1:-1] + H[2:]) / 4
        R = []
        for i in range(n + 1):
            d = H[min(n, i + 1)] - H[max(0, i - 1)]
            d /= np.linalg.norm(d)
            m, f = np.array([d[1], -d[0]]), i / n
            b = max(1e-4, w * (0.75 + 0.6 * f) * min(1, (1 - f) / 0.34) ** 0.8)
            T = lambda a, c: (x + c, y + H[i][0] + m[0] * a, z + H[i][1] + m[1] * a)
            R.append([T(b, 0), T(b * 0.34, t), T(-b * 0.34, t), T(-b, 0), T(-b * 0.34, -t), T(b * 0.34, -t)])
        for i in range(n):
            for j in range(6):
                k = (j + 1) % 6
                q.muka([R[i][j], R[i + 1][j], R[i + 1][k], R[i][k]], [(j * 0.7, i * 0.21), (j * 0.7, i * 0.21 + 0.21), (j * 0.7 + 0.7, i * 0.21 + 0.21), (j * 0.7 + 0.7, i * 0.21)], BILAH, LAMPU if j in (1, 4) and 0.12 < i / n < 0.8 else 0)
        q.muka(R[0], [(0, 0)] * 6, BILAH)
    bilah([(0, 0.450), (0, 0.560), (0, 0.690), (0, 0.806)], 0.021, 0.0090)
    for s in (1, -1):
        bilah([(0.004 * s, 0.446), (0.060 * s, 0.462), (0.082 * s, 0.530), (0.072 * s, 0.620), (0.070 * s, 0.715)], 0.0155, 0.0075)


def buat(TULANG, SENDI):
    B = {k: Bagian() for k in TULANG}
    badan(B)
    lengan(B, 1, 'Ki', TOSKA, badak)
    lengan(B, -1, 'Ka', JINGGA, macan)
    tungkai(B, 1, 'Ki', MALAM)
    tungkai(B, -1, 'Ka', COKELAT)
    trisula(B['keris'], SENDI['keris'])
    return kulit(B, SENDI, TEBAL)


def buat_mesin(TULANG, SENDI):
    """What makes animals of the parts in flight: head, wings and tails, folded away once the parts have joined."""
    B = {k: Bagian() for k in TULANG}
    q = B['tudung']  # the eagle flies head first, along +y
    q.bubut([0, 0.792, -0.004], [0, 1, 0], [(0.0, 0), (0.104, 0), (0.108, 0.016), (0.106, 0.026), (0.096, 0.080), (0.080, 0.110), (0.0, 0.112)], 16, lambda j: [EMAS, EMAS, EMAS, COKELAT, COKELAT, HITAM][j], pipih=(1, 0.74))
    elang(Letak(q, [0, 0.940, -0.006], 0.098, putarX(-90)))
    for k, s in (('Ki', 1), ('Ka', -1)):
        q = B['sayap' + k]
        q.cermin = s
        q.prisma('xy', [(0.118, 0.775), (0.240, 0.735), (0.300, 0.700), (0.290, 0.665), (0.118, 0.640)], -0.044, -0.022, COKELAT, 0.004)
        for i, u in enumerate(((0.460, 0.660), (0.462, 0.600), (0.430, 0.545), (0.380, 0.505), (0.316, 0.485), (0.246, 0.490))):
            bulu(q, (0.270 - 0.024 * i, 0.705 - 0.008 * i), u, 0.021, -0.034 - 0.003 * (i % 2), HITAM if i % 2 else COKELAT, EMAS, 0.005)
    for k, s, kepala, w in (('Ki', 1, badak, TOSKA), ('Ka', -1, macan, JINGGA)):
        q = B['hidung' + k]  # the arms fly fist first, along -y
        q.cermin = s
        q.bubut([0.196, 0.458, 0], [0, -1, 0], [(0.0, 0), (0.052, 0), (0.056, 0.014), (0.054, 0.022), (0.052, 0.090), (0.0, 0.092)], 12, lambda j: [EMAS, EMAS, EMAS, w, HITAM][j])
        kepala(Letak(q, [0.196, 0.330, 0.0], 0.070, putarX(90) @ np.diag([-1.0, -1.0, 1.0])))
        q = B['sirip' + k]
        q.cermin = s
        for m in (1, -1):  # legs of the animal, stretched backwards, and the engines
            f = lambda L: [(0.196 + m * (x - 0.196), y) for x, y in L]
            q.prisma('xy', f([(0.236, 0.482), (0.272, 0.520), (0.286, 0.610), (0.272, 0.690), (0.250, 0.690), (0.252, 0.612), (0.236, 0.566)]), -0.020, 0.020, w, 0.006)
            q.prisma('xy', f([(0.246, 0.686), (0.276, 0.686), (0.272, 0.724), (0.250, 0.724)]), -0.022, 0.022, EMAS, 0.004)
            q.bubut([0.196, 0.640, m * 0.058], [0, 1, 0], [(0.0, -0.05), (0.014, -0.045), (0.022, -0.02), (0.022, 0.03), (0.018, 0.036), (0.027, 0.066), (0.022, 0.066), (0.010, 0.036), (0.0, 0.034)], 14, lambda j: [BAJA, BAJA, PUTIH, EMAS, BAJA, BAJA, HITAM, HITAM][j], lambda j: LAMPU if j == 7 else 0)
        tanduk(q, [(0.196, 0.560, -0.040), (0.196, 0.680, -0.090), (0.196, 0.790, -0.070)], 0.014, w, 8, HITAM)
    for k, s, w in (('Ki', 1, MALAM), ('Ka', -1, COKELAT)):
        q = B['moncong' + k]  # the legs fly thigh first, along +y
        q.cermin = s
        q.bubut([0.080, 0.404, 0.006], [0, 1, 0], [(0.0, 0), (0.066, 0), (0.071, 0.014), (0.069, 0.026), (0.064, 0.086), (0.0, 0.088)], 12, lambda j: [EMAS, EMAS, EMAS, w, HITAM][j], pipih=(0.92, 1.02))
        banteng(Letak(q, [0.080, 0.545, 0.004], 0.092, putarX(-68)), w)
        q = B['ekor' + k]
        q.cermin = s
        for x in (0.036, 0.132):  # hind legs
            q.prisma('zy', [(-0.056, 0.180), (-0.020, 0.150), (-0.026, 0.060), (-0.050, -0.020), (-0.080, -0.020), (-0.070, 0.070), (-0.090, 0.130)], x - 0.014, x + 0.014, w, 0.005)
            q.prisma('zy', [(-0.048, -0.010), (-0.046, -0.060), (-0.084, -0.060), (-0.082, -0.010)], x - 0.016, x + 0.016, PUTIH, 0.004)
        for x in (0.056, 0.112):
            q.bubut([x, 0.096, -0.076], [0, -1, 0], [(0.0, -0.05), (0.018, -0.044), (0.025, -0.02), (0.025, 0.028), (0.022, 0.036), (0.032, 0.072), (0.026, 0.072), (0.012, 0.036), (0.0, 0.034)], 14, lambda j: [BAJA, BAJA, PUTIH, EMAS, BAJA, BAJA, HITAM, HITAM][j], lambda j: LAMPU if j == 7 else 0)
    return kulit(B, SENDI, TEBAL)
