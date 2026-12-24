"""Dibuja un plano como secuencia PNG (RGBA). Los cuadros ya hechos no se repiten: si se corta, vuelve a lanzarlo.
  blender --background master_style.blend --python scripts/render_shot.py -- --manifest scene_manifest.json --shot shot_01 [--preview]
Extras: --shot all · --part 0/2 (repartir entre dos Blender) · --width 540 --samples 4 (borrador) · --out CARPETA"""
import argparse
import importlib
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import RAIZ, cuadros, manifiesto
import bpy
import motor
from mundos import MUNDOS

q = argparse.ArgumentParser()
q.add_argument("--manifest", default=str(RAIZ / "scene_manifest.json")), q.add_argument("--shot", required=True), q.add_argument("--preview", action="store_true")
q.add_argument("--part", default="0/1"), q.add_argument("--width", type=int), q.add_argument("--samples", type=int), q.add_argument("--out", default=str(RAIZ / "out" / "shots"))
o = q.parse_args(sys.argv[sys.argv.index("--") + 1:])
m = manifiesto(o.manifest)
planos = importlib.import_module(m["scene"]).PLANOS
s = bpy.context.scene
faltan = [c for c in motor.COLECCIONES if c not in bpy.data.collections]
if faltan:
    raise SystemExit(f"Este .blend no es el maestro: faltan las colecciones {faltan}")
try:
    s.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    s.render.engine = "BLENDER_EEVEE"
e = s.eevee
e.use_raytracing = e.use_volumetric_shadows = False
s.render.use_overwrite = False
s.render.resolution_x, s.render.resolution_y = m["width"], m["height"]
if o.width:
    s.render.resolution_x, s.render.resolution_y = o.width, round(o.width * m["height"] / m["width"])
e.taa_render_samples = o.samples or (m["preview_samples"] if o.preview else m["samples"])
if o.shot != "all" and o.shot not in [x["id"] for x in m["shots"]]:
    raise SystemExit(f"No existe {o.shot} en el manifiesto")
tareas, base = [], 0
for i, shot in enumerate(m["shots"]):
    n, C = cuadros(m, shot), Path(o.out).resolve() / shot["id"]
    if o.shot in ("all", shot["id"]):
        C.mkdir(parents=True, exist_ok=True)
        tareas += [(shot, planos[i], n // 2, n, C / "preview.png", base)] if o.preview else [(shot, planos[i], f, n, C / f"frame_{f + 1:04d}.png", base) for f in range(n)]
    base += n
i, n = map(int, o.part.split("/"))
for shot, p, f, total, png, base in tareas[i::n]:
    if png.exists() and not o.preview:
        continue
    t0, k = time.time(), f / total
    vista, ef = motor.colocar(p, p["t0"] + k * (p["t1"] - p["t0"]), k, base + f, shot.get("hide", ()), shot.get("camera"))
    motor.revelar(png, MUNDOS[m["world"]], vista, ef, base + f)
    print(f"CUADRO {shot['id']} {png.name} {time.time() - t0:.1f}s", flush=True)
print("LISTO", flush=True)
