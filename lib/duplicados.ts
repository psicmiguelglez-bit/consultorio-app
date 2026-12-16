// Antes de registrar a un paciente nuevo: ¿ya existe en el consultorio, aunque esté dado de alta?
import { crearClienteNavegador } from '@/lib/supabase/client';
import { sinAcentos } from '@/lib/opciones';

export type PacExistente = { id: string; codigo: string; nombre_completo: string; estatus: string | null; telefono?: string | null; costo_consulta?: number | null };

const palabras = (s: string) => sinAcentos(s).replace(/[^a-zñ ]/g, ' ').split(/\s+/).filter((w) => w.length > 1);

// Mismo nombre aunque cambien acentos, mayúsculas, orden o falte un apellido (mínimo 2 palabras en común)
export function mismoNombre(a: string, b: string) {
  const A = palabras(a), B = palabras(b);
  if (!A.length || !B.length) return false;
  if (A.join(' ') === B.join(' ')) return true;
  const [corto, largo] = A.length <= B.length ? [A, B] : [B, A];
  return corto.length >= 2 && corto.every((w) => largo.includes(w));
}

export async function buscarDuplicados(nombre: string): Promise<PacExistente[]> {
  const P = palabras(nombre);
  if (P.length < 2) return [];
  // Se busca por la palabra más larga (casi siempre un apellido) y se compara completo aquí
  const clave = [...P].sort((x, y) => y.length - x.length)[0].slice(0, 5);
  const { data } = await crearClienteNavegador().from('pacientes')
    .select('id, codigo, nombre_completo, estatus, telefono, costo_consulta')
    .ilike('nombre_completo', '%' + clave + '%').limit(200);
  let L = ((data as PacExistente[]) || []).filter((p) => mismoNombre(p.nombre_completo, nombre));
  if (!L.length) {
    // acentos: «Ordono» no encuentra «Ordoño» con ilike; se prueba con el inicio de las dos palabras más largas
    const orden = [...P].sort((x, y) => y.length - x.length).slice(0, 2);
    for (const w of orden) {
      const { data: d2 } = await crearClienteNavegador().from('pacientes')
        .select('id, codigo, nombre_completo, estatus, telefono, costo_consulta').ilike('nombre_completo', '%' + w.slice(0, 3) + '%').limit(500);
      L = ((d2 as PacExistente[]) || []).filter((p) => mismoNombre(p.nombre_completo, nombre));
      if (L.length) break;
    }
  }
  return L.sort((a, b) => (a.estatus === 'ACTIVO' ? -1 : 0) - (b.estatus === 'ACTIVO' ? -1 : 0));
}

/**
 * Pregunta qué hacer si el paciente ya existe.
 * - devuelve { usar: paciente } → usar su mismo expediente (si estaba de alta, ya quedó como reingreso y ACTIVO)
 * - devuelve { usar: null }     → no existe, o el usuario decidió registrar uno nuevo de todos modos
 * - devuelve { cancelar: true } → no hacer nada
 */
export async function resolverDuplicado(nombre: string): Promise<{ usar: PacExistente | null; cancelar?: boolean }> {
  const L = await buscarDuplicados(nombre);
  if (!L.length) return { usar: null };
  const p = L[0];
  const activo = (p.estatus || 'ACTIVO') === 'ACTIVO';
  const est = activo ? 'activo' : p.estatus === 'ALTA' ? 'dado de alta' : (p.estatus || '').toLowerCase();
  const msg = `Ya existe «${p.nombre_completo}» (${p.codigo}, ${est}).\n\n` +
    (activo ? 'Aceptar = usar su mismo expediente.' : 'Aceptar = hacer su REINGRESO en el mismo expediente (vuelve a ACTIVO y conserva su historia).') +
    '\nCancelar = ver otras opciones.';
  if (confirm(msg)) {
    if (!activo) {
      const sb = crearClienteNavegador();
      const { error } = await sb.rpc('reingresar_paciente', { p_paciente: p.id });
      if (error) {
        const r = await sb.from('pacientes').update({ estatus: 'ACTIVO' }).eq('id', p.id);
        if (r.error) throw new Error('No se pudo hacer el reingreso: ' + error.message);
      }
      p.estatus = 'ACTIVO';
    }
    return { usar: p };
  }
  if (confirm('¿Registrar de todos modos como paciente NUEVO?\n\nQuedaría duplicado: dos expedientes de la misma persona. Úselo solo si es otra persona con el mismo nombre.')) return { usar: null };
  return { usar: null, cancelar: true };
}
