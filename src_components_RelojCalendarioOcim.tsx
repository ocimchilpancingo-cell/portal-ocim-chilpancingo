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
      <div className="h-[68px] w-full max-w-[340px] rounded-xl border border-[#C59B27]/40 bg-[#4A0D25]/80 animate-pulse" />
    );
  }

  const hora = ahora.toLocaleTimeString('es-MX', {
    timeZone: 'America/Mexico_City',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const diaSemana = ahora.toLocaleDateString('es-MX', {
    timeZone: 'America/Mexico_City',
    weekday: 'long',
  });

  const fecha = ahora.toLocaleDateString('es-MX', {
    timeZone: 'America/Mexico_City',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#C59B27]/70 bg-gradient-to-r from-[#6E1437] via-[#5A0F2D] to-[#420A20] px-4 py-2.5 text-white shadow-lg">
      {/* Ícono de calendario */}
      <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border border-[#C59B27]/60 bg-[#C59B27]/20">
        <span className="text-[9px] font-bold uppercase tracking-wider text-[#F4D983]">
          {ahora.toLocaleDateString('es-MX', {
            timeZone: 'America/Mexico_City',
            month: 'short',
          })}
        </span>
        <span className="text-lg font-extrabold leading-none text-white">
          {ahora.toLocaleDateString('es-MX', {
            timeZone: 'America/Mexico_City',
            day: '2-digit',
          })}
        </span>
      </div>

      {/* Fecha y reloj digital */}
      <div className="flex flex-col leading-tight">
        <span className="font-mono text-lg font-bold tracking-wider text-[#F4D983] drop-shadow-sm">
          {hora}
        </span>
        <span className="text-[11px] font-medium capitalize text-white/90">
          {diaSemana}, {fecha}
        </span>
      </div>
    </div>
  );
}