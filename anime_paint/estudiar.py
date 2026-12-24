"""Estudia un vídeo de referencia cuadro a cuadro: duración de cada dibujo, cortes, impactos, movimiento y paleta.
  python anime_paint/estudiar.py referencia.mp4 CARPETA      Necesita numpy y ffmpeg.
Deja estilo.json (motor.py lo usa con --ritmo), estilo.md y una lámina por plano (plano_NN.jpg) con sus dibujos.
Mide técnica: los personajes, diseños y escenas de la referencia no se copian."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

A, H = 90, 160


def leer(v):
    q = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", str(v)], capture_output=True, text=True, check=True).stdout
    a, b = q.strip().strip(",").split("/")
    d = subprocess.run(["ffmpeg", "-v", "error", "-i", str(v), "-map", "0:v:0", "-vf", f"scale={A}:{H}:flags=area,format=rgb24", "-fps_mode", "passthrough", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return int(a) / int(b), np.frombuffer(d, "u1").reshape(-1, H, A, 3)


def histo(c):
    q = (c.reshape(-1, 3) >> 5).astype(int)
    return np.bincount(q[:, 0] * 64 + q[:, 1] * 8 + q[:, 2], minlength=512) / len(q)


def paleta(px, n=6):
    """k-medias con semillas repartidas; devuelve [(color, porcentaje)]."""
    px = px.reshape(-1, 3).astype("f4")
    px = px[np.random.default_rng(1).permutation(len(px))[:6000]]
    c = px[np.argsort(px.sum(1))[np.linspace(0, len(px) - 1, n).astype(int)]]
    for _ in range(14):
        k = ((px[:, None] - c) ** 2).sum(-1).argmin(1)
        c = np.array([px[k == i].mean(0) if (k == i).any() else c[i] for i in range(n)])
    w = np.bincount(k, minlength=n) / len(k)
    return [("#%02x%02x%02x" % tuple(int(x) for x in c[i]), round(float(w[i]) * 100)) for i in np.argsort(-w)]


def estudiar(video, C):
    C.mkdir(parents=True, exist_ok=True)
    fps, F = leer(video)
    n = len(F)
    f = F.astype("f4")
    dif = np.r_[99., np.array([np.abs(f[i] - f[i - 1]).mean() for i in range(1, n)])]
    gris, sat = f.mean(-1), f.max(-1) - f.min(-1)
    # impacto: casi sin color y repartido entre negro y blanco puros
    extremos = ((gris < 14) | (gris > 238)).mean((1, 2))
    golpe = (extremos > .78) & (np.percentile(sat, 98, (1, 2)) < 34)
    # dibujo nuevo: el cambio supera el ruido de compresión de ese vídeo
    umbral = min(1.2, max(.5, float(np.percentile(dif[1:], 12)) * 2.5))
    nuevo = dif > umbral
    hs = np.array([histo(c) for c in F])
    lejos = lambda a, b: .5 * np.abs(hs[a] - hs[b]).sum()
    cortes = [0]
    for i in range(1, n):
        if golpe[i]:
            continue
        if golpe[i - 1]:  # tras un impacto: ¿vuelve al mismo sitio o a otro plano?
            a = i - 1
            while a > 0 and golpe[a]:
                a -= 1
            if lejos(max(0, a - 1), min(n - 1, i + 1)) > .45 and i - cortes[-1] >= 4:
                cortes.append(i)
            continue
        p = max(cortes[-1], i - 3)
        if lejos(i - 1, i) > .42 and lejos(p, min(n - 1, i + 2)) > .36 and i - cortes[-1] >= 4:
            cortes.append(i)
    nuevo[cortes] = True
    dib = np.flatnonzero(nuevo)
    dura = np.diff(np.r_[dib, n])
    planos = []
    for j, a in enumerate(cortes):
        b = cortes[j + 1] if j + 1 < len(cortes) else n
        m = (dib >= a) & (dib < b)
        d = dura[m]
        g = np.flatnonzero(golpe[a:b]) + a
        limpio = F[a:b][~golpe[a:b]]
        planos.append(dict(t0=round(a / fps, 3), t1=round(b / fps, 3), dibujos=int(m.sum()), duraciones=[int(x) for x in d], movimiento=round(float(dif[a + 1:b].mean()) if b - a > 1 else 0, 1),
                           impacto=[int(x) for x in g], paleta=paleta(limpio[::max(1, len(limpio) // 12)]) if len(limpio) else []))
        el = dib[m]
        el = el[np.linspace(0, len(el) - 1, min(16, len(el))).astype(int)]
        exp = "+".join(f"eq(n\\,{x})" for x in sorted(set(el.tolist())))
        k = len(set(el.tolist()))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vf", f"select='{exp}',scale=240:-2,tile={min(8, k)}x{(k + 7) // 8}", "-fps_mode", "passthrough", "-frames:v", "1", "-q:v", "4", str(C / f"plano_{j + 1:02d}.jpg")], check=True)
    r = dict(fuente=Path(video).name, fps=fps, cuadros=n, segundos=round(n / fps, 2), dibujos=[int(x) for x in dib], planos=planos)
    (C / "estilo.json").write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding="utf-8")
    por = {k: int((dura[dura <= 3] == k).sum() if k < 4 else (dura >= 4).sum()) for k in (1, 2, 3, 4)}
    L = [f"# Estudio de {r['fuente']}", "", f"{r['segundos']} s · {fps:g} cuadros/s · {len(dib)} dibujos · {len(planos)} planos · {int(golpe.sum())} cuadros de impacto", "",
         f"Dibujos que duran 1 cuadro: {por[1]} · 2: {por[2]} · 3: {por[3]} · 4 o más: {por[4]}", "", "| Plano | Segundos | Dibujos | Duración típica | Movimiento | Impacto | Paleta |", "|---|---|---|---|---|---|---|"]
    for j, p in enumerate(planos):
        L.append(f"| {j + 1} | {p['t0']:.2f}–{p['t1']:.2f} | {p['dibujos']} | {int(np.median(p['duraciones']))} | {p['movimiento']} | {len(p['impacto']) or '–'} | {' '.join(c for c, _ in p['paleta'][:5])} |")
    (C / "estilo.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print("\n".join(L[2:5]))
    return r


if __name__ == "__main__":
    estudiar(Path(sys.argv[1]), Path(sys.argv[2]))
