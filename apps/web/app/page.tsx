import Image from 'next/image';
import Link from 'next/link';
import {ESTILOS, HISTORIAS} from '@arx/personaje';
import {Arco} from '@/componentes/Arco';

export default function Portada() {
  const [historia] = HISTORIAS;
  return (
    <main className="mx-auto max-w-7xl px-5 pb-20 lg:px-10">
      <section className="grid items-center gap-10 pt-6 lg:min-h-[calc(100dvh-7rem)] lg:grid-cols-[5fr_7fr] lg:gap-14 lg:pt-0">
        <div>
          <h1 className="text-[clamp(3.2rem,7.2vw,6.2rem)]">Protagoniza tu propia historia de terror</h1>
          <p className="mt-6 max-w-[38ch] text-lg leading-relaxed text-ceniza">
            Arma tu personaje, elige una historia y mira gratis cómo empieza. En video vertical, listo para TikTok.
          </p>
          <Link href="/crear" className="boton mt-8">
            Crear mi personaje
          </Link>
        </div>
        {/* Tríptico: el mismo ángel en los tres estilos */}
        <ul className="grid grid-cols-3 items-end gap-3 sm:gap-6">
          {ESTILOS.map(({id, nombre}, i) => (
            <li key={id}>
              <Link href={`/crear?estilo=${id}`} className="group block" aria-label={`Crear un personaje en estilo ${nombre}`}>
                <Arco encendido={i === 1} className={i === 1 ? 'aspect-[1/2.15]' : 'aspect-[1/1.85]'}>
                  <Image
                    src={`/portada/${id}.webp`}
                    alt={`Ángel caído en estilo ${nombre}`}
                    fill
                    priority
                    sizes="(min-width: 1024px) 18vw, 32vw"
                    className="origin-[50%_82%] scale-[1.62] object-contain object-bottom"
                  />
                </Arco>
                <span className="mt-3 block text-center font-gotica text-2xl text-ceniza group-hover:text-hueso sm:text-3xl">{nombre}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20 grid gap-8 border-t border-nervio pt-10 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <h2 className="text-5xl">{historia.titulo}</h2>
        <div>
          <p className="max-w-[52ch] text-lg leading-relaxed">{historia.resumen}</p>
          <p className="mt-3 max-w-[52ch] leading-relaxed text-ceniza">
            Tu personaje sale en todas las escenas. El adelanto gratis dura {historia.segundosAdelanto} segundos y lleva marca de agua; la historia completa dura {historia.duracion}.
          </p>
        </div>
      </section>
    </main>
  );
}
