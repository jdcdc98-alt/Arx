"""Personajes: una pose es un diccionario de puntos y el cuerpo entero se vuelve a construir para cada dibujo.
Ejes locales: +X derecha del personaje, +Y hacia donde mira, +Z arriba. Medidas en metros."""
import math

from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from malla import grupo, V, catmull, mezcla, suave

NEUTRA = dict(raiz=(0, 0, 0), rumbo=0, pelvis=(0, 0, .97), pecho=(0, .02, 1.30), giro=0, cadera=0,
              cabeza=(0, 0, 0),  # giro, inclinación, ladeo en grados
              pieI=(-.12, 0, .08), pieD=(.12, 0, .08), rodI=(-.2, 1, 0), rodD=(.2, 1, 0),
              manoI=(-.32, .05, .85), manoD=(.32, .05, .85), codI=(-.6, -1, -.3), codD=(.6, -1, -.3),
              pincel=None, eje=(0, 0, 1), agarre=(.26, -.26), toma=(1, 1), viento=(0, -.3, 0), ojos=1., boca=.3, ceja=.5, fase=0.)


def entre(a, b, k):
    """Pose intermedia. k ya viene con su aceleración."""
    a, b = {**NEUTRA, **a}, {**NEUTRA, **b}
    sal = {}
    for c in a:
        x, y = a[c], b[c]
        if x is None or y is None:
            sal[c] = x if k < .5 else y
        elif isinstance(x, (tuple, list)):
            sal[c] = tuple(mezcla(p, q, k) for p, q in zip(x, y))
        else:
            sal[c] = mezcla(x, y, k)
    return sal


def secuencia(claves, t):
    """Movimiento continuo por varias poses: [(segundo, pose), ...]. Pasa por todas sin frenar en cada una."""
    ts = [c[0] for c in claves]
    if t <= ts[0]:
        return {**NEUTRA, **claves[0][1]}
    if t >= ts[-1]:
        return {**NEUTRA, **claves[-1][1]}
    i = max(j for j in range(len(ts) - 1) if ts[j] <= t)
    p = [{**NEUTRA, **claves[max(0, min(len(ts) - 1, j))][1]} for j in range(i - 1, i + 3)]
    q = [ts[max(0, min(len(ts) - 1, j))] for j in range(i - 1, i + 3)]
    h = q[2] - q[1]
    u = (t - q[1]) / h

    def curva(a, b, c, d):
        m1 = (c - a) / (q[2] - q[0]) * h if i > 0 else 0
        m2 = (d - b) / (q[3] - q[1]) * h if i + 2 < len(ts) else 0
        if (b - a) * (c - b) <= 0:  # sin rebotes en los extremos
            m1 = 0
        if (c - b) * (d - c) <= 0:
            m2 = 0
        return b * (2 * u ** 3 - 3 * u * u + 1) + m1 * (u ** 3 - 2 * u * u + u) + c * (3 * u * u - 2 * u ** 3) + m2 * (u ** 3 - u * u)
    sal = {}
    for c in p[1]:
        v = [x[c] for x in p]
        if any(x is None for x in v):
            sal[c] = v[1] if u < .5 else v[2]
        elif isinstance(v[1], (tuple, list)):
            sal[c] = tuple(curva(*w) for w in zip(*v))
        else:
            sal[c] = curva(*v)
    return sal


def dobla(a, b, l1, l2, polo):
    """Codo o rodilla: devuelve la articulación y el extremo que de verdad se alcanza."""
    d = b - a
    largo = min(max(d.length, abs(l1 - l2) + .01), l1 + l2 - .004)
    d.normalize()
    x = (l1 * l1 - l2 * l2 + largo * largo) / (2 * largo)
    p = polo - d * polo.dot(d)
    p = p.normalized() if p.length > 1e-4 else V((0, 0, 1))
    return a + d * x + p * math.sqrt(max(0, l1 * l1 - x * x)), a + d * largo


