'use client';
import { useCallback, useEffect, useState } from 'react';
import Cie11Buscador from './Cie11Buscador';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio } from '@/lib/consultorio';
import { hoyISO, fechaCorta } from '@/lib/opciones';
import { hora12, pesos, etiquetaEstatus } from '@/lib/fechas';
import { MOTIVOS_ALTA, ESTADOS_ALTA, TIPOS_SEGUIMIENTO, masMeses, type Alta } from '@/lib/altas';
import { imprimirResumenAlta } from './ResumenAltaImprimir';
import { pdfAlta, nombreAlta, aDriveSiConectado } from '@/lib/expedientePDF';
import { subirArchivo, mensajeDrive } from '@/lib/drive';

type Cita = { id: string; fecha: string; hora_inicio: string; estatus: string; costo: number | null };

export default function HistorialPaciente({ id, nombre, codigo, ingreso, estatus, onCambio }: {
  id: string; nombre: string; codigo: string; ingreso: string | null; estatus: string; onCambio: () => void;
}) {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [pagado, setPagado] = useState(0);
  const [altas, setAltas] = useState<Alta[]>([]);
  const [abrirAlta, setAbrirAlta] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const [c, p, a] = await Promise.all([
      sb.from('citas').select('id, fecha, hora_inicio, estatus, costo').eq('paciente_id', id).order('fecha').order('hora_inicio'),
      sb.from('pagos').select('monto').eq('paciente_id', id).eq('anulado', false),
      sb.from('altas').select('*').eq('paciente_id', id).order('fecha_alta', { ascending: false }),
    ]);
    setCitas((c.data as Cita[]) || []);
    setPagado(((p.data as { monto: number }[]) || []).reduce((s, x) => s + Number(x.monto), 0));
    setAltas((a.data as Alta[]) || []);
  }, [id]);
  useEffect(() => { cargar(); }, [cargar]);

  const hoy = hoyISO();
  const real = citas.filter((c) => c.estatus === 'REALIZADA');
  const faltas = citas.filter((c) => c.estatus === 'FALTO').length;
  const proximas = citas.filter((c) => c.estatus === 'PROGRAMADA' && c.fecha >= hoy);
  const devengado = real.reduce((s, c) => s + (Number(c.costo) || 0), 0);
  const saldo = devengado - pagado;

  async function reingreso() {
    setError('');
    const { error } = await crearClienteNavegador().rpc('reingresar_paciente', { p_paciente: id });
    if (error) { setError(error.message); return; }
    onCambio(); cargar();
  }

  return (
    <div className="seccion">
      <div className="fila-titulo" style={{ marginBottom: 6 }}>
        <h2>Historial del paciente</h2>
        {estatus === 'ALTA'
          ? <button type="button" className="boton sec chico" onClick={reingreso}>↩ Reingreso (volver a ACTIVO)</button>
          : <button type="button" className="boton chico" onClick={() => setAbrirAlta(true)}>🏁 Dar de alta</button>}
      </div>
      <div className="kpis" style={{ marginBottom: 8 }}>
        <div className="kpi"><small>Sesiones realizadas</small><b>{real.length}</b><span>{real.length ? `${fechaCorta(real[0].fecha)} a ${fechaCorta(real[real.length - 1].fecha)}` : 'sin sesiones'}</span></div>
        <div className="kpi"><small>Faltas</small><b>{faltas}</b><span>{citas.length ? Math.round((100 * faltas) / Math.max(1, faltas + real.length)) + ' % de inasistencia' : ''}</span></div>
        <div className="kpi"><small>Pagado / generado</small><b>{pesos(pagado)}</b><span>de {pesos(devengado)}</span></div>
        <div className="kpi"><small>Saldo</small><b style={{ color: saldo > 0.5 ? '#b45309' : '#166534' }}>{saldo > 0.5 ? pesos(saldo) : 'Al corriente'}</b><span>{saldo > 0.5 ? 'por cobrar' : ''}</span></div>
      </div>
      {proximas.length > 0 && <p className="mutado" style={{ margin: '4px 0' }}>Próximas citas: {proximas.slice(0, 4).map((c) => fechaCorta(c.fecha).slice(0, 5) + ' ' + hora12(c.hora_inicio)).join(' · ')}</p>}
      {altas.length > 0 && (
        <div style={{ marginTop: 8 }}>
          {altas.map((a) => (
            <div key={a.id} className="alta-linea">
              <b>🏁 Alta {fechaCorta(a.fecha_alta)}</b> · {a.motivo === 'Otro' ? a.motivo_otro : a.motivo}{a.estado_al_alta ? ' · ' + a.estado_al_alta : ''}
              {a.reingreso ? <span className="mutado"> · reingresó {fechaCorta(a.reingreso)}</span> : null}
              <button type="button" className="chip" style={{ marginLeft: 8 }} onClick={() => imprimirResumenAlta(a, nombre, codigo, ingreso, '')}>🖨 Hoja de egreso</button>
              <button type="button" className="chip" style={{ marginLeft: 4 }} title="Guardar el resumen en PDF en su Google Drive" onClick={async () => {
                try {
                  const m = await miConsultorio().catch(() => null);
                  await subirArchivo(id, await pdfAlta(a, { id, codigo, nombre_completo: nombre, fecha_ingreso: ingreso }, m?.nombre || '', m?.cedula), nombreAlta(a), 'Alta');
                  alert('Resumen de alta guardado en su Drive.');
                } catch (e) { alert(mensajeDrive(e)); }
              }}>📁 A Drive</button>
            </div>
          ))}
        </div>
      )}
      <details style={{ marginTop: 8 }}>
        <summary className="mutado" style={{ cursor: 'pointer' }}>Ver todas las citas ({citas.length})</summary>
        <table className="tabla compacta" style={{ marginTop: 8 }}>
          <thead><tr><th>Fecha</th><th>Hora</th><th>Estatus</th><th>Costo</th></tr></thead>
          <tbody>{[...citas].reverse().map((c) => (
            <tr key={c.id}><td>{fechaCorta(c.fecha)}</td><td>{hora12(c.hora_inicio)}</td><td><span className={'est ' + c.estatus}>{etiquetaEstatus(c.estatus)}</span></td><td>{c.costo ? pesos(Number(c.costo)) : '—'}</td></tr>
          ))}</tbody>
        </table>
      </details>
      {error && <p className="error">{error}</p>}
      {abrirAlta && (
        <ModalAlta id={id} nombre={nombre} codigo={codigo} ingreso={ingreso} sesiones={real.length} futuras={proximas.length}
          onCerrar={() => setAbrirAlta(false)} onListo={() => { setAbrirAlta(false); onCambio(); cargar(); }} />
      )}
    </div>
  );
}

