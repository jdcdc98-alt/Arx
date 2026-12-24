"""Une los dibujos en un vídeo y le pone sonido creado aquí mismo (sin archivos de terceros).
  python anime_paint/montar.py CARPETA salida.mp4 [--escena duelo]     Necesita numpy y ffmpeg."""
import argparse
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
azar = np.random.default_rng(5)


def filtro(x, bajo, alto):
    """Deja pasar solo entre dos frecuencias."""
    X, f = np.fft.rfft(x), np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (bajo / np.maximum(f, 1)) ** 4) / (1 + (f / alto) ** 4), len(x))


def ruido(d, bajo, alto):
    x = filtro(azar.standard_normal(int(d * SR)), bajo, alto)
    return x / np.abs(x).max()


def env(d, sube, cae):
    t = np.arange(int(d * SR)) / SR
    return np.minimum(1, t / sube) * np.exp(-np.maximum(0, t - sube) / cae)


def tono(d, f0, f1, cae):
    t = np.arange(int(d * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t / cae)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def soplo(d, bajo, alto, pico=.6):
    t = np.arange(int(d * SR)) / SR / d
    return ruido(d, bajo, alto) * np.where(t < pico, (t / pico) ** 2.5, ((1 - t) / (1 - pico)) ** 1.5)


SONIDOS = {
    "viento": lambda d: ruido(d, 180, 900) * (.55 + .45 * np.sin(np.arange(int(d * SR)) / SR * 1.9)) * .10,
    "tambor": lambda d: (tono(1.1, 120, 48, .06) * env(1.1, .003, .28) + ruido(1.1, 200, 1800) * env(1.1, .001, .025) * .4) * .55,
    "rugido": lambda d: np.tanh((filtro(np.sign(tono(d, 95, 58, .5)) * (1 + .7 * ruido(d, 8, 40)), 40, 700) + ruido(d, 90, 1400) * .7) * 2.2) * env(d, .10, d * .5) * .42,
    "soplo": lambda d: soplo(d, 500, 5200) * .5,
    "tela": lambda d: ruido(d, 900, 6500) * env(d, .02, d * .25) * .22,
    "filo": lambda d: sum(np.sin(2 * np.pi * f * np.arange(int(d * SR)) / SR) for f in (1870, 2790, 4230)) * env(d, .002, d * .22) * .07 + soplo(d, 1500, 9000, .15) * .4,
    "golpe": lambda d: np.tanh((tono(d, 150, 34, .09) * env(d, .001, .55) * 1.6 + ruido(d, 60, 5000) * env(d, .001, .11)) * 1.8) * .85,
    "tinta": lambda d: filtro(ruido(d, 250, 3800) * env(d, .01, d * .33) * (.5 + .5 * np.repeat(azar.random(int(d * SR) // 700 + 1), 700)[:int(d * SR)]), 150, 4000) * .75,
    "gota": lambda d: tono(.12, 500, 1500, .035) * env(.12, .002, .03) * .15,
    "cuerda": lambda d: sum(np.sin(2 * np.pi * 146.8 * n * np.arange(int(d * SR)) / SR) * np.exp(-np.arange(int(d * SR)) / SR * (1.1 + n * .7)) / n for n in range(1, 9)) * .20,
}


def mezclar(marcas, fin):
    m = np.zeros((int((fin + .1) * SR), 2))
    for nombre, t, d, vol, lado in marcas:
        x, i = SONIDOS[nombre](d) * vol, int(t * SR)
        x = x[:len(m) - i]
        m[i:i + len(x), 0] += x * (1 - max(0, lado) * .7)
        m[i:i + len(x), 1] += x * (1 + min(0, lado) * .7)
    eco = np.zeros_like(m)  # sala abierta: unos cuantos rebotes
    for r, g in ((.047, .20), (.083, .15), (.131, .11), (.197, .08), (.283, .05)):
        n = int(r * SR)
        eco[n:] += m[:-n, ::-1] * g
    m = np.tanh((m + eco) * 1.1)
    m[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR))[:, None]
    return m


def sonoridad(ruta):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(ruta), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1])


def unir(imagenes, fps, marcas, salida, tmp):
    """Vídeo H.264 de 1080 de ancho con el sonido a -14 LUFS."""
    fin = len(imagenes) / fps
    wav, lista = Path(tmp) / "sonido.wav", Path(tmp) / "lista.txt"
    m = mezclar(marcas, fin)
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes((np.clip(m, -1, 1) * 32000).astype("<i2").tobytes())
    ajuste = -14 - sonoridad(wav)
    lista.write_text("".join(f"file '{Path(p).resolve().as_posix()}'\nduration {1 / fps:.6f}\n" for p in imagenes), encoding="utf-8")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-r", str(fps), "-f", "concat", "-safe", "0", "-i", str(lista), "-i", str(wav), "-vf", f"fps={fps},scale=1080:-2:flags=lanczos",
                    "-af", f"volume={ajuste:.2f}dB,alimiter=limit=0.84:level=false", "-frames:v", str(len(imagenes)), "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(salida)], check=True)
    print(salida, f"{fin:.2f} s", f"{sonoridad(salida)} LUFS")


def principal():
    q = argparse.ArgumentParser()
    q.add_argument("carpeta", type=Path), q.add_argument("salida", type=Path), q.add_argument("--escena", default="duelo")
    o = q.parse_args()
    C = o.carpeta.resolve()
    datos = json.loads((C / "dibujos.json").read_text())
    faltan = [b for _, b in datos["lista"] if not (C / f"d{b:04d}.png").exists()]
    if faltan:
        raise SystemExit(f"Faltan dibujos: {sorted(set(faltan))[:10]}")
    guion = json.loads((Path(__file__).parent / "escenas" / f"{o.escena}.json").read_text(encoding="utf-8"))
    unir([C / f"d{b:04d}.png" for _, b in datos["lista"]], datos["fps"], guion["sonido"], o.salida, C)


if __name__ == "__main__":
    principal()