def mechon(d, mat, p, direc, largo, r, viento, fase, cae=.5, n=6, plano=.45, ident=None):
    """Mechón que sale en una dirección, cae y ondea."""
    p, direc, viento = V(p), V(direc).normalized(), V(viento)
    pts = []
    for i in range(n):
        s = i / (n - 1)
        o = math.sin(fase + s * 4.2) * .10 * s * largo
        pts.append(p + direc * (largo * s) + (V((0, 0, -cae)) + viento) * (largo * s * s) + V((viento.y, -viento.x, .8)).normalized() * o)
    return d.tubo(mat, pts, [r * .7, r, r * 1.05, r * .6, 0], 8, plano, n=16, ident=ident)


# altura, medio ancho, frente, nuca
_CARA = [(-.110, .007, .079, .046), (-.104, .018, .084, .022), (-.088, .032, .086, -.018), (-.060, .050, .085, -.056), (-.025, .067, .085, -.088),
         (.010, .0745, .086, -.102), (.050, .077, .088, -.107), (.085, .070, .078, -.100), (.110, .050, .052, -.075), (.125, .012, .005, -.030)]


def _craneo(crece=0., desde=-.118):
    v, L, N = [], 56, 44
    col = [catmull([f[k] for f in _CARA], N) for k in range(4)]
    for z, w, f, b in zip(*col):
        if z < desde:
            continue
        for k in range(L):
            h = k / L * math.tau
            c, s = math.cos(h), math.sin(h)
            x, y = (w + crece) * math.copysign(abs(c) ** .92, c), (f + b) / 2 + ((f - b) / 2 + crece) * s
            if not crece and s > 0:  # nariz
                sube = max(0, min(1, (.024 - z) / .062)) * max(0, min(1, (z + .049) / .012))
                y += .0165 * sube ** 1.3 * math.exp(-(x / (.0065 + .005 * sube)) ** 2)
            v.append((x, y, z + (crece if z > .1 else 0)))
    F = len(v) // L
    c = [(i * L + k, i * L + (k + 1) % L, (i + 1) * L + (k + 1) % L, (i + 1) * L + k) for i in range(F - 1) for k in range(L)]
    return v, c + [tuple(range(L))[::-1], tuple((F - 1) * L + k for k in range(L))]


_BASE = _craneo()
_RAYO = BVHTree.FromPolygons([V(x) for x in _BASE[0]], _BASE[1])
_CASCO = BVHTree.FromPolygons([V(x) for x in _craneo(.0085)[0]], _BASE[1])


