import { cons } from '@/lib/marca';
// Expediente clínico: mismas 18 secciones y campos del sistema de Google.
// Las claves son los nombres de columna originales (Solicitante, MotivoConsulta…).

export type CampoHC = { k: string; t: string; tipo?: 'area' | 'texto'; ops?: string[]; ph?: string };
export type SeccionEdit = { n: number; t: string; color?: string; campos: CampoHC[] };

export const EDITOR_HC: SeccionEdit[] = [
  { n: 2, t: 'Motivo de Consulta', campos: [
    { k: 'Solicitante', t: '¿Quién solicita la consulta?', ph: 'Paciente / Tutor / Familiar...' },
    { k: 'InicioProblema', t: 'Inicio del problema', ph: 'Ej: Hace 6 meses' },
    { k: 'MotivoConsulta', t: 'Motivo principal de consulta', tipo: 'area', ph: 'Describa el motivo principal...' },
  ] },
  { n: 3, t: 'Historia del Problema Actual', campos: [
    { k: 'Evolucion', t: 'Evolución temporal', tipo: 'area', ph: '¿Cómo ha evolucionado el problema?' },
    { k: 'FrecuenciaIntensidad', t: 'Frecuencia e intensidad', tipo: 'area', ph: '¿Con qué frecuencia ocurre?' },
    { k: 'FactoresDesencadenantes', t: 'Factores desencadenantes', tipo: 'area', ph: '¿Qué lo provoca o agrava?' },
    { k: 'IntentosSolucion', t: 'Intentos previos de solución', tipo: 'area', ph: '¿Qué ha intentado el paciente?' },
    { k: 'TratamientosAnteriores', t: 'Tratamientos anteriores', tipo: 'area', ph: 'Tratamientos psicológicos o médicos previos...' },
  ] },
  { n: 4, t: 'Antecedentes Personales', color: 'var(--warning)', campos: [
    { k: 'AntecedentesPrenatales', t: 'Antecedentes prenatales', tipo: 'area', ph: 'Complicaciones durante el embarazo...' },
    { k: 'AntecedentesPerinatales', t: 'Antecedentes perinatales', tipo: 'area', ph: 'Complicaciones durante el parto o nacimiento...' },
    { k: 'DesarrolloPsicomotor', t: 'Desarrollo psicomotor', tipo: 'area', ph: 'Hitos del desarrollo (caminar, hablar, control de esfínteres)...' },
  ] },
  { n: 5, t: 'Antecedentes Médicos', color: 'var(--warning)', campos: [
    { k: 'Enfermedades', t: 'Enfermedades relevantes', tipo: 'area', ph: 'Enfermedades crónicas o relevantes...' },
    { k: 'Traumatismos', t: 'Traumatismos craneoencefálicos', ph: 'Traumatismos previos' },
    { k: 'Hospitalizaciones', t: 'Hospitalizaciones', ph: 'Hospitalizaciones previas' },
    { k: 'Cirugias', t: 'Cirugías', ph: 'Cirugías realizadas' },
    { k: 'Neurologicas', t: 'Epilepsia / Neurológicas', ph: 'Diagnósticos neurológicos' },
    { k: 'MedicamentosActuales', t: 'Medicación actual', ph: 'Medicamentos actuales' },
    { k: 'Alergias', t: 'Alergias', ph: 'Alergias conocidas' },
  ] },
  { n: 6, t: 'Antecedentes Psicológicos / Psiquiátricos', color: 'var(--warning)', campos: [
    { k: 'DiagnosticosPrevios', t: 'Diagnósticos previos', tipo: 'area', ph: 'Diagnósticos psicológicos o psiquiátricos previos...' },
    { k: 'PsicoterapiaAnterior', t: 'Psicoterapia anterior', tipo: 'area', ph: 'Terapias previas, duración, motivo de término...' },
    { k: 'HospitalizacionesPsiquiatricas', t: 'Hospitalizaciones psiquiátricas', ph: 'Internaciones psiquiátricas' },
    { k: 'Psicofarmacos', t: 'Uso de psicofármacos', ph: 'Medicamentos psiquiátricos actuales o previos' },
    { k: 'IntentosSuicidas', t: 'Intentos suicidas', ops: ['Ninguno', 'Ideación sin plan', 'Ideación con plan', 'Intento previo'] },
    { k: 'Autolesiones', t: 'Autolesiones', ops: ['No', 'En el pasado', 'Actuales'] },
  ] },
  { n: 7, t: 'Antecedentes Familiares', color: 'var(--warning)', campos: [
    { k: 'RelacionFamiliar', t: 'Relación entre miembros', tipo: 'area', ph: 'Dinámica familiar, relaciones entre miembros...' },
    { k: 'AntecedentesFamiliares', t: 'Antecedentes psiquiátricos familiares', tipo: 'area', ph: 'Enfermedades mentales en la familia...' },
  ] },
  { n: 8, t: 'Historia Escolar', campos: [
    { k: 'Rendimiento', t: 'Rendimiento académico', ops: ['Excelente', 'Bueno', 'Regular', 'Bajo'] },
    { k: 'Dificultades', t: 'Materias con dificultad', ph: 'Materias o áreas problemáticas' },
    { k: 'ConductaEscolar', t: 'Conducta en clase', ph: 'Comportamiento en la escuela' },
    { k: 'Repitencia', t: 'Repitencia', ops: ['No', '1 vez', '2 o más veces'] },
    { k: 'Bullying', t: 'Bullying', ops: ['No', 'Víctima', 'Agresor', 'Ambos'] },
  ] },
  { n: 9, t: 'Historia Laboral', campos: [
    { k: 'EstabilidadLaboral', t: 'Estabilidad laboral', ops: ['Estable', 'Inestable', 'Desempleado', 'No aplica'] },
    { k: 'EstresLaboral', t: 'Estrés laboral', ops: ['Bajo', 'Moderado', 'Alto'] },
  ] },
  { n: 10, t: 'Historia Social', campos: [
    { k: 'RelacionesSociales', t: 'Amigos / Relaciones sociales', tipo: 'area', ph: 'Calidad y cantidad de relaciones sociales...' },
    { k: 'ActividadesRecreativas', t: 'Actividades recreativas', tipo: 'area', ph: 'Hobbies, deportes, actividades de ocio...' },
    { k: 'ApoyoSocial', t: 'Apoyo social', tipo: 'area', ph: 'Red de apoyo con la que cuenta el paciente...' },
  ] },
  { n: 11, t: 'Evaluación del Estado Mental', color: 'var(--danger)', campos: [
    { k: 'AparienciaConducta', t: 'Apariencia y conducta', tipo: 'area', ph: 'Descripción de la apariencia y conducta en consulta...' },
    { k: 'Orientacion', t: 'Orientación', ops: ['Orientado completo', 'Desorientado en tiempo', 'Desorientado en espacio', 'Desorientado en persona'] },
    { k: 'Atencion', t: 'Atención', ops: ['Normal', 'Disminuida', 'Aumentada'] },
    { k: 'Memoria', t: 'Memoria', ops: ['Normal', 'Alteración leve', 'Alteración moderada', 'Alteración severa'] },
    { k: 'Lenguaje', t: 'Lenguaje', ops: ['Normal', 'Lentificado', 'Acelerado', 'Incoherente'] },
    { k: 'Pensamiento', t: 'Pensamiento', tipo: 'area', ph: 'Contenido y curso del pensamiento...' },
    { k: 'AfectoEstadoAnimo', t: 'Afecto y estado de ánimo', tipo: 'area', ph: 'Estado emocional y afecto observado...' },
    { k: 'JuicioInsight', t: 'Juicio e Insight', tipo: 'area', ph: 'Capacidad de juicio y conciencia de enfermedad...' },
  ] },
  { n: 12, t: 'Evaluación Psicométrica / Neuropsicológica', color: 'var(--danger)', campos: [
    { k: 'PruebasAplicadas', t: 'Pruebas aplicadas', ph: 'Ej: BDI-II, HADS, MMSE...' },
    { k: 'Puntuaciones', t: 'Puntuaciones', tipo: 'area', ph: 'Resultados y puntuaciones obtenidas...' },
    { k: 'Interpretacion', t: 'Interpretación clínica', tipo: 'area', ph: 'Interpretación de los resultados...' },
  ] },
  { n: 13, t: 'Formulación Clínica', color: 'var(--mint-600)', campos: [
    { k: 'FormulacionQue', t: '¿Qué está pasando?', tipo: 'area', ph: 'Descripción del problema principal...' },
    { k: 'FormulacionPorque', t: '¿Por qué ocurre?', tipo: 'area', ph: 'Factores etiológicos...' },
    { k: 'FormulacionFactores', t: '¿Qué factores lo mantienen?', tipo: 'area', ph: 'Factores de mantenimiento del problema...' },
  ] },
  { n: 14, t: 'Diagnóstico Clínico', color: 'var(--mint-600)', campos: [
    { k: 'DiagnosticoPrincipal', t: 'Diagnóstico principal (DSM-5-TR / CIE-11)', ph: 'Ej: F32.1 Episodio depresivo moderado' },
    { k: 'DiagnosticosSecundarios', t: 'Diagnósticos secundarios', tipo: 'area', ph: 'Diagnósticos adicionales o comórbidos...' },
  ] },
  { n: 15, t: 'Plan de Tratamiento', color: 'var(--mint-600)', campos: [
    { k: 'ObjetivosTerapeuticos', t: 'Objetivos terapéuticos', tipo: 'area', ph: 'Objetivos específicos del tratamiento...' },
    { k: 'Tecnicas', t: 'Técnicas a utilizar', tipo: 'area', ph: 'Técnicas psicoterapéuticas planificadas...' },
    { k: 'FrecuenciaTratamiento', t: 'Frecuencia de sesiones', ops: ['Semanal', 'Quincenal', 'Mensual', 'Intensiva (2x semana)'] },
    { k: 'DuracionTratamiento', t: 'Duración estimada del tratamiento', ops: ['Corto plazo (1-3 meses)', 'Mediano plazo (3-6 meses)', 'Largo plazo (6-12 meses)', 'Indefinido'] },
  ] },
  { n: 17, t: 'Consentimientos y Documentos Legales', color: 'var(--mint-500)', campos: [
    { k: 'ConsentimientoInformado', t: 'Consentimiento informado', ops: ['Firmado', 'Pendiente', 'No aplica'] },
    { k: 'AvisoPrivacidad', t: 'Aviso de privacidad', ops: ['Firmado', 'Pendiente'] },
    { k: 'ContratoTerapeutico', t: 'Contrato terapéutico', ops: ['Firmado', 'Pendiente', 'No aplica'] },
  ] },
];

