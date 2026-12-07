'use client';
import { useMemo, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { lunesDe, sumarDias, hora12 } from '@/lib/fechas';
import { hoyISO } from '@/lib/opciones';
import PestanasFinanzas from '@/components/PestanasFinanzas';
import { LogoCons, NombreCons } from '@/components/ConsDatos';

type Cita = { fecha: string; hora_inicio: string; estatus: string; motivo: string | null; pacientes: { nombre_completo: string } | null };
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const HORAS = Array.from({ length: 12 }, (_, i) => 8 + i); // 8:00 a 19:00
const diaIdx = (f: string) => (new Date(f + 'T12:00:00').getDay() + 6) % 7; // lunes = 0

/** Reportes de ocupación (igual al original): hora × día, CSV y comparativo por días */
export default function Reportes() {
  const lunesHoy = lunesDe(hoyISO());
  const semanas = useMemo(() => Array.from({ length: 9 }, (_, i) => { const l = sumarDias(lunesHoy, (i - 4) * 7); return { l, d: sumarDias(l, 6) }; }), [lunesHoy]);
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [semana, setSemana] = useState('');
  const [citas, setCitas] = useState<Cita[] | null>(null);
  const [modo, setModo] = useState<'ocupacion' | 'comparativo'>('ocupacion');
  const [msg, setMsg] = useState('Selecciona un rango de fechas y genera el reporte');

  async function traer(): Promise<Cita[] | null> {
    if (!desde || !hasta) { setMsg('Selecciona fechas válidas'); setCitas(null); return null; }
    setMsg('Generando reporte…'); setCitas(null);
    const { data, error } = await crearClienteNavegador().from('citas').select('fecha, hora_inicio, estatus, motivo, pacientes(nombre_completo)')
      .gte('fecha', desde).lte('fecha', hasta).order('fecha').order('hora_inicio');
    if (error) { setMsg('Error de conexión: ' + error.message); return null; }
    const c = (data as unknown as Cita[]) || [];
    if (!c.length) { setMsg('Sin citas en el rango seleccionado'); return null; }
    setCitas(c);
    return c;
  }
  async function generar(m: 'ocupacion' | 'comparativo') { setModo(m); await traer(); }
  async function exportar() {
    const c = citas && citas.length ? citas : await traer();
    if (!c) return;
    const q = (v: string) => String(v || '').replace(/,/g, ' ');
    const csv = 'Fecha,Hora,Paciente,Motivo,Estatus\n' + c.map((x) => [x.fecha, x.hora_inicio.slice(0, 5), q(x.pacientes?.nombre_completo || ''), q(x.motivo || ''), x.estatus].join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `reporte_citas_${desde}_al_${hasta}.csv`; a.click();
  }

  // Agrupar por hora y día
  const celdas = useMemo(() => {
    const r: Record<string, Cita[]> = {};
    (citas || []).forEach((c) => { const h = Number(c.hora_inicio.slice(0, 2)); (r[h + '_' + diaIdx(c.fecha)] ||= []).push(c); });
    return r;
  }, [citas]);
  const porDia = useMemo(() => { const n = [0, 0, 0, 0, 0, 0, 0]; (citas || []).forEach((c) => n[diaIdx(c.fecha)]++); return n; }, [citas]);

  return (
    <>
      <PestanasFinanzas activa="reportes" />
      <div className="page-header"><div><h2>Reportes</h2><p>Análisis de ocupación y citas</p></div></div>
      <div className="reporte-controles no-imprimir">
        <div className="form-group"><label>Fecha Inicio</label><input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} /></div>
        <div className="form-group"><label>Fecha Fin</label><input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} /></div>
        <div className="form-group"><label>Semana</label>
          <select value={semana} onChange={(e) => { setSemana(e.target.value); const [l, d] = e.target.value.split('|'); if (l) { setDesde(l); setHasta(d); } }}>
            <option value="">(Seleccionar)</option>
            {semanas.map((s) => <option key={s.l} value={s.l + '|' + s.d}>Semana {s.l} al {s.d}</option>)}
          </select></div>
        <button className="boton chico" onClick={() => generar('ocupacion')}>📊 Generar Reporte</button>
        <button className="boton sec chico" onClick={exportar}>📥 Exportar CSV</button>
        <button className="boton chico" style={{ background: 'var(--success)' }} onClick={() => generar('comparativo')}>📈 Comparativo por Días</button>
        <button className="boton sec chico" onClick={() => window.print()} disabled={!citas}>🖨 Imprimir</button>
      </div>

      <div className="solo-imprimir rep-enc">
        <LogoCons />
        <div><b><NombreCons mayus /></b><br />{modo === 'ocupacion' ? 'Reporte de ocupación' : 'Comparativo por día de la semana'} · {desde.split('-').reverse().join('/')} al {hasta.split('-').reverse().join('/')}</div>
      </div>

      <div className="tabla-reporte-wrap">
        <table className="tabla-reporte">
          {!citas ? (
            <tbody><tr><td colSpan={8} className="empty-state">{msg}</td></tr></tbody>
          ) : modo === 'ocupacion' ? (
            <>
              <thead><tr><th className="hora-col">Hora</th>{DIAS.map((d) => <th key={d}>{d}</th>)}</tr></thead>
              <tbody>
                {HORAS.map((h) => (
                  <tr key={h}>
                    <td className="hora-label">{hora12(String(h).padStart(2, '0') + ':00')}</td>
                    {DIAS.map((_, d) => {
                      const cs = celdas[h + '_' + d];
                      if (!cs?.length) return <td key={d} className="mutado">-</td>;
                      const n = cs.length;
                      const canc = cs.every((c) => c.estatus === 'CANCELADA');
                      const [bg, fg] = canc ? ['#fde8e8', '#b04a4a'] : n >= 4 ? ['#4f5f76', '#fff'] : n === 3 ? ['#63748c', '#fff'] : n === 2 ? ['#aebbcb', '#2a3546'] : ['#e4e9f0', '#2a3546'];
                      const nombres = cs.map((c) => (c.pacientes?.nombre_completo || 'Paciente').slice(0, 14)).join(', ');
                      return <td key={d} className="ocupada" style={{ background: bg, color: fg, fontSize: 12 }} title={n + ' cita(s): ' + nombres}>{nombres} <span style={{ opacity: 0.65, fontSize: 10 }}>({n})</span></td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </>
          ) : (
            <tbody>
              <tr><td colSpan={8} className="rep-banda">COMPARATIVO POR DÍA DE LA SEMANA</td></tr>
              <tr><th />{DIAS.map((d) => <th key={d}>{d}</th>)}</tr>
              <tr><td className="hora-label">Citas</td>{porDia.map((t, i) => (
                <td key={i} style={{ background: t === 0 ? '#f3f4f6' : t < 3 ? '#fef3c7' : t < 6 ? '#d1fae5' : '#6ee7b7', fontSize: 22, fontWeight: 700, color: '#1f2937' }}>{t}</td>
              ))}</tr>
              <tr><td colSpan={8} className="rep-banda">OCUPACIÓN POR HORA Y DÍA</td></tr>
              <tr><th>Hora</th>{DIAS.map((d) => <th key={d}>{d.slice(0, 3)}</th>)}</tr>
              {HORAS.map((h) => (
                <tr key={h}>
                  <td className="hora-label">{hora12(String(h).padStart(2, '0') + ':00')}</td>
                  {DIAS.map((_, d) => {
                    const n = celdas[h + '_' + d]?.length || 0;
                    const bg = n === 0 ? '' : n === 1 ? '#dbeafe' : n === 2 ? '#93c5fd' : '#3b82f6';
                    return <td key={d} style={{ background: bg || undefined, color: n > 2 ? '#fff' : '#1f2937' }}>{n || '-'}</td>;
                  })}
                </tr>
              ))}
              <tr><td colSpan={8} style={{ background: 'var(--mint-50)', padding: 12, fontSize: 13, textAlign: 'left' }}>
                <b>Total citas:</b> {citas.length} &nbsp;|&nbsp; <b>Promedio/día:</b> {(citas.length / 7).toFixed(1)} &nbsp;|&nbsp; <b>Día más ocupado:</b> {DIAS[porDia.indexOf(Math.max(...porDia))]}
              </td></tr>
            </tbody>
          )}
        </table>
      </div>
    </>
  );
}
