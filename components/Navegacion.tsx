'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, CalendarDays, Users, Brain, Library, Settings2, Lightbulb, Globe2,
  ChevronDown, ChevronRight, Search, PanelLeftClose, PanelLeftOpen, Moon, Sun,
  CalendarCheck, ListChecks, NotebookPen, Smartphone, Printer, UserPlus, FolderCheck, School,
  Route, ClipboardList, BookOpen, Stethoscope, Pill, Globe, Boxes, Wallet, UsersRound, DatabaseBackup,
  Wrench, CreditCard, User, PanelTop, PanelLeft,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import InstalarApp from './InstalarApp';
import { crearClienteNavegador } from '@/lib/supabase/client';

/* v2 del menú (dic 2026): 6 grupos plegables, íconos de línea, buscador «Ir a…» (Ctrl K) y menú encogible.
   Fórmula tomada de Notion/Linear (grupos y buscador) y SimplePractice/Jane (pocas secciones; lo del paciente
   vive en su expediente). */
type Enlace = { href: string; t: string; I: LucideIcon; buscar?: string };
type Grupo = { k: string; t: string; I: LucideIcon; links: Enlace[] };

const GRUPOS: Grupo[] = [
  { k: 'inicio', t: 'Inicio', I: LayoutDashboard, links: [{ href: '/inicio', t: 'Inicio', I: LayoutDashboard, buscar: 'dashboard tablero' }] },
  { k: 'pendientes', t: 'Pendientes', I: ListChecks, links: [{ href: '/pendientes', t: 'Pendientes', I: ListChecks, buscar: 'tareas' }] },
  { k: 'agenda', t: 'Agenda', I: CalendarDays, links: [
    { href: '/agenda', t: 'Agenda', I: CalendarDays, buscar: 'citas calendario' },
    { href: '/estatus', t: 'Estatus de citas', I: CalendarCheck },
    { href: '/notas', t: 'Notas del día', I: NotebookPen },
    { href: '/movil', t: 'Agenda móvil', I: Smartphone, buscar: 'celular' },
  ] },
  { k: 'pacientes', t: 'Pacientes', I: Users, links: [
    { href: '/pacientes', t: 'Pacientes', I: Users, buscar: 'expedientes buscar' },
    { href: '/pacientes/nuevo', t: 'Ingreso o actualización', I: UserPlus, buscar: 'nuevo alta registrar reingreso' },
    { href: '/altas', t: 'Cierre de caso', I: FolderCheck, buscar: 'alta egreso' },
    { href: '/documentos', t: 'Documentos', I: Printer, buscar: 'constancias imprimir consentimientos avisos' },
    { href: '/escuelas', t: 'Escuelas', I: School },
  ] },
  { k: 'evaluacion', t: 'Evaluación', I: Brain, links: [
    { href: '/ruta', t: 'Ruta clínica', I: Route, buscar: 'evaluacion casos' },
    { href: '/pruebas', t: 'Pruebas del paciente', I: ClipboardList, buscar: 'cuestionarios en linea escalas' },
    { href: '/ruta?vista=guia', t: 'Guías diagnósticas', I: BookOpen, buscar: 'como diagnosticar sesiones protocolos' },
    { href: '/ruta?vista=dxnp', t: 'Diagnóstico neuropsicológico', I: Stethoscope },
  ] },
  { k: 'recursos', t: 'Recursos', I: Library, links: [
    { href: '/biblioteca', t: 'Biblioteca', I: Library, buscar: 'libros manuales' },
    { href: '/materiales', t: 'Materiales de intervención', I: Boxes, buscar: 'ejercicios' },
    { href: '/psicofarma', t: 'PsicoFarma', I: Pill, buscar: 'medicamentos farmacos' },
    { href: '/cie11', t: 'CIE-11', I: Globe, buscar: 'codigos diagnosticos oms' },
  ] },
  { k: 'admin', t: 'Administración', I: Settings2, links: [
    { href: '/finanzas', t: 'Finanzas y reportes', I: Wallet, buscar: 'pagos cobros recibos' },
    { href: '/equipo', t: 'Equipo y permisos', I: UsersRound, buscar: 'usuarios psicologos' },
    { href: '/respaldo', t: 'Respaldo e importación', I: DatabaseBackup },
  ] },
];
const PLATAFORMA: Grupo = { k: 'plataforma', t: 'Plataforma Brújula', I: Globe2, links: [
  { href: '/plataforma', t: 'Clientes y pagos', I: CreditCard },
  { href: '/mantenimiento', t: 'Mantenimiento', I: Wrench, buscar: 'escaneo depuracion' },
] };
// Las guías por trastorno salen del menú, pero se encuentran con el buscador
const GUIAS: [string, string][] = [['TDAH', 'TDAH'], ['TEA', 'TEA (autismo)'], ['DI', 'Discapacidad intelectual'], ['LEN', 'Lenguaje'], ['ANS', 'Ansiedad'], ['DEP', 'Depresión'],
  ['CON', 'Conducta (TND/TC)'], ['TRA', 'Trauma'], ['TOC', 'TOC'], ['TIC', 'Tics'], ['PUE', 'Por motivo de consulta']];

