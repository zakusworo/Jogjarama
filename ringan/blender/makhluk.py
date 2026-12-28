"""Models two creatures: blender -b --python makhluk.py -- <naga|yuyu> <out.blend> [vVOXEL] [uTEXTURE] [cepat] [foto=FOLDER]

naga: a dragon with three crowned heads, after the crowned serpents of Javanese stairs, gongs and shadow puppets.
yuyu: a river crab on two legs, after Yuyu Kangkang of the tale of Ande-Ande Lumut.
Both designs are our own. Lengths are fractions of the height and the joints come from tulang.py. `cepat` only draws the
fine sculpture. gerak_kaiju.py binds the result to its bones; hard parts carry the name of theirs.
"""
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pahat as P
from pahat import catat, derau, fbm, halus, putar, sel
from tulang import EKOR, R_EKOR, SENDI, bangun, rusuk

A = sys.argv[sys.argv.index('--') + 1:]
APA, KELUAR = A[0], A[1]
V = float(next((a[1:] for a in A if a[0] == 'v' and a[1:2] == '0'), 0.0026))
UK = int(next((a[1:] for a in A if a.startswith('u') and a[1:].isdigit()), 2048))
FOTO = next((a[5:] for a in A if a.startswith('foto=')), None)
P.siap()
bangun(APA)
rng = np.random.default_rng({'naga': 33, 'yuyu': 71}[APA])
SUDUT = {'1': ([1.15, 0.80, 1.75], [0, 0.48, -0.05], 46), '2': ([-1.35, 1.0, -1.6], [0, 0.46, -0.15], 46), '3': ([0.35, 0.92, 0.95], [0.0, 0.80, 0.14], 56), '4': ([0, 0.55, 2.2], [0, 0.50, 0], 52)}
S2 = (('Ki', 1), ('Ka', -1))


def cm(s, *q):
    return np.array([q[0] * s, *q[1:]], float)


class Karya:
    """Collects a sculpture: soft volumes, hard cones and plates. Every hard part knows its bone and its paint."""

    def __init__(self):
        self.lunak, self.keras = [], []

    def kerucut(self, tulang, titik, r, sisi, ruas, cat, pipih=1, puntir=0):
        self.keras.append(('kerucut', tulang, np.array(titik, float), np.array(r, float), sisi, ruas, cat, pipih, puntir))

    def lempeng(self, tulang, v, f, cat, halusnya=1):
        self.keras.append(('lempeng', tulang, np.array(v, float), f, halusnya, None, cat, 1, 0))

    def bola(self, tulang, c, r, cat, arah=None):
        self.keras.append(('bola', tulang, np.array(c, float), r, 0, None, cat, arah, 0))

    def bangun(self, rapat):
        """Hard parts as objects, fine (with paint) or coarse."""
        O = []
        for i, (jenis, tul, a, b, sisi, ruas, cat, pipih, puntir) in enumerate(self.keras):
            if jenis == 'kerucut':
                o = P.tanduk(f'k{i}', a, b, sisi * (3 if rapat else 1), ruas * (3 if rapat else 1), puntir, pipih)
                u = np.append(np.repeat(np.linspace(0, 1, ruas * (3 if rapat else 1) + 1)[:-1], sisi * (3 if rapat else 1)), 1.0)
            elif jenis == 'lempeng':
                o = P.mesh(f'k{i}', a, b)
                if rapat and sisi:
                    P.ubah(o, 'BEVEL', width=0.0016, segments=2, limit_method='ANGLE')
                    P.ubah(o, 'SUBSURF', levels=2, subdivision_type='SIMPLE')
                u = np.zeros(len(o.data.vertices))
            else:
                bpy.ops.mesh.primitive_uv_sphere_add(segments=30 if rapat else 12, ring_count=20 if rapat else 8, radius=float(b), location=P.ke_blender(a[None])[0])
                o = bpy.context.object
                bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
                u = np.zeros(len(o.data.vertices))
            if rapat:
                q, n = P.titik(o), P.arah(o)
                w, t, d = CAT[cat](q, n, u, a, b, pipih)
                P.pindah(o, q + n * np.broadcast_to(np.asarray(d, float), len(q))[:, None])
                P.warnai(o, 'warna', np.clip(w, 0.003, 1))
                P.warnai(o, 'topeng', t)
            o.vertex_groups.new(name=tul).add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
            O.append(o)
        return O


def topeng(n, kasar, logam=0.0, nyala=0.0):
    return np.stack([np.broadcast_to(np.asarray(q, float), n) for q in (kasar, logam, nyala)], 1)


# paint of hard parts: colour, (roughness, metal, glow) and relief from points, normals and the way along a cone

def tanduk_(pangkal, ujung, cincin=30.0):
    def f(q, n, u, *_):
        c = np.array(pangkal) + (np.array(ujung) - np.array(pangkal)) * halus(0.2, 0.9, u)[:, None]
        r = np.abs(np.sin(u * cincin + 2 * derau(q, 40.0, 5))) ** 0.6
        return c * (0.7 + 0.5 * fbm(q, 60.0, 3, 2) * (0.7 + 0.5 * r))[:, None], topeng(len(q), 0.5), (r - 0.6) * 0.0014 * (1 - u) ** 1.2
    return f


def emas_(q, n, u, *_):
    aus = fbm(q, 55.0, 4, 8)
    ukir = np.abs(np.sin(q[:, 1] * 420 + 3 * derau(q, 60.0, 4))) ** 3
    c = np.array([0.62, 0.36, 0.08]) * (0.45 + 0.75 * aus)[:, None] * (1 - 0.35 * ukir)[:, None]
    return c, topeng(len(q), 0.28 + 0.25 * (1 - aus), 0.92), 0.0005 * (0.5 - ukir)


def permata_(q, n, u, *_):
    return np.tile([0.02, 0.42, 0.16], (len(q), 1)), topeng(len(q), 0.1, 0, 0.75), 0.0


def mata_(rgb):
    def f(q, n, u, c, r, arah):
        a = (q - c) / r
        s = a @ (np.array(arah, float) / np.linalg.norm(arah))
        samping = np.cross(arah, [0, 1, 0])
        celah = np.abs(a @ (samping / np.linalg.norm(samping)))
        w = halus(0.5, 0.72, s) * (1 - (celah < 0.13) * (s > 0.5))
        return np.array([0.03, 0.02, 0.015]) + w[:, None] * np.array(rgb), topeng(len(q), 0.12, 0, w), 0.0
    return f


CAT = {'gigi': tanduk_([0.34, 0.25, 0.15], [0.66, 0.57, 0.42], 0), 'cakar': tanduk_([0.05, 0.04, 0.035], [0.22, 0.17, 0.12], 12), 'emas': emas_, 'permata': permata_}


# the dragon

