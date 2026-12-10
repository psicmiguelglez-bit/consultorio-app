'use client';
import { useMemo, useState } from 'react';
import { MEDS, LEYENDA, REVISION, PSICOEDU } from '@/lib/psicofarma';
import { sinAcentos } from '@/lib/opciones';
import { Ficha } from '@/components/MedicamentosPaciente';

/** Catálogo PsicoFarma: consulta de los 47 fármacos y revisión de los cambios de diciembre de 2026 */
export default function PsicoFarma() {
  const [q, setQ] = useState('');
  const [solo, setSolo] = useState(false);
  const [abierto, setAbierto] = useState<number | null>(null);
  const cambiados = MEDS.filter((m) => m.act?.length || m.nuevo || m.vaRev);
  const lista = useMemo(() => {
    const pal = sinAcentos(q).split(/\s+/).filter(Boolean);
    return MEDS.filter((m) => (!solo || m.act?.length || m.nuevo || m.vaRev)
      && pal.every((w) => sinAcentos(m.nm + ' ' + m.cm + ' ' + m.cl + ' ' + m.tr.join(' ')).includes(w)));
  }, [q, solo]);
  const n = (f: (m: typeof MEDS[number]) => unknown) => MEDS.filter(f).length;

  return (
    <div>
      <h1>💊 PsicoFarma</h1>
      <p className="pf-leyenda">{LEYENDA}</p>
      <div className="pf-act" style={{ marginBottom: 12 }}>
        <div className="pf-et">Revisión del {REVISION} · pendiente de verificar por el Mtro. González</div>
        <ul>
          <li><b>{n((m) => m.act?.length && !m.nuevo)}</b> fármacos con avisos o guías nuevas (2024-2026), cada uno con su fuente.</li>
          <li><b>{n((m) => m.nuevo)}</b> fármacos nuevos: {MEDS.filter((m) => m.nuevo).map((m) => m.nm).join(', ')}.</li>
          <li><b>{n((m) => m.vaRev)}</b> presentaciones reescritas (del 23 en adelante estaban desfasadas en el programa original).</li>
          <li>Psicoeducación nueva: «{PSICOEDU.filter((p) => p.nuevo).map((p) => p.sit).join('», «')}».</li>
          <li>Regla de síndrome serotoninérgico corregida: solo cuenta fármacos que aumentan serotonina (ISRS, IRSN, tricíclicos, trazodona, vortioxetina).</li>
        </ul>
      </div>
      <div className="pf-cat-cab">
        <input type="search" placeholder="Buscar por nombre, marca, clase o trastorno…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="boton sec chico" style={{ width: 'auto' }} onClick={() => setSolo((v) => !v)}>{solo ? '☑' : '☐'} Solo los cambiados ({cambiados.length})</button>
        <span className="mutado">{lista.length} de {MEDS.length}</span>
      </div>
      {lista.map((m) => (
        <div key={m.id} className="pf-tarjeta">
          <div className="pf-tarj-cab" style={{ cursor: 'pointer' }} onClick={() => setAbierto(abierto === m.id ? null : m.id)}>
            <div>
              <b className="pf-nm">{m.nm}</b><span className="pf-cl">{m.cl}</span>
              {m.acb ? <span className={'pf-acb n' + Math.min(m.acb, 3)}>ACB {m.acb}</span> : null}
              {m.nuevo ? <span className="pf-nuevo">🆕 nuevo</span> : m.act?.length ? <span className="pf-nuevo">🆕 actualizado</span> : m.vaRev ? <span className="pf-nuevo">presentación corregida</span> : null}
              <div className="pf-meta"><span>{m.cm}</span><span>{m.tr.join(' · ')}</span></div>
            </div>
            <span className="chip">{abierto === m.id ? '▲' : '▼'}</span>
          </div>
          {abierto === m.id && <Ficha m={m} />}
        </div>
      ))}
    </div>
  );
}
