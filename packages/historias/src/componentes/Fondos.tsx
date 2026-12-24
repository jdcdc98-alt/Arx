import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

// Fondos dibujados con código, estilo neón gótico.

export const CieloNoche: React.FC<{neon: string; luna?: boolean}> = ({neon, luna = true}) => {
  const frame = useCurrentFrame();
  const estrellas = new Array(70).fill(0).map((_, i) => ({
    x: random(`ex${i}`) * 1080,
    y: random(`ey${i}`) * 1100,
    t: 2 + random(`et${i}`) * 4,
    fase: random(`ef${i}`) * 100,
  }));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #05010f 0%, #160536 55%, #2b0a4a 100%)'}}>
      {estrellas.map((e, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: e.x,
            top: e.y,
            width: e.t,
            height: e.t,
            background: '#ffffff',
            opacity: 0.35 + 0.65 * Math.abs(Math.sin((frame + e.fase) / 20)),
          }}
        />
      ))}
      {/* Luna */}
      {luna ? (
        <>
      <div
        style={{
          position: 'absolute',
          left: 720,
          top: 170,
          width: 200,
          height: 200,
          background: '#f4ecff',
          boxShadow: `0 0 80px 20px ${neon}55, 0 0 160px 40px #7b2cff44`,
        }}
      />
      <div style={{position: 'absolute', left: 760, top: 210, width: 40, height: 40, background: '#d9cdf0'}} />
      <div style={{position: 'absolute', left: 840, top: 290, width: 50, height: 30, background: '#d9cdf0'}} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// Edificios de bloques con ventanas que parpadean.
export const Ciudad: React.FC<{neon: string}> = ({neon}) => {
  const frame = useCurrentFrame();
  const edificios = [
    {x: -40, w: 260, h: 620},
    {x: 230, w: 200, h: 820},
    {x: 440, w: 240, h: 560},
    {x: 690, w: 190, h: 760},
    {x: 890, w: 260, h: 640},
  ];
  return (
    <AbsoluteFill>
      {edificios.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: b.x,
            bottom: 300,
            width: b.w,
            height: b.h,
            background: i % 2 ? '#120626' : '#170a30',
            borderTop: `6px solid ${i % 2 ? neon : '#00e5ff'}`,
            boxShadow: `0 -6px 30px ${i % 2 ? neon : '#00e5ff'}55`,
          }}
        >
          {new Array(Math.floor(b.h / 110)).fill(0).map((_, fila) =>
            new Array(Math.floor(b.w / 70)).fill(0).map((__, col) => {
              const id = `${i}-${fila}-${col}`;
              const encendida = random(`v${id}`) > 0.45;
              const parpadea = random(`p${id}`) > 0.9 && Math.sin(frame / 3 + fila) > 0.6;
              return (
                <div
                  key={id}
                  style={{
                    position: 'absolute',
                    left: 22 + col * 70,
                    top: 40 + fila * 110,
                    width: 34,
                    height: 50,
                    background: encendida && !parpadea ? (random(`c${id}`) > 0.5 ? '#ffd76a' : '#b98cff') : '#0a0418',
                    opacity: 0.85,
                  }}
                />
              );
            }),
          )}
        </div>
      ))}
    </AbsoluteFill>
  );
};

export const Suelo: React.FC<{neon: string; color?: string}> = ({neon, color = '#0d0619'}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: 1650,
      bottom: 0,
      background: color,
      borderTop: `8px solid ${neon}`,
      boxShadow: `0 -10px 50px ${neon}66`,
    }}
  >
    {new Array(8).fill(0).map((_, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: i * 150 + 20,
          top: 120,
          width: 90,
          height: 14,
          background: '#2a1748',
        }}
      />
    ))}
  </div>
);

export const Farola: React.FC<{x: number; neon: string}> = ({x, neon}) => {
  const frame = useCurrentFrame();
  const luz = frame % 120 > 112 ? 0.3 : 1;
  return (
    <div style={{position: 'absolute', left: x, top: 1000, width: 40, height: 650}}>
      <div style={{position: 'absolute', left: 14, top: 40, width: 14, height: 610, background: '#1d1230'}} />
      <div
        style={{
          position: 'absolute',
          left: -10,
          top: 0,
          width: 60,
          height: 45,
          background: '#fff3c4',
          opacity: luz,
          boxShadow: `0 0 70px 30px #fff3c455, 0 0 20px ${neon}`,
        }}
      />
    </div>
  );
};

