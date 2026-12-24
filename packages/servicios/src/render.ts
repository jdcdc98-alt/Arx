import {spawn} from 'node:child_process';
import {mkdir, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';

export type PedidoRender = {
  id: string;
  composicion: string;
  inputProps: Record<string, unknown>;
  salida: string; // ruta del MP4
  escala: number;
};

// Hoy genera el video en esta computadora. Remotion Lambda será otra clase con este mismo método.
export interface Renderizador {
  renderizar(pedido: PedidoRender, alAvanzar: (progreso: number) => void): Promise<void>;
}

export class RenderLocal implements Renderizador {
  constructor(private raiz: string) {}

  async renderizar({id, ...pedido}: PedidoRender, alAvanzar: (progreso: number) => void) {
    await mkdir(path.dirname(pedido.salida), {recursive: true});
    const archivo = path.join(path.dirname(pedido.salida), `${id}.pedido.json`);
    await writeFile(archivo, JSON.stringify(pedido));
    try {
      await new Promise<void>((resolver, rechazar) => {
        const dir = path.join(this.raiz, 'packages', 'historias');
        const hijo = spawn(process.execPath, [path.join(dir, 'scripts', 'render.mjs'), archivo], {cwd: dir, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true});
        let resto = '';
        let errores = '';
        let fallo: string | undefined;
        let listo = false;
        hijo.stdout.setEncoding('utf8').on('data', (t: string) => {
          const lineas = (resto + t).split('\n');
          resto = lineas.pop() ?? '';
          for (const l of lineas) {
            if (!l.startsWith('{')) continue;
            try {
              const m = JSON.parse(l) as {progreso?: number; error?: string; listo?: boolean};
              if (m.progreso !== undefined) alAvanzar(m.progreso);
              if (m.error) fallo = m.error;
              if (m.listo) listo = true;
            } catch {
              // No era un aviso nuestro.
            }
          }
        });
        hijo.stderr.setEncoding('utf8').on('data', (t: string) => (errores = (errores + t).slice(-2000)));
        const apagar = () => hijo.kill();
        process.once('exit', apagar);
        hijo.on('error', rechazar);
        hijo.on('close', (codigo) => {
          process.off('exit', apagar);
          if (codigo === 0 && listo) resolver();
          else rechazar(new Error(fallo ?? (errores || `El render terminó con código ${codigo}`)));
        });
      });
    } finally {
      await rm(archivo, {force: true});
    }
  }
}
