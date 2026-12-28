"""Models Kalabaja, the kaiju of steel: blender -b --python baja.py -- baja <out.blend> [uTEXTURE] [kasar] [foto=FOLDER]

The design is our own: a machine that the saucers built after the horned kaiju. It carries their mark, a bronze gong
with a glowing boss, on its chest; its horns are blades, one slit runs round the skull in place of eyes, and cooling fins
stand in two rows down the back. Plates hang on the joints of tulang.py; gerak_kaiju.py animates them.
"""
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesin as M
import pahat as P
from lempeng import Bagian, bahan_cepat, bersih, geser, kotak8, kulit
from pahat import catat
from tulang import EKOR, R_EKOR, RUAS, SENDI, TULANG, bangun

bangun('baja')
KASAR = 'kasar' in M.A
TERANG, SEDANG, GELAP, MERAH, GONG, HITAM, TAJAM = range(20, 27)
M.CAT.clear()
M.CAT.update({TERANG: ((0.30, 0.315, 0.33), 0.36, 0.85), SEDANG: ((0.135, 0.145, 0.155), 0.42, 0.8), GELAP: ((0.045, 0.048, 0.054), 0.5, 0.7), MERAH: ((0.27, 0.014, 0.018), 0.34, 0.45), GONG: ((0.42, 0.225, 0.065), 0.33, 0.95), HITAM: ((0.016, 0.017, 0.02), 0.4, 0.4), TAJAM: ((0.52, 0.53, 0.55), 0.2, 0.95)})
PIJAR = 0.8


def ruas(q, a, b, r0, r1, cat, sisi=10, pipih=(1, 1), kerah=None, nyala=0):
    """Tapered limb from a to b with bevelled ends and, if asked, a collar in another paint."""
    a, b = np.array(a, float), np.array(b, float)
    L = np.linalg.norm(b - a)
    e = min(0.006, L * 0.2)
    prof = [(0, 0), (r0 - e, 0), (r0, e), (r1, L - e), (r1 - e, L), (0, L)]
    c = lambda j: cat
    if kerah:
        k = r0 + (r1 - r0) * 0.45
        prof = [(0, 0), (r0 - e, 0), (r0, e), (k, L * 0.42), (k + 0.005, L * 0.44), (k + 0.005, L * 0.54), (k, L * 0.56), (r1, L - e), (r1 - e, L), (0, L)]
        c = lambda j: kerah if 3 <= j <= 5 else cat
    q.bubut(a, b - a, prof, sisi, c, nyala, pipih, fase=math.pi / sisi)


