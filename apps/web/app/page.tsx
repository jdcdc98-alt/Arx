import Image from 'next/image';
import Link from 'next/link';
import {ESTILOS, HISTORIAS, MUESTRAS} from '@arx/personaje';
import {Arco} from '@/componentes/Arco';
import {VideoPortada} from '@/componentes/VideoPortada';

const [historia] = HISTORIAS;

const PASOS = [
  {titulo: 'Arma tu personaje', texto: 'Elige estilo, pelo, ojos, ropa y accesorios. También puedes partir de una foto y corregir lo que haga falta.'},
  {titulo: 'Elige una historia', texto: 'Tu personaje toma el papel principal: sale en las escenas y su nombre aparece en los diálogos.'},
  {titulo: 'Mira el adelanto gratis', texto: `Los primeros ${historia.segundosAdelanto} segundos con tu personaje, con marca de agua.`},
  {titulo: 'Descarga la historia completa', texto: 'Video vertical de 1080 × 1920, sin marca de agua. Esta parte abre junto con los pagos.'},
];

// Las imágenes de personajes ya vienen optimizadas; "unoptimized" evita que Next siga mostrando las viejas al rehacerlas.
// Precios planeados. Todavía no se cobra nada: el pago es una etapa posterior.
const PRECIOS = [
  {nombre: 'Final a la medida', precio: '4.99', por: 'por final', texto: 'Un final hecho para tu historia.'},
  {nombre: 'Paquete de 5 videos', precio: '9.99', por: 'por paquete', texto: 'Cinco historias completas, a 2 USD cada una.', principal: true},
  {nombre: 'Membresía', precio: '7.99', por: 'al mes', texto: 'Para quien publica seguido. Los detalles se anuncian al abrir.'},
];

