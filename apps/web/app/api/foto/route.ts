import {FotoNoValida} from '@arx/servicios';
import {lectorDeFoto} from '@/lib/servidor';

const MAXIMO = 12 * 1024 * 1024;
const error = (mensaje: string, status: number) => Response.json({mensaje}, {status});

export async function POST(req: Request) {
  if (Number(req.headers.get('content-length')) > MAXIMO + 10_000) return error('La foto pesa más de 12 MB. Prueba con una más ligera.', 413);
  const foto = (await req.formData().catch(() => null))?.get('foto');
  if (!(foto instanceof File) || foto.size === 0) return error('No llegó ninguna foto.', 400);
  if (foto.size > MAXIMO) return error('La foto pesa más de 12 MB. Prueba con una más ligera.', 413);
  try {
    // La foto solo vive en memoria durante esta petición.
    return Response.json(await lectorDeFoto.leer(Buffer.from(await foto.arrayBuffer())));
  } catch (e) {
    if (e instanceof FotoNoValida) return error(e.message, 422);
    throw e;
  }
}
