// Archivo de calendario (.ics) para importar a mano en Google Calendar: semana en curso + la siguiente.
// Título como en el sistema anterior: «Nombre · Sesión N · $costo · fuente».
// Cada cita lleva un UID fijo, así que al volver a importar se actualiza en vez de duplicarse.
import { crearClienteNavegador } from '@/lib/supabase/client';
import { lunesDe, sumarDias } from '@/lib/fechas';
import { hoyISO } from '@/lib/opciones';
import { costoCita } from '@/lib/finanzas';

type C = {
  id: string; fecha: string; hora_inicio: string; hora_fin: string | null; estatus: string; costo: number | null;
  paciente_id: string; sala: string | null; modalidad: string | null; motivo: string | null;
  pacientes: { nombre_completo: string; fuente: string | null; costo_consulta: number | null } | null;
};

const esc = (t: string) => t.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const dt = (f: string, h: string) => f.replace(/-/g, '') + 'T' + (h || '00:00').slice(0, 5).replace(':', '') + '00';
// Líneas de máximo 75 octetos (RFC 5545), cortando sin partir caracteres
function doblar(linea: string) {
  const out: string[] = []; let act = ''; let bytes = 0;
  for (const ch of linea) {
    const b = new TextEncoder().encode(ch).length;
    if (bytes + b > (out.length ? 74 : 75)) { out.push(act); act = ''; bytes = 0; }
    act += ch; bytes += b;
  }
  out.push(act);
  return out.join('\r\n ');
}

export async function descargarCalendario(): Promise<{ citas: number; desde: string; hasta: string }> {
  const sb = crearClienteNavegador();
  const desde = lunesDe(hoyISO()), hasta = sumarDias(desde, 13);
  const { data, error } = await sb.from('citas')
    .select('id, fecha, hora_inicio, hora_fin, estatus, costo, paciente_id, sala, modalidad, motivo, pacientes(nombre_completo, fuente, costo_consulta)')
    .gte('fecha', desde).lte('fecha', hasta).neq('estatus', 'CANCELADA').order('fecha').order('hora_inicio');
  if (error) throw new Error(error.message);
  const lista = (data as unknown as C[]) || [];

  // Número de sesión, igual que en la Agenda: realizadas + programadas de hoy en adelante; faltas y canceladas no cuentan
  const num: Record<string, number> = {};
  const ids = [...new Set(lista.map((c) => c.paciente_id))];
  if (ids.length) {
    const { data: todas } = await sb.from('citas').select('id, paciente_id, fecha, estatus').in('paciente_id', ids)
      .in('estatus', ['REALIZADA', 'PROGRAMADA']).lte('fecha', hasta).order('fecha').order('hora_inicio');
    const cuenta: Record<string, number> = {}; const hoy = hoyISO();
    ((todas as { id: string; paciente_id: string; fecha: string; estatus: string }[]) || []).forEach((x) => {
      const n = (cuenta[x.paciente_id] || 0) + 1; num[x.id] = n;
      if (x.estatus === 'REALIZADA' || x.fecha >= hoy) cuenta[x.paciente_id] = n;
    });
  }

  const ahora = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Brujula Clinica//Agenda//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-TIMEZONE:America/Tijuana'];
  lista.forEach((c) => {
    const costo = costoCita(c);
    const partes = [c.pacientes?.nombre_completo || 'Paciente'];
    if (num[c.id]) partes.push('Sesión ' + num[c.id]);
    if (costo) partes.push('$' + costo.toLocaleString('es-MX'));
    if (c.pacientes?.fuente) partes.push(c.pacientes.fuente);
    let titulo = partes.join(' · ');
    if (c.estatus === 'FALTO') titulo = 'FALTÓ · ' + titulo;
    const fin = c.hora_fin && c.hora_fin > c.hora_inicio ? c.hora_fin : (() => { const [h, m] = c.hora_inicio.split(':').map(Number); const t = h * 60 + m + 60; return String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); })();
    const desc = [c.motivo, c.modalidad, c.estatus === 'REALIZADA' ? 'Realizada' : c.estatus === 'FALTO' ? 'Faltó' : 'Programada'].filter(Boolean).join(' · ');
    L.push('BEGIN:VEVENT', 'UID:' + c.id + '@brujulaclinica', 'DTSTAMP:' + ahora,
      'DTSTART;TZID=America/Tijuana:' + dt(c.fecha, c.hora_inicio), 'DTEND;TZID=America/Tijuana:' + dt(c.fecha, fin),
      doblar('SUMMARY:' + esc(titulo)));
    if (desc) L.push(doblar('DESCRIPTION:' + esc(desc)));
    if (c.sala) L.push(doblar('LOCATION:' + esc(c.sala)));
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR');

  const blob = new Blob([L.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `Agenda ${desde} a ${hasta}.ics`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return { citas: lista.length, desde, hasta };
}