// Fachada de la casa abandonada. "puerta" va de 0 (cerrada) a 1 (abierta).
export const CasaAbandonada: React.FC<{neon: string; puerta: number}> = ({neon, puerta}) => {
  const frame = useCurrentFrame();
  const ventana = Math.sin(frame / 5) > 0.85 ? 0.2 : 0.9;
  return (
    <AbsoluteFill>
      {/* Techo */}
      <div style={{position: 'absolute', left: 90, top: 560, width: 900, height: 90, background: '#1a0f2b'}} />
      <div style={{position: 'absolute', left: 190, top: 480, width: 700, height: 90, background: '#1f1235'}} />
      <div style={{position: 'absolute', left: 310, top: 400, width: 460, height: 90, background: '#24153d'}} />
      {/* Pared */}
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 650,
          width: 800,
          height: 1000,
          background: 'repeating-linear-gradient(180deg, #2a1940 0 70px, #24153a 70px 140px)',
          boxShadow: `0 0 60px ${neon}33`,
        }}
      />
      {/* Ventanas rotas */}
      {[210, 700].map((vx) => (
        <div
          key={vx}
          style={{
            position: 'absolute',
            left: vx,
            top: 760,
            width: 170,
            height: 190,
            background: vx === 210 ? `rgba(57,255,136,${ventana * 0.5})` : '#0a0418',
            border: '14px solid #120826',
          }}
        >
          <div style={{position: 'absolute', left: 60, top: 0, width: 14, height: 170, background: '#120826'}} />
          <div style={{position: 'absolute', left: 0, top: 70, width: 150, height: 14, background: '#120826'}} />
        </div>
      ))}
      {/* Marco y puerta */}
      <div style={{position: 'absolute', left: 410, top: 1080, width: 260, height: 570, background: '#05010a'}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 260,
            height: 570,
            background: '#3b2014',
            transformOrigin: 'left center',
            transform: `perspective(900px) rotateY(${-puerta * 70}deg)`,
            borderRight: '10px solid #22120b',
          }}
        >
          <div style={{position: 'absolute', left: 200, top: 290, width: 26, height: 26, background: '#c9a24a'}} />
          <div style={{position: 'absolute', left: 30, top: 40, width: 200, height: 200, border: '10px solid #2a160e'}} />
        </div>
      </div>
      {/* Letrero */}
      <div
        style={{
          position: 'absolute',
          left: 380,
          top: 980,
          padding: '10px 24px',
          background: '#120826',
          color: neon,
          fontSize: 44,
          fontWeight: 900,
          transform: 'rotate(-4deg)',
          textShadow: `0 0 18px ${neon}`,
          fontFamily: 'sans-serif',
        }}
      >
        NO ENTRAR
      </div>
    </AbsoluteFill>
  );
};

export const Niebla: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: -400 + ((frame * (1 + i * 0.5) + i * 500) % 1800),
            top: 1450 + i * 70,
            width: 900,
            height: 220,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(190,160,255,0.22), transparent 70%)',
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// Cuarto por dentro. "encendido" va de 0 (oscuro) a 1 (con luz).
export const Cuarto: React.FC<{neon: string; encendido: number}> = ({neon, encendido}) => (
  <AbsoluteFill>
    <AbsoluteFill
      style={{background: 'repeating-linear-gradient(90deg, #2e1d45 0 120px, #28183e 120px 240px)'}}
    />
    {/* Cuadro torcido */}
    <div
      style={{
        position: 'absolute',
        left: 130,
        top: 620,
        width: 230,
        height: 280,
        background: '#1a0f2b',
        border: '16px solid #6b4a1f',
        transform: 'rotate(-7deg)',
      }}
    />
    {/* Telarañas de bloques */}
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          right: 0,
          top: 230 + i * 18,
          width: 220 - i * 50,
          height: 6,
          background: '#cbbce3',
          opacity: 0.5,
        }}
      />
    ))}
    {/* Guirnalda de luces neón (solo se ve encendida) */}
    {new Array(9).fill(0).map((_, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: 60 + i * 120,
          top: 170 + Math.abs(4 - i) * -14,
          width: 34,
          height: 34,
          background: i % 2 ? neon : '#00e5ff',
          opacity: encendido,
          boxShadow: `0 0 30px ${i % 2 ? neon : '#00e5ff'}`,
        }}
      />
    ))}
    {/* Caja vieja */}
    <div style={{position: 'absolute', left: 700, top: 1430, width: 260, height: 220, background: '#5a3a1a', border: '12px solid #3d2610'}} />
    <Suelo neon={neon} color="#1a1029" />
    {/* Oscuridad general */}
    <AbsoluteFill style={{background: '#000000', opacity: 0.55 * (1 - encendido)}} />
  </AbsoluteFill>
);

// Capa negra con un círculo de luz (linterna) en (x, y).
export const Linterna: React.FC<{x: number; y: number; radio?: number}> = ({x, y, radio = 230}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,246,194,0.10) 0px, rgba(0,0,0,0) ${radio * 0.6}px, rgba(0,0,0,0.93) ${radio}px, rgba(0,0,0,0.97) ${radio * 2.2}px)`,
    }}
  />
);
