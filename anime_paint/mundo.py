"""Escenario: pasarela lacada sobre un mar de nubes, montañas pintadas, serpiente de tinta y efectos con volumen."""
import math
import random

from mathutils import Vector, noise

from malla import V, catmull, grupo, mezcla, suave


@grupo("BG_Bridge")
def pasarela(d, y0=-9, y1=46, ancho=3.0):
    r = random.Random(5)
    n = 15
    for i in range(n):
        x0 = -ancho + i * 2 * ancho / n
        y = y0 + r.uniform(-2, 0)
        while y < y1:
            l = r.uniform(3, 6)
            z = r.uniform(-.012, .006)
            d.caja(f"tabla{r.randrange(3)}", (x0 + .006, y + .008, -.12 + z), (x0 + 2 * ancho / n - .006, y + l - .008, z))
            y += l
    for s in (-1, 1):
        x = s * (ancho + .08)
        d.caja("viga", (x - .12, y0, -.34), (x + .12, y1, .05))
        for z, g in ((.42, .035), (.72, .035), (1.05, .06)):
            d.caja("viga", (x - g, y0, z - g), (x + g, y1, z + g))
        for k in range(int((y1 - y0) / 2.2)):
            y = y0 + k * 2.2
            d.caja("viga", (x - .085, y - .085, -.5), (x + .085, y + .085, 1.22))
            d.tubo("oro", [(x, y, 1.22), (x, y, 1.27), (x, y, 1.36), (x, y, 1.44)], [.10, .085, .07, .002], 12)
            for q in (.73, 1.47):
                d.caja("viga", (x - .025, y + q - .025, 0), (x + .025, y + q + .025, .72))


@grupo("BG_Bridge")
def montanas(d):
    for capa, (R, alto, base) in enumerate(((62, 15, -26), (100, 34, -34), (155, 58, -40))):
        A, S, v = 260, 30, []
        for i in range(S):
            s = i / (S - 1)
            for k in range(A):
                h = k / A * math.tau
                q = V((math.cos(h) * 3.1, math.sin(h) * 3.1, capa * 9.))
                pico = .5 + .5 * noise.noise(q * (1.0 + capa * .15)) + .32 * (1 - abs(noise.noise(q * 3.1)) * 2) + .12 * noise.noise(q * 9)
                lado = suave((abs(math.cos(h)) - .28) / .5)  # paredes altas a los lados, valle al fondo
                z = base + (alto * max(.05, pico) * (1 + (1.9, 1.1, .5)[capa] * lado) - base) * s
                w = V((q.x * 4, q.y * 4, s * 3.2 + capa))
                dr = 9 * (1 - abs(noise.noise(w * .9)) * 2) + 4.5 * (1 - abs(noise.noise(w * 2.3)) * 2) + 1.6 * noise.noise(w * 6)
                rr = R + s * 16 - dr * (R / 90)
                v.append((math.cos(h) * rr, math.sin(h) * rr, z))
        c = [(i * A + k, i * A + (k + 1) % A, (i + 1) * A + (k + 1) % A, (i + 1) * A + k) for i in range(S - 1) for k in range(A)]
        d.malla(f"roca{capa}", v, c, [(x * .05, y * .05, z * .05) for x, y, z in v])