export default function Portada() {
  return (
    <main>
      <section className="relative -mt-16 flex min-h-[max(100svh,40rem)] items-end lg:items-center">
        <VideoPortada />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-10 lg:px-10 lg:pb-0">
          <h1 className="max-w-[11ch] text-[clamp(3rem,7vw,6.4rem)] [text-shadow:0_2px_24px_#0a0610]">Protagoniza tu propia historia de terror</h1>
          <p className="mt-5 max-w-[36ch] text-lg leading-relaxed [text-shadow:0_1px_12px_#0a0610]">
            Arma tu personaje, elige una historia y mira gratis cómo empieza. En video vertical, listo para TikTok.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/crear" className="boton">Crear mi personaje</Link>
            <a href="#ejemplo" className="py-2 font-semibold underline decoration-neon decoration-2 underline-offset-8 hover:text-white">Ver un ejemplo</a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 pb-24 lg:px-10">
        <section className="pt-24 lg:pt-32">
          <h2 className="max-w-[16ch] text-5xl sm:text-6xl">Un mismo personaje, tres mundos</h2>
          <p className="mt-4 max-w-[52ch] text-lg text-ceniza">Todo lo que elijas existe en los tres estilos. Puedes cambiar de uno a otro sin volver a empezar.</p>
          <ul className="mx-auto mt-12 grid max-w-4xl grid-cols-3 items-end gap-3 sm:gap-8">
            {ESTILOS.map(({id, nombre}, i) => (
              <li key={id}>
                <Link href={`/crear?estilo=${id}`} className="group block" aria-label={`Crear un personaje en estilo ${nombre}`}>
                  <Arco encendido={i === 1} className={i === 1 ? 'aspect-[1/2.05]' : 'aspect-[1/1.8]'}>
                    <Image
                      src={`/portada/${id}.webp`}
                      alt={`Ángel caído en estilo ${nombre}`}
                      fill
                      unoptimized
                      className="origin-[50%_82%] scale-[1.62] object-contain object-bottom"
                    />
                  </Arco>
                  <span className="mt-3 block text-center font-gotica text-2xl text-ceniza group-hover:text-hueso sm:text-3xl">{nombre}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="ejemplo" className="mt-28 grid scroll-mt-10 items-center gap-10 lg:mt-36 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div className="mx-auto w-full max-w-72 lg:max-w-sm">
            <video src="/videos/ejemplo.mp4" poster="/videos/ejemplo.webp" controls muted playsInline preload="none" aria-label={`Adelanto de ${historia.titulo} con Velira`} className="aspect-9/16 w-full rounded-lg border border-nervio bg-cripta" />
          </div>
          <div>
            <h2 className="text-5xl sm:text-6xl">{historia.titulo}</h2>
            <p className="mt-5 max-w-[46ch] text-xl leading-relaxed">{historia.resumen}</p>
            <p className="mt-4 max-w-[52ch] leading-relaxed text-ceniza">
              Este es un adelanto real, con Velira como protagonista. El tuyo dura los mismos {historia.segundosAdelanto} segundos; la historia completa, {historia.duracion}.
            </p>
            <Link href="/crear?base=velira" className="boton-suave mt-7">Empezar con Velira</Link>
          </div>
        </section>

        <section className="mt-28 lg:mt-36">
          <h2 className="text-5xl sm:text-6xl">Cómo funciona</h2>
          <ol className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {PASOS.map(({titulo, texto}, i) => (
              <li key={titulo} className="border-t border-nervio pt-5">
                <span aria-hidden className="font-gotica text-5xl leading-none text-neon">{i + 1}</span>
                <h3 className="mt-3 text-lg font-bold">{titulo}</h3>
                <p className="mt-2 leading-relaxed text-ceniza">{texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-28 lg:mt-36">
          <h2 className="text-5xl sm:text-6xl">Salidos del creador</h2>
          <p className="mt-4 max-w-[52ch] text-lg text-ceniza">Los hicimos nosotros con las mismas piezas que tienes tú. Toca uno para empezar desde ahí.</p>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {MUESTRAS.map((m) => (
              <li key={m.id}>
                <Link href={`/crear?base=${m.id}`} className="group block" aria-label={`Empezar con ${m.nombre}`}>
                  <Arco encendido={false} className="aspect-3/4">
                    <Image src={`/galeria/${m.id}.webp`} alt="" fill unoptimized className="object-contain pt-[10%] transition-transform duration-300 group-hover:scale-105" />
                  </Arco>
                  <span className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="font-gotica text-3xl">{m.nombre}</span>
                    <span className="text-sm text-ceniza">{ESTILOS.find((e) => e.id === m.diseno.estilo)!.nombre}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="precios" className="mt-28 scroll-mt-10 lg:mt-36">
          <h2 className="text-5xl sm:text-6xl">Precios</h2>
          <p className="mt-4 max-w-[56ch] text-lg text-ceniza">Crear personajes y ver adelantos es gratis. Las compras todavía no están abiertas; estos son los precios planeados, en dólares.</p>
          <ul className="mt-10 grid gap-5 lg:grid-cols-[1fr_1.25fr_1fr] lg:items-center">
            {PRECIOS.map((p) => (
              <li key={p.nombre} className={`rounded-lg border p-6 ${p.principal ? 'border-neon bg-piedra lg:p-9' : 'border-nervio bg-cripta'}`}>
                <h3 className="text-lg font-bold">{p.nombre}</h3>
                <p className="mt-3">
                  <span className={`font-gotica leading-none ${p.principal ? 'text-7xl' : 'text-6xl'}`}>${p.precio}</span>
                  <span className="ml-2 text-ceniza">{p.por}</span>
                </p>
                <p className="mt-4 leading-relaxed text-ceniza">{p.texto}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-28 border-t border-nervio pt-14 text-center lg:mt-36">
          <h2 className="mx-auto max-w-[18ch] text-5xl sm:text-6xl">La puerta ya está abierta</h2>
          <Link href="/crear" className="boton mt-8">Crear mi personaje</Link>
        </section>
      </div>
    </main>
  );
}
