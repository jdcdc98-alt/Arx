"""Muestra de Anime Paint: la guerrera del pincel contra la serpiente de tinta (10,2 s).
Movimiento continuo: cada cuadro es un dibujo nuevo y las poses se enlazan con F.secuencia."""
import math
import random

import figura as F
import mundo as W
from malla import V, mezcla, suave

R = lambda a, b, x: max(0., min(1., (x - a) / (b - a)))
saca = lambda k: 1 - (1 - k) ** 3   # sale rápido y frena
mete = lambda k: k ** 3             # arranca lento y dispara
FIN = 10.2
T1, T2, T3, T4, GOLPE, T6, T7 = 1.8, 3.0, 3.8, 4.9, 5.9, 6.2, 8.0
SOL = (-.8, -.25, .9)
F1 = lambda t: t * 4.6


def mas(p, **c):
    return {**p, **c}


GUARDIA = mas(F.NEUTRA, pelvis=(0, 0, .82), pecho=(.02, .10, 1.13), giro=-32, cadera=-25, cabeza=(28, -4, 5), pieI=(-.30, .36, .08), pieD=(.32, -.44, .08),
              rodI=(-.5, 1, 0), rodD=(.8, .7, 0), pincel=(.16, .16, .90), eje=(.80, -.55, -.10), codI=(-.9, -.2, -.5), codD=(.8, -.9, .1), ceja=.95, boca=.4, ojos=.85)
ESPERA = mas(GUARDIA, pelvis=(0, 0, .92), pecho=(.0, .03, 1.24), giro=-12, cadera=-10, pieI=(-.18, .16, .08), pieD=(.22, -.20, .08), pincel=(.42, .05, .98), eje=(.35, -.40, .80),
             agarre=(.26, 0), toma=(0, 1), manoI=(-.30, .10, .86))
CARGA = mas(GUARDIA, pelvis=(0, -.06, .64), pecho=(.06, .15, .91), giro=-68, cadera=-40, cabeza=(62, 2, 8), pieI=(-.28, .52, .08), pieD=(.36, -.58, .08), pincel=(.30, -.02, .78), eje=(.62, -.80, -.12), ojos=.7)
IMPULSO = mas(CARGA, raiz=(0, .45, .16), pelvis=(0, .08, .98), pecho=(.03, .24, 1.29), giro=-72, pieI=(-.18, .62, .34), pieD=(.22, -.62, .05), pincel=(.28, .02, 1.22), eje=(.58, -.72, .25), boca=.5)
SALTO = mas(CARGA, raiz=(0, 2.6, 1.0), pelvis=(0, 0, .95), pecho=(.02, .10, 1.26), giro=-75, cabeza=(66, -14, 0), pieI=(-.12, .50, .62), pieD=(.16, -.60, .32), rodI=(0, 1, .4), rodD=(.3, .4, -.6),
            pincel=(.26, -.06, 1.42), eje=(.50, -.62, .62), boca=.9, ojos=1.)
CIMA = mas(SALTO, raiz=(0, 3.9, 1.62), giro=-84, pincel=(.24, -.14, 1.52), eje=(.42, -.60, .72), pieI=(-.14, .42, .60), pieD=(.18, -.62, .42))
CORTE = mas(SALTO, raiz=(0, 5.3, 1.45), pecho=(-.05, .16, 1.24), giro=62, cadera=20, cabeza=(-40, -10, -8), pieI=(-.24, .20, .36), pieD=(.20, -.52, .20),
            pincel=(-.10, .40, 1.18), eje=(-.80, .62, -.18), codI=(-1, -.2, .2), codD=(.6, -.6, .8), boca=1.)
CAIDA = mas(F.NEUTRA, pelvis=(0, 0, .56), pecho=(.03, .13, .86), giro=14, cadera=20, cabeza=(-12, -2, 0), pieI=(-.22, .44, .08), pieD=(.26, -.44, .08), rodI=(-.4, 1, .2), rodD=(.6, .5, -.3),
            pincel=(.40, -.02, .74), eje=(.72, -.62, -.28), agarre=(.26, -.10), toma=(0, 1), manoI=(-.24, .50, .50), codI=(-.9, 0, .3), codD=(.8, -.7, .2), ojos=.06, boca=.1, ceja=.4)
