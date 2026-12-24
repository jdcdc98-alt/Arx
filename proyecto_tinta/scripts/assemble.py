"""Une los planos en un MP4 con sonido y saca una hoja de contactos por plano. Necesita numpy y ffmpeg.
  python scripts/assemble.py [--manifest scene_manifest.json] [--out out/duelo.mp4] [--shots out/shots]"""
import argparse
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import MOTOR, RAIZ, cuadros, manifiesto
import json
import montar

q = argparse.ArgumentParser()
q.add_argument("--manifest", default=str(RAIZ / "scene_manifest.json")), q.add_argument("--out", type=Path), q.add_argument("--shots", type=Path, default=RAIZ / "out" / "shots")
o = q.parse_args()
m = manifiesto(o.manifest)
S = o.shots.resolve()
S.parent.mkdir(parents=True, exist_ok=True)
imagenes = [S / s["id"] / f"frame_{f + 1:04d}.png" for s in m["shots"] for f in range(cuadros(m, s))]
faltan = [f"{p.parent.name}/{p.name}" for p in imagenes if not p.exists()]
if faltan:
    raise SystemExit(f"Faltan {len(faltan)} cuadros: {faltan[:8]}")
for s in m["shots"]:
    n = cuadros(m, s)
    salto = max(1, -(-n // 9))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-start_number", "1", "-i", str(S / s["id"] / "frame_%04d.png"), "-vf", f"select='not(mod(n,{salto}))',scale=270:480,tile=3x3", "-frames:v", "1",
                    "-update", "1", str(S / s["id"] / "contact_sheet.png")], check=True)
g = json.loads((MOTOR / "escenas" / f"{m['scene']}.json").read_text(encoding="utf-8"))
# los sonidos siguen a su plano aunque se cambie la duración en el manifiesto
nuevo, t = [], 0
for a, b, s in zip(g["planos"], g["planos"][1:] + [1e9], m["shots"]):
    fin = b if b < 1e9 else g["fin"]
    d = cuadros(m, s) / m["fps"]
    nuevo += [[x[0], t + (x[1] - a) * d / (fin - a), *x[2:]] for x in g["sonido"] if a <= x[1] < b]
    t += d
nuevo = [[*x[:2], t, *x[3:]] if x[0] == "viento" else x for x in nuevo]
montar.unir(imagenes, m["fps"], nuevo, o.out or RAIZ / "out" / f"{m['scene']}.mp4", S.parent)
