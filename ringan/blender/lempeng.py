"""Plates, turned parts and outlines for machines with joints: robot.py, rimbaraya.py and baja.py build with them."""
import math

import numpy as np

import mesin as M
import pahat as P


class Bagian(M.Kulit):
    """Shell of one bone. `cermin` = -1 builds the right-hand twin of a part that is written for the left."""

    def __init__(self):
        super().__init__()
        self.cermin = 1

    def muka(self, titik, pan, cat=0, nyala=0):
        t = [(p[0] * self.cermin, p[1], p[2]) for p in titik]
        super().muka(t[::self.cermin], pan[::self.cermin], cat, nyala)

    def prisma(self, bid, poli, a, b, cat, ch=0.004, nyala=0, susut=(1, 1), geser=(0, 0), catsisi=None):
        """Outline in the plane `bid`, pushed from a to b along the third axis, with bevelled ends; the b end may shrink or shift."""
        q = np.array(poli, float)
        n = len(q)
        luas = sum(q[i][0] * q[(i + 1) % n][1] - q[(i + 1) % n][0] * q[i][1] for i in range(n))
        if luas < 0:
            q = q[::-1]
        tengah = (q.max(0) + q.min(0)) / 2
        ch = min(ch, abs(b - a) * 0.45)

        def ciut(p, d):  # moves every side inwards by d
            t = [p[(i + 1) % n] - p[i] for i in range(n)]
            nr = [np.array([-v[1], v[0]]) / max(1e-9, np.hypot(*v)) for v in t]
            o = []
            for i in range(n):
                m = nr[i - 1] + nr[i]
                m = m / max(0.35, np.dot(m, nr[i]))
                o.append(p[i] + m * d)
            return np.array(o)
        q2 = tengah + (q - tengah) * np.array(susut) + np.array(geser)
        arah_ = 1 if b > a else -1
        cincin = [(ciut(q, ch), a), (q + (q2 - q) * ch / abs(b - a), a + ch * arah_), (q2 + (q - q2) * ch / abs(b - a), b - ch * arah_), (ciut(q2, ch), b)]
        letak = {'xy': lambda u, v, w: (u, v, w), 'zy': lambda u, v, w: (w, v, u), 'xz': lambda u, v, w: (u, w, v)}[bid]
        balik = (bid != 'xy') != (b < a)
        s0 = M.rng.uniform(0, 9)
        kel = np.concatenate([[0], np.cumsum([math.dist(q[i], q[(i + 1) % n]) for i in range(n)])]) * 14 + s0

        def tambah(t, pan, c, ny=0):
            self.muka(t[::-1] if balik else t, pan[::-1] if balik else pan, c, ny)
        for j in range(3):
            (p, w), (r, z) = cincin[j], cincin[j + 1]
            for i in range(n):
                k = (i + 1) % n
                h0, h1 = (w - a) * 14, (z - a) * 14
                tambah([letak(*p[i], w), letak(*p[k], w), letak(*r[k], z), letak(*r[i], z)], [(kel[i], h0), (kel[i + 1], h0), (kel[i + 1], h1), (kel[i], h1)], cat if catsisi is None else catsisi, nyala if j == 2 else 0)
        p, w = cincin[3]
        tambah([letak(*v, w) for v in p], [(v[0] * 14 + s0, v[1] * 14) for v in p], cat, nyala)
        p, w = cincin[0]
        tambah([letak(*v, w) for v in p[::-1]], [(v[0] * 14 + s0, v[1] * 14) for v in p[::-1]], cat)

    def bubut(self, pusat, sumbu, prof, sisi, cat, nyala=0, pipih=(1, 1), fase=0.0):
        """Turned part around an axis; `prof` is [(radius, height)], `cat` and `nyala` may depend on the ring."""
        w = np.array(sumbu, float)
        w /= np.linalg.norm(w)
        u = np.cross(w, [0, 0, 1] if abs(w[2]) < 0.9 else [0, 1, 0])
        u /= np.linalg.norm(u)
        v = np.cross(w, u)
        c = np.array(pusat, float)
        a = np.linspace(0, math.tau, sisi + 1) + fase
        T = lambda i, j: c + u * math.cos(a[i]) * prof[j][0] * pipih[0] + v * math.sin(a[i]) * prof[j][0] * pipih[1] + w * prof[j][1]
        for j in range(len(prof) - 1):
            ct, ny = (cat(j) if callable(cat) else cat), (nyala(j) if callable(nyala) else nyala)
            h0, h1 = prof[j][1] * 14, prof[j + 1][1] * 14 + (0.3 if abs(prof[j][1] - prof[j + 1][1]) < 1e-6 else 0)
            for i in range(sisi):
                q = [T(i, j), T(i + 1, j), T(i + 1, j + 1), T(i, j + 1)]
                pan = [(i * 0.4, h0), (i * 0.4 + 0.4, h0), (i * 0.4 + 0.4, h1), (i * 0.4, h1)]
                if prof[j + 1][0] < 1e-6:
                    q, pan = q[:3], pan[:3]
                elif prof[j][0] < 1e-6:
                    q, pan = [q[0], q[2], q[3]], [pan[0], pan[2], pan[3]]
                self.muka(q, pan, ct, ny)


def kotak8(hx, hz, cx=0.0, cz=0.0, p=0.3):
    """Rectangle with cut corners, as an outline in the xz plane."""
    a, b = hx * (1 - p), hz * (1 - p)
    return [(cx + x, cz + z) for x, z in ((-a, -hz), (a, -hz), (hx, -b), (hx, b), (a, hz), (-a, hz), (-hx, b), (-hx, -b))]


def geser(poli, dx=0.0, dy=0.0, k=1.0):
    return [(x * k + dx, y * k + dy) for x, y in poli]


def kulit(B, SENDI, tebal=None):
    """One object for each bone that has plates, bound to that bone alone; `tebal` widens limbs around their joints."""
    O = []
    for k, q in B.items():
        if q.v:
            x, z = (tebal or {}).get(k[:-2], (1, 1))
            q.v = [SENDI[k] + (v - SENDI[k]) * [x, 1, z] for v in q.v]
            o = q.benda(k)
            o.vertex_groups.new(name=k).add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
            M.tajam(o, 34)
            O.append(o)
    return O


def bahan_cepat(O):
    for o in O:
        c = np.zeros((len(o.data.loops), 4), np.float32)
        t = np.zeros_like(c)
        for i, (k, n) in enumerate(zip(o.data.attributes['cat'].data, o.data.attributes['nyala'].data)):
            rgb, r, g = M.CAT[int(round(k.value))]
            c[i], t[i] = (*rgb, 1), (r, g * 0.4, n.value * 6, 1)
        for nama, a in (('warna', c), ('topeng', t)):
            o.data.color_attributes.new(nama, 'FLOAT_COLOR', 'CORNER').data.foreach_set('color', a.ravel())
    m = P.bahan_warna()
    for o in O:
        o.data.materials.clear()
        o.data.materials.append(m)


def bersih(o):
    for a in ('pan', 'cat', 'nyala'):
        if a in o.data.attributes:
            o.data.attributes.remove(o.data.attributes[a])
    P.ubah(o, 'TRIANGULATE', keep_custom_normals=True)
    return o
