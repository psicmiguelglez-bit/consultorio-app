'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const SECCIONES = [
  { t: 'Hoy', links: [
    { href: '/inicio', t: 'Dashboard', i: '📊' },
    { href: '/agenda', t: 'Agenda', i: '📅' },
    { href: '/estatus', t: 'Estatus de citas', i: '⚙️' },
    { href: '/movil', t: 'Agenda móvil', i: '📱' },
    { href: '/documentos', t: 'Documentos', i: '🖨' },
  ] },
  { t: 'Pacientes', links: [
    { href: '/pacientes/nuevo', t: 'Ingreso / actualizar', i: '➕' },
    { href: '/altas', t: 'Alta de paciente', i: '🏁' },
    { href: '/pacientes', t: 'Pacientes', i: '🔍' },
  ] },
  { t: 'Administración', links: [{ href: '/finanzas', t: 'Finanzas y reportes', i: '💰' }] },
  { t: 'Neuropsicología', links: [
    { href: '/pruebas', t: 'Pruebas del paciente', i: '✏️' },
    { href: '/biblioteca', t: 'Biblioteca', i: '🏛️' },
    { href: '/ruta', t: 'Ruta clínica 6-18', i: '🧭' },
    { href: '/ruta?tablero=TDAH', t: 'TDAH · seguimiento', i: '⚡' },
    { href: '/ruta?tablero=TEA', t: 'TEA · casos', i: '🧩' },
    { href: '/ruta?tablero=DI', t: 'DI · casos', i: '📐' },
    { href: '/ruta?tablero=LEN', t: 'Lenguaje · casos', i: '📖' },
    { href: '/ruta?vista=guia', t: 'Guía de sesiones', i: '📚' },
    { href: '/ruta?vista=dxnp', t: 'Diagnóstico neuropsicológico', i: '🩺' },
  ] },
];

export default function Navegacion({ nombre }: { nombre: string }) {
  const ruta = usePathname();
  const [oscuro, setOscuro] = useState(false);
  useEffect(() => {
    let o = false;
    try { o = localStorage.getItem('tema') === 'oscuro'; } catch {}
    document.documentElement.classList.toggle('oscuro', o);
    setOscuro(o);
  }, []);
  const cambiarTema = () => {
    const o = !oscuro;
    document.documentElement.classList.toggle('oscuro', o);
    try { localStorage.setItem('tema', o ? 'oscuro' : 'claro'); } catch {}
    setOscuro(o);
  };
  // En la Ruta las vistas viven en la misma página (?vista=guia|dxnp)
  const [vistaRuta, setVistaRuta] = useState('');
  useEffect(() => {
    const leer = () => setVistaRuta(new URLSearchParams(window.location.search).get('vista') || '');
    leer();
    window.addEventListener('ruta-vista', leer); window.addEventListener('popstate', leer);
    return () => { window.removeEventListener('ruta-vista', leer); window.removeEventListener('popstate', leer); };
  }, [ruta]);
  const activo = (h: string) => (h.startsWith('/ruta') ? ruta === '/ruta' && (h === '/ruta' ? !vistaRuta : h === '/ruta?vista=' + vistaRuta) : h === '/pacientes' ? ruta === h || (/^\/pacientes\/[^n]/.test(ruta)) : ruta === h || ruta.startsWith(h + '/'));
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
      <button type="button" className="nav-btn nav-tema" onClick={cambiarTema}>
        <span className="icono">{oscuro ? '☀️' : '🌙'}</span>{oscuro ? 'Modo claro' : 'Modo oscuro'}
      </button>
      <Link href="/configuracion" className="sidebar-usuario" title="Mi cuenta · Google Drive" style={{ textDecoration: 'none', color: 'inherit' }}>
        <div className="avatar">{ini || '·'}</div><div>{nombre}<div style={{ fontSize: 11, opacity: .7 }}>Mi cuenta · Drive</div></div>
      </Link>
    </aside>
  );
}