// Qué ve cada rol en el menú (los datos además están protegidos en la base de datos)
const OCULTO: Record<string, string[]> = {
  recepcion: ['/resumen-paciente', '/escuelas', '/psicofarma', '/cie11', '/notas', '/altas', '/finanzas', '/equipo', '/respaldo', '/pruebas', '/biblioteca', '/materiales', '/ruta', '/documentos'],
  psicologo: ['/equipo', '/respaldo', '/escuelas'],
  admin: [],
};
const oculto = (rol: string, href: string) => (OCULTO[rol] || OCULTO.recepcion).some((h) => href === h || href.startsWith(h + '?') || href.startsWith(h + '/'));
const sinAcentos = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const leer = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };

export default function Navegacion({ nombre, rol = 'admin', plataforma = false, centro = false }: { nombre: string; rol?: string; plataforma?: boolean; centro?: boolean }) {
  const ruta = usePathname();
  const router = useRouter();
  const [oscuro, setOscuro] = useState(false);
  const [mini, setMini] = useState(false);
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({});
  const [buscando, setBuscando] = useState(false);
  const [movil, setMovil] = useState(false);
  const [arriba, setArriba] = useState(false);
  const [desplegado, setDesplegado] = useState('');
  useEffect(() => { const mq = window.matchMedia('(max-width: 860px)'); const f = () => setMovil(mq.matches); f(); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }, []);

  useEffect(() => {
    const o = leer('tema') === 'oscuro';
    document.documentElement.classList.toggle('oscuro', o); setOscuro(o);
    const m = leer('menu_mini') === '1';
    document.documentElement.classList.toggle('menu-mini', m); setMini(m);
    try { setAbiertos(JSON.parse(leer('menu_grupos') || '{}')); } catch {}
    const ar = leer('menu_arriba') === '1'; document.documentElement.classList.toggle('menu-arriba', ar); setArriba(ar);
    const tecla = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setBuscando(true); } };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);
  const cambiarTema = () => { const o = !oscuro; document.documentElement.classList.toggle('oscuro', o); guardar('tema', o ? 'oscuro' : 'claro'); setOscuro(o); };
  const cambiarArriba = () => { const a = !arriba; document.documentElement.classList.toggle('menu-arriba', a); guardar('menu_arriba', a ? '1' : '0'); setArriba(a); setDesplegado(''); };
  useEffect(() => { setDesplegado(''); }, [ruta]);
  useEffect(() => { if (!desplegado) return; const c = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('.tn-grupo')) setDesplegado(''); }; document.addEventListener('mousedown', c); return () => document.removeEventListener('mousedown', c); }, [desplegado]);
  const cambiarMini = () => { const m = !mini; document.documentElement.classList.toggle('menu-mini', m); guardar('menu_mini', m ? '1' : '0'); setMini(m); };

  // En la Ruta las vistas viven en la misma página (?vista=guia|dxnp)
  const [vistaRuta, setVistaRuta] = useState('');
  useEffect(() => {
    const leerV = () => { const q = new URLSearchParams(window.location.search); const v = q.get('vista') || '', p = q.get('prot') || ''; setVistaRuta(v && p ? v + '&prot=' + p : v); };
    leerV();
    window.addEventListener('ruta-vista', leerV); window.addEventListener('popstate', leerV);
    return () => { window.removeEventListener('ruta-vista', leerV); window.removeEventListener('popstate', leerV); };
  }, [ruta]);
  const activo = (h: string) => (h.startsWith('/ruta')
    ? ruta === '/ruta' && (h === '/ruta' ? !vistaRuta : h === '/ruta?vista=guia' ? vistaRuta.startsWith('guia') : h === '/ruta?vista=' + vistaRuta)
    : h === '/pacientes' ? ruta === h || /^\/pacientes\/[^n]/.test(ruta) : ruta === h || ruta.startsWith(h + '/'));

  const grupos = useMemo(() => (plataforma ? [...GRUPOS, PLATAFORMA] : GRUPOS)
    .map((g) => ({ ...g, links: g.links.filter((l) => l.href === '/plataforma' || l.href === '/mantenimiento' || (!oculto(rol, l.href) && (centro || l.href !== '/escuelas'))) }))
    .filter((g) => g.links.length), [plataforma, rol, centro]);

  const alternar = (k: string, abierto: boolean) => { const n = { ...abiertos, [k]: !abierto }; setAbiertos(n); guardar('menu_grupos', JSON.stringify(n)); };
  const ini = nombre.replace(/^(Mtro|Mtra|Lic|Dr|Dra)\.?\s+/i, '').split(' ').filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();

  const irA = buscando && <IrA cerrar={() => setBuscando(false)} ir={(h) => { setBuscando(false); router.push(h); }} enlaces={grupos.flatMap((g) => g.links.map((l) => ({ ...l, grupo: g.t })))} conGuias={!oculto(rol, '/ruta')} />;
  // Prueba: menú horizontal arriba (se prende y se apaga; en celular siempre se usa el normal)
  if (arriba && !movil) return (
    <nav className="topnav">
      {grupos.map((g) => {
        const solo = g.links.length === 1, tieneActivo = g.links.some((l) => activo(l.href));
        if (solo) { const l = g.links[0]; return <Link key={g.k} href={l.href} className={'tn-btn g-' + g.k + (tieneActivo ? ' activo' : '')}><span className="nav-cuadro"><g.I size={15} strokeWidth={1.9} aria-hidden /></span>{g.t}</Link>; }
        return (
          <div key={g.k} className={'tn-grupo g-' + g.k}>
            <button type="button" className={'tn-btn' + (tieneActivo ? ' activo' : '')} aria-expanded={desplegado === g.k} onClick={() => setDesplegado(desplegado === g.k ? '' : g.k)}>
              <span className="nav-cuadro"><g.I size={15} strokeWidth={1.9} aria-hidden /></span>{g.k === 'plataforma' ? 'Brújula' : g.t}<ChevronDown size={14} className="tn-flecha" />
            </button>
            {desplegado === g.k && (
              <div className="tn-menu">
                {g.links.map((l) => <Link key={l.href} href={l.href} className={'tn-item' + (activo(l.href) ? ' activo' : '')}><l.I size={16} strokeWidth={1.75} aria-hidden className="icono" />{l.t}</Link>)}
              </div>)}
          </div>);
      })}
      <div className="tn-der">
        <button type="button" className="nav-buscar tn-buscar" onClick={() => setBuscando(true)} title="Buscar o ir a… (Ctrl K)"><Search size={15} aria-hidden /> <span>Buscar…</span><kbd>Ctrl K</kbd></button>
        <Link href="/sugerencias" className="tn-icono g-sug" title="Sugerencias y mejoras"><Lightbulb size={17} strokeWidth={1.75} /></Link>
        <button type="button" className="tn-icono" onClick={cambiarTema} title={oscuro ? 'Modo claro' : 'Modo oscuro'}>{oscuro ? <Sun size={17} strokeWidth={1.75} /> : <Moon size={17} strokeWidth={1.75} />}</button>
        <button type="button" className="tn-icono" onClick={cambiarArriba} title="Regresar el menú a la izquierda"><PanelLeft size={17} strokeWidth={1.75} /></button>
        <Link href="/configuracion" className="tn-usuario" title={nombre + ' · Mi cuenta'}><div className="avatar">{ini || <User size={16} />}</div></Link>
      </div>
      {irA}
    </nav>
  );

  return (
    <aside className="sidebar">
      <div className="nav-arriba">
        <button type="button" className="nav-encoger" onClick={cambiarMini} title={mini ? 'Mostrar el menú' : 'Encoger el menú'} aria-label={mini ? 'Mostrar el menú' : 'Encoger el menú'}>
          {mini ? <PanelLeftOpen size={18} strokeWidth={1.75} aria-hidden /> : <PanelLeftClose size={18} strokeWidth={1.75} aria-hidden />}
        </button>
        <button type="button" className="nav-buscar" onClick={() => setBuscando(true)} title="Buscar o ir a… (Ctrl K)">
          <Search size={16} aria-hidden /> <span className="nav-txt">Buscar…</span><kbd className="nav-txt">Ctrl K</kbd>
        </button>
      </div>
      {grupos.map((g) => {
        const solo = g.links.length === 1;
        const tieneActivo = g.links.some((l) => activo(l.href));
        const abierto = mini || solo || movil || (abiertos[g.k] ?? (tieneActivo || g.k === 'agenda'));
        return (
          <div key={g.k} className={'nav-grupo g-' + g.k}>
            {!solo && (
              <button type="button" className={'nav-grupo-t' + (tieneActivo ? ' con-activo' : '')} onClick={() => alternar(g.k, abierto)} aria-expanded={abierto} title={g.t}>
                <span className="nav-cuadro"><g.I size={16} strokeWidth={1.9} aria-hidden /></span><span className="nav-txt">{g.t}</span>
                <span className="nav-txt nav-flecha">{abierto ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</span>
              </button>
            )}
            {abierto && (
              <div className={'nav-grupo-links' + (solo ? ' solo' : '')}>
                {g.links.map((l) => (
                  <Link key={l.href} href={l.href} className={'nav-btn' + (activo(l.href) ? ' activo' : '')} title={l.t}>
                    {solo ? <span className="nav-cuadro"><l.I size={16} strokeWidth={1.9} aria-hidden /></span> : <l.I size={16} strokeWidth={1.75} aria-hidden className="icono" />}<span className="nav-txt">{l.t}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <div className="nav-pie">
        <Link href="/sugerencias" className={'nav-btn g-sug' + (activo('/sugerencias') ? ' activo' : '')} title="Sugerencias y mejoras"><Lightbulb size={16} strokeWidth={1.75} className="icono" aria-hidden /><span className="nav-txt">Sugerencias</span></Link>
        <InstalarApp />
        <button type="button" className="nav-btn nav-tema" onClick={cambiarTema} title={oscuro ? 'Modo claro' : 'Modo oscuro'}>
          {oscuro ? <Sun size={16} strokeWidth={1.75} className="icono" aria-hidden /> : <Moon size={16} strokeWidth={1.75} className="icono" aria-hidden />}<span className="nav-txt">{oscuro ? 'Modo claro' : 'Modo oscuro'}</span>
        </button>
        {!movil && <button type="button" className="nav-btn" onClick={cambiarArriba} title="Probar el menú arriba, en horizontal"><PanelTop size={16} strokeWidth={1.75} className="icono" aria-hidden /><span className="nav-txt">Menú arriba (prueba)</span></button>}
        <Link href="/configuracion" className="sidebar-usuario" title="Mi cuenta · Google Drive" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="avatar">{ini || <User size={16} />}</div><div className="nav-txt">{nombre}<div style={{ fontSize: 11, opacity: .7 }}>{{ admin: 'Administrador', psicologo: 'Psicólogo', recepcion: 'Recepción' }[rol] || ''} · Mi cuenta</div></div>
        </Link>
      </div>
      {irA}
    </aside>
  );
}

/* Buscador «Ir a…»: páginas, guías por trastorno y pacientes por nombre o código */
type Res = { href: string; t: string; sub: string; I: LucideIcon };
function IrA({ cerrar, ir, enlaces, conGuias }: { cerrar: () => void; ir: (h: string) => void; enlaces: (Enlace & { grupo: string })[]; conGuias: boolean }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [pacs, setPacs] = useState<Res[]>([]);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { inp.current?.focus(); }, []);
  useEffect(() => {
    const t = q.trim(); if (t.length < 2) { setPacs([]); return; }
    let vivo = true;
    const h = setTimeout(async () => {
      try {
        const s = t.replace(/[%,()]/g, ' ');
        const { data } = await crearClienteNavegador().from('pacientes').select('id, codigo, nombre_completo').or(`nombre_completo.ilike.%${s}%,codigo.ilike.%${s}%`).order('nombre_completo').limit(6);
        if (vivo) setPacs((data || []).map((p: { id: string; codigo: string; nombre_completo: string }) => ({ href: '/pacientes/' + p.id, t: p.nombre_completo, sub: 'Paciente · ' + (p.codigo || ''), I: User })));
      } catch { if (vivo) setPacs([]); }
    }, 220);
    return () => { vivo = false; clearTimeout(h); };
  }, [q]);
  const n = sinAcentos(q.trim());
  const paginas: Res[] = [...enlaces.map((l) => ({ href: l.href, t: l.t, sub: l.grupo, I: l.I, b: sinAcentos(l.t + ' ' + l.grupo + ' ' + (l.buscar || '')) })),
    ...(conGuias ? GUIAS.map(([k, t]) => ({ href: '/ruta?vista=guia&prot=' + k, t: t + ' · cómo diagnosticar', sub: 'Guías diagnósticas', I: BookOpen, b: sinAcentos(t + ' guia diagnosticar ' + k) })) : [])]
    .filter((x) => !n || n.split(/\s+/).every((p) => x.b.includes(p))).slice(0, n ? 8 : 6);
  const todos = [...pacs, ...paginas];
  const tecla = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') cerrar();
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, todos.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    else if (e.key === 'Enter' && todos[sel]) ir(todos[sel].href);
  };
  return (
    <div className="ira-fondo" onClick={cerrar}>
      <div className="ira-caja" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Buscar o ir a">
        <div className="ira-campo"><Search size={18} aria-hidden /><input ref={inp} value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} onKeyDown={tecla} placeholder="Escriba un paciente, una sección o un trastorno…" /><kbd>Esc</kbd></div>
        <div className="ira-lista">
          {todos.length === 0 && <div className="ira-vacio">Sin resultados</div>}
          {todos.map((r, i) => (
            <button type="button" key={r.href + i} className={'ira-item' + (i === sel ? ' sel' : '')} onMouseEnter={() => setSel(i)} onClick={() => ir(r.href)}>
              <r.I size={17} strokeWidth={1.75} aria-hidden /><span className="ira-t">{r.t}</span><span className="ira-sub">{r.sub}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
