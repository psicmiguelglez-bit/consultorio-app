'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import InstalarApp from './InstalarApp';

const SECCIONES = [
  { t: 'Hoy', links: [
    { href: '/inicio', t: 'Dashboard', i: '📊' },
    { href: '/agenda', t: 'Agenda', i: '📅' },
    { href: '/pendientes', t: 'Pendientes', i: '✅' },
    { href: '/notas', t: 'Notas del día', i: '📝' },
    { href: '/estatus', t: 'Estatus de citas', i: '⚙️' },
    { href: '/movil', t: 'Agenda móvil', i: '📱' },
    { href: '/documentos', t: 'Documentos', i: '🖨' },
  ] },
  { t: 'Pacientes', links: [
    { href: '/pacientes/nuevo', t: 'Ingreso / actualizar', i: '➕' },
    { href: '/altas', t: 'Cierre de caso', i: '🏁' },
    { href: '/pacientes', t: 'Pacientes', i: '🔍' },
  ] },
  { t: 'Administración', links: [
    { href: '/finanzas', t: 'Finanzas y reportes', i: '💰' },
    { href: '/equipo', t: 'Equipo y permisos', i: '👥' },
    { href: '/escuelas', t: 'Escuelas', i: '🏫' },
    { href: '/respaldo', t: 'Respaldo e importación', i: '💾' },
  ] },
  { t: 'Neuropsicología', links: [
    { href: '/ruta', t: 'Ruta clínica 6-18', i: '🧭' },
    { href: '/pruebas', t: 'Pruebas del paciente', i: '✏️' },
    { href: '/psicofarma', t: 'PsicoFarma', i: '💊' },
    { href: '/cie11', t: 'Consultar CIE-11', i: '🌐' },
    { href: '/ruta?vista=guia&prot=TDAH', t: 'TDAH · cómo diagnosticar', i: '⚡' },
    { href: '/ruta?vista=guia&prot=TEA', t: 'TEA · cómo diagnosticar', i: '🧩' },
    { href: '/ruta?vista=guia&prot=DI', t: 'DI · cómo diagnosticar', i: '📐' },
    { href: '/ruta?vista=guia&prot=LEN', t: 'Lenguaje · cómo diagnosticar', i: '📖' },
    { href: '/ruta?vista=guia&prot=ANS', t: 'Ansiedad · cómo diagnosticar', i: '😰' },
    { href: '/ruta?vista=guia&prot=DEP', t: 'Depresión · cómo diagnosticar', i: '🌧️' },
    { href: '/ruta?vista=guia&prot=CON', t: 'Conducta (TND/TC) · cómo diagnosticar', i: '💥' },
    { href: '/ruta?vista=guia&prot=TRA', t: 'Trauma · cómo diagnosticar', i: '🛡️' },
    { href: '/ruta?vista=guia&prot=TOC', t: 'TOC · cómo diagnosticar', i: '🔁' },
    { href: '/ruta?vista=guia&prot=TIC', t: 'Tics · cómo diagnosticar', i: '〰️' },
    { href: '/ruta?vista=guia&prot=PUE', t: 'Por motivo de consulta', i: '🚪' },
    { href: '/ruta?vista=guia', t: 'Guía de sesiones', i: '📚' },
    { href: '/biblioteca', t: 'Biblioteca', i: '🏛️' },
    { href: '/materiales', t: 'Materiales de intervención', i: '🧰' },
    { href: '/ruta?vista=dxnp', t: 'Diagnóstico neuropsicológico', i: '🩺' },
  ] },
  { t: 'Mejoras', links: [
    { href: '/sugerencias', t: 'Sugerencias y mejoras', i: '💡' },
  ] },
];

// Qué ve cada rol en el menú (los datos además están protegidos en la base de datos)
const OCULTO: Record<string, string[]> = {
  recepcion: ['/resumen-paciente', '/escuelas', '/psicofarma', '/cie11', '/notas', '/altas', '/finanzas', '/equipo', '/respaldo', '/pruebas', '/biblioteca', '/materiales', '/ruta', '/documentos'],
  psicologo: ['/equipo', '/respaldo', '/escuelas'],
  admin: [],
};
const oculto = (rol: string, href: string) => (OCULTO[rol] || OCULTO.recepcion).some((h) => href === h || href.startsWith(h + '?') || href.startsWith(h + '/'));

export default function Navegacion({ nombre, rol = 'admin', plataforma = false, centro = false }: { nombre: string; rol?: string; plataforma?: boolean; centro?: boolean }) {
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
    const leer = () => { const q = new URLSearchParams(window.location.search); const v = q.get('vista') || '', p = q.get('prot') || ''; setVistaRuta(v && p ? v + '&prot=' + p : v); };
    leer();
    window.addEventListener('ruta-vista', leer); window.addEventListener('popstate', leer);
    return () => { window.removeEventListener('ruta-vista', leer); window.removeEventListener('popstate', leer); };
  }, [ruta]);
  const activo = (h: string) => (h.startsWith('/ruta') ? ruta === '/ruta' && (h === '/ruta' ? !vistaRuta : h === '/ruta?vista=' + vistaRuta) : h === '/pacientes' ? ruta === h || (/^\/pacientes\/[^n]/.test(ruta)) : ruta === h || ruta.startsWith(h + '/'));
  const ini = nombre.replace(/^(Mtro|Mtra|Lic|Dr|Dra)\.?\s+/i, '').split(' ').filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
  return (
    <aside className="sidebar">
      {(plataforma ? [...SECCIONES, { t: 'Plataforma Brújula', links: [{ href: '/plataforma', t: 'Clientes y pagos', i: '🌐' }, { href: '/mantenimiento', t: 'Mantenimiento', i: '🛠️' }] }] : SECCIONES).map((s) => ({ ...s, links: s.links.filter((l) => l.href === '/plataforma' || l.href === '/mantenimiento' || (!oculto(rol, l.href) && (centro || l.href !== '/escuelas'))) })).filter((s) => s.links.length).map((s) => (
        <div key={s.t}>
          <div className="nav-sec">{s.t}</div>
          {s.links.map((l) => (
            <Link key={l.href} href={l.href} className={'nav-btn' + (activo(l.href) ? ' activo' : '')}>
              <span className="icono">{l.i}</span>{l.t}
            </Link>
          ))}
        </div>
      ))}
      <InstalarApp />
      <button type="button" className="nav-btn nav-tema" onClick={cambiarTema}>
        <span className="icono">{oscuro ? '☀️' : '🌙'}</span>{oscuro ? 'Modo claro' : 'Modo oscuro'}
      </button>
      <Link href="/configuracion" className="sidebar-usuario" title="Mi cuenta · Google Drive" style={{ textDecoration: 'none', color: 'inherit' }}>
        <div className="avatar">{ini || '·'}</div><div>{nombre}<div style={{ fontSize: 11, opacity: .7 }}>{{ admin: 'Administrador', psicologo: 'Psicólogo', recepcion: 'Recepción' }[rol] || ''} · Mi cuenta</div></div>
      </Link>
    </aside>
  );
}
