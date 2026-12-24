import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {HISTORIAS} from '@arx/personaje';
import {Arco} from '@/componentes/Arco';
import {personajeGuardado} from '@/lib/servidor';
import {PedirAdelanto} from './PedirAdelanto';

export const metadata: Metadata = {title: 'Elige una historia'};

export default async function PaginaHistorias() {
  const personaje = await personajeGuardado();
  return (
    <main className="mx-auto max-w-5xl px-5 pb-20 pt-8 lg:px-10">
      <h1 className="text-5xl sm:text-6xl">Elige una historia</h1>
      {HISTORIAS.map((h) => (
        <article key={h.id} className="mt-10 grid items-center gap-8 sm:grid-cols-[minmax(0,17rem)_1fr] sm:gap-12">
          <Arco className="mx-auto aspect-[1/1.6] w-full max-w-60 sm:max-w-none">
            <Image src={`/historias/${h.id}.webp`} alt="" fill priority sizes="17rem" className="object-cover" />
          </Arco>
          <div>
            <h2 className="text-4xl sm:text-5xl">{h.titulo}</h2>
            <p className="mt-4 max-w-[46ch] text-lg leading-relaxed">{h.resumen}</p>
            <p className="mt-3 text-ceniza">
              Dura {h.duracion}. El adelanto gratis, {h.segundosAdelanto} segundos.
            </p>
            {personaje ? (
              <PedirAdelanto historia={h.id} nombre={personaje.nombre} />
            ) : (
              <Link href="/crear" className="boton mt-7">Crear mi personaje</Link>
            )}
          </div>
        </article>
      ))}
    </main>
  );
}
