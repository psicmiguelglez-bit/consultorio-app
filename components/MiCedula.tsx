'use client';
import { useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio } from '@/lib/consultorio';

/** Cédula profesional (opcional): si se captura, sale en notas, referencias y resúmenes de alta;
 *  si no, en los impresos queda la línea para escribirla a mano. */
export default function MiCedula() {
  const [ced, setCed] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => { miConsultorio().then((m) => setCed(m.cedula || '')).catch(() => {}); }, []);
  async function guardar() {
    const { error } = await crearClienteNavegador().rpc('guardar_mi_cedula', { p_cedula: ced });
    setMsg(error ? (/function|does not exist/i.test(error.message) ? 'Falta correr el SQL 14 en Supabase.' : error.message) : '✅ Guardada. Saldrá en sus siguientes notas e impresos.');
  }
  return (
    <div className="card" style={{ marginBottom: 16, maxWidth: 720 }}>
      <div className="card-header"><h3>Datos profesionales</h3></div>
      <div className="card-body">
        <label>Cédula profesional <span className="mutado">(opcional)</span></label>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <input style={{ maxWidth: 260 }} value={ced} onChange={(e) => setCed(e.target.value)} placeholder="Número de cédula" inputMode="numeric" />
          <button className="boton chico" style={{ width: 'auto', margin: 0 }} onClick={guardar}>Guardar</button>
        </div>
        <p className="mutado" style={{ fontSize: 13, marginBottom: 0 }}>Si la captura, aparece en sus notas de sesión, referencias y resúmenes de alta. Si la deja en blanco, en los impresos queda la línea para escribirla a mano.</p>
        {msg && <p className="mutado" style={{ marginBottom: 0 }}>{msg}</p>}
      </div>
    </div>
  );
}