def cakar(q, P0, P1, P2, r, tebal, cat=TAJAM):
    """Curved blade through three points, thin sideways."""
    a, b, c = (np.array(p, float) for p in (P0, P1, P2))
    n = 7
    T = [(1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c for t in np.linspace(0, 1, n + 1)]
    R = []
    for i, p in enumerate(T):
        d = T[min(n, i + 1)] - T[max(0, i - 1)]
        d /= np.linalg.norm(d)
        x = np.array([1.0, 0, 0]) - d * d[0]
        x /= np.linalg.norm(x)
        y = np.cross(d, x)
        w = r * (1 - i / n) ** 0.8 + 0.0006
        R.append([p + x * tebal * (1 - 0.7 * i / n), p + y * w, p - x * tebal * (1 - 0.7 * i / n), p - y * w])
    for i in range(n):
        for j in range(4):
            k = (j + 1) % 4
            q.muka([R[i][j], R[i][k], R[i + 1][k], R[i + 1][j]], [(j, i * 0.4), (j + 1, i * 0.4), (j + 1, i * 0.4 + 0.4), (j, i * 0.4 + 0.4)], cat)
    q.muka(R[0][::-1], [(0, 0)] * 4, cat)
    q.muka(R[n], [(0, 0)] * 4, cat)


def sirip(q, y, z, naik, r, x):
    """Two cooling fins side by side, with a glowing slot in each."""
    for s in (1, -1):
        q.cermin = s
        d = [(z + 0.035, y - r * 0.5), (z + 0.035, y + r * 0.42), (z - 0.03, y + r * 0.62 + naik * 0.3), (z - naik, y + r * 0.9 + naik * 0.62), (z - naik * 0.82, y + r * 0.35 + naik * 0.25), (z - 0.022, y - r * 0.55)]
        q.prisma('zy', d, x - 0.006, x + 0.006, GELAP, 0.002, susut=(0.96, 0.96))
        m = np.mean(d, 0)
        q.prisma('zy', [tuple(m + (np.array(p) - m) * 0.52) for p in d], x + 0.004, x + 0.0085, MERAH, 0.001, nyala=PIJAR * 0.55)
    q.cermin = 1


def batang_tubuh(B):
    q = B['pinggul']
    q.prisma('zy', [(-0.088, 0.352), (0.052, 0.325), (0.098, 0.372), (0.090, 0.436), (-0.070, 0.452), (-0.112, 0.412)], -0.083, 0.083, SEDANG, 0.010)
    q.prisma('zy', [(0.030, 0.318), (0.088, 0.330), (0.116, 0.376), (0.104, 0.424), (0.060, 0.430)], -0.040, 0.040, MERAH, 0.006)
    q.prisma('xy', geser([(-1, 1), (1, 1), (0.6, -0.5), (0, -1), (-0.6, -0.5)], 0, 0.382, 0.026), 0.104, 0.118, GONG, 0.003)
    for s in (1, -1):
        q.cermin = s
        q.bubut([0.070, 0.376, 0], [1, 0, 0], [(0, 0), (0.066, 0), (0.070, 0.010), (0.062, 0.030), (0.044, 0.034), (0, 0.034)], 16, lambda j: GONG if j == 3 else GELAP)
    q.cermin = 1
    sirip(q, 0.436, -0.085, 0.055, 0.045, 0.028)
    q = B['perut']
    for i in range(6):
        y, r = 0.434 + i * 0.0165, 0.094 + (i % 2) * 0.006
        q.prisma('xz', kotak8(r, r * 0.92, 0, 0.004), y, y + 0.0165, GELAP if i % 2 else HITAM, 0.004)
    for i in range(3):
        y = 0.447 + i * 0.027
        q.prisma('xy', [(-0.050, y), (0.050, y), (0.058, y + 0.021), (-0.058, y + 0.021)], 0.086, 0.110, SEDANG, 0.004, susut=(0.9, 0.9))
    sirip(q, 0.500, -0.082, 0.075, 0.050, 0.030)
    q = B['dada']
    q.prisma('xy', [(-0.080, 0.524), (0.080, 0.524), (0.124, 0.566), (0.130, 0.622), (-0.130, 0.622), (-0.124, 0.566)], -0.084, 0.108, SEDANG, 0.010)
    q.prisma('xy', [(-0.062, 0.520), (0.062, 0.520), (0.096, 0.562), (0.096, 0.614), (-0.096, 0.614), (-0.096, 0.562)], 0.100, 0.136, TERANG, 0.007, susut=(0.86, 0.9))
    # the gong of the saucers
    q.bubut([0, 0.584, 0.126], [0, 0.10, 1], [(0.066, 0), (0.068, 0.014), (0.063, 0.021), (0.056, 0.018), (0.050, 0.013), (0.034, 0.015), (0.031, 0.020), (0.028, 0.030), (0.018, 0.038), (0, 0.041)], 28, lambda j: GONG if j < 6 else TERANG, lambda j: PIJAR if j > 5 else 0)
    for s in (1, -1):
        q.cermin = s
        for i in range(4):
            y = 0.545 + i * 0.019
            q.prisma('zy', [(-0.052, y), (0.062, y + 0.004), (0.062, y + 0.013), (-0.052, y + 0.009)], 0.118, 0.132 + 0.001 * i, HITAM if i % 2 else MERAH, 0.002)
    q.cermin = 1
    sirip(q, 0.578, -0.078, 0.105, 0.062, 0.034)
    q = B['punggung']
    q.prisma('zy', [(-0.080, 0.612), (0.112, 0.612), (0.140, 0.644), (0.122, 0.690), (0.050, 0.722), (-0.036, 0.706), (-0.078, 0.668)], -0.104, 0.104, TERANG, 0.012, susut=(1, 1))
    for s in (1, -1):
        q.cermin = s
        q.prisma('xy', [(0.014, 0.626), (0.092, 0.618), (0.112, 0.652), (0.094, 0.690), (0.030, 0.700)], 0.112, 0.152, MERAH, 0.007, susut=(0.82, 0.82), geser=(-0.004, 0.004))
        q.prisma('xy', [(0.034, 0.640), (0.080, 0.634), (0.090, 0.650), (0.040, 0.660)], 0.144, 0.153, HITAM, 0.002, nyala=0)
        q.prisma('zy', [(-0.070, 0.664), (0.040, 0.700), (0.052, 0.728), (-0.030, 0.736), (-0.082, 0.700)], 0.052, 0.096, GELAP, 0.005, susut=(0.86, 0.9))
        # two exhausts look back over the shoulders
        q.bubut([0.070, 0.704, -0.050], [0.16, 0.62, -0.75], [(0, 0), (0.022, 0), (0.025, 0.012), (0.023, 0.052), (0.028, 0.060), (0.028, 0.072), (0.021, 0.072), (0.015, 0.050), (0, 0.050)], 14, lambda j: GONG if j in (4, 5) else GELAP, lambda j: PIJAR * 0.7 if j == 7 else 0)
    q.cermin = 1
    sirip(q, 0.655, -0.072, 0.125, 0.066, 0.030)


def kepala(B):
    a, b, c = SENDI['leher1'], SENDI['leher2'], SENDI['kepala']
    for k, p, r, n in (('leher1', a, 0.066, 3), ('leher2', b, 0.058, 3)):
        q, u = B[k], (b if k == 'leher1' else c) - p
        for i in range(n):
            ruas(q, p + u * (i / n - 0.10), p + u * ((i + 0.86) / n), r - i * 0.003, r - i * 0.003 - 0.003, GELAP if i % 2 else SEDANG, 12)
        L = np.linalg.norm(u)
        for s in (1, -1):
            q.cermin = s
            ruas(q, p + [r * 0.80, 0, r * 0.45], p + u * 0.95 + [r * 0.66, 0, r * 0.42], 0.0095, 0.0095, TERANG, 8)
        q.cermin = 1
        catat(k, round(L, 3))
    q = B['kepala']
    q.prisma('zy', [(0.110, 0.782), (0.150, 0.764), (0.215, 0.776), (0.312, 0.776), (0.334, 0.790), (0.322, 0.812), (0.262, 0.830), (0.190, 0.858), (0.140, 0.862), (0.106, 0.832)], -0.034, 0.034, TERANG, 0.007)
    q.prisma('zy', [(0.196, 0.850), (0.262, 0.828), (0.326, 0.808), (0.318, 0.822), (0.250, 0.850), (0.170, 0.880), (0.120, 0.872)], -0.012, 0.012, MERAH, 0.003)
    for s in (1, -1):
        q.cermin = s
        q.prisma('zy', [(0.108, 0.784), (0.152, 0.768), (0.232, 0.782), (0.238, 0.806), (0.176, 0.848), (0.116, 0.838)], 0.030, 0.056, SEDANG, 0.006, susut=(0.8, 0.8))
        q.prisma('zy', [(0.196, 0.779), (0.312, 0.779), (0.322, 0.791), (0.262, 0.803), (0.206, 0.806)], 0.030, 0.044, TERANG, 0.005, susut=(0.92, 0.8))
        # one slit from cheek to cheek
        q.prisma('zy', [(0.186, 0.815), (0.262, 0.806), (0.312, 0.798), (0.313, 0.805), (0.262, 0.816), (0.190, 0.829)], 0.0325, 0.0405, HITAM, 0.0015, susut=(0.94, 0.8), nyala=PIJAR * 1.2)
        q.prisma('zy', [(0.172, 0.834), (0.256, 0.822), (0.326, 0.805), (0.322, 0.813), (0.250, 0.834), (0.176, 0.850)], 0.020, 0.047, GELAP, 0.003, susut=(0.96, 0.84))
        q.bubut([0.050, 0.822, 0.146], [1, 0.12, -0.05], [(0, 0), (0.024, 0), (0.026, 0.006), (0.022, 0.014), (0.012, 0.018), (0, 0.018)], 12, lambda j: GONG if j == 2 else GELAP)
        # horns: buffalo in outline, blades in section
        L = [(0.052, 0.812), (0.092, 0.812), (0.140, 0.832), (0.176, 0.878), (0.184, 0.936), (0.166, 0.996), (0.160, 0.938), (0.144, 0.892), (0.112, 0.862), (0.072, 0.850), (0.052, 0.846)]
        q.prisma('xy', L, 0.128, 0.158, GELAP, 0.005, susut=(0.98, 0.98))
        q.prisma('xy', [(0.112, 0.826), (0.142, 0.834), (0.178, 0.880), (0.186, 0.938), (0.168, 0.990), (0.170, 0.936), (0.156, 0.886), (0.128, 0.852)], 0.138, 0.148, TAJAM, 0.0015)
        for i in range(6):
            z, l = 0.226 + i * 0.0165, (0.013, 0.016, 0.013, 0.015, 0.020, 0.014)[i]
            x = 0.036 - 0.0024 * i
            q.bubut([x, 0.782, z], [0, -1, 0.05], [(0, 0), (0.0062, 0), (0.0008, l), (0, l + 0.001)], 5, TAJAM)
    q.cermin = 1
    q.bubut([0, 0.794, 0.322], [0, 0.15, 1], [(0, 0), (0.016, 0), (0.016, 0.008), (0.010, 0.012), (0, 0.012)], 8, GELAP)
    q = B['rahang']
    q.prisma('zy', [(0.158, 0.768), (0.172, 0.746), (0.232, 0.738), (0.298, 0.744), (0.320, 0.758), (0.314, 0.768), (0.190, 0.768)], -0.032, 0.032, SEDANG, 0.006, susut=(1, 1))
    q.prisma('zy', [(0.232, 0.732), (0.300, 0.738), (0.326, 0.756), (0.300, 0.762), (0.232, 0.754)], -0.018, 0.018, MERAH, 0.004)
    for s in (1, -1):
        q.cermin = s
        q.bubut([0.028, 0.770, 0.180], [1, 0, 0], [(0, 0), (0.018, 0), (0.018, 0.022), (0.013, 0.027), (0, 0.027)], 12, lambda j: GONG if j == 2 else GELAP)
        for i in range(5):
            z, l = 0.232 + i * 0.0165, (0.011, 0.013, 0.011, 0.013, 0.017)[i]
            q.bubut([0.0265 - 0.0016 * i, 0.764, z], [0, 1, 0.05], [(0, 0), (0.0056, 0), (0.0008, l), (0, l + 0.001)], 5, TAJAM)
    q.cermin = 1


def anggota(B, k, s):
    J = {n: np.abs(SENDI[n + k]) * [1, 1, np.sign(SENDI[n + k][2]) or 1] for n in ('bahu', 'lengan', 'siku', 'tangan', 'jari', 'paha', 'betis', 'telapak', 'ujung')}
    q = B['bahu' + k]
    q.cermin = s
    c = J['lengan']
    for i, (r, h, w) in enumerate(((0.070, 0.0, TERANG), (0.056, 0.022, MERAH), (0.040, 0.044, GELAP))):  # domes over the shoulder, one on the other
        q.bubut(c + np.array([0.55, 0.80, -0.12]) * (h - 0.006), [0.55, 0.80, -0.12], [(0, 0), (r, 0), (r + 0.003, 0.008), (r * 0.92, 0.022), (r * 0.66, 0.036), (r * 0.3, 0.043), (0, 0.044)], 14, lambda j, w=w: GONG if j == 1 else w)
    cakar(q, c + [0.040, 0.062, -0.016], c + [0.084, 0.100, -0.030], c + [0.090, 0.155, -0.062], 0.016, 0.010)
    ruas(q, [0.070, 0.656, 0.050], c, 0.044, 0.040, GELAP)
    q = B['lengan' + k]
    q.cermin = s
    q.bubut(c - [0.040, 0, 0], [1, 0, 0], [(0, 0), (0.036, 0), (0.042, 0.008), (0.042, 0.072), (0.034, 0.080), (0, 0.080)], 14, GELAP)
    ruas(q, c, J['siku'], 0.036, 0.029, SEDANG, 10, kerah=GONG)
    q = B['siku' + k]
    q.cermin = s
    e, w = J['siku'], J['tangan']
    q.bubut(e - [0.036, 0, 0], [1, 0, 0], [(0, 0), (0.026, 0), (0.032, 0.007), (0.032, 0.065), (0.026, 0.072), (0, 0.072)], 14, lambda j: GONG if j in (1, 3) else GELAP)
    u = (w - e) / np.linalg.norm(w - e)
    ruas(q, e + u * 0.012, w + u * 0.004, 0.036, 0.040, TERANG, 8, pipih=(1.05, 0.95), kerah=MERAH)
    for i in range(3):  # blades along the forearm
        p = e + u * (0.022 + i * 0.030) + [0.012, 0.024, -0.012]
        cakar(q, p, p + [0.012, 0.030, -0.016], p + [0.016, 0.046, -0.052], 0.013, 0.005)
    q = B['tangan' + k]
    q.cermin = s
    v = (J['jari'] - w) / np.linalg.norm(J['jari'] - w)
    ruas(q, w - v * 0.002, J['jari'] + v * 0.004, 0.030, 0.033, GELAP, 8, pipih=(1.15, 0.8))
    cakar(q, w + [-0.030, -0.008, 0.012], w + [-0.052, -0.026, 0.040], w + [-0.040, -0.058, 0.066], 0.013, 0.008)
    q = B['jari' + k]
    q.cermin = s
    f = J['jari']
    for i in (-1, 0, 1):
        p = f + [i * 0.022, 0, 0]
        ruas(q, p - v * 0.004, p + v * 0.022, 0.0135, 0.012, SEDANG, 8)
        cakar(q, p + v * 0.016, p + v * 0.052 + [i * 0.006, 0.010, 0.006], p + v * 0.080 + [i * 0.010, -0.022, 0.0], 0.0135, 0.008)
    q = B['paha' + k]
    q.cermin = s
    q.prisma('zy', [(-0.066, 0.392), (0.020, 0.424), (0.082, 0.384), (0.156, 0.258), (0.166, 0.206), (0.120, 0.176), (0.076, 0.196), (0.000, 0.264), (-0.060, 0.326)], 0.064, 0.150, SEDANG, 0.010)
    q.prisma('zy', [(-0.046, 0.384), (0.018, 0.406), (0.070, 0.370), (0.118, 0.282), (0.066, 0.262), (0.004, 0.300), (-0.040, 0.340)], 0.146, 0.172, TERANG, 0.007, susut=(0.86, 0.88))
    q.prisma('zy', [(-0.012, 0.372), (0.022, 0.382), (0.052, 0.358), (0.078, 0.310), (0.056, 0.300), (0.012, 0.330)], 0.168, 0.176, MERAH, 0.003)
    q = B['betis' + k]
    q.cermin = s
    l = J['betis']
    q.bubut([0.052, l[1], l[2]], [1, 0, 0], [(0, 0), (0.038, 0), (0.044, 0.008), (0.044, 0.098), (0.038, 0.106), (0, 0.106)], 16, lambda j: GONG if j in (1, 3) else GELAP)
    q.prisma('zy', [(0.096, 0.236), (0.150, 0.244), (0.178, 0.206), (0.150, 0.160), (0.070, 0.078), (0.032, 0.044), (-0.032, 0.048), (-0.040, 0.092), (0.026, 0.150), (0.080, 0.196)], 0.066, 0.146, TERANG, 0.009)
    q.prisma('xy', [(0.106, 0.268), (0.134, 0.236), (0.126, 0.196), (0.106, 0.176), (0.086, 0.196), (0.078, 0.236)], 0.158, 0.194, MERAH, 0.006, susut=(0.6, 0.66), geser=(0, 0.012))
    ruas(q, [0.106, 0.214, 0.074], [0.106, 0.088, -0.052], 0.013, 0.010, TAJAM, 10)
    q.prisma('zy', [(0.040, 0.142), (0.104, 0.198), (0.122, 0.180), (0.062, 0.108), (0.012, 0.074), (-0.012, 0.084)], 0.144, 0.156, GELAP, 0.003)
    q = B['telapak' + k]
    q.cermin = s
    q.bubut([0.058, 0.058, 0], [1, 0, 0], [(0, 0), (0.034, 0), (0.038, 0.008), (0.038, 0.086), (0.034, 0.094), (0, 0.094)], 14, GELAP)
    q.prisma('zy', [(-0.066, 0.004), (0.078, 0.004), (0.078, 0.046), (0.034, 0.080), (-0.040, 0.076), (-0.072, 0.040)], 0.052, 0.158, SEDANG, 0.008)
    cakar(q, [0.105, 0.036, -0.056], [0.105, 0.040, -0.096], [0.105, 0.002, -0.118], 0.020, 0.013)
    q = B['ujung' + k]
    q.cermin = s
    for i in (-1, 0, 1):
        x = 0.105 + i * 0.040
        q.prisma('zy', [(0.070, 0.004), (0.142, 0.004), (0.140, 0.030), (0.108, 0.050), (0.070, 0.052)], x - 0.0165, x + 0.0165, TERANG if i else MERAH, 0.005)
        cakar(q, [x, 0.028, 0.132], [x + i * 0.004, 0.040, 0.168], [x + i * 0.008, 0.002, 0.196], 0.0165, 0.011)


def ekor(B):
    for i in range(RUAS):
        q, a, b = B[f'ekor{i}'], EKOR[i], EKOR[i + 1]
        u, r0, r1 = b - a, R_EKOR[i] * 0.90, R_EKOR[i + 1] * 0.90
        r0, r1 = max(r0, 0.017), max(r1, 0.014)
        ruas(q, a - u * 0.10, a + u * 0.66, r0, r0 * 0.4 + r1 * 0.6, SEDANG if i % 2 else TERANG, 10, fasa_ok(i))
        ruas(q, a + u * 0.60, a + u * 1.02, r1 * 0.80, r1 * 0.80, HITAM, 10)
        f = 1 - i / 13
        for s in (1, -1):
            q.cermin = s
            p = a + u * 0.25 + [r0 * 0.42, r0 * 0.80, 0]
            cakar(q, p, p + [0.004, 0.040 * f, -0.006], p + [0.010, 0.066 * f, -0.052 * f], 0.024 * f, 0.006, GELAP)
        q.cermin = 1
    q, a = B[f'ekor{RUAS - 1}'], EKOR[RUAS]  # a drill at the end
    n = 5
    for i in range(n):
        r = 0.034 * (1 - i / n)
        q.bubut(a + np.array([0, 0.001, -0.017]) * i, [0, 0.06, -1], [(0, 0), (r, 0.002), (r * 0.72, 0.017), (0, 0.018)], 9, TAJAM if i % 2 else GELAP, fase=i * 0.35)


def fasa_ok(i):
    return (1.0, 0.94) if i < 4 else (1.0, 1.0)


def buat():
    B = {k: Bagian() for k in TULANG}
    batang_tubuh(B)
    kepala(B)
    anggota(B, 'Ki', 1)
    anggota(B, 'Ka', -1)
    ekor(B)
    return kulit(B, SENDI)


SUDUT = {'1': ([0.95, 0.75, 1.55], [0, 0.46, -0.08], 50), '2': ([-1.25, 0.95, -1.35], [0, 0.42, -0.2], 50), '3': ([0.45, 0.88, 0.75], [0.0, 0.79, 0.16], 60), '4': ([0, 0.55, 1.9], [0, 0.48, 0], 55)}
O = buat()
catat(sum(P.segitiga(o) for o in O), 'triangles')
if KASAR:
    bahan_cepat(O)
    P.potret_semua(M.FOTO, 'baja', O, SUDUT, ukuran=(700, 700), contoh=16)
    sys.exit()
s = P.satukan(O, 'Kaiju')
M.bentang(s, 0.0022)
M.panggang_sendiri(s, 9.0, 0.0016, lambda k: np.clip(k / PIJAR, 0, 1.3) * np.array([1.0, 0.10, 0.05]), garis=0.7, petak=(0.62, 0.74), ao_jauh=0.07)
bersih(s)
if M.FOTO:
    P.potret_semua(M.FOTO, 'baja', [s], SUDUT, ukuran=(700, 700), contoh=16)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(M.KELUAR))
catat('done')
