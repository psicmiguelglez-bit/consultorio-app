'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { crearClienteNavegador } from '@/lib/supabase/client';

/* Recorrido guiado de lo básico: registrar, buscar y actualizar un paciente, y darle cita.
 * Sale solo la primera vez (después de la bienvenida); se repite desde «❓ Ayuda».
 * Cada paso ilumina un elemento real de la pantalla. Si el elemento no está visible
 * (p. ej. el menú cerrado en el celular), la ventana sale al centro y «Siguiente» navega. */
type Paso = { ruta?: string; sel?: string; t: string; x: string; ir?: string; clic?: boolean };
const PASOS: Paso[] = [
  { t: '👋 Recorrido de 1 minuto', x: 'Le enseño lo básico: registrar a un paciente, encontrarlo, actualizar sus datos y darle cita. Puede salir cuando quiera y repetirlo desde «❓ Ayuda».' },
  { sel: 'a.nav-btn[href="/pacientes/nuevo"]', t: '1. Registrar a un paciente nuevo', x: 'Todo empieza aquí, en «Ingreso / actualizar». Tóquelo.', ir: '/pacientes/nuevo', clic: true },
  { ruta: '/pacientes/nuevo', sel: '.tipos', t: 'Tipo de paciente', x: 'Elija si es niña, niño o adolescente, adulto o pareja. Los campos de abajo cambian según el tipo.' },
  { ruta: '/pacientes/nuevo', sel: '#f_nombre_completo', t: 'Solo el nombre es obligatorio', x: 'Si aún no tiene todos los datos, regístrelo con el nombre y complete lo demás después.' },
  { ruta: '/pacientes/nuevo', sel: '#f_costo_consulta', t: 'Costo por sesión', x: 'Póngalo desde el principio: con él, Finanzas calcula lo que se cobra y lo pendiente.' },
  { ruta: '/pacientes/nuevo', sel: 'form .acciones button[type=submit]', t: 'Guardar', x: 'Con «Registrar ingreso» queda guardado. Ahora no lo toque: sigamos con el recorrido.' },
  { sel: 'a.nav-btn[href="/pacientes"]', t: '2. Buscar a un paciente', x: 'Todos sus pacientes están en «Pacientes». Tóquelo.', ir: '/pacientes', clic: true },
  { ruta: '/pacientes', sel: '.search-box input', t: 'Buscador', x: 'Escriba parte del nombre, el teléfono o el ID y la lista se filtra sola.' },
  { ruta: '/pacientes', sel: '.data-table tbody tr.clic', t: 'Abrir al paciente', x: 'Al tocar un renglón ve sus citas y datos de contacto. Los íconos de la derecha abren su resumen 🗓️ y su historial 🏥.' },
  { ruta: '/pacientes', sel: 'a.table-btn[title^="Ficha completa"]', t: '3. Actualizar sus datos', x: 'Con el lápiz ✏️ abre su ficha de ingreso: corrija o complete lo que falte y dé «Guardar cambios». No lo registre otra vez.' },
  { sel: 'a.nav-btn[href="/agenda"]', t: '4. Darle cita', x: 'En la «Agenda» toque un espacio «Libre», busque al paciente y agende. Si es nuevo, ahí mismo puede registrarlo con «➕ Paciente nuevo».', ir: '/agenda' },
  { sel: '.ayuda-btn', t: '¿Se perdió?', x: 'Este botón explica, en cada pantalla, qué puede hacer ahí. Desde él también puede repetir este recorrido.' },
];
const CLAVE = 'tutorial_paso';

