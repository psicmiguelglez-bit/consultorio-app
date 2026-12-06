import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Consultorio · Centro Psicológico Aquí y Ahora',
  description: 'Sistema de gestión clínica',
  robots: { index: false, follow: false },
  icons: { icon: '/logo.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body>{children}</body>
    </html>
  );
}
