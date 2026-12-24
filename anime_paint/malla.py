"""Geometría de Anime Paint: todo se dibuja con tubos, cintas y láminas que se rehacen en cada dibujo."""
import math
import random

import bpy
from mathutils import Matrix, Vector

V = Vector


def mezcla(a, b, k):
    return a + (b - a) * k


def suave(k):
    k = max(0., min(1., k))
    return k * k * (3 - 2 * k)


def catmull(pts, n):
    """n puntos repartidos sobre una curva que pasa por todos los pts (vectores o números)."""
    if len(pts) < 3:
        return [mezcla(pts[0], pts[-1], i / (n - 1)) for i in range(n)]
    p = [pts[0] * 2 - pts[1], *pts, pts[-1] * 2 - pts[-2]]
    sal = []
    for i in range(n):
        x = i / (n - 1) * (len(pts) - 1)
        j = min(int(x), len(pts) - 2)
        t, (a, b, c, d) = x - j, p[j:j + 4]
        sal.append((b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t * t + (b * 3 - a - c * 3 + d) * t ** 3) * .5)
    return sal


def grupo(nombre):
    """Decorador: lo que dibuje esa función va a la colección «nombre» de Blender."""
    def deco(f):
        def g(d, *a, **k):
            antes, d.grupo = d.grupo, nombre
            try:
                return f(d, *a, **k)
            finally:
                d.grupo = antes
        g.__doc__ = f.__doc__
        return g
    return deco


class Dibujo:
    """Acumula piezas por material. Cada pieza lleva «ident» (dónde va la línea) y «flujo» (hacia dónde van los pliegues)."""

    def __init__(self, semilla=0):
        self.p, self.n, self.r, self.grupo = {}, 0, random.Random(semilla), "Ink_FX"

    def _nueva(self, mat, ident):
        if ident is None:
            self.n += 1
            ident = self.n
        g = self.p.setdefault((self.grupo, mat), ([], [], [], []))
        q = (ident * .61803) % 1, (ident * .41421 + .3) % 1, (ident * .73205 + .7) % 1
        return g, q, ident

    def malla(self, mat, verts, caras, flujo=None, ident=None):
        (v, c, f, i), q, ident = self._nueva(mat, ident)
        b = len(v)
        v += [tuple(x) for x in verts]
        c += [tuple(b + k for k in cara) for cara in caras]
        s = (ident * 1.37) % 50
        f += [(x[0] + s, x[1], x[2]) for x in (flujo or verts)]
        i += [(*q, 1)] * len(verts)
        return ident

    def tubo(self, mat, pts, radios, lados=12, plano=1., eje=None, n=None, ident=None, onda=0.):
        """Tubo que sigue pts. radios: lista; plano: achatado; eje: hacia dónde mira el lado ancho."""
        n = n or max(len(pts) * 3, 6)
        P, R = catmull([V(x) for x in pts], n), catmull([float(x) for x in radios], n)
        T = [(P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized() for i in range(n)]
        a = V(eje) if eje else (V((1, 0, 0)) if abs(T[0].x) < .8 else V((0, 1, 0)))
        verts, flujo, largo = [], [], 0
        for i in range(n):
            a = (a - T[i] * a.dot(T[i])).normalized()
            b = T[i].cross(a)
            largo += (P[i] - P[i - 1]).length if i else 0
            for k in range(lados):
                h = k / lados * math.tau
                r = max(R[i], .0004) * (1 + onda * math.sin(h * 3 + i * 1.7))
                verts.append(P[i] + a * (math.cos(h) * r) + b * (math.sin(h) * r * plano))
                flujo.append((math.cos(h) * R[0] * 2, math.sin(h) * R[0] * 2, largo))
        caras = [(i * lados + k, i * lados + (k + 1) % lados, (i + 1) * lados + (k + 1) % lados, (i + 1) * lados + k) for i in range(n - 1) for k in range(lados)]
        caras += [tuple(range(lados))[::-1], tuple((n - 1) * lados + k for k in range(lados))]
        return self.malla(mat, verts, caras, flujo, ident)

    def lamina(self, mat, filas, ident=None):
        """Superficie abierta a partir de filas de puntos (faldones, capas, rasgos de la cara)."""
        m = len(filas[0])
        verts = [p for f in filas for p in f]
        flujo = [(k / m * 1.2, 0, i / len(filas) * .6) for i, f in enumerate(filas) for k in range(m)]
        caras = [(i * m + k, i * m + k + 1, (i + 1) * m + k + 1, (i + 1) * m + k) for i in range(len(filas) - 1) for k in range(m - 1)]
        return self.malla(mat, verts, caras, flujo, ident)

    def bola(self, mat, c, r, n=10, estira=None, ident=None):
        c = V(c)
        d = V(estira) if estira else V((0, 0, r))
        e = [math.sin(i / 7 * math.pi) * r for i in range(8)]
        return self.tubo(mat, [c - d * math.cos(i / 7 * math.pi) for i in range(8)], e, n, n=8, ident=ident)

    def caja(self, mat, a, b, ident=None, gira=0.):
        a, b = V(a), V(b)
        c = (a + b) / 2
        q = Matrix.Rotation(gira, 3, "Z")
        verts = [c + q @ (V((x, y, z)) - c) for z in (a.z, b.z) for y in (a.y, b.y) for x in (a.x, b.x)]
        return self.malla(mat, verts, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], ident=ident)

    def poner(self, colecciones, mats, liso=True):
        for (g, nombre), (v, c, f, i) in self.p.items():
            m = bpy.data.meshes.new(nombre)
            m.from_pydata(v, [], c)
            for clave, tipo, dato in (("flujo", "FLOAT_VECTOR", f), ("ident", "FLOAT_COLOR", i)):
                at = m.attributes.new(clave, tipo, "POINT")
                at.data.foreach_set("vector" if tipo == "FLOAT_VECTOR" else "color", [x for t in dato for x in t])
            m.polygons.foreach_set("use_smooth", [liso or "roca" in nombre] * len(m.polygons))
            m.materials.append(mats[nombre])
            colecciones[g].objects.link(bpy.data.objects.new(nombre, m))
