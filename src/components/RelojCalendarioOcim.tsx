'use client';

import { useEffect, useState } from 'react';

export default function RelojCalendarioOcim() {
  const [ahora, setAhora] = useState<Date | null>(null);

  useEffect(() => {
    setAhora(new Date());
    const timer = setInterval(() => setAhora(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!ahora) {
    return (
      <div
        style={{
          height: 58,
          width: 240,
          borderRadius: 12,
          border: '1.5px solid rgba(197,155,39,0.4)',
          background: 'rgba(74,13,37,0.7)',
        }}
      />
    );
  }

  const hora = ahora.toLocaleTimeString('es-MX', {
    timeZone: 'America/Mexico_City',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const fecha = ahora.toLocaleDateString('es-MX', {
    timeZone: 'America/Mexico_City',
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 2,
        borderRadius: 12,
        border: '1.5px solid #C59B27',
        background: 'linear-gradient(135deg, #6E1437 0%, #420A20 100%)',
        padding: '8px 16px',
        color: '#FFFFFF',
        boxShadow: '0 4px 12px rgba(0,0,0,0.22)',
        textAlign: 'right',
      }}
    >
      <span
        style={{
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: '0.06em',
          color: '#F4D983',
          lineHeight: 1.2,
        }}
      >
        {hora}
      </span>
      <span
        style={{
          fontSize: 12,
          fontWeight: 500,
          textTransform: 'capitalize',
          color: 'rgba(255,255,255,0.92)',
          lineHeight: 1.2,
        }}
      >
        {fecha}
      </span>
    </div>
  );
}