'use client';

import {Player, type PlayerRef} from '@remotion/player';
import {useEffect, useMemo, useRef} from 'react';
import type {Diseno, Movimiento} from '@arx/personaje';
import {Escaparate} from '@arx/historias/Escaparate';

// El personaje en vivo: el mismo componente 3D que sale en el video.
type Props = {diseno: Diseno; giro: number; encuadre: {y: number; alto: number}; movimiento: Movimiento; quieto: boolean};
export default function Vista({diseno, giro, encuadre, movimiento, quieto}: Props) {
  const player = useRef<PlayerRef>(null);
  const inputProps = useMemo(() => ({diseno, giro, encuadre, movimiento}), [diseno, giro, encuadre, movimiento]);
  useEffect(() => {
    const p = player.current;
    // Si la persona pidió menos movimiento, se queda quieto.
    if (!p || quieto || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // En un equipo lento, animar sin parar traba los botones y el cambio de página:
    // si 12 cuadros tardan más de 1.2 segundos, el personaje deja de moverse (pero sigue respondiendo a los cambios).
    let cuadros = 0;
    let desde = 0;
    const medir = () => {
      const ahora = performance.now();
      if (cuadros === 0) desde = ahora;
      if (++cuadros <= 12) return;
      if (ahora - desde > 1200) p.pause();
      cuadros = 0;
    };
    p.addEventListener('frameupdate', medir);
    p.play();
    return () => {
      p.removeEventListener('frameupdate', medir);
      p.pause();
    };
    // Al elegir otro movimiento se vuelve a intentar.
  }, [quieto, movimiento]);
  return (
    <Player
      ref={player}
      component={Escaparate}
      inputProps={inputProps}
      durationInFrames={3600}
      initialFrame={12}
      fps={30}
      compositionWidth={600}
      compositionHeight={800}
      loop
      style={{width: '100%', height: '100%'}}
    />
  );
}
