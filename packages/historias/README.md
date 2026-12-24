# Plantilla de historia: "El reto de medianoche"

Video vertical (1080 x 1920, 46 segundos) hecho con Remotion.
Dos personajes de bloques (propios, sin nada de Roblox) y un gatito.
Todo lo que el cliente cambia (nombres, colores, imágenes, título y diálogos) está en `src/esquema.ts`.

Hay dos versiones con los mismos datos y el mismo guion:

- **HistoriaReto**: versión 2D, dibujada plana (rápida de renderizar).
- **HistoriaReto3D**: versión 3D con Three.js, personajes de bloques redondeados, luces, sombras y cámara que se mueve.
  La imagen del cliente se pega en la cara del personaje 3D (modo `cara`) o queda como un cartel de pie (modo `completo`).
- **HistoriaCompleta3D**: la versión 3D mejorada, con la parte 1 y la parte 2 juntas (1 min 45 s).
  Varias tomas por escena, ropa con textura de tela y mezclilla, piel suave, personajes que respiran, voltean y caminan con peso,
  una toma aérea de la casa cortada (ático, habitación, sala y sótano) con el monstruo detrás,
  y el monstruo estilo anime (negro, detalles rojos, aura morada).
  En la parte 2 el protagonista encuentra un cristal en el sótano que le da un poder especial.
  El poder solo se usa en el final especial, y ese final solo sale si `poder.desbloqueado` es `true`.
  Sus datos están en `src/tresd2/esquemaCompleto.ts` (los mismos de la parte 1, más `parte2`, `poder` y `monstruo`).

## Probarlo en tu PC (Windows)

Necesitas Node.js (ya lo tienes). Abre PowerShell en la carpeta del proyecto:

```powershell
cd "$HOME\Documents\plantilla-historia"
npm install
npx remotion studio
```

Se abre el navegador con el editor. Elige **HistoriaReto** a la izquierda.
A la derecha verás los campos para cambiar nombres, colores, textos e imágenes, y el video se actualiza al momento.

Si PowerShell dice que "la ejecución de scripts está deshabilitada", escribe `npx.cmd` en lugar de `npx` y `npm.cmd` en lugar de `npm`.

## Sacar el video

```powershell
npx remotion render HistoriaReto out/historia.mp4
npx remotion render HistoriaReto3D out/historia-3d.mp4 --gl=angle
```

La versión 3D usa la tarjeta de video. En Windows usa `--gl=angle`; en la nube (Lambda) se usa `--gl=swangle`.

La primera vez descarga un navegador interno (una sola vez). El video queda en la carpeta `out`.

Otros comandos útiles:

```powershell
npm run render:ejemplo   # el mismo video con los datos de props-ejemplo.json
npm run miniatura        # imagen de portada en out/miniatura.png
npm run render:3d        # la versión 3D
npm run miniatura:3d     # portada 3D en out/miniatura-3d.png
npm run render:completa  # parte 1 + parte 2 en 3D mejorado (tarda bastante más)
npm run miniatura:completa
```

## Cambiar personajes con imágenes

Cada personaje tiene un campo `imagen`:

- Vacío: se dibuja la cara de bloques.
- Un archivo: ponlo dentro de la carpeta `public` y escribe su nombre, por ejemplo `mi-cara.png`.
- Una dirección de internet: `https://...` (así lo hará la página web).

Y un campo `modoImagen`:

- `cara`: la imagen va en la cabeza (mejor una imagen cuadrada).
- `completo`: la imagen reemplaza al personaje entero (mejor un PNG con fondo transparente, más alto que ancho).

En los diálogos puedes escribir `{protagonista}` o `{amigo}` y se cambia por el nombre.

`props-ejemplo.json` muestra los dos modos con imágenes de ejemplo de `public/ejemplos`.

## Dónde está cada cosa

- `src/esquema.ts`: los datos que se pueden cambiar y sus valores por defecto.
- `src/utilidades.ts`: cuánto dura cada escena.
- `src/escenas/`: las 6 partes de la historia (intro, calle, puerta, a oscuras, sorpresa, final).
- `src/componentes/`: el personaje de bloques, el gato, los fondos y los subtítulos.
- `src/tresd/`: todo lo de la versión 3D (personaje y gato redondeados, escenarios, cámara y luces).
- `src/tresd2/`: la versión mejorada: texturas hechas con código, personaje con más movimiento, escenarios (sala, ático, sótano, patio),
  monstruo, casa cortada, efectos del poder (barras, rayo y dragón de circuitos) y las tomas de cada escena (`Parte1.tsx`, `Parte2.tsx`).
- `public/fuentes/`: las letras (Bungee y Nunito, licencia libre OFL), incluidas para que se vean igual en todas partes.

## Personaje editable

`protagonista` y `amigo` aceptan un campo opcional `aspecto` (estilo, pelo, ojos, ropa y accesorios). Lo usa la versión 3D completa; sin él, el personaje se ve como siempre.
`AdelantoReto` es el adelanto de la página: título y calle, con marca de agua.

## Para la página (más adelante)

La página solo tiene que mandar un objeto con la misma forma que `props-ejemplo.json`
a Remotion Lambda (`renderMediaOnLambda`) con la composición `HistoriaReto`.
Las imágenes deben ser direcciones `https://` que la nube pueda abrir.