SUBE = mas(CAIDA, pelvis=(0, 0, .78), pecho=(.02, .06, 1.10), giro=0, cabeza=(-18, -6, 0), pieI=(-.17, .26, .08), pieD=(.20, -.24, .08), pincel=(.42, .06, .92), eje=(.85, -.10, .40), manoI=(-.30, .20, .72))
CALMA = mas(CAIDA, pelvis=(0, 0, .95), pecho=(.0, .01, 1.28), giro=6, cadera=10, cabeza=(-24, -3, 3), pieI=(-.13, .10, .08), pieD=(.15, -.08, .08), manoI=(-.27, .02, .82), codI=(-.7, -1, 0),
            pincel=(.30, .05, 1.06), eje=(.22, -.42, .88), agarre=(.26, -.18), codD=(.7, -1, -.2), ojos=.75, boca=.42)


def respira(p, t, k=1.):
    """Vida en las pausas: el pecho sube y baja, el peso cambia de pierna."""
    a, b = math.sin(t * 3.1) * .012 * k, math.sin(t * 1.7 + 1) * .014 * k
    x, y, z = p["pecho"]
    q, w, e = p["pelvis"]
    return {**p, "pecho": (x + b * 1.4, y + a * .5, z + a), "pelvis": (q + b, w, e + a * .35)}


def mano_viva(t, k=1.):
    """Pulso de cámara al hombro."""
    return V((math.sin(t * 2.3) * .7 + math.sin(t * 5.1 + 1) * .3, math.sin(t * 1.9 + 2) * .5, math.sin(t * 2.9 + 4) * .6 + math.sin(t * 6.3) * .25)) * (.022 * k)


def petalos(d, t, c, n=34, ab=3.2, v=(1.6, -.5, -.35)):
    """Papelitos que lleva el viento."""
    r = random.Random(9)
    for i in range(n):
        o = V([r.uniform(-1, 1) for _ in range(3)])
        q = V([((o[k] + v[k] * t * .35 + 1) % 2) - 1 for k in range(3)]) * ab + V(c)
        a = r.uniform(0, 6) + t * r.uniform(2, 5)
        u, w = V((math.cos(a), math.sin(a), .5)), V((-math.sin(a) * .5, .3, math.cos(a)))
        s = r.uniform(.018, .045)
        d.lamina("pintura" if i % 3 else "ojo", [[q + u * (s * x) + w * (s * y * (1 - abs(x) * .6)) + V((0, 0, s * x * x * .5)) for x in (-1, -.5, 0, .5, 1)] for y in (-.6, .6)])


def bicho(d, t, cabeza, mira, abre, sube=1., onda=1., grosor=1.5):
    """La serpiente sale del charco del fondo, hace una S y termina en la cabeza."""
    c = V(cabeza)
    s = lambda k: math.sin(t * 3.0 - k * 1.1) * .75 * onda
    cam = [V((.6, 17, -2.5)), V((2.2 + s(0), 17.5, 1.5 * sube)), V((3.0 + s(1), 16, (4.6 + s(2) * .5) * sube)), V((-.6 + s(2), 15.6, (7.6 + s(3) * .5) * sube)),
           V((-2.8 + s(3), 14.2, (6.6 + s(4) * .4) * sube)), mezcla(V((-1.4 + s(4) * .5, 13, 6 * sube)), c, .66) + V((0, .4, .9)), c]
    return W.serpiente(d, cam, abre, grosor, t * 5, 1, mira)