@grupo("Char_B")
def serpiente(d, camino, abre=.5, grosor=.62, fase=0., semilla=1, mira=None):
    """camino: puntos de la cola a la nuca. abre: 0 boca cerrada, 1 abierta del todo."""
    r = random.Random(semilla)
    P = catmull([V(x) for x in camino], 70)
    d.tubo("tinta", P, [grosor * k for k in (.25, .7, 1, 1.05, .95, .80)], 26, n=90, onda=.03)
    nuca = P[-1]
    f = (V(mira) - nuca).normalized() if mira else (P[-1] - P[-4]).normalized()
    lado = f.cross(V((0, 0, 1))).normalized()
    up = lado.cross(f)
    g = grosor
    T = lambda x, y, z: nuca + lado * (x * g) + f * (y * g) + up * (z * g)
    ang = math.radians(8 + 42 * abre)
    # cráneo y mandíbula superior
    ca, sa = math.cos(ang * .45), math.sin(ang * .45)
    arr = lambda x, y, z: T(x, y * ca - z * sa, y * sa + z * ca)
    cb, sb = math.cos(-ang * .75), math.sin(-ang * .75)
    aba = lambda x, y, z: T(x, y * cb - z * sb, y * sb + z * cb - .12)
    d.tubo("tinta", [arr(0, -.5, .05), arr(0, .4, .30), arr(0, 1.2, .36), arr(0, 2.1, .22), arr(0, 2.9, .20), arr(0, 3.25, .06)], [.80 * g, 1.02 * g, .95 * g, .66 * g, .50 * g, .08 * g], 22, .62, eje=lado)
    d.tubo("tinta", [aba(0, -.3, -.1), aba(0, .7, -.22), aba(0, 1.7, -.20), aba(0, 2.6, -.12), aba(0, 2.95, .02)], [.55 * g, .70 * g, .52 * g, .36 * g, .05 * g], 18, .45, eje=lado)
    d.tubo("fauces", [arr(0, .35, -.18), aba(0, .8, .12), aba(0, 1.5, .10)], [.55 * g, .50 * g, .25 * g], 14, .6, eje=lado)
    for s in (-1, 1):
        for y, l in ((2.85, .62), (2.4, .30), (2.0, .34), (1.6, .26), (1.25, .22)):
            x = s * (.40 if y > 2.5 else .56)
            d.tubo("hueso", [arr(x, y, -.05), arr(x * 1.02, y + .04, -.05 - l * .55), arr(x * .92, y - .10, -.05 - l)], [.085 * g, .06 * g, .002], 8)
        for y, l in ((2.55, .46), (2.1, .26), (1.7, .24)):
            x = s * (.28 if y > 2.4 else .42)
            d.tubo("hueso", [aba(x, y, 0), aba(x, y, l * .6), aba(x * .9, y - .08, l)], [.07 * g, .05 * g, .002], 8)
        # ojo: una rendija blanca inclinada
        d.tubo("ojo", [arr(s * .60, 1.95, .52), arr(s * .74, 1.62, .66), arr(s * .84, 1.22, .86)], [.02 * g, .13 * g, .01 * g], 10, .55, n=12)
        d.tubo("tinta", [arr(s * .30, 2.15, .62), arr(s * .62, 1.6, .92), arr(s * .86, .9, 1.16), arr(s * 1.05, 0, 1.75), arr(s * 1.0, -1.0, 2.3)], [.05 * g, .20 * g, .24 * g, .16 * g, .002], 10, .7)
        ond = [arr(s * .36, 2.9, .18)] + [arr(s * (.8 + i * .42), 2.7 - i * .75, .15 + .45 * math.sin(fase + i * 1.3)) for i in range(1, 6)]
        d.tubo("tinta", ond, [.06 * g, .055 * g, .04 * g, .002], 7, n=30)
    # melena: brochazos que se deshacen hacia atrás
    for i in range(78):
        k = r.random() ** .7
        j = int(8 + k * 61)
        t = (P[min(j + 1, 69)] - P[j - 1]).normalized()
        a = r.uniform(-1.9, 1.9)
        n = (up * math.cos(a) + lado * math.sin(a))
        n = (n - t * n.dot(t)).normalized()
        o = P[j] + n * (g * (.45 + .4 * k))
        l = g * r.uniform(.8, 2.3)
        q = (n * .75 - t * 1.2).normalized()
        s = V((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))) * .25
        d.tubo("tinta", [o - n * (.15 * g), o + q * (l * .4) + s * (l * .2), o + (q - t * .5) * (l * .75) + s * (l * math.sin(fase + i) * .5), o + (q - t * .9) * l + s * l], [.16 * g, .15 * g, .07 * g, .001], 7, .5, n=12)
    return P, T