def buat_naga(K):
    CAT['tanduk'] = tanduk_([0.05, 0.035, 0.02], [0.52, 0.40, 0.22], 34)
    CAT['mata'] = mata_([0.25, 1.0, 0.35])
    t = P.Tanah([-0.76, -0.02, -0.95], [0.76, 1.01, 0.36], V)
    t.telur([0, 0.40, -0.02], [0.098, 0.100, 0.118], k=0.03)
    t.telur([0, 0.475, 0.012], [0.088, 0.120, 0.090], k=0.05)
    t.telur([0, 0.590, 0.035], [0.128, 0.110, 0.106], putar(0.22), k=0.05)
    t.telur([0, 0.655, 0.02], [0.118, 0.062, 0.080], putar(0.2), k=0.04)
    t.rantai(EKOR, R_EKOR * 0.92, k=0.03)
    for k, s in S2:
        t.telur(cm(s, 0.056, 0.618, 0.104), [0.060, 0.050, 0.044], putar(0.25, s * 0.25, s * 0.15), k=0.014)
        J = {n: SENDI[n + k] for n in ('lengan', 'siku', 'tangan', 'jari', 'paha', 'betis', 'telapak')}
        t.telur(J['lengan'], [0.050, 0.054, 0.052], k=0.02)
        t.batang(J['lengan'], J['siku'], 0.036, 0.027, k=0.018)
        t.telur(J['lengan'] * 0.45 + J['siku'] * 0.55 + [0, 0, 0.012], [0.025, 0.036, 0.026], k=0.012)
        t.batang(J['siku'], J['tangan'], 0.030, 0.020, k=0.013)
        t.telur((J['tangan'] + J['jari']) / 2, [0.025, 0.020, 0.028], k=0.012)
        for i in (-1, 0, 1):
            t.rantai([J['jari'] + [i * 0.015, 0.002, -0.006], J['jari'] + [i * 0.022, -0.010, 0.022], J['jari'] + [i * 0.025, -0.026, 0.034]], [0.0115, 0.0105, 0.009], k=0.006)
        h, l, e = cm(s, 0.100, 0.376, 0), J['betis'], J['telapak']
        t.batang(h, l, 0.080, 0.047, k=0.035)
        t.telur(cm(s, 0.118, 0.315, 0.058), [0.050, 0.092, 0.064], putar(-0.65), k=0.02)
        t.telur(l + [0, 0.004, 0.010], [0.036, 0.036, 0.030], k=0.012)
        t.batang(l, e, 0.045, 0.030, k=0.016)
        t.telur(cm(s, 0.109, 0.155, 0.046), [0.038, 0.062, 0.038], putar(0.6), k=0.018)
        t.telur(cm(s, 0.105, 0.034, 0.018), [0.044, 0.036, 0.060], k=0.018)
        for i in (-1, 0, 1):
            t.rantai([cm(s, 0.105, 0.034, 0.055) + [i * 0.026, 0, 0], cm(s, 0.105, 0.030, 0.095) + [i * 0.038, 0, 0], cm(s, 0.105, 0.019, 0.130) + [i * 0.044, 0, 0]], [0.022, 0.020, 0.017], k=0.01)
        t.rantai([cm(s, 0.105, 0.036, -0.02), cm(s, 0.110, 0.022, -0.058)], [0.023, 0.015], k=0.012)
    # necks: a serpent's curve from the chest to each head
    LEHER = [('kepala', [np.array([0, 0.62, 0.04]), SENDI['leher1'], SENDI['leher2'], SENDI['kepala'] + [0, 0.006, -0.004]], (0.082, 0.062, 0.048, 0.040), np.eye(3))]
    for k, s in S2:
        LEHER.append(('muka' + k, [cm(s, 0.030, 0.615, 0.02), SENDI['samping1' + k], SENDI['samping2' + k], SENDI['samping3' + k], SENDI['muka' + k] + [0, 0.006, -0.004]], (0.070, 0.058, 0.047, 0.041, 0.036), putar(0.06, s * 0.16, 0)))
    for _, L, r, _ in LEHER:
        t.rantai(L, r, k=0.026)
    RAHANG = []
    for i, (tul, L, r, R) in enumerate(LEHER):
        q0, b = SENDI[tul], 1.10 if i == 0 else 0.98
        k_ = lambda x, y, z: q0 + R @ (np.array([x, y, z]) * b)
        KE = lambda c, e, k=0.01, kurang=False, rot=None: t.telur(k_(*c), np.array(e) * b, R if rot is None else R @ rot, k * b, kurang)
        KE([0, 0.016, 0.008], [0.040, 0.034, 0.044], 0.02)
        KE([0, 0.010, 0.060], [0.029, 0.020, 0.055], 0.018)
        KE([0, 0.010, 0.112], [0.021, 0.0145, 0.030], 0.012)
        t.batang(k_(0, 0.040, 0.020), k_(0, 0.022, 0.110), 0.0095 * b, 0.0055 * b, 0.008)
        for s in (-1, 1):
            KE([s * 0.0125, 0.020, 0.124], [0.0085, 0.0075, 0.011], 0.006)
            t.batang(k_(s * 0.040, 0.036, 0.004), k_(s * 0.019, 0.026, 0.078), 0.0115 * b, 0.0065 * b, 0.006)
            KE([s * 0.034, 0.000, 0.018], [0.015, 0.022, 0.028], 0.012)
            t.batang(k_(s * 0.031, 0.001, 0.036), k_(s * 0.019, 0.001, 0.118), 0.0085 * b, 0.0070 * b, 0.006)
            KE([s * 0.034, 0.0165, 0.048], [0.0085, 0.0062, 0.0105], 0.003, True, putar(0.2, s * 0.3, s * -0.2))
            KE([s * 0.0135, 0.0215, 0.133], [0.0036, 0.0028, 0.0060], 0.002, True, putar(0.4, s * 0.7))
        KE([0, -0.019, 0.080], [0.023, 0.018, 0.065], 0.005, True)
        # lower jaw
        g = P.Tanah(q0 - 0.13, q0 + [0.13, 0.09, 0.21], V * 0.62)
        for s in (-1, 1):
            g.rantai([k_(s * 0.031, 0.000, 0.002), k_(s * 0.031, -0.014, 0.016), k_(s * 0.024, -0.015, 0.072), k_(s * 0.010, -0.0125, 0.116)], np.array([0.012, 0.0125, 0.010, 0.009]) * b, 0.008)
        g.telur(k_(0, -0.017, 0.108), np.array([0.019, 0.010, 0.019]) * b, R, 0.008 * b)
        g.telur(k_(0, -0.024, 0.056), np.array([0.027, 0.009, 0.058]) * b, R, 0.010 * b)
        g.telur(k_(0, -0.0155, 0.058), np.array([0.011, 0.0048, 0.046]) * b, R, 0.003)
        dagu = 'rahang' if i == 0 else 'dagu' + tul[-2:]
        RAHANG.append((g, dagu))
        for s in (-1, 1):
            K.bola(tul, k_(s * 0.0305, 0.0170, 0.0475), 0.0086 * b, 'mata', R @ np.array([s * 0.74, 0.05, 0.67]))
            # antlers sweep back, whiskers hang from the nose
            K.kerucut(tul, [k_(s * 0.026, 0.040, -0.002), k_(s * 0.044, 0.066, -0.034), k_(s * 0.052, 0.078, -0.078), k_(s * 0.046, 0.108, -0.112)], np.array([0.0125, 0.0105, 0.0075, 0.0007]) * b, 9, 9, 'tanduk')
            K.kerucut(tul, [k_(s * 0.047, 0.070, -0.045), k_(s * 0.066, 0.088, -0.056), k_(s * 0.072, 0.106, -0.072)], np.array([0.0062, 0.0045, 0.0005]) * b, 6, 4, 'tanduk')
            K.kerucut(tul, [k_(s * 0.018, 0.012, 0.128), k_(s * 0.042, 0.018, 0.142), k_(s * 0.062, -0.004, 0.128), k_(s * 0.070, -0.030, 0.098)], np.array([0.0040, 0.0030, 0.0019, 0.0004]) * b, 5, 9, 'emas')
            for j, (y, z, l) in enumerate(((0.012, -0.012, 0.040), (-0.004, 0.000, 0.032), (-0.018, 0.014, 0.024))):  # frill
                K.kerucut(tul, [k_(s * 0.040, y, z), k_(s * (0.044 + l * 0.6), y + l * 0.12, z - l * 0.55), k_(s * (0.046 + l * 0.8), y + l * 0.30, z - l * 1.25)], np.array([0.0082, 0.0055, 0.0005]) * b, 6, 4, 'tanduk', 0.5)
            for j in range(7):
                u = j / 6
                x, z, l = 0.0285 - 0.0165 * u ** 1.6, 0.036 + 0.088 * u, (0.008, 0.010, 0.009, 0.011, 0.010, 0.018, 0.010)[j]
                K.kerucut(tul, [k_(s * x, 0.001, z), k_(s * x, -l * 0.5, z + 0.0005), k_(s * (x - 0.001), -l, z - l * 0.18)], np.array([0.0030, 0.0023, 0.0003]) * b, 5, 2, 'gigi')
                x, z, l = 0.0245 - 0.0145 * u ** 1.6, 0.041 + 0.080 * u, (0.007, 0.008, 0.008, 0.009, 0.009, 0.009, 0.015)[j]
                K.kerucut(dagu, [k_(s * x, -0.010, z), k_(s * x, -0.008 + l * 0.5, z), k_(s * (x - 0.001), -0.007 + l, z - l * 0.12)], np.array([0.0027, 0.0021, 0.0003]) * b, 5, 2, 'gigi')
            # wing of the crown behind the ear
            v = [(s * 0.041, 0.030, -0.004), (s * 0.052, 0.046, -0.010), (s * 0.060, 0.074, -0.026), (s * 0.050, 0.068, -0.030), (s * 0.044, 0.050, -0.026), (s * 0.040, 0.034, -0.018)]
            pelat(K, tul, [k_(*q) for q in v], R @ np.array([s * 0.004, 0, 0.002]) * b, 'emas')
        # makuta: rings and leaves of gold, the middle head wears the tallest
        tinggi = 1.25 if i == 0 else 0.85
        n = 9
        for j, (y, r0, r1, h) in enumerate(((0.040, 0.031, 0.034, 0.009), (0.049, 0.027, 0.023, 0.015 * tinggi), (0.049 + 0.015 * tinggi, 0.018, 0.013, 0.017 * tinggi), (0.049 + 0.032 * tinggi, 0.009, 0.001, 0.026 * tinggi))):
            cincin(K, tul, k_(0, y, -0.012), R @ np.array([0, 1, -0.22]), r0 * b, r1 * b, h * b, 12, 'emas')
        for j in range(n):
            a = (j / (n - 1) - 0.5) * 3.7
            h = (0.030 - 0.010 * abs(j - 4) / 4) * tinggi
            c, d = np.array([math.sin(a) * 0.032, 0.046, -0.012 + math.cos(a) * 0.032]), np.array([math.sin(a), 0, math.cos(a)])
            e = np.array([d[2], 0, -d[0]])
            v = [c - e * 0.0085, c + e * 0.0085, c + e * 0.0075 + [0, h * 0.5, 0] + d * 0.003, c + [0, h, 0] + d * 0.005, c - e * 0.0075 + [0, h * 0.5, 0] + d * 0.003]
            pelat(K, tul, [k_(*q) for q in v], R @ d * 0.0032 * b, 'emas')
        K.bola(tul, k_(0, 0.054, 0.0245), 0.0062 * b, 'permata')
        # crest down the back of the neck
        for j in range(len(L) - 1):
            a, c = L[j], L[j + 1]
            nama = {0: ['punggung', 'leher1', 'leher2'], 1: ['punggung', 'samping1', 'samping2', 'samping3']}[min(i, 1)][j]
            nama += tul[-2:] if i and j else ''
            for u in (0.15, 0.5, 0.85):
                q = a + (c - a) * u
                d = (c - a) / np.linalg.norm(c - a)
                luar = np.array([0, 0.2, -1.0]) - d * (np.array([0, 0.2, -1.0]) @ d)
                luar /= np.linalg.norm(luar)
                f = P.Tanah.kulit(t, q, luar) - luar * 0.006
                l = 0.050 * (1 - 0.13 * (j + u))
                K.kerucut(nama, [f, f + luar * l * 0.6 - d * l * 0.05, f + luar * l * 0.9 - d * l * 0.7], [l * 0.24, l * 0.17, 0.0005], 6, 4, 'tanduk', 0.4)
    # back and tail
    for y, z, nama in ((0.46, -0.10, 'perut'), (0.52, -0.09, 'perut'), (0.58, -0.085, 'dada'), (0.42, -0.115, 'pinggul')):
        f = P.Tanah.kulit(t, [0, y, 0], [0, 0.15, -1.0]) + [0, 0, 0.007]
        K.kerucut(nama, [f, f + [0, 0.020, -0.034], f + [0, 0.004, -0.066]], [0.017, 0.012, 0.0006], 6, 4, 'tanduk', 0.4)
    for i in range(12):
        a, c = EKOR[i], EKOR[i + 1]
        for u in (0.25, 0.75):
            l = 0.066 * (1 - (i + u) / 14)
            f = P.Tanah.kulit(t, a + (c - a) * u, [0, 1, -0.2]) - [0, 0.005, 0]
            K.kerucut(f'ekor{i}', [f, f + [0, l * 0.6, -l * 0.18], f + [0, l * 0.75, -l * 0.8]], [l * 0.26, l * 0.18, 0.0005], 6, 4, 'tanduk', 0.4)
    u = EKOR[-1]
    for s in (-1, 1):  # flame at the end of the tail
        for j, (a, l) in enumerate(((0.10, 0.115), (0.55, 0.085), (1.05, 0.055))):
            K.kerucut('ekor11', [u + [0, 0, 0.012], u + [s * math.sin(a) * l * 0.55, l * 0.10, -math.cos(a) * l * 0.55], u + [s * math.sin(a) * l * 0.75, l * 0.34, -math.cos(a) * l]], [0.012, 0.010, 0.0005], 6, 5, 'emas', 0.4)
    # belt of gold on chest and hips
    for y, z, r, nama in ((0.655, 0.105, 0.017, 'punggung'), (0.418, 0.090, 0.015, 'pinggul')):
        f = P.Tanah.kulit(t, [0, y, 0.03], [0, 0, 1.0])
        cincin(K, nama, f - [0, 0, 0.004], np.array([0, 0.12, 1.0]), r, r * 0.55, 0.010, 14, 'emas')
        K.bola(nama, f + [0, 0.001, 0.008], r * 0.55, 'permata')
    for k, s in S2:
        J = SENDI['jari' + k]
        for i in (-1, 0, 1):
            q = J + [i * 0.0255, -0.026, 0.034]
            K.kerucut('jari' + k, [q, q + [i * 0.002, -0.016, 0.014], q + [i * 0.002, -0.036, 0.010]], [0.0088, 0.0066, 0.0006], 7, 4, 'cakar')
            x = s * 0.105 + i * 0.044
            K.kerucut('ujung' + k, [[x, 0.024, 0.124], [x + i * 0.003, 0.027, 0.152], [x + i * 0.005, 0.003, 0.180]], [0.0150, 0.0115, 0.0010], 7, 5, 'cakar')
        K.kerucut('telapak' + k, [cm(s, 0.110, 0.023, -0.052), cm(s, 0.112, 0.022, -0.072), cm(s, 0.113, 0.004, -0.090)], [0.0120, 0.0086, 0.0008], 7, 4, 'cakar')
        sayap(K, t, k, s)
    return t, RAHANG


