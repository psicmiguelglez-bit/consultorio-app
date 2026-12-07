'use client';
import { useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { hora12 } from '@/lib/fechas';
import PestanasFinanzas from '@/components/PestanasFinanzas';
import { LogoCons, NombreCons } from '@/components/ConsDatos';

type Cita = { fecha: string; hora_inicio: string; motivo: string | null; pacientes: { nombre_completo: string } | null };
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

/** Comparativo de días: pacientes que asistieron cada lunes (martes…) del mes */
export default function ComparativoDias() {
  const hoy = new Date();
  const [ano, setAno] = useState(hoy.getFullYear());
  const [mes, setMes] = useState(hoy.getMonth() + 1);
  const [dia, setDia] = useState(1);
  const [res, setRes] = useState<{ f: string; citas: Cita[] }[] | null>(null);
  const [msg, setMsg] = useState('');

  async function generar() {
    const fechas: string[] = [];
    const n = new Date(ano, mes, 0).getDate();
    for (let d = 1; d <= n; d++) if (new Date(ano, mes - 1, d).getDay() === dia) fechas.push(`${ano}-${String(mes).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    if (!fechas.length) { setRes(null); setMsg(`No hay ${DIAS[dia]}s en ${MESES[mes - 1]} ${ano}`); return; }
    setMsg('Cargando…'); setRes(null);
    const { data, error } = await crearClienteNavegador().from('citas').select('fecha, hora_inicio, motivo, pacientes(nombre_completo)')
      .eq('estatus', 'REALIZADA').in('fecha', fechas).order('hora_inicio');
    if (error) { setMsg('Error: ' + error.message); return; }
    const c = (data as unknown as Cita[]) || [];
    setMsg('');
    setRes(fechas.map((f) => ({ f, citas: c.filter((x) => x.fecha === f) })));
  }

  const total = res?.reduce((a, r) => a + r.citas.length, 0) || 0;
  const anos = [hoy.getFullYear() - 1, hoy.getFullYear(), hoy.getFullYear() + 1];

  return (
    <>
      <PestanasFinanzas activa="comparativo" />
      <div className="page-header"><div><h2>Comparativo de Días</h2><p>Pacientes que asistieron en un día específico del mes</p></div></div>
      <div className="card no-imprimir"><div className="card-body">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <div style={{ minWidth: 120 }}><label>Año</label><select value={ano} onChange={(e) => setAno(Number(e.target.value))}>{anos.map((a) => <option key={a}>{a}</option>)}</select></div>
          <div style={{ minWidth: 150 }}><label>Mes</label><select value={mes} onChange={(e) => setMes(Number(e.target.value))}>{MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select></div>
          <div style={{ minWidth: 150 }}><label>Día de la semana</label><select value={dia} onChange={(e) => setDia(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6, 0].map((d) => <option key={d} value={d}>{DIAS[d]}</option>)}</select></div>
          <button className="boton chico" onClick={generar}>📊 Generar</button>
          {res && <button className="boton sec chico" onClick={() => window.print()}>🖨 Imprimir</button>}
        </div>
      </div></div>

      <div className="solo-imprimir rep-enc">
        <LogoCons />
        <div><b><NombreCons mayus /></b><br />Comparativo de días · {DIAS[dia]}s de {MESES[mes - 1]} {ano}</div>
      </div>

      <div style={{ marginTop: 16 }}>
        {msg && <p className="empty-state">{msg}</p>}
        {res && <p className="mutado" style={{ margin: '0 0 10px' }}>{total} paciente(s) atendidos en {res.length} {DIAS[dia].toLowerCase()}(s) · promedio {(total / res.length).toFixed(1)} por día</p>}
        {res?.map(({ f, citas }) => {
          const d = new Date(f + 'T12:00:00');
          const hay = citas.length > 0;
          return (
            <div key={f} className="card comp-dia" style={{ marginBottom: 12 }}>
              <div className="card-header" style={{ background: hay ? '#eff6ff' : '#f9fafb' }}>
                <h4 style={{ margin: 0, color: hay ? '#1a5fba' : '#9ca3af', fontSize: 14 }}>
                  {DIAS[d.getDay()]} {d.getDate()} de {MESES[mes - 1]}
                  <span style={{ background: hay ? '#4285f4' : '#d1d5db', color: '#fff', borderRadius: 99, padding: '2px 10px', fontSize: 12, marginLeft: 8 }}>{citas.length} paciente{citas.length !== 1 ? 's' : ''}</span>
                </h4>
              </div>
              {hay ? (
                <table className="data-table">
                  <thead><tr><th>Hora</th><th>Paciente</th><th>Motivo</th></tr></thead>
                  <tbody>{citas.map((c, i) => <tr key={i}><td>{hora12(c.hora_inicio)}</td><td>{c.pacientes?.nombre_completo || '--'}</td><td>{c.motivo || '--'}</td></tr>)}</tbody>
                </table>
              ) : <div className="card-body"><p style={{ color: '#9ca3af', fontSize: 13, margin: 0 }}>Sin citas realizadas</p></div>}
            </div>
          );
        })}
      </div>
    </>
  );
}
