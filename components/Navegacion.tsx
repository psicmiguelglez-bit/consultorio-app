'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const SECCIONES = [
  { t: 'Hoy', links: [{ href: '/inicio', t: 'Dashboard', i: '📊' }, { href: '/agenda', t: 'Agenda', i: '📅' }] },
  { t: 'Pacientes', links: [{ href: '/pacientes', t: 'Pacientes', i: '🔍' }, { href: '/pacientes/nuevo', t: 'Ingreso', i: '➕' }, { href: '/altas', t: 'Altas', i: '🏁' }, { href: '/documentos', t: 'Documentos', i: '📄' }] },
  { t: 'Administración', links: [{ href: '/finanzas', t: 'Finanzas', i: '💰' }] },
];

export default function Navegacion({ nombre }: { nombre: string }) {
  const ruta = usePathname();
  const activo = (h: string) => (h === '/pacientes' ? ruta === h || (/^\/pacientes\/[^n]/.test(ruta)) : ruta === h || ruta.startsWith(h + '/'));
  const ini = nombre.replace(/^(Mtro|Mtra|Lic|Dr|Dra)\.?\s+/i, '').split(' ').filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
  return (
    <aside className="sidebar">
      {SECCIONES.map((s) => (
        <div key={s.t}>
          <div className="nav-sec">{s.t}</div>
          {s.links.map((l) => (
            <Link key={l.href} href={l.href} className={'nav-btn' + (activo(l.href) ? ' activo' : '')}>
              <span className="icono">{l.i}</span>{l.t}
            </Link>
          ))}
        </div>
      ))}
      <div className="sidebar-usuario"><div className="avatar">{ini || '·'}</div><div>{nombre}</div></div>
    </aside>
  );
}
