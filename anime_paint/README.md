# Anime Paint

Motor de animación anime sobre Blender 5.3. No mueve un muñeco articulado: **cada dibujo se construye desde cero** a partir de una pose, se colorea con 2 o 3 tonos y se entinta. Es independiente del motor de bloques.

## Las reglas del estilo
1. **Movimiento fluido.** 30 cuadros por segundo y cada cuadro es un dibujo nuevo (`paso=1`). Las poses se enlazan con `F.secuencia([(segundo, pose), ...])`, nada queda quieto en las pausas (respiración, viento, pulso de cámara) y el contraste lo da la velocidad: suspender, disparar, frenar. `paso=2` o `3` da el aspecto entrecortado clásico, solo si lo piden.
2. **El golpe son 8 cuadros de tinta:** silueta, estallido, negativo y blanco. Luego vuelve el color.
3. **Un mundo = una paleta corta.** `tinta` (la principal: negro, nieve, rojo y cian), `dia`, `neon` y `gris` (en este, solo brilla la pintura).
4. **Contraste de tamaño:** rival enorme, protagonista pequeña, cámara baja e inclinada.
5. **Sombras en bloque** con forma de pliegue; línea gruesa fuera y fina dentro.
6. **Final en calma** después del caos.

## Uso
Windows, película completa con sonido:

    .\anime_paint\dibujar.ps1 duelo -Mundo dia -Ancho 1080

Solo unas imágenes (segundos 1,25 y 4,9):

    blender -b --factory-startup -P anime_paint/motor.py -- duelo salida/prueba --mundo neon --ancho 540 --t 1.25,4.9

Estudiar una referencia cuadro a cuadro (dibujos, cortes, impactos y colores) y usar su ritmo:

    python anime_paint/estudiar.py referencia.mp4 salida/estudio
    blender -b --factory-startup -P anime_paint/motor.py -- duelo salida/otra --ritmo salida/estudio/estilo.json

Si se corta, repite la orden: los dibujos ya hechos se conservan. Si cambias la escena, usa otra carpeta o borra los dibujos viejos. Necesita Blender 5.3, `ffmpeg` y Python con `numpy`.

## Archivos
| Archivo | Qué hace |
|---|---|
| `motor.py` | Monta la escena, decide qué cuadros se dibujan y los renderiza |
| `malla.py` | Tubos, láminas y bolas con los datos que guían pliegues y líneas |
| `pintura.py` | Tonos de corte seco |
| `mundos.py` | Paletas |
| `figura.py` | Guerrera del pincel: poses, cara, pelo, ropa y manos |
| `mundo.py` | Pasarela, montañas, serpiente, gotas, manchas y pinceladas |
| `acabado.py` | Línea de tinta, cielo, niebla, velocidad e impactos |
| `estudiar.py` | Mide una referencia: `estilo.json`, `estilo.md` y una lámina por plano |
| `montar.py` | Sonido sintetizado y vídeo a −14 LUFS |
| `escenas/` | `duelo` (muestra) y `ficha` (revisar el personaje) |

## Crear una escena
Copia `escenas/duelo.py` y su `.json` de sonido. Cada plano es una función `(d, t, k)`: `t` son los segundos de la película y `k` va de 0 a 1 dentro del plano. Pone cosas en `d` y devuelve cámara, sol y efectos. Una pose es un diccionario (`NEUTRA` en `figura.py`), y `entre(a, b, k)` calcula las intermedias.
