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
const ID_EXTRA: Record<string, string> = { 'CATS': 'CATS', 'Hábitos de sueño': 'SUENO', 'AQ': 'AQ', 'CAT-Q': 'CATQ', 'M-CHAT-R/F': 'MCHAT', 'ASRS-V1.1': 'ASRS-TDAH', 'Raven': 'RAVEN', 'WISC': 'WISC-IV', 'WPPSI': 'WPPSI', 'WAIS-IV': 'WAIS-IV', 'NEUROPSI': 'NEUROPSI', 'ENI-2': 'ENI-2' };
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

  // dic 2026 · BATERÍA MÍNIMA (igual que el «Paquete sugerido» de la Ruta): cada escala entra solo si responde una pregunta
  // que cambia la decisión. Las demás se agregan a mano en la Ruta con «＋ Otra escala» diciendo para qué.
  // ===================== Nivel 1 · núcleo: casa + escuela =====================
  if (!adulto) {
    if (entre(4, 18)) add('CBCL', 'Padres', 1, 'Núcleo: panorama amplio de casa (comorbilidad y diagnóstico diferencial)');
    if (entre(4, 17)) add('SDQ', 'Maestro', 1, 'Núcleo: la mirada de la escuela (segundo contexto)');
    if ((A('ATENCION') || A('CONDUCTA')) && entre(6, 18)) {
      add('SNAP-IV', 'Padres', 1, A('ATENCION') ? 'TDAH: síntomas del criterio A en casa' : 'Oposición y TDAH desde casa');
      add('SNAP-IV', 'Maestro', 1, 'TDAH: el criterio C pide dos contextos (la escuela)');
    }
    if ((A('ATENCION') || A('CONDUCTA')) && e !== null && e >= 3 && e < 6) add('Conners', 'Padres', 1, 'Atención o conducta en preescolar (el SNAP-IV es desde los 6 en la Ruta)');
  }
  if (adulto && A('ATENCION')) add('ASRS-V1.1', 'Autoinforme', 1, 'Tamizaje de TDAH en adultos (parte A)');
  if (A('SOCIAL') && e !== null && e >= 16) add('AQ', 'Autoinforme', 1, 'Cuestionario de autismo (TEA adultos): AQ-10 primero; si sale 6 o más, el AQ completo con EQ y CAT-Q (mismo programa)');

  // ===================== Nivel 2 · una prueba por hipótesis, solo si hace falta =====================
  const socialAlto = A('SOCIAL') || algunoNum('CBCL', 't_social', 67) || r('SDQ', 'pares').includes('anormal');
  if (socialAlto && !adulto && entre(2.5, 18)) {
    add('SRS-2', 'Padres', 2, 'TEA: dificultad social, intereses o rigidez');
    add('SRS-2', 'Maestro', 2, 'TEA: segundo informante');
  }
  if (A('GLOBAL')) add('Vineland-3', 'Padres', 2, 'Discapacidad intelectual: la conducta adaptativa es indispensable si el CI sale 79 o menos');
  const emoAlto = A('EMOCIONAL') || algunoNum('CBCL', 't_ansdep', 67) || algunoNum('CBCL', 't_int', 64) || r('SDQ', 'emo').includes('anormal');
  if (emoAlto) {
    const animo = algunoNum('CBCL', 't_ansdep', 65) || algunoNum('CBCL', 't_ret', 65);
    if (adulto) add('AMAS-A', 'Autoinforme', 2, 'Emocional: ansiedad en el adulto');
    else if (animo && entre(7, 17)) add('CDI', 'Autoinforme', 2, 'Emocional: el CBCL marca ánimo bajo o retraimiento');
    else if (entre(6, 19)) add('CMAS-R', 'Autoinforme', 2, 'Emocional: ansiedad contada por el propio niño o adolescente');
  }

  // ===================== Nivel 3 · las aplica usted en consulta =====================
  if (e !== null && e < 6 && e >= 3) add('BANPE', 'Aplicación directa', 3, 'Perfil neuropsicológico en preescolar (3 a 5 años 11 meses)');
  if (e !== null && e < 2.5 && (A('SOCIAL') || A('LENGUAJE') || A('GLOBAL'))) add('M-CHAT-R/F', 'Padres', 1, 'Menor de 30 meses: tamizaje de autismo (la SRS-2 empieza a los 2½ años)');
  // Consenso del Colegio Mexicano de Neuropsicología: el CI es complementario. Raven primero; WISC solo si hace falta.
  if (e !== null && e >= 5 && e < 17) add('Raven', 'Aplicación directa', 3, e >= 12 ? 'Raven Estándar: estimación de la capacidad general (se captura en la Ruta, Sesión 2)' : 'Raven Coloreado: estimación de la capacidad general (se captura en la Ruta, Sesión 2)', true);
  if (e !== null && e >= 6 && e < 17 && (A('GLOBAL') || r('Vineland-3', 'abc').some((v) => { const n = num(v); return n !== null && n <= 79; }))) add('WISC', 'Aplicación directa', 3, 'Sospecha de discapacidad intelectual: el WISC sí hace falta (también si el Raven sale en percentil 25 o menos o la escuela pide el CI)', true);
  else if (e !== null && e >= 2.5 && e < 6) add('WPPSI', 'Aplicación directa', 3, 'Capacidad intelectual en preescolar', true);
  else if (e !== null && e >= 17) add('WAIS-IV', 'Aplicación directa', 3, 'Capacidad intelectual', true);
  if (e === null || e >= 6) add('NEUROPSI', 'Aplicación directa', 3, 'Atención y memoria: se captura en las sesiones de la Ruta', true);
  if ((A('APRENDIZAJE') || A('LENGUAJE')) && entre(5, 16)) add('ENI-2', 'Aplicación directa', 3, A('APRENDIZAJE') ? 'Subpruebas académicas (lectura, escritura y cálculo) porque hay queja de aprendizaje: se captura en la Ruta' : 'Lenguaje y metalingüística: se captura en la Ruta', true);

  // Lo que ya está en la Ruta y no forma parte del plan (p. ej. del paquete base)
  const otras = escalas.filter((x) => !S.some((s) => s.instrumento === x.Instrumento && s.informante === x.Informante));
  return { sugeridas: S, otras };
}
