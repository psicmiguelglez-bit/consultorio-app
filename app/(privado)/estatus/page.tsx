'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { anotarBitacora } from '@/lib/consultorio';
import { hoyISO } from '@/lib/opciones';
import { etiquetaEstatus } from '@/lib/fechas';

type Cita = {
  id: string; fecha: string; hora_inicio: string; hora_fin: string; estatus: string; motivo: string | null;
  pacientes: { nombre_completo: string; telefono: string | null } | null;
};

function hora12(h: string) {
  const [H, M] = h.slice(0, 5).split(':').map(Number);
  return `${((H + 11) % 12) + 1}:${String(M).padStart(2, '0')} ${H < 12 ? 'a. m.' : 'p. m.'}`;
}

/** Cambiar estatus de cita: igual que «Estatus de citas» del sistema original */
export default function EstatusCitas() {
  const [fecha, setFecha] = useState(hoyISO());
  const [citas, setCitas] = useState<Cita[] | null>(null);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState('');
  const [aviso, setAviso] = useState<{ t: string; ok: boolean } | null>(null);
  const avisar = (t: string, ok: boolean) => { setAviso({ t, ok }); setTimeout(() => setAviso(null), 4000); };

  const cargar = useCallback(async () => {
    if (!fecha) return;
    setError(''); setCitas(null);
    const { data, error } = await crearClienteNavegador().from('citas')
      .select('id, fecha, hora_inicio, hora_fin, estatus, motivo, pacientes(nombre_completo, telefono)')
      .eq('fecha', fecha).order('hora_inicio');
    if (error) setError(error.message);
    setCitas((data as unknown as Cita[]) || []);
  }, [fecha]);
  useEffect(() => { cargar(); }, [cargar]);

  async function cambiar(c: Cita, estatus: string) {
    if (estatus === 'CANCELADA' && !confirm('¿Cancelar la cita de ' + (c.pacientes?.nombre_completo || '') + '?')) return;
    setOcupado(c.id + estatus);
    const { error } = await crearClienteNavegador().from('citas').update({ estatus }).eq('id', c.id);
    setOcupado('');
    if (error) { avisar('Error: ' + error.message, false); return; }
    await anotarBitacora('ESTATUS', 'citas', c.id, (c.pacientes?.nombre_completo || '') + ' → ' + estatus);
    avisar('Estatus actualizado a ' + estatus, true);
    cargar();
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Cambiar Estatus de Cita</h2>
          <p>Actualizar el estado de las citas programadas</p>
        </div>
      </div>
      {aviso && <div className={aviso.ok ? 'ok-msg' : 'error'} style={{ marginBottom: 12 }}>{aviso.ok ? '✅ ' : ''}{aviso.t}</div>}
      <div className="card">
        <div className="card-body">
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: 16 }}>
            <div>
              <label htmlFor="estatus_fecha">Fecha</label>
              <input id="estatus_fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
            </div>
            <button className="boton sec chico" onClick={cargar}>🔄 Actualizar</button>
          </div>
          {error && <p className="error">{error}</p>}
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>Hora</th><th>Paciente</th><th>Motivo</th><th>Estatus actual</th><th>Cambiar a</th></tr></thead>
              <tbody>
                {citas === null && <tr><td colSpan={5} className="mutado" style={{ textAlign: 'center', padding: 28 }}>Cargando…</td></tr>}
                {citas?.length === 0 && <tr><td colSpan={5} className="mutado" style={{ textAlign: 'center', padding: 28 }}>No hay citas para esta fecha</td></tr>}
                {citas?.map((c) => (
                  <tr key={c.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{hora12(c.hora_inicio)}</td>
                    <td>{c.pacientes?.nombre_completo || '--'}</td>
                    <td>{c.motivo || '--'}</td>
                    <td><span className={'status-badge ' + c.estatus}>{etiquetaEstatus(c.estatus)}</span></td>
                    <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button className="table-btn" disabled={!!ocupado} onClick={() => cambiar(c, 'REALIZADA')}>{ocupado === c.id + 'REALIZADA' ? '…' : '✓ Realizada'}</button>
                      <button className="table-btn" disabled={!!ocupado} onClick={() => cambiar(c, 'CANCELADA')} style={{ color: 'var(--danger)' }}>{ocupado === c.id + 'CANCELADA' ? '…' : '✕ Cancelar'}</button>
                      <Link className="table-btn" href={`/agenda?fecha=${c.fecha}&cita=${c.id}`} title="Mover esta cita a otro horario" style={{ textDecoration: 'none' }}>🕐 Cambiar horario</Link>
                      <button className="table-btn" disabled={!!ocupado} onClick={() => cambiar(c, 'FALTO')}>{ocupado === c.id + 'FALTO' ? '…' : '⚠️ Faltó'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
