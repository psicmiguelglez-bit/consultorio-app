'use client';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { instalarPuente } from '@/lib/rutaPuente';
import { RUTA_MARCADO } from '@/lib/rutaMarcado';

type W = Window & { ruEntrar?: () => void; ruAbrirCaso?: (id: string, tab?: string) => void; ruNuevoCaso?: () => void; RU?: { casos: { CasoID: string; PatientID: string; Estado: string }[] }; __rutaCargada?: Promise<void> };

function cargarRuta(): Promise<void> {
  const w = window as W;
  if (w.__rutaCargada) return w.__rutaCargada;
  w.__rutaCargada = new Promise((ok, mal) => {
    if (!document.getElementById('ruta-css')) {
      const l = document.createElement('link'); l.id = 'ruta-css'; l.rel = 'stylesheet'; l.href = '/ruta/ruta.css?v=1'; document.head.appendChild(l);
    }
    const s = document.createElement('script'); s.src = '/ruta/ruta.js?v=1'; s.async = false;
    s.onload = () => ok(); s.onerror = () => { w.__rutaCargada = undefined; mal(new Error('No se pudo cargar la Ruta')); };
    document.body.appendChild(s);
  });
  return w.__rutaCargada;
}

/** Ruta clínica 6-18: la interfaz original, funcionando sobre la plataforma */
export default function RutaClinica() {
  const router = useRouter();
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let vivo = true;
    instalarPuente((r) => router.push(r));
    cargarRuta().then(() => {
      if (!vivo) return;
      const w = window as W;
      w.ruEntrar?.();
      const p = new URLSearchParams(window.location.search);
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

  return <div ref={caja} className="ruta-host" dangerouslySetInnerHTML={{ __html: RUTA_MARCADO }} />;
}
