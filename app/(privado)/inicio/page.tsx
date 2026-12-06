'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { ChartConfiguration } from 'chart.js';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { hoyISO } from '@/lib/opciones';
import { sumarDias, lunesDe, hora12, fechaLarga, pesos, COLOR_SERVICIO, etiquetaEstatus } from '@/lib/fechas';
import Grafica from '@/components/Grafica';
import AgendaRecepcion from '@/components/AgendaRecepcion';

type Pac = { id: string; estatus: string; tipo_paciente: string | null; fuente: string | null; datos: Record<string, string> | null };
type Cita = {
  id: string; fecha: string; hora_inicio: string; estatus: string; costo: number | null; motivo: string | null; paciente_id: string;
  pacientes: { nombre_completo: string; tipo_servicio: string | null; telefono: string | null } | null;
};
const SEL = 'id, fecha, hora_inicio, estatus, costo, motivo, paciente_id, pacientes(nombre_completo, tipo_servicio, telefono)';
const es116 = (p: Pac) => /116/.test(p.fuente || '') || /116/.test(p.datos?.escuela || '');

export default function Dashboard() {
  const hoy = hoyISO();
  const lunes = lunesDe(hoy);
  const desde30 = sumarDias(hoy, -29);
  const [nombre, setNombre] = useState('');
  const [pacs, setPacs] = useState<Pac[]>([]);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [pend, setPend] = useState<Cita[]>([]);
  const [real116, setReal116] = useState(0);
  const [cobradoSemana, setCobradoSemana] = useState(0);
  const [filtro, setFiltro] = useState('todos');
  const [verAlertas, setVerAlertas] = useState(true);
  const [recepcion, setRecepcion] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    miConsultorio().then((m) => setNombre(m.nombre)).catch(() => {});
    const [p, c, x, pg] = await Promise.all([
      sb.from('pacientes').select('id, estatus, tipo_paciente, fuente, datos'),
      sb.from('citas').select(SEL).gte('fecha', desde30).lte('fecha', sumarDias(lunes, 6)).order('fecha').order('hora_inicio'),
      sb.from('citas').select(SEL).lt('fecha', hoy).eq('estatus', 'PROGRAMADA').order('fecha', { ascending: false }).limit(50),
      sb.from('pagos').select('monto').eq('anulado', false).gte('fecha', lunes).lte('fecha', sumarDias(lunes, 6)),
    ]);
    const err = p.error || c.error || x.error;
    if (err) setError(err.message);
    const P = (p.data as Pac[]) || [];
    setPacs(P); setCitas((c.data as unknown as Cita[]) || []); setPend((x.data as unknown as Cita[]) || []);
    setCobradoSemana(((pg.data as { monto: number }[]) || []).reduce((s, r) => s + Number(r.monto), 0));
    const ids116 = P.filter((q) => q.estatus === 'ACTIVO' && es116(q)).map((q) => q.id);
    if (ids116.length) {
      const { count } = await sb.from('citas').select('id', { count: 'exact', head: true }).in('paciente_id', ids116).eq('estatus', 'REALIZADA');
      setReal116(count || 0);
    } else setReal116(0);
  }, [hoy, lunes, desde30]);
  useEffect(() => { cargar(); }, [cargar]);

  async function marcar(c: Cita, estatus: string) {
    const { error } = await crearClienteNavegador().from('citas').update({ estatus }).eq('id', c.id);
    if (error) { setError(error.message); return; }
    await anotarBitacora('ESTATUS', 'citas', c.id, (c.pacientes?.nombre_completo || '') + ' → ' + estatus);
    cargar();
  }

  const k = useMemo(() => {
    const activos = pacs.filter((p) => p.estatus === 'ACTIVO');
    const ids116 = new Set(pacs.filter((p) => p.estatus === 'ACTIVO' && es116(p)).map((p) => p.id));
    return {
      activos: activos.length,
      menores: activos.filter((p) => p.tipo_paciente === 'Menor').length,
      adultos: activos.filter((p) => p.tipo_paciente === 'Adulto').length,
      parejas: activos.filter((p) => p.tipo_paciente === 'Pareja').length,
      sinContacto: activos.filter((p) => !p.datos?.emergencia_nombre && !p.datos?.madre_nombre && !p.datos?.padre_nombre && !p.datos?.tutor_legal).length,
      inactivos: pacs.filter((p) => p.estatus === 'INACTIVO').length,
      bajas: pacs.filter((p) => p.estatus === 'BAJA' || p.estatus === 'ALTA').length,
      alumnos116: ids116.size,
      pend116: pend.filter((c) => ids116.has(c.paciente_id)).length,
      hoy: citas.filter((c) => c.fecha === hoy && c.estatus !== 'CANCELADA'),
    };
  }, [pacs, citas, pend, hoy]);
  const tablaHoy = k.hoy.filter((c) => filtro === 'todos' || c.estatus === filtro);

  const graficas = useMemo(() => {
    const ult = citas.filter((c) => c.fecha >= desde30 && c.fecha <= hoy);
    const dias = Array.from({ length: 30 }, (_, i) => sumarDias(desde30, i));
    const agend = ult.filter((c) => c.estatus !== 'CANCELADA').length;
    const real = ult.filter((c) => c.estatus === 'REALIZADA').length;
    const faltas = ult.filter((c) => c.estatus === 'FALTO').length;
    const asist = real + faltas ? Math.round((100 * real) / (real + faltas)) : 0;
    const nombres = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const porDia = [1, 2, 3, 4, 5, 6].map((w) => ult.filter((c) => c.estatus === 'REALIZADA' && new Date(c.fecha + 'T12:00:00').getDay() === w).length);
    const top = porDia.indexOf(Math.max(...porDia));
    const sinEjes = { x: { display: false }, y: { display: false, beginAtZero: true } };
    const linea: ChartConfiguration<'line'> = {
      type: 'line',
      data: { labels: dias, datasets: [
        { data: dias.map((d) => ult.filter((c) => c.fecha === d && c.estatus !== 'CANCELADA').length), borderColor: '#aebbcb', borderWidth: 1.5, pointRadius: 0, tension: .3 },
        { data: dias.map((d) => ult.filter((c) => c.fecha === d && c.estatus === 'REALIZADA').length), borderColor: '#3d8e6e', backgroundColor: 'rgba(61,142,110,.10)', fill: true, borderWidth: 2, pointRadius: 0, tension: .3 },
      ] },
      options: { plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: sinEjes },
    };
    const dona: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: { labels: ['Realizadas', 'Faltas'], datasets: [{ data: [real, faltas], backgroundColor: ['#3d8e6e', '#e4e9f0'], borderWidth: 0 }] },
      options: { cutout: '72%', plugins: { legend: { display: false }, tooltip: { enabled: false } } },
    };
    const barras: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: { labels: nombres, datasets: [{ data: porDia, backgroundColor: porDia.map((_, i) => (i === top ? '#4f5f76' : '#cbd4df')), borderRadius: 4 }] },
      options: { plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, border: { display: false }, ticks: { font: { size: 10 } } }, y: { display: false, beginAtZero: true } } },
    };
    return { linea, dona, barras, agend, real, faltas, asist, topDia: porDia[top] ? nombres[top] : '—', topN: porDia[top] || 0 };
  }, [citas, desde30, hoy]);

  const h = new Date().getHours();
  const saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <>
      <div className="dash-greet">
        <div>
          <h2>{saludo}{nombre ? ', ' + nombre : ''}</h2>
          <div className="dash-greet-sub">{fechaLarga(hoy).charAt(0).toUpperCase() + fechaLarga(hoy).slice(1)}</div>
        </div>
        <div className="dash-greet-actions">
          <Link href="/agenda" className="boton sec chico">📅 Ver agenda</Link>
          <button className="boton chico btn-wa" onClick={() => setRecepcion(true)}>📤 Agenda de mañana a recepción</button>
          <Link href="/pacientes/nuevo" className="boton chico">+ Nuevo paciente</Link>
        </div>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="dash-stats">
        <div className="dash-stat"><div className="dash-stat-lbl">Citas hoy</div><div className="dash-stat-val">{k.hoy.length}</div><div className="dash-stat-foot">Programadas para hoy</div></div>
        <div className="dash-stat"><div className="dash-stat-lbl">Pacientes activos</div><div className="dash-stat-val">{k.activos}</div><div className="dash-stat-foot">En tratamiento</div></div>
        <div className="dash-stat"><div className="dash-stat-lbl">Inactivos / Baja</div><div className="dash-stat-val">{k.inactivos} <small>/ {k.bajas}</small></div><div className="dash-stat-foot" style={{ color: 'var(--ink-400)' }}>Inactivos · Alta o baja</div></div>
        <div className="dash-stat"><div className="dash-stat-lbl">Ingresos semana</div><div className="dash-stat-val" style={{ fontSize: 28 }}>{pesos(cobradoSemana)}</div><div className="dash-stat-foot">Acumulado semanal (cobrado)</div></div>
      </div>

      <div className="ejec">
        <div className="ejec-item">
          <div className="ejec-txt"><div className="dash-stat-lbl">Citas · últimos 30 días</div><div className="ejec-num">{graficas.real}<small> de {graficas.agend} realizadas</small></div></div>
          <div className="ejec-graf"><Grafica config={graficas.linea} /></div>
        </div>
        <div className="ejec-item">
          <div className="ejec-txt"><div className="dash-stat-lbl">Asistencia</div><div className="ejec-num">{graficas.asist} %<small> · {graficas.faltas} faltas</small></div></div>
          <div className="ejec-graf dona"><Grafica config={graficas.dona} /></div>
        </div>
        <div className="ejec-item">
          <div className="ejec-txt"><div className="dash-stat-lbl">Día con más sesiones</div><div className="ejec-num">{graficas.topDia}<small> · {graficas.topN} sesiones</small></div></div>
          <div className="ejec-graf"><Grafica config={graficas.barras} /></div>
        </div>
      </div>

      <div className="quick-actions">
        <Link href="/pacientes/nuevo" className="action-btn primary"><span>➕</span> Nuevo paciente</Link>
        <a href="#agenda-hoy" className="action-btn"><span>🔄</span> Cambiar estatus</a>
        <button className="action-btn" onClick={() => setRecepcion(true)}><span>📞</span> Confirmar citas</button>
        <Link href="/agenda" className="action-btn"><span>📅</span> Ver agenda</Link>
      </div>

      {pend.length > 0 && (
        <div className="alertas" style={{ marginBottom: 16 }}>
          <h3 onClick={() => setVerAlertas(!verAlertas)}>⚠️ Alertas pendientes <span className="badge-count">{pend.length}</span> <span style={{ fontSize: 12, color: 'var(--ink-500)', fontWeight: 400 }}>{verAlertas ? '▲ Ocultar' : '▼ Mostrar'}</span></h3>
          {verAlertas && (
            <div className="card" style={{ maxHeight: 240, overflowY: 'auto' }}>
              <table className="data-table"><tbody>
                {pend.map((c) => (
                  <tr key={c.id}>
                    <td style={{ width: 150, whiteSpace: 'nowrap' }}>{c.fecha.slice(8)}/{c.fecha.slice(5, 7)} · {hora12(c.hora_inicio)}</td>
                    <td><b>{c.pacientes?.nombre_completo}</b> <span className="mutado">· cita pasada sin marcar</span></td>
                    <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                      <button className="acc-btn" onClick={() => marcar(c, 'REALIZADA')}>✔ Realizada</button>
                      <button className="acc-btn" onClick={() => marcar(c, 'FALTO')}>✖ Faltó</button>
                      <button className="acc-btn" onClick={() => marcar(c, 'CANCELADA')}>Cancelada</button>
                    </td>
                  </tr>
                ))}
              </tbody></table>
            </div>
          )}
        </div>
      )}

      <div className="dash-grid">
        <div>
          <div className="card" id="agenda-hoy">
            <div className="card-header">
              <h3>Agenda de hoy</h3>
              <div style={{ display: 'flex', gap: 6 }}>
                {[['todos', 'Todos'], ['PROGRAMADA', 'Programadas'], ['REALIZADA', 'Realizadas']].map(([v, t]) => (
                  <button key={v} className={'table-btn' + (filtro === v ? ' on' : '')} onClick={() => setFiltro(v)}>{t}</button>
                ))}
              </div>
            </div>
            <table className="data-table">
              <thead><tr><th>Hora</th><th>Paciente</th><th>Motivo</th><th>Estatus</th><th>Acciones</th></tr></thead>
              <tbody>
                {tablaHoy.length === 0 ? <tr><td colSpan={5} className="mutado" style={{ textAlign: 'center', padding: 24 }}>No hay citas.</td></tr> : tablaHoy.map((c) => {
                  const tel = (c.pacientes?.telefono || '').replace(/\D/g, '');
                  return (
                    <tr key={c.id}>
                      <td style={{ borderLeft: '4px solid ' + (COLOR_SERVICIO[c.pacientes?.tipo_servicio || ''] || '#9aa3b0'), whiteSpace: 'nowrap' }}>{hora12(c.hora_inicio)}</td>
                      <td><b>{c.pacientes?.nombre_completo}</b></td>
                      <td className="mutado">{c.motivo || c.pacientes?.tipo_servicio || '—'}</td>
                      <td><span className={'status-badge ' + c.estatus}>{etiquetaEstatus(c.estatus)}</span></td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <button className="acc-btn" title="Realizada" onClick={() => marcar(c, 'REALIZADA')}>✔</button>
                        <button className="acc-btn" title="Faltó" onClick={() => marcar(c, 'FALTO')}>✖</button>
                        {tel && <a className="acc-btn" style={{ textDecoration: 'none' }} title="WhatsApp" target="_blank" rel="noreferrer" href={`https://wa.me/${tel.length === 10 ? '52' + tel : tel}`}>💬</a>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="leyenda" style={{ padding: '8px 14px' }}>{Object.entries(COLOR_SERVICIO).map(([n, c]) => <span key={n}><i style={{ background: c }} />{n}</span>)}</div>
          </div>
        </div>
        <div>
          <div className="side-card">
            <div className="side-card-hdr"><h3>👥 Pacientes activos</h3></div>
            <div className="side-card-body">
              <div className="side-row"><span>Menores de edad</span><strong>{k.menores}</strong></div>
              <div className="side-row"><span>Adultos</span><strong>{k.adultos}</strong></div>
              <div className="side-row"><span>Parejas</span><strong>{k.parejas}</strong></div>
              <div className="side-row"><span>Sin contacto de emergencia</span><strong>{k.sinContacto}</strong></div>
            </div>
          </div>
          <div className="side-card">
            <div className="side-card-hdr"><h3>🏫 Secundaria 116 «Siglo XXI»</h3></div>
            <div className="side-card-body">
              <div className="side-row"><span>Alumnos activos</span><strong>{k.alumnos116}</strong></div>
              <div className="side-row"><span>Sesiones realizadas</span><strong>{real116}</strong></div>
              <div className="side-row"><span>Citas pasadas sin marcar</span><strong>{k.pend116}</strong></div>
              <Link href="/pacientes?lista=116" className="action-btn" style={{ marginTop: 10 }}>📋 Lista para la orientadora</Link>
            </div>
          </div>
        </div>
      </div>
      {recepcion && <AgendaRecepcion onCerrar={() => setRecepcion(false)} />}
    </>
  );
}
