import type {Metadata} from 'next';
import {buscarMuestra, DISENO_INICIAL, ESTILOS} from '@arx/personaje';
import {personajeGuardado} from '@/lib/servidor';
import {Creador} from './Creador';

export const metadata: Metadata = {title: 'Crea tu personaje'};

export default async function PaginaCrear({searchParams}: {searchParams: Promise<{estilo?: string; base?: string}>}) {
  const {estilo: pedido, base} = await searchParams;
  const estilo = ESTILOS.find((e) => e.id === pedido)?.id;
  const inicial = (await personajeGuardado()) ?? DISENO_INICIAL;
  // Partir de un personaje de muestra no guarda nada hasta que se pulsa "Elegir historia".
  const muestra = buscarMuestra(base);
  return <Creador inicial={{...inicial, ...(muestra ? {...muestra.diseno, nombre: inicial.nombre} : {}), ...(estilo ? {estilo} : {})}} />;
}
