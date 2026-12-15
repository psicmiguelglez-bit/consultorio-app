import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio } from '@/lib/consultorio';

/** Pruebas que tiene el consultorio (ajuste «pruebas_disponibles»). Mientras no se guarde, se usa la lista inicial. */
export const DISPONIBLES_INICIALES = [
  'WISC-V', 'WISC-IV', 'WAIS-IV', 'K-BIT', 'RAVEN', 'TONI', 'BETA-III', 'NEUROPSI', 'ENI-2', 'BANFE-2', 'ENFEN', 'STROOP', 'CARAS', 'MOCA',
  'BANETA', 'PUEBLA-SEVILLA', 'BANPE', 'CUMANIN', 'BAYLEY', 'MACARTHUR', 'CELF-5', 'PLON-R', 'SNAP-IV', 'TDAH-5', 'CONNERS', 'ADHDT', 'ASRS-TDAH', 'DIVA',
  'BRIEF-2', 'ADOS-2', 'ADI-R', 'SRS-2', 'SCQ', 'IDEA', 'CARS', 'MCHAT', 'AQ', 'EQ', 'CATQ', 'VINELAND', 'ABAS-3', 'CBCL', 'SDQ', 'DSM5-N1', 'LSB-50',
  'CDI', 'SCARED', 'SPENCE', 'CMAS-R', 'AMAS-A', 'CAG', 'PS2', 'SPM-2', 'BENDER', 'FROSTIG', 'SUENO', 'EPI', 'SACKS', 'CREENCIAS', 'CHASIDE', 'CATS', 'AAQ-II', 'AFQ-Y8', 'CAMM', 'MAAS', 'SCS-SF',
];
const CLAVE = 'pruebas_disponibles';

export async function leerDisponibles(): Promise<Set<string>> {
  try {
    const m = await miConsultorio();
    const { data, error } = await crearClienteNavegador().from('ajustes').select('valor').eq('consultorio_id', m.consultorio_id).eq('clave', CLAVE).maybeSingle();
    if (!error && data && Array.isArray((data.valor as { ids?: string[] })?.ids)) return new Set((data.valor as { ids: string[] }).ids);
  } catch { /* tabla aún no creada */ }
  return new Set(DISPONIBLES_INICIALES);
}

export async function guardarDisponibles(ids: Set<string>) {
  const m = await miConsultorio();
  const { error } = await crearClienteNavegador().from('ajustes').upsert({ consultorio_id: m.consultorio_id, clave: CLAVE, valor: { ids: [...ids] }, actualizado: new Date().toISOString() });
  if (error) throw new Error(/does not exist|schema cache/i.test(error.message) ? 'Falta correr «10 biblioteca.sql» en Supabase.' : error.message);
}
