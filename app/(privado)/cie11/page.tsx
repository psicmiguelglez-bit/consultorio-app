'use client';
import { useState } from 'react';
import Cie11Buscador from '@/components/Cie11Buscador';
import { cie11Navegador, type Cie11Sel } from '@/lib/cie11';

/** Consulta de la CIE-11 oficial de la OMS, en español, dentro de la plataforma. */
export default function ConsultarCie11() {
  const [vistos, setVistos] = useState<Cie11Sel[]>([]);
  const [copiado, setCopiado] = useState('');
  function copiar(s: Cie11Sel) {
    const t = s.code + ' ' + s.title;
    navigator.clipboard?.writeText(t).then(() => { setCopiado(s.code); setTimeout(() => setCopiado(''), 1500); }).catch(() => {});
  }
  return (
    <>
      <div className="page-header"><div><h2>🌐 Consultar CIE-11</h2><p>Clasificación Internacional de Enfermedades, 11.ª revisión (OMS), versión oficial en español</p></div></div>
      <div className="card" style={{ marginBottom: 16 }}><div className="card-body">
        <p style={{ marginTop: 0 }}>Escriba un diagnóstico, un síntoma o un código (por ejemplo «déficit de atención», «autismo», «6A02»). Al abrir cada resultado verá su descripción, inclusiones y exclusiones; al elegirlo queda abajo para copiarlo a su informe. El capítulo de salud mental es el <b>06 · Trastornos mentales, del comportamiento y del neurodesarrollo</b>.</p>
        <Cie11Buscador onElegir={(s) => setVistos((v) => [s, ...v.filter((x) => x.code !== s.code)].slice(0, 15))} />
      </div></div>
      {vistos.length > 0 && (
        <div className="card"><div className="card-body">
          <h3 style={{ marginTop: 0 }}>Códigos elegidos</h3>
          <table className="data-table"><thead><tr><th>Código</th><th>Diagnóstico</th><th></th></tr></thead>
            <tbody>{vistos.map((s) => (
              <tr key={s.code}><td><b>{s.code}</b></td><td>{s.title}</td>
                <td style={{ whiteSpace: 'nowrap' }}><button className="boton sec chico" onClick={() => copiar(s)}>{copiado === s.code ? '✅ Copiado' : '📋 Copiar'}</button>{' '}
                  <a className="boton sec chico" href={cie11Navegador(s.code)} target="_blank" rel="noreferrer">Ver en la OMS ↗</a></td></tr>
            ))}</tbody></table>
        </div></div>
      )}
    </>
  );
}