def gotas(d, origen, eje, n, k, fuerza=5., abre=.6, semilla=2, mat="tinta_plana", tam=.10, caida=4.5):
    """Salpicadura: gotas que se estiran con su velocidad y algunos hilos de tinta. k: segundos desde el golpe."""
    r, o, e = random.Random(semilla), V(origen), V(eje).normalized()
    ident = None
    for i in range(n):
        q = (e + V((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))) * abre).normalized() * fuerza * r.uniform(.25, 1.25)
        x = o + q * k - V((0, 0, caida)) * (k * k)
        vel = q - V((0, 0, 2 * caida)) * k
        s = tam * r.uniform(.25, 1.25) * (1 if r.random() < .85 else 2.1)
        l = s * (1 + min(5, vel.length * .32)) * r.uniform(.6, 1.3)
        u = vel.normalized()
        g = V((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))) * (s * .8)
        a = d.tubo(mat, [x - u * l * 1.6, x - u * l * .7 + g * .5, x + g * .2, x + u * s * .8, x + u * s * 1.3], [.0005, s * .32, s * .8, s * .75, .001], 8, n=12, ident=ident)
        ident = ident or a


def brochazo(d, mat, curva, ancho, a=0., b=1., semilla=4, hebras=44, normal=(0, 0, 1), seco=.35):
    """Pincelada con volumen: muchas hebras paralelas que empiezan y acaban a destiempo."""
    r = random.Random(semilla)
    P = catmull([V(x) for x in curva], 60)
    N, ident = V(normal), None
    for h in range(hebras):
        u = (h + .5) / hebras * 2 - 1
        borde = abs(u) ** 3
        i0 = a + r.uniform(0, seco) * (.25 + borde) * (b - a)
        i1 = b - r.uniform(0, seco) * (.2 + borde) * (b - a)
        if i1 - i0 < .04:
            continue
        w0 = ancho / hebras * r.uniform(.9, 2.2) * (1 - borde * .5)
        f1, f2 = [], []
        for i in range(34):
            s = mezcla(i0, i1, i / 33)
            x = min(58.99, s * 59)
            j = int(x)
            p = mezcla(P[j], P[j + 1], x - j)
            t = (P[j + 1] - P[j]).normalized()
            l = t.cross(N).normalized()
            perfil = math.sin(math.pi * min(1, .12 + .88 * s)) ** .5
            w = w0 * min(1, i / 5, (33 - i) / 9)
            c = p + l * (u * ancho * perfil) + N * (.004 * (h % 5))
            f1.append(c - l * w), f2.append(c + l * w)
        k = d.lamina(mat, [f1, f2], ident=ident)
        ident = ident or k


def mancha(d, mat, c, r0, semilla=0, z=.012, n=90):
    """Charco de tinta con borde salpicado, plano sobre el suelo."""
    r, c = random.Random(semilla), V(c)
    pts = [c + V((0, 0, z))]
    for k in range(n):
        h = k / n * math.tau
        q = r0 * (.82 + .16 * noise.noise(V((math.cos(h) * 2, math.sin(h) * 2, semilla))) + (r.uniform(.1, .55) if r.random() < .22 else r.uniform(-.03, .05)))
        pts.append(c + V((math.cos(h) * q, math.sin(h) * q, z)))
    i = d.malla(mat, pts, [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)])
    for _ in range(int(16 * r0)):
        h, q = r.uniform(0, math.tau), r0 * r.uniform(1.1, 1.9)
        s, o = r.uniform(.015, .07), c + V((math.cos(h) * q, math.sin(h) * q, z))
        d.malla(mat, [o] + [o + V((math.cos(a / 9 * math.tau) * s, math.sin(a / 9 * math.tau) * s, 0)) + (o - c).normalized() * (s * 2 if a == round(h / math.tau * 9) % 9 else 0) for a in range(9)], [(0, 1 + a, 1 + (a + 1) % 9) for a in range(9)], ident=i)