def pelat(K, tul, tepi, tebal, cat, halusnya=1):
    """Flat piece with an outline and a thickness; its face looks along `tebal`."""
    v, n = np.array(tepi, float), len(tepi)
    d = np.array(tebal, float)
    c = v.mean(0)
    luas = sum(np.cross(v[i] - c, v[(i + 1) % n] - c) for i in range(n))
    if luas @ d < 0:
        v = v[::-1]
    f = [[i for i in range(n)][::-1], [n + i for i in range(n)]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    K.lempeng(tul, np.concatenate([v, v + d]), f, cat, halusnya)


def cincin(K, tul, c, sumbu, r0, r1, h, sisi, cat):
    """Solid turned piece: radius r0 at its foot, r1 at its top."""
    w = np.array(sumbu, float) / np.linalg.norm(sumbu)
    u = np.cross(w, [1, 0, 0] if abs(w[0]) < 0.9 else [0, 1, 0])
    u /= np.linalg.norm(u)
    x = np.cross(w, u)
    a = np.arange(sisi) / sisi * math.tau
    L = lambda r, y: [np.array(c, float) + (u * math.cos(b) + x * math.sin(b)) * r + w * y for b in a]
    f = [list(range(sisi))[::-1], list(range(sisi, 2 * sisi))] + [[i, (i + 1) % sisi, sisi + (i + 1) % sisi, sisi + i] for i in range(sisi)]
    K.lempeng(tul, L(r0, 0) + L(max(r1, 0.0008), h), f, cat)


SAYAP = []


def sayap(K, t, k, s):
    """Arm of the wing in the volume, skin of the wing as a sheet of its own."""
    a, b, c = (SENDI[f'sayap{i}{k}'] for i in (1, 2, 3))
    t.batang(cm(s, 0.030, 0.62, -0.02), a, 0.040, 0.032, k=0.03)
    t.batang(a, b, 0.029, 0.018, k=0.015)
    t.telur(b, [0.022, 0.022, 0.022], k=0.012)
    t.batang(b, c, 0.0175, 0.012, k=0.01)
    ujung, tekuk, siku, m2, pinggang = rusuk(k, s)
    for u, m in zip(ujung, tekuk):
        t.rantai([c, m, u], [0.0100, 0.0068, 0.0030], k=0.004)
    t.rantai([b, m2, siku], [0.0110, 0.0072, 0.0030], k=0.004)
    K.kerucut('sayap2' + k, [c + [0, 0.004, 0], c + [s * 0.006, 0.040, 0.010], c + [s * 0.030, 0.064, 0.016]], [0.0100, 0.0070, 0.0006], 7, 4, 'cakar')
    K.kerucut('sayap1' + k, [b + [0, 0.008, 0], b + [s * -0.008, 0.044, 0.004], b + [s * 0.012, 0.072, 0.008]], [0.0120, 0.0080, 0.0006], 7, 4, 'cakar')
    # membranes between neighbouring ribs, sagging towards their free edge
    G = [([c, tekuk[0], ujung[0]], [c, tekuk[1], ujung[1]], 0.16), ([c, tekuk[1], ujung[1]], [c, tekuk[2], ujung[2]], 0.16), ([c, tekuk[2], ujung[2]], [c, (b + c) / 2, b, m2, siku], 0.20), ([b, m2, siku], [b, (a + b) / 2, a, (a + pinggang) / 2, pinggang], 0.22)]
    SAYAP.append((k, s, G))


def lembar_sayap(k, s, G, nu, nv, cat=True, tebal=0.0011):
    """The skin of one wing as closed sheets."""
    O = []
    for i, (A_, B_, lekuk) in enumerate(G):
        jalur = lambda L, t: np.stack([np.interp(t, np.linspace(0, 1, len(L)), np.array(L)[:, j]) for j in range(3)], 1)
        w = np.linspace(0, 1, nu + 1)
        a, b = jalur(A_, w), jalur(B_, w)
        v = np.linspace(0, 1, nv + 1)
        X = a[:, None] * (1 - v[None, :, None]) + b[:, None] * v[None, :, None]
        tepi = np.sin(np.pi * v)[None, :] * lekuk * w[:, None] ** 2  # the free edge curves in towards the wrist
        X = X + (a[0] * 0.5 + b[0] * 0.5 - X) * tepi[:, :, None]
        X[:, :, 2] -= 0.030 * np.sin(np.pi * v)[None, :] * np.sin(np.pi * 0.62 * w)[:, None]
        n = np.array([0, 0, 1.0])
        p = np.concatenate([(X + n * tebal).reshape(-1, 3), (X - n * tebal).reshape(-1, 3)])
        N, id_ = (nu + 1) * (nv + 1), lambda x, y: x * (nv + 1) + y
        f = []
        for x in range(nu):
            for y in range(nv):
                q = [id_(x, y), id_(x + 1, y), id_(x + 1, y + 1), id_(x, y + 1)]
                n_ = np.cross(p[q[1]] - p[q[0]], p[q[3]] - p[q[0]]) if x else np.cross(p[q[1]] - p[q[0]], p[q[2]] - p[q[0]])
                if n_[2] < 0:
                    q = q[::-1]
                f += [q, [N + j for j in q[::-1]]]
        tepi_ = [id_(x, 0) for x in range(nu)] + [id_(nu, y) for y in range(nv)] + [id_(x, nv) for x in range(nu, 0, -1)] + [id_(0, y) for y in range(nv, 0, -1)]
        e = {(q[j], q[(j + 1) % 4]) for q in f if max(q) < N for j in range(4)}
        for j in range(len(tepi_)):
            c, d = tepi_[j], tepi_[(j + 1) % len(tepi_)]
            f.append([d, c, N + c, N + d] if (c, d) in e else [c, d, N + d, N + c])
        o = P.mesh(f'selaput{k}{i}', p, f)
        if cat:
            q = P.titik(o)
            u = np.tile(np.repeat(w, nv + 1), 2)
            g = np.tile(np.tile(v, nu + 1), 2)
            urat = np.abs(np.sin(g * 9 + 1.6 * fbm(q, 14.0, 3, 3) + 2.0 * u)) ** 0.35
            cabang, c2, _ = sel(q * [1, 1, 0.3], 26.0, 9)
            urat2 = halus(0.0, 0.10, c2 - cabang)
            c_ = np.array([0.23, 0.040, 0.022]) * (0.55 + 0.7 * fbm(q, 9.0, 4, 6))[:, None] + np.array([0.20, 0.085, 0.022]) * (halus(0.55, 1.0, u) * 0.8)[:, None]
            c_ = c_ * (0.62 + 0.38 * urat)[:, None] * (0.75 + 0.25 * urat2)[:, None]
            P.pindah(o, q + P.arah(o) * (0.0012 * (1 - urat) + 0.0007 * (1 - urat2))[:, None])
            P.warnai(o, 'warna', np.clip(c_, 0.003, 1))
            P.warnai(o, 'topeng', topeng(len(q), 0.52))
        O.append(o)
    return O


def kulit_naga(o, rahang=False):
    """Scales in rows, a belly of broad plates, gold along the edges, light in the throat."""
    q, n = P.titik(o), P.arah(o)
    x, y, z = q.T
    W = [('kepala', np.eye(3), 1.10)] + [('muka' + k, putar(0.06, s * 0.16, 0), 0.98) for k, s in S2]
    lok = min(((q - SENDI[k]) @ R / b for k, R, b in W), key=lambda a: np.abs(a).sum()) if rahang else None
    muka = np.zeros(len(q))
    mulut = np.zeros(len(q))
    for k, R, b in W:
        l = (q - SENDI[k]) @ R / b
        d = np.linalg.norm(l - [0, 0.005, 0.055], axis=1)
        m = 1 - halus(0.075, 0.095, d)
        muka = np.maximum(muka, m)
        nl = n @ R
        dalam = halus(0.014, 0.026, l[:, 2]) * (1 - halus(0.112, 0.120, l[:, 2])) * (1 - halus(0.016, 0.022, np.abs(l[:, 0]) + 0.07 * np.maximum(0, l[:, 2] - 0.04))) * (np.abs(l[:, 1]) < 0.03)
        mulut = np.maximum(mulut, dalam * (halus(0.3, 0.8, nl[:, 1]) if rahang else halus(0.2, 0.7, -nl[:, 1]) * (l[:, 1] < 0.018)))
    badan = halus(0.30, 0.36, y) * (np.abs(x) < 0.14 + 0.2 * (y > 0.66))
    leher = halus(0.66, 0.70, y) * (1 - muka) * (z > -0.02 - 0.0 * y) * (np.abs(x) < 0.27)
    depan = halus(0.25, 0.7, n[:, 2] - 0.3 * n[:, 1]) * badan * (z > 0.02) * np.maximum(1 - halus(0.050, 0.078, np.abs(x)), leher)
    bawah = halus(0.3, 0.75, -n[:, 1]) * halus(0.03, 0.1, -z - 0.03) * (np.abs(x) < 0.12)
    perut = np.clip(depan + bawah, 0, 1) * (1 - muka)
    sayap_ = halus(0.16, 0.20, np.abs(x)) * halus(0.03, 0.07, -z) * (y > 0.40)
    f = np.where((z < -0.08) & (sayap_ < 0.5), -z * 34, y * 40 + np.abs(x) * 3) % 1.0
    ruas = halus(0.0, 0.18, f) * (1 - halus(0.80, 1.0, f))
    besar, s2, si = sel(q + 0.004 * (np.stack([derau(q, 30.0, i) for i in (1, 2, 3)], 1) - 0.5), 62.0, 21)
    kecil, k2, _ = sel(q, 150.0, 31)
    sisik, butir = halus(0.02, 0.36, s2 - besar), halus(0.0, 0.4, k2 - kecil)
    d = (1 - perut) * (1 - 0.6 * muka) * (1 - 0.7 * sayap_) * (0.0029 * (sisik - 0.5) + 0.0012 * (si - 0.5)) + 0.0008 * (butir - 0.5) + perut * 0.0046 * (ruas - 0.6)
    d = d + 0.0034 * (fbm(q, 14.0, 3, 41) - 0.5)
    P.pindah(o, q + n * (d * (1 - 0.85 * mulut))[:, None])
    atas = halus(-0.2, 0.7, n[:, 1] * 0.6 - n[:, 2] * 0.8)
    hijau, tua, emas = np.array([0.030, 0.150, 0.088]), np.array([0.010, 0.050, 0.046]), np.array([0.40, 0.235, 0.055])
    c = hijau + (tua - hijau) * np.clip(atas * 0.9 + 0.5 * (fbm(q, 8.0, 4, 71) - 0.5), 0, 1)[:, None]
    c = c * (0.45 + 0.75 * sisik)[:, None] * (0.75 + 0.5 * si)[:, None]
    pinggir = halus(0.86, 0.97, si) * sisik * (1 - perut) * 0.85  # here and there a scale of gold
    c = c + (emas - c) * pinggir[:, None]
    krem = np.array([0.46, 0.335, 0.165]) * (0.45 + 0.6 * ruas)[:, None] * (0.75 + 0.5 * fbm(q, 24.0, 3, 81))[:, None]
    c = c + (krem - c) * (perut * 0.94)[:, None]
    c = c + (np.array([0.13, 0.030, 0.020]) * (0.7 + 0.5 * sisik)[:, None] - c) * (sayap_ * 0.8)[:, None]
    c = c + (np.array([0.02, 0.10, 0.04]) - c) * (mulut * 0.95)[:, None]
    nyala = 0.55 * mulut
    P.warnai(o, 'warna', np.clip(c, 0.004, 1))
    P.warnai(o, 'topeng', topeng(len(q), np.clip(0.62 - 0.22 * sisik * (1 - perut) - 0.3 * mulut, 0.2, 1), 0.8 * pinggir, nyala))


# the crab

BESAR = {'Ka': 1.62, 'Ki': 1.28}  # one claw is larger, as on many crabs


def buat_yuyu(K):
    CAT['duri'] = tanduk_([0.11, 0.030, 0.016], [0.52, 0.30, 0.14], 16)
    CAT['mata'] = mata_([0.25, 0.85, 1.0])
    CAT['cakar'] = tanduk_([0.20, 0.050, 0.020], [0.035, 0.022, 0.020], 10)
    t = P.Tanah([-0.42, -0.02, -0.95], [0.42, 1.0, 0.46], V)
    t.telur([0, 0.40, -0.015], [0.092, 0.092, 0.105], k=0.03)
    for i in range(4):  # rings of the belly
        t.telur([0, 0.435 + i * 0.036, 0.010 + i * 0.004], [0.092 + i * 0.006, 0.027, 0.090 + i * 0.004], k=0.010)
    t.telur([0, 0.600, 0.030], [0.128, 0.090, 0.100], k=0.03)
    # shell: a broad shield over back and shoulders, with a rim
    R = putar(-0.62)
    t.telur([0, 0.665, -0.030], [0.215, 0.052, 0.172], R, k=0.020)
    t.telur([0, 0.690, -0.045], [0.160, 0.072, 0.135], R, k=0.03)
    t.telur([0, 0.600, 0.020], [0.150, 0.052, 0.150], R, k=0.012, kurang=False)
    for i in range(12):  # the tail of a crayfish, ring by ring
        a, c, r = EKOR[i], EKOR[i + 1], R_EKOR[i] * 0.86
        d = (c - a) / np.linalg.norm(c - a)
        t.batang(a - d * 0.012, a + (c - a) * 0.72, r * 1.05, r * 0.86, k=0.006)
    t.batang(EKOR[-1], EKOR[-1] + (EKOR[-1] - EKOR[-2]) * 0.4, 0.016, 0.012, k=0.006)
    q0 = SENDI['kepala']
    t.rantai([[0, 0.64, 0.06], SENDI['leher1'], SENDI['leher2'], q0], [0.080, 0.066, 0.056, 0.050], k=0.024)
    k_ = lambda x, y, z: q0 + [x, y, z]
    t.telur(k_(0, 0.012, 0.030), [0.058, 0.034, 0.060], k=0.016)
    t.telur(k_(0, 0.020, 0.070), [0.044, 0.018, 0.036], putar(0.15), k=0.010)
    t.batang(k_(-0.050, 0.030, 0.052), k_(0.050, 0.030, 0.052), 0.012, 0.012, k=0.010)
    t.telur(k_(0, -0.020, 0.075), [0.030, 0.020, 0.040], k=0.005, kurang=True)
    for i, z in enumerate((0.105, 0.088)):  # beak between the eyes
        K.kerucut('kepala', [k_(0, 0.030 + 0.010 * i, z - 0.02), k_(0, 0.034 + 0.012 * i, z + 0.018), k_(0, 0.044 + 0.016 * i, z + 0.044)], [0.0125, 0.0090, 0.0007], 7, 5, 'duri', 0.6)
    g = P.Tanah(q0 - [0.09, 0.10, 0.04], q0 + [0.09, 0.05, 0.16], V * 0.62)
    for s in (-1, 1):  # the jaws are two broad plates that hang below the mouth
        g.rantai([k_(s * 0.034, -0.010, 0.030), k_(s * 0.026, -0.024, 0.066), k_(s * 0.012, -0.026, 0.098)], [0.015, 0.017, 0.011], 0.008)
    g.telur(k_(0, -0.027, 0.070), [0.026, 0.010, 0.034], k=0.008)
    for k, s in S2:
        # eyes on stalks, feelers
        t.rantai([k_(s * 0.032, 0.030, 0.052), k_(s * 0.046, 0.066, 0.058), k_(s * 0.054, 0.092, 0.064)], [0.0135, 0.0100, 0.0120], k=0.008)
        K.bola('kepala', k_(s * 0.056, 0.106, 0.068), 0.0190, 'mata', [s * 0.45, 0.05, 0.89])
        for j, (w, l) in enumerate(((0.35, 0.19), (0.75, 0.13))):
            a = k_(s * 0.022, 0.016, 0.098)
            K.kerucut('kepala', [a, a + [s * math.sin(w) * l * 0.4, l * 0.42, math.cos(w) * l * 0.45], a + [s * math.sin(w) * l * 0.9, l * 0.55, math.cos(w) * l * 0.7], a + [s * math.sin(w) * l * 1.5, l * 0.30, math.cos(w) * l * 0.8]], [0.0062, 0.0042, 0.0028, 0.0005], 5, 12, 'duri')
        for j in range(4):
            z = 0.060 + j * 0.013
            K.kerucut('rahang', [k_(s * (0.020 - 0.002 * j), -0.014, z), k_(s * (0.019 - 0.002 * j), -0.004, z + 0.003), k_(s * (0.014 - 0.002 * j), 0.004, z + 0.004)], [0.0045, 0.0034, 0.0004], 5, 3, 'gigi')
        # rim of the shell: a row of thorns
        for j in range(8):
            w = 0.35 + j * 0.29
            p = np.array([s * math.sin(w) * 0.212, 0, math.cos(w) * 0.168])
            d = np.array([s * math.sin(w), 0.22, math.cos(w)])
            p, d = R @ p + [0, 0.665, -0.030], R @ d
            l = (0.034, 0.042, 0.052, 0.060, 0.058, 0.050, 0.044, 0.036)[j]
            K.kerucut('punggung', [p - d * 0.010, p + d * l * 0.5 + [0, l * 0.08, 0], p + d * l + [0, l * 0.34, 0]], [0.0135, 0.0095, 0.0007], 7, 4, 'duri')
        J = {n: SENDI[n + k] for n in ('bahu', 'lengan', 'siku', 'tangan', 'jari', 'paha', 'betis', 'telapak')}
        t.batang(cm(s, 0.070, 0.640, 0.05), J['lengan'], 0.046, 0.040, k=0.016)
        t.batang(J['lengan'], J['siku'], 0.036, 0.044, k=0.008)
        t.telur(J['siku'], [0.036, 0.036, 0.036], k=0.006)
        t.batang(J['siku'], J['tangan'], 0.042, 0.050 * BESAR[k] ** 0.6, k=0.006)
        # claws: the palm with its fixed finger, and a thumb that opens
        w, f = J['tangan'], J['jari']
        v = (f - w) / np.linalg.norm(f - w)
        palma = P.Tanah(np.minimum(w - 0.13, w + v * 0.36 - 0.13), np.maximum(w + 0.13, w + v * 0.36 + 0.13), V * 0.8)  # palm and fixed finger are one hard piece
        K.lunak.append((palma, 'tangan' + k))
        palma.batang(w - v * 0.012, w + v * 0.05, 0.040, 0.046, k=0.006)
        palma.telur(w + v * 0.052 + [s * 0.010 * BESAR[k], 0, 0], np.array([0.046, 0.058, 0.076]) * BESAR[k], putar(0.52), k=0.012)
        b = BESAR[k]
        a = w + v * (0.052 + 0.050 * b) + [s * 0.010 * b, 0, 0]
        L = [a + [0, -0.026 * b, 0], a + v * 0.060 * b + [0, -0.046 * b, 0], a + v * 0.125 * b + [-s * 0.004, -0.024 * b, 0.004]]
        palma.rantai(L, np.array([0.036, 0.026, 0.0065]) * b, k=0.012)
        h = P.Tanah(np.minimum(a - 0.11, a + v * 0.24 - 0.11), np.maximum(a + 0.12, a + v * 0.24 + 0.12), V * 0.8)
        L2 = [f + [s * 0.010 * b, 0.020 * b, 0.004], a + v * 0.050 * b + [0, 0.050 * b, 0.012], a + v * 0.122 * b + [-s * 0.004, 0.014 * b, 0.012]]
        h.rantai(L2, np.array([0.024, 0.0215, 0.0060]) * b, k=0.012)
        K.lunak.append((h, 'jari' + k))
        for j in range(5):  # teeth on both fingers
            u = 0.25 + j * 0.15
            for Q, naik, tul in ((L, 1, 'tangan' + k), (L2, -1, 'jari' + k)):
                p = (1 - u) ** 2 * Q[0] + 2 * u * (1 - u) * Q[1] + u * u * Q[2]
                r = 0.022 * b * (1 - 0.6 * u)
                K.kerucut(tul, [p + [0, naik * r * 0.6, 0], p + [0, naik * (r + 0.007), 0], p + [0, naik * (r + 0.015), 0]], [0.0075, 0.0058, 0.0008], 6, 3, 'gigi')
        for j in range(4):
            p = J['siku'] + (w - J['siku']) * (0.2 + 0.26 * j) + [s * 0.020, 0.034, -0.010]
            K.kerucut('siku' + k, [p, p + [s * 0.008, 0.020, -0.004], p + [s * 0.014, 0.036, -0.014]], [0.0105, 0.0072, 0.0006], 6, 3, 'duri')
        # legs in tubes
        h_, l, e = cm(s, 0.102, 0.376, 0), J['betis'], J['telapak']
        t.batang(h_, l, 0.066, 0.046, k=0.014)
        t.telur(l, [0.044, 0.044, 0.044], k=0.004)
        t.batang(l + (e - l) * 0.10, e, 0.047, 0.030, k=0.004)
        t.telur(e, [0.034, 0.032, 0.034], k=0.004)
        t.telur(cm(s, 0.105, 0.032, 0.020), [0.042, 0.032, 0.056], k=0.010)
        for i in (-1, 0, 1):
            x = s * 0.105 + i * 0.040
            t.rantai([[s * 0.105 + i * 0.024, 0.032, 0.050], [x, 0.036, 0.090]], [0.022, 0.018], k=0.008)
            K.kerucut('ujung' + k, [[x, 0.034, 0.080], [x + i * 0.006, 0.040, 0.128], [x + i * 0.010, 0.003, 0.176]], [0.0195, 0.0150, 0.0010], 8, 6, 'cakar')
        K.kerucut('telapak' + k, [cm(s, 0.107, 0.030, -0.020), cm(s, 0.110, 0.034, -0.064), cm(s, 0.112, 0.003, -0.098)], [0.0175, 0.0125, 0.0009], 7, 5, 'cakar')
        for j, (y, z) in enumerate(((0.300, 0.10), (0.250, 0.13), (0.150, 0.10))):
            f_ = P.Tanah.kulit(t, [s * 0.105, y, z - 0.05], [s * 0.25, 0, 1.0]) - [0, 0, 0.004]
            K.kerucut(('paha' if j < 2 else 'betis') + k, [f_, f_ + [s * 0.004, 0.006, 0.018], f_ + [s * 0.006, 0.020, 0.032]], [0.0110, 0.0075, 0.0006], 6, 3, 'duri')
        # walking legs that no longer reach the ground
        for i in range(3):
            a = SENDI[f'kaki{i}{k}']
            y, z = (0.075, 0.030, -0.020)[i], (-0.030, -0.075, -0.110)[i]
            L = [a - [s * 0.05, 0, -0.02], a + [s * 0.030, y * 0.5, z * 0.3], a + [s * 0.135, y, z], a + [s * 0.215, y - 0.075, z * 1.3], a + [s * 0.262, y - 0.215, z * 1.2]]
            for j, (r0, r1) in enumerate(((0.024, 0.022), (0.0225, 0.0175), (0.0165, 0.0115))):
                K.kerucut_ujung(f'kaki{i}{k}', L[j], L[j + 1], r0, r1)
            K.kerucut(f'kaki{i}{k}', [L[3], (L[3] + L[4]) / 2 + [s * 0.012, 0.006, 0], L[4]], [0.0135, 0.0100, 0.0008], 8, 6, 'cakar')
    # thorns down the middle of the shell and the tail, a fan at its end
    for j in range(5):
        p = R @ np.array([0, 0.04, 0.10 - j * 0.055]) + [0, 0.690, -0.045]
        d = R @ np.array([0, 1.0, -0.25])
        f_ = P.Tanah.kulit(t, p - d * 0.05, d) - d * 0.006
        l = (0.038, 0.056, 0.066, 0.058, 0.040)[j]
        K.kerucut('punggung', [f_, f_ + d * l * 0.5, f_ + d * l * 0.9 + [0, 0, -l * 0.5]], [0.0165, 0.0115, 0.0008], 7, 5, 'duri')
    for i in range(1, 12):
        l = 0.040 * (1 - i / 15)
        f_ = P.Tanah.kulit(t, EKOR[i] + [0, 0, -0.012], [0, 1, -0.1]) - [0, 0.004, 0]
        K.kerucut(f'ekor{i}', [f_, f_ + [0, l * 0.6, -l * 0.3], f_ + [0, l * 0.9, -l]], [l * 0.3, l * 0.2, 0.0006], 6, 4, 'duri')
    u = EKOR[-1]
    for w in (-1.05, -0.52, 0, 0.52, 1.05):
        d, e = np.array([math.sin(w), 0.10, -math.cos(w)]), np.array([math.cos(w), 0, math.sin(w)])
        pelat(K, 'ekor11', [u + d * 0.004 - e * 0.008, u + d * 0.004 + e * 0.008, u + d * 0.070 + e * 0.026, u + d * 0.112 + e * 0.018, u + d * 0.122, u + d * 0.112 - e * 0.018, u + d * 0.070 - e * 0.026], np.array([0, 0.007, 0]), 'cangkang')
    return t, [(g, 'rahang')]


def cangkang(q, n):
    """Colour, dullness and relief of a crab's shell: dark above, warm towards edges and joints, with pits and growth."""
    x, y, z = q.T
    b1, b2, bi = sel(q + 0.006 * (np.stack([derau(q, 24.0, s) for s in (1, 2, 3)], 1) - 0.5), 34.0, 11)
    k1, k2, ki = sel(q, 120.0, 31)
    benjol = 1 - halus(0.10, 0.55, b1)
    butir = 1 - halus(0.1, 0.5, k1)
    atas = halus(-0.1, 0.7, n[:, 1] - 0.55 * n[:, 2])
    bercak = fbm(q, 9.0, 4, 71)
    d = 0.0034 * benjol * atas + 0.0011 * butir * (0.4 + 0.6 * atas) + 0.0040 * (fbm(q, 13.0, 3, 41) - 0.5)
    tua, bata, krem = np.array([0.016, 0.050, 0.064]), np.array([0.345, 0.062, 0.016]), np.array([0.46, 0.33, 0.19])
    capit = halus(0.10, 0.16, z)  # the claws stay red
    c = bata + (tua - bata) * np.clip((1.25 * atas + 1.6 * (bercak - 0.5)) * (1 - 0.8 * capit), 0, 1)[:, None]
    bawah = halus(0.25, 0.8, -n[:, 1] + 0.35 * n[:, 2]) * (1 - atas)
    c = c + (krem - c) * (0.72 * bawah * halus(0.25, 0.6, bercak + 0.2))[:, None]
    c = c * (0.72 + 0.45 * benjol)[:, None] * (0.78 + 0.35 * butir)[:, None]
    lumut = halus(0.55, 0.72, fbm(q, 12.0, 4, 91)) * halus(0.3, 0.8, n[:, 1])
    c = c + (np.array([0.050, 0.085, 0.022]) - c) * (0.75 * lumut)[:, None]
    return c, 0.42 + 0.4 * lumut + 0.14 * (1 - butir), d + 0.0012 * lumut


def kulit_yuyu(o, rahang=False):
    q, n = P.titik(o), P.arah(o)
    x, y, z = q.T
    c, kasar, d = cangkang(q, n)
    # seams between the rings of belly and tail, and at the joints, where soft skin shows
    kerut = np.zeros(len(q))
    if not rahang:
        for i in range(12):
            a, b = EKOR[i], EKOR[i + 1]
            u = (b - a) / np.linalg.norm(b - a)
            s = (q - (a + (b - a) * 0.86)) @ u
            kerut = np.maximum(kerut, (1 - halus(0.004, 0.013, np.abs(s))) * (z < -0.10))
        kerut = np.maximum(kerut, (1 - halus(0.10, 0.32, np.abs(((y - 0.453) / 0.036) % 1 - 0.5))) * (y > 0.42) * (y < 0.57) * (z > -0.02) * (np.abs(x) < 0.11))
        for k, _ in S2:
            for a, r in (('siku', 0.016), ('betis', 0.013), ('telapak', 0.012)):
                s = np.linalg.norm(q - SENDI[a + k], axis=1)
                kerut = np.maximum(kerut, 0.8 * (1 - halus(0.012, 0.030, np.abs(s - 0.044))))
    c = c + (np.array([0.42, 0.17, 0.075]) * (0.6 + 0.6 * fbm(q, 40.0, 3, 5))[:, None] - c) * (0.8 * kerut)[:, None]
    # lights of deep water: rows of spots along the shell
    f1, f2, fi = sel(q * [1, 1, 1], 21.0, 61)
    atas = halus(0.1, 0.6, n[:, 1] - 0.5 * n[:, 2])
    pijar = (1 - halus(0.09, 0.17, f1)) * (fi > 0.60) * atas * (y > 0.24)
    c = c * (1 - 0.6 * pijar)[:, None] + pijar[:, None] * np.array([0.02, 0.30, 0.38])
    P.pindah(o, q + n * (d - 0.0030 * kerut)[:, None])
    P.warnai(o, 'warna', np.clip(c, 0.004, 1))
    P.warnai(o, 'topeng', topeng(len(q), np.clip(kasar, 0.2, 1), 0.0, pijar))


def _cangkang(q, n, u, *_):
    c, kasar, d = cangkang(q, n)
    return c, topeng(len(q), kasar), d * 0.6


CAT['cangkang'] = _cangkang


def kerucut_ujung(self, tul, a, b, r0, r1):
    """Leg segment: a tube closed at both ends."""
    a, b = np.array(a, float), np.array(b, float)
    self.kerucut(tul, [a, a + (b - a) * 0.12, a + (b - a) * 0.88, b, b + (b - a) * 0.06], [r0 * 0.6, r0, r1 * 1.12, r1 * 0.9, r1 * 0.3], 8, 6, 'cangkang')


Karya.kerucut_ujung = kerucut_ujung

# sculpt

K = Karya()
t, RAHANG = {'naga': buat_naga, 'yuyu': buat_yuyu}[APA](K)
KULIT = {'naga': kulit_naga, 'yuyu': kulit_yuyu}[APA]
catat('volume', t.n)
LUNAK = [(t.jala('badan'), None)] + [(g.jala(nama), nama) for g, nama in RAHANG + K.lunak]
for o, _ in LUNAK:
    P.ubah(o, 'SMOOTH', factor=0.5, iterations=3)
KASAR_ = [(P.salin(o, 'l_' + o.name), nama) for o, nama in LUNAK]
for o, nama in LUNAK:
    KULIT(o, nama is not None)
catat('skin')
TINGGI = [o for o, _ in LUNAK] + K.bangun(True) + [o for w in SAYAP for o in lembar_sayap(*w, 90, 80)]
for o in TINGGI:
    P.mulus(o)
catat('fine model', sum(P.segitiga(o) for o in TINGGI), 'triangles')
if 'cepat' in A:
    m = P.bahan_warna()
    m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = {'naga': (0.2, 1, 0.35, 1), 'yuyu': (0.1, 0.75, 1, 1)}[APA]
    for o in TINGGI:
        o.data.materials.clear()
        o.data.materials.append(m)
    P.potret_semua(FOTO, APA, TINGGI, SUDUT, contoh=12, ukuran=(700, 700))
    sys.exit()

# coarse model
JATAH = {'naga': (14000, 800), 'yuyu': (17000, 1100)}[APA]
for i, (o, nama) in enumerate(KASAR_):
    P.ubah(o, 'DECIMATE', ratio=min(1, JATAH[0 if i == 0 else 1] / P.segitiga(o)))
    if nama:
        o.vertex_groups.new(name=nama).add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
SELAPUT = [o for w in SAYAP for o in lembar_sayap(*w, 8, 6, cat=False)]
for o in SELAPUT:
    o.vertex_groups.new(name='selaput').add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
low = P.satukan([o for o, _ in KASAR_] + K.bangun(False) + SELAPUT, 'Kaiju')
P.ubah(low, 'TRIANGULATE')
P.mulus(low)
catat('coarse model', P.segitiga(low), 'triangles')
for a in [c.name for c in low.data.color_attributes]:
    low.data.color_attributes.remove(low.data.color_attributes[a])
P.pilih(low)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(64), island_margin=0.0)
bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.average_islands_scale()
bpy.ops.uv.pack_islands(margin=0.0022, rotate=True, scale=True, shape_method='CONVEX')
bpy.ops.object.mode_set(mode='OBJECT')
catat('texture space')
for o in TINGGI:
    o.data.materials.clear()
    o.vertex_groups.clear()
TINGGI = [P.satukan(TINGGI, 'tinggi')]
P.mulus(TINGGI[0])
hasil = P.panggang(TINGGI, low, UK, jarak=0.0055, sinar=0.014, contoh_ao=20, ao_jauh=0.14)
low.data.materials.clear()
low.data.materials.append(P.paket('Kaiju', hasil, nyala={'naga': (0.16, 1.0, 0.30), 'yuyu': (0.06, 0.72, 1.0)}[APA]))
bpy.data.objects.remove(TINGGI[0])
if FOTO:
    P.potret_semua(FOTO, APA, [low], SUDUT, ukuran=(700, 700), contoh=16)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(KELUAR))
catat('done')
