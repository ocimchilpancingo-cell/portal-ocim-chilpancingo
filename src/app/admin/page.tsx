'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import HeaderInstitucional from '@/components/HeaderInstitucional';

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [email, setEmail] = useState('ocimchilpancingo@gmail.com');
  const [code, setCode] = useState('');
  const [otpMsg, setOtpMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [loadingOtp, setLoadingOtp] = useState(false);
  const [tab, setTab] = useState('tabSolicitudes');
  const [dash, setDash] = useState<any>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [reqEdit, setReqEdit] = useState<any>(null);
  const [cursoForm, setCursoForm] = useState<any>({ id: '', title: '', provider: '', mode: 'Curso Gratuito en Línea', hours: 20, category: 'fiscalizacion', audience: 'Todos', url: '', description: '', requiereOcim: false, published: true });
  const [docForm, setDocForm] = useState<any>({ editId: '', module: 'normatividad', category: 'Normatividad OCIM', title: '', year: 2026, description: '', externalUrl: '', fileName: '', base64DataUrl: '' });
  const [certForm, setCertForm] = useState<any>({ cursante: '', curso: '', horas: 20, fechaTexto: 'Chilpancingo de los Bravo, Guerrero · 2026', firmante1Nombre: '', firmante1Cargo: '', firmante2Nombre: '', firmante2Cargo: '' });
  const [orgForm, setOrgForm] = useState<any>({ id: '', nivel: 2, orden: 1, area: '', puesto: '', titular: '', funciones: '' });
  const [pbrForm, setPbrForm] = useState<any>({ id: '', anio: 2026, programa: '', componente: '', indicador: '', unidad: 'Porcentaje', metaProgramada: 100, avanceAlcanzado: 75, estatus: 'En proceso' });
  const [personalForm, setPersonalForm] = useState<any>({ numEmpleado: '', nombre: '', puesto: '', correo: '', activo: true });

  async function loadDashboard() {
    const res = await fetch('/api/admin/dashboard');
    if (!res.ok) { setAuthenticated(false); return; }
    const d = await res.json();
    setDash(d); setAuthenticated(true);
    if (d.certConfig) setCertForm((p: any) => ({ ...p, ...d.certConfig }));
  }

  useEffect(() => { loadDashboard(); }, []);

  async function requestOtp() {
    setLoadingOtp(true); setOtpMsg(null);
    try {
      const res = await fetch('/api/auth/request-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      const r = await res.json();
      if (!res.ok) throw new Error(r.error);
      setOtpMsg({ ok: true, text: r.message });
    } catch (e: unknown) { setOtpMsg({ ok: false, text: e instanceof Error ? e.message : 'Error' }); }
    finally { setLoadingOtp(false); }
  }

  async function verifyOtp() {
    setLoadingOtp(true); setOtpMsg(null);
    try {
      const res = await fetch('/api/auth/verify-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, code }) });
      const r = await res.json();
      if (!res.ok) throw new Error(r.error);
      await loadDashboard();
    } catch (e: unknown) { setOtpMsg({ ok: false, text: e instanceof Error ? e.message : 'Error' }); }
    finally { setLoadingOtp(false); }
  }

  async function runAdminAction(action: string, payload: any, after?: (r: any) => void) {
    setStatusMsg('Procesando...');
    const res = await fetch('/api/admin/action', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, payload }) });
    const r = await res.json();
    if (!res.ok) { setStatusMsg('Error: ' + r.error); return; }
    setStatusMsg(r.message || 'Completado.');
    if (after) after(r);
    await loadDashboard();
  }

  function handleFileRead(file: File | undefined, cb: (b64: string, name: string) => void) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => cb(String(ev.target?.result || ''), file.name);
    reader.readAsDataURL(file);
  }

  return (
    <>
      <HeaderInstitucional>
        <Link href="/">← Portal Principal</Link>
        {authenticated && <button type="button" onClick={async () => { await fetch('/api/auth/verify-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'logout' }) }); setAuthenticated(false); }} style={{ background: '#9E2424' }}>Cerrar Sesión</button>}
      </HeaderInstitucional>
      <main className="ocim-main">
        {!authenticated ? (
          <div className="card" style={{ maxWidth: 500, margin: '28px auto' }}>
            <h2 style={{ color: '#6E1437', marginTop: 0 }}>🔐 Acceso Exclusivo Administrador · OCIM</h2>
            <label>Correo Administrador *</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="button" disabled={loadingOtp} onClick={requestOtp} className="btn" style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}>Enviar código OTP a mi correo</button>
            {otpMsg && <div style={{ marginTop: 10, padding: 10, borderRadius: 8, fontWeight: 700, background: otpMsg.ok ? '#E3F4F0' : '#FBEBEB' }}>{otpMsg.text}</div>}
            <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #DFD8D2' }}>
              <label>Código de 6 dígitos *</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} placeholder="000000" />
                <button type="button" disabled={loadingOtp} onClick={verifyOtp} className="btn jade">Entrar</button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {statusMsg && <div style={{ background: '#F9F1DF', border: '1.5px solid #B58429', padding: 12, borderRadius: 10, fontWeight: 700, marginBottom: 12 }}>{statusMsg}</div>}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {[
                ['tabSolicitudes', '🛡️ Quejas y Mensajes'],
                ['tabCursos', '🎓 Cursos'],
                ['tabPersonalOcim', '👥 Personal OCIM'],
                ['tabDocs', '📚 Documentos'],
                ['tabConstancias', '🏅 Constancias'],
                ['tabOrganigrama', '🏛️ Organigrama'],
                ['tabUmed', '📊 UMED'],
                ['tabBranding', '🖼️ Logos/Firmas'],
                ['tabConfig', '📜 Bitácora']
              ].map(([id, label]) => (
                <button key={id} type="button" onClick={() => setTab(id)} style={{ background: tab === id ? 'var(--guinda)' : '#EFE9E4', color: tab === id ? '#fff' : '#4B0B24', border: 0, padding: '9px 13px', borderRadius: 9, fontWeight: 700, cursor: 'pointer' }}>{label}</button>
              ))}
            </div>

            {tab === 'tabSolicitudes' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>🛡️ Denuncias Anónimas Recibidas</h3>
                {reqEdit && (
                  <div style={{ background: '#F9F1DF', padding: 14, borderRadius: 10, marginBottom: 14 }}>
                    <strong>Atendiendo: {reqEdit.folio}</strong>
                    <p style={{ whiteSpace: 'pre-wrap' }}>{reqEdit.descripcion}</p>
                    <select value={reqEdit.estatus} onChange={(e) => setReqEdit({ ...reqEdit, estatus: e.target.value })}>
                      <option>Recibida</option><option>En análisis</option><option>En investigación</option><option>Concluida</option><option>Archivada</option>
                    </select>
                    <textarea rows={2} placeholder="Notas internas" value={reqEdit.notasInternas || ''} onChange={(e) => setReqEdit({ ...reqEdit, notasInternas: e.target.value })} style={{ marginTop: 8 }} />
                    <button type="button" className="btn jade" style={{ marginTop: 8 }} onClick={() => runAdminAction('updateRequest', reqEdit, () => setReqEdit(null))}>Guardar</button>
                  </div>
                )}
                <table>
                  <thead><tr><th>Folio</th><th>Fecha</th><th>Tipo</th><th>Estatus</th><th>Acción</th></tr></thead>
                  <tbody>{(dash?.requests || []).map((r: any) => <tr key={r.folio}><td><strong>{r.folio}</strong></td><td>{r.fecha}</td><td>{r.tipo}</td><td>{r.estatus}</td><td><button type="button" className="btn jade sm" onClick={() => setReqEdit(r)}>Ver / Atender</button></td></tr>)}</tbody>
                </table>
                <h3 style={{ marginTop: 22 }}>✉️ Mensajes de Contacto Guardados</h3>
                <table>
                  <thead><tr><th>Folio</th><th>Fecha</th><th>Remitente</th><th>Asunto y Mensaje</th><th>Acción</th></tr></thead>
                  <tbody>{(dash?.contacts || []).map((c: any) => <tr key={c.folio}><td><strong>{c.folio}</strong></td><td>{c.fecha}</td><td>{c.nombre}<br />{c.correo}</td><td><strong>{c.asunto}</strong><br />{c.mensaje}</td><td><button type="button" className="btn jade sm" onClick={() => runAdminAction('updateContact', { folio: c.folio, estatus: 'Atendido' })}>Atendido</button></td></tr>)}</tbody>
                </table>
              </div>
            )}

            {tab === 'tabCursos' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>🎓 Agregar / Editar Curso</h3>
                <div className="grid3">
                  <div><label>Título *</label><input value={cursoForm.title} onChange={(e) => setCursoForm({ ...cursoForm, title: e.target.value })} /></div>
                  <div><label>Institución *</label><input value={cursoForm.provider} onChange={(e) => setCursoForm({ ...cursoForm, provider: e.target.value })} /></div>
                  <div><label>URL Oficial *</label><input value={cursoForm.url} onChange={(e) => setCursoForm({ ...cursoForm, url: e.target.value })} /></div>
                </div>
                <button type="button" className="btn jade" style={{ marginTop: 10 }} onClick={() => runAdminAction('saveCourse', cursoForm)}>💾 Guardar Curso</button>
                <table>
                  <thead><tr><th>Título</th><th>Institución</th><th>Enlace</th><th>Acción</th></tr></thead>
                  <tbody>{(dash?.courses || []).map((c: any) => <tr key={c.id}><td>{c.title}</td><td>{c.provider}</td><td><a href={c.url} target="_blank" rel="noopener noreferrer">Abrir</a></td><td><button type="button" className="btn gold sm" onClick={() => setCursoForm(c)}>Editar</button> <button type="button" className="btn danger sm" onClick={() => runAdminAction('deleteCourse', { id: c.id })}>Eliminar</button></td></tr>)}</tbody>
                </table>
              </div>
            )}

            {tab === 'tabPersonalOcim' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>👥 Padrón Oficial de Personal OCIM (Acceso a cursos de IA)</h3>
                <div className="grid2">
                  <div><label>Número de Empleado *</label><input value={personalForm.numEmpleado} onChange={(e) => setPersonalForm({ ...personalForm, numEmpleado: e.target.value.toUpperCase() })} placeholder="Ej. OCIM-001" /></div>
                  <div><label>Nombre Completo *</label><input value={personalForm.nombre} onChange={(e) => setPersonalForm({ ...personalForm, nombre: e.target.value })} placeholder="Nombre y apellidos" /></div>
                  <div><label>Puesto</label><input value={personalForm.puesto} onChange={(e) => setPersonalForm({ ...personalForm, puesto: e.target.value })} placeholder="Ej. Auditor(a) / Auxiliar" /></div>
                  <div><label>Correo (opcional)</label><input type="email" value={personalForm.correo} onChange={(e) => setPersonalForm({ ...personalForm, correo: e.target.value.toLowerCase() })} placeholder="correo@dominio.gob.mx" /></div>
                </div>
                <button type="button" className="btn jade" style={{ marginTop: 10 }} onClick={() => runAdminAction('savePersonalOcim', personalForm, () => setPersonalForm({ numEmpleado: '', nombre: '', puesto: '', correo: '', activo: true }))}>
                  💾 Agregar / Actualizar en Padrón
                </button>
                <table style={{ marginTop: 16 }}>
                  <thead><tr><th>No. Empleado</th><th>Nombre</th><th>Puesto</th><th>Correo</th><th>Acción</th></tr></thead>
                  <tbody>
                    {(dash?.personalOcim || []).map((p: any) => (
                      <tr key={p.id}>
                        <td><strong>{p.numEmpleado}</strong></td>
                        <td>{p.nombre}</td>
                        <td>{p.puesto}</td>
                        <td>{p.correo}</td>
                        <td>
                          <button type="button" className="btn gold sm" onClick={() => setPersonalForm(p)}>Editar</button>{' '}
                          <button type="button" className="btn danger sm" onClick={() => runAdminAction('deletePersonalOcim', { id: p.id })}>Eliminar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'tabDocs' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>📚 Publicar Documento</h3>
                <div className="grid2">
                  <div><label>Título *</label><input value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} /></div>
                  <div><label>Subir PDF</label><input type="file" onChange={(e) => handleFileRead(e.target.files?.[0], (b64, name) => setDocForm({ ...docForm, base64DataUrl: b64, fileName: name }))} /></div>
                </div>
                <button type="button" className="btn jade" style={{ marginTop: 10 }} onClick={() => runAdminAction('saveDocument', docForm)}>💾 Publicar</button>
                <table>
                  <thead><tr><th>Título</th><th>Año</th><th>Acción</th></tr></thead>
                  <tbody>{(dash?.files || []).map((f: any) => <tr key={f.id}><td>{f.title}</td><td>{f.year}</td><td><button type="button" className="btn danger sm" onClick={() => runAdminAction('deleteDocument', { id: f.id })}>Eliminar</button></td></tr>)}</tbody>
                </table>
              </div>
            )}

            {tab === 'tabConstancias' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>🏅 Emitir Constancia con QR</h3>
                <div className="grid2">
                  <div><label>Cursante *</label><input value={certForm.cursante} onChange={(e) => setCertForm({ ...certForm, cursante: e.target.value })} /></div>
                  <div><label>Curso *</label><input value={certForm.curso} onChange={(e) => setCertForm({ ...certForm, curso: e.target.value })} /></div>
                </div>
                <button type="button" className="btn jade" style={{ marginTop: 10 }} onClick={() => runAdminAction('issueCertificate', certForm, (r) => window.open(r.printUrl, '_blank'))}>🏅 Generar Constancia</button>
                <table>
                  <thead><tr><th>Folio</th><th>Cursante</th><th>Curso</th><th>Ver</th></tr></thead>
                  <tbody>{(dash?.certs || []).map((c: any) => <tr key={c.folio}><td>{c.folio}</td><td>{c.cursante}</td><td>{c.curso}</td><td><a href={c.url} target="_blank" rel="noopener noreferrer">Abrir PDF</a></td></tr>)}</tbody>
                </table>
              </div>
            )}

            {tab === 'tabOrganigrama' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>🏛️ Organigrama</h3>
                <div className="grid3">
                  <div><label>Área</label><input value={orgForm.area} onChange={(e) => setOrgForm({ ...orgForm, area: e.target.value })} /></div>
                  <div><label>Puesto</label><input value={orgForm.puesto} onChange={(e) => setOrgForm({ ...orgForm, puesto: e.target.value })} /></div>
                  <div><label>Titular</label><input value={orgForm.titular} onChange={(e) => setOrgForm({ ...orgForm, titular: e.target.value })} /></div>
                </div>
                <button type="button" className="btn jade" style={{ marginTop: 10 }} onClick={() => runAdminAction('saveOrgNode', orgForm)}>💾 Guardar Puesto</button>
                <table>
                  <thead><tr><th>Área</th><th>Puesto</th><th>Titular</th><th>Acción</th></tr></thead>
                  <tbody>{(dash?.orgNodes || []).map((n: any) => <tr key={n.id}><td>{n.area}</td><td>{n.puesto}</td><td>{n.titular}</td><td><button type="button" className="btn danger sm" onClick={() => runAdminAction('deleteOrgNode', { id: n.id })}>Eliminar</button></td></tr>)}</tbody>
                </table>
              </div>
            )}

            {tab === 'tabUmed' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>📊 Indicadores UMED</h3>
                <div className="grid3">
                  <div><label>Programa</label><input value={pbrForm.programa} onChange={(e) => setPbrForm({ ...pbrForm, programa: e.target.value })} /></div>
                  <div><label>Indicador</label><input value={pbrForm.indicador} onChange={(e) => setPbrForm({ ...pbrForm, indicador: e.target.value })} /></div>
                  <div><label>Avance</label><input type="number" value={pbrForm.avanceAlcanzado} onChange={(e) => setPbrForm({ ...pbrForm, avanceAlcanzado: e.target.value })} /></div>
                </div>
                <button type="button" className="btn jade" style={{ marginTop: 10 }} onClick={() => runAdminAction('savePbr', pbrForm)}>💾 Guardar</button>
              </div>
            )}

            {tab === 'tabBranding' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>🖼️ Subir Logos Oficiales, Fondo Palacio y Firmas</h3>
                <div className="grid3">
                  {[['ayto', 'Logo Ayuntamiento'], ['ocim', 'Logo OCIM'], ['palacio', 'Fondo Palacio Municipal'], ['firma1', 'Firma 1'], ['firma2', 'Firma 2']].map(([type, label]) => (
                    <div key={type} style={{ border: '1.5px solid var(--dorado)', borderRadius: 12, padding: 14 }}>
                      <strong>{label}</strong>
                      <input type="file" accept="image/png,image/jpeg" style={{ marginTop: 8 }} onChange={(e) => handleFileRead(e.target.files?.[0], (b64) => runAdminAction('uploadBranding', { assetType: type, base64DataUrl: b64 }))} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'tabConfig' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>📜 Bitácora de Actividad</h3>
                <table>
                  <thead><tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Detalle</th></tr></thead>
                  <tbody>{(dash?.logs || []).map((l: any, i: number) => <tr key={i}><td>{l.fecha}</td><td>{l.usuario}</td><td>{l.accion}</td><td>{l.detalle}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </>
  );
}