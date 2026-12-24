"""Lo que comparten los scripts: rutas, motor Anime Paint y manifiesto."""
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
MOTOR = RAIZ.parent / "anime_paint"
sys.path[:0] = [str(MOTOR), str(MOTOR / "escenas")]


def manifiesto(ruta):
    return json.loads(Path(ruta).read_text(encoding="utf-8"))


def cuadros(m, shot):
    return max(1, round(shot["duration"] * m["fps"]))
