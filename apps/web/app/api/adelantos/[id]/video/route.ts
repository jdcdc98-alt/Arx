import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {adelantoPropio, rutaVideo} from '@/lib/servidor';

// Los teléfonos piden el video por partes (Range); sin eso, Safari no lo reproduce.
export async function GET(req: Request, {params}: {params: Promise<{id: string}>}) {
  const r = await adelantoPropio((await params).id);
  const archivo = r?.estado === 'listo' ? rutaVideo(r.id) : null;
  const size = archivo ? (await stat(archivo).catch(() => null))?.size : undefined;
  if (!archivo || !size) return new Response(null, {status: 404});

  const comunes = {'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=3600'};
  const enviar = (start: number, end: number) => Readable.toWeb(createReadStream(archivo, {start, end})) as ReadableStream;
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '');
  if (!m || (!m[1] && !m[2])) return new Response(enviar(0, size - 1), {headers: {...comunes, 'content-length': String(size)}});

  const desde = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const hasta = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (desde > hasta) return new Response(null, {status: 416, headers: {'content-range': `bytes */${size}`}});
  return new Response(enviar(desde, hasta), {
    status: 206,
    headers: {...comunes, 'content-length': String(hasta - desde + 1), 'content-range': `bytes ${desde}-${hasta}/${size}`},
  });
}
