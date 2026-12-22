'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { ChartConfiguration } from 'chart.js';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { hoyISO, tipoDe } from '@/lib/opciones';
import Novedades from '@/components/Novedades';
import Practica from '@/components/Practica';
import { sumarDias, lunesDe, hora12, fechaLarga, COLOR_SERVICIO, etiquetaEstatus } from '@/lib/fechas';
import Grafica from '@/components/Grafica';
import AgendaRecepcion from '@/components/AgendaRecepcion';
import RecordatoriosCitas from '@/components/RecordatoriosCitas';
import AgendaEnLineaConfig from '@/components/AgendaEnLineaConfig';
import { useCons } from '@/components/ConsDatos';

type Pac = { id: string; codigo: string; nombre_completo: string; estatus: string; tipo_paciente: string | null; tipo_servicio: string | null; fecha_nacimiento: string | null; fuente: string | null; datos: Record<string, string> | null };
type Cita = {
  id: string; fecha: string; hora_inicio: string; estatus: string; costo: number | null; motivo: string | null; paciente_id: string;
  pacientes: { nombre_completo: string; tipo_servicio: string | null; telefono: string | null } | null;
};
const SEL = 'id, fecha, hora_inicio, estatus, costo, motivo, paciente_id, pacientes(nombre_completo, tipo_servicio, telefono)';
const es116 = (p: Pac) => /116/.test(p.fuente || '') || /116/.test(p.datos?.escuela || '');

