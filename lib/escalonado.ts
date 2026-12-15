/**
 * Pruebas escalonadas: pocas pruebas primero (Nivel 1, tamizaje) y solo si salen altas se abren las siguientes (Nivel 2).
 * Las que aplica el psicólogo en consulta van aparte (Nivel 3).
 * Los puntos de corte son los mismos que usa la Ruta clínica (ruEscalaElevada), para que todo coincida.
 */
import { PRUEBA_POR_ID, pruebaDeRuta, aplicaEdad, type Prueba } from '@/lib/catalogoPruebas';

export type Afectacion = 'ATENCION' | 'APRENDIZAJE' | 'SOCIAL' | 'EMOCIONAL' | 'CONDUCTA' | 'LENGUAJE' | 'GLOBAL' | 'SENSORIAL';
export const AFECTACIONES: [Afectacion, string, string][] = [
  ['ATENCION', 'Atención / hiperactividad', '⚡'], ['APRENDIZAJE', 'Aprendizaje (lectura, escritura, cálculo)', '📖'], ['SOCIAL', 'Social / posible autismo', '🧩'],
  ['EMOCIONAL', 'Ánimo / ansiedad', '💭'], ['CONDUCTA', 'Conducta / oposición', '🔥'], ['LENGUAJE', 'Lenguaje', '🗣️'],
  ['GLOBAL', 'Rendimiento global bajo / desarrollo', '📐'], ['SENSORIAL', 'Reacciones sensoriales', '🖐️'],
];

