"""Muestra de Anime Paint: la guerrera del pincel contra la serpiente de tinta (8,5 s)."""
import math
import random

import figura as F
import mundo as W
from malla import V, mezcla, suave

R = lambda a, b, x: max(0., min(1., (x - a) / (b - a)))
saca = lambda k: 1 - (1 - k) ** 3   # sale rápido y frena
mete = lambda k: k ** 3             # arranca lento y dispara
FIN = 8.5
GOLPE = 4.25
SOL = (-.8, -.25, .9)
F1 = lambda t: t * 5.2

GUARDIA = dict(pelvis=(0, 0, .82), pecho=(.02, .10, 1.13), giro=-32, cadera=-25, cabeza=(28, -4, 5), pieI=(-.30, .36, .08), pieD=(.32, -.44, .08),
               rodI=(-.5, 1, 0), rodD=(.8, .7, 0), pincel=(.16, .16, .90), eje=(.80, -.55, -.10), agarre=(.26, -.26), codI=(-.9, -.2, -.5), codD=(.8, -.9, .1), ceja=.95, boca=.4, ojos=.85)
CARGA = {**GUARDIA, **dict(pelvis=(0, -.04, .66), pecho=(.06, .16, .93), giro=-68, cadera=-40, cabeza=(62, 2, 8), pieI=(-.28, .52, .08), pieD=(.36, -.58, .08),
                           pincel=(.30, -.02, .80), eje=(.62, -.80, -.12), ojos=.7)}
SALTO = {**CARGA, **dict(raiz=(0, 2.6, 1.0), pelvis=(0, 0, .95), pecho=(.02, .10, 1.26), giro=-75, cabeza=(66, -14, 0), pieI=(-.12, .50, .62), pieD=(.16, -.60, .32), rodI=(0, 1, .4), rodD=(.3, .4, -.6),
                         pincel=(.26, -.06, 1.42), eje=(.50, -.62, .62), boca=.9, ojos=1.)}
CORTE = {**SALTO, **dict(raiz=(0, 5.2, 1.35), pecho=(-.05, .16, 1.24), giro=62, cadera=20, cabeza=(-40, -10, -8), pieI=(-.24, .20, .36), pieD=(.20, -.52, .20),
                         pincel=(-.10, .40, 1.18), eje=(-.80, .62, -.18), codI=(-1, -.2, .2), codD=(.6, -.6, .8), boca=1.)}
CAIDA = {**F.NEUTRA, **dict(pelvis=(0, 0, .56), pecho=(.03, .16, .84), giro=14, cadera=20, cabeza=(-12, -16, 0), pieI=(-.22, .44, .08), pieD=(.26, -.44, .08), rodI=(-.4, 1, .2), rodD=(.6, .5, -.3),
                            pincel=(.40, -.02, .74), eje=(.72, -.62, -.28), agarre=(None, -.10), manoI=(-.24, .50, .50), codI=(-.9, 0, .3), codD=(.8, -.7, .2), ojos=.05, boca=.1, ceja=.4)}
CALMA = {**CAIDA, **dict(pelvis=(0, 0, .95), pecho=(.0, .01, 1.28), giro=6, cadera=10, cabeza=(-24, -3, 3), pieI=(-.13, .10, .08), pieD=(.15, -.08, .08), manoI=(-.27, .02, .82), codI=(-.7, -1, 0),
                         pincel=(.30, .05, 1.06), eje=(.22, -.42, .88), agarre=(None, -.18), codD=(.7, -1, -.2), ojos=.75, boca=.42)}


def petalos(d, t, c, n=34, ab=3.2, v=(1.6, -.5, -.35)):
    """Papelitos que lleva el viento."""
    r = random.Random(9)
    for i in range(n):
        o = V([r.uniform(-1, 1) for _ in range(3)])
        q = V([((o[k] + v[k] * t * .35 + 1) % 2) - 1 for k in range(3)]) * ab + V(c)
        a = r.uniform(0, 6) + t * r.uniform(2, 6)
        u, w = V((math.cos(a), math.sin(a), .5)), V((-math.sin(a) * .5, .3, math.cos(a)))
        s = r.uniform(.018, .045)
        d.lamina("pintura" if i % 3 else "ojo", [[q + u * (s * x) + w * (s * y * (1 - abs(x) * .6)) + V((0, 0, s * x * x * .5)) for x in (-1, -.5, 0, .5, 1)] for y in (-.6, .6)])


