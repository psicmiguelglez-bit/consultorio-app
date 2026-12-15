export function sumarDias(iso: string, n: number) {
  const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
export function lunesDe(iso: string) {
  const d = new Date(iso + 'T12:00:00'); const w = d.getDay() || 7;
  return sumarDias(iso, 1 - w);
}
export function hora12(h: string) {
  const [H, M] = h.slice(0, 5).split(':').map(Number);
  return `${((H + 11) % 12) + 1}:${String(M).padStart(2, '0')} ${H < 12 ? 'a. m.' : 'p. m.'}`;
}
export function fechaLarga(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
export function pesos(n: number) {
  return '$' + Math.round(n).toLocaleString('es-MX');
}
export const COLOR_SERVICIO: Record<string, string> = {
  'Evaluación': '#3b82f6', 'Psicoterapia': '#16a34a', 'Terapia de pareja': '#db2777', 'Orientación': '#ea580c', 'Diagnóstico neuropsicológico': '#7c3aed', 'Proceso universidad': '#0d9488',
};
export function etiquetaEstatus(e: string) {
  return ({ PROGRAMADA: 'Programada', REALIZADA: 'Realizada', FALTO: 'Faltó', CANCELADA: 'Cancelada' } as Record<string, string>)[e] || e;
}