/** Las 18 secciones de lectura (índice lateral) */
export const SECCIONES_HC = [
  ['Identificación', 'Datos de identificación', 'Información básica del paciente'],
  ['Motivo de consulta', 'Motivo de consulta', 'Razón de la demanda de atención'],
  ['Historia del problema', 'Historia del problema actual', 'Evolución, frecuencia y factores'],
  ['Antec. personales', 'Antecedentes personales', 'Prenatal, perinatal y desarrollo psicomotor'],
  ['Antec. médicos', 'Antecedentes médicos', 'Enfermedades, medicación y hospitalizaciones'],
  ['Antec. psicológicos', 'Antecedentes psicológicos', 'Diagnósticos, psicofármacos, riesgo'],
  ['Antec. familiares', 'Antecedentes familiares', 'Estructura y dinámica familiar'],
  ['Historia escolar', 'Historia escolar', 'Rendimiento, conducta y bullying'],
  ['Historia laboral', 'Historia laboral', 'Ocupación, estabilidad y estrés'],
  ['Historia social', 'Historia social', 'Relaciones, recreación y red de apoyo'],
  ['Estado mental', 'Estado mental', 'Examen del estado mental actual'],
  ['Eval. psicométrica', 'Evaluación psicométrica', 'Pruebas aplicadas, puntuaciones e interpretación'],
  ['Formulación clínica', 'Formulación clínica', 'Conceptualización del caso'],
  ['Diagnóstico', 'Diagnóstico clínico', 'DSM-5-TR / CIE-11'],
  ['Plan de tratamiento', 'Plan de tratamiento', 'Objetivos, técnicas y frecuencia'],
  ['Evolución · Sesiones', 'Evolución clínica · Notas de sesión', 'Registro cronológico del proceso terapéutico'],
  ['Consentimientos', 'Consentimientos y documentos legales', 'Documentación firmada por el paciente'],
  ['Administrativo', 'Registro administrativo', 'Honorarios, asistencia y adeudos'],
] as const;

