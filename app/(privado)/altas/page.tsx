'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { anotarBitacora } from '@/lib/consultorio';
import { hoyISO, fechaCorta } from '@/lib/opciones';
import type { Alta } from '@/lib/altas';

export default function Altas() {
  const [altas, setAltas] = useState<Alta[]>([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const { data, error } = await crearClienteNavegador().from('altas')
      .select('*, pacientes(nombre_completo, codigo, fecha_ingreso)').order('fecha_alta', { ascending: false });
    if (error) setError(error.message.includes('altas') ? 'Falta ejecutar en Supabase el archivo 6_altas.sql.' : error.message);
    setAltas((data as Alta[]) || []);
    setCargando(false);
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const pendientes = useMemo(() => altas.filter((a) => a.seguimiento && !a.seguimiento_hecho && !a.reingreso)
    .sort((a, b) => String(a.fecha_seguimiento).localeCompare(String(b.fecha_seguimiento))), [altas]);
  const porMotivo = useMemo(() => {
    const r: Record<string, number> = {};
    altas.forEach((a) => { r[a.motivo] = (r[a.motivo] || 0) + 1; });
    return Object.entries(r).sort((a, b) => b[1] - a[1]);
  }, [altas]);

  async function hecho(a: Alta) {
    const nota = window.prompt('¿Cómo resultó el seguimiento? (opcional)') ?? '';
    const { error } = await crearClienteNavegador().from('altas').update({ seguimiento_hecho: hoy, nota_seguimiento: nota || null }).eq('id', a.id);
    if (error) { setError(error.message); return; }
    await anotarBitacora('SEGUIMIENTO', 'altas', a.id, nota);
    cargar();
  }
  async function reingreso(a: Alta) {
    const { error } = await crearClienteNavegador().rpc('reingresar_paciente', { p_paciente: a.paciente_id });
    if (error) { setError(error.message); return; }
    cargar();
  }

  return (
    <>
      <div className="fila-titulo"><div><h1>Cierre de caso y seguimientos</h1><div className="mutado">Para dar de alta, abra la ficha del paciente → «🏁 Dar de alta».</div></div></div>
      {error && <p className="error">{error}</p>}
      <div className="seccion" style={{ opacity: cargando ? 0.5 : 1 }}>
        <h2>📞 Seguimientos pendientes ({pendientes.length})</h2>
        {pendientes.length === 0 ? <p className="mutado">No hay seguimientos pendientes.</p> : (
          <table className="tabla compacta">
            <thead><tr><th>Fecha</th><th>Paciente</th><th>Tipo</th><th>Motivo del alta</th><th /></tr></thead>
            <tbody>{pendientes.map((a) => {
              const toca = (a.fecha_seguimiento || '') <= hoy;
              return (
                <tr key={a.id} style={toca ? { background: '#fff7ed' } : undefined}>
                  <td>{fechaCorta(a.fecha_seguimiento)}{toca && <b style={{ color: '#c2410c' }}> · toca</b>}</td>
                  <td><Link href={'/pacientes/' + a.paciente_id}>{a.pacientes?.nombre_completo}</Link></td>
                  <td>{a.tipo_seguimiento}</td><td>{a.motivo}</td>
                  <td style={{ whiteSpace: 'nowrap' }}><button className="chip" onClick={() => hecho(a)}>✔ Hecho</button> <button className="chip" onClick={() => reingreso(a)}>↩ Reingreso</button></td>
                </tr>
              );
            })}</tbody>
          </table>
        )}
      </div>
      <div className="seccion">
        <h2>🏁 Altas registradas ({altas.length})</h2>
        {porMotivo.length > 0 && <p className="mutado" style={{ marginTop: 0 }}>{porMotivo.map(([m, n]) => `${m}: ${n}`).join(' · ')}</p>}
        {altas.length === 0 ? <p className="mutado">Aún no hay altas.</p> : (
          <table className="tabla compacta">
            <thead><tr><th>Fecha</th><th>Paciente</th><th>Motivo</th><th>Sesiones</th><th>Comentarios</th></tr></thead>
            <tbody>{altas.map((a) => (
              <tr key={a.id}>
                <td>{fechaCorta(a.fecha_alta)}</td>
                <td><Link href={'/pacientes/' + a.paciente_id}>{a.pacientes?.nombre_completo}</Link>{a.reingreso && <div className="mutado">Reingresó {fechaCorta(a.reingreso)}</div>}</td>
                <td>{a.motivo === 'Otro' ? a.motivo_otro : a.motivo}{a.estado_al_alta && <div className="mutado">{a.estado_al_alta}</div>}</td>
                <td>{a.sesiones}</td>
                <td style={{ maxWidth: 320 }}>{(a.comentarios || '').slice(0, 160)}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