def bicho(d, t, cabeza, mira, abre, sube=1., onda=1., grosor=.95):
    """La serpiente sale del charco del fondo, hace una S y termina en la cabeza."""
    c = V(cabeza)
    s = lambda k: math.sin(t * 2.6 + k) * .5 * onda
    cam = [V((.6, 17, -2.5)), V((2.2 + s(0), 17.5, 1.5 * sube)), V((3.0 + s(1), 16, 4.6 * sube)), V((-.6 + s(2), 15.6, 7.6 * sube)), V((-2.8 + s(3), 14.2, 6.6 * sube)), mezcla(V((-1.4, 13, 6 * sube)), c, .66) + V((0, .4, .9)), c]
    return W.serpiente(d, cam, abre, grosor, t * 5, 1, mira)


def p1(d, t, k):
    """Ella, pequeña y de espaldas; la serpiente se levanta del charco."""
    g = F.entre(GUARDIA, {**GUARDIA, "pelvis": (0, 0, .79)}, suave(k))
    F.guerrera(d, {**g, "viento": (.95, -.35, .10 + .1 * math.sin(t * 5)), "fase": F1(t)})
    s = saca(R(-.5, 1.1, t))
    bicho(d, t, (1.5, 11.4 - s * 1.2, 1.5 + 6.9 * s), (0, 0, 1.6), .15 + .85 * suave(R(.75, 1.1, t)), .30 + .70 * s, 1, 1.55)
    W.mancha(d, "tinta_plana", (.6, 16.5, 0), 2.6 + s * .5, 3)
    W.gotas(d, (.6, 16, .3), (0, -.2, 1), 46, .15 + t * .55, 9, .5, 4, tam=.17)
    petalos(d, t, (0, 1.5, 1.6))
    return dict(cam=(1.35 - .18 * k, -3.1 + .35 * k, .34), mira=(.75, 6, 3.9), lente=20, giro=-7, sol=SOL, ef=dict(velocidad=dict(x=.45, y=.30, r=.62, k=.55)) if 1.0 < t < 1.3 else {})


def p2(d, t, k):
    """Primer plano: entrecierra los ojos y sonríe."""
    q = suave(R(.25, .55, k))
    H = F.guerrera(d, {**GUARDIA, "cabeza": (30, -4 - 5 * q, 5), "ojos": 1.02 - .34 * q, "ceja": .55 + .45 * q, "boca": .05 + .40 * q, "viento": (.8, -.25, .1), "fase": F1(t) * .8})
    v = H.to_3x3()
    petalos(d, t, H.translation, 12, .7)
    return dict(cam=H.translation + v @ V((-.17 + .02 * k, .66 - .05 * k, -.045)), mira=H.translation + v @ V((.002, 0, .002)), lente=54, giro=5, sol=v @ V((-.75, .62, .95)))


def p3(d, t, k):
    """La serpiente se lanza contra la cámara."""
    q = k ** 1.7
    c = V((-.7 + .6 * q, 11.0 - 9.4 * q, 6.0 - 3.6 * q))
    bicho(d, t, c, (0, -3, 1.0), .35 + .65 * suave(k * 1.6), 1, 1.5)
    W.gotas(d, c + V((0, 1, 0)), (0, -.6, .3), 40, .12 + k * .22, 9, .9, 8, tam=.10)
    return dict(cam=(.15, -2.4, .85), mira=(0, 4.5, 3.6 - 1.2 * q), lente=17, giro=8 - 14 * k, sol=(-.8, -.7, .7),
                ef=dict(fondo_barrido=dict(x=.5, y=.42, k=.05 + .22 * q), velocidad=dict(x=.5, y=.42, r=.60 - .15 * q, k=.8)))


