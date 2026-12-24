import type {Metadata} from 'next';
import {DISENO_INICIAL, ESTILOS} from '@arx/personaje';
import {personajeGuardado} from '@/lib/servidor';
import {Creador} from './Creador';

export const metadata: Metadata = {title: 'Crea tu personaje'};

export default async function PaginaCrear({searchParams}: {searchParams: Promise<{estilo?: string}>}) {
  const pedido = (await searchParams).estilo;
  const estilo = ESTILOS.find((e) => e.id === pedido)?.id;
  const inicial = (await personajeGuardado()) ?? DISENO_INICIAL;
  return <Creador inicial={estilo ? {...inicial, estilo} : inicial} />;
}
