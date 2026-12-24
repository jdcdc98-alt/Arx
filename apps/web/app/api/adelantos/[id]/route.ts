import {adelantoPropio} from '@/lib/servidor';

export async function GET(_: Request, {params}: {params: Promise<{id: string}>}) {
  const r = await adelantoPropio((await params).id);
  if (!r) return Response.json({mensaje: 'No encontramos ese adelanto.'}, {status: 404});
  return Response.json({estado: r.estado, progreso: r.progreso}, {headers: {'cache-control': 'no-store'}});
}
