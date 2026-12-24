'use client';

import dynamic from 'next/dynamic';
import {useRouter} from 'next/navigation';
import {useId, useMemo, useRef, useState} from 'react';
import {alAzar, CATALOGO, COLORES, ESTILOS, MOVIMIENTOS, MUESTRAS, type Diseno, type Movimiento, type Opcion, type Ranura} from '@arx/personaje';
import {Arco} from '@/componentes/Arco';

const Vista = dynamic(() => import('./Vista'), {
  ssr: false,
  loading: () => <p className="grid h-full place-items-center text-ceniza">Despertando a tu personaje…</p>,
});

// Cuánto se acerca la vista. Al acercarse, el centro sube hacia la cara.
const ACERCAMIENTOS = [1.2, 1, 0.75, 0.55];
const CUERPO = {y: 1.85, alto: 4.7};
const CABEZA = {y: 2.75, alto: 2.5};
const SECCIONES = [
  {id: 'base', nombre: 'Base', encuadre: CUERPO},
  {id: 'pelo', nombre: 'Pelo', encuadre: CABEZA},
  {id: 'ojos', nombre: 'Ojos', encuadre: CABEZA},
  {id: 'ropa', nombre: 'Ropa', encuadre: CUERPO},
  {id: 'accesorios', nombre: 'Accesorios', encuadre: CUERPO},
] as const;
type Seccion = (typeof SECCIONES)[number]['id'];
type CampoColor = keyof typeof COLORES;

const NOMBRE_CAMPO: Partial<Record<keyof Diseno, string>> = {colorPelo: 'color de pelo', colorPiel: 'piel', colorCamisa: 'ropa', pelo: 'pelo', ojos: 'ojos', prenda: 'prenda'};

