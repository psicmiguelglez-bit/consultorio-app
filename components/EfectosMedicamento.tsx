'use client';
import { useState } from 'react';
import { MEDS } from '@/lib/psicofarma';
import { sinAcentos } from '@/lib/opciones';

/* Campo «Medicamentos actuales» con ventana de efectos secundarios (dic 2026):
   al escribir el medicamento y dar Enter se abre una ventana flotante con los efectos secundarios de PsicoFarma,
   para preguntarlos en ese momento. Los que el paciente refiere se pueden anotar en el expediente. */
type Med = (typeof MEDS)[number];
const norm = (t: string) => ' ' + sinAcentos(String(t || '')).replace(/[^a-z0-9]+/g, ' ') + ' ';
export function buscarMeds(texto: string): Med[] {
  const t = norm(texto);
  return MEDS.filter((m) => [m.nm, ...String(m.cm || '').split(/[,/]/)].map((x) => norm(x).trim()).filter((x) => x.length >= 4).some((x) => t.includes(' ' + x + ' ')));
}
const efectos = (ef: string) => String(ef || '').split(/[,;]|\s+y\s+(?=[a-záéíóúñ])/i).map((x) => x.trim()).filter(Boolean);

export default function EfectosMedicamento({ valor, onCambio, referidos, onReferidos }: { valor: string; onCambio: (v: string) => void; referidos: string; onReferidos: (v: string) => void }) {
  const [meds, setMeds] = useState<Med[] | null>(null);
  const [marcados, setMarcados] = useState<Record<string, boolean>>({});
  const [nada, setNada] = useState(false);
  const abrir = () => { const r = buscarMeds(valor); setNada(!r.length); setMeds(r.length ? r : null); setMarcados({}); };
  const anotar = () => {
    const sel = Object.keys(marcados).filter((k) => marcados[k]);
    if (sel.length) {
      const hoy = new Date().toLocaleDateString('es-MX');
      onReferidos((referidos ? referidos + '\n' : '') + hoy + ': ' + sel.join('; '));
    }
    setMeds(null);
  };
  return (
    <div className="ancho">
      <label htmlFor="f_medicamentos">Medicamentos actuales</label>
      <div style={{ display: 'flex', gap: 8 }}>
        <input id="f_medicamentos" value={valor} placeholder="Nombre y dosis; dé Enter para ver los efectos secundarios" onChange={(e) => { onCambio(e.target.value); setNada(false); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); abrir(); } }} />
        <button type="button" className="boton sec chico" onClick={abrir} title="Ver efectos secundarios">💊 Efectos</button>
      </div>
      {nada && valor.trim() && <div className="mutado" style={{ fontSize: 12.5, marginTop: 4 }}>No encontré ese medicamento en PsicoFarma (revise cómo está escrito; el catálogo es de psicofármacos).</div>}
      {referidos && <div style={{ marginTop: 8 }}><label htmlFor="f_efectos_ref">Efectos secundarios que refiere</label><textarea id="f_efectos_ref" rows={2} value={referidos} onChange={(e) => onReferidos(e.target.value)} /></div>}
      {meds && (
        <div className="ef-flotante" role="dialog" aria-label="Efectos secundarios">
          <div className="ef-cab"><b>Efectos secundarios para preguntar</b><button type="button" className="boton sec chico" onClick={() => setMeds(null)}>✕</button></div>
          <p className="mutado" style={{ margin: '0 0 8px', fontSize: 12.5 }}>Pregunte uno por uno y marque los que el paciente sí tiene.</p>
          {meds.map((m) => (
            <div key={m.id} className="ef-med">
              <div className="ef-nom">{m.nm} <span className="mutado">· {m.cl}</span></div>
              {efectos(m.ef).map((x) => { const k = m.nm + ': ' + x; return (
                <label key={k} className="ef-item"><input type="checkbox" checked={!!marcados[k]} onChange={(e) => setMarcados({ ...marcados, [k]: e.target.checked })} /> {x}</label>); })}
            </div>))}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 10 }}>
            <button type="button" className="boton sec chico" onClick={() => setMeds(null)}>Cerrar</button>
            <button type="button" className="boton chico" onClick={anotar}>Anotar los marcados</button>
          </div>
          <div className="mutado" style={{ fontSize: 11.5, marginTop: 6 }}>Fuente: PsicoFarma (catálogo de la plataforma). Información de apoyo; el manejo del medicamento lo decide el médico.</div>
        </div>)}
    </div>);
}