def p1(d, t, k):
    """Hace girar el pincel y se pone en guardia mientras la serpiente se levanta."""
    g = F.secuencia([(0, ESPERA), (.95, mas(ESPERA, pelvis=(0, 0, .88), pincel=(.40, .14, 1.02))), (1.5, GUARDIA)], t)
    v = suave(R(.05, 1.12, t))
    a = math.tau * 1.0 * v  # vuelta completa del pincel en la mano derecha
    if t < 1.15:
        e0 = V((.35, -.40, .80)).normalized()
        u = V((0, .894, .447))
        e = e0 * math.cos(a) + u * math.sin(a)
        g["eje"] = tuple(mezcla(e, V(g["eje"]), suave(R(.8, 1.15, t))))
    F.guerrera(d, {**respira(g, t), "viento": (.95, -.35 + .08 * math.sin(t * 2.2), .10 + .10 * math.sin(t * 3.4)), "fase": F1(t)})
    s = suave(R(-.6, 1.5, t))
    bicho(d, t, (1.5 + math.sin(t * 2.4) * .35, 11.4 - s * 1.3, 1.0 + 7.0 * s), (0, 0, 1.6), .12 + .88 * suave(R(1.0, 1.5, t)), .25 + .75 * s)
    W.mancha(d, "tinta_plana", (.6, 16.5, 0), 2.4 + s * .7, 3)
    W.gotas(d, (.6, 16, .3), (0, -.2, 1), 46, .10 + t * .5, 9, .5, 4, tam=.17)
    petalos(d, t, (0, 1.5, 2.2), 70, 3.6)
    return dict(cam=V((1.60 - .50 * suave(k), -3.4 + .75 * suave(k), .40 - .08 * k)) + mano_viva(t), mira=V((.65, 6, 3.35 + .35 * suave(k))), lente=24 + 2.5 * k, giro=-4 - 4 * k, sol=SOL,
                ef=dict(velocidad=dict(x=.55, y=.32, r=.62, k=.6 * math.sin(math.pi * R(1.25, 1.75, t)))))


def p2(d, t, k):
    """Primer plano: parpadea, gira la cara, entrecierra los ojos y sonríe."""
    s = t - T1
    q = suave(R(.42, .80, s))
    parp = 1 - math.sin(math.pi * R(.20, .36, s))
    H = F.guerrera(d, {**respira(GUARDIA, t), "cabeza": (22 + 9 * suave(k), -2 - 6 * suave(k), 3 + 3 * k), "pincel": (.16, .16, .62), "ojos": max(.04, (.90 - .28 * q) * parp), "ceja": .50 + .5 * q, "boca": .04 + .44 * suave(R(.5, .95, s)),
                       "viento": (.80 + .12 * math.sin(t * 2.8), -.25, .10 + .06 * math.sin(t * 3.7)), "fase": F1(t)})
    v = H.to_3x3()
    petalos(d, t, H.translation + v @ V((0, -1.1, 0)), 12, .8)  # por detrás: nunca tapan la cara
    c = H.translation
    return dict(cam=c + v @ (V((-.20 + .07 * suave(k), .74 - .16 * suave(k), -.05)) + mano_viva(t, .15)), mira=c + v @ V((.002, 0, .0)), lente=52, giro=6 - 4 * k, sol=v @ V((-.75, .62, .95)))


def p3(d, t, k):
    """La serpiente toma aire hacia atrás y se lanza contra la cámara."""
    a = math.sin(math.pi * R(0, .38, k)) * .9
    q = R(.22, 1, k) ** 2.0
    c = V((-.9 + 1.0 * q + math.sin(t * 6) * .12, 10.2 + a - 9.0 * q, 5.6 + a * .5 - 3.4 * q))
    bicho(d, t, c, (0, -3, 1.0), .20 + .80 * suave(R(.15, .75, k)), 1)
    if q > .02:
        W.gotas(d, c + V((0, 1, 0)), (0, -.6, .3), 40, .08 + q * .30, 9, .9, 8, tam=.10)
    return dict(cam=V((.15, -2.4 - .5 * q, .85)) + mano_viva(t, 1 + 3 * q), mira=(0, 4.5, 3.3 - 1.0 * q), lente=19 - 3 * q, giro=8 - 14 * suave(k), sol=(-.8, -.7, .7),
                ef=dict(fondo_barrido=dict(x=.5, y=.42, k=.02 + .24 * q), velocidad=dict(x=.5, y=.42, r=.62 - .16 * q, k=.85 * R(.15, .5, k))))


def p4(d, t, k):
    """Se agacha, carga y sale disparada, todo en un solo movimiento."""
    s = t - T3
    g = F.secuencia([(0, GUARDIA), (.42, CARGA), (.60, mas(CARGA, pelvis=(0, -.09, .60), giro=-74)), (.74, IMPULSO), (1.10, SALTO)], s)
    b = R(.62, 1.10, s)
    F.guerrera(d, {**g, "viento": (.25 - .15 * b, -.55 - .65 * b, .12 - .50 * suave(b)), "fase": F1(t)})
    if b > 0:
        W.gotas(d, (0, -.3, .05), (0, -.7, .6), 34, .03 + b * .30, 5, .7, 12, "abrigo", .06)
    x, y, z = g["raiz"]
    return dict(cam=V((-2.05 - .40 * suave(b), y * .88 + 1.75, .42 + .30 * suave(b))) + mano_viva(t, 1 + 2 * b), mira=(.05, y * .97 + .05, .86 + z * .80), lente=33 - 3 * b, giro=-9 + 17 * suave(b), sol=(-.9, .35, .8),
                ef=dict(fondo_barrido=dict(x=.5, y=.45, k=.22 * suave(b), desde=5), velocidad=dict(x=.5, y=.45, r=.50, k=.85 * suave(R(0, .4, b)))) if b > 0 else {})


