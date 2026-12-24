# Arx

Página para crear historias en video con personajes propios. El cliente arma su personaje, elige una historia y ve un adelanto gratis de 12 segundos con marca de agua.

**Qué hay en esta etapa:** creador de personajes (bloques, anime y robot), lectura de foto simulada, filtro de nombres y adelanto en 3D. Todo corre en tu computadora: no usa cuentas, pagos ni la nube.

## Probarlo (Windows)

Necesitas Node.js 22.18 o más nuevo. En PowerShell, dentro de esta carpeta:

```powershell
npm install
npm run dev
```

Abre http://localhost:3000. El primer adelanto tarda un poco más, porque Remotion descarga su navegador una sola vez. Si PowerShell bloquea los scripts, usa `npm.cmd` en lugar de `npm`.

| Comando | Para qué |
|---|---|
| `npm run studio` | Abrir la plantilla en el editor de Remotion |
| `npm run fichas` | Rehacer las miniaturas del creador (`npm run fichas -- anime` hace un solo estilo) |
| `npm run videos` | Rehacer los videos de la página de inicio (`npm run videos -- ejemplo` hace uno solo). Tarda unos minutos |
| `npm test` | Pruebas del filtro, de la foto y de los personajes de muestra |
| `npm run test:flujo` | Prueba completa en el navegador, con un render de verdad (antes: `npx playwright install chromium`) |
| `npm run revisar` | Revisar tipos |
| `npm run db:generar` | Crear la migración después de cambiar las tablas |

La base de datos y los videos se guardan en `.datos/`. Para empezar de cero, cierra la página y borra esa carpeta.

## Carpetas

- `apps/web`: páginas y API (Next.js). `lib/servidor.ts` decide qué piezas se usan.
- `packages/historias`: la plantilla de Remotion. El personaje está en `src/personaje` (`Anime.tsx` y `Robot.tsx` tienen el cuerpo de esos estilos; `caraDibujada.ts`, sus caras) y `src/tresd2/PersonajePro.tsx`. La escena de la página de inicio está en `src/Portada.tsx`.
- `packages/personaje`: esquema zod, catálogo de prendas, personajes de muestra y lista de historias.
- `packages/servicios`: filtro, lectura de foto y render, cada uno por separado.
- `packages/db`: tablas y migraciones (Postgres dentro del proyecto, con PGlite).

## Cambios comunes

- **Agregar una prenda:** súmala en `packages/personaje/src/catalogo.ts`, dibújala en `packages/historias/src/personaje` y corre `npm run fichas`. Las piezas de `piezas.tsx` ya saben verse en los tres estilos; los peinados y ojos de anime, y los ojos de robot, se dibujan aparte.
- **Cambiar los personajes de muestra:** están en `packages/personaje/src/muestras.ts`. Después corre `npm run fichas -- portada`.
- **Cambiar los precios de la página:** están al inicio de `apps/web/app/page.tsx`. Solo se muestran; no cobran.
- **Bloquear un nombre:** agrégalo en `packages/servicios/src/filtro.ts`.
- **Poner la IA de la foto:** crea otra clase con la interfaz `LectorDeFoto` y cámbiala en `lib/servidor.ts`.
- **Pasar a Remotion Lambda:** crea otra clase con la interfaz `Renderizador` y cámbiala en `lib/servidor.ts`.
- **Cambiar la escena del adelanto:** está en `packages/historias/src/Adelanto.tsx`. Si cambias la escena o el aspecto de los personajes, sube `VERSION_ADELANTO` en `lib/servidor.ts` para no reutilizar videos viejos.

## Variables opcionales

- `ARX_DATOS`: otra carpeta para la base y los videos.
- `ARX_NAVEGADOR`: ruta de un Chrome ya instalado para el render.
- `ARX_GL`: `angle` (tarjeta de video) o `swangle` (procesador). Se elige sola según el sistema.
- `ARX_CONCURRENCIA`: cuántos cuadros se dibujan a la vez.