/** Plantillas de nota SOAP (las mismas tres del sistema actual) */
export const PLANTILLAS_SOAP = [
  { id: 'PLT-EVAL-001', nombre: 'Evaluación Inicial', s: 'Paciente refiere motivo de consulta inicial...', o: 'Aspecto general: \nEstado de ánimo: \nConducta: ', a: 'Según la información recabada...', p: '1. Realizar evaluación completa\n2. Programar sesiones semanales\n3. ' },
  { id: 'PLT-SEG-001', nombre: 'Seguimiento de Sesión', s: 'Paciente reporta durante la semana...', o: 'Presentación durante sesión:\nAvances observados:\nDificultades:', a: 'Respecto a la evolución del tratamiento...', p: '1. Continuar con intervención\n2. Tareas para casa:\n3. Próxima sesión:' },
  { id: 'PLT-ALTA-001', nombre: 'Nota de Alta', s: 'Paciente concluye tratamiento. Refiere...', o: 'Estado actual:\nObjetivos alcanzados:\n', a: 'Resumen de la evolución durante el tratamiento...', p: '1. Alta del tratamiento\n2. Recomendaciones post-alta:\n3. Seguimiento si es necesario:' },
];

export type ItemChecklist = { id: string; label: string; requerido: boolean; checked: boolean };
export function checklistBase(esMenor: boolean): ItemChecklist[] {
  return esMenor ? [
    { id: 'consentimiento_padres', label: 'Consentimiento informado firmado por padres/tutores', requerido: true, checked: false },
    { id: 'acta_nacimiento', label: 'Acta de nacimiento del paciente', requerido: true, checked: false },
    { id: 'identificacion_padre', label: 'Identificación oficial del padre/madre', requerido: true, checked: false },
    { id: 'identificacion_menor', label: 'Identificación del paciente (si aplica)', requerido: false, checked: false },
    { id: 'historial_escolar', label: 'Historial escolar o reportes', requerido: false, checked: false },
    { id: 'reportes_medicos', label: 'Reportes médicos previos', requerido: false, checked: false },
  ] : [
    { id: 'consentimiento_firmado', label: 'Consentimiento informado firmado', requerido: true, checked: false },
    { id: 'identificacion_oficial', label: 'Identificación oficial', requerido: true, checked: false },
    { id: 'comprobante_domicilio', label: 'Comprobante de domicilio', requerido: false, checked: false },
    { id: 'estudios_previos', label: 'Estudios psicológicos previos', requerido: false, checked: false },
    { id: 'recetas_medicas', label: 'Recetas médicas (si aplica)', requerido: false, checked: false },
  ];
}

