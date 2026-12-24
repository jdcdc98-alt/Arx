# Reglas del proyecto: estilo tinta / sumi-e (Blender 5.3.1 + AMD W5500)

Los dibujos los hace el motor `../anime_paint/`; aquí viven el manifiesto, el archivo maestro y los scripts por plano.

## 1. Equipo y motor
- GPU: AMD Radeon Pro W5500 (8 GB, RDNA 1).
- Solo EEVEE (`BLENDER_EEVEE_NEXT`, o `BLENDER_EEVEE`, que es como se llama en 5.3). Nunca Cycles salvo orden explícita.
- Sin volumétricos reales, Subsurface pesado ni ray tracing innecesario. Texturas de fondo máximo 2K; 4K solo en primeros planos o sprites de tinta. Subdivision Surface máximo nivel 2 en render.
- HIP desactivado en las preferencias si solo se usa EEVEE.

## 2. Estética (referencia: 57805.mp4)
- Vertical 1080x1920 a 30 fps (24 si el plano lo pide). Cada cuadro es un dibujo nuevo: movimiento fluido.
- Cel-shaded / tinta de alto contraste. `Shader to RGB -> ColorRamp` en modo Constant.
- Contornos negros marcados. **Adaptación:** los traza `anime_paint/acabado.py` (grosor de pincel) en vez de Grease Pencil o Line Art, porque la geometría se rehace en cada cuadro.
- Paleta (`tinta` en `anime_paint/mundos.py`): negro profundo, blanco/nieve, acentos cian y rojo (puente, energía, personajes).
- Prohibido: sombras de aerógrafo o degradados blandos en personajes; bloom que ensucie los trazos.
- Personajes propios: de la referencia se toma la técnica, no los diseños ni la historia.

## 3. Estructura
    scene_manifest.json      planos, duración, cámara, colecciones ocultas
    master_style.blend       materiales, luz, cámara y colecciones
    scripts/crear_maestro.py rehace el maestro (guarda copia antes)
    scripts/render_shot.py   PNG por plano, reanudable
    scripts/assemble.py      MP4 con sonido y hojas de contactos
    out/shots/shot_01/       frame_####.png

## 4. Colecciones de master_style.blend
`BG_Bridge` (puente, montañas) · `Char_A` (guerrera) · `Char_B` (serpiente) · `Ink_FX` (salpicaduras, pinceladas, papeles). No renombrar.
El cielo y las líneas de velocidad se pintan en el acabado, no están en el .blend. Lo que se mueve se rehace en cada cuadro: en el .blend solo sirve de muestra. Sí se respetan los cambios a mano en materiales, luz y `BG_Bridge`.

## 5. Flujo obligatorio
1. Nunca renderizar directo a MP4: siempre PNG RGBA en `out/shots/<shot_id>/`, sin sobrescribir, para poder reanudar.
2. Antes de un plano completo, `--preview` (cuadro del 50 %, 16 samples) y mirar encuadre, luz y contraste.
3. Nunca sobrescribir `master_style.blend` sin copia (`master_style_bak.blend`).
4. Duraciones, cámaras (`mueve`, `zoom`, `giro`) y colecciones visibles (`hide`) se cambian en `scene_manifest.json`, no en los scripts. Si cambias un plano, borra o mueve antes sus PNG viejos.

## 6. Comandos (PowerShell, dentro de proyecto_tinta)
    blender --background master_style.blend --python scripts/render_shot.py -- --manifest scene_manifest.json --shot shot_01 --preview
    blender --background master_style.blend --python scripts/render_shot.py -- --manifest scene_manifest.json --shot shot_01
    blender --background master_style.blend --python scripts/render_shot.py -- --shot all
    python scripts/assemble.py

## 7. Si Blender se cierra solo
Vuelve a lanzar el mismo comando: sigue donde se quedó. En servidores Linux sin tarjeta gráfica ocurre a los ~98 cuadros por proceso (límite `vm.max_map_count`); ahí, reparte con `--part 0/4`, `1/4`... o relanza.
Con 16 GB de memoria, máximo 2 Blender a la vez y en tandas (por ejemplo `--part 0/14`, `1/14`...): cada proceso va ocupando más memoria con los cuadros.
