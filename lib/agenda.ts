import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';

/** Horas de inicio que ofrece el sistema (8:00 a 20:00, igual que el original) */
export const HORAS_CITA = Array.from({ length: 13 }, (_, i) => String(8 + i).padStart(2, '0') + ':00');
export const SALAS = ['Consultorio 1', 'Consultorio 2', 'Consultorio 3', 'Consultorio 4'];

export function masMin(h: string, min: number) {
  const [H, M] = h.slice(0, 5).split(':').map(Number);
  const t = H * 60 + M + min;
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
}
const aMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

/** Horas libres de un día para una duración (no cuenta las canceladas) */
export async function espaciosLibres(fecha: string, duracion: number): Promise<string[]> {
  const { data } = await crearClienteNavegador().from('citas').select('hora_inicio, hora_fin, estatus').eq('fecha', fecha).neq('estatus', 'CANCELADA');
  const ocup = ((data as { hora_inicio: string; hora_fin: string }[]) || []).map((c) => [aMin(c.hora_inicio), aMin(c.hora_fin)]);
  return HORAS_CITA.filter((h) => {
    const a = aMin(h), b = a + duracion;
    return !ocup.some(([x, y]) => a < y && b > x);
  });
}

/** Agenda una cita (el costo lo pone la base de datos según el paciente) */
export async function agendarCita(p: { paciente_id: string; codigo?: string; fecha: string; hora: string; duracion: number; motivo?: string; sala?: string; modalidad?: string }) {
  const m = await miConsultorio();
  const { error } = await crearClienteNavegador().from('citas').insert({
    consultorio_id: m.consultorio_id, paciente_id: p.paciente_id, fecha: p.fecha, hora_inicio: p.hora, hora_fin: masMin(p.hora, p.duracion),
    motivo: p.motivo || null, sala: p.sala || null, modalidad: p.modalidad || 'Presencial', estatus: 'PROGRAMADA',
  });
  if (error) throw new Error(error.message.replace(/^.*?(Ese horario)/, '$1'));
  await anotarBitacora('AGENDAR', 'citas', p.codigo || '', `${p.fecha} ${p.hora}`);
}