def arco(d, a, b, mat="pintura", ancho=.42, semilla=4):
    """La pincelada: rodea a la guerrera y abre a la serpiente."""
    c = V((-.25, 5.9, 2.45))
    pts = [c + V((math.cos(h) * 1.25, math.sin(h) * 1.7, .60 - 1.5 * i / 9)) for i, h in enumerate([math.radians(-50 + 230 * j / 9) for j in range(10)])]
    W.brochazo(d, mat, pts, ancho, a, b, semilla, normal=(.10, -.25, 1))


def p5(d, t, k):
    """En el aire: llega a lo alto, se suspende un instante y descarga el tajo."""
    s = t - T4
    g = F.secuencia([(0, SALTO), (.45, CIMA), (.62, mas(CIMA, raiz=(0, 4.25, 1.66), giro=-88)), (.92, CORTE), (1.0, mas(CORTE, raiz=(0, 5.45, 1.38), giro=68))], s)
    q = suave(R(.64, .94, s))
    F.guerrera(d, {**g, "viento": (.05 - .3 * math.sin(math.pi * q), -.85 - .3 * q, -.10 - .15 * k), "fase": F1(t)})
    bicho(d, t, (-1.9 + math.sin(t * 4) * .15, 13.0 - 1.7 * suave(k), 4.0 - .4 * k), (-1.0, 3.5, 2.4), .75 + .25 * suave(k), 1)
    if q > .04:
        arco(d, max(0, q - .8), q)
        W.gotas(d, (1.6 - 3 * q, 7.0, 2.6), (-1, .4, .3), 26, .04 + .14 * q, 6, .7, 5, "pintura", .06)
    y = g["raiz"][1]
    return dict(cam=V((2.35, 1.35 + (y - 2.6) * .80, 1.05 + .25 * k)) + mano_viva(t, 1 + 3 * q), mira=(-.25, y + 1.45, 2.30), lente=17.5, giro=-12 + 10 * suave(k), sol=(-.4, -.9, .8),
                ef=dict(fondo_barrido=dict(x=.48, y=.5, k=.04 + .20 * q, desde=13), velocidad=dict(x=.48, y=.5, r=.60, k=.25 + .6 * q)))


def p6(d, t, k):
    """Cuadros de impacto: silueta, estallido, negativo y blanco."""
    f = int((t - GOLPE) * 24 + 1e-4)
    F.guerrera(d, {**CORTE, "viento": (.5, -1, 0), "fase": F1(t)})
    c = dict(x=.50, y=.46)
    e = [dict(c, r=.18, s=1, rayos=30, largo=.8), dict(c, r=.36, s=4, rayos=52, largo=.75), dict(c, r=.40, s=4, rayos=52, largo=.75), dict(c, r=.62, s=7, rayos=64, largo=.6, invierte=True), dict(c, r=.56, s=9, rayos=64, largo=.6, invierte=True)]
    return dict(cam=(-1.5, 8.0, 1.5), mira=(-.05, 5.5, 2.45), lente=25, giro=9, sol=(-.4, .9, .8), vacio=True, ef=dict(choque=e[f]) if f < len(e) else dict(blanco=1.))


