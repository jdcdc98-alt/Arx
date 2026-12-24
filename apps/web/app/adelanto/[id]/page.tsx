import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {buscarHistoria} from '@arx/personaje';
import {adelantoPropio} from '@/lib/servidor';
import {Espera} from './Espera';

export const metadata: Metadata = {title: 'Tu adelanto'};

export default async function PaginaAdelanto({params}: {params: Promise<{id: string}>}) {
  const r = await adelantoPropio((await params).id);
  const historia = r && buscarHistoria(r.historia);
  if (!r || !historia) notFound();
  const {nombre} = (r.datos as {protagonista: {nombre: string}}).protagonista;
  return <Espera id={r.id} nombre={nombre} historia={historia} inicial={{estado: r.estado, progreso: r.progreso}} />;
}
