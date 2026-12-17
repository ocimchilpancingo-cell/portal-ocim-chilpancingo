import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Portal Institucional OCIM · Chilpancingo 2024–2027',
  description: 'Órgano de Control Interno Municipal · H. Ayuntamiento de Chilpancingo de los Bravo 2024–2027'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}