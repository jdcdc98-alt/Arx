---
name: anime-paint
description: Crea o cambia animaciones con el motor Anime Paint (anime entintado en Blender, carpeta anime_paint/). Úsala cuando pidan una escena, personaje, mundo o vídeo en este estilo, o retocar el motor.
---
1. Lee `anime_paint/README.md` y, para una escena nueva, `anime_paint/escenas/duelo.py`.
2. Respeta las reglas del estilo del README, sobre todo el movimiento fluido (`paso=1`, 30 cuadros por segundo: quien encargó el motor rechazó la versión entrecortada) y el golpe breve de impacto.
3. Personajes propios siempre; no copies los de otras obras.
4. Si dan un vídeo de referencia, ejecuta `estudiar.py`, lee `estilo.md` y mira las láminas `plano_NN.jpg` antes de escribir la escena. Para ver mejor los planos, usa además `rea-video` si está instalada (abajo). Copia la técnica (ritmo, encuadre, impactos, cantidad de color), no los personajes ni la historia.
5. Revisa antes de renderizar todo: con `--t` saca al menos una imagen por plano a 432 px, en una carpeta nueva, y míralas. Comprueba encuadre (nada de cielo vacío), manos, cara y que el rival se lea.
6. Renderiza en paralelo con `--parte i/n`, monta con `montar.py` y revisa el vídeo cuadro a cuadro en los golpes.
7. Enséñalo antes de publicarlo.

## rea-video (opcional, gratis, Apache 2.0)
Separa planos, transiciones, movimientos de cámara y sonido de una referencia; `estudiar.py` mide lo que ella no da: cuántos cuadros dura cada dibujo.
Instalarla ejecuta código de terceros: pide permiso antes. En un entorno aparte:

    git clone --depth 1 https://github.com/JuneYaooo/rea-video
    python -m venv rv ; rv\Scripts\pip install ./rea-video          (Linux: rv/bin/pip)
    rv\Scripts\rea-video decompose ref.mp4 -o salida/rea --no-vlm --no-ocr --no-stems --lang en

Lee `VIDEO.md`, `video/timeline.md` y `storyboard.jpg`. `--no-vlm` evita subir el vídeo a otro servicio. Sus planes de «remake» apuntan a generadores de vídeo de pago: ignóralos, aquí se dibuja con Blender. Sin revisar las imágenes, su veredicto «IA o 3D» es poco fiable.

Antes del render final haz un borrador barato para juzgar el movimiento: `--ancho 270 --muestras 1 --fps 15`. No uses `--ritmo` si quieren fluidez máxima.

## Proyecto por planos
`proyecto_tinta/` aplica las reglas de quien encargó el motor (paleta `tinta`, manifiesto, archivo maestro, PNG por plano). Lee su `CLAUDE.md` antes de tocar nada ahí. Es la forma preferida de trabajar.