def p4(d, t, k):
    """Se agacha, carga y salta."""
    a, b = R(0, .55, k), R(.55, 1, k)
    g = F.entre(GUARDIA, CARGA, saca(a)) if b <= 0 else F.entre(CARGA, SALTO, saca(b))
    v = (.25, -.7, .1) if b <= 0 else (.1, -1.15, -.35)
    F.guerrera(d, {**g, "viento": v, "fase": F1(t)})
    ef = {}
    if b > 0:
        W.gotas(d, (0, -.3, .05), (0, -.7, .6), 34, .05 + b * .22, 5, .7, 12, "abrigo", .06)
        ef = dict(fondo_barrido=dict(x=.5, y=.45, k=.20, desde=5), velocidad=dict(x=.5, y=.45, r=.50, k=.8))
    y = g.get("raiz", (0, 0, 0))
    return dict(cam=(-2.0 - .35 * b, y[1] * .9 + 1.75, .42 + .25 * b), mira=(.05, y[1] * .96 + .05, .92 + y[2] * .75), lente=33, giro=-9 + 16 * b, sol=(-.9, .35, .8), ef=ef)


def arco(d, a, b, mat="pintura", ancho=.42, semilla=4):
    """La pincelada: rodea a la guerrera y abre a la serpiente."""
    c = V((0, 5.6, 2.45))
    pts = [c + V((math.cos(h) * 2.5, math.sin(h) * 2.0, .85 - 1.5 * i / 9)) for i, h in enumerate([math.radians(-50 + 230 * j / 9) for j in range(10)])]
    W.brochazo(d, mat, pts, ancho, a, b, semilla, normal=(.10, -.25, 1))


def p5(d, t, k):
    """El tajo: anticipa un instante y barre."""
    q = mete(R(.15, .85, k)) * .5 + suave(R(.35, .9, k)) * .5
    F.guerrera(d, {**F.entre(SALTO, CORTE, q), "viento": (-.3 + .8 * q, -1.0, -.1), "fase": F1(t)})
    bicho(d, t, (-.25, 10.6 - 1.2 * k, 3.3), (0, 3, 2.4), 1, 1, 1, 1.5)
    if q > .06:
        arco(d, max(0, q - .75), q)
        W.gotas(d, (1.6 - 3 * q, 6.9, 2.4), (-1, .4, .3), 26, .05 + .1 * q, 6, .7, 5, "pintura", .06)
    return dict(cam=(2.5 - .5 * k, 1.9, .95), mira=(-.1, 6.6, 2.7), lente=17, giro=-14 + 8 * k, sol=(-.4, -.9, .8),
                ef=dict(fondo_barrido=dict(x=.48, y=.5, k=.06 + .18 * q, desde=12), velocidad=dict(x=.48, y=.5, r=.62, k=.7 * q + .1)))


def p6(d, t, k):
    """Cuadros de impacto: silueta, estallido, negativo y blanco."""
    f = round((t - GOLPE) * 24)
    F.guerrera(d, {**CORTE, "viento": (.5, -1, 0), "fase": F1(t)})
    base = dict(cam=(2.0, 3.0, 1.35), mira=(-.1, 5.7, 2.45), lente=24, giro=-6, sol=(-.4, -.9, .8), vacio=True)
    c = dict(x=.46, y=.44)
    e = [dict(c, r=.16, s=1, rayos=30, largo=.8), dict(c, r=.34, s=4, rayos=52, largo=.75), dict(c, r=.34, s=4, rayos=52, largo=.75),
         dict(c, r=.62, s=7, rayos=64, largo=.6, invierte=True), dict(c, r=.62, s=9, rayos=64, largo=.6, invierte=True), dict(c, r=.50, s=11, rayos=70, largo=.9)]
    base["ef"] = dict(choque=e[f]) if f < len(e) else dict(blanco=1.)
    return base


