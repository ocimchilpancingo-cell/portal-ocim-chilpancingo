'use client';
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
}