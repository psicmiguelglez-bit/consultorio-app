'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { NOVEDADES, VERSION, FECHA_VERSION } from '@/lib/version';
import { useCons } from '@/components/ConsDatos';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fecha = (iso: string) => { const [a, m, d] = iso.split('-'); return `${Number(d)} ${MESES[Number(m) - 1]} ${a}`; };
const CLAVE = 'novedades_vistas';

/** Línea pequeña bajo la fecha del Dashboard: «Versión 1.3 · 8 dic 2026 · ✨ Novedades».
 *  El punto se enciende hasta que la persona abre las novedades de esta versión. */
export default function Novedades() {
  const K = useCons();
  const [abierto, setAbierto] = useState(false);
  const [nueva, setNueva] = useState(false);
  useEffect(() => { try { setNueva(localStorage.getItem(CLAVE) !== VERSION); } catch { /* sin almacenamiento */ } }, []);

  function abrir() {
    setAbierto(true); setNueva(false);
    try { localStorage.setItem(CLAVE, VERSION); } catch { /* sin almacenamiento */ }
  }

  return (
    <>
      <button type="button" className="version-linea" onClick={abrir} title="Ver lo que cambió en cada actualización">
        <span>Versión {VERSION}</span><span className="version-sep">·</span><span>{fecha(FECHA_VERSION)}</span>
        <span className="version-sep">·</span><span className="version-nov">✨ Novedades{nueva && <i className="version-punto" aria-label="hay novedades" />}</span>
      </button>
      {abierto && createPortal(
        <div className="instalar-fondo" onClick={() => setAbierto(false)}>
          <div className="instalar-caja novedades-caja" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 4px' }}>✨ Novedades de la plataforma</h3>
            <p className="mutado" style={{ marginTop: 0, fontSize: 13 }}>Las mejoras le llegan solas; no tiene que instalar nada.</p>
            {NOVEDADES.map((e, i) => {
              const items = e.items.filter((x) => !x.centro || K.centro);
              return (
                <div key={e.v} className={'nov-entrega' + (i === 0 ? ' actual' : '')}>
                  <div className="nov-cab"><b>Versión {e.v}</b>{i === 0 && <span className="nov-tag">Actual</span>}<span className="mutado">{fecha(e.fecha)}</span></div>
                  <div className="nov-tit">{e.titulo}</div>
                  <ul>{items.map((x) => <li key={x.t}>{x.t}</li>)}</ul>
                </div>
              );
            })}
            <button className="boton chico" style={{ width: 'auto' }} onClick={() => setAbierto(false)}>Cerrar</button>
          </div>
        </div>, document.body,
      )}
    </>
  );
}