export function Creador({inicial}: {inicial: Diseno}) {
  const router = useRouter();
  const [d, setD] = useState(inicial);
  const [seccion, setSeccion] = useState<Seccion>('base');
  const [giro, setGiro] = useState(-0.3);
  const [error, setError] = useState<{campo: string | null; mensaje: string} | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [movimiento, setMovimiento] = useState<Movimiento>('quieto');
  const [zoom, setZoom] = useState(1);
  const [anteriores, setAnteriores] = useState<Diseno[]>([]);
  const ultimo = useRef({campos: '', cuando: 0});
  const arrastre = useRef<{x: number; giro: number} | null>(null);
  const nombreRef = useRef<HTMLInputElement>(null);

  const cambiar = (c: Partial<Diseno>) => {
    // Arrastrar en el selector de color o escribir el nombre cuenta como un solo cambio.
    const campos = Object.keys(c).join();
    const ahora = Date.now();
    const seguido = campos === ultimo.current.campos && ahora - ultimo.current.cuando < 700;
    ultimo.current = {campos, cuando: ahora};
    if (!seguido) setAnteriores((h) => [...h.slice(-29), d]);
    setD((a) => ({...a, ...c}));
    if ('nombre' in c) setError(null);
  };
  const deshacer = () => {
    const previo = anteriores.at(-1);
    if (!previo) return;
    ultimo.current = {campos: '', cuando: 0};
    setAnteriores((h) => h.slice(0, -1));
    setD(previo);
  };
  const deFrente = () => Math.cos(giro) < 0.3 && setGiro(-0.3);
  const elegir = (ranura: Ranura, id: string) => {
    cambiar({[ranura]: id} as Partial<Diseno>);
    if (ranura === 'espalda') setGiro(id === 'ninguno' ? -0.3 : Math.PI - 0.6);
    else deFrente();
  };

  const abrir = (s: Seccion) => {
    setSeccion(s);
    // Cada pestaña empieza desde arriba.
    if (window.scrollY > 64) window.scrollTo({top: 64});
  };

  const continuar = async () => {
    setGuardando(true);
    setError(null);
    try {
      const r = await fetch('/api/personaje', {method: 'PUT', headers: {'content-type': 'application/json'}, body: JSON.stringify(d)});
      if (r.ok) return router.push('/historias');
      const e = await r.json();
      setError(e);
      if (e.campo === 'nombre') {
        setSeccion('base');
        requestAnimationFrame(() => nombreRef.current?.focus());
      }
    } catch {
      setError({campo: null, mensaje: 'No pudimos guardar tu personaje. Revisa tu conexión e inténtalo otra vez.'});
    }
    setGuardando(false);
  };

  const {y, alto} = SECCIONES.find((s) => s.id === seccion)!.encuadre;
  const encuadre = useMemo(() => {
    const k = ACERCAMIENTOS[zoom];
    return {y: k < 1 ? y + (2.6 - y) * (1 - k) * 1.7 : y, alto: alto * k};
  }, [y, alto, zoom]);

  const fichas = (ranura: Ranura, titulo: string) => <Fichas titulo={titulo} ranura={ranura} estilo={d.estilo} valor={d[ranura]} alElegir={(id) => elegir(ranura, id)} />;
  const color = (campo: CampoColor, titulo: string) => <Colores titulo={titulo} campo={campo} valor={d[campo]} alElegir={(v) => cambiar({[campo]: v})} />;

  return (
    <main className="mx-auto max-w-7xl lg:grid lg:grid-cols-[5fr_7fr] lg:gap-14 lg:px-10">
      <h1 className="sr-only">Crea tu personaje</h1>
      <section aria-label="Tu personaje" className="sticky top-0 z-10 bg-noche pb-3 pt-1 lg:h-dvh lg:pb-8 lg:pt-4">
        <div
          className="mx-auto h-[34dvh] touch-pan-y select-none lg:h-[calc(100dvh-16rem)]"
          style={{aspectRatio: '3 / 4', maxWidth: '100%', cursor: 'grab'}}
          onPointerDown={(e) => {
            arrastre.current = {x: e.clientX, giro};
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => arrastre.current && setGiro(arrastre.current.giro + (e.clientX - arrastre.current.x) / 90)}
          onPointerUp={() => (arrastre.current = null)}
          onPointerCancel={() => (arrastre.current = null)}
        >
          <Arco className="size-full">
            <Vista diseno={d} giro={giro} encuadre={encuadre} movimiento={movimiento} quieto={guardando} />
          </Arco>
        </div>
        <div className="mx-auto mt-2 flex max-w-md items-center justify-center gap-1 px-3">
          <Control nombre="Girar a la izquierda" alPulsar={() => setGiro(giro - 0.6)} trazo="m15 5-7 7 7 7" />
          <Control nombre="Girar a la derecha" alPulsar={() => setGiro(giro + 0.6)} trazo="m9 5 7 7-7 7" />
          <Control nombre="Alejar" alPulsar={() => setZoom(zoom - 1)} inactivo={zoom === 0} trazo="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 20 20M7.5 10.5h6" />
          <Control nombre="Acercar" alPulsar={() => setZoom(zoom + 1)} inactivo={zoom === ACERCAMIENTOS.length - 1} trazo="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 20 20M7.5 10.5h6M10.5 7.5v6" />
          <Control nombre="Deshacer" alPulsar={deshacer} inactivo={anteriores.length === 0} trazo="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10H9" />
          <button
            type="button"
            className="ml-2 h-11 rounded border border-nervio px-4 text-sm font-semibold hover:border-neon"
            onClick={() => {
              cambiar(alAzar(d));
              deFrente();
            }}
          >
            Al azar
          </button>
        </div>
        {/* En pantallas chicas los movimientos van dentro de "Base", para no tapar las opciones. */}
        <div className="mt-1 hidden justify-center lg:flex">
          <Movimientos grupo="movimiento-vista" valor={movimiento} alElegir={setMovimiento} />
        </div>
      </section>

      <section aria-label="Opciones" className="px-5 pb-32 lg:px-0 lg:pt-4">
        <div role="tablist" aria-label="Partes del personaje" className="sticky top-[calc(34dvh+4.2rem)] z-10 -mx-5 flex overflow-x-auto border-b border-nervio bg-noche px-5 [scrollbar-width:none] lg:top-0 lg:mx-0 lg:px-0">
          {SECCIONES.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              type="button"
              id={`pestana-${s.id}`}
              aria-selected={seccion === s.id}
              aria-controls="panel"
              tabIndex={seccion === s.id ? 0 : -1}
              onClick={() => abrir(s.id)}
              onKeyDown={(e) => {
                const paso = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                if (!paso) return;
                const otra = SECCIONES[(i + paso + SECCIONES.length) % SECCIONES.length].id;
                abrir(otra);
                document.getElementById(`pestana-${otra}`)?.focus();
              }}
              className={`-mb-px shrink-0 border-b-2 px-4 py-3 font-semibold -outline-offset-2 first:pl-0 ${seccion === s.id ? 'border-neon text-hueso' : 'border-transparent text-ceniza hover:text-hueso'}`}
            >
              {s.nombre}
            </button>
          ))}
        </div>

        <div id="panel" role="tabpanel" aria-labelledby={`pestana-${seccion}`} className="space-y-9 pt-7">
          {seccion === 'base' ? (
            <>
              <div>
                <label htmlFor="nombre" className="font-semibold">Nombre</label>
                <input
                  ref={nombreRef}
                  id="nombre"
                  value={d.nombre}
                  maxLength={14}
                  autoComplete="off"
                  aria-invalid={error?.campo === 'nombre'}
                  aria-describedby="nombre-ayuda"
                  onChange={(e) => cambiar({nombre: e.target.value})}
                  className="mt-2 block h-12 w-full max-w-sm rounded border border-nervio bg-cripta px-4 text-lg aria-invalid:border-alerta"
                />
                <p id="nombre-ayuda" role={error?.campo === 'nombre' ? 'alert' : undefined} className={`mt-2 text-sm ${error?.campo === 'nombre' ? 'text-alerta' : 'text-ceniza'}`}>
                  {error?.campo === 'nombre' ? error.mensaje : 'Así aparece en los diálogos. Hasta 14 letras.'}
                </p>
              </div>
              <Grupo titulo="Estilo">
                <div className="grid max-w-md grid-cols-3 gap-3">
                  {ESTILOS.map((e) => (
                    <Ficha key={e.id} grupo="estilo" opcion={e} imagen={`/fichas/${e.id}/cabeza-ninguno.webp`} activa={d.estilo === e.id} alElegir={() => cambiar({estilo: e.id})} />
                  ))}
                </div>
              </Grupo>
              <div className="lg:hidden">
                <Grupo titulo="Míralo moverse">
                  <Movimientos grupo="movimiento-panel" valor={movimiento} alElegir={setMovimiento} />
                </Grupo>
              </div>
              {color('colorPiel', d.estilo === 'robot' ? 'Metal' : 'Piel')}
              <Grupo titulo="Empieza desde uno ya hecho">
                <div className="grid grid-cols-4 gap-3 xl:grid-cols-8">
                  {MUESTRAS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="rounded border border-nervio bg-cripta pb-2 text-sm hover:border-neon"
                      onClick={() => {
                        cambiar({...m.diseno, nombre: d.nombre});
                        deFrente();
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/galeria/${m.id}.webp`} alt="" width={600} height={800} loading="lazy" className="aspect-3/4 w-full object-contain" />
                      {m.nombre}
                    </button>
                  ))}
                </div>
              </Grupo>
              <Foto alLeer={cambiar} />
            </>
          ) : null}
          {seccion === 'pelo' ? <>{fichas('pelo', 'Peinado')}{color('colorPelo', 'Color de pelo')}</> : null}
          {seccion === 'ojos' ? <>{fichas('ojos', 'Forma')}{color('colorOjos', 'Color de ojos')}</> : null}
          {seccion === 'ropa' ? <>{fichas('prenda', 'Arriba')}{color('colorCamisa', 'Color de arriba')}{fichas('pantalon', 'Abajo')}{color('colorPantalon', 'Color de abajo')}</> : null}
          {seccion === 'accesorios' ? <>{color('colorDetalle', 'Color de los accesorios')}{fichas('cabeza', 'Cabeza')}{fichas('cara', 'Cara')}{fichas('cuello', 'Cuello')}{fichas('espalda', 'Espalda')}</> : null}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-nervio bg-noche/95 px-5 py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-5 lg:px-5">
          {error && error.campo !== 'nombre' ? <p role="alert" className="text-sm text-alerta">{error.mensaje}</p> : null}
          <button type="button" className="boton w-full sm:w-auto" disabled={guardando} onClick={continuar}>
            {guardando ? 'Guardando…' : 'Elegir historia'}
          </button>
        </div>
      </div>
    </main>
  );
}

function Control({nombre, trazo, inactivo, alPulsar}: {nombre: string; trazo: string; inactivo?: boolean; alPulsar: () => void}) {
  return (
    <button type="button" aria-label={nombre} title={nombre} disabled={inactivo} onClick={alPulsar} className="grid size-11 place-items-center rounded text-ceniza hover:bg-piedra hover:text-hueso disabled:opacity-35 disabled:hover:bg-transparent">
      <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
        <path d={trazo} />
      </svg>
    </button>
  );
}

function Movimientos({grupo, valor, alElegir}: {grupo: string; valor: Movimiento; alElegir: (m: Movimiento) => void}) {
  return (
    <div role="radiogroup" aria-label="Movimiento de prueba. En el video, la historia decide cómo se mueve." className="flex flex-wrap gap-x-1 gap-y-2">
      {MOVIMIENTOS.map((m) => (
        <label key={m.id} className={`relative rounded px-3 py-2 text-sm font-medium ${valor === m.id ? 'bg-piedra text-hueso' : 'text-ceniza hover:text-hueso'}`}>
          <input type="radio" className="sr-only" name={grupo} checked={valor === m.id} onChange={() => alElegir(m.id)} />
          {m.nombre}
        </label>
      ))}
    </div>
  );
}

function Grupo({titulo, children}: {titulo: string; children: React.ReactNode}) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">{titulo}</legend>
      {children}
    </fieldset>
  );
}

function Ficha({grupo, opcion, imagen, activa, alElegir}: {grupo: string; opcion: Opcion; imagen: string; activa: boolean; alElegir: () => void}) {
  return (
    <label className={`relative block rounded border bg-cripta transition-colors ${activa ? 'border-neon bg-piedra' : 'border-nervio hover:border-ceniza'}`}>
      <input type="radio" className="sr-only" name={grupo} checked={activa} onChange={alElegir} />
      {/* Miniaturas ya optimizadas de 240 px */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imagen} alt="" width={240} height={240} className="aspect-square w-full" />
      <span className="block px-2 pb-2 text-center text-sm leading-tight">
        {opcion.nombre}
        {opcion.paquete ? <span className="mt-0.5 block text-xs text-neon">Ángel Caído</span> : null}
      </span>
    </label>
  );
}

function Fichas({titulo, ranura, estilo, valor, alElegir}: {titulo: string; ranura: Ranura; estilo: string; valor: string; alElegir: (id: string) => void}) {
  return (
    <Grupo titulo={titulo}>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 xl:grid-cols-5">
        {CATALOGO[ranura].map((o) => (
          <Ficha key={o.id} grupo={ranura} opcion={o} imagen={`/fichas/${estilo}/${ranura}-${o.id}.webp`} activa={valor === o.id} alElegir={() => alElegir(o.id)} />
        ))}
      </div>
    </Grupo>
  );
}

function Colores({titulo, campo, valor, alElegir}: {titulo: string; campo: CampoColor; valor: string; alElegir: (v: string) => void}) {
  const opciones: readonly string[] = COLORES[campo];
  const propio = !opciones.includes(valor);
  return (
    <Grupo titulo={titulo}>
      <div className="flex flex-wrap items-center gap-3">
        {opciones.map((c, i) => (
          <label key={c} className={`relative size-11 rounded-full border-2 p-1 ${valor === c ? 'border-neon' : 'border-transparent hover:border-ceniza'}`}>
            <input type="radio" className="sr-only" name={campo} aria-label={`${titulo}, opción ${i + 1}`} checked={valor === c} onChange={() => alElegir(c)} />
            <span className="block size-full rounded-full border border-white/20" style={{background: c}} />
          </label>
        ))}
        <label className={`relative flex h-11 items-center gap-2 rounded-full border-2 pl-1 pr-4 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-neon ${propio ? 'border-neon' : 'border-nervio hover:border-ceniza'}`}>
          <span className="size-8 rounded-full border border-white/20" style={{background: propio ? valor : 'conic-gradient(#ff3fc8,#ffb347,#39ff88,#00e5ff,#7b2cff,#ff3fc8)'}} />
          Otro color
          <input type="color" className="absolute inset-0 size-full cursor-pointer opacity-0" aria-label={`${titulo}, otro color`} value={valor} onChange={(e) => alElegir(e.target.value)} />
        </label>
      </div>
    </Grupo>
  );
}

function Foto({alLeer}: {alLeer: (d: Partial<Diseno>) => void}) {
  const id = useId();
  const [estado, setEstado] = useState<{tipo: 'nada' | 'leyendo' | 'listo' | 'error'; texto?: string}>({tipo: 'nada'});
  const subir = async (foto: File) => {
    setEstado({tipo: 'leyendo'});
    try {
      const cuerpo = new FormData();
      cuerpo.set('foto', foto);
      const r = await fetch('/api/foto', {method: 'POST', body: cuerpo});
      const e = (await r.json()) as {mensaje?: string; sugerencia: Partial<Diseno>; leidos: (keyof Diseno)[]};
      if (!r.ok) return setEstado({tipo: 'error', texto: e.mensaje});
      alLeer(e.sugerencia);
      const campos = new Intl.ListFormat('es').format(e.leidos.map((c) => NOMBRE_CAMPO[c] ?? c));
      setEstado({tipo: 'listo', texto: `Llenamos ${campos} con tu foto. Si algo no quedó, cámbialo tú.`});
    } catch {
      setEstado({tipo: 'error', texto: 'No pudimos leer la foto. Inténtalo otra vez.'});
    }
  };
  return (
    <div className="max-w-xl border-t border-nervio pt-7">
      <p className="font-semibold">¿Prefieres partir de una foto?</p>
      <p className="mt-1 text-sm leading-relaxed text-ceniza">
        Tomamos los colores de la foto para llenar el creador. La foto no se guarda ni sale en el video. Esta versión de prueba solo lee colores: el peinado y la ropa los eliges tú.
      </p>
      <label htmlFor={id} className="boton-suave relative mt-4 has-focus-visible:outline-2 has-focus-visible:outline-neon">
        {estado.tipo === 'leyendo' ? 'Leyendo la foto…' : 'Subir una foto'}
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={estado.tipo === 'leyendo'}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) void subir(f);
          }}
        />
      </label>
      <p role="status" className={`mt-3 text-sm ${estado.tipo === 'error' ? 'text-alerta' : 'text-hueso'}`}>{estado.texto}</p>
    </div>
  );
}
