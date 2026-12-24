import {buscarHistoria} from '@arx/personaje';
import {avisoDeNombre, pedirAdelanto, personajeGuardado} from '@/lib/servidor';

export async function POST(req: Request) {
  const cuerpo = (await req.json().catch(() => null)) as {historia?: unknown} | null;
  const historia = buscarHistoria(String(cuerpo?.historia));
  if (!historia) return Response.json({mensaje: 'Esa historia no existe.'}, {status: 404});
  const diseno = await personajeGuardado();
  if (!diseno) return Response.json({mensaje: 'Primero crea tu personaje.'}, {status: 409});
  // Se revisa otra vez justo antes del render: es la barrera que cuenta.
  const aviso = avisoDeNombre(diseno.nombre);
  if (aviso) return Response.json({mensaje: aviso}, {status: 422});
  const {id, ocupado} = await pedirAdelanto(historia, diseno);
  if (ocupado) return Response.json({id, mensaje: 'Ya estamos haciendo otro adelanto tuyo. Espera a que termine para pedir uno nuevo.'}, {status: 409});
  return Response.json({id}, {status: 201});
}
