'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { recorridosDe, type Recorrido } from '@/lib/guias';

/** Botón «🎓 Guías» del encabezado: panel con un recorrido guiado por área y su estado (pendiente / completado) */
export default function Guias({ rol }: { rol: string }) {
  const [abierto, setAbierto] = useState(false);
  const [hechas, setHechas] = useState<Record<string, string>>({});
  const leer = () => crearClienteNavegador().auth.getUser().then(({ data }) => {
    const m = data.user?.user_metadata || {};
    const g = { ...((m.guias || {}) as Record<string, string>) };
    if (m.tutorial === 'visto' && !g.basico) g.basico = 'visto';
    setHechas(g);
  });
  useEffect(() => { leer(); const f = () => leer(); window.addEventListener('guias:cambio', f); return () => window.removeEventListener('guias:cambio', f); }, []);
  useEffect(() => {
    if (!abierto) return;
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierto(false); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [abierto]);

  const lista = recorridosDe(rol);
  const pendientes = lista.filter((r) => !hechas[r.id]).length;
  const iniciar = (r: Recorrido) => { setAbierto(false); window.dispatchEvent(new CustomEvent('tutorial:iniciar', { detail: r.id })); };
  const Item = ({ r }: { r: Recorrido }) => (
    <div className="guia">
      <span className="guia-ico">{r.icono}</span>
      <div className="guia-txt">
        <b>{r.t}</b><span className={'guia-estado' + (hechas[r.id] ? ' hecho' : '')}>{hechas[r.id] ? '✔ Completado' : '○ Pendiente'}</span>
        <p>{r.desc}</p>
        <button className={hechas[r.id] ? 'boton sec chico' : 'boton chico'} style={{ width: 'auto' }} onClick={() => iniciar(r)}>{hechas[r.id] ? 'Repetir' : 'Iniciar'}</button>
      </div>
    </div>
  );
  return (
    <>
      <button type="button" className="boton sec chico" data-tour="guias-btn" onClick={() => setAbierto(true)} title="Recorridos guiados por la plataforma">
        🎓<span className="ayuda-txt"> Guías</span>{pendientes > 0 && <span className="badge-count" style={{ marginLeft: 6 }}>{pendientes}</span>}
      </button>
      {abierto && createPortal(<>
        <div className="guias-fondo" onClick={() => setAbierto(false)} />
        <aside className="guias-panel" role="dialog" aria-label="Guías">
          <button type="button" className="tour-x" aria-label="Cerrar" onClick={() => setAbierto(false)}>✕</button>
          <h2>🎓 Guías</h2>
          <p className="mutado" style={{ margin: 0 }}>Recorridos guiados por cada área. Puede iniciar, saltar o repasar cualquiera cuando quiera.</p>
          <div className="guias-et">Empezar aquí</div>
          {lista.filter((r) => r.grupo === 'inicio').map((r) => <Item key={r.id} r={r} />)}
          <div className="guias-et">Por área</div>
          {lista.filter((r) => r.grupo === 'area').map((r) => <Item key={r.id} r={r} />)}
          <p className="mutado" style={{ marginTop: 16, fontSize: 13 }}>¿Duda en una pantalla en particular? El botón «❓ Ayuda» explica qué se puede hacer ahí.</p>
        </aside>
      </>, document.body)}
    </>
  );
}
