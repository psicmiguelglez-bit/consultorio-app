'use client';
import { useEffect, useState } from 'react';
import { miConsultorio } from '@/lib/consultorio';
import { pacienteDemo, crearPacienteDemo, borrarPacienteDemo } from '@/lib/pacienteDemo';
import { useCons } from './ConsDatos';

/** Tarjeta para crear o borrar el paciente de prueba (ficticio) del consultorio */
export default function PacientePrueba({ alCambiar }: { alCambiar?: () => void }) {
  const K = useCons();
  const [rol, setRol] = useState('');
  const [hay, setHay] = useState<boolean | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [msj, setMsj] = useState('');
  useEffect(() => { miConsultorio().then((m) => setRol(m.rol)).catch(() => {}); pacienteDemo().then((p) => setHay(!!p)).catch(() => setHay(null)); }, []);
  if (!rol || rol === 'recepcion' || hay === null) return null;

  async function crear() {
    setOcupado(true); setMsj('Creando el paciente de prueba…');
    try { setMsj(await crearPacienteDemo(!K.centro)); setHay(true); alCambiar?.(); } catch (e) { setMsj((e as Error).message); }
    setOcupado(false);
  }
  async function borrar() {
    if (!confirm('¿Borrar el paciente de prueba con sus citas, notas, cobros y caso de la Ruta? No afecta a ningún paciente real.')) return;
    setOcupado(true); const r = await borrarPacienteDemo(); setMsj(r); if (/borrado/.test(r)) { setHay(false); alCambiar?.(); } setOcupado(false);
  }
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="card-body" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <span style={{ fontWeight: 600 }}>🧪 Paciente de prueba</span>
        <span className="mutado" style={{ fontSize: 13, flex: 1, minWidth: 220 }}>
          {hay ? 'Paciente ficticio con citas, notas SOAP y un caso de la Ruta 6-18 en la Sesión 3, para practicar. Bórrelo cuando ya no lo necesite.'
               : 'Cree un paciente ficticio con citas, notas y un caso de la Ruta 6-18 avanzado, para ver la plataforma en acción.'}
        </span>
        {hay ? <button className="boton sec chico" disabled={ocupado} onClick={borrar}>Borrar paciente de prueba</button>
             : <button className="boton chico" disabled={ocupado} onClick={crear}>Crear paciente de prueba</button>}
        {msj && <span className="mutado" style={{ width: '100%', fontSize: 13 }}>{msj}</span>}
      </div>
    </div>
  );
}
