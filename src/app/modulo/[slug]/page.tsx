'use client';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import HeaderInstitucional from '@/components/HeaderInstitucional';
import ModalContacto from '@/components/ModalContacto';
import { DICCIONARIO_ACENTOS_ES, sanitizeExternalUrl } from '@/lib/textUtils';

const TITLES: Record<string, [string, string]> = {
  integridad: ['Módulo 01 · Ética e Integridad Pública', 'Promoción de valores institucionales y Código de Ética'],
  capacitacion: ['Módulo 02 · Capacitación Gratuita y Profesionalización', 'Acceso diferenciado para Trabajadores del H. Ayuntamiento y Personal del OCIM'],
  normatividad: ['Módulo 04 · Normatividad y Reglamentos OCIM', 'Reglamento Interior del OCIM, manuales administrativos y marco normativo'],
  evaluacion: ['Módulo 05 · Control Interno y Administración de Riesgos', 'Manual de Administración de Riesgos del OCIM, fiscalización y control preventivo'],
  umed: ['Módulo 06 · Evaluación del Desempeño (Módulo UMED)', 'Seguimiento de POA, Presupuesto basado en Resultados (PbR) y Matriz MIR'],
  validar: ['Validación Oficial de Constancias · OCIM', 'Verificación de autenticidad de constancias emitidas por el OCIM']
};

function normalizarTextoEspanol(val: string): string {
  const particulas = ['de', 'del', 'la', 'las', 'los', 'y', 'e', 'san', 'santa'];
  const limpio = val.trim().replace(/\s+/g, ' ');
  if (!limpio) return '';
  return limpio.split(' ').map((palabra, idx) => {
    if (palabra.length >= 2 && palabra === palabra.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(palabra)) return palabra;
    const lower = palabra.toLowerCase();
    if (idx > 0 && particulas.includes(lower)) return lower;
    if (DICCIONARIO_ACENTOS_ES[lower]) return DICCIONARIO_ACENTOS_ES[lower];
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }).join(' ');
}

const DEPENDENCIAS_AYUNTAMIENTO = [
  'Presidencia Municipal',
  'Secretaría General del Ayuntamiento',
  'Secretaría de Finanzas y Administración',
  'Secretaría de Obras Públicas y Ordenamiento Territorial',
  'Secretaría de Seguridad y Protección Ciudadana',
  'Secretaría de Desarrollo Económico, Comercio y Fomento Turístico',
  'Secretaría de Salud Municipal',
  'Secretaría de Desarrollo Urbano, Recursos Naturales y Ecología',
  'Secretaría de Planeación y Presupuesto',
  'Secretaría de Servicios Públicos Municipales',
  'Secretaría de Bienestar Social',
  'Secretaría de la Mujer',
  'Dirección de Cultura y Artes',
  'Dirección de Gobernación',
  'Dirección de Asuntos Jurídicos',
  'Dirección de Recursos Humanos',
  'Dirección de Adquisiciones',
  'Dirección de Sistemas y Tecnologías de la Información',
  'Dirección de Comunicación Social',
  'Unidad de Transparencia',
  'Órgano de Control Interno Municipal (OCIM)',
  'Otra dependencia o dirección'
];

