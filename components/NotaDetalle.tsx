'use client';
import { useState } from 'react';
import type { Nota } from '@/lib/expediente';
import { fechaCorta } from '@/lib/opciones';
import { miConsultorio } from '@/lib/consultorio';
import { descargarBlob } from '@/lib/pdf';
import { subirArchivo, mensajeDrive } from '@/lib/drive';
import { pdfNota, nombreNota, type PacPDF } from '@/lib/expedientePDF';

function Bloque({ t, v, c }: { t: string; v: string | null; c: string }) {
  return <div className={'nota-soap-card ' + c}><h4>{t}</h4><p>{v || '—'}</p></div>;
}

/** Ventana con la nota completa (SOAP o evolución), como «Ver completo» del original */
export default function NotaDetalle({ nota, paciente, onCerrar }: { nota: Nota; paciente?: PacPDF; onCerrar: () => void }) {
  const soap = nota.subjetivo || nota.objetivo || nota.analisis || nota.plan;
  const [msg, setMsg] = useState('');
  async function generar() {
    const m = await miConsultorio().catch(() => null);
    return pdfNota(nota, paciente!, m?.nombre || '');
  }
  async function descargar() { setMsg('Generando…'); descargarBlob(await generar(), nombreNota(nota)); setMsg(''); }
  async function aDrive() {
    setMsg('Guardando en su Drive…');
    try { await subirArchivo(paciente!.id, await generar(), nombreNota(nota), 'Nota de sesión'); setMsg('✅ Guardado en su Drive'); }
    catch (e) { setMsg('⚠ ' + mensajeDrive(e)); }
  }
  return (
    <div className="modal-fondo" onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}>
      <div className="modal" style={{ maxWidth: 760 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0 }}>📋 Sesión #{nota.numero ?? '?'} — {fechaCorta(nota.fecha)}</h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            {paciente && <button className="boton sec chico" onClick={descargar}>📄 PDF</button>}
            {paciente && <button className="boton sec chico" onClick={aDrive}>📁 Guardar en Drive</button>}
            <button className="boton sec chico" onClick={onCerrar}>✕ Cerrar</button>
          </div>
        </div>
        {msg && <p className="mutado" style={{ margin: '-6px 0 10px', textAlign: 'right' }}>{msg}</p>}
        {soap ? (
          <div className="nota-soap-grid">
            <Bloque t="S — Subjetivo" v={nota.subjetivo} c="subjetivo" />
            <Bloque t="O — Objetivo" v={nota.objetivo} c="objetivo" />
            <Bloque t="A — Análisis" v={nota.analisis} c="analisis" />
            <Bloque t="P — Plan" v={nota.plan} c="plan" />
          </div>
        ) : (
          <div className="nota-soap-grid">
            <Bloque t="Temas tratados" v={nota.temas} c="subjetivo" />
            <Bloque t="Intervención" v={nota.intervencion} c="objetivo" />
            <Bloque t="Cambios observados" v={nota.cambios} c="analisis" />
            <Bloque t="Tareas asignadas" v={nota.tareas} c="plan" />
          </div>
        )}
        {(nota.pruebas || nota.plantilla) && (
          <div className="nota-extras">
            {nota.pruebas && <div className="nota-extra-row"><span className="extra-label">Pruebas aplicadas</span><span className="extra-value">{nota.pruebas}</span></div>}
            {nota.plantilla && <div className="nota-extra-row"><span className="extra-label">Plantilla</span><span className="extra-value">{nota.plantilla}</span></div>}
          </div>
        )}
        {nota.observaciones && <div className="nota-obs-block"><h4>Observaciones adicionales</h4><p>{nota.observaciones}</p></div>}
      </div>
    </div>
  );
}