function ModalAlta({ id, nombre, codigo, ingreso, sesiones, futuras, onCerrar, onListo }: {
  id: string; nombre: string; codigo: string; ingreso: string | null; sesiones: number; futuras: number; onCerrar: () => void; onListo: () => void;
}) {
  const [f, setF] = useState({ fecha: hoyISO(), motivo: '', otro: '', estado: '', comentarios: '', recomendaciones: '', seg: false, fseg: masMeses(3), tseg: 'Llamada', cancelar: futuras > 0, dxf: '', cie: '', evol: '', pron: '' });
  // Hoja de egreso: el diagnóstico final se propone con el del historial clínico (usted lo confirma o corrige)
  useEffect(() => {
    crearClienteNavegador().from('historial_clinico').select('datos').eq('paciente_id', id).maybeSingle().then(({ data }) => {
      const d = (data?.datos || {}) as Record<string, string>;
      setF((x) => ({ ...x, dxf: x.dxf || d.DiagnosticoPrincipal || '', cie: x.cie || d.CodigoCIE11 || '' }));
    });
  }, [id]);
  const [error, setError] = useState('');
  const [confirmar, setConfirmar] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const set = (k: keyof typeof f, v: string | boolean) => { setF((x) => ({ ...x, [k]: v })); setConfirmar(false); };

  async function guardar() {
    setError('');
    if (!f.motivo) { setError('Elija el motivo del alta.'); return; }
    if (f.motivo === 'Otro' && !f.otro.trim()) { setError('Escriba el motivo.'); return; }
    if (!confirmar) { setConfirmar(true); return; }
    setGuardando(true);
    const sb = crearClienteNavegador();
    const { data, error } = await sb.rpc('dar_alta', {
      p_paciente: id, p_fecha: f.fecha, p_motivo: f.motivo, p_motivo_otro: f.otro, p_estado: f.estado, p_comentarios: f.comentarios,
      p_recomendaciones: f.recomendaciones, p_seguimiento: f.seg, p_fecha_seg: f.seg ? f.fseg : null, p_tipo_seg: f.tseg, p_cancelar_futuras: f.cancelar,
    });
    setGuardando(false);
    if (error) { setError(error.message.includes('dar_alta') ? 'Falta ejecutar en Supabase el archivo 6_altas.sql.' : error.message); setConfirmar(false); return; }
    const m = await miConsultorio().catch(() => null);
    const extra = { diagnostico_final: f.dxf.trim() || null, codigo_cie11: f.cie.trim() || null, resumen_evolucion: f.evol.trim() || null, pronostico: f.pron.trim() || null };
    if (Object.values(extra).some(Boolean)) {
      const { error: eX } = await sb.from('altas').update(extra).eq('id', data as string);
      if (eX) window.alert('El alta quedó registrada, pero el diagnóstico final, la evolución y el pronóstico no se guardaron: falta correr en Supabase el SQL 28 (hoja de egreso).');
    }
    const { data: a } = await sb.from('altas').select('*').eq('id', data as string).maybeSingle();
    let drive = '';
    if (a) {
      setGuardando(true);
      drive = await aDriveSiConectado(id, () => pdfAlta(a as Alta, { id, codigo, nombre_completo: nombre, fecha_ingreso: ingreso }, m?.nombre || '', m?.cedula), nombreAlta(a as Alta), 'Alta');
      setGuardando(false);
    }
    if (a && window.confirm('Alta registrada.' + (drive ? ' ' + drive + '.' : '') + ' ¿Imprimir la hoja de egreso?')) imprimirResumenAlta(a as Alta, nombre, codigo, ingreso, m?.nombre || '', m?.cedula);
    onListo();
  }

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
        <div className="fila-titulo" style={{ marginBottom: 4 }}><h2 style={{ margin: 0, fontSize: 18 }}>🏁 Alta de {nombre}</h2><button type="button" className="boton sec chico" onClick={onCerrar}>✕</button></div>
        <p className="mutado" style={{ marginTop: 0 }}>ID {codigo} · ingreso {fechaCorta(ingreso)} · {sesiones} sesiones realizadas</p>
        <div className="rejilla">
          <div><label>Fecha de alta</label><input type="date" value={f.fecha} onChange={(e) => set('fecha', e.target.value)} /></div>
          <div><label>Estado al alta</label><select value={f.estado} onChange={(e) => set('estado', e.target.value)}><option value="">—</option>{ESTADOS_ALTA.map((x) => <option key={x}>{x}</option>)}</select></div>
          <div className="ancho"><label>Motivo del alta</label><select value={f.motivo} onChange={(e) => set('motivo', e.target.value)}><option value="">(Elegir)</option>{MOTIVOS_ALTA.map((x) => <option key={x}>{x}</option>)}</select></div>
          {f.motivo === 'Otro' && <div className="ancho"><label>¿Cuál?</label><input value={f.otro} onChange={(e) => set('otro', e.target.value)} /></div>}
        </div>
        <label>Diagnóstico final (DSM-5-TR / CIE-10)</label>
        <textarea value={f.dxf} onChange={(e) => set('dxf', e.target.value)} style={{ minHeight: 44 }} placeholder="Se propone el del historial clínico; corríjalo si cambió" />
        <label>Código CIE-11</label>
        <input value={f.cie} onChange={(e) => set('cie', e.target.value)} placeholder="Ej: 6A05.0 Trastorno por déficit de atención con hiperactividad…" />
        <div style={{ marginTop: 4 }}><Cie11Buscador onElegir={(x) => set('cie', x.code + ' ' + x.title)} /></div>
        <label>Resumen de la evolución y del tratamiento</label>
        <textarea value={f.evol} onChange={(e) => set('evol', e.target.value)} placeholder="Qué se trabajó, cómo respondió, situación al cierre…" />
        <label>Pronóstico</label>
        <input value={f.pron} onChange={(e) => set('pron', e.target.value)} placeholder="Ej: Favorable, si continúa el apoyo en casa y en la escuela" />
        <label>Comentarios del psicólogo</label>
        <textarea value={f.comentarios} onChange={(e) => set('comentarios', e.target.value)} placeholder="Resumen del proceso, logros, situación al cierre…" />
        <label>Recomendaciones al paciente / familia (opcional)</label>
        <textarea value={f.recomendaciones} onChange={(e) => set('recomendaciones', e.target.value)} style={{ minHeight: 50 }} />
        <div className="caja-gris">
          <label style={{ margin: 0, cursor: 'pointer' }}><input type="checkbox" checked={f.seg} onChange={(e) => set('seg', e.target.checked)} style={{ width: 'auto', marginRight: 6 }} />Programar seguimiento</label>
          {f.seg && (
            <div style={{ marginTop: 8 }}>
              {[1, 3, 6, 12].map((n) => <button type="button" key={n} className="chip" style={{ marginRight: 6 }} onClick={() => set('fseg', masMeses(n))}>{n === 12 ? '1 año' : n + (n === 1 ? ' mes' : ' meses')}</button>)}
              <div className="rejilla" style={{ marginTop: 6 }}>
                <input type="date" value={f.fseg} onChange={(e) => set('fseg', e.target.value)} />
                <select value={f.tseg} onChange={(e) => set('tseg', e.target.value)}>{TIPOS_SEGUIMIENTO.map((x) => <option key={x}>{x}</option>)}</select>
              </div>
            </div>
          )}
        </div>
        {futuras > 0 && (
          <label style={{ fontWeight: 400, cursor: 'pointer' }}><input type="checkbox" checked={f.cancelar} onChange={(e) => set('cancelar', e.target.checked)} style={{ width: 'auto', marginRight: 6 }} />
            Cancelar sus <b>{futuras}</b> cita(s) programada(s) desde la fecha de alta</label>
        )}
        <div className="acciones" style={{ position: 'static' }}>
          <button type="button" className="boton chico" disabled={guardando} onClick={guardar}>
            {guardando ? 'Guardando…' : confirmar ? '✔ Sí, dar de alta a ' + nombre.split(' ')[0] : '🏁 Dar de alta'}
          </button>
          <span className="error" style={{ margin: 0 }}>{error}</span>
        </div>
      </div>
    </div>
  );
}
