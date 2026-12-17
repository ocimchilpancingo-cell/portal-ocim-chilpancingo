'use client';
import { useState } from 'react';
import Link from 'next/link';
import HeaderInstitucional from '@/components/HeaderInstitucional';

export default function DenunciasPage() {
  const [type, setType] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [area, setArea] = useState('');
  const [place, setPlace] = useState('');
  const [narrative, setNarrative] = useState('');
  const [evidence, setEvidence] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [outMsg, setOutMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [folio, setFolio] = useState('');
  const [key, setKey] = useState('');
  const [looking, setLooking] = useState(false);
  const [trackMsg, setTrackMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function handleSubmit() {
    setSending(true); setOutMsg(null);
    try {
      const res = await fetch('/api/requests', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'submit', type, eventDate, area, place, narrative, evidence, confirmed, website })
      });
      const r = await res.json();
      if (!res.ok) throw new Error(r.error);
      setOutMsg({ ok: true, text: `${r.message}\nFolio: ${r.folio}\nClave privada: ${r.trackingKey}\nGuarda ambos datos.` });
      setType(''); setEventDate(''); setArea(''); setPlace(''); setNarrative(''); setEvidence(''); setConfirmed(false);
    } catch (e: unknown) { setOutMsg({ ok: false, text: e instanceof Error ? e.message : 'Error' }); }
    finally { setSending(false); }
  }

  async function handleLookup() {
    setLooking(true); setTrackMsg(null);
    try {
      const res = await fetch('/api/requests', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'lookup', folio, key })
      });
      const r = await res.json();
      setTrackMsg(r.ok
        ? { ok: true, text: `Folio: ${r.folio}\nRecibida: ${r.received}\nTipo: ${r.type}\nEstatus: ${r.status}\nÚltima actualización: ${r.updated}` }
        : { ok: false, text: 'No se encontró la solicitud o los datos son incorrectos.' });
    } finally { setLooking(false); }
  }

  return (
    <>
      <HeaderInstitucional>
        <Link href="/">← Inicio</Link>
        <Link href="/modulo/validar" style={{ background: 'var(--dorado)' }}>Validar constancia</Link>
      </HeaderInstitucional>
      <main style={{ maxWidth: 920, margin: '26px auto', padding: '0 18px' }}>
        <h1 style={{ color: 'var(--guinda-dark)' }}>Ética, integridad y canal de comunicación anónima</h1>
        <section className="card">
          <h2 style={{ color: 'var(--guinda)', marginTop: 0 }}>Enviar comunicación</h2>
          <label>Tipo de solicitud</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Selecciona</option>
            <option>Orientación sobre el Código de Ética</option>
            <option>Comunicación / denuncia anónima</option>
            <option>Posible conflicto de interés</option>
            <option>Consulta sobre integridad pública</option>
          </select>
          <label>Fecha aproximada de los hechos</label><input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
          <label>Dependencia o área relacionada</label><input value={area} onChange={(e) => setArea(e.target.value)} />
          <label>Lugar o referencia</label><input value={place} onChange={(e) => setPlace(e.target.value)} />
          <label>Descripción de los hechos (mínimo 30 caracteres)</label><textarea rows={5} value={narrative} onChange={(e) => setNarrative(e.target.value)} />
          <label>Referencia de evidencia (opcional)</label><input value={evidence} onChange={(e) => setEvidence(e.target.value)} />
          <input value={website} onChange={(e) => setWebsite(e.target.value)} style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} style={{ width: 'auto' }} /> Confirmo que la información es veraz.</label>
          <button type="button" disabled={sending} onClick={handleSubmit} className="btn" style={{ marginTop: 12 }}>{sending ? 'Enviando...' : 'Enviar comunicación'}</button>
          {outMsg && <div style={{ whiteSpace: 'pre-wrap', marginTop: 12, padding: 14, borderRadius: 9, fontWeight: 600, background: outMsg.ok ? '#F9F1DF' : '#FBEBEB' }}>{outMsg.text}</div>}
        </section>
        <section className="card">
          <h2 style={{ color: 'var(--guinda)', marginTop: 0 }}>Consultar seguimiento</h2>
          <label>Folio</label><input value={folio} onChange={(e) => setFolio(e.target.value)} placeholder="OCIM-2026-000001" />
          <label>Clave privada</label><input type="password" value={key} onChange={(e) => setKey(e.target.value)} />
          <button type="button" disabled={looking} onClick={handleLookup} className="btn" style={{ marginTop: 12 }}>{looking ? 'Consultando...' : 'Consultar estado'}</button>
          {trackMsg && <div style={{ whiteSpace: 'pre-wrap', marginTop: 12, padding: 14, borderRadius: 9, fontWeight: 600, background: trackMsg.ok ? '#F9F1DF' : '#FBEBEB' }}>{trackMsg.text}</div>}
        </section>
      </main>
    </>
  );
}