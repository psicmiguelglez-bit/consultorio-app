'use client';
import Cie11Buscador from './Cie11Buscador';
import { useCallback, useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { crearPDF, descargarBlob } from '@/lib/pdf';
import { subirArchivo, mensajeDrive, nombreArchivo } from '@/lib/drive';
import { fechaCorta, edadDe, hoyISO } from '@/lib/opciones';
import { fechaHoraDe } from '@/lib/expediente';

type Ref = {
  id: string; paciente_id: string; tipo: 'REFERENCIA' | 'INTERCONSULTA'; fecha: string; dirigido_a: string | null; especialidad: string | null;
  urgencia: string; motivo: string; resumen: string | null; impresion: string | null; pruebas: string | null; solicitud: string | null;
  autor: string | null; autor_cedula: string | null; creado_en: string;
};
type Pac = { id: string; codigo: string; nombre_completo: string; fecha_nacimiento?: string | null; datos?: Record<string, string> | null };

const ESPECIALIDADES = ['Psiquiatría', 'Paidopsiquiatría', 'Neurología', 'Neuropediatría', 'Pediatría', 'Medicina general', 'Audiología', 'Oftalmología', 'Terapia de lenguaje', 'Terapia ocupacional', 'Educación especial / USAER', 'Otra'];

function pdfReferencia(r: Ref, p: Pac) {
  const edad = edadDe(p.fecha_nacimiento || null);
  return crearPDF({
    titulo: r.tipo === 'INTERCONSULTA' ? 'Solicitud de interconsulta' : 'Nota de referencia',
    filas: [
      ['Paciente', p.nombre_completo], ['ID', p.codigo], ['Edad', edad != null ? edad + ' años' : ''], ['Sexo', p.datos?.genero || ''],
      ['Fecha y hora', fechaHoraDe(r.creado_en)], ['Dirigido a', [r.dirigido_a, r.especialidad].filter(Boolean).join(' · ')], ['Prioridad', r.urgencia],
    ],
    secciones: [
      { t: 'Motivo de la ' + (r.tipo === 'INTERCONSULTA' ? 'interconsulta' : 'referencia'), texto: r.motivo },
      { t: 'Resumen clínico y estado actual', texto: r.resumen },
      { t: 'Impresión diagnóstica', texto: r.impresion },
      { t: 'Estudios y pruebas realizadas', texto: r.pruebas },
      { t: 'Se solicita', texto: r.solicitud },
    ].filter((x) => x.texto),
    firma: r.autor || '',
    cedula: r.autor_cedula,
  });
}

/** Notas de referencia e interconsulta (NOM-004): se registran, se imprimen y no se modifican */
export default function Referencias({ p }: { p: Pac }) {
  const [lista, setLista] = useState<Ref[]>([]);
  const [nueva, setNueva] = useState(false);
  const [msg, setMsg] = useState('');
  const vacio = { tipo: 'REFERENCIA', dirigido_a: '', especialidad: 'Psiquiatría', urgencia: 'Ordinaria', motivo: '', resumen: '', impresion: '', pruebas: '', solicitud: '' };
  const [f, setF] = useState<Record<string, string>>(vacio);
  const cargar = useCallback(async () => {
    const { data, error } = await crearClienteNavegador().from('referencias').select('*').eq('paciente_id', p.id).order('creado_en', { ascending: false });
    if (error) setMsg(/referencias|relation|schema cache/.test(error.message) ? 'Falta correr el SQL 14 en Supabase.' : error.message);
    setLista((data as Ref[]) || []);
  }, [p.id]);
  useEffect(() => { cargar(); }, [cargar]);
  const c = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function guardar() {
    if (!f.motivo.trim()) { setMsg('Escriba el motivo.'); return; }
    const m = await miConsultorio();
    const fila = { consultorio_id: m.consultorio_id, paciente_id: p.id, fecha: hoyISO(), ...Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim() || null])) };
    const { data, error } = await crearClienteNavegador().from('referencias').insert(fila).select('*').single();
    if (error) { setMsg(error.message); return; }
    await anotarBitacora('REFERENCIA', 'referencias', p.codigo, (f.tipo === 'INTERCONSULTA' ? 'Interconsulta' : 'Referencia') + ' a ' + (f.especialidad || f.dirigido_a));
    setF(vacio); setNueva(false); setMsg('✅ Guardada. Ya puede imprimirla.');
    await cargar();
    if (data) descargarBlob(await pdfReferencia(data as Ref, p), nombreArchivo((data as Ref).fecha, 'Referencia', (data as Ref).especialidad || ''));
  }
  async function pdf(r: Ref) { descargarBlob(await pdfReferencia(r, p), nombreArchivo(r.fecha, 'Referencia', r.especialidad || '')); }
  async function drive(r: Ref) {
    setMsg('Guardando en su Drive…');
    try { await subirArchivo(p.id, await pdfReferencia(r, p), nombreArchivo(r.fecha, 'Referencia', r.especialidad || ''), 'Referencia'); setMsg('✅ Guardada en su Drive'); }
    catch (e) { setMsg('⚠ ' + mensajeDrive(e)); }
  }

  return (
    <div className="card">
      <div className="card-header"><h3>Referencias e interconsultas</h3>{!nueva && <button className="boton chico" style={{ width: 'auto' }} onClick={() => setNueva(true)}>+ Nueva referencia o interconsulta</button>}</div>
      <div className="card-body">
        {msg && <p className="mutado" style={{ marginTop: 0 }}>{msg}</p>}
        {nueva && (
          <div className="ref-form">
            <div className="rejilla">
              <div><label>Tipo</label><select value={f.tipo} onChange={c('tipo')}><option value="REFERENCIA">Referencia (envío a otro profesional)</option><option value="INTERCONSULTA">Interconsulta (opinión de otro especialista)</option></select></div>
              <div><label>Prioridad</label><select value={f.urgencia} onChange={c('urgencia')}><option>Ordinaria</option><option>Preferente</option><option>Urgente</option></select></div>
              <div><label>Especialidad</label><select value={f.especialidad} onChange={c('especialidad')}>{ESPECIALIDADES.map((x) => <option key={x}>{x}</option>)}</select></div>
              <div><label>Dirigido a (profesional o institución)</label><input value={f.dirigido_a} onChange={c('dirigido_a')} placeholder="Opcional" /></div>
            </div>
            <label>Motivo *</label><textarea rows={2} value={f.motivo} onChange={c('motivo')} placeholder="Por qué se refiere al paciente" />
            <label>Resumen clínico y estado actual</label><textarea rows={3} value={f.resumen} onChange={c('resumen')} />
            <label>Impresión diagnóstica</label><textarea rows={2} value={f.impresion} onChange={c('impresion')} />
            <Cie11Buscador onElegir={(x) => setF((o) => ({ ...o, impresion: (o.impresion ? o.impresion.trim() + '\n' : '') + 'CIE-11 ' + x.code + ' ' + x.title }))} />
            <label>Estudios y pruebas realizadas</label><textarea rows={2} value={f.pruebas} onChange={c('pruebas')} />
            <label>Se solicita</label><textarea rows={2} value={f.solicitud} onChange={c('solicitud')} placeholder="Qué se pide al profesional que la recibe" />
            <p className="mutado" style={{ fontSize: 12.5 }}>Al guardarla queda con fecha, hora y su nombre, y ya no se puede modificar. Se descarga el PDF para imprimir y firmar.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="boton chico" style={{ width: 'auto' }} onClick={guardar}>Guardar e imprimir</button>
              <button className="boton sec chico" onClick={() => { setNueva(false); setF(vacio); }}>Cancelar</button>
            </div>
          </div>
        )}
        {!nueva && (lista.length === 0 ? <p className="mutado" style={{ margin: 0 }}>Sin referencias registradas.</p> : (
          <table className="data-table">
            <thead><tr><th>Fecha</th><th>Tipo</th><th>A</th><th>Prioridad</th><th>Elaboró</th><th></th></tr></thead>
            <tbody>{lista.map((r) => (
              <tr key={r.id}>
                <td style={{ whiteSpace: 'nowrap' }}>{fechaCorta(r.fecha)}</td><td>{r.tipo === 'INTERCONSULTA' ? 'Interconsulta' : 'Referencia'}</td>
                <td>{[r.especialidad, r.dirigido_a].filter(Boolean).join(' · ')}</td><td>{r.urgencia}</td><td>{r.autor || ''}</td>
                <td style={{ whiteSpace: 'nowrap' }}><button className="table-btn" onClick={() => pdf(r)}>📄 PDF</button> <button className="table-btn" onClick={() => drive(r)}>📁 Drive</button></td>
              </tr>
            ))}</tbody>
          </table>
        ))}
      </div>
    </div>
  );
}
