const OJIVA = 'M0,1 L0,.4 C.02,.2 .26,.07 .5,0 C.74,.07 .98,.2 1,.4 L1,1 Z';

// Se pone una vez en la página; los arcos se recortan con esta forma a cualquier tamaño.
export const FormaOjiva = () => (
  <svg width="0" height="0" className="absolute" aria-hidden>
    <clipPath id="ojiva" clipPathUnits="objectBoundingBox">
      <path d={OJIVA} />
    </clipPath>
  </svg>
);

// Arco gótico con filo de neón. Es donde aparece el personaje en toda la página.
export function Arco({children, className = '', encendido = true}: {children: React.ReactNode; className?: string; encendido?: boolean}) {
  return (
    <div className={`relative ${className}`}>
      <div className="nicho absolute inset-0 overflow-hidden">{children}</div>
      <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <path
          d={OJIVA}
          fill="none"
          vectorEffect="non-scaling-stroke"
          strokeWidth={2}
          className={encendido ? 'stroke-neon' : 'stroke-nervio transition-[stroke] group-hover:stroke-neon'}
        />
      </svg>
      {encendido ? (
        <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible opacity-60 blur-md">
          <path d={OJIVA} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={5} className="stroke-neon" />
        </svg>
      ) : null}
    </div>
  );
}
