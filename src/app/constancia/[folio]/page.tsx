'use client';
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
    fetch(`/api/public?type=cert-render&folio=${encodeURIComponent(folio)}`).then((r) => r.json()).then(async (res) => {
      if (!res.ok) { setErrorMsg(res.message || 'Folio no encontrado'); return; }
      setData(res);
      if (res.validationUrl) setQrDataUrl(await QRCode.toDataURL(res.validationUrl, { width: 120, margin: 1 }));
    });
  }, [folio]);

  return (
    <div style={{ background: '#E5E5E5', minHeight: '100vh', fontFamily: "'Segoe UI', Georgia, serif" }}>
      <style>{`@page { size: letter landscape; margin: 0; } @media print { .toolbar-cert { display: none !important; } .cert-sheet { margin: 0 !important; } }`}</style>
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
}