export default function ModuloPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = String(params?.slug || 'normatividad').toLowerCase();
  const folioParam = searchParams.get('folio') || '';

  const [docsModulo, setDocsModulo] = useState<any[]>([]);
  const [docsTodos, setDocsTodos] = useState<any[]>([]);
  const [verTodosDocs, setVerTodosDocs] = useState(false);
  const [filtroDocs, setFiltroDocs] = useState('');
  const [cursos, setCursos] = useState<any[]>([]);
  const [perfil, setPerfil] = useState<'ayuntamiento' | 'ocim'>('ayuntamiento');
  const [catCurso, setCatCurso] = useState('todos');
  const [pbr, setPbr] = useState<any[]>([]);
  const [contactOpen, setContactOpen] = useState(false);
  const [folioVal, setFolioVal] = useState(folioParam);
  const [resVal, setResVal] = useState<{ valid: boolean; text: string } | null>(null);
  const [selectedCurso, setSelectedCurso] = useState<any>(null);
  const [regNombre, setRegNombre] = useState('');
  const [regNumEmp, setRegNumEmp] = useState('');
  const [regCorreo, setRegCorreo] = useState('');
  const [regDep, setRegDep] = useState('');
  const [regCargo, setRegCargo] = useState('');
  const [regTipoAcceso, setRegTipoAcceso] = useState<'ayuntamiento' | 'ocim'>('ayuntamiento');
  const [regPrivacidad, setRegPrivacidad] = useState(true);
  const [regLoading, setRegLoading] = useState(false);
  const [regResult, setRegResult] = useState<{ ok: boolean; text: string; url?: string } | null>(null);

  useEffect(() => {
    fetch(`/api/public?type=module&view=${encodeURIComponent(slug)}`).then((r) => r.json()).then((data) => {
      setDocsModulo(data.files || []);
      setDocsTodos(data.allFiles || []);
      setCursos(data.courses || []);
      setPbr(data.pbr || []);
    }).catch(() => {});
  }, [slug]);

  useEffect(() => {
    if ((slug === 'capacitacion' || slug === 'validar') && folioParam) verificarFolio(folioParam);
  }, [slug, folioParam]);

  async function verificarFolio(folioOverride?: string) {
    const f = (folioOverride ?? folioVal).trim();
    if (!f) { setResVal({ valid: false, text: 'Ingresa un folio para verificar.' }); return; }
    const r = await fetch(`/api/public?type=validate-cert&folio=${encodeURIComponent(f)}`).then((res) => res.json());
    setResVal(r.valid
      ? { valid: true, text: `✓ CONSTANCIA AUTÉNTICA · Titular: ${r.usuario} · Curso: ${r.curso} · Fecha: ${r.fechaEmision}` }
      : { valid: false, text: `✕ ${r.message || 'Folio no encontrado.'}` });
  }

  async function confirmarRegistroCurso() {
    if (!selectedCurso) return;
    const nNorm = normalizarTextoEspanol(regNombre);
    const dNorm = normalizarTextoEspanol(regDep);
    const cNorm = normalizarTextoEspanol(regCargo);
    setRegNombre(nNorm); setRegDep(dNorm); setRegCargo(cNorm);
    setRegLoading(true); setRegResult(null);
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cursoId: selectedCurso.id, nombre: nNorm, numEmpleado: regNumEmp, correo: regCorreo, dependencia: dNorm, cargo: cNorm, tipoAdscripcion: regTipoAcceso, aceptaPrivacidad: regPrivacidad })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo registrar.');
      const urlFinal = sanitizeExternalUrl(data.courseUrl || selectedCurso.url);
      setRegResult({ ok: true, text: data.message, url: urlFinal });
      window.open(urlFinal, '_blank', 'noopener,noreferrer');
    } catch (err: unknown) {
      setRegResult({ ok: false, text: err instanceof Error ? err.message : 'Error', url: sanitizeExternalUrl(selectedCurso.url) });
    } finally { setRegLoading(false); }
  }

  const cursosVisibles = cursos.filter((c) => (perfil === 'ocim' ? true : !c.requiereOcim)).filter((c) => (catCurso === 'todos' ? true : c.category === catCurso));
  const docsBase = verTodosDocs ? docsTodos : docsModulo;
  const docsFiltrados = filtroDocs.trim() ? docsTodos.filter((d) => `${d.title} ${d.category} ${d.description}`.toLowerCase().includes(filtroDocs.toLowerCase())) : docsBase;
  const [heroTitle, heroSub] = TITLES[slug] || ['Módulo Institucional · OCIM', 'Órgano de Control Interno Municipal · Chilpancingo 2024–2027'];

  return (
    <>
      <HeaderInstitucional>
        <Link href="/">← Portal Principal</Link>
        <Link href="/organigrama" style={{ background: 'var(--dorado)' }}>🏛️ Organigrama</Link>
        <Link href="/modulo/normatividad">📚 Normatividad</Link>
        <Link href="/modulo/capacitacion" style={{ background: 'var(--jade)' }}>🎓 Capacitación</Link>
        <Link href="/denuncias" style={{ background: 'var(--azul)' }}>🛡️ Denuncias</Link>
      </HeaderInstitucional>

      <main className="ocim-main">
        <section style={{ background: 'linear-gradient(135deg,#6E1437,#4B0B24)', color: '#fff', borderRadius: 18, padding: 24, borderBottom: '4px solid var(--dorado)', marginBottom: 20 }}>
          <h1 style={{ margin: '0 0 6px', fontSize: 'clamp(20px,3vw,28px)' }}>{heroTitle}</h1>
          <p style={{ margin: 0, opacity: 0.92, fontSize: 14.5 }}>{heroSub}</p>
        </section>

        {(slug === 'capacitacion' || slug === 'validar') && (
          <div className="card">
            <h2 style={{ margin: '0 0 6px', color: '#4B0B24' }}>🎓 Plataforma de Capacitación Gratuita · Selección de Perfil Institucional</h2>
            <div className="grid2" style={{ margin: '14px 0 18px' }}>
              <button type="button" onClick={() => { setPerfil('ayuntamiento'); if (catCurso === 'ia_ocim') setCatCurso('todos'); }} style={{ border: `2px solid ${perfil === 'ayuntamiento' ? '#0F6A56' : '#DFD8D2'}`, background: perfil === 'ayuntamiento' ? '#EBF8F4' : '#FCFBF9', borderRadius: 14, padding: 16, cursor: 'pointer', textAlign: 'left' }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#0F6A56', textTransform: 'uppercase' }}>Acceso 1 · Trabajadores del H. Ayuntamiento en General</div>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#1E1E24', margin: '4px 0' }}>🏛️ Personal de Secretarías y Direcciones</div>
              </button>
              <button type="button" onClick={() => setPerfil('ocim')} style={{ border: `2px solid ${perfil === 'ocim' ? '#6E1437' : '#DFD8D2'}`, background: perfil === 'ocim' ? '#FDF2F6' : '#FCFBF9', borderRadius: 14, padding: 16, cursor: 'pointer', textAlign: 'left' }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#6E1437', textTransform: 'uppercase' }}>Acceso 2 · Personal Adscrito al OCIM</div>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#1E1E24', margin: '4px 0' }}>🔒 Personal del OCIM (Incluye IA)</div>
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '10px 0 18px' }}>
              {[
                { id: 'todos', label: 'Todos los módulos' },
                { id: 'fiscalizacion', label: '🏛️ Fiscalización' },
                { id: 'transparencia', label: '🔐 Transparencia' },
                { id: 'cursos_generales', label: '🎓 Formación Continua' },
                { id: 'ciberseguridad', label: '🛡️ Ciberseguridad' },
                ...(perfil === 'ocim' ? [{ id: 'ia_ocim', label: '🤖 Inteligencia Artificial (OCIM)' }] : [])
              ].map((pill) => (
                <button key={pill.id} type="button" onClick={() => setCatCurso(pill.id)} style={{ background: catCurso === pill.id ? 'var(--guinda)' : '#EFE9E4', color: catCurso === pill.id ? '#fff' : '#4B0B24', border: '1px solid #DFD8D2', padding: '7px 13px', borderRadius: 99, fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>{pill.label}</button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(315px,1fr))', gap: 15, marginBottom: 22 }}>
              {cursosVisibles.map((c) => {
                const hrefExterno = sanitizeExternalUrl(c.url);
                return (
                  <div key={c.id} style={{ border: '1.5px solid #DFD8D2', borderTop: `4px solid ${c.requiereOcim ? '#6E1437' : '#0F6A56'}`, borderRadius: 12, padding: 16, background: '#FCFBF9', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                    <div>
                      <span style={{ background: c.requiereOcim ? '#FBEBEB' : '#E3F4F0', color: c.requiereOcim ? '#6E1437' : '#0F6A56', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 800 }}>
                        {c.requiereOcim ? `🔒 EXCLUSIVO OCIM · ${c.hours} hrs` : `${c.hours} horas`}
                      </span>
                      <h3 style={{ margin: '8px 0 6px', fontSize: 15.5 }}>{c.title}</h3>
                      <p style={{ margin: '0 0 6px', fontSize: 12.5, color: '#4B0B24', fontWeight: 700 }}>{c.provider}</p>
                      <p style={{ margin: 0, fontSize: 13, color: '#555' }}>{c.description}</p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" onClick={() => { setSelectedCurso(c); setRegResult(null); setRegTipoAcceso(c.requiereOcim || perfil === 'ocim' ? 'ocim' : 'ayuntamiento'); }} className={`btn ${c.requiereOcim ? '' : 'jade'}`} style={{ flex: 1, justifyContent: 'center' }}>📝 Registrarme e Ir</button>
                      <a href={hrefExterno} target="_blank" rel="noopener noreferrer" className="btn gold">🌐 Abrir enlace</a>
                    </div>
                  </div>
                );
              })}
            </div>

            <hr style={{ border: 0, borderTop: '1.5px solid var(--line)', margin: '20px 0' }} />
            <h3 style={{ marginTop: 0, color: '#4B0B24' }}>🔍 Validador Oficial de Constancias Emitidas por el OCIM</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', maxWidth: 540 }}>
              <input value={folioVal} onChange={(e) => setFolioVal(e.target.value)} placeholder="Ej. OCIM-CAP-2026-XXXXXXXX" style={{ flex: 1 }} />
              <button type="button" className="btn jade" onClick={() => verificarFolio()}>Verificar Folio</button>
            </div>
            {resVal && <div style={{ marginTop: 12, fontWeight: 700, color: resVal.valid ? '#0F6A56' : '#9E2424' }}>{resVal.text}</div>}
          </div>
        )}

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <h2 style={{ margin: 0, color: '#4B0B24', fontSize: 20 }}>📚 Documentos y Normatividad Institucional OCIM</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input value={filtroDocs} onChange={(e) => setFiltroDocs(e.target.value)} placeholder="🔍 Buscar documento..." style={{ minWidth: 220, width: 'auto' }} />
              <button type="button" onClick={() => setVerTodosDocs(true)} className="btn azul">Ver todos ({docsTodos.length})</button>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 14 }}>
            {docsFiltrados.map((d) => (
              <div key={d.id} style={{ border: '1.5px solid #DFD8D2', borderTop: '4px solid #6E1437', borderRadius: 12, padding: 16, background: '#FCFBF9', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <span style={{ background: '#EFE9E4', color: '#4B0B24', padding: '3px 8px', borderRadius: 6, fontSize: 11.5, fontWeight: 700 }}>{d.category} · {d.year}</span>
                  <h3 style={{ margin: '8px 0 6px', fontSize: 15.5 }}>{d.title}</h3>
                  <p style={{ margin: 0, color: '#555', fontSize: 13 }}>{d.description}</p>
                </div>
                <div style={{ paddingTop: 8, borderTop: '1px solid #EAE3DD' }}>
                  {d.url ? <a href={sanitizeExternalUrl(d.url)} target="_blank" rel="noopener noreferrer" className="btn">📄 Abrir / Descargar</a>
                    : <span style={{ display: 'inline-block', background: '#F9F1DF', color: '#6E1437', border: '1px solid #B58429', padding: '6px 11px', borderRadius: 8, fontWeight: 700, fontSize: 12 }}>✓ Ficha Normativa Registrada ({d.year})</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {(slug === 'umed' || slug === 'evaluacion') && (
          <div className="card">
            <h2 style={{ marginTop: 0, color: '#4B0B24' }}>📊 Indicadores · Módulo UMED (POA / PbR / MIR)</h2>
            <table>
              <thead><tr><th>Año</th><th>Programa</th><th>Componente</th><th>Indicador</th><th>Meta</th><th>Avance</th><th>%</th><th>Estatus</th></tr></thead>
              <tbody>
                {pbr.length ? pbr.map((p) => (
                  <tr key={p.id}><td>{p.anio}</td><td>{p.programa}</td><td>{p.componente}</td><td>{p.indicador}</td><td>{p.metaProgramada}</td><td>{p.avanceAlcanzado}</td><td><strong>{p.pctAvance}%</strong></td><td>{p.estatus}</td></tr>
                )) : <tr><td colSpan={8}>No hay indicadores registrados aún en el Módulo UMED.</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ background: '#fff', border: '1.5px solid #B58429', borderRadius: 16, padding: '20px 24px', marginTop: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div><h3 style={{ margin: '0 0 4px', color: '#4B0B24' }}>¿Necesitas orientación institucional?</h3><p style={{ margin: 0, fontSize: 14 }}>Contacto OCIM: <strong>ocimchilpancingo@gmail.com</strong></p></div>
          <button type="button" onClick={() => setContactOpen(true)} style={{ background: '#4B0B24', color: '#fff', border: 0, borderBottom: '3px solid #B58429', padding: '12px 20px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>✉️ Contactar al OCIM</button>
        </div>
      </main>

      {selectedCurso && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(20,12,18,.68)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ background: '#fff', borderTop: '6px solid #0F6A56', borderBottom: '4px solid #B58429', borderRadius: 16, maxWidth: 580, width: '100%', padding: 24, position: 'relative', maxHeight: '94vh', overflowY: 'auto' }}>
            <button type="button" onClick={() => setSelectedCurso(null)} style={{ position: 'absolute', top: 14, right: 14, background: '#F4F1EE', border: 0, borderRadius: 8, width: 32, height: 32, fontWeight: 800, cursor: 'pointer' }}>✕</button>
            <h3 style={{ margin: '0 0 4px', color: '#0F6A56' }}>Registro Institucional de Capacitación · OCIM</h3>
            <p style={{ background: '#F9F1DF', padding: '8px 10px', borderRadius: 8, fontWeight: 700, fontSize: 13 }}>Curso: {selectedCurso.title}</p>
            <label>Nombre completo y apellidos *</label>
            <input value={regNombre} onChange={(e) => setRegNombre(e.target.value)} onBlur={() => setRegNombre(normalizarTextoEspanol(regNombre))} />
            <div className="grid2">
              <div><label>Número de Empleado *</label><input value={regNumEmp} onChange={(e) => setRegNumEmp(e.target.value.toUpperCase())} /></div>
              <div><label>Correo (opcional)</label><input type="email" value={regCorreo} onChange={(e) => setRegCorreo(e.target.value.toLowerCase())} /></div>
            </div>
            <label>Secretaría o Dirección *</label>
{regTipoAcceso === 'ocim' ? (
  <input
    value="Órgano de Control Interno Municipal (OCIM)"
    readOnly
    style={{ background: '#F4F1EE', color: '#4B0B24', fontWeight: 700 }}
  />
) : (
  <select
    value={regDep}
    onChange={(e) => setRegDep(e.target.value)}
    style={{ width: '100%' }}
  >
    <option value="">— Selecciona tu Secretaría o Dirección —</option>
    {DEPENDENCIAS_AYUNTAMIENTO.map((dep) => (
      <option key={dep} value={dep}>{dep}</option>
    ))}
  </select>
)}
            <label>Cargo *</label><input value={regCargo} onChange={(e) => setRegCargo(e.target.value)} onBlur={() => setRegCargo(normalizarTextoEspanol(regCargo))} />
            <div style={{ marginTop: 10 }}>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="radio" checked={regTipoAcceso === 'ayuntamiento'} onChange={() => setRegTipoAcceso('ayuntamiento')} style={{ width: 'auto' }} /> Trabajador(a) del H. Ayuntamiento en general</label>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="radio" checked={regTipoAcceso === 'ocim'} onChange={() => setRegTipoAcceso('ocim')} style={{ width: 'auto' }} /> Personal adscrito al OCIM</label>
            </div>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10 }}><input type="checkbox" checked={regPrivacidad} onChange={(e) => setRegPrivacidad(e.target.checked)} style={{ width: 'auto' }} /> Acepto el aviso de confidencialidad y protección de datos personales.</label>
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button type="button" disabled={regLoading} onClick={confirmarRegistroCurso} className="btn jade">{regLoading ? 'Registrando...' : '✓ Confirmar e Ir al Curso'}</button>
              <button type="button" onClick={() => setSelectedCurso(null)} style={{ background: '#5B5B66', color: '#fff', border: 0, padding: '10px 16px', borderRadius: 9, fontWeight: 700, cursor: 'pointer' }}>Cancelar</button>
            </div>
            {regResult && (
              <div style={{ marginTop: 12, padding: 12, borderRadius: 9, fontWeight: 700, background: regResult.ok ? '#E3F4F0' : '#FBEBEB', color: regResult.ok ? '#0F6A56' : '#9E2424' }}>
                {regResult.text}
                {regResult.url && <div style={{ marginTop: 10 }}><a href={regResult.url} target="_blank" rel="noopener noreferrer" className="btn jade">🌐 Abrir Plataforma Ahora →</a></div>}
              </div>
            )}
          </div>
        </div>
      )}
      <ModalContacto open={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  );
}