def p7(d, t, k):
    """La serpiente revienta en tinta detrás de ella, que cae mirando a cámara."""
    s = t - PLANOS[6]["t0"]
    q = saca(R(0, .22, s))
    F.guerrera(d, {**F.entre({**CORTE, "raiz": (0, 0, .5)}, CAIDA, q), "rumbo": 180, "viento": (-.2, -.55 * (1 - .4 * k), .45 * (1 - k)), "fase": F1(t) * .7})
    x = .10 + saca(R(0, 1.3, s)) * .62
    for i, (o, n) in enumerate((((.4, 9, 3.4), 130), ((-1.8, 10, 5.6), 80), ((1.8, 11, 6.2), 80))):
        W.gotas(d, o, (0, -.15, .55), n, x, 8.5, .95, 20 + i, tam=.24, caida=3.6)
    corte = [V((-3.2, 6.6, 1.0)), V((-1.5, 6.0, 2.5)), V((.6, 6.2, 3.5)), V((3.4, 7.2, 4.9))]
    W.brochazo(d, "pintura", corte, .50 * (1 - .4 * k), .55 * R(.35, 1.2, s), 1, 6, normal=(0, -1, .1))
    W.mancha(d, "tinta_plana", (.2, 9, 0), 1.2 + 1.7 * saca(R(0, .9, s)), 5)
    r = random.Random(2)
    for i in range(12):
        c, tam = (r.uniform(-2.6, 2.6), r.uniform(1, 7), 0), r.uniform(.08, .32)
        if s > r.uniform(.1, .9):
            W.mancha(d, "tinta_plana", c, tam, i)
    return dict(cam=(-.75, -2.7 - .25 * k, .46), mira=(.10, 2.2, 1.72), lente=23, giro=4 - 3 * k, sol=(-.8, -.45, .85), ef=dict(blanco=max(0, 1 - s * 9), velocidad=dict(x=.52, y=.42, r=.55, k=.7 * R(.45, .1, s))) if s < .45 else {})


def p8(d, t, k):
    """Calma: se incorpora, abre los ojos; caen las últimas gotas."""
    q = suave(R(0, .30, k))
    F.guerrera(d, {**F.entre(CAIDA, CALMA, .55 + .45 * q), "rumbo": 180, "ojos": .05 + .72 * suave(R(.42, .52, k)), "boca": .1 + .38 * suave(R(.55, .7, k)), "viento": (.42, -.22, .05 + .05 * math.sin(t * 3)), "fase": F1(t) * .55})
    r = random.Random(4)
    for i in range(24):
        W.mancha(d, "tinta_plana", (r.uniform(-2.7, 2.7), r.uniform(1.5, 12), 0), r.uniform(.1, .7), i)
    W.gotas(d, (0, 6, 5.5), (0, 0, -1), 34, .1 + k * .35, 6, .9, 31, tam=.09, caida=2)
    petalos(d, t, (0, -.2, 1.5), 22, 2.2, (.9, -.2, -.3))
    return dict(cam=(-.62 + .06 * k, -1.55 + .1 * k, 1.36), mira=(.04, 0, 1.26 + .05 * q), lente=25, giro=2, sol=(-.85, -.75, .8))


# «paso»: cuántos cuadros dura cada dibujo. Pausa = 3 o 4; acción = 2; golpe = 1.
PLANOS = [
    dict(t0=0, t1=1.5, dibuja=p1, paso=lambda t: 3 if t < .75 or t > 1.12 else 2), dict(t0=1.5, t1=2.5, dibuja=p2, paso=3),
    dict(t0=2.5, t1=3.0, dibuja=p3, paso=1), dict(t0=3.0, t1=3.75, dibuja=p4, paso=lambda t: 2 if t < 3.4 else 1),
    dict(t0=3.75, t1=GOLPE, dibuja=p5, paso=1), dict(t0=GOLPE, t1=GOLPE + 8 / 24, dibuja=p6, paso=1),
    dict(t0=GOLPE + 8 / 24, t1=6.25, dibuja=p7, paso=lambda t: 1 if t < 4.85 else (2 if t < 5.4 else 3)), dict(t0=6.25, t1=FIN, dibuja=p8, paso=4)]
