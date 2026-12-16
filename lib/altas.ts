export const MOTIVOS_ALTA = [
  'Concluyó su proceso terapéutico', 'Evaluación concluida y resultados entregados', 'Abandono (dejó de asistir sin avisar)',
  'Interrumpió las sesiones (avisó que suspende)', 'Derivación a otro profesional o institución', 'Cambio de residencia',
  'Motivos económicos', 'Decisión del paciente o del tutor', 'Alta administrativa (sin contacto tras varios intentos)', 'Otro',
];
export const ESTADOS_ALTA = ['Logró los objetivos', 'Mejoría parcial', 'Sin cambios', 'Empeoró', 'No aplica'];
export const TIPOS_SEGUIMIENTO = ['Llamada', 'WhatsApp', 'Cita de seguimiento', 'Correo'];
export function masMeses(n: number) {
  const d = new Date(); d.setMonth(d.getMonth() + n);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
export type Alta = {
  id: string; paciente_id: string; fecha_alta: string; motivo: string; motivo_otro: string | null; estado_al_alta: string | null;
  sesiones: number; primera_sesion: string | null; ultima_sesion: string | null; comentarios: string | null; recomendaciones: string | null;
  seguimiento: boolean; fecha_seguimiento: string | null; tipo_seguimiento: string | null; seguimiento_hecho: string | null;
  nota_seguimiento: string | null; citas_canceladas: number; reingreso: string | null;
  diagnostico_final?: string | null; codigo_cie11?: string | null; resumen_evolucion?: string | null; pronostico?: string | null;
  pacientes?: { nombre_completo: string; codigo: string; fecha_ingreso: string | null } | null;
};
