'use client';
import { useEffect, useRef } from 'react';
import { normasParaRuta } from '@/lib/normas';
import { miConsultorio } from '@/lib/consultorio';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { useRouter, useSearchParams } from 'next/navigation';
import { instalarPuente } from '@/lib/rutaPuente';
import { RUTA_MARCADO } from '@/lib/rutaMarcado';

type W = Window & { goToView?: (v: string) => void; guAbrirGuia?: (p: string, ses?: number) => void; GU_PROT?: Record<string, unknown>; tdIrTablero?: () => void; teIrTablero?: () => void; RU_MODS?: Record<string, { irTablero?: () => void }>; ruEntrar?: () => void; ruAbrirCaso?: (id: string, tab?: string) => void; ruNuevoCaso?: () => void; ruCargarTodos?: () => void; RU?: { casos: { CasoID: string; PatientID: string; Estado: string }[] }; __rutaCargada?: Promise<void> };

function cargarRuta(): Promise<void> {
  const w = window as W;
  if (w.__rutaCargada) return w.__rutaCargada;
  w.__rutaCargada = new Promise((ok, mal) => {
    if (!document.getElementById('ruta-css')) {
      const l = document.createElement('link'); l.id = 'ruta-css'; l.rel = 'stylesheet'; l.href = '/ruta/ruta.css?v=3'; document.head.appendChild(l);
    }
    const css2 = 'ruta-mod-css';
    if (!document.getElementById(css2)) {
      const l = document.createElement('link'); l.id = css2; l.rel = 'stylesheet'; l.href = '/ruta/modulos.css?v=2'; document.head.appendChild(l);
    }
    // Primero la Ruta y después los módulos (TDAH, TEA, DI, Lenguaje, Guía y Diagnóstico), como en el original
    const cargar = (src: string) => new Promise<void>((bien, malo) => {
      const s = document.createElement('script'); s.src = src; s.async = false;
      s.onload = () => bien(); s.onerror = () => malo(new Error('No se pudo cargar la Ruta'));
      document.body.appendChild(s);
    });
    cargar('/ruta/ruta.js?v=16').then(() => cargar('/ruta/modulos.js?v=7')).then(() => cargar('/ruta/joya.js?v=4')).then(ok, (e) => { w.__rutaCargada = undefined; mal(e); });
  });
  return w.__rutaCargada;
}

/** Abre la vista o el tablero pedido en la dirección (?vista=guia|dxnp, ?vista=guia&prot=TDAH|TEA|DI|LEN|PUE…, ?tablero=TDAH|TEA|DI|LEN) */
function abrirVista(vista: string, tablero: string, prot = '') {
  const w = window as W;
  if (vista === 'guia' && prot && w.GU_PROT?.[prot] && w.guAbrirGuia) { w.guAbrirGuia(prot); window.scrollTo({ top: 0 }); return; }
  if (tablero) {
    if (tablero === 'TDAH') w.tdIrTablero?.();
    else if (tablero === 'TEA') w.teIrTablero?.();
    else w.RU_MODS?.[tablero]?.irTablero?.();
    return;
  }
  w.goToView?.(vista === 'guia' || vista === 'dxnp' ? vista : 'ruta');
}

/** Ruta clínica 6-18: la interfaz original, funcionando sobre la plataforma */
export default function RutaClinica() {
  const router = useRouter();
  const sp = useSearchParams();
  const vista = sp.get('vista') || '', tablero = sp.get('tablero') || '', prot = sp.get('prot') || '';
  const lista = useRef(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let vivo = true;
    instalarPuente((r) => router.push(r));
    normasParaRuta().then((n) => { (window as unknown as { RU_NORMAS?: unknown }).RU_NORMAS = n; }).catch(() => {});
    // Cómo aparece cada paciente en las hojas de sus programas (lo guarda el Escaneo general de Mantenimiento)
    miConsultorio().then((m) => { (window as unknown as { RU_ES_ADMIN?: boolean }).RU_ES_ADMIN = m.rol === 'admin'; }).catch(() => {});
    miConsultorio().then((m) => crearClienteNavegador().from('ajustes').select('valor').eq('consultorio_id', m.consultorio_id).eq('clave', 'alias_resultados').maybeSingle())
      .then(({ data }) => { (window as unknown as { RU_ALIAS?: unknown }).RU_ALIAS = (data?.valor as { mapa?: unknown })?.mapa || {}; }).catch(() => {});
    cargarRuta().then(() => {
      if (!vivo) return;
      const w = window as W;
      lista.current = true;
      const p = new URLSearchParams(window.location.search);
      abrirVista(p.get('vista') || '', p.get('tablero') || '', p.get('prot') || '');
      const caso = p.get('caso'), pac = p.get('paciente'), tab = p.get('tab') || undefined;
      if (p.get('cargar') === 'todos') setTimeout(() => w.ruCargarTodos?.(), 1500);
      else if (caso) setTimeout(() => w.ruAbrirCaso?.(caso, tab), 300);
      else if (pac) {
        // Abre el caso abierto del paciente; si no tiene, ofrece abrir uno nuevo
        let n = 0;
        const iv = setInterval(() => {
          n++;
          const lista = w.RU?.casos || [];
          if (lista.length || n > 25) {
            clearInterval(iv);
            const c = lista.find((x) => x.PatientID === pac && x.Estado !== 'CERRADO');
            if (c) w.ruAbrirCaso?.(c.CasoID, tab);
            else if (n <= 25 || !lista.length) {
              w.ruNuevoCaso?.();
              const i = document.getElementById('ru-np-q') as HTMLInputElement | null;
              if (i) { i.value = pac; i.dispatchEvent(new Event('input')); }
            }
          }
        }, 300);
      }
    }).catch((e) => { if (caja.current) caja.current.innerHTML = '<p class="error">' + String(e.message || e) + '</p>'; });
    return () => { vivo = false; };
  }, [router]);

  // Clic en el menú lateral estando ya en la Ruta: cambia de vista sin recargar
  useEffect(() => {
    if (!lista.current) return;
    const activa = document.querySelector('.ruta-host .view.active')?.id.replace('view-', '') || '';
    const meta = vista === 'guia' || vista === 'dxnp' ? vista : 'ruta';
    if (!tablero && !prot && activa === meta) return; // ya está a la vista (p. ej. la cambió la propia Ruta)
    abrirVista(vista, tablero, prot);
  }, [vista, tablero, prot]);

  return <div ref={caja} className="ruta-host" dangerouslySetInnerHTML={{ __html: RUTA_MARCADO }} />;
}