def cabeza(d, H, p, viento, pelo="pelo"):
    """Cabeza con rasgos dibujados sobre la piel. H: matriz mundo de la cabeza."""
    hay = V((0, 0, 0))
    cara = d.malla("piel", [H @ V(x) for x in _BASE[0]], _BASE[1], [(x[0], x[1], x[2]) for x in _BASE[0]])

    def pega(x, z, k):
        q = _RAYO.ray_cast(V((x, 1, z)), V((0, -1, 0)))[0]
        return H @ (V((x, (q.y if q else .05) + .0006 * k, z)))

    def trazo(mat, arriba, abajo, k, n=18, m=5):
        A, B = catmull([V((*a, 0)) for a in arriba], n), catmull([V((*a, 0)) for a in abajo], n)
        d.lamina(mat, [[pega(mezcla(a, b, j / (m - 1)).x, mezcla(a, b, j / (m - 1)).y, k) for a, b in zip(A, B)] for j in range(m)], ident=cara)
    ab, enojo = p["ojos"], p["ceja"]
    for s in (-1, 1):
        def e(pts):
            return [(s * x, z) for x, z in pts]
        alto = .0150 * ab
        sup = [(.0135, -.0100), (.023, -.0065 + alto * .82), (.037, -.0035 + alto), (.052, .0015 + alto * .60), (.0615, .0060)]
        inf = [(.0135, -.0100), (.024, -.0135), (.038, -.0128), (.052, -.0062), (.0615, .0060)]
        # sombra de ojos pintada, en ala
        trazo("parpado", e([(.020, .003 + alto * .8), (.037, .0045 + alto * 1.05), (.054, .0080 + alto * .8), (.072, .0190)]), e([(.020, -.004 + alto * .7), (.037, -.004 + alto), (.052, .001 + alto * .5), (.063, .0050)]), .5, 16, 5)
        if ab > .12:
            trazo("ojo", e(sup), e(inf), 1)
            U, D = catmull([V((*q, 0)) for q in sup], 60), catmull([V((*q, 0)) for q in inf], 60)
            xo, zo = .0378, -.0015

            def disco(mat, r, k, x0=xo, z0=zo, tope=9., alarga=1.12):
                f1, f2 = [], []
                for i in range(17):
                    x = x0 + r * math.cos(math.pi * i / 16)
                    h = math.sqrt(max(0, r * r - (x - x0) ** 2)) * alarga
                    u, w = min(U, key=lambda q: abs(q.x - x)).y, min(D, key=lambda q: abs(q.x - x)).y
                    f1.append((s * x, max(w, min(u, z0 + h, tope)))), f2.append((s * x, min(u, max(w, z0 - h))))
                d.lamina(mat, [[pega(mezcla(a[0], b[0], j / 4), mezcla(a[1], b[1], j / 4), k) for a, b in zip(f1, f2)] for j in range(5)], ident=cara)
            disco("iris2", .0118, 2), disco("iris", .0100, 2.6, z0=zo - .0012), disco("tinta_plana", .0044, 3.2)
            # sombra del párpado sobre el ojo y dos brillos
            trazo("iris2", e([(x, z + .0004) for x, z in sup[1:4]]), e([(x, z - .0040 * ab) for x, z in sup[1:4]]), 3.6, 14, 3)
            for bx, bz, br in ((-.0036 * s + .0005, .0042, .0026), (.0040 * s, -.0062, .0013)):
                disco("ojo", br, 4.4, xo + bx, zo + bz * min(1, ab + .1))
        gr = .0036
        trazo("tinta_plana", e([(x - .001, z + gr * w) for (x, z), w in zip(sup, (.2, .8, 1.1, 1.4, 0))][:4] + [(.071, .0165)]), e(sup[:4] + [(.0625, .0050)]), 5, 22)
        trazo("tinta_plana", e(inf[1:]), e([(x, z - w) for (x, z), w in zip(inf[1:], (.0003, .0008, .0014, .0010))]), 5, 14, 3)
        T = catmull([V((*q, 0)) for q in sup], 30)
        for j, (i0, l) in enumerate(((15, .0045), (18, .0065), (21, .0085), (24, .0100), (27, .0110))):  # pestañas
            q, inc = T[i0], .45 + j * .16
            x1, z1 = q.x + l * inc, q.y + .003 + l * (1.15 - inc * .55) * (.35 + .65 * ab)
            trazo("tinta_plana", e([(q.x - .0014, q.y + .002), ((q.x + x1) / 2 + .0006, (q.y + z1) / 2 + .0004), (x1, z1)]), e([(q.x + .0014, q.y + .001), ((q.x + x1) / 2 + .0014, (q.y + z1) / 2 - .0008), (x1, z1)]), 5.5, 6, 3)
        trazo("linea", e([(.022, .0050 + alto * .9), (.038, .0066 + alto), (.053, .0075 + alto * .72)]), e([(.022, .0044 + alto * .9), (.038, .0057 + alto), (.053, .0069 + alto * .72)]), 4, 14, 3)  # pliegue
        sube = .0240 + (1 - enojo) * .008
        trazo("tinta_plana", e([(.012, sube - .0095 * enojo), (.030, sube + .0030), (.050, sube + .0090), (.070, sube + .0055)]),
              e([(.0135, sube - .0140 * enojo), (.030, sube - .0010), (.050, sube + .0062), (.070, sube + .0052)]), 5)
        # aleta y sombra de la nariz, rubor de tinta
        trazo("linea", e([(.0050, -.0440), (.0085, -.0425), (.0098, -.0385)]), e([(.0050, -.0447), (.0090, -.0435), (.0104, -.0385)]), 4, 8, 3)
        for j in range(3):
            trazo("rubor", e([(.040 + j * .006, -.0235), (.043 + j * .006, -.0165)]), e([(.0408 + j * .006, -.0235), (.0438 + j * .006, -.0165)]), 1, 6, 3)
    # marca de pintura: dos trazos que cruzan la mejilla
    for i in range(2):
        z = -.030 - i * .0085
        trazo("marca", [(.020 + i * .004, z), (.040, z + .0035), (.062 - i * .006, z + .008)], [(.020 + i * .004, z - .001), (.040, z - .0022), (.062 - i * .006, z + .007)], 4, 14, 3)
    b = p["boca"]
    zb = -.0655
    if b < .55:  # sonrisa de medio lado
        g = b * .008
        trazo("labio", [(-.0155, zb), (-.0045, zb + .0042), (0, zb + .0028), (.0050, zb + .0046), (.0185, zb + .004 + g)],
              [(-.0155, zb), (-.0060, zb - .0052), (0, zb - .0066), (.0070, zb - .0046), (.0185, zb + .004 + g)], 3, 22, 3)
        trazo("ojo", [(-.0050, zb - .0026), (-.0010, zb - .0030)], [(-.0050, zb - .0036), (-.0010, zb - .0040)], 4.5, 6, 3)
        trazo("tinta_plana", [(-.0175, zb + .0010), (-.004, zb + .0004), (0, zb - .0002), (.010, zb + .0014), (.0220, zb + .0062 + g)], [(-.0175, zb + .0002), (-.004, zb - .0008), (0, zb - .0014), (.010, zb + .0002), (.0220, zb + .0056 + g)], 4, 18, 3)
        trazo("linea", [(-.0050, zb - .0098), (.0045, zb - .0095)], [(-.0050, zb - .0103), (.0045, zb - .0101)], 3, 6, 3)
    else:  # grito
        trazo("tinta_plana", [(-.020, zb + .006), (0, zb + .010), (.021, zb + .007)], [(-.018, zb - .006), (0, zb - .020 * b), (.019, zb - .006)], 3, 18, 6)
        trazo("ojo", [(-.017, zb + .006), (0, zb + .0088), (.018, zb + .0066)], [(-.015, zb + .0015), (0, zb + .0035), (.016, zb + .002)], 4, 12, 3)
    for s in (-1, 1):
        d.tubo("piel", [H @ V((s * .074, -.012, -.028)), H @ V((s * .083, -.018, -.002)), H @ V((s * .079, -.026, .022))], [.006, .013, .005], 10, .5)
    # pelo: casquete, flequillo y coleta alta
    R, gm = H.to_3x3(), H
    v, c = _craneo(.0075)
    guarda = [i for i, x in enumerate(v) if x[2] > .058 + .9 * max(-.075, min(.02, x[1] - .045)) * (1 if x[1] < .05 else -.3)]
    pos = {o: i for i, o in enumerate(guarda)}
    casq = d.malla(pelo, [gm @ V(v[i]) for i in guarda], [tuple(pos[k] for k in f) for f in c if len(f) == 4 and all(k in pos for k in f)], [(v[i][0] * .4, v[i][1] * .4, v[i][2]) for i in guarda])
    az, f = d.r, p["fase"]
    az.seed(7)
    vl = R.transposed() @ V(viento)
    nudo0, centro = V((0, -.088, .108)), V((0, -.010, .035))

    def sobre(q, alza=0.):
        """Lleva un punto a la superficie del peinado."""
        u = (q - centro).normalized()
        h = _CASCO.ray_cast(centro + u, -u)[0]
        return (h if h else q) + u * alza
    for i in range(54):  # pelo peinado hacia la coleta
        h = -math.pi / 2 + (i + .5) / 54 * math.tau + az.uniform(-.03, .03)
        delante = max(0, math.sin(h))
        ini = V((math.cos(h) * .078, math.sin(h) * .10, .078 - .125 * (1 - delante) ** 1.3 if math.sin(h) < .9 else .080))
        pts = [sobre(mezcla(ini, nudo0, k / 6), az.uniform(-.001, .0022)) for k in range(7)]
        d.tubo(pelo, [gm @ q for q in pts], [.0030, .0066, .0078, .0078, .0070, .0060, .0050], 7, .5, eje=R @ (pts[3] - centro).cross(pts[4] - pts[2]).normalized(), n=16, ident=casq + 1 + i)
    for i in range(38):  # flequillo: mechones finos que se juntan en puntas
        x = -.076 + i * .00411 + az.uniform(-.0015, .0015)
        grupo_ = (i // 3) * 3 + 1
        xg = -.076 + grupo_ * .00411
        lado = 1 if x > -.020 else -1
        az2 = math.sin(grupo_ * 12.9898) * .5 + .5
        largo = .040 + abs(xg) * .80 + az2 * .020 + az.uniform(-.006, .006) + (.030 if abs(xg) > .062 else 0)
        a = V((x * .40 - .008, .040 - abs(x) * .25, .1265))
        m1 = V((x * .95, .101 - abs(x) * .42 + az.uniform(0, .003), .078))
        m2 = V((mezcla(x, xg, .45) * 1.08 + lado * .005, .109 - abs(x) * .55, .078 - largo * .48))
        fin = V((xg * 1.10 + lado * .013 + vl.x * .035 + math.sin(f + grupo_) * .004 + az.uniform(-.0015, .0015), .102 - abs(xg) * .55 + vl.y * .012, .078 - largo * .95))
        d.tubo(pelo, [gm @ q for q in (a, m1, m2, fin)], [.0050, .0072, .0050, .0002], 7, .45, eje=R @ V((1, 0, 0)), n=16, ident=casq + 60 + i)
    for s in (-1, 1):  # patillas largas y sueltas
        for j in range(10):
            q = V((s * (.075 + (j % 3) * .0015), .046 - j * .0062, .052))
            mechon(d, pelo, gm @ q, R @ V((s * (.10 + az.uniform(-.05, .08)), .05, -1)), az.uniform(.13, .27) - abs(j - 3) * .008, az.uniform(.0030, .0062), V(viento) * az.uniform(.28, .45), f + j * .3 + s, .2, ident=casq + 100 + j + 10 * (s > 0))
    nudo = gm @ V((0, -.088, .105))
    d.tubo("tela", [nudo, nudo + R @ V((0, -.022, .014)), nudo + R @ V((0, -.036, .022))], [.024, .029, .023], 14, onda=.05)
    d.tubo("oro", [nudo + R @ V((0, -.014, .009)), nudo + R @ V((0, -.020, .013))], [.031, .031], 14)
    for i in range(46):  # coleta: masa de mechones medianos y muchos finos alrededor
        a = az.uniform(0, math.tau)
        fino = i >= 18
        ab_ = .30 if not fino else .55
        q = R @ V((math.cos(a) * ab_, -1, math.sin(a) * ab_ + .35))
        mechon(d, pelo, nudo + q * .022, q, az.uniform(.45, .92), az.uniform(.0025, .0075) if fino else az.uniform(.014, .026), V(viento) * az.uniform(.72, 1.18), f + az.uniform(-.6, .6), .45, 7, .4, casq + 130 + i)
    return cara


def mano(d, c, muneca, codo, eje=None, abierta=.3):
    """Con eje, los dedos rodean el mango; sin él, quedan sueltos."""
    f = (muneca - codo).normalized()
    if eje:
        e = eje.normalized()
        f = (f - e * f.dot(e)).normalized() if abs(f.dot(e)) < .97 else e.orthogonal().normalized()
        l = e.cross(f)
        palma = c - l * .024
        i = d.tubo("piel", [mezcla(muneca, palma, .2), palma - f * .012, palma + f * .022], [.021, .031, .026], 10, .6, eje=e)
        for k in range(4):
            o = c + e * ((k - 1.5) * .019)
            d.tubo("piel", [o + (f * math.cos(h) - l * math.sin(h)) * .027 for h in (1.0, .1, -.9, -1.9, -2.7)], [.0095, .0105, .010, .009, .006], 8)
        d.tubo("piel", [palma - f * .02 + e * .03, c - f * .022 + e * .04 + l * .006, c + l * .028 + e * .032], [.012, .011, .007], 8)
        return
    l = f.cross(V((0, 0, 1)))
    l = l.normalized() if l.length > .1 else V((1, 0, 0))
    n = l.cross(f)
    d.tubo("piel", [muneca, muneca + f * .04, muneca + f * .082], [.021, .036, .034], 10, .45, eje=l)
    for k in range(4):
        o, q = muneca + f * .08 + l * ((k - 1.5) * .017), f + l * ((k - 1.5) * .22 * abierta)
        d.tubo("piel", [o, o + q * .035, o + q * .062 - n * (.02 * (1 - abierta)), o + q * .08 - n * (.045 * (1 - abierta))], [.0095, .009, .008, .004], 8)
    d.tubo("piel", [muneca + f * .02 - l * .025, muneca + f * .05 - l * .058, muneca + f * .085 - l * .066], [.012, .010, .005], 8)


def pincel(d, c, e, carga=1., viento=V((0, 0, 0)), fase=0.):
    """Pincel de guerra de 2,2 m: e apunta hacia las cerdas."""
    e = e.normalized()
    d.tubo("madera", [c - e * 1.05, c, c + e * .72], [.017, .021, .023], 12)
    for a, b, r in ((-1.09, -1.02, .026), (.70, .86, .052), (-.40, -.37, .025), (.40, .43, .027)):
        d.tubo("oro", [c + e * a, c + e * b], [r, r], 14)
    base, x = c + e * .84, e.orthogonal().normalized()
    y = e.cross(x)
    for k in range(26):
        h, q = k * 2.39996, math.sqrt(k / 26)
        o = (x * math.cos(h) + y * math.sin(h)) * q
        lar = .52 * (1.12 - q * .38)
        punta = base + e * lar + V(viento) * .16 + o * .006 + (x * math.sin(fase) + y * math.cos(fase * 1.3)) * .03
        d.tubo("marca" if carga > .5 and k % 4 else "cerda", [base + o * .044, base + o * .098 + e * lar * .34, mezcla(base, punta, .72) + o * .05, punta], [.013, .021, .015, .0005], 7, n=12)
    if k and carga > .5:
        return base + e * .5
    return base


@grupo("Char_A")
def guerrera(d, pose):
    p = {**NEUTRA, **pose}
    W = Matrix.Translation(p["raiz"]) @ Matrix.Rotation(math.radians(p["rumbo"]), 4, "Z")
    G = W.to_3x3()
    w = lambda q: W @ V(q)
    pel, pec = w(p["pelvis"]), w(p["pecho"])
    col = (pec - pel).normalized()
    hx = G @ Matrix.Rotation(math.radians(p["giro"]), 3, "Z") @ V((1, 0, 0))
    hx = (hx - col * hx.dot(col)).normalized()
    cx = G @ Matrix.Rotation(math.radians(p["cadera"]), 3, "Z") @ V((1, 0, 0))
    fr, cf = col.cross(hx), V((0, 0, 1)).cross(cx)
    vt, f = V(p["viento"]), p["fase"]
    cuello = pec + col * .165
    # torso, cuello, fajín
    cuerpo = d.tubo("abrigo", [pel - col * .03, mezcla(pel, pec, .45), pec, pec + col * .10, cuello], [.150, .124, .160, .152, .058], 22, .66, eje=hx, n=20)
    d.tubo("piel", [cuello - col * .03, cuello + col * .10 + fr * .012], [.047, .043], 14)
    d.tubo("oscuro", [cuello - col * .035, cuello + col * .02 + fr * .004, cuello + col * .060 + fr * .012], [.078, .060, .062], 18, .85, eje=hx)
    faja = mezcla(pel, pec, .34)
    d.tubo("tela", [faja - col * .055, faja, faja + col * .055], [.136, .134, .134], 22, .70, eje=hx)
    d.tubo("oro", [faja - col * .012, faja + col * .008], [.139, .139], 22, .71, eje=hx)
    # solapa cruzada
    sol = [[pec + col * (.13 - .30 * s) + hx * (.055 - .13 * s + a) + fr * (.124 - .034 * s) for a in (-.034, .034)] for s in (i / 9 for i in range(10))]
    d.lamina("oscuro", sol)
    for a0, a1, mat in ((-.046, -.034, "tela"), (.034, .040, "oro")):  # ribete de la solapa
        d.lamina(mat, [[pec + col * (.13 - .30 * s) + hx * (.055 - .13 * s + a) + fr * (.1255 - .034 * s) for a in (a0, a1)] for s in (i / 9 for i in range(10))])
    d.lamina("abrigo", [[pec + col * (.135 - .17 * s) + hx * (-.060 + .075 * s + a) + fr * (.121 - .012 * s) for a in (-.020, .020)] for s in (i / 6 for i in range(7))])
    # nudo del fajín con dos cintas al viento
    nd = faja + fr * .100 + hx * .045
    for s in (-1, 1):
        d.tubo("tela", [nd, nd + hx * (s * .035) + col * .018 + fr * .016, nd + hx * (s * .060) + col * .002 + fr * .008, nd + hx * (s * .030) - col * .012, nd], [.008, .017, .018, .012, .006], 8, .5, eje=fr, n=16)
        l = .62 if s > 0 else .48
        pts = [nd + fr * (.02 + .03 * math.sin(i)) + hx * (s * .02 * i / 6) - V((0, 0, l * (i / 6))) + vt * (l * .75 * (i / 6) ** 1.6) + hx * (math.sin(f * 1.5 + i * .9 + s) * .035 * i / 6) for i in range(7)]
        d.tubo("tela", pts, [.010, .020, .024, .027, .029, .031, .022], 8, .14, eje=hx, n=24)
    d.bola("oro", nd + fr * .012, .015, 10)
    # tintero de calabaza colgado de la cadera
    ca = faja - hx * .125 - col * .05 + fr * .055 + vt * .02
    d.tubo("madera", [ca, ca - col * .03, ca - col * .055, ca - col * .075, ca - col * .115, ca - col * .145], [.010, .022, .016, .030, .036, .012], 12)
    d.tubo("oro", [ca - col * .053, ca - col * .061], [.020, .020], 12)
    # piernas
    pies = []
    for s, pie, rod in ((-1, p["pieI"], p["rodI"]), (1, p["pieD"], p["rodD"])):
        a = pel + cx * (s * .085) - V((0, 0, .03))
        r, t = dobla(a, w(pie), .47, .47, G @ V(rod))
        pies.append((r, t))
        d.tubo("oscuro", [a, mezcla(a, r, .5), r, mezcla(r, t, .45), mezcla(r, t, .72)], [.098, .108, .086, .092, .050], 16, .95, onda=.05)
        d.tubo("bota", [mezcla(r, t, .62), mezcla(r, t, .85), t], [.054, .046, .040], 14)
        for j in range(5):  # vendas de la espinilla
            q = mezcla(r, t, .52 + j * .055)
            d.tubo("hueso" if j % 2 else "tela", [q, q + (t - r).normalized() * .014], [.0665 - j * .003, .0655 - j * .003], 14)
        pu = G @ V((rod[0] * .5, 1, 0))
        pu = (pu.normalized() - V((0, 0, .15 if t.z < .2 + p["raiz"][2] else .9))).normalized()
        d.tubo("bota", [t - pu * .045 - V((0, 0, .035)), t + pu * .04 - V((0, 0, .030)), t + pu * .13 - V((0, 0, .045)), t + pu * .185 - V((0, 0, .055))], [.030, .042, .036, .012], 12, .8, eje=pu.cross(V((0, 0, 1))))
    # faldones del abrigo: abiertos por delante, siguen a las piernas y al viento
    d.r.seed(3)
    A, S, filas = 96, 18, []
    corte = [d.r.uniform(-.030, .030) - (d.r.uniform(.05, .15) if d.r.random() < .16 else 0) for _ in range(A)]  # bajo roto
    for i in range(S):
        s, fila = i / (S - 1), []
        for k in range(A):
            h = math.radians(24 + 312 * k / (A - 1))  # 0 = delante
            q = cf * math.cos(h) + cx * -math.sin(h)
            r0 = math.hypot(math.sin(h) * .142, math.cos(h) * .098)
            x = pel + V((0, 0, .055)) + q * (r0 + .16 * s + .035 * s * math.sin(h * 7 + f * .7) + .030 * s * (1 - 2 * abs(math.sin(h * 11 + f * .35 + s * .8)))) - V((0, 0, (.80 + corte[k] * s) * s))
            for r, _ in pies:
                o = r - pel
                o.z = 0
                x += o * (max(0, o.normalized().dot(q) if o.length > .02 else 0) * .75 * min(1, s * 1.6))
            x += vt * (.52 * s ** 1.7) + V((0, 0, .10)) * (vt.length * s ** 2) + q * (.055 * s * math.sin(f * 1.6 + s * 5 + h * 2))
            fila.append(x)
        filas.append(fila)
    ids = d.lamina("abrigo", filas)
    d.tubo("tela", filas[-1], [.005] * 6, 5, n=260)
    onda = []  # cenefa: una ola pintada a brocha cerca del bajo
    for v in (0, 1):
        fila = []
        for k in range(A):
            y = (S - 1) * (.80 + .045 * math.sin(k * .42) + (.030 + .022 * math.sin(k * .21 + 1)) * (v * 2 - 1))
            j = min(S - 2, int(y))
            q = mezcla(filas[j][k], filas[j + 1][k], y - j)
            u = q - pel
            u.z = 0
            fila.append(q + u.normalized() * .005)
        onda.append(fila)
    d.lamina("tela", onda)
    d.tubo("tela", [q[0] for q in filas], [.006] * 4, 6, n=20), d.tubo("tela", [q[-1] for q in filas], [.006] * 4, 6, n=20)
    # brazos
    ej = (G @ V(p["eje"])).normalized()
    pc = w(p["pincel"]) if p["pincel"] else None
    for s, m, cod, g, fz in ((-1, p["manoI"], p["codI"], p["agarre"][0], p["toma"][0]), (1, p["manoD"], p["codD"], p["agarre"][1], p["toma"][1])):
        h = pec + col * .085 + hx * (s * .165)
        fz = suave(fz) if pc is not None else 0
        toma = fz > .6
        meta = mezcla(w(m), pc + ej * g, fz) if fz else w(m)
        mu = meta + (h - meta).normalized() * (.055 * fz)
        c, mu = dobla(h, mu, .275, .265, G @ V(cod))
        d.bola("abrigo", h - hx * (s * .022), .064, 14, ident=cuerpo)
        d.tubo("abrigo", [h - hx * (s * .02), mezcla(h, c, .25), mezcla(h, c, .5), mezcla(h, c, .75), c, mezcla(c, mu, .25), mezcla(c, mu, .5), mezcla(c, mu, .80) + vt * .015],
               [.066, .068, .058, .066, .056, .072, .074, .108], 18, .85, n=34, onda=.07, ident=cuerpo)
        d.tubo("tela", [mezcla(c, mu, .78) + vt * .014, mezcla(c, mu, .82) + vt * .015], [.106, .107], 16, .85, onda=.04)
        d.tubo("oscuro", [mezcla(c, mu, .55), mu], [.036, .027], 12)
        for j in range(3):  # vendas del antebrazo
            q = mezcla(c, mu, .86 + j * .055)
            d.tubo("hueso", [q, q + (mu - c).normalized() * .010], [.0315 - j * .001, .0310 - j * .001], 12)
        mano(d, meta if toma else mu, mu, c, ej if toma else None)
    if pc is not None:
        pincel(d, pc, ej, viento=vt * .3, fase=f)
    # bufanda de dos puntas
    d.tubo("tela", [cuello + col * .010 + fr * .012, cuello + col * .040 + fr * .016], [.082, .078], 16, .9, eje=hx, onda=.07)
    for k, l in ((-1, 1.25), (1, .95)):
        o = cuello - fr * .055 + hx * (k * .03) + col * .02
        pts = []
        for i in range(9):
            s = i / 8
            pts.append(o + (vt.normalized() if vt.length > .05 else -fr) * (l * s * min(1, vt.length + .25)) - V((0, 0, 1)) * (.55 * s * s * l * max(0, 1 - vt.length)) + (hx * math.sin(f * 1.4 + s * 5 + k) * .10 + V((0, 0, 1)) * math.sin(f + s * 6 + k * 2) * .11) * s)
        d.tubo("tela", pts, [.045, .065, .075, .085, .070], 10, .12, eje=V((0, 0, 1)), n=30)
    # cabeza
    a, b, c = (math.radians(x) for x in p["cabeza"])
    C = G @ Matrix.Rotation(a, 3, "Z") @ Matrix.Rotation(b, 3, "X") @ Matrix.Rotation(c, 3, "Y")
    H = Matrix.Translation(cuello + col * .172 + fr * .022) @ C.to_4x4()
    cabeza(d, H, p, vt)
    return H
