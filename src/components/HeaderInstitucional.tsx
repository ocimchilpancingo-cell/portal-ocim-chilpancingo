'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export interface BrandingData {
  bgPalacioUrl: string; logoAytoUrl: string; logoOcimUrl: string; titularOcim: string;
}

export default function HeaderInstitucional({ children, onBrandingLoaded }: { children?: React.ReactNode; onBrandingLoaded?: (b: BrandingData) => void }) {
  const [brand, setBrand] = useState<BrandingData>({ bgPalacioUrl: '', logoAytoUrl: '', logoOcimUrl: '', titularOcim: '' });

  useEffect(() => {
    fetch('/api/public?type=branding').then((r) => r.json()).then((b: BrandingData) => {
      if (!b || !b.titularOcim) return;
      setBrand(b);
      if (onBrandingLoaded) onBrandingLoaded(b);
      if (b.bgPalacioUrl) {
        document.body.style.backgroundImage = `linear-gradient(rgba(244,241,238,0.86), rgba(244,241,238,0.92)), url("${b.bgPalacioUrl}")`;
        document.body.style.backgroundSize = 'cover';
        document.body.style.backgroundAttachment = 'fixed';
        document.body.style.backgroundPosition = 'center center';
      }
    }).catch(() => {});
  }, [onBrandingLoaded]);

  return (
    <header className="ocim-header no-print">
      <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {brand.logoAytoUrl && <img src={brand.logoAytoUrl} alt="Gobierno de Chilpancingo" style={{ height: 54, maxWidth: 170, objectFit: 'contain', borderRadius: 6, background: '#fff', padding: '2px 4px' }} />}
          {brand.logoAytoUrl && brand.logoOcimUrl && <div style={{ width: 2, height: 40, background: '#B58429', borderRadius: 2 }} />}
          {brand.logoOcimUrl && <img src={brand.logoOcimUrl} alt="OCIM Chilpancingo" style={{ height: 54, maxWidth: 170, objectFit: 'contain', borderRadius: 6, background: '#fff', padding: '2px 4px' }} />}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: '0.6px', textTransform: 'uppercase', color: '#B58429' }}>H. Ayuntamiento de Chilpancingo de los Bravo · 2024–2027</span>
          <span style={{ fontSize: 16, fontWeight: 800, color: '#4B0B24', lineHeight: 1.2 }}>Portal Institucional OCIM</span>
          <span style={{ fontSize: 12, color: '#5B5B66', fontWeight: 600 }}>Órgano de Control Interno Municipal</span>
        </div>
      </Link>
      <div className="ocim-nav">{children}</div>
    </header>
  );
}