export default function Tutorial({ primeraVez }: { primeraVez: boolean }) {
  const path = usePathname();
  const router = useRouter();
  const [paso, setPaso] = useState<number | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const elRef = useRef<Element | null>(null);

  // Arranque: primera vez, o un recorrido a medias, o pedido desde «❓ Ayuda»
  useEffect(() => {
    let guardado: string | null = null;
    try { guardado = localStorage.getItem(CLAVE); } catch { /* sin almacenamiento */ }
    if (guardado !== null) setPaso(Number(guardado) || 0);
    else if (primeraVez) setPaso(0);
    const iniciar = () => { try { localStorage.setItem(CLAVE, '0'); } catch { /* */ } setPaso(0); };
    window.addEventListener('tutorial:iniciar', iniciar);
    return () => window.removeEventListener('tutorial:iniciar', iniciar);
  }, [primeraVez]);

  const ir = useCallback((n: number) => {
    if (n >= PASOS.length) { terminar(); return; }
    try { localStorage.setItem(CLAVE, String(n)); } catch { /* */ }
    setPaso(n);
    const destino = PASOS[n].ruta;
    if (destino && path !== destino) router.push(destino);
  }, [path, router]); // eslint-disable-line react-hooks/exhaustive-deps

  function terminar() {
    try { localStorage.removeItem(CLAVE); } catch { /* */ }
    setPaso(null); setRect(null);
    crearClienteNavegador().auth.updateUser({ data: { tutorial: 'visto' } }).catch(() => {});
  }

  // Buscar y seguir el elemento del paso (puede tardar en aparecer o moverse al hacer scroll)
  useEffect(() => {
    if (paso === null) return;
    const p = PASOS[paso];
    if (p.ruta && path !== p.ruta) { setRect(null); return; }
    let vivo = true, intentos = 0, centrado = false;
    const medir = () => {
      if (!vivo) return;
      const el = p.sel ? document.querySelector(p.sel) : null;
      const r = el ? el.getBoundingClientRect() : null;
      const visible = !!(r && r.width > 0 && r.height > 0);
      if (visible && !centrado) {
        if (r!.top < 70 || r!.bottom > window.innerHeight - 20) (el as HTMLElement).scrollIntoView({ block: 'center' });
        centrado = true;
      }
      elRef.current = visible ? el : null;
      setRect(visible ? el!.getBoundingClientRect() : null);
    };
    medir();
    const t = setInterval(() => { intentos++; medir(); if (intentos > 40 && !elRef.current) clearInterval(t); }, 250);
    window.addEventListener('resize', medir); window.addEventListener('scroll', medir, true);
    return () => { vivo = false; clearInterval(t); window.removeEventListener('resize', medir); window.removeEventListener('scroll', medir, true); };
  }, [paso, path]);

  // Pasos de «tóquelo»: el clic real en el elemento avanza
  useEffect(() => {
    if (paso === null || !PASOS[paso].clic) return;
    const sel = PASOS[paso].sel!;
    const f = (e: MouseEvent) => { const t = e.target as Element; if (t.closest && t.closest(sel)) { try { localStorage.setItem(CLAVE, String(paso + 1)); } catch { /* */ } setPaso(paso + 1); } };
    document.addEventListener('click', f, true);
    return () => document.removeEventListener('click', f, true);
  }, [paso]);

  if (paso === null) return null;
  const p = PASOS[paso];
  const esperandoRuta = p.ruta && path !== p.ruta;
  const pad = 6;
  const anchoCaja = Math.min(340, (typeof window !== 'undefined' ? window.innerWidth : 400) - 24);
  let estilo: React.CSSProperties = { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' };
  if (rect && !esperandoRuta) {
    const vh = window.innerHeight, vw = window.innerWidth;
    const abajo = vh - rect.bottom > 200 || rect.top < 200;
    const left = Math.max(12, Math.min(vw - anchoCaja - 12, rect.left + rect.width / 2 - anchoCaja / 2));
    estilo = abajo ? { left, top: Math.min(vh - 190, rect.bottom + pad + 10) } : { left, top: Math.max(12, rect.top - pad - 10 - 180) };
    if (vw < 600) estilo = { left: 12, right: 12, bottom: 12 };
  }

  return createPortal(
    <div className="tour" aria-live="polite">
      {rect && !esperandoRuta
        ? <div className="tour-luz" style={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }} />
        : <div className="tour-velo" />}
      <div className="tour-caja" role="dialog" aria-label={p.t} style={{ ...estilo, width: anchoCaja }}>
        <div className="tour-cab"><b>{p.t}</b><span className="mutado">{paso + 1} / {PASOS.length}</span></div>
        <p>{esperandoRuta ? 'Cargando la pantalla…' : (!rect && p.sel && p.clic ? p.x.replace('Tóquelo.', '') + ' (En el celular está en el menú ☰.)' : p.x)}</p>
        <div className="tour-btns">
          <button type="button" className="enlace-btn" style={{ padding: 0 }} onClick={terminar}>{paso === 0 ? 'Ahora no' : 'Salir del recorrido'}</button>
          <span style={{ flex: 1 }} />
          {paso > 0 && <button type="button" className="boton sec chico" style={{ width: 'auto' }} onClick={() => ir(paso - 1)}>← Atrás</button>}
          <button type="button" className="boton chico" style={{ width: 'auto' }} onClick={() => {
            const dest = p.ir; ir(paso + 1);
            if (dest && path !== dest && !(PASOS[paso + 1] && PASOS[paso + 1].ruta)) router.push(dest);
          }}>{paso === 0 ? 'Empezar →' : paso === PASOS.length - 1 ? '¡Listo!' : 'Siguiente →'}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
