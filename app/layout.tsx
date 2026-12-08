import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Consultorio',
  description: 'Sistema de gestión clínica',
  robots: { index: false, follow: false },
  icons: { icon: '/logo.png', apple: '/iconos/brujula-apple-180.png' },
  manifest: '/manifest-brujula.webmanifest',
  appleWebApp: { capable: true, title: 'Brújula Clínica', statusBarStyle: 'default' },
};

export const viewport: Viewport = { themeColor: '#3b5068' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Source+Serif+4:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
