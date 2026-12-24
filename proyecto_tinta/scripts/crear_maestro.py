"""Crea master_style.blend (materiales, luz, cámara, puente y personajes de muestra). Si ya existe, guarda antes una copia.
  blender --background --factory-startup --python scripts/crear_maestro.py"""
import importlib
import shutil
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import RAIZ, manifiesto
import bpy
import motor

m = manifiesto(RAIZ / "scene_manifest.json")
destino = RAIZ / "master_style.blend"
if destino.exists():
    copia = RAIZ / "master_style_bak.blend"
    if copia.exists():
        copia = RAIZ / f"master_style_bak_{time.strftime('%Y%m%d_%H%M%S')}.blend"
    shutil.copy2(destino, copia)
    print("COPIA", copia.name)
motor.montar_escena(m["world"], m["width"], m["samples"])
for mat in bpy.data.materials:
    mat.use_fake_user = True  # que Blender no borre los que aún no se usan
p = importlib.import_module(m["scene"]).PLANOS[0]
motor.colocar(p, p["t1"] - .1, .95, 0)  # pose de muestra para poder mirar el archivo
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(destino), compress=True)
print("LISTO", destino)
