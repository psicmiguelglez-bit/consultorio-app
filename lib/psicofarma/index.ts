// PsicoFarma integrado: catálogo de 42 psicofármacos (contenido del Mtro. Miguel Á. González Ruiz),
// escala de carga anticolinérgica (ACB), reglas de interacción y frases de psicoeducación.
// Actualización 10 dic 2026: avisos y guías 2024-2026 con fuente (campo act), 5 fármacos nuevos (nuevo: true)
// y presentaciones reescritas del 23 al 42 (vaRev: true), que en el programa original estaban desfasadas.
// Todo lo marcado queda pendiente de revisión por el Mtro. González.
import datos from './datos.json';
import { sinAcentos } from '@/lib/opciones';

export type Med = {
  id: number; nm: string; cm: string; cl: string; nt: string; tr: string[]; mc: string; ds: string; ef: string;
  ob: string[]; fp: [string, string][]; cg: string; ix: string[]; at: string[]; cp: string[]; ss: string[];
  pk: [string, string][]; acb?: number; va?: { vias: string[]; inicio: string; nota: string };
  act?: { f: string; t: string; url: string }[]; nuevo?: boolean; vaRev?: boolean;
};
export const REVISION = '10 de diciembre de 2026';
export type Acb = { nm: string; score: number; cat: string; ef: string };
export type Psicoedu = { nuevo?: boolean; sit: string; icon: string; sub: string; frases: { ctx: string; txt: string; why: string }[]; alertas: string[] };
export type MedPaciente = {
  id: string; paciente_id: string; med_id: number | null; nombre: string; dosis: string | null; inicio: string | null;
  fin: string | null; motivo_fin: string | null; prescriptor: string | null; notas: string | null; autor: string | null; creado_en: string;
};

export const MEDS = datos.meds as unknown as Med[];
export const ACB = datos.acb as Acb[];
export const PSICOEDU = datos.psicoedu as Psicoedu[];
const SIX = datos.six as { p: [string, string]; s: string; m: string }[];
const PIX = datos.pix as { a: number; b: number; s: string; m: string }[];

export const LEYENDA = 'Información de referencia para psicoeducación y para comunicarse con el médico tratante. '
  + 'El psicólogo no indica, ajusta ni suspende medicamentos: cualquier cambio lo decide el médico.';

export function medPorId(id: number | null | undefined) { return id == null ? undefined : MEDS.find((m) => m.id === id); }

const base = (s: string) => sinAcentos(s.split('(')[0].trim());
/** Puntuación ACB de un medicamento del paciente (catálogo o lista de otros medicamentos) */
export function acbDe(mp: { med_id: number | null; nombre: string }): number {
  const m = medPorId(mp.med_id);
  if (m?.acb != null) return m.acb;
  if (m) return 0;
  const n = base(mp.nombre);
  const a = ACB.find((x) => n && (base(x.nm).startsWith(n) || n.startsWith(base(x.nm))));
  return a ? a.score : 0;
}

export type Opcion = { med_id: number | null; nombre: string; sub: string };
/** Opciones para el buscador: catálogo PsicoFarma primero y luego otros medicamentos con carga anticolinérgica */
export function buscar(q: string): Opcion[] {
  const pal = sinAcentos(q).split(/\s+/).filter(Boolean);
  if (!pal.length) return [];
  const ok = (t: string) => pal.every((w) => sinAcentos(t).includes(w));
  const a: Opcion[] = MEDS.filter((m) => ok(m.nm + ' ' + m.cm + ' ' + m.cl)).map((m) => ({ med_id: m.id, nombre: m.nm, sub: m.cl + ' · ' + m.cm }));
  const b: Opcion[] = ACB.filter((x) => ok(x.nm + ' ' + x.cat) && !MEDS.some((m) => base(x.nm).startsWith(sinAcentos(m.nm))))
    .map((x) => ({ med_id: null, nombre: x.nm.split('(')[0].trim(), sub: x.cat + ' · carga anticolinérgica ' + x.score }));
  return [...a, ...b].slice(0, 10);
}

