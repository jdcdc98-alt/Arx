"""Ficha del personaje: cuerpo entero, espalda y cara, para revisar el diseño."""
import figura as F

GUARDIA = dict(pelvis=(0, 0, .84), pecho=(.02, .10, 1.15), giro=-32, cadera=-25, cabeza=(28, -4, 5), pieI=(-.30, .34, .08), pieD=(.30, -.42, .08),
               rodI=(-.5, 1, 0), rodD=(.8, .7, 0), pincel=(.16, .16, .92), eje=(-.62, .35, -.42), agarre=(.28, -.24), codI=(-.9, -.2, -.5), codD=(.8, -.9, .1),
               viento=(.75, -.35, .05), ceja=.9, boca=.35, ojos=.9)


def cuerpo(d, t, k):
    F.guerrera(d, GUARDIA)
    return dict(cam=(-1.0, 2.6, .55), mira=(.0, 0, .92), lente=42, sol=(-.9, .5, .9))


def espalda(d, t, k):
    F.guerrera(d, GUARDIA)
    return dict(cam=(1.2, -2.6, .9), mira=(.1, 0, 1.0), lente=40, sol=(-.6, -.6, .9))


def cara(d, t, k):
    H = F.guerrera(d, GUARDIA)
    c = H.translation
    v = H.to_3x3()
    return dict(cam=c + v @ F.V((-.22, .95, -.02)), mira=c + v @ F.V((0, 0, -.02)), lente=62, sol=v @ F.V((-.8, .7, .75)))


FIN = 3
PLANOS = [dict(t0=i, t1=i + 1, paso=999, dibuja=f) for i, f in enumerate((cuerpo, espalda, cara))]
