'use client';
import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { ayudaDe } from '@/lib/ayuda';

/** Botón «❓ Ayuda» del encabezado: abre un panel flotante con lo que se puede hacer en la pantalla actual */
export default function AyudaPantalla() {
  const path = usePathname();
  const params = useSearchParams();
  const [abierta, setAbierta] = useState(false);
  const a = ayudaDe(path || '', params);
  useEffect(() => { setAbierta(false); }, [path, params]);
  useEffect(() => {
    if (!abierta) return;
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierta(false); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [abierta]);
  if (!a) return null;
  return (
    <>
      <button type="button" className="boton sec chico ayuda-btn" onClick={() => setAbierta((v) => !v)} aria-expanded={abierta} title="¿Qué puedo hacer aquí?">
        ❓<span className="ayuda-txt"> Ayuda</span>
      </button>
      {abierta && (<>
        <div className="ayuda-fondo" onClick={() => setAbierta(false)} />
        <aside className="ayuda-panel" role="dialog" aria-label={'Ayuda: ' + a.t}>
          <div className="ayuda-cab"><b>❓ {a.t}</b><button type="button" className="chip" onClick={() => setAbierta(false)} aria-label="Cerrar">✕</button></div>
          <p className="ayuda-que">{a.que}</p>
          <div className="ayuda-et">Qué puede hacer aquí</div>
          <ol>{a.pasos.map((x, i) => <li key={i}>{x}</li>)}</ol>
          {a.tips?.length ? (<><div className="ayuda-et">Bueno saber</div><ul>{a.tips.map((x, i) => <li key={i}>{x}</li>)}</ul></>) : null}
          <button type="button" className="boton sec chico" style={{ width: '100%', marginTop: 12 }} onClick={() => { setAbierta(false); window.dispatchEvent(new CustomEvent('tutorial:iniciar', { detail: 'basico' })); }}>▶ Ver el recorrido básico (1 minuto)</button>
          {path !== '/sugerencias' && <a className="boton sec chico" style={{ width: '100%', marginTop: 8, textAlign: 'center', boxSizing: 'border-box' }} href={'/sugerencias?desde=' + encodeURIComponent(path + (params?.toString() ? '?' + params.toString() : ''))}>💡 Sugerir una mejora para esta pantalla</a>}
        </aside>
      </>)}
    </>
  );
}
