import {esquemaDiseno} from '@arx/personaje';
import {avisoDeNombre, guardarPersonaje} from '@/lib/servidor';

export async function PUT(req: Request) {
  const leido = esquemaDiseno.safeParse(await req.json().catch(() => null));
  if (!leido.success) {
    const p = leido.error.issues[0];
    return Response.json({campo: p.path[0] ?? null, mensaje: p.path[0] === 'nombre' ? p.message : 'Hay algo en tu personaje que no reconocemos. Recarga la página.'}, {status: 422});
  }
  const aviso = avisoDeNombre(leido.data.nombre);
  if (aviso) return Response.json({campo: 'nombre', mensaje: aviso}, {status: 422});
  await guardarPersonaje(leido.data);
  return Response.json({ok: true});
}