/** Afectaciones que se adivinan del motivo de consulta (el psicólogo las corrige con un clic) */
export function adivinarAfectaciones(motivo: string): Afectacion[] {
  const t = (motivo || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const A: Afectacion[] = [];
  if (/atenc|distra|concentr|hiperac|inquiet|impuls|tdah|no se esta quiet/.test(t)) A.push('ATENCION');
  if (/lectur|leer|escrit|calculo|matemat|aprendiz|dislex|ortograf|reprob|calificac|rendimiento escolar|bajo rendimiento/.test(t)) A.push('APRENDIZAJE');
  if (/autis|tea\b|social|amig|contacto visual|rutina|estereotip|aislad|interes restring/.test(t)) A.push('SOCIAL');
  if (/ansie|triste|depre|llanto|miedo|nervios|preocup|animo|autoles|suicid|duelo|trauma/.test(t)) A.push('EMOCIONAL');
  if (/conduct|berrinch|agresi|desafi|oposic|reglas|golpe|pelea|rebeld/.test(t)) A.push('CONDUCTA');
  if (/lenguaje|habla|pronunc|tartam|no habla|vocabul/.test(t)) A.push('LENGUAJE');
  if (/desarrollo|retraso|lento|madur|discapacidad|intelectual|ci bajo/.test(t)) A.push('GLOBAL');
  if (/sensori|ruido|texturas|tacto|olor/.test(t)) A.push('SENSORIAL');
  return A;
}

/** Escala tal como la guarda la Ruta clínica */
export type EscalaRuta = { id?: string; Instrumento: string; Informante: string; Estado: string; Resultado: Record<string, unknown>; Paquete?: string; Tanda?: unknown };
export type Informante = 'Autoinforme' | 'Padres' | 'Maestro' | 'Aplicación directa';
export type Sugerencia = {
  instrumento: string;          // nombre como lo usa la Ruta
  catalogo?: Prueba;            // ficha de la Biblioteca
  informante: Informante;
  nivel: 1 | 2 | 3;
  porque: string;
  sustituyeA?: string;          // si se propone porque no se tiene la original
  enRuta?: EscalaRuta;          // ya está agregada en el caso
  soloSesion?: boolean;         // se aplica dentro de las sesiones de la Ruta (WISC, NEUROPSI…)
};

const num = (v: unknown) => { if (v === '' || v === null || v === undefined) return null; const n = Number(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
const si = (v: unknown) => v === 'si';
const umbralTDAH = (e: number | null) => (e !== null && e >= 17 ? 5 : 6);
export const devuelta = (x: EscalaRuta) => x.Estado === 'DEVUELTA' || x.Estado === 'CALIFICADA';

/** Mismo criterio que la Ruta (ruEscalaElevada) */
export function elevada(x: EscalaRuta, edad: number | null): boolean {
  const r = (x.Resultado || {}) as Record<string, unknown>;
  switch (x.Instrumento) {
    case 'SNAP-IV': return (num(r.inat) || 0) >= umbralTDAH(edad) || (num(r.hi) || 0) >= umbralTDAH(edad);
    case 'BRIEF-2': return (num(r.tmax) || 0) >= 65;
    case 'CBCL': return ['t_aten', 't_ansdep', 't_social', 't_ret', 't_pens', 't_agr'].some((k) => (num(r[k]) || 0) >= 67) || ['t_int', 't_ext'].some((k) => (num(r[k]) || 0) >= 60) || !!r.alertas;
    case 'SDQ': return ['hiper', 'emo', 'cond', 'pares', 'total'].some((k) => r[k] === 'anormal');
    case 'DSM-5 Nivel 1': return !!String(r.dominios || '').trim() || si(r.riesgo);
    case 'SRS-2': case 'ASRS': return (num(r.t) || 0) >= 60;
    case 'SCQ': return (num(r.total) || 0) >= 15;
    case 'Vineland-3': return (r.abc !== undefined && r.abc !== '' && (num(r.abc) ?? 999) <= 70) || !!String(r.dom70 || '').trim();
    case 'ABAS-3': return r.gac !== undefined && r.gac !== '' && (num(r.gac) ?? 999) <= 70;
    case 'CMAS-R': return si(r.clinico) || (num(r.t) || 0) >= 61;
    case 'AMAS-A': return si(r.clinico) || (num(r.t) || 0) >= 65;
    case 'CDI': return si(r.clinico) || si(r.riesgo) || (num(r.pc) || 0) >= 90 || (num(r.pd) || 0) >= 19 || /leve|severa/i.test(String(r.nivel || ''));
    case 'Conners': return si(r.sospecha) || (num(r.ina) || 0) >= 6 || (num(r.hi) || 0) >= 6 || (num(r.tnd) || 0) >= 4;
    case 'SCARED': return (num(r.total) || 0) >= 25 || (num(r.panico) || 0) >= 7 || (num(r.gad) || 0) >= 9 || (num(r.separacion) || 0) >= 5 || (num(r.social) || 0) >= 8 || (num(r.escolar) || 0) >= 3;
    case 'LSB-50': return si(r.clinico);
    case 'Perfil Sensorial 2': return /mucho m/i.test(String(r.mucho || ''));
    case 'BANFE-2': return ['om', 'pa', 'dl', 'tot'].some((k) => { const v = num(r[k]); return v !== null && v <= 84; });
  }
  return String((x as { Elevada?: string }).Elevada || '') === 'SI';
}

/** Alertas que no esperan: riesgo suicida en CDI o DSM-5 Nivel 1 */
export function alertasRiesgo(escalas: EscalaRuta[]): string[] {
  const A: string[] = [];
  escalas.filter(devuelta).forEach((x) => {
    const r = x.Resultado || {};
    if (x.Instrumento === 'CDI' && si(r.riesgo)) A.push('CDI: el ítem 9 indica ideas de muerte. Revisar riesgo hoy mismo.');
    if (x.Instrumento === 'DSM-5 Nivel 1' && si(r.riesgo)) A.push(`DSM-5 Nivel 1 (${x.Informante}): ideación o intento suicida marcado. Revisar riesgo hoy mismo.`);
  });
  return A;
}

// Nombre en la Ruta → ficha del catálogo (incluye los que la Ruta no maneja como escala)
const ID_EXTRA: Record<string, string> = { 'CATS': 'CATS', 'Hábitos de sueño': 'SUENO', 'AQ': 'AQ', 'CAT-Q': 'CATQ', 'M-CHAT-R/F': 'MCHAT', 'ASRS-V1.1': 'ASRS-TDAH', 'WISC': 'WISC-IV', 'WPPSI': 'WPPSI', 'WAIS-IV': 'WAIS-IV', 'NEUROPSI': 'NEUROPSI', 'ENI-2': 'ENI-2' };
const fichaDe = (inst: string) => pruebaDeRuta(inst) || PRUEBA_POR_ID[ID_EXTRA[inst] || ''];

export function planEscalonado(edad: number | null, afect: Set<Afectacion>, escalas: EscalaRuta[], disponibles: Set<string>): { sugeridas: Sugerencia[]; otras: EscalaRuta[] } {
  const S: Sugerencia[] = [];
  const e = edad;
  const entre = (a: number, b: number) => e === null || (e >= a && e <= b);
  const de = (inst: string, inf?: string) => escalas.filter((x) => x.Instrumento === inst && (!inf || x.Informante === inf));
  const alto = (inst: string, inf?: string) => de(inst, inf).some((x) => devuelta(x) && elevada(x, e));
  const r = (inst: string, k: string) => de(inst).filter(devuelta).map((x) => (x.Resultado || {})[k]);
  const algunoNum = (inst: string, k: string, corte: number) => r(inst, k).some((v) => (num(v) || 0) >= corte);

  function add(inst: string, inf: Informante, nivel: 1 | 2 | 3, porque: string, soloSesion = false) {
    if (S.some((s) => s.instrumento === inst && s.informante === inf)) return;
    let ficha = fichaDe(inst), nombre = inst, sustituyeA: string | undefined;
    // Si el consultorio no la tiene, se busca un sustituto que tenga y que aplique a la edad
    if (ficha && !disponibles.has(ficha.id)) {
      const sus = ficha.sustitutos.map((id) => PRUEBA_POR_ID[id]).find((p) => p && disponibles.has(p.id) && aplicaEdad(p, e) && (soloSesion || p.informantes.includes(inf as Prueba['informantes'][number])));
      if (sus) { sustituyeA = ficha.nombre; ficha = sus; nombre = sus.ruta || sus.nombre; }
    }
    const enRuta = escalas.find((x) => x.Instrumento === nombre && x.Informante === inf);
    S.push({ instrumento: nombre, catalogo: ficha, informante: inf, nivel, porque, sustituyeA, enRuta, soloSesion });
  }

  const A = (a: Afectacion) => afect.has(a);
  const adulto = e !== null && e >= 18;

  // ===================== Nivel 1 · tamizaje (máximo 2 por informante) =====================
  // Padres: un barrido amplio + la preocupación principal
  if (!adulto) {
    if (entre(6, 18)) add('CBCL', 'Padres', 1, 'Barrido amplio: no perder comorbilidades (ansiedad, ánimo, conducta, atención)');
    else if (entre(4, 17)) add('SDQ', 'Padres', 1, 'Barrido breve (en menores de 6 sustituye a la CBCL)');
    if ((A('ATENCION') || A('CONDUCTA')) && entre(5, 18)) add('SNAP-IV', 'Padres', 1, A('ATENCION') ? 'Síntomas de TDAH desde casa' : 'Síntomas oposicionistas y de TDAH desde casa');
    else if (A('SOCIAL') && entre(4, 99)) add('SCQ', 'Padres', 1, 'Tamizaje de autismo por historia del desarrollo (corte 15)');
    else if (A('SOCIAL') && e !== null && e >= 1.33 && e <= 2.5) add('M-CHAT-R/F', 'Padres', 1, 'Tamizaje de autismo en niños pequeños');
    else if (A('EMOCIONAL') && entre(8, 18)) add('SCARED', 'Padres', 1, 'Ansiedad por subtipos desde los padres');
    else if (A('SENSORIAL') && entre(0, 14.99)) add('Perfil Sensorial 2', 'Padres', 1, 'Reacciones sensoriales señaladas en el motivo');
    // Si hay atención Y autismo, el SCQ entra igual (corto y decisivo)
    if ((A('ATENCION') || A('CONDUCTA')) && A('SOCIAL') && entre(4, 99)) add('SCQ', 'Padres', 1, 'Tamizaje de autismo por historia del desarrollo (corte 15)');
    // Preescolar (3 a 4 años): el SNAP-IV empieza a los 5; el Conners abreviado de padres cubre desde los 3
    if ((A('ATENCION') || A('CONDUCTA')) && e !== null && e >= 3 && e < 5) add('Conners', 'Padres', 1, 'Atención o conducta en preescolar: Conners abreviado de padres (el SNAP-IV es desde los 5 años)');
  }
  // Trauma: puede imitar al TDAH y a la conducta (CATS, uso libre)
  if ((A('ATENCION') || A('CONDUCTA') || A('EMOCIONAL')) && e !== null && e >= 7 && e <= 17) {
    add('CATS', 'Padres', 1, 'Descartar trauma: puede verse como inatención, inquietud o explosiones (CATS 15 o más pide entrevista de trauma)');
    if (e >= 11) add('CATS', 'Autoinforme', 1, 'El adolescente reporta mejor lo que vivió y lo que siente');
  }
  // Sueño: dormir mal imita la inatención
  if (A('ATENCION') && e !== null && e >= 3 && e <= 17) add('Hábitos de sueño', 'Padres', 1, 'Descartar que el mal dormir, el ronquido o las pantallas expliquen la inatención');
  // Preescolar en la escuela: forma de maestros del Conners (4 a 12 años)
  if ((A('ATENCION') || A('CONDUCTA')) && e !== null && e >= 4 && e < 5) add('Conners', 'Maestro', 1, 'El TDAH tiene que verse en dos ambientes: Conners de maestros en preescolar');
  // Maestro: solo lo indispensable
  if (!adulto && entre(5, 18)) {
    if (A('ATENCION') || A('CONDUCTA')) add('SNAP-IV', 'Maestro', 1, 'El TDAH tiene que verse en dos ambientes: la escuela');
    if (entre(4, 17)) add('SDQ', 'Maestro', 1, 'Barrido breve desde la escuela (conducta, compañeros, emocional)');
  }
  // Paciente: solo desde los 7 años y lo que se puede contestar solo
  if (e !== null && e >= 11) add('DSM-5 Nivel 1', 'Autoinforme', 1, e >= 18 ? 'Barrido de síntomas del adulto y alerta de riesgo' : 'Barrido de síntomas contestado por el adolescente y alerta de riesgo');
  if (A('EMOCIONAL')) {
    if (entre(7, 17)) add('CDI', 'Autoinforme', 1, 'Síntomas depresivos desde el propio niño o adolescente');
    else if (entre(6, 6.99)) add('CMAS-R', 'Autoinforme', 1, 'Ansiedad desde el propio niño');
    else if (adulto) add('LSB-50', 'Autoinforme', 1, 'Malestar emocional en el adulto');
  }
  if (adulto && A('ATENCION')) add('ASRS-V1.1', 'Autoinforme', 1, 'Tamizaje de TDAH en adultos (parte A)');
  // Autismo desde los 16 años: cuestionario TEA adultos (AQ-10 primero; si sale 6 o más, AQ + EQ + CAT-Q)
  if (A('SOCIAL') && e !== null && e >= 16) add('AQ', 'Autoinforme', 1, 'Cuestionario de autismo (TEA adultos): AQ-10 primero; si sale 6 o más, el AQ completo con EQ y CAT-Q (mismo programa)');

  // ===================== Nivel 2 · solo si el tamizaje salió alto =====================
  const tdahAlto = alto('SNAP-IV') || algunoNum('CBCL', 't_aten', 67) || r('SDQ', 'hiper').includes('anormal');
  if (tdahAlto) {
    add('BRIEF-2', 'Padres', 2, 'El tamizaje de atención salió alto: ver cómo fallan las funciones ejecutivas en casa');
    add('BRIEF-2', 'Maestro', 2, 'Funciones ejecutivas en la escuela (segundo informante)');
    if (e !== null && e >= 11) add('BRIEF-2', 'Autoinforme', 2, 'La mirada del propio adolescente');
    const snapP = alto('SNAP-IV', 'Padres'), snapM = alto('SNAP-IV', 'Maestro');
    if (de('SNAP-IV').filter(devuelta).length >= 2 && snapP !== snapM) add('Conners', snapP ? 'Maestro' : 'Padres', 2, 'Casa y escuela no coinciden en SNAP-IV: segunda escala para desempatar');
  }
  if (alto('BRIEF-2') && entre(6, 80)) add('BANFE-2', 'Aplicación directa', 2, 'BRIEF-2 alto: medir las funciones ejecutivas de forma directa');
  if (alto('BRIEF-2') && entre(7, 80)) add('Stroop', 'Aplicación directa', 2, 'Control inhibitorio (complementa a la BANFE-2)');

  const socialAlto = alto('SCQ') || algunoNum('CBCL', 't_social', 67) || (A('SOCIAL') && r('SDQ', 'pares').includes('anormal'));
  if (socialAlto) {
    add('SRS-2', 'Padres', 2, 'El tamizaje social salió alto: medir gravedad (T ≥ 60)');
    add('SRS-2', 'Maestro', 2, 'Segundo informante: la rama TEA se abre con T ≥ 60 en dos informantes');
  }
  if (alto('SRS-2')) {
    add('Vineland-3', 'Padres', 2, 'SRS-2 alta: nivel de apoyo y conducta adaptativa');
    add('I.D.E.A.', 'Aplicación directa', 2, 'Describir el perfil autista en 12 dimensiones para orientar la intervención');
    if (entre(0, 14.99)) add('Perfil Sensorial 2', 'Padres', 2, 'Criterio B4 de TEA (reactividad sensorial)');
  }
  if (A('SENSORIAL') && entre(0, 14.99)) add('Perfil Sensorial 2', 'Padres', 2, 'Reacciones sensoriales que pueden imitar TDAH o ansiedad');

  const emoAlto = algunoNum('CBCL', 't_ansdep', 67) || algunoNum('CBCL', 't_int', 60) || r('SDQ', 'emo').includes('anormal') || alto('DSM-5 Nivel 1') || alto('SCARED');
  if (emoAlto) {
    if (entre(7, 17)) add('CDI', 'Autoinforme', 2, 'Barrido emocional alto: síntomas depresivos desde el niño');
    if (entre(8, 18)) add('SCARED', 'Padres', 2, 'Barrido emocional alto: ansiedad por subtipos');
    if (entre(6, 19)) add('CMAS-R', 'Autoinforme', 2, 'Ansiedad desde el propio niño o adolescente');
    else if (e !== null && e > 19) add('AMAS-A', 'Autoinforme', 2, 'Ansiedad en el adulto');
  }
  if (alto('CDI') && entre(8, 18)) add('SCARED', 'Padres', 2, 'CDI alto: revisar ansiedad asociada');

  const conductaAlta = algunoNum('CBCL', 't_ext', 60) || r('SDQ', 'cond').includes('anormal');
  if (conductaAlta && entre(3, 17)) add('Conners', 'Padres', 2, 'Conducta externalizante alta: escala de TDAH y oposicionismo');

  if (A('GLOBAL') || alto('Vineland-3')) {
    add('Vineland-3', 'Padres', 2, 'Rendimiento global bajo: la conducta adaptativa es indispensable si el CI sale 79 o menos');
    if (entre(5, 18)) add('ABAS-3', 'Maestro', 2, 'Conducta adaptativa en la escuela');
  }

  // ===================== Nivel 3 · las aplica usted en consulta =====================
  if (e !== null && e < 6 && e >= 3) add('BANPE', 'Aplicación directa', 3, 'Perfil neuropsicológico en preescolar (3 a 5 años 11 meses)');
  if (e !== null && e >= 6 && e < 17) add('WISC', 'Aplicación directa', 3, 'Capacidad intelectual: se captura en las sesiones de la Ruta', true);
  else if (e !== null && e >= 2.5 && e < 6) add('WPPSI', 'Aplicación directa', 3, 'Capacidad intelectual en preescolar', true);
  else if (e !== null && e >= 17) add('WAIS-IV', 'Aplicación directa', 3, 'Capacidad intelectual', true);
  if (e === null || e >= 6) add('NEUROPSI', 'Aplicación directa', 3, 'Atención y memoria: se captura en las sesiones de la Ruta', true);
  if ((A('APRENDIZAJE') || A('LENGUAJE')) && entre(5, 16)) add('ENI-2', 'Aplicación directa', 3, A('APRENDIZAJE') ? 'Lectura, escritura y cálculo: se captura en la Ruta' : 'Lenguaje y metalingüística: se captura en la Ruta', true);

  // Lo que ya está en la Ruta y no forma parte del plan (p. ej. del paquete base)
  const otras = escalas.filter((x) => !S.some((s) => s.instrumento === x.Instrumento && s.informante === x.Informante));
  return { sugeridas: S, otras };
}
