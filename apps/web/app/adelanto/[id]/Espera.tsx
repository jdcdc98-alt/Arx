'use client';

import Link from 'next/link';
import {useEffect, useState} from 'react';
import type {Historia} from '@arx/personaje';

type Estado = {estado: 'en_cola' | 'procesando' | 'listo' | 'fallido'; progreso: number};

export function Espera({id, nombre, historia, inicial}: {id: string; nombre: string; historia: Historia; inicial: Estado}) {
  const [{estado, progreso}, setEstado] = useState(inicial);
  const [sinConexion, setSinConexion] = useState(false);
  const esperando = estado === 'en_cola' || estado === 'procesando';

  useEffect(() => {
    if (!esperando) return;
    const reloj = setInterval(async () => {
      try {
        const r = await fetch(`/api/adelantos/${id}`);
        if (!r.ok) throw new Error();
        setEstado(await r.json());
        setSinConexion(false);
      } catch {
        setSinConexion(true);
      }
    }, 1500);
    return () => clearInterval(reloj);
  }, [id, esperando]);

  const pct = Math.round(progreso * 100);
  const titulo = {en_cola: `${nombre} espera su turno`, procesando: `${nombre} va camino a la casa`, listo: `${nombre} aceptó el reto`, fallido: 'El adelanto no salió'}[estado];

  return (
    <main className="mx-auto grid max-w-5xl items-center gap-10 px-5 pb-20 pt-6 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-16 lg:px-10">
      <div className="relative mx-auto aspect-[9/16] w-full max-w-[min(22rem,44dvh)] overflow-hidden rounded border border-nervio bg-cripta md:max-w-none">
        {estado === 'listo' ? (
          <video src={`/api/adelantos/${id}/video`} controls autoPlay loop muted playsInline className="size-full" aria-label={`Adelanto de ${historia.titulo} con ${nombre}`} />
        ) : (
          <>
            {/* Se enciende desde el suelo conforme avanza el video */}
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-neon/45 to-neon/5 transition-[height] duration-1000" style={{height: `${esperando ? pct : 0}%`}} />
            <p className="absolute inset-0 grid place-items-center font-gotica text-6xl tabular-nums">{esperando ? `${pct}%` : ''}</p>
          </>
        )}
      </div>
      <div>
        <h1 className="text-5xl sm:text-6xl" aria-live="polite">{titulo}</h1>
        {esperando ? (
          <>
            <progress className="sr-only" max={100} value={pct} aria-label="Avance del adelanto" />
            <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-ceniza">
              Estamos dibujando {historia.segundosAdelanto} segundos en 3D con tu personaje. Tarda unos minutos; puedes salir y volver a este mismo enlace.
            </p>
            {sinConexion ? <p role="alert" className="mt-4 text-alerta">Perdimos la conexión. Seguimos intentando.</p> : null}
          </>
        ) : null}
        {estado === 'listo' ? (
          <>
            <p className="mt-5 max-w-[42ch] text-lg leading-relaxed">
              Así empieza {historia.titulo}. La historia completa dura {historia.duracion}, en 1080x1920 y sin marca de agua.
            </p>
            <p className="mt-3 max-w-[42ch] text-ceniza">Todavía no está a la venta: las compras llegan en la siguiente etapa.</p>
          </>
        ) : null}
        {estado === 'fallido' ? <p className="mt-5 max-w-[42ch] text-lg leading-relaxed">Algo falló al dibujar el video. Tu personaje sigue guardado: vuelve a la historia y pídelo otra vez.</p> : null}
        <div className="mt-8 flex flex-wrap gap-3">
          {estado === 'fallido' ? <Link href="/historias" className="boton">Intentar otra vez</Link> : null}
          {!esperando ? <Link href="/crear" className="boton-suave">Cambiar personaje</Link> : null}
        </div>
      </div>
    </main>
  );
}