export default function Dashboard() {
  const K = useCons();
  const hoy = hoyISO();
  const lunes = lunesDe(hoy);
  const desde30 = sumarDias(hoy, -29);
  const [nombre, setNombre] = useState('');
  const [pacs, setPacs] = useState<Pac[]>([]);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [pend, setPend] = useState<Cita[]>([]);
  const [real116, setReal116] = useState(0);
  const [filtro, setFiltro] = useState('todos');
  const [falta, setFalta] = useState('');
  const [verAlertas, setVerAlertas] = useState(true);
  const [recepcion, setRecepcion] = useState(false);
  const [recordatorios, setRecordatorios] = useState(false);
  const [rol, setRol] = useState('');
  const [plataforma, setPlataforma] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    miConsultorio().then((m) => { setNombre(m.nombre); setRol(m.rol); }).catch(() => {});
    // La línea de versión y novedades solo la ve el administrador de la plataforma (Miguel)
    crearClienteNavegador().auth.getUser().then(({ data }) => data.user && crearClienteNavegador().from('plataforma_admins').select('user_id').eq('user_id', data.user.id).maybeSingle()
      .then(({ data: pa }) => setPlataforma(!!pa)));
    const [p, c, x] = await Promise.all([
      sb.from('pacientes').select('id, codigo, nombre_completo, estatus, tipo_paciente, tipo_servicio, fecha_nacimiento, fuente, datos'),
      sb.from('citas').select(SEL).gte('fecha', desde30).lte('fecha', sumarDias(lunes, 6)).order('fecha').order('hora_inicio'),
      sb.from('citas').select(SEL).lt('fecha', hoy).eq('estatus', 'PROGRAMADA').order('fecha', { ascending: false }).limit(50),
    ]);
    const err = p.error || c.error || x.error;
    if (err) setError(err.message);
    const P = (p.data as Pac[]) || [];
    setPacs(P); setCitas((c.data as unknown as Cita[]) || []); setPend((x.data as unknown as Cita[]) || []);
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
      menores: activos.filter((p) => tipoDe(p) === 'Menor').length,
      adultos: activos.filter((p) => tipoDe(p) === 'Adulto').length,
      parejas: activos.filter((p) => tipoDe(p) === 'Pareja').length,
      sinTipo: activos.filter((p) => tipoDe(p) === null),
      sinContacto: activos.filter((p) => !p.datos?.emergencia_nombre && !p.datos?.madre_nombre && !p.datos?.padre_nombre && !p.datos?.tutor_legal),
      inactivos: pacs.filter((p) => p.estatus === 'INACTIVO').length,
      bajas: pacs.filter((p) => p.estatus === 'BAJA' || p.estatus === 'ALTA').length,
      alumnos116: ids116.size,
      pend116: pend.filter((c) => ids116.has(c.paciente_id)).length,
      hoy: citas.filter((c) => c.fecha === hoy && c.estatus !== 'CANCELADA'),
      semana: citas.filter((c) => c.fecha >= lunes && c.fecha <= sumarDias(lunes, 6) && c.estatus !== 'CANCELADA'),
    };
  }, [pacs, citas, pend, hoy, lunes]);
  const tablaHoy = k.hoy.filter((c) => filtro === 'todos' || c.estatus === filtro);

  // Gráficas igual al sistema original: últimos 30 días (de hoy hacia atrás)
  const graficas = useMemo(() => {
    const css = (v: string, d: string) => { try { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || d; } catch { return d; } };
    const ult = citas.filter((c) => c.fecha >= desde30 && c.fecha <= hoy);
    const dias = Array.from({ length: 30 }, (_, i) => sumarDias(desde30, i));
    const linea: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels: dias.map((d) => d.slice(8, 10) + '/' + d.slice(5, 7)),
        datasets: [{ label: 'Citas por día', data: dias.map((d) => ult.filter((c) => c.fecha === d).length), borderColor: css('--mint-500', '#7888a0'), backgroundColor: css('--mint-100', '#e4e9f0'), fill: true, tension: 0.3, pointRadius: 2, borderWidth: 2 }],
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, title: { display: true, text: 'Citas por día' } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { ticks: { maxTicksLimit: 10, font: { size: 10 } } } } },
    };
    const conteo: Record<string, number> = {};
    ult.forEach((c) => { conteo[c.estatus] = (conteo[c.estatus] || 0) + 1; });
    const colores: Record<string, string> = { REALIZADA: css('--mint-500', '#7888a0'), PROGRAMADA: css('--info', '#4a7fa8'), CANCELADA: css('--danger', '#b04a4a'), FALTO: css('--ink-300', '#c2cbc5') };
    const etiquetas = Object.keys(conteo);
    const dona: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: { labels: etiquetas.map((e) => (e === 'FALTO' ? 'FALTÓ' : e)), datasets: [{ data: etiquetas.map((e) => conteo[e]), backgroundColor: etiquetas.map((e) => colores[e] || css('--ink-300', '#c2cbc5')), borderWidth: 1 }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: '60%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } }, title: { display: true, text: 'Estatus de citas' } } },
    };
    const porDia = [0, 0, 0, 0, 0, 0, 0];
    ult.forEach((c) => { if (c.estatus !== 'REALIZADA') return; const js = new Date(c.fecha + 'T12:00:00').getDay(); porDia[js === 0 ? 6 : js - 1]++; });
    const barras: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: { labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], datasets: [{ label: 'Realizadas', data: porDia, backgroundColor: css('--mint-400', '#8b9bb1'), borderRadius: 4 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, title: { display: true, text: 'Ocupación por día' } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } },
    };
    return { linea, dona, barras, total: ult.length };
  }, [citas, desde30, hoy]);

  const h = new Date().getHours();
  const saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <>
      <div className="dash-greet">
        <div>
          <h2>{saludo}{nombre ? ', ' + nombre : ''}</h2>
          <div className="dash-greet-sub">{fechaLarga(hoy).charAt(0).toUpperCase() + fechaLarga(hoy).slice(1)}</div>
          {plataforma && <Novedades />}
        </div>
        <div className="dash-greet-actions">
          <Link href="/agenda" className="boton sec chico">📅 Ver agenda</Link>
          {rol && rol !== 'recepcion' && <Link href="/notas" className="boton sec chico">📝 Notas del día</Link>}
          {rol && rol !== 'recepcion' && <Link href="/resumen-paciente" className="boton sec chico">🪪 Resumen de paciente</Link>}
          <button className="boton chico btn-wa" onClick={() => setRecepcion(true)}>📤 Agenda de mañana a recepción</button>
          <button className="boton sec chico" onClick={() => setRecordatorios(true)}>🔔 Recordatorios</button>
          <AgendaEnLineaConfig etiqueta="Cliente nuevo" />
          <Link href="/pacientes/nuevo" className="boton chico">+ Nuevo paciente</Link>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      <Practica />

      <div className="dash-stats">
        <div className="dash-stat"><div className="dash-stat-lbl">Citas hoy</div><div className="dash-stat-val">{k.hoy.length}</div><div className="dash-stat-foot">Programadas para hoy</div></div>
        <div className="dash-stat"><div className="dash-stat-lbl">Pacientes activos</div><div className="dash-stat-val">{k.activos}</div><div className="dash-stat-foot">En tratamiento</div></div>
        <div className="dash-stat"><div className="dash-stat-lbl">Inactivos / Baja</div><div className="dash-stat-val">{k.inactivos} <small>/ {k.bajas}</small></div><div className="dash-stat-foot" style={{ color: 'var(--ink-400)' }}>Inactivos · Alta o baja</div></div>
        <div className="dash-stat"><div className="dash-stat-lbl">Citas esta semana</div><div className="dash-stat-val">{k.semana.length}</div>
          <div className="dash-stat-foot">{k.semana.filter((c) => c.estatus === 'REALIZADA').length} realizadas · {k.semana.filter((c) => c.estatus === 'PROGRAMADA' && c.fecha >= hoy).length} por venir</div></div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <h3>📈 Actividad del consultorio — últimos 30 días</h3>
          <span style={{ fontSize: 11, color: 'var(--ink-400)' }}>{graficas.total} citas en el periodo</span>
        </div>
        <div className="card-body">
          <div className="dash-charts-grid">
            <div style={{ position: 'relative', height: 200 }}><Grafica config={graficas.linea} /></div>
            <div style={{ position: 'relative', height: 200 }}><Grafica config={graficas.dona} /></div>
            <div style={{ position: 'relative', height: 200 }}><Grafica config={graficas.barras} /></div>
          </div>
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
              <div className="side-row"><span>Niñas, niños y adolescentes</span><strong>{k.menores}</strong></div>
              <div className="side-row"><span>Adultos</span><strong>{k.adultos}</strong></div>
              <div className="side-row"><span>Parejas</span><strong>{k.parejas}</strong></div>
              {([['nac', 'Sin fecha de nacimiento', k.sinTipo], ['cont', 'Sin contacto de emergencia', k.sinContacto]] as const).map(([cl, t, L]) => (cl === 'nac' && !L.length) ? null : (
                <div key={cl}>
                  <div className={'side-row' + (L.length ? ' toque' : '')} onClick={() => L.length && setFalta(falta === cl ? '' : cl)} title={L.length ? 'Toque para ver quiénes son' : ''}>
                    <span>{t} {L.length ? (falta === cl ? '▴' : '▾') : ''}</span><strong>{L.length}</strong>
                  </div>
                  {falta === cl && (
                    <div className="side-lista">
                      {[...L].sort((a, b) => a.nombre_completo.localeCompare(b.nombre_completo)).map((q) => (
                        <Link key={q.id} href={'/pacientes/' + q.id + '/datos'}>{q.nombre_completo} <span className="mutado">· {q.codigo}</span></Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          {K.centro && <div className="side-card">
            <div className="side-card-hdr"><h3>🏫 Secundaria 116 «Siglo XXI»</h3></div>
            <div className="side-card-body">
              <div className="side-row"><span>Alumnos activos</span><strong>{k.alumnos116}</strong></div>
              <div className="side-row"><span>Sesiones realizadas</span><strong>{real116}</strong></div>
              <div className="side-row"><span>Citas pasadas sin marcar</span><strong>{k.pend116}</strong></div>
              <Link href="/pacientes?lista=116" className="action-btn" style={{ marginTop: 10 }}>📋 Lista para la orientadora</Link>
            </div>
          </div>}
        </div>
      </div>
      {recepcion && <AgendaRecepcion onCerrar={() => setRecepcion(false)} />}
      {recordatorios && (
        <div className="modal-fondo" onClick={() => setRecordatorios(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 860, width: '96vw' }}>
            <div className="fila-titulo" style={{ marginBottom: 8 }}><h2 style={{ margin: 0, fontSize: 18 }}>Recordatorios de citas</h2><button className="boton sec chico" onClick={() => setRecordatorios(false)}>✕</button></div>
            <RecordatoriosCitas siempreAbierto />
          </div>
        </div>)}
    </>
  );
}
