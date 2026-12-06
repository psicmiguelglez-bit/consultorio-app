'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { anotarBitacora } from '@/lib/consultorio';
import { hoyISO } from '@/lib/opciones';
import { sumarDias, lunesDe, hora12, fechaLarga, pesos, COLOR_SERVICIO, etiquetaEstatus } from '@/lib/fechas';

type Pac = { id: string; estatus: string; tipo_paciente: string | null; fuente: string | null; fecha_ingreso: string | null; telefono: string | null; datos: Record<string, string> | null };
type Cita = {
  id: string; fecha: string; hora_inicio: string; hora_fin: string; estatus: string; costo: number | null;
  pacientes: { nombre_completo: string; tipo_servicio: string | null } | null;
};
const SEL = 'id, fecha, hora_inicio, hora_fin, estatus, costo, pacientes(nombre_completo, tipo_servicio)';
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default function Dashboard() {
  const hoy = hoyISO();
  const lunes = lunesDe(hoy);
  const [pacs, setPacs] = useState<Pac[]>([]);
  const [semana, setSemana] = useState<Cita[]>([]);
  const [pend, setPend] = useState<Cita[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const [p, s, x] = await Promise.all([
      sb.from('pacientes').select('id, estatus, tipo_paciente, fuente, fecha_ingreso, telefono, datos'),
      sb.from('citas').select(SEL).gte('fecha', lunes).lte('fecha', sumarDias(lunes, 6)).order('fecha').order('hora_inicio'),
      sb.from('citas').select(SEL).lt('fecha', hoy).eq('estatus', 'PROGRAMADA').order('fecha', { ascending: false }).order('hora_inicio').limit(30),
    ]);
    const err = p.error || s.error || x.error;
    if (err) setError(err.message);
    setPacs((p.data as Pac[]) || []);
    setSemana((s.data as unknown as Cita[]) || []);
    setPend((x.data as unknown as Cita[]) || []);
    setCargando(false);
  }, [hoy, lunes]);
  useEffect(() => { cargar(); }, [cargar]);

  async function marcar(c: Cita, estatus: string) {
    const { error } = await crearClienteNavegador().from('citas').update({ estatus }).eq('id', c.id);
    if (error) { setError(error.message); return; }
    await anotarBitacora('ESTATUS', 'citas', c.id, (c.pacientes?.nombre_completo || '') + ' → ' + estatus);
    cargar();
  }

  const k = useMemo(() => {
    const activos = pacs.filter((p) => p.estatus === 'ACTIVO');
    const es116 = (p: Pac) => /116/.test(p.fuente || '') || /116/.test(p.datos?.escuela || '');
    const deHoy = semana.filter((c) => c.fecha === hoy && c.estatus !== 'CANCELADA');
    const sem = semana.filter((c) => c.estatus !== 'CANCELADA');
    return {
      activos: activos.length,
      menores: activos.filter((p) => p.tipo_paciente === 'Menor').length,
      adultos: activos.filter((p) => p.tipo_paciente === 'Adulto').length,
      parejas: activos.filter((p) => p.tipo_paciente === 'Pareja').length,
      sinTel: activos.filter((p) => !p.telefono).length,
      sec116: activos.filter(es116).length,
      nuevosSemana: pacs.filter((p) => (p.fecha_ingreso || '') >= lunes && (p.fecha_ingreso || '') <= hoy).length,
      hoy: deHoy,
      hoyReal: deHoy.filter((c) => c.estatus === 'REALIZADA').length,
      hoyEsperado: deHoy.filter((c) => c.estatus !== 'FALTO').reduce((a, c) => a + (Number(c.costo) || 0), 0),
      semTotal: sem.length,
      semReal: sem.filter((c) => c.estatus === 'REALIZADA').length,
      semFalta: sem.filter((c) => c.estatus === 'FALTO').length,
      semCobrado: sem.filter((c) => c.estatus === 'REALIZADA').reduce((a, c) => a + (Number(c.costo) || 0), 0),
      porDia: Array.from({ length: 6 }, (_, i) => {
        const f = sumarDias(lunes, i);
        const cs = sem.filter((c) => c.fecha === f);
        return { f, total: cs.length, real: cs.filter((c) => c.estatus === 'REALIZADA').length };
      }),
    };
  }, [pacs, semana, hoy, lunes]);
  const maxDia = Math.max(1, ...k.porDia.map((d) => d.total));

  return (
    <>
      <div className="fila-titulo">
        <div>
          <h1>Dashboard</h1>
          <div className="mutado" style={{ textTransform: 'capitalize' }}>{fechaLarga(hoy)}</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href="/agenda" className="boton sec chico">📅 Agenda</Link>
          <Link href="/pacientes/nuevo" className="boton chico">➕ Nuevo ingreso</Link>
        </div>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="kpis" style={{ opacity: cargando ? 0.5 : 1 }}>
        <div className="kpi"><small>👥 Pacientes activos</small><b>{k.activos}</b>
          <span>{k.menores} menores · {k.adultos} adultos · {k.parejas} parejas</span>
          {k.sinTel > 0 && <span className="alerta">{k.sinTel} sin teléfono</span>}</div>
        <div className="kpi"><small>📅 Citas de hoy</small><b>{k.hoy.length}</b><span>{k.hoyReal} realizadas · esperado {pesos(k.hoyEsperado)}</span></div>
        <div className="kpi"><small>🗓 Esta semana</small><b>{k.semTotal}</b><span>{k.semReal} realizadas · {k.semFalta} faltas · {pesos(k.semCobrado)} generado</span></div>
        <div className="kpi"><small>🏫 Secundaria 116</small><b>{k.sec116}</b><span>pacientes activos</span></div>
        <div className="kpi"><small>🆕 Ingresos de la semana</small><b>{k.nuevosSemana}</b><span>pacientes nuevos</span></div>
      </div>

      <div className="dos-col">
        <div className="seccion">
          <div className="fila-titulo" style={{ marginBottom: 8 }}><h2>Agenda de hoy</h2><Link href="/agenda" className="mutado">Ver agenda →</Link></div>
          {k.hoy.length === 0 ? <p className="mutado">No hay citas hoy.</p> : k.hoy.map((c) => (
            <div key={c.id} className={'linea-cita ' + c.estatus} style={{ borderLeftColor: COLOR_SERVICIO[c.pacientes?.tipo_servicio || ''] || '#64748b' }}>
              <div className="lc-hora">{hora12(c.hora_inicio)}</div>
              <div className="lc-nom"><b>{c.pacientes?.nombre_completo}</b><span>{c.pacientes?.tipo_servicio || ''} · {etiquetaEstatus(c.estatus)}</span></div>
              <div className="lc-bot">
                <button title="Realizada" className={c.estatus === 'REALIZADA' ? 'on' : ''} onClick={() => marcar(c, 'REALIZADA')}>✔</button>
                <button title="Faltó" className={c.estatus === 'FALTO' ? 'on rojo' : ''} onClick={() => marcar(c, 'FALTO')}>✖</button>
              </div>
            </div>
          ))}
        </div>

        <div className="seccion">
          <h2>Semana</h2>
          <div className="barras">
            {k.porDia.map((d) => (
              <div key={d.f} className={'barra-dia' + (d.f === hoy ? ' hoy' : '')}>
                <div className="b-col">
                  <div className="b-total" style={{ height: (100 * d.total) / maxDia + '%' }}>
                    <div className="b-real" style={{ height: d.total ? (100 * d.real) / d.total + '%' : 0 }} />
                  </div>
                </div>
                <b>{d.total}</b>
                <span>{DIAS[new Date(d.f + 'T12:00:00').getDay()]}</span>
              </div>
            ))}
          </div>
          <div className="leyenda" style={{ marginTop: 8 }}><span><i style={{ background: '#16a34a' }} />Realizadas</span><span><i style={{ background: '#cbd5e1' }} />Agendadas</span></div>
        </div>
      </div>

      <div className="seccion">
        <h2>⏰ Citas pasadas sin marcar ({pend.length}{pend.length === 30 ? '+' : ''})</h2>
        {pend.length === 0 ? <p className="mutado">Todo al día. 👍</p> : (
          <>
            <p className="mutado" style={{ marginTop: 0 }}>Márquelas para que cuenten bien las sesiones y las finanzas.</p>
            {pend.map((c) => (
              <div key={c.id} className="linea-cita" style={{ borderLeftColor: COLOR_SERVICIO[c.pacientes?.tipo_servicio || ''] || '#64748b' }}>
                <div className="lc-hora">{c.fecha.slice(8)}/{c.fecha.slice(5, 7)} · {hora12(c.hora_inicio)}</div>
                <div className="lc-nom"><b>{c.pacientes?.nombre_completo}</b></div>
                <div className="lc-bot">
                  <button onClick={() => marcar(c, 'REALIZADA')}>✔ Realizada</button>
                  <button onClick={() => marcar(c, 'FALTO')}>✖ Faltó</button>
                  <button onClick={() => marcar(c, 'CANCELADA')}>Cancelada</button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </>
  );
}
