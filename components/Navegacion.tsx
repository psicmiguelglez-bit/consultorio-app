'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/inicio', t: 'Dashboard' },
  { href: '/agenda', t: 'Agenda' },
  { href: '/pacientes', t: 'Pacientes' },
  { href: '/documentos', t: 'Documentos' },
  { href: '/finanzas', t: 'Finanzas' },
  { href: '/altas', t: 'Altas' },
];

export default function Navegacion() {
  const ruta = usePathname();
  return (
    <nav className="nav">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={ruta === l.href || ruta.startsWith(l.href + '/') ? 'activo' : ''}>
          {l.t}
        </Link>
      ))}
    </nav>
  );
}
