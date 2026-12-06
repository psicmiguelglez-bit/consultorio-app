'use client';
import { useEffect, useState } from 'react';
import { HORAS_CITA, SALAS, espaciosLibres, agendarCita } from '@/lib/agenda';
import { sumarDias, hora12 } from '@/lib/fechas';
import { hoyISO } from '@/lib/opciones';

/** «📅 Agendar Próxima Cita» (igual que el original: fecha a 7 días, hora, sala, duración y motivo) */
export default function ProximaCita({ paciente, onCerrar, onListo }: {
  paciente: { id: string; nombre: string; codigo: string }; onCerrar: () => void; onListo: (msg: string) => void;
}) {
  const [fecha, setFecha] = useState(sumarDias(hoyISO(), 7));
  const [hora, setHora] = useState('');
  const [sala, setSala] = useState(SALAS[0]);
  const [dur, setDur] = useState(50);
  const [motivo, setMotivo] = useState('Sesión de seguimiento');
  const [libres, setLibres] = useState<string[] | null>(null);
  const [msg, setMsg] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let vigente = true;
    setLibres(null);
    if (fecha) espaciosLibres(fecha, dur).then((l) => { if (vigente) setLibres(l); });
    return () => { vigente = false; };
  }, [fecha, dur]);

  async function guardar() {
    setMsg('');
    if (!fecha || !hora) { setMsg('Selecciona fecha y hora'); return; }
    setGuardando(true);
    try {
      await agendarCita({ paciente_id: paciente.id, codigo: paciente.codigo, fecha, hora, duracion: dur, sala, motivo });
      onListo('Cita agendada para ' + fecha.split('-').reverse().join('/') + ' a las ' + hora12(hora));
    } catch (e) { setMsg((e as Error).message); } finally { setGuardando(false); }
  }

  return (
    <div className="modal-fondo" onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}>
      <div className="modal" style={{ maxWidth: 460 }}>
        <h3 style={{ margin: '0 0 6px' }}>📅 Agendar Próxima Cita</h3>
        <p style={{ fontWeight: 600, color: 'var(--info)', margin: '0 0 8px', fontSize: 15 }}>{paciente.nombre}</p>
        <div className="rejilla">
          <div><label>Fecha</label><input type="date" value={fecha} onChange={(e) => { setFecha(e.target.value); setHora(''); }} /></div>
          <div><label>Hora</label>
            <select value={hora} onChange={(e) => setHora(e.target.value)}>
              <option value="">(Seleccionar)</option>
              {HORAS_CITA.map((h) => {
                const ocupada = libres ? !libres.includes(h) : false;
                return <option key={h} value={h} disabled={ocupada}>{hora12(h)}{ocupada ? ' · ocupada' : ''}</option>;
              })}
            </select></div>
          <div><label>Sala</label><select value={sala} onChange={(e) => setSala(e.target.value)}>{SALAS.map((s) => <option key={s}>{s}</option>)}</select></div>
          <div><label>Duración</label><select value={dur} onChange={(e) => setDur(Number(e.target.value))}>{[50, 60, 90].map((n) => <option key={n} value={n}>{n} min</option>)}</select></div>
          <div className="ancho"><label>Motivo</label><input value={motivo} onChange={(e) => setMotivo(e.target.value)} /></div>
        </div>
        <div style={{ color: 'var(--danger)', fontSize: 13, minHeight: 18, margin: '8px 0' }}>{msg}</div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button className="boton sec chico" onClick={onCerrar}>Cancelar</button>
          <button className="boton chico" onClick={guardar} disabled={guardando}>{guardando ? '⏳ Agendando…' : '📅 Agendar'}</button>
        </div>
      </div>
    </div>
  );
}