def p7(d, t, k):
    """La serpiente revienta en tinta detrás de ella, que aterriza mirando a cámara."""
    s = t - T6
    g = F.secuencia([(0, mas(CAIDA, raiz=(0, 0, .62), pecho=(.03, .16, .98), pelvis=(0, 0, .72), giro=26, eje=(.62, -.66, .30), manoI=(-.42, .30, .95))), (.20, mas(CAIDA, pelvis=(0, 0, .50), pecho=(.03, .17, .78), cabeza=(-12, -12, 0))), (.55, CAIDA), (1.8, mas(CAIDA, pelvis=(0, 0, .60), pecho=(.02, .11, .91)))], s)
    w = saca(R(0, 1.0, s))
    F.guerrera(d, {**respira(g, t, w), "rumbo": 180, "viento": (.95 - .25 * w, -.75 + .40 * w, .02 + .08 * math.sin(t * 3)), "fase": F1(t)})
    x = .08 + saca(R(0, 1.7, s)) * .60 + s * .05
    for i, (o, n) in enumerate((((.4, 9, 3.4), 130), ((-1.8, 10, 5.6), 80), ((1.8, 11, 6.2), 80))):
        W.gotas(d, o, (0, -.15, .55), n, x, 8.5, .95, 20 + i, tam=.24, caida=3.6)
    corte = [V((-3.2, 6.6, 1.6)), V((-1.5, 6.0, 3.1)), V((.6, 6.2, 4.1)), V((3.4, 7.2, 5.5))]
    if s < 1.3:
        W.brochazo(d, "pintura", corte, .50 * (1 - .4 * k), suave(R(.30, 1.35, s)), 1, 6, normal=(0, -1, .1))
    W.mancha(d, "tinta_plana", (.2, 9, 0), 1.2 + 1.7 * saca(R(0, .9, s)), 5)
    r = random.Random(2)
    for i in range(14):
        c, tam, cuando = (r.uniform(-2.6, 2.6), r.uniform(1, 7), 0), r.uniform(.08, .34), r.uniform(.15, 1.3)
        if s > cuando:
            W.mancha(d, "tinta_plana", c, tam * saca(R(0, .16, s - cuando)), i)
    sac = max(0, 1 - s * 2.6)
    return dict(cam=V((-.75 + .25 * suave(k), -2.45 - .20 * suave(k), .46 + .12 * k)) + mano_viva(t, 1 + 6 * sac) + V((0, 0, math.sin(s * 60) * .035 * sac)), mira=(.08, 2.2, 1.50 - .10 * k), lente=25 + 2 * k, giro=4 - 4 * suave(k), sol=(-.8, -.65, .8),
                ef=dict(blanco=max(0, 1 - s * 8), velocidad=dict(x=.52, y=.45, r=.55, k=.8 * R(.6, .1, s))))


def p8(d, t, k):
    """Calma: se incorpora girando el pincel, abre los ojos y sonríe."""
    s = t - T7
    g = F.secuencia([(-.25, mas(CAIDA, pelvis=(0, 0, .60))), (.35, SUBE), (.95, CALMA), (2.2, mas(CALMA, cabeza=(-20, -5, 5), giro=9))], s)
    parp = 1 - math.sin(math.pi * R(1.62, 1.80, s))
    F.guerrera(d, {**respira(g, t, 1.3), "rumbo": 180, "ojos": max(.05, .06 + .72 * suave(R(.75, 1.05, s)) * parp), "boca": .1 + .38 * suave(R(1.1, 1.5, s)), "viento": (.44 + .08 * math.sin(t * 2.1), -.22, .05 + .07 * math.sin(t * 2.7)), "fase": F1(t) * .9})
    r = random.Random(4)
    for i in range(24):
        W.mancha(d, "tinta_plana", (r.uniform(-2.7, 2.7), r.uniform(1.5, 12), 0), r.uniform(.1, .7), i)
    W.gotas(d, (0, 7, 4.5), (0, 0, -1), 34, .05 + s * .22, 6, 1.2, 31, tam=.07, caida=2)
    petalos(d, t, (0, -.2, 1.5), 22, 2.2, (.9, -.2, -.3))
    z = g["pelvis"][2]
    return dict(cam=V((-.66 + .16 * suave(k), -1.75 + .35 * suave(k), z + .34)) + mano_viva(t), mira=(.04, 0, z + .36), lente=26 + 3 * suave(k), giro=2, sol=(-.85, -.75, .8))


# «paso»: cuántos cuadros dura cada dibujo. 1 = fluido; 2 o 3 dan el aspecto entrecortado clásico.
PLANOS = [dict(t0=a, t1=b, dibuja=f, paso=1) for a, b, f in ((0, T1, p1), (T1, T2, p2), (T2, T3, p3), (T3, T4, p4), (T4, GOLPE, p5), (GOLPE, T6, p6), (T6, T7, p7), (T7, FIN, p8))]
