'use client';
import { useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { instalarPuente } from '@/lib/rutaPuente';
import { RUTA_MARCADO } from '@/lib/rutaMarcado';

type W = Window & { goToView?: (v: string) => void; tdIrTablero?: () => void; teIrTablero?: () => void; RU_MODS?: Record<string, { irTablero?: () => void }>; ruEntrar?: () => void; ruAbrirCaso?: (id: string, tab?: string) => void; ruNuevoCaso?: () => void; RU?: { casos: { CasoID: string; PatientID: string; Estado: string }[] }; __rutaCargada?: Promise<void> };

function cargarRuta(): Promise<void> {
  const w = window as W;
  if (w.__rutaCargada) return w.__rutaCargada;
  w.__rutaCargada = new Promise((ok, mal) => {
    if (!document.getElementById('ruta-css')) {
      const l = document.createElement('link'); l.id = 'ruta-css'; l.rel = 'stylesheet'; l.href = '/ruta/ruta.css?v=1'; document.head.appendChild(l);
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
    cargar('/ruta/ruta.js?v=1').then(() => cargar('/ruta/modulos.js?v=2')).then(() => cargar('/ruta/joya.js?v=3')).then(ok, (e) => { w.__rutaCargada = undefined; mal(e); });
  });
  return w.__rutaCargada;
}

/** Abre la vista o el tablero pedido en la dirección (?vista=guia|dxnp, ?tablero=TDAH|TEA|DI|LEN) */
function abrirVista(vista: string, tablero: string) {
  const w = window as W;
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
  const vista = sp.get('vista') || '', tablero = sp.get('tablero') || '';
  const lista = useRef(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let vivo = true;
    instalarPuente((r) => router.push(r));
    cargarRuta().then(() => {
      if (!vivo) return;
      const w = window as W;
      lista.current = true;
      const p = new URLSearchParams(window.location.search);
      abrirVista(p.get('vista') || '', p.get('tablero') || '');
      const caso = p.get('caso'), pac = p.get('paciente'), tab = p.get('tab') || undefined;
      if (caso) setTimeout(() => w.ruAbrirCaso?.(caso, tab), 300);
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
    if (!tablero && activa === meta) return; // ya está a la vista (p. ej. la cambió la propia Ruta)
    abrirVista(vista, tablero);
  }, [vista, tablero]);

  return <div ref={caja} className="ruta-host" dangerouslySetInnerHTML={{ __html: RUTA_MARCADO }} />;
}
