'use client';
import { useState } from 'react';
import Link from 'next/link';
import HeaderInstitucional, { BrandingData } from '@/components/HeaderInstitucional';
import ModalContacto from '@/components/ModalContacto';
import RelojCalendarioOcim from '@/components/RelojCalendarioOcim';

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
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
              <RelojCalendarioOcim />
            </div>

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
            <div key={m.href} style={{ background: 'rgba(255,255,255,.97)', border: '1.5px solid var(--line)', borderTop: `5px solid ${m.color}`, borderRadius: 16, padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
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
}