export function nivelAcb(total: number) {
  if (total <= 0) return { t: 'Sin carga anticolinérgica', c: 'ok', m: 'Sin riesgo anticolinérgico detectable.' };
  if (total === 1) return { t: 'Carga leve', c: 'ok', m: 'Riesgo bajo. Vigilar si se agregan más medicamentos.' };
  if (total === 2) return { t: 'Carga moderada', c: 'medio', m: 'Riesgo moderado; vigilar sobre todo en mayores de 65 años.' };
  if (total <= 5) return { t: 'Carga alta', c: 'alto', m: 'Riesgo cognitivo clínicamente significativo (ACB ≥ 3). Comentarlo con el médico tratante.' };
  return { t: 'Carga muy alta', c: 'alto', m: 'Riesgo muy alto de deterioro cognitivo, delirium y caídas. Comunicarlo al médico tratante.' };
}

/** Interacciones entre los medicamentos activos del catálogo (reglas del programa original) */
export function interacciones(ids: number[]) {
  const ms = [...new Set(ids)].map(medPorId).filter(Boolean) as Med[];
  const out: { s: string; m: string }[] = [];
  // «5ht» en el catálogo marca cualquier acción serotoninérgica (también el bloqueo 5-HT2A de los antipsicóticos).
  // Para el riesgo de síndrome serotoninérgico solo cuentan los que AUMENTAN la serotonina.
  const SUBE_5HT = ['ISRS', 'IRSN', 'Tricíclico', 'SARI', 'Multimodal'];
  const tiene = (m: Med, c: string) => (c === '5ht' ? m.ss.includes(c) && SUBE_5HT.includes(m.cl) : m.ss.includes(c) || m.cp.includes(c));
  for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
    const a = ms[i], b = ms[j];
    PIX.filter((r) => (r.a === a.id && r.b === b.id) || (r.a === b.id && r.b === a.id)).forEach((r) => out.push({ s: r.s, m: r.m }));
    SIX.forEach((r) => {
      const [x, y] = r.p;
      if ((tiene(a, x) && tiene(b, y)) || (tiene(a, y) && tiene(b, x))) out.push({ s: r.s, m: a.nm + ' + ' + b.nm + ': ' + r.m.replace(/^⚠\s*/, '') });
    });
  }
  const vistos = new Set<string>();
  return out.filter((x) => (vistos.has(x.m) ? false : (vistos.add(x.m), true))).sort((a, b) => (a.s === 'alta' ? -1 : 0) - (b.s === 'alta' ? -1 : 0));
}

/** Semanas cumplidas desde el inicio */
export function semanas(inicio: string | null, hasta?: string | null) {
  if (!inicio) return null;
  const a = new Date(inicio + 'T12:00:00').getTime(), b = hasta ? new Date(hasta + 'T12:00:00').getTime() : Date.now();
  const d = Math.floor((b - a) / 86400000);
  return d < 0 ? null : { dias: d, semanas: Math.floor(d / 7) };
}

/** Clases con efecto probable sobre el rendimiento en pruebas (para la evaluación neuropsicológica) */
const CLASES_COG: Record<string, string> = {
  BZD: 'Benzodiacepina: puede bajar memoria, atención y velocidad de procesamiento.',
  Hipnótico: 'Hipnótico: puede afectar memoria (amnesia anterógrada) si se tomó cerca de la sesión.',
  Tricíclico: 'Tricíclico: efecto anticolinérgico y sedante sobre memoria y atención.',
  'AP atípico': 'Antipsicótico: posible enlentecimiento y sedación.',
  'AP típico': 'Antipsicótico: posible enlentecimiento y efectos motores.',
  Estimulante: 'Estimulante: mejora atención mientras hace efecto; anotar si lo tomó el día de la prueba.',
  'No estimulante': 'Medicamento para TDAH: anotar si lo toma de forma regular durante la evaluación.',
  Estabilizador: 'Estabilizador: posible enlentecimiento cognitivo (sobre todo litio y valproato).',
  Anticonvulsivante: 'Anticonvulsivante: posible sedación y enlentecimiento.',
  Antihist: 'Antihistamínico: sedación y efecto anticolinérgico.',
  Glutamatérgico: 'Esketamina: disociación y sedación las 2 h siguientes; no evaluar el día de la aplicación.',
  Neuroesteroide: 'Zuranolona: sedación marcada durante los 14 días de tratamiento.',
};
export function avisoEvaluacion(m: Med | undefined, acb: number) {
  const r: string[] = [];
  if (m && CLASES_COG[m.cl]) r.push(CLASES_COG[m.cl]);
  if (acb >= 2) r.push('Carga anticolinérgica ' + acb + ': puede bajar memoria y atención.');
  return r;
}
