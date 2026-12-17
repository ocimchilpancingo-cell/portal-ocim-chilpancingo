import fs from 'fs';
import path from 'path';

const pages = {
  'src/app/page.tsx': `'use client';
import { useState } from 'react';
import Link from 'next/link';
import HeaderInstitucional, { BrandingData } from '@/components/HeaderInstitucional';
import ModalContacto from '@/components/ModalContacto';

export default function HomePage() {
  const [brand, setBrand] = useState<BrandingData | null>(null);
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <>
      <HeaderInstitucional onBrandingLoaded={setBrand}>
        <Link href="/organigrama" style={{ background: 'var(--dorado)' }}>🏛️ Organigrama</Link>
        <Link href="/modulo/normatividad">📚 Normatividad OCIM</Link>
        <Link href="/denuncias" style={{ background: 'var(--azul)' }}>🛡️ Quejas y Denuncias</Link>
        <Link href="/admin" style={{ background: '#3B3F46' }}>⚙️ Admin</Link>
      </HeaderInstitucional>

      <main className="ocim-main">
        <section style={{ background: 'linear-gradient(135deg,#6E1437 0%,#4B0B24 100%)', color: '#fff', borderRadius: 20, padding: 30, borderBottom: '5px solid var(--dorado)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'center' }}>
          <div>
            <span style={{ display: 'inline-block', background: 'rgba(255,255,255,.14)', border: '1px solid rgba(255,255,255,.28)', padding: '4px 12px', borderRadius: 99, fontSize: 12, fontWeight: 700, marginBottom: 10 }}>H. Ayuntamiento de Chilpancingo de los Bravo · 2024–2027</span>
            <h1 style={{ margin: '0 0 10px', fontSize: 'clamp(22px,3.2vw,33px)', lineHeight: 1.18 }}>Portal Institucional del Órgano de Control Interno Municipal (OCIM)</h1>
            <p style={{ margin: '0 0 18px', opacity: 0.93, fontSize: 15 }}>Plataforma oficial de integridad pública, normatividad institucional, control interno, evaluación del desempeño (Módulo UMED), capacitación y atención ciudadana.</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link className="btn gold" href="/denuncias">🛡️ Presentar Queja o Denuncia</Link>
              <Link className="btn" style={{ background: '#fff', color: '#4B0B24' }} href="/organigrama">🏛️ Ver Organigrama OCIM</Link>
              <Link className="btn" style={{ background: '#fff', color: '#4B0B24' }} href="/modulo/normatividad">📄 Documentos y Reglamentos</Link>
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,.12)', border: '1.5px solid rgba(255,255,255,.28)', borderRadius: 16, padding: 16, textAlign: 'center' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ background: '#fff', borderRadius: 14, padding: '14px 10px', borderBottom: '4px solid #B58429', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 130 }}>
                {brand?.logoAytoUrl && <img src={brand.logoAytoUrl} alt="Chilpancingo" style={{ maxHeight: 78, maxWidth: '100%', objectFit: 'contain', marginBottom: 6 }} />}
                <strong style={{ color: '#6E1437', fontSize: 13 }}>CHILPANCINGO</strong>
                <span style={{ color: '#444', fontSize: 11.5, fontWeight: 600 }}>Administración 2024–2027</span>
              </div>
              <div style={{ background: '#fff', borderRadius: 14, padding: '14px 10px', borderBottom: '4px solid #B58429', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 130 }}>
                {brand?.logoOcimUrl && <img src={brand.logoOcimUrl} alt="OCIM" style={{ maxHeight: 78, maxWidth: '100%', objectFit: 'contain', marginBottom: 6 }} />}
                <strong style={{ color: '#6E1437', fontSize: 13 }}>OCIM</strong>
                <span style={{ color: '#444', fontSize: 11.5, fontWeight: 600 }}>Órgano de Control Interno</span>
              </div>
            </div>
            <div style={{ marginTop: 10, color: '#F9E0A2', fontWeight: 700, fontSize: 13 }}>Chilpancingo de los Bravo, Guerrero</div>
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(310px,1fr))', gap: 18, marginTop: 24 }}>
          {[
            { num: 'Módulo 01 · Prevención', title: 'Ética e Integridad Pública', desc: 'Código de Ética, reglas de integridad, prevención de conflictos de interés y cultura de legalidad municipal.', href: '/modulo/integridad', btn: 'Ingresar al módulo →', color: '#6E1437' },
            { num: 'Módulo 02 · Profesionalización', title: 'Capacitación y Constancias', desc: 'Catálogo de cursos gratuitos en línea con ligas oficiales vigentes y validación de constancias con folio único.', href: '/modulo/capacitacion', btn: 'Ingresar al módulo →', color: '#6E1437' },
            { num: 'Módulo 03 · Atención Ciudadana', title: 'Quejas, Denuncias y Seguimiento', desc: 'Canal confidencial de recepción de denuncias administrativas con generación inmediata de folio y clave de rastreo.', href: '/denuncias', btn: 'Ingresar al módulo →', color: '#1A4B7C' },
            { num: 'Módulo 04 · Marco Jurídico', title: 'Normatividad y Reglamentos OCIM', desc: 'Reglamento Interior del OCIM, manuales de organización, procedimientos administrativos y disposiciones vigentes.', href: '/modulo/normatividad', btn: 'Consultar documentos →', color: '#6E1437' },
            { num: 'Módulo 05 · Fiscalización y MICI', title: 'Control Interno y Administración de Riesgos', desc: 'Manual de Administración de Riesgos del OCIM, Programa Anual de Auditoría (PAACE) y control preventivo.', href: '/modulo/evaluacion', btn: 'Consultar módulo →', color: '#0F6A56' },
            { num: 'Módulo 06 · Módulo Interno OCIM', title: 'Evaluación del Desempeño (Módulo UMED)', desc: 'Seguimiento de indicadores del Programa Operativo Anual (POA), Presupuesto basado en Resultados (PbR) y Matriz MIR.', href: '/modulo/umed', btn: 'Ingresar al Módulo UMED →', color: '#B58429' }
          ].map((m) => (
            <div key={m.href} style={{ background: 'rgba(255,255,255,.97)', border: '1.5px solid var(--line)', borderTop: \`5px solid \${m.color}\`, borderRadius: 16, padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--dorado)', textTransform: 'uppercase' }}>{m.num}</span>
                <h3 style={{ margin: '6px 0 8px', color: 'var(--guinda-dark)', fontSize: 18 }}>{m.title}</h3>
                <p style={{ margin: '0 0 16px', color: 'var(--muted)', fontSize: 14 }}>{m.desc}</p>
              </div>
              <Link href={m.href} className="btn" style={{ background: m.color, alignSelf: 'flex-start' }}>{m.btn}</Link>
            </div>
          ))}
        </section>

        <div style={{ background: '#fff', border: '1.5px solid #B58429', borderRadius: 16, padding: '20px 24px', marginTop: 26, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h3 style={{ margin: '0 0 4px', color: '#4B0B24', fontSize: 18 }}>¿Necesitas orientación institucional?</h3>
            <p style={{ margin: 0, color: '#4A4A55', fontSize: 14 }}>Contacto directo OCIM: <strong>ocimchilpancingo@gmail.com</strong> · Tel. 747 137 8586 ext. 1003</p>
          </div>
          <button type="button" onClick={() => setContactOpen(true)} style={{ background: '#4B0B24', color: '#fff', border: 0, borderBottom: '3px solid #B58429', padding: '12px 20px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>✉️ Contactar al OCIM</button>
        </div>
      </main>
      <ModalContacto open={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  );
}`,

  'src/app/modulo/[slug]/page.tsx': `'use client';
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
  const limpio = val.trim().replace(/\\s+/g, ' ');
  if (!limpio) return '';
  return limpio.split(' ').map((palabra, idx) => {
    if (palabra.length >= 2 && palabra === palabra.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(palabra)) return palabra;
    const lower = palabra.toLowerCase();
    if (idx > 0 && particulas.includes(lower)) return lower;
    if (DICCIONARIO_ACENTOS_ES[lower]) return DICCIONARIO_ACENTOS_ES[lower];
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }).join(' ');
}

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
    fetch(\`/api/public?type=module&view=\${encodeURIComponent(slug)}\`).then((r) => r.json()).then((data) => {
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
    const r = await fetch(\`/api/public?type=validate-cert&folio=\${encodeURIComponent(f)}\`).then((res) => res.json());
    setResVal(r.valid
      ? { valid: true, text: \`✓ CONSTANCIA AUTÉNTICA · Titular: \${r.usuario} · Curso: \${r.curso} · Fecha: \${r.fechaEmision}\` }
      : { valid: false, text: \`✕ \${r.message || 'Folio no encontrado.'}\` });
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
  const docsFiltrados = filtroDocs.trim() ? docsTodos.filter((d) => \`\${d.title} \${d.category} \${d.description}\`.toLowerCase().includes(filtroDocs.toLowerCase())) : docsBase;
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
              <button type="button" onClick={() => { setPerfil('ayuntamiento'); if (catCurso === 'ia_ocim') setCatCurso('todos'); }} style={{ border: \`2px solid \${perfil === 'ayuntamiento' ? '#0F6A56' : '#DFD8D2'}\`, background: perfil === 'ayuntamiento' ? '#EBF8F4' : '#FCFBF9', borderRadius: 14, padding: 16, cursor: 'pointer', textAlign: 'left' }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#0F6A56', textTransform: 'uppercase' }}>Acceso 1 · Trabajadores del H. Ayuntamiento en General</div>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#1E1E24', margin: '4px 0' }}>🏛️ Personal de Secretarías y Direcciones</div>
              </button>
              <button type="button" onClick={() => setPerfil('ocim')} style={{ border: \`2px solid \${perfil === 'ocim' ? '#6E1437' : '#DFD8D2'}\`, background: perfil === 'ocim' ? '#FDF2F6' : '#FCFBF9', borderRadius: 14, padding: 16, cursor: 'pointer', textAlign: 'left' }}>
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
                  <div key={c.id} style={{ border: '1.5px solid #DFD8D2', borderTop: \`4px solid \${c.requiereOcim ? '#6E1437' : '#0F6A56'}\`, borderRadius: 12, padding: 16, background: '#FCFBF9', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
                    <div>
                      <span style={{ background: c.requiereOcim ? '#FBEBEB' : '#E3F4F0', color: c.requiereOcim ? '#6E1437' : '#0F6A56', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 800 }}>
                        {c.requiereOcim ? \`🔒 EXCLUSIVO OCIM · \${c.hours} hrs\` : \`\${c.hours} horas\`}
                      </span>
                      <h3 style={{ margin: '8px 0 6px', fontSize: 15.5 }}>{c.title}</h3>
                      <p style={{ margin: '0 0 6px', fontSize: 12.5, color: '#4B0B24', fontWeight: 700 }}>{c.provider}</p>
                      <p style={{ margin: 0, fontSize: 13, color: '#555' }}>{c.description}</p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" onClick={() => { setSelectedCurso(c); setRegResult(null); setRegTipoAcceso(c.requiereOcim || perfil === 'ocim' ? 'ocim' : 'ayuntamiento'); }} className={\`btn \${c.requiereOcim ? '' : 'jade'}\`} style={{ flex: 1, justifyContent: 'center' }}>📝 Registrarme e Ir</button>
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
            <label>Dependencia *</label><input value={regDep} onChange={(e) => setRegDep(e.target.value)} onBlur={() => setRegDep(normalizarTextoEspanol(regDep))} />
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
}`,

  'src/app/denuncias/page.tsx': `'use client';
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
      setOutMsg({ ok: true, text: \`\${r.message}\\nFolio: \${r.folio}\\nClave privada: \${r.trackingKey}\\nGuarda ambos datos.\` });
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
        ? { ok: true, text: \`Folio: \${r.folio}\\nRecibida: \${r.received}\\nTipo: \${r.type}\\nEstatus: \${r.status}\\nÚltima actualización: \${r.updated}\` }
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
}`,

  'src/app/organigrama/page.tsx': `'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import HeaderInstitucional from '@/components/HeaderInstitucional';

export default function OrganigramaPage() {
  const [nodes, setNodes] = useState<any[]>([]);
  useEffect(() => { fetch('/api/public?type=organigrama').then((r) => r.json()).then((d) => setNodes(Array.isArray(d) ? d : [])); }, []);
  const levels: Record<number, any[]> = {};
  nodes.forEach((n) => { const lv = Number(n.nivel) || 2; if (!levels[lv]) levels[lv] = []; levels[lv].push(n); });
  const sortedKeys = Object.keys(levels).map(Number).sort((a, b) => a - b);

  return (
    <>
      <HeaderInstitucional>
        <Link href="/">← Portal Principal</Link>
        <Link href="/admin" style={{ background: '#3B3F46' }}>🔒 Acceso Admin</Link>
      </HeaderInstitucional>
      <main className="ocim-main">
        <section style={{ background: 'linear-gradient(135deg,#6E1437,#4B0B24)', color: '#fff', borderRadius: 18, padding: 24, borderBottom: '4px solid var(--dorado)', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div><h1 style={{ margin: '0 0 6px' }}>Estructura Orgánica Institucional · OCIM 2024–2027</h1></div>
          <button type="button" className="btn gold no-print" onClick={() => window.print()}>🖨️ Imprimir / PDF</button>
        </section>
        <div className="card">
          {sortedKeys.map((lv, idx) => (
            <div key={lv} style={{ marginBottom: 26 }}>
              {idx > 0 && levels[lv].length > 1 && <div style={{ width: '85%', height: 3, background: 'var(--dorado)', margin: '0 auto 16px' }} />}
              <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 16 }}>
                {levels[lv].sort((a, b) => a.orden - b.orden).map((n) => (
                  <div key={n.id} style={{ flex: lv === 1 ? '0 1 440px' : '1 1 250px', maxWidth: lv === 1 ? 440 : 320, background: n.color || '#6E1437', color: n.textColor || '#FFFFFF', borderRadius: 14, padding: 18 }}>
                    <span style={{ display: 'inline-block', background: 'rgba(255,255,255,.18)', padding: '3px 9px', borderRadius: 99, fontSize: 11, fontWeight: 700 }}>{n.area}</span>
                    <h3 style={{ margin: '8px 0 6px', fontSize: 16.5 }}>{n.puesto}</h3>
                    {n.titular && <div style={{ fontSize: 14, fontWeight: 600, paddingTop: 6, borderTop: '1px solid rgba(255,255,255,.25)', marginBottom: 8 }}>👤 {n.titular}</div>}
                    {n.funciones && <p style={{ fontSize: 12.5, opacity: 0.9, margin: 0 }}>{n.funciones}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}`,

  'src/app/constancia/[folio]/page.tsx': `'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import QRCode from 'qrcode';

export default function ConstanciaPage() {
  const params = useParams();
  const folio = decodeURIComponent(String(params?.folio || '')).trim();
  const [data, setData] = useState<any>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!folio) return;
    fetch(\`/api/public?type=cert-render&folio=\${encodeURIComponent(folio)}\`).then((r) => r.json()).then(async (res) => {
      if (!res.ok) { setErrorMsg(res.message || 'Folio no encontrado'); return; }
      setData(res);
      if (res.validationUrl) setQrDataUrl(await QRCode.toDataURL(res.validationUrl, { width: 120, margin: 1 }));
    });
  }, [folio]);

  return (
    <div style={{ background: '#E5E5E5', minHeight: '100vh', fontFamily: "'Segoe UI', Georgia, serif" }}>
      <style>{\`@page { size: letter landscape; margin: 0; } @media print { .toolbar-cert { display: none !important; } .cert-sheet { margin: 0 !important; } }\`}</style>
      <div className="toolbar-cert" style={{ background: '#4B0B24', color: '#fff', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>Vista Previa Oficial de Constancia · OCIM Chilpancingo 2024–2027</strong>
        <button type="button" onClick={() => window.print()} className="btn gold">🖨️ Imprimir / Guardar PDF</button>
      </div>
      <div className="cert-sheet" style={{ width: '279.4mm', height: '215.9mm', margin: '18px auto', background: '#fff', padding: '14mm 18mm', border: '6px solid #6E1437' }}>
        <div style={{ border: '2px solid #B58429', height: '100%', padding: '10mm 14mm', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #B58429', paddingBottom: 8 }}>
            {data?.branding?.logoAytoUrl ? <img src={data.branding.logoAytoUrl} alt="Ayto" style={{ height: 64 }} /> : <div />}
            <div style={{ textAlign: 'center', flex: 1 }}>
              <h4 style={{ margin: 0, color: '#6E1437', fontSize: 13 }}>H. AYUNTAMIENTO CONSTITUCIONAL DE CHILPANCINGO DE LOS BRAVO, GUERRERO</h4>
              <h3 style={{ margin: '3px 0 0', fontSize: 16 }}>Órgano de Control Interno Municipal (OCIM) · Administración 2024–2027</h3>
            </div>
            {data?.branding?.logoOcimUrl ? <img src={data.branding.logoOcimUrl} alt="OCIM" style={{ height: 64 }} /> : <div />}
          </div>
          <div style={{ textAlign: 'center', margin: 'auto 0' }}>
            <div style={{ fontSize: 14, textTransform: 'uppercase' }}>Otorga la presente</div>
            <div style={{ fontSize: 38, fontWeight: 800, color: '#6E1437', letterSpacing: '0.12em' }}>CONSTANCIA</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#1A4B7C', borderBottom: '2px solid #B58429', display: 'inline-block', padding: '4px 28px', margin: '8px 0 12px', textTransform: 'uppercase' }}>{errorMsg || data?.cert?.cursante || 'CARGANDO...'}</div>
            {data?.cert && (
              <>
                <div style={{ fontSize: 15, maxWidth: 820, margin: '0 auto' }}>Por haber acreditado satisfactoriamente: <strong style={{ color: '#6E1437' }}>“{data.cert.curso}”</strong> ({data.cert.horas} horas curriculares).</div>
                <div style={{ fontSize: 13.5, color: '#555', marginTop: 10 }}>{data.cert.fechaTexto}</div>
              </>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 36, textAlign: 'center' }}>
            <div style={{ position: 'relative', paddingTop: 46 }}>
              {data?.firma1Url && <img src={data.firma1Url} alt="F1" style={{ maxHeight: 66, position: 'absolute', top: -6, left: '50%', transform: 'translateX(-50%)' }} />}
              <div style={{ borderTop: '1.5px solid #1E1E24', paddingTop: 5, fontWeight: 800, fontSize: 13 }}>{data?.cert?.firmante1Nombre}</div>
              <div style={{ fontSize: 11.5 }}>{data?.cert?.firmante1Cargo}</div>
            </div>
            <div style={{ position: 'relative', paddingTop: 46 }}>
              {data?.firma2Url && <img src={data.firma2Url} alt="F2" style={{ maxHeight: 66, position: 'absolute', top: -6, left: '50%', transform: 'translateX(-50%)' }} />}
              <div style={{ borderTop: '1.5px solid #1E1E24', paddingTop: 5, fontWeight: 800, fontSize: 13 }}>{data?.cert?.firmante2Nombre}</div>
              <div style={{ fontSize: 11.5 }}>{data?.cert?.firmante2Cargo}</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10.5, borderTop: '1px solid #DFD8D2', paddingTop: 6 }}>
            <div>Folio: <strong>{data?.cert?.folio}</strong> · Validar en: {data?.validationUrl}</div>
            {qrDataUrl && <img src={qrDataUrl} alt="QR" style={{ width: 56, height: 56 }} />}
          </div>
        </div>
      </div>
    </div>
  );
}`,

  'src/app/admin/page.tsx': `'use client';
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
              {[['tabSolicitudes', '🛡️ Quejas y Mensajes'], ['tabCursos', '🎓 Cursos'], ['tabDocs', '📚 Documentos'], ['tabConstancias', '🏅 Constancias'], ['tabOrganigrama', '🏛️ Organigrama'], ['tabUmed', '📊 UMED'], ['tabBranding', '🖼️ Logos/Firmas'], ['tabConfig', '📜 Bitácora']].map(([id, label]) => (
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
}`
};

for (const [relPath, content] of Object.entries(pages)) {
  const fullPath = path.join(process.cwd(), relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log('✓ Creado:', relPath);
}
console.log('\\n¡Proyecto completo generado!');