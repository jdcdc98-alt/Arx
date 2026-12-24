import Link from 'next/link';

export default function NoEncontrada() {
  return (
    <main className="mx-auto max-w-5xl px-5 pt-20 lg:px-10">
      <h1 className="text-6xl">Aquí no hay nadie</h1>
      <p className="mt-5 max-w-[42ch] text-lg text-ceniza">Esta página no existe, o el adelanto es de otra persona.</p>
      <Link href="/crear" className="boton mt-8">Crear mi personaje</Link>
    </main>
  );
}
