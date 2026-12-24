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
    s, cam, sol = preparar(o.ancho, round(o.ancho * 16 / 9), o.muestras)
    M, paleta = materiales(o.mundo), MUNDOS[o.mundo]
    fijo, vivo = (bpy.data.collections.new(n) for n in ("fijo", "vivo"))
    s.collection.children.link(fijo), s.collection.children.link(vivo)
    d = Dibujo()
    escenario.montanas(d), escenario.pasarela(d)
    d.poner(fijo, M, liso=False)
    for ob in fijo.objects:
        ob.visible_shadow = "roca" not in ob.name  # lejos de todo: solo gastaría tiempo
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
        for ob in list(vivo.objects):
            m = ob.data
            bpy.data.objects.remove(ob), bpy.data.meshes.remove(m)
        d = Dibujo(f)
        r = p["dibuja"](d, t, (t - p["t0"]) / (p["t1"] - p["t0"]))  # -> dict(cam, mira, lente, giro, sol, ef, vacio)
        d.poner(vivo, M)
        fijo.hide_render = bool(r.get("vacio"))
        ojo, mira = Vector(r["cam"]), Vector(r["mira"])
        R = (mira - ojo).to_track_quat("-Z", "Y").to_matrix() @ Matrix.Rotation(math.radians(r.get("giro", 0)), 3, "Z")
        cam.matrix_world = Matrix.Translation(ojo) @ R.to_4x4()
        cam.data.sensor_fit, cam.data.sensor_width, cam.data.lens = "HORIZONTAL", 36, r.get("lente", 28) * 1.55  # el cuadro es vertical
        cam.data.clip_start, cam.data.clip_end = .03, 600
        sol.matrix_world = Vector(r.get("sol", (-.55, -.5, .9))).to_track_quat("Z", "Y").to_matrix().to_4x4()
        exr = C / f"_{os.getpid()}.exr"
        s.render.filepath = str(exr)
        bpy.ops.render.render(write_still=True)
        acabado.pintar(exr, png, paleta, (tuple(ojo), [list(x) for x in R], 18 / cam.data.lens), r.get("ef", {}), f)
        exr.unlink()
        print(f"DIBUJO {f} {time.time() - t0:.1f}s", flush=True)
    print("LISTO", flush=True)


if __name__ == "__main__":
    principal()
