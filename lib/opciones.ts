export const SERVICIOS = ['Evaluación', 'Psicoterapia', 'Terapia de pareja', 'Orientación', 'Diagnóstico neuropsicológico', 'Proceso universidad'];
export const FUENTES = ['Paciente del centro', 'Recomendado', 'Facebook', 'SEC 116', 'Universidad'];
export const GENEROS = ['Masculino', 'Femenino', 'Otro'];
export const LATERALIDAD = ['Diestro', 'Zurdo', 'Ambidestro'];
export const TURNOS = ['Matutino', 'Vespertino', 'Nocturno'];
export const ESCOLARIDAD = ['Sin estudios', 'Primaria', 'Secundaria', 'Preparatoria / Bachillerato', 'Carrera técnica', 'Licenciatura', 'Posgrado'];
export const ESTADO_CIVIL = ['Soltero(a)', 'Casado(a)', 'Unión libre', 'Separado(a)', 'Divorciado(a)', 'Viudo(a)'];
export const ESTATUS = ['ACTIVO', 'INACTIVO', 'ALTA', 'BAJA'];
export const TIPOS_FAMILIA = ['Familia Unida', 'Familia Separada', 'Padre Ausente', 'Madre Ausente', 'Viven solos', 'Viven con los Abuelos'];
export const ESTADO_ESTUDIOS = ['Concluida', 'Incompleta (la dejó)', 'Cursando actualmente'];
/** «Licenciatura en Artes (cursando actualmente) · 14 años de escolaridad». p = prefijo de pareja ('esposo_') o '' */
export function escolaridadTexto(d: Record<string, string | undefined>, p = ''): string {
  const n = p ? d[p + 'estudios'] : d.escolaridad;
  if (!n) return '';
  const area = d[p + 'estudios_area'], est = d[p + 'estudios_estado'], anios = d[p + 'estudios_anios'];
  return n + (area ? ' en ' + area : '') + (est && n !== 'Sin estudios' ? ' (' + est.toLowerCase() + ')' : '') + (anios ? ' · ' + anios + ' años de escolaridad' : '');
}
/** Religión; si eligió «Otra», la que escribió */
export function religionTexto(d: Record<string, string | undefined>, p = ''): string {
  const r = d[p + 'religion'];
  return r === 'Otra' && d[p + 'religion_otra'] ? d[p + 'religion_otra']! : r || '';
}
export const RELIGIONES = ['Católica', 'Cristiana / Evangélica', 'Testigo de Jehová', 'Mormona', 'Judía', 'Ninguna', 'Otra'];
export const PAREJA = {
  situacion: ['Casados', 'Unión libre', 'Noviazgo', 'Separados', 'En proceso de divorcio'],
  previa: ['No', 'Sí, la terminaron', 'Sí, la dejaron'],
  propuso: ['Ambos', 'El esposo', 'La esposa', 'Otra persona (familiar, médico…)'],
  violencia: ['No', 'Sí, en el pasado', 'Sí, actualmente', 'Prefiere hablarlo en consulta'],
  tipoFamilia: ['Nuclear (papá, mamá e hijos)', 'Reconstituida (hijos de uniones anteriores)', 'Extensa (viven con abuelos u otros familiares)', 'Hijos viven con otro progenitor'],
  etapa: ['Hijos pequeños (0–5 años)', 'Hijos en edad escolar (6–11)', 'Hijos adolescentes (12–18)', 'Hijos adultos / se van de casa', 'Mezcla de etapas'],
  reglas: ['Ambos, de común acuerdo', 'Principalmente el esposo', 'Principalmente la esposa', 'Los abuelos u otro familiar', 'Nadie con claridad'],
  crianza: ['Sí', 'A veces', 'No'],
  triangulacion: ['No', 'Sí', 'No están seguros'],
  coalicion: ['No', 'Sí, el esposo', 'Sí, la esposa', 'No están seguros'],
  extensa: ['Nada', 'Algo', 'Mucho'],
  asolas: ['Frecuente', 'Ocasional', 'Casi nunca'],
  limites: ['Claros', 'Difusos (familia aglutinada)', 'Rígidos (familia desligada)', 'Mixtos', 'Pendiente de valorar'],
};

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

/** Nombres del sistema anterior (Sheets) → claves de «datos». También se usa en la ficha
 *  para acomodar pacientes que ya se importaron con el nombre viejo. */
export const LEGADO_DATOS: Record<string, string> = {
  LugarNacimiento: 'lugar_nacimiento', Religion: 'religion', EscolaridadPadres: 'escolaridad_padres', TipoFamilia: 'tipo_familia',
  AcompananteResponsable: 'acompanante', MedicoTratante: 'medico_tratante', MedicamentosActuales: 'medicamentos', Alergias: 'alergias',
  EsposoEstudios: 'esposo_estudios', EsposoReligion: 'esposo_religion', EsposaEstudios: 'esposa_estudios', EsposaReligion: 'esposa_religion',
  SituacionPareja: 'situacion_pareja', VivenJuntos: 'viven_juntos', TerapiaParejaPrevia: 'terapia_previa', QuienPropusoTerapia: 'quien_propuso',
  MotivoPareja: 'motivo_pareja', ViolenciaPareja: 'violencia_pareja', HijosEnComun: 'hijos_detalle', TipoFamiliaPareja: 'tipo_familia_pareja',
  EtapaCicloVital: 'etapa_ciclo', OtrosEnCasa: 'otros_en_casa', AutoridadReglas: 'autoridad_reglas', AcuerdoCrianza: 'acuerdo_crianza',
  HijoTriangulado: 'hijo_triangulado', CoalicionPadreHijo: 'coalicion', FamiliaExtensaInterviene: 'familia_extensa', TiempoAsolas: 'tiempo_asolas',
  LimitesObservados: 'limites_observados',
};

/** Tipo de paciente para contar y mostrar, igual que el sistema anterior (v8.33):
 *  1) servicio «Terapia de pareja» → Pareja; 2) lo guardado en tipo_paciente;
 *  3) si no hay, por fecha de nacimiento (menos de 18 → Menor); 4) sin dato → null. */
export function tipoDe(p: { tipo_paciente?: string | null; tipo_servicio?: string | null; fecha_nacimiento?: string | null }): 'Menor' | 'Adulto' | 'Pareja' | null {
  if (/pareja/i.test(p.tipo_servicio || '') || /pareja/i.test(p.tipo_paciente || '')) return 'Pareja';
  if (/adult/i.test(p.tipo_paciente || '')) return 'Adulto';
  if (/menor/i.test(p.tipo_paciente || '')) return 'Menor';
  const e = edadDe(p.fecha_nacimiento);
  return e == null ? null : e < 18 ? 'Menor' : 'Adulto';
}
