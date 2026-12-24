import '@fontsource-variable/grenze-gotisch';
import '@fontsource-variable/schibsted-grotesk';
import './globals.css';
import type {Metadata, Viewport} from 'next';
import Link from 'next/link';
import {FormaOjiva} from '@/componentes/Arco';

export const metadata: Metadata = {
  title: {default: 'Arx: historias en video con tu personaje', template: '%s | Arx'},
  description: 'Crea tu personaje en estilo bloques, anime o robot y míralo protagonizar una historia de terror en video vertical.',
};
export const viewport: Viewport = {themeColor: '#0a0610'};

export default function Layout({children}: {children: React.ReactNode}) {
  return (
    <html lang="es">
      <body>
        <FormaOjiva />
        <header className="relative z-20 mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-10">
          <Link href="/" className="font-gotica text-4xl font-semibold leading-none">
            Arx
          </Link>
          <nav className="flex gap-6 text-[0.95rem] font-medium text-ceniza">
            <Link href="/#precios" className="hidden py-2 hover:text-hueso sm:block">Precios</Link>
            <Link href="/crear" className="py-2 hover:text-hueso">Personaje</Link>
            <Link href="/historias" className="py-2 hover:text-hueso">Historias</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
