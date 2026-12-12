/** Pruebas en línea (SQL 21): cómo se arma el link de cada programa de Apps Script */
export const INFORMANTES = ['Madre', 'Padre', 'Tutor', 'Maestro', 'Paciente'] as const;

/** Parámetros que recibe cada programa: modo, id, n (nombre), inf (informante) y bt (código de la plataforma) */
export function urlPrograma(base: string, d: { id: string; nombre: string; informante: string; token: string }) {
  const modo = d.informante === 'Maestro' ? 'docente' : d.informante === 'Paciente' ? 'paciente' : 'padres';
  const q = new URLSearchParams({ modo, id: d.id, n: d.nombre, bt: d.token });
  if (['Madre', 'Padre', 'Tutor'].includes(d.informante)) q.set('inf', d.informante);
  return base + (base.includes('?') ? '&' : '?') + q.toString().replace(/\+/g, '%20');   // espacios como %20 (Apps Script)
}
