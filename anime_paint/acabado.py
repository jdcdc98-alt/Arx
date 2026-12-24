"""Acabado a pincel: línea de tinta, cielo y niebla pintados, y los cuadros de impacto. Solo usa numpy."""
import math
import sys
from pathlib import Path

import numpy as np

try:
    import OpenImageIO as oiio
except ImportError:  # bpy instalado con pip guarda sus librerías en otra carpeta
    import bpy
    sys.path += [str(p) for p in (Path(bpy.utils.resource_path('LOCAL')) / 'python').rglob('site-packages')]
    import OpenImageIO as oiio

hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], "f4") / 255
paso = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
_T = np.random.default_rng(12).random((256, 256)).astype("f4")


def ruido(u, v, octavas=3, s=0):
    """Ruido suave de 0 a 1 en cualquier coordenada."""
    t, a, n = 0, 1., 0
    for o in range(octavas):
        x, y = u * 2 ** o + 17.3 * o + s, v * 2 ** o + 9.1 * o + s * 1.7
        i, j = np.floor(x).astype(int), np.floor(y).astype(int)
        p, q = x - i, y - j
        p, q = p * p * (3 - 2 * p), q * q * (3 - 2 * q)
        g = lambda a, b: _T[(j + b) & 255, (i + a) & 255]
        t = t + a * ((g(0, 0) * (1 - p) + g(1, 0) * p) * (1 - q) + (g(0, 1) * (1 - p) + g(1, 1) * p) * q)
        n, a = n + a, a * .5
    return t / n


def suaviza(a, r):
    k = np.exp(-.5 * (np.arange(-math.ceil(r * 2.5), math.ceil(r * 2.5) + 1) / r) ** 2)
    k /= k.sum()
    for eje in (0, 1):
        m = len(k) // 2
        b = np.pad(a, [(m, m) if e == eje else (0, 0) for e in range(a.ndim)], "edge")
        a = sum(w * (b[i:i + a.shape[0]] if eje == 0 else b[:, i:i + a.shape[1]]) for i, w in enumerate(k))
    return a


def leer(ruta):
    im = oiio.ImageInput.open(str(ruta))
    sal, k = {}, 0
    while im.seek_subimage(k, 0):
        s = im.spec()
        for i, n in enumerate(s.channelnames):
            sal[n if "." in n else f"{s.getattribute('name') or ''}.{n}"] = (k, i)
        k += 1
    capas = {}

    def canal(fin):
        n = next(c for c in sal if c.endswith(fin))
        k, i = sal[n]
        if k not in capas:
            im.seek_subimage(k, 0)
            capas[k] = im.read_image(k, 0, 0, im.spec().nchannels, "float")
        return capas[k][..., i]
    try:
        c = np.stack([canal(f"Combined.{x}") for x in "RGBA"], -1)
        n = np.stack([canal(f"Normal.{x}") for x in "XYZ"], -1)
        i = np.stack([canal(f"ident.{x}") for x in "RGB"], -1)
        z = next(canal(x) for x in (".Z", ".V") if any(s.endswith("Depth" + x) for s in sal))
    except StopIteration:
        raise SystemExit(f"Pases inesperados: {list(sal)}")
    im.close()
    return c, n, i, z


def guardar(ruta, a):
    """PNG RGBA. Se escribe aparte y luego se renombra: si se corta la luz no queda uno a medias."""
    a = np.dstack([a[..., :3], np.ones(a.shape[:2], a.dtype)])
    ruta = Path(ruta)
    tmp = ruta.with_name("_" + ruta.name)
    s = oiio.ImageSpec(a.shape[1], a.shape[0], 4, "uint8")
    o = oiio.ImageOutput.create(str(tmp))
    o.open(str(tmp), s), o.write_image((np.clip(a, 0, 1) * 255 + .5).astype("u1")), o.close()
    tmp.replace(ruta)


def tinta(n, i, z, a, k):
    """Fuerza de línea 0-1. Silueta gruesa, pliegues finos; el pulso del pincel la engorda y la corta."""
    H, W = z.shape
    fuera, dentro = np.zeros((H, W), "f4"), np.zeros((H, W), "f4")
    Z = np.where(a > .5, np.minimum(z, 1e3), 1e3)
    for eje in (0, 1):
        d = lambda x: np.abs(np.diff(x, axis=eje, append=x.take([-1], eje)))
        dz = d(Z) / np.minimum(Z, np.roll(Z, -1, eje))
        di = (d(i).max(-1) > .012) * np.clip(14 / np.minimum(Z, 1e3), .35, 1)
        fuera = np.maximum(fuera, dz > .10)
        dentro = np.maximum(dentro, np.maximum(di * 1., (d(n) ** 2).sum(-1) > .95))
    cerca = np.minimum(Z, np.roll(Z, 1, 0))
    y, x = np.mgrid[0:H, 0:W].astype("f4") / k
    pulso = ruido(x / 46, y / 46, 2)
    g = suaviza(fuera, 1.45 * k), suaviza(dentro, .72 * k)
    lejos = np.clip(16 / np.maximum(cerca, .1), .0, 1) ** .8
    A = paso(.10 + .20 * pulso, .24 + .22 * pulso, g[0]) * np.maximum(lejos, .45)
    B = paso(.22 + .24 * pulso, .42 + .26 * pulso, g[1]) * lejos * .92
    return np.maximum(A, B)


