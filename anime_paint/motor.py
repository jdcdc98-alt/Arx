"""Anime Paint: dibuja una escena.
  blender -b --factory-startup -P anime_paint/motor.py -- duelo SALIDA [--mundo dia] [--ancho 720] [--t 0.5,2.1] [--parte 0/3]
Con --t saca imágenes sueltas; sin él, la película. Los dibujos ya hechos no se repiten.
  --fps 30: cuadros por segundo (todos distintos si la escena usa paso 1)."""
import argparse
import importlib
import json
import math
import os
import sys
import time
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path[:0] = [str(AQUI), str(AQUI / "escenas")]
import bpy
from mathutils import Matrix, Vector

import acabado
import mundo as escenario
from malla import Dibujo
from mundos import MUNDOS, materiales
from pintura import preparar

FPS = 30  # se cambia con --fps


def dibujos(E, ritmo=None):
    """Lista de (cuadro, cuadro que se dibuja): cada plano decide cuántos cuadros dura cada dibujo.
    ritmo: estilo.json de estudiar.py; entonces los dibujos cambian en los mismos cuadros que en la referencia."""
    marca = {round(x * FPS / ritmo["fps"]) for x in ritmo["dibujos"]} if ritmo else None
    sal, ult = [], None
    for f in range(round(E.FIN * FPS)):
        t = f / FPS
        p = next(p for p in E.PLANOS if t < p["t1"] - 1e-6)
        ini = round(p["t0"] * FPS)
        ps = p["paso"](t) if callable(p["paso"]) else p["paso"]
        if ult is None or ult[1] is not p or f == ini or (f in marca if marca and f < max(marca) else f - ult[0] >= ps):
            ult = (f, p)
        sal.append((f, ult[0]))
    return sal


COLECCIONES = "BG_Bridge", "Char_A", "Char_B", "Ink_FX"


def montar_escena(mundo, ancho, muestras):
    """Escena limpia: cámara, sol, materiales, colecciones y el puente ya puesto."""
    s, _, _ = preparar(ancho, round(ancho * 16 / 9), muestras)
    M = materiales(mundo)
    for n in COLECCIONES:
        s.collection.children.link(bpy.data.collections.new(n))
    d = Dibujo()
    escenario.montanas(d), escenario.pasarela(d)
    d.poner(bpy.data.collections, M, liso=False)
    for ob in bpy.data.collections["BG_Bridge"].objects:
        ob.visible_shadow = "roca" not in ob.name  # lejos de todo: solo gastaría tiempo


def colocar(p, t, k, semilla, oculta=(), camara=None):
    """Pone en la escena abierta el dibujo del plano p. camara: ajustes dict(mueve, zoom, giro). Devuelve lo que necesita el acabado."""
    s, C, camara = bpy.context.scene, bpy.data.collections, camara or {}
    for n in COLECCIONES[1:]:
        for ob in list(C[n].objects):
            m = ob.data
            bpy.data.objects.remove(ob)
            if m.users == 0:
                bpy.data.meshes.remove(m)
    d = Dibujo(semilla)
    r = p["dibuja"](d, t, k)  # -> dict(cam, mira, lente, giro, sol, ef, vacio)
    d.poner(C, bpy.data.materials)
    for n in COLECCIONES:
        C[n].hide_render = n in oculta or (n == "BG_Bridge" and bool(r.get("vacio")))
    cam, sol = s.camera, bpy.data.objects["sol"]
    ojo, mira = Vector(r["cam"]) + Vector(camara.get("mueve", (0, 0, 0))), Vector(r["mira"])
    R = (mira - ojo).to_track_quat("-Z", "Y").to_matrix() @ Matrix.Rotation(math.radians(r.get("giro", 0) + camara.get("giro", 0)), 3, "Z")
    cam.matrix_world = Matrix.Translation(ojo) @ R.to_4x4()
    cam.data.sensor_fit, cam.data.sensor_width, cam.data.lens = "HORIZONTAL", 36, r.get("lente", 28) * 1.55 * camara.get("zoom", 1)  # el cuadro es vertical
    cam.data.clip_start, cam.data.clip_end = .03, 600
    sol.matrix_world = Vector(r.get("sol", (-.55, -.5, .9))).to_track_quat("Z", "Y").to_matrix().to_4x4()
    return (tuple(ojo), [list(x) for x in R], 18 / cam.data.lens), r.get("ef", {})


def revelar(png, paleta, vista, ef, semilla):
    """Render + entintado -> PNG."""
    exr = png.with_name(f"_{os.getpid()}.exr")
    bpy.context.scene.render.filepath = str(exr)
    bpy.ops.render.render(write_still=True)
    acabado.pintar(exr, png, paleta, vista, ef, semilla)
    exr.unlink()


def principal():
    arg = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    q = argparse.ArgumentParser()
    q.add_argument("escena"), q.add_argument("salida")
    q.add_argument("--mundo", default="dia"), q.add_argument("--ancho", type=int, default=720)
    q.add_argument("--muestras", type=int, default=4), q.add_argument("--t"), q.add_argument("--parte", default="0/1"), q.add_argument("--ritmo"), q.add_argument("--fps", type=int, default=30)
    o = q.parse_args(arg)
    global FPS
    FPS = o.fps
    E = importlib.import_module(o.escena)
    C = Path(o.salida).resolve()
    C.mkdir(parents=True, exist_ok=True)
    montar_escena(o.mundo, o.ancho, o.muestras)
    lista = dibujos(E, json.loads(Path(o.ritmo).read_text(encoding="utf-8")) if o.ritmo else None)
    (C / "dibujos.json").write_text(json.dumps(dict(fps=FPS, lista=lista)))
    unicos = sorted({b for _, b in lista}) if not o.t else [round(float(x) * FPS) for x in o.t.split(",")]
    i, n = map(int, o.parte.split("/"))
    for f in unicos[i::n]:
        png = C / f"d{f:04d}.png"
        if png.exists() and not o.t:
            continue
        t0, t = time.time(), f / FPS
        p = next((p for p in E.PLANOS if t < p["t1"] - 1e-6), E.PLANOS[-1])
        vista, ef = colocar(p, t, (t - p["t0"]) / (p["t1"] - p["t0"]), f)
        revelar(png, MUNDOS[o.mundo], vista, ef, f)
        print(f"DIBUJO {f} {time.time() - t0:.1f}s", flush=True)
    print("LISTO", flush=True)


if __name__ == "__main__":
    principal()
