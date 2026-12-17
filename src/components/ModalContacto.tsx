'use client';
import { useEffect, useState } from 'react';

export default function ModalContacto({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [reloj, setReloj] = useState('');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [asunto, setAsunto] = useState('Solicitud de orientación institucional OCIM');
  const [mensaje, setMensaje] = useState('');
  const [website, setWebsite] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string; folio?: string; sello?: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const tick = () => {
      const txt = new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setReloj('🕒 Sello de envío: ' + txt.charAt(0).toUpperCase() + txt.slice(1));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [open]);

  if (!open) return null;

  async function handleSend() {
    if (nombre.trim().length < 3 || !correo.includes('@') || mensaje.trim().length < 10) {
      setResult({ ok: false, text: 'Completa tu nombre, correo válido y un mensaje de al menos 10 caracteres.' });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, correo, telefono, asunto, mensaje, website })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo enviar.');
      setResult({ ok: true, text: data.message, folio: data.folio, sello: data.selloTiempo });
      setMensaje('');
    } catch (e: unknown) {
      setResult({ ok: false, text: e instanceof Error ? e.message : 'Error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(20,12,18,.65)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#fff', borderTop: '6px solid #6E1437', borderBottom: '4px solid #B58429', borderRadius: 16, maxWidth: 560, width: '100%', padding: 24, position: 'relative', maxHeight: '92vh', overflowY: 'auto' }}>
        <button type="button" onClick={onClose} style={{ position: 'absolute', top: 14, right: 14, background: '#F4F1EE', border: 0, borderRadius: 8, width: 32, height: 32, fontWeight: 800, cursor: 'pointer' }}>✕</button>
        <h3 style={{ margin: '0 0 4px', color: '#4B0B24', fontSize: 20 }}>Contacto Directo · Portal Institucional OCIM</h3>
        <p style={{ margin: '0 0 12px', fontSize: 13, color: '#555' }}>Envía tu mensaje a <strong>ocimchilpancingo@gmail.com</strong> con sello automático de día y hora.</p>
        <div style={{ background: '#F9F1DF', border: '1px solid #B58429', borderRadius: 8, padding: '8px 12px', fontSize: 12.5, fontWeight: 700, color: '#4B0B24', marginBottom: 12 }}>{reloj}</div>
        <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
        <label>Nombre completo *</label><input value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <div className="grid2">
          <div><label>Tu correo *</label><input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} /></div>
          <div><label>Teléfono (opcional)</label><input value={telefono} onChange={(e) => setTelefono(e.target.value)} /></div>
        </div>
        <label>Asunto *</label><input value={asunto} onChange={(e) => setAsunto(e.target.value)} />
        <label>Mensaje *</label><textarea rows={4} value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <button type="button" disabled={loading} onClick={handleSend} className="btn jade">{loading ? 'Enviando...' : '📨 Enviar mensaje al OCIM'}</button>
          <button type="button" onClick={onClose} style={{ background: '#5B5B66', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 9, fontWeight: 700, cursor: 'pointer' }}>Cancelar</button>
        </div>
        {result && (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 9, fontSize: 13.5, fontWeight: 700, background: result.ok ? '#E3F4F0' : '#FBEBEB', color: result.ok ? '#0F6A56' : '#9E2424' }}>
            {result.text}{result.folio && <><br /><strong>Folio:</strong> {result.folio}<br /><strong>Sello:</strong> {result.sello}</>}
          </div>
        )}
      </div>
    </div>
  );
}