def estallido(W, H, cx, cy, r, s=0, rayos=46, largo=.55, fibra=1.):
    """Mancha de tinta que revienta hacia fuera. 1 = tinta."""
    y, x = np.mgrid[0:H, 0:W].astype("f4")
    x, y = (x - cx * W) / W, (y - cy * H) / W
    d, h = np.hypot(x, y) + 1e-6, np.arctan2(y, x) / math.tau + .5
    u = h * rayos
    borde = r * (1 + largo * (ruido(u, u * 0 + s, 1) ** 2.2 * 2.4 - .5) + .35 * (ruido(u * 4.7, u * 0 + s + 3, 1) - .5) * fibra)
    m = paso(.012, -.012, d - borde)
    sueltas = (ruido(u * 3.1, d * 5 + s, 1) > .83 + .1 * paso(r, r * 3.5, d)) & (d > r * .9) & (d < r * 3.4)
    return np.maximum(m, sueltas * 1.)


def lineas_velocidad(W, H, cx, cy, dentro, s=0, n=150, corte=.70):
    y, x = np.mgrid[0:H, 0:W].astype("f4")
    x, y = (x - cx * W) / W, (y - cy * H) / W
    d, h = np.hypot(x, y) + 1e-6, np.arctan2(y, x) / math.tau
    a = ruido(h * n + 400, h * 0 + s, 1)
    ini = dentro * (1 + .9 * ruido(h * n * .7 + 90, h * 0 + s + 5, 1))
    return paso(corte, corte + .05, a) * paso(ini, ini + .28, d)


def barrido(c, cx, cy, k, n=22):
    """Desenfoque radial en escalones, como los barridos del original."""
    H, W = c.shape[:2]
    y, x = np.mgrid[0:H, 0:W].astype("f4")
    t = 0
    for i in range(n):
        e = 1 - k * i / n
        t = t + c[np.clip((cy * H + (y - cy * H) * e), 0, H - 1).astype(int), np.clip((cx * W + (x - cx * W) * e), 0, W - 1).astype(int)]
    return t / n


