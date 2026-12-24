import {bundle} from '@remotion/bundler';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const empaquetar = () => bundle({entryPoint: path.join(RAIZ, 'src/index.ts'), publicDir: path.join(RAIZ, 'public')});

// En Windows usa la tarjeta de video; en servidores sin tarjeta, dibuja con el procesador.
export const opcionesNavegador = {
  chromiumOptions: {gl: process.env.ARX_GL || (process.platform === 'win32' || process.platform === 'darwin' ? 'angle' : 'swangle')},
  // Vacío: Remotion descarga su propio navegador la primera vez.
  browserExecutable: process.env.ARX_NAVEGADOR || null,
};
