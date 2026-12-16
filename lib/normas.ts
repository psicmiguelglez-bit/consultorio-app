'use client';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio } from '@/lib/consultorio';
import { PRUEBAS } from '@/lib/catalogoPruebas';

/**
 * De dónde son los baremos de cada prueba (APA, 2020, lineamientos 6, 10 y 12: normas apropiadas para la población).
 * Lo sugerido aquí es orientativo; cada consultorio lo confirma con la edición de su manual (ajuste «normas_pruebas»).
 */
export const ORIGENES = ['México', 'México y otros países', 'España', 'EE. UU.', 'Latinoamérica (otro país)', 'Internacional', 'Sin baremo (puntos de corte)', 'Por confirmar'] as const;
export type Origen = typeof ORIGENES[number];
export type Norma = { origen: Origen; anio?: string; edicion?: string; confirmado?: boolean };

const SUGERIDAS: Record<string, Origen> = {
  // Con normas mexicanas (confirmado: catálogo Pearson, Manual Moderno, estudios publicados)
  'WISC-IV': 'México', 'WAIS-IV': 'México', 'NEUROPSI': 'México', 'BANFE-2': 'México', 'BANPE': 'México', 'BANETA': 'México',
  'CMAS-R': 'México', 'AMAS-A': 'México', 'ENI-2': 'México y otros países', 'PUEBLA-SEVILLA': 'México y otros países', 'SPENCE': 'México y otros países',
  // Normas de España (ediciones TEA / Pearson España)
  'WISC-V': 'España', 'WPPSI': 'España', 'BRIEF-2': 'España', 'CELF-5': 'España', 'ENFEN': 'España', 'CARAS': 'España', 'CUMANIN': 'España', 'PLON-R': 'España',
  'STROOP': 'España', 'TONI': 'España', 'LSB-50': 'España', 'SCQ': 'España', 'AAQ-II': 'España', 'MAAS': 'España', 'SCS-SF': 'España', 'CAMM': 'España',
  // Normas de EE. UU.
  'K-BIT': 'EE. UU.', 'BAYLEY': 'EE. UU.', 'CONNERS': 'EE. UU.', 'ADHDT': 'EE. UU.', 'ADOS-2': 'EE. UU.', 'ADI-R': 'EE. UU.', 'SRS-2': 'EE. UU.', 'ASRS-TEA': 'EE. UU.',
  'CARS': 'EE. UU.', 'VINELAND': 'EE. UU.', 'ABAS-3': 'EE. UU.', 'CBCL': 'EE. UU.', 'PS2': 'EE. UU.', 'SPM-2': 'EE. UU.', 'BENDER': 'EE. UU.', 'FROSTIG': 'EE. UU.',
  // Raven: en México se usan baremos de Argentina/Uruguay (hay estudios regionales mexicanos)
  'RAVEN': 'Latinoamérica (otro país)', 'MACARTHUR': 'México y otros países', 'AFQ-Y8': 'Latinoamérica (otro país)',
  // Cuestionarios de tamizaje: puntos de corte, sin baremo poblacional
  'SNAP-IV': 'Sin baremo (puntos de corte)', 'SDQ': 'Sin baremo (puntos de corte)', 'DSM5-N1': 'Sin baremo (puntos de corte)', 'CATS': 'Sin baremo (puntos de corte)',
  'AQ': 'Sin baremo (puntos de corte)', 'EQ': 'Sin baremo (puntos de corte)', 'CATQ': 'Sin baremo (puntos de corte)', 'ASRS-TDAH': 'Sin baremo (puntos de corte)',
  'MCHAT': 'Sin baremo (puntos de corte)', 'SUENO': 'Sin baremo (puntos de corte)', 'MOCA': 'Sin baremo (puntos de corte)', 'SCARED': 'Sin baremo (puntos de corte)',
  'CDI': 'Sin baremo (puntos de corte)', 'DIVA': 'Sin baremo (puntos de corte)', 'IDEA': 'Sin baremo (puntos de corte)',
};
const CLAVE = 'normas_pruebas';

export function normaSugerida(id: string): Norma { return { origen: SUGERIDAS[id] || 'Por confirmar', confirmado: false }; }

export async function leerNormas(): Promise<Record<string, Norma>> {
  try {
    const m = await miConsultorio();
    const { data } = await crearClienteNavegador().from('ajustes').select('valor').eq('consultorio_id', m.consultorio_id).eq('clave', CLAVE).maybeSingle();
    return ((data?.valor as { mapa?: Record<string, Norma> })?.mapa) || {};
  } catch { return {}; }
}
export async function guardarNorma(id: string, n: Norma) {
  const m = await miConsultorio();
  const actual = await leerNormas();
  actual[id] = n;
  const { error } = await crearClienteNavegador().from('ajustes').upsert({ consultorio_id: m.consultorio_id, clave: CLAVE, valor: { mapa: actual }, actualizado: new Date().toISOString() });
  if (error) throw new Error(error.message);
}
export function normaDe(id: string, mapa: Record<string, Norma>): Norma & { sugerida: boolean } {
  const n = mapa[id];
  return n ? { ...n, sugerida: false } : { ...normaSugerida(id), sugerida: true };
}
/** Lista para la Ruta clínica (informe): claves con que se reconoce cada prueba + su origen de normas. */
export async function normasParaRuta() {
  const mapa = await leerNormas();
  return PRUEBAS.map((p) => ({ claves: [p.id, p.nombre, p.ruta || ''].filter(Boolean), ...normaDe(p.id, mapa) }));
}
