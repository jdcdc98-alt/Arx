'use client';

import {useEffect, useRef, useState} from 'react';

const ANCHA = '(min-width: 1024px)';

// Escena en movimiento de la portada. El cartel sale de inmediato; el video entra después y solo en la versión que toca.
export function VideoPortada() {
  const video = useRef<HTMLVideoElement>(null);
  const [archivo, setArchivo] = useState<'ancha' | 'alta' | null>(null);
  const [pausado, setPausado] = useState(false);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const m = matchMedia(ANCHA);
    const elegir = () => setArchivo(m.matches ? 'ancha' : 'alta');
    elegir();
    m.addEventListener('change', elegir);
    return () => m.removeEventListener('change', elegir);
  }, []);
  return (
    <>
      <div className="absolute inset-x-0 top-0 h-[66svh] overflow-hidden lg:h-full" aria-hidden>
        <picture>
          <source media={ANCHA} srcSet="/videos/ancha.webp" />
          <img src="/videos/alta.webp" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover object-[50%_60%] lg:object-[70%_50%]" />
        </picture>
        {archivo ? (
          <video key={archivo} ref={video} src={`/videos/${archivo}.mp4`} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover object-[50%_60%] lg:object-[70%_50%]" />
        ) : null}
        <div className="velo-portada absolute inset-0" />
      </div>
      {archivo ? (
        <button
          type="button"
          className="absolute right-4 top-20 z-10 grid size-11 place-items-center rounded-full bg-noche/60 text-ceniza hover:text-hueso lg:bottom-6 lg:right-10 lg:top-auto"
          aria-label={pausado ? 'Reanudar la escena' : 'Pausar la escena'}
          onClick={() => {
            if (pausado) void video.current?.play();
            else video.current?.pause();
            setPausado(!pausado);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-current">
            <path d={pausado ? 'M8 5v14l11-7z' : 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'} />
          </svg>
        </button>
      ) : null}
    </>
  );
}