export type Nota = {
  id: string; paciente_id: string; fecha: string; numero: number | null; tipo: 'EVOLUCION' | 'SOAP';
  temas: string | null; intervencion: string | null; cambios: string | null; tareas: string | null; observaciones: string | null;
  subjetivo: string | null; objetivo: string | null; analisis: string | null; plan: string | null; pruebas: string | null; plantilla: string | null;
  creado_en: string; autor?: string | null; autor_cedula?: string | null;
};
export type Adenda = { id: string; nota_id: string; texto: string; autor: string | null; autor_cedula: string | null; creado_en: string };
/** Hora local (12 h) de una marca de tiempo */
export const horaDe = (ts?: string | null) => (ts ? new Date(ts).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' }) : '');
export const fechaHoraDe = (ts?: string | null) => (ts ? new Date(ts).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + horaDe(ts) : '');

/** Secundaria 116 «Siglo XXI»: por escuela o por fuente */
export const es116 = (escuela?: string | null, fuente?: string | null) =>
  /116|siglo\s*xxi/i.test(escuela || '') || /116/.test(fuente || '');

/** Teléfono para wa.me (México: agrega 52 a 10 dígitos) */
export function telWhatsApp(t?: string | null) {
  let d = String(t || '').replace(/\D/g, '');
  if (d.length === 10) d = '52' + d;
  return d;
}

/** Aviso amable cuando falta correr el SQL del paso 7 */
export function faltaTabla(msg?: string) {
  return /historial_clinico|notas_sesion|hc_guardar|schema cache|does not exist/i.test(msg || '');
}
export const AVISO_SQL = 'Falta preparar la base de datos del expediente: ejecute en Supabase el archivo «7 expediente.sql».';

/** Mensaje de recordatorio de cita (igual al del sistema original) */
export function mensajeRecordatorioCita(nombreCompleto: string, fechaISO: string, hora: string) {
  let primer = String(nombreCompleto || '').trim().split(/\s+/)[0] || '';
  primer = primer ? primer.charAt(0).toUpperCase() + primer.slice(1).toLowerCase() : '';
  const f = String(fechaISO || '').slice(0, 10);
  let cuando = '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(f)) {
    const d = new Date(f + 'T12:00:00');
    const txt = d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
    const loc = (x: Date) => new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const hoy = loc(new Date()), man = loc(new Date(Date.now() + 86400000));
    cuando = f === hoy ? 'el día de hoy, ' + txt : f === man ? 'el día de mañana, ' + txt : 'el día ' + txt;
  }
  let h = '';
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hora || ''));
  if (m) { const hh = parseInt(m[1], 10); h = (hh % 12 || 12) + ':' + m[2] + (hh < 12 ? ' a. m.' : ' p. m.'); }
  return 'Hola' + (primer ? ' ' + primer : '') + ', le recordamos su cita en ' + cons().nombre + ' ' +
    cuando + (h ? (/^1:/.test(h) ? ', a la ' : ', a las ') + h + ' ' : '. ') + 'Por favor confirme su asistencia.';
}
