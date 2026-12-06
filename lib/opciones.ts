export const SERVICIOS = ['Evaluación', 'Psicoterapia', 'Terapia de pareja', 'Orientación', 'Diagnóstico neuropsicológico'];
export const FUENTES = ['Paciente del centro', 'Recomendado', 'Facebook', 'SEC 116'];
export const GENEROS = ['Masculino', 'Femenino', 'Otro'];
export const LATERALIDAD = ['Diestro', 'Zurdo', 'Ambidestro'];
export const TURNOS = ['Matutino', 'Vespertino', 'Nocturno'];
export const ESCOLARIDAD = ['Sin estudios', 'Primaria', 'Secundaria', 'Preparatoria / Bachillerato', 'Carrera técnica', 'Licenciatura', 'Posgrado'];
export const ESTADO_CIVIL = ['Soltero(a)', 'Casado(a)', 'Unión libre', 'Separado(a)', 'Divorciado(a)', 'Viudo(a)'];
export const ESTATUS = ['ACTIVO', 'INACTIVO', 'ALTA', 'BAJA'];

export function edadDe(fnac?: string | null): number | null {
  if (!fnac) return null;
  const d = new Date(fnac + 'T12:00:00');
  if (isNaN(d.getTime())) return null;
  const h = new Date();
  let e = h.getFullYear() - d.getFullYear();
  if (h.getMonth() < d.getMonth() || (h.getMonth() === d.getMonth() && h.getDate() < d.getDate())) e--;
  return e >= 0 && e < 120 ? e : null;
}
export function sinAcentos(s: string) {
  return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
export function hoyISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
export function fechaCorta(iso?: string | null) {
  if (!iso) return '—';
  const [a, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
}