def pintar(exr, png, mundo, cam, ef, dibujo=0):
    """cam: (posición, matriz 3x3, tangente horizontal). ef: efectos del cuadro."""
    c, n, i, z = leer(exr)
    H, W = z.shape
    k = W / 720
    a = c[..., 3]
    rgb = np.clip(c[..., :3] / np.maximum(a, 1e-3)[..., None], 0, 1)
    rgb = np.where(rgb < .0031308, rgb * 12.92, 1.055 * rgb ** (1 / 2.4) - .055)
    pos, R, tan = cam
    y, x = np.mgrid[0:H, 0:W].astype("f4")
    rayo = np.stack([(x / W * 2 - 1) * tan, (1 - y / H * 2) * tan * H / W, -np.ones_like(x)], -1) @ np.array(R, "f4").T
    plano = np.hypot(rayo[..., 0], rayo[..., 1]) + 1e-5
    az, el = np.arctan2(rayo[..., 1], rayo[..., 0]), np.arctan2(rayo[..., 2], plano)
    lin = tinta(n, i, z, a, k)
    if "choque" in ef:
        e = ef["choque"]
        claro, negro = (hexa(q) for q in mundo["choque"])
        if e.get("invierte"):
            claro, negro = negro, claro
        lum = rgb @ np.array([.3, .59, .11], "f4")
        figura = suaviza((a > .5) * 1., .6 * k)
        b = estallido(W, H, e["x"], e["y"], e["r"], e.get("s", 0), e.get("rayos", 46), e.get("largo", .55))
        b = np.maximum(b, lineas_velocidad(W, H, e["x"], e["y"], e["r"] * 2.1, e.get("s", 0), 110, .74))
        trazo = np.where(lum > .50, 0., 1.)  # la figura queda en dos tintas y se recorta sobre la mancha
        den = np.maximum(trazo, paso(.3, .5, lin))
        m = b * (1 - figura) + den * figura
        halo = paso(.02, .25, suaviza(figura, 3.2 * k)) * (1 - figura)
        m = m * (1 - halo * b)
        sal = claro + (negro - claro) * np.clip(m, 0, 1)[..., None]
        guardar(png, sal)
        return
    # cielo: degradado con brochazos anchos y nubes bajas
    c0, c1 = (hexa(q) for q in mundo["cielo"])
    trama = (ruido(az * 5, el * 26, 3) - .5) * .20
    q = np.clip((el + .10) / .95 + trama, 0, 1)[..., None] ** .8
    cielo = c0 + (c1 - c0) * q
    N = [hexa(q) for q in mundo["niebla"]]
    # nubes de brocha: cuerpo claro, panza en sombra
    u, v = az * 2.6 + 3.1, el * 5.2 - .25 * np.cos(az * 3)
    forma = lambda b: ruido(u, v + b, 4) + .16 * (ruido(u * 5, (v + b) * 5, 2) - .5) - .30 * np.abs(el - .42)
    nube, luz = suaviza((forma(0) > .53) * 1., 1.6 * k), suaviza((forma(.16) > .53) * 1., 7 * k)
    c_luz = N[2] + (1 - N[2]) * (.45 if "brillo" not in mundo else 0)
    c_som = N[1] + (c1 - N[1]) * .35
    col = c_luz + (c_som - c_luz) * luz[..., None]
    cielo = cielo + (col - cielo) * (nube * paso(.10, .34, el) * .62)[..., None]

    def niebla(base, cuanto, u, v):
        t = ruido(u, v, 4)
        t = np.clip(t + (ruido(u * 3.3, v * 3.3, 2) - .5) * .25, 0, 1)
        col = np.where((t > .60)[..., None], N[2], np.where((t > .46)[..., None], N[1], N[0]))
        col = suaviza(col.astype("f4"), 1.6 * k)
        return base + (col - base) * np.clip(cuanto + (t - .5) * .75 * (cuanto > .02) * (cuanto < .98), 0, 1)[..., None]
    cielo = niebla(cielo, paso(.02, -.16, el), az * 9, el * 14)
    alto = pos[2] + rayo[..., 2] * z
    lej = np.where(a > .5, z, 0)
    base = rgb
    fuerza = paso(24, 150, lej) * .50 + paso(26, 60, lej) * paso(6, -16, alto) * .95
    base = niebla(base, np.clip(fuerza, 0, 1), az * 9, el * 14)
    sal = cielo * (1 - a[..., None]) + base * a[..., None]
    sal = sal + (hexa(mundo["linea"]) - sal) * (lin * (1 - np.clip(fuerza, 0, 1) * .8))[..., None]
    if ef.get("fondo_barrido"):  # el fondo se estira y el personaje queda nítido
        e = ef["fondo_barrido"]
        m = suaviza((lej > e.get("desde", 14)) * 1. + (a < .5), 2 * k).clip(0, 1)[..., None]
        q = barrido(np.concatenate([sal * m, m], -1), e["x"], e["y"], e["k"])  # sin arrastrar el color del personaje
        sal = sal * (1 - m) + q[..., :3] / np.maximum(q[..., 3:], .02) * m
    if ef.get("todo_barrido"):
        e = ef["todo_barrido"]
        d = np.hypot((x - e["x"] * W) / W, (y - e["y"] * H) / W)
        m = paso(e.get("nitido", .25), e.get("nitido", .25) + .4, d)[..., None]
        sal = sal * (1 - m) + barrido(sal, e["x"], e["y"], e["k"]) * m
    if ef.get("velocidad"):
        e = ef["velocidad"]
        for col, s, corte in ((np.ones(3, "f4") * .97, 0, .72), (hexa(mundo["linea"]), 31, .74)):
            m = lineas_velocidad(W, H, e["x"], e["y"], e.get("r", .5), s + (dibujo // 2) * 3.7, 150, corte) * e.get("k", .9)
            sal = sal + (col - sal) * m[..., None]
    if "brillo" in mundo:  # la pintura ilumina lo que tiene cerca
        col, fz = hexa(mundo["brillo"][0]), mundo["brillo"][1]
        m = (np.abs(rgb - col).max(-1) < .06) * a
        sal = sal + (1 - sal) * col * np.clip((suaviza(m[::4, ::4], 4 * k) * 1.1 + suaviza(m[::4, ::4], 16 * k) * 1.3).repeat(4, 0).repeat(4, 1)[:H, :W] * fz, 0, 1)[..., None]
    if ef.get("rocio"):  # tinta que salpica la lente
        e = ef["rocio"]
        m = estallido(W, H, e["x"], e["y"], e["r"], e.get("s", 3), 60, .9)
        sal = sal + (hexa(mundo["choque"][1]) - sal) * m[..., None]
    if ef.get("blanco"):
        sal = sal + (hexa(mundo["choque"][0]) - sal) * ef["blanco"]
    papel = (ruido(x / (2.3 * k), y / (2.3 * k), 2) - .5) * .022 + (ruido(x / (90 * k), y / (90 * k), 3, dibujo // 4 % 3) - .5) * .035
    v = 1 - .16 * paso(.55, 1.05, np.hypot((x / W - .5), (y / H - .5) * 1.1) * 1.4)
    guardar(png, (sal * (1 + papel[..., None])) * v[..., None])
