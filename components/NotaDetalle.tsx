'use client';
import { useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { fechaHoraDe, type Nota, type Adenda } from '@/lib/expediente';
import { fechaCorta } from '@/lib/opciones';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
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
  const [adendas, setAdendas] = useState<Adenda[]>([]);
  const [nueva, setNueva] = useState('');
  const [abierta, setAbierta] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const cargarAdendas = () => crearClienteNavegador().from('notas_adendas').select('*').eq('nota_id', nota.id).order('creado_en')
    .then(({ data }) => setAdendas((data as Adenda[]) || []));
  useEffect(() => { cargarAdendas(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [nota.id]);
  async function generar() {
    const m = await miConsultorio().catch(() => null);
    return pdfNota(nota, paciente!, m?.nombre || '', m?.cedula, adendas);
  }
  async function agregarAdenda() {
    if (!nueva.trim()) return;
    setGuardando(true);
    const m = await miConsultorio();
    const { error } = await crearClienteNavegador().from('notas_adendas').insert({ nota_id: nota.id, consultorio_id: m.consultorio_id, paciente_id: nota.paciente_id, texto: nueva.trim() });
    setGuardando(false);
    if (error) { setMsg(/notas_adendas|relation|schema cache/.test(error.message) ? 'Falta correr el SQL 14 en Supabase.' : error.message); return; }
    await anotarBitacora('ADENDA', 'notas_sesion', paciente?.codigo || nota.paciente_id, 'Adenda a la sesión ' + (nota.numero ?? '') + ' del ' + nota.fecha);
    setNueva(''); setAbierta(false); cargarAdendas();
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
        <p className="mutado" style={{ margin: '-4px 0 12px', fontSize: 12.5 }}>
          Registrada el {fechaHoraDe(nota.creado_en)}{nota.autor ? ' · Elaboró: ' + nota.autor : ''}{nota.autor_cedula ? ' · Céd. prof. ' + nota.autor_cedula : ''} · 🔒 Nota fija (NOM-004): las correcciones se agregan como adenda.
        </p>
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
        <div className="adendas">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ margin: 0 }}>Adendas {adendas.length ? `(${adendas.length})` : ''}</h4>
            {!abierta && <button className="boton sec chico" onClick={() => setAbierta(true)}>+ Agregar adenda</button>}
          </div>
          {adendas.map((a) => (
            <div key={a.id} className="adenda"><small>{fechaHoraDe(a.creado_en)}{a.autor ? ' · ' + a.autor : ''}{a.autor_cedula ? ' · Céd. prof. ' + a.autor_cedula : ''}</small><p>{a.texto}</p></div>
          ))}
          {!adendas.length && !abierta && <p className="mutado" style={{ fontSize: 13, margin: '6px 0 0' }}>Sin adendas.</p>}
          {abierta && (
            <div style={{ marginTop: 8 }}>
              <textarea rows={3} value={nueva} onChange={(e) => setNueva(e.target.value)} placeholder="Corrección o información agregada (quedará con fecha, hora y su nombre; no se puede borrar)" />
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <button className="boton chico" style={{ width: 'auto' }} disabled={guardando || !nueva.trim()} onClick={agregarAdenda}>{guardando ? 'Guardando…' : 'Guardar adenda'}</button>
                <button className="boton sec chico" onClick={() => { setAbierta(false); setNueva(''); }}>Cancelar</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
