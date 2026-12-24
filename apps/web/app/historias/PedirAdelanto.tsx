'use client';

import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useState} from 'react';

export function PedirAdelanto({historia, nombre}: {historia: string; nombre: string}) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<{mensaje: string; id?: string} | null>(null);

  const pedir = async () => {
    setEnviando(true);
    setError(null);
    try {
      const r = await fetch('/api/adelantos', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({historia})});
      const e = await r.json();
      if (r.ok) return router.push(`/adelanto/${e.id}`);
      setError(e);
    } catch {
      setError({mensaje: 'No pudimos pedir el adelanto. Revisa tu conexión e inténtalo otra vez.'});
    }
    setEnviando(false);
  };

  return (
    <div className="mt-7">
      <div className="flex flex-wrap gap-3">
        <button type="button" className="boton" disabled={enviando} onClick={pedir}>
          {enviando ? 'Preparando…' : `Ver adelanto con ${nombre}`}
        </button>
        <Link href="/crear" className="boton-suave">Editar personaje</Link>
      </div>
      {error ? (
        <p role="alert" className="mt-4 max-w-[46ch] text-alerta">
          {error.mensaje} {error.id ? <Link className="underline" href={`/adelanto/${error.id}`}>Ver el que está en camino</Link> : null}
        </p>
      ) : null}
    </div>
  );
}
