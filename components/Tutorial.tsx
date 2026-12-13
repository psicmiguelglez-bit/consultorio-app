'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { recorrido } from '@/lib/guias';

/* Recorridos guiados (lib/guias.ts). El básico sale solo la primera vez (después de la bienvenida);
 * todos se inician desde «🎓 Guías» (evento «tutorial:iniciar» con el id del recorrido).
 * Cada paso ilumina un elemento real de la pantalla. Si el elemento no está visible
 * (p. ej. el menú cerrado en el celular), la ventana sale al centro y «Siguiente» navega. */
const CLAVE = 'tutorial_paso';
type Estado = { id: string; paso: number };

function leerGuardado(): Estado | null {
  try {
    const g = localStorage.getItem(CLAVE);
    if (g === null) return null;
    if (/^\d+$/.test(g)) return { id: 'basico', paso: Number(g) };   // formato anterior
    const o = JSON.parse(g); return o && typeof o.id === 'string' ? { id: o.id, paso: Number(o.paso) || 0 } : null;
  } catch { return null; }
}
function guardar(e: Estado) { try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch { /* sin almacenamiento */ } }

/** Marca un recorrido como hecho en la cuenta del usuario (se ve en «🎓 Guías» desde cualquier equipo) */
export async function marcarGuia(id: string) {
  const sb = crearClienteNavegador();
  const { data } = await sb.auth.getUser();
  const prev = (data.user?.user_metadata?.guias || {}) as Record<string, string>;
  const extra: Record<string, unknown> = { guias: { ...prev, [id]: new Date().toISOString().slice(0, 10) } };
  if (id === 'basico') extra.tutorial = 'visto';
  await sb.auth.updateUser({ data: extra }).catch(() => {});
  window.dispatchEvent(new Event('guias:cambio'));
}

export default function Tutorial({ primeraVez }: { primeraVez: boolean }) {
  const path = usePathname();
  const router = useRouter();
  const [est, setEst] = useState<Estado | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const elRef = useRef<Element | null>(null);
  const R = est ? recorrido(est.id) : null;
  const PASOS = R ? R.pasos : [];
  const paso = est ? est.paso : null;

  // Arranque: primera vez, o un recorrido a medias, o pedido desde «🎓 Guías»
  useEffect(() => {
    const g = leerGuardado();
    if (g) setEst(g);
    else if (primeraVez) setEst({ id: 'basico', paso: 0 });
    const iniciar = (e: Event) => {
      const id = (e as CustomEvent<string>).detail || 'basico';
      const n = { id: recorrido(id).id, paso: 0 }; guardar(n); setEst(n);
      const r0 = recorrido(id).pasos[0];
      if (r0.ruta && location.pathname !== r0.ruta) router.push(r0.ruta);
    };
    window.addEventListener('tutorial:iniciar', iniciar);
    return () => window.removeEventListener('tutorial:iniciar', iniciar);
  }, [primeraVez]); // eslint-disable-line react-hooks/exhaustive-deps

  const setPaso = useCallback((n: number) => { setEst((e) => { if (!e) return e; const x = { id: e.id, paso: n }; guardar(x); return x; }); }, []);

  const ir = useCallback((n: number) => {
    if (!est) return;
    if (n >= PASOS.length) { terminar(true); return; }
    setPaso(n);
    const destino = PASOS[n].ruta;
    if (destino && path !== destino) router.push(destino);
  }, [path, router, est, PASOS]); // eslint-disable-line react-hooks/exhaustive-deps

  function terminar(completo: boolean) {
    const id = est?.id || 'basico';
    try { localStorage.removeItem(CLAVE); } catch { /* */ }
    setEst(null); setRect(null);
    // Saltar el básico también cuenta como visto (para que no vuelva a salir solo); los demás solo si se terminan
    if (completo || id === 'basico') marcarGuia(id);
  }

  // Buscar y seguir el elemento del paso (puede tardar en aparecer o moverse al hacer scroll)
  useEffect(() => {
    if (paso === null || !PASOS[paso]) return;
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
  }, [paso, path, est?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pasos de «tóquelo»: el clic real en el elemento avanza
  useEffect(() => {
    if (paso === null || !PASOS[paso] || !PASOS[paso].clic) return;
    const sel = PASOS[paso].sel!;
    const f = (e: MouseEvent) => { const t = e.target as Element; if (t.closest && t.closest(sel)) setPaso(paso + 1); };
    document.addEventListener('click', f, true);
    return () => document.removeEventListener('click', f, true);
  }, [paso, est?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (paso === null || !R || !PASOS[paso]) return null;
  const p = PASOS[paso];
  const esperandoRuta = p.ruta && path !== p.ruta;
  const pad = 6;
  const anchoCaja = Math.min(340, (typeof window !== 'undefined' ? window.innerWidth : 400) - 24);
  let estilo: React.CSSProperties = { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' };
  if (rect && !esperandoRuta) {
    const vh = window.innerHeight, vw = window.innerWidth;
    const abajo = vh - rect.bottom > 240 || rect.top < 240;
    const left = Math.max(12, Math.min(vw - anchoCaja - 12, rect.left + rect.width / 2 - anchoCaja / 2));
    estilo = abajo ? { left, top: Math.min(vh - 230, rect.bottom + pad + 10) } : { left, top: Math.max(12, rect.top - pad - 10 - 220) };
    if (vw < 600) estilo = { left: 12, right: 12, bottom: 12 };
  }

  return createPortal(
    <div className="tour" aria-live="polite">
      {rect && !esperandoRuta
        ? <div className="tour-luz" style={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }} />
        : <div className="tour-velo" />}
      <div className="tour-caja" role="dialog" aria-label={p.t} style={{ ...estilo, width: anchoCaja }}>
        <div className="tour-et">✨ Recorrido guiado · {R.t}</div>
        <button type="button" className="tour-x" aria-label="Cerrar el recorrido" onClick={() => terminar(false)}>✕</button>
        <h3 className="tour-tit">{p.t}</h3>
        <p>{esperandoRuta ? 'Cargando la pantalla…' : (!rect && p.sel && p.clic ? p.x.replace('Tóquelo.', '') + ' (En el celular está en el menú ☰.)' : p.x)}</p>
        <div className="tour-btns">
          <span className="mutado tour-n">{paso + 1} de {PASOS.length}</span>
          <span style={{ flex: 1 }} />
          {paso > 0 ? <button type="button" className="boton sec chico" style={{ width: 'auto' }} onClick={() => ir(paso - 1)}>← Atrás</button>
            : <button type="button" className="enlace-btn tour-saltar" onClick={() => terminar(false)}>Saltar recorrido</button>}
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
