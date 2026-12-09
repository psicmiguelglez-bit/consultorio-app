// Reglas de dinero compartidas por «Finanzas» y «Pagos y adeudos» (una sola regla para todo).
import type { SupabaseClient } from '@supabase/supabase-js';

/** Costo de una cita realizada (decisión de Miguel, 8 dic): el costo de consulta del alta del paciente;
 *  si el paciente no lo tiene, el que se guardó en la cita; si no, $0. */
export function costoCita(c: { costo?: number | null; pacientes?: { costo_consulta?: number | null } | null }) {
  return Number(c.pacientes?.costo_consulta) || Number(c.costo) || 0;
}

/** Trae todas las filas (Supabase entrega máximo 1000 por consulta). */
export async function todas<T>(q: () => { range: (a: number, b: number) => PromiseLike<{ data: unknown; error: { message: string } | null }> }): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await q().range(i, i + 999);
    if (error) throw new Error(error.message);
    const xs = (data as T[]) || [];
    out.push(...xs);
    if (xs.length < 1000) return out;
  }
}

export type Adeudo = { id: string; nombre: string; codigo: string; saldo: number; sesiones: number; devengado: number; pagado: number };

/** Saldo de cada paciente dentro de un periodo (del mes): sus sesiones realizadas del periodo (× costo)
 *  menos sus pagos del periodo. No se usa «todo el tiempo» porque las citas importadas del sistema anterior
 *  no traen sus pagos y saldrían como deuda. */
export async function adeudosAl(sb: SupabaseClient, desde: string, hasta: string): Promise<Adeudo[]> {
  type C = { paciente_id: string; costo: number | null; pacientes: { nombre_completo: string; codigo: string; costo_consulta: number | null } | null };
  type P = { paciente_id: string; monto: number };
  const [C, P] = await Promise.all([
    todas<C>(() => sb.from('citas').select('paciente_id, costo, pacientes(nombre_completo, codigo, costo_consulta)').eq('estatus', 'REALIZADA').gte('fecha', desde).lte('fecha', hasta).order('id')),
    todas<P>(() => sb.from('pagos').select('paciente_id, monto').eq('anulado', false).gte('fecha', desde).lte('fecha', hasta).order('id')),
  ]);
  const s: Record<string, Adeudo> = {};
  C.forEach((x) => {
    const r = (s[x.paciente_id] ||= { id: x.paciente_id, nombre: x.pacientes?.nombre_completo || '', codigo: x.pacientes?.codigo || '', saldo: 0, sesiones: 0, devengado: 0, pagado: 0 });
    r.devengado += costoCita(x); r.sesiones++;
  });
  P.forEach((x) => { if (s[x.paciente_id]) s[x.paciente_id].pagado += Number(x.monto); });
  return Object.values(s).map((r) => ({ ...r, saldo: r.devengado - r.pagado })).filter((r) => r.saldo > 0.5).sort((a, b) => b.saldo - a.saldo);
}
