'use client';
import { crearClienteNavegador } from '@/lib/supabase/client';

export type Miembro = { user_id: string; consultorio_id: string; rol: string; nombre: string; cedula?: string | null };

let cache: Miembro | null = null;
export async function miConsultorio(): Promise<Miembro> {
  if (cache) return cache;
  // Solo para pruebas locales (nunca en producción)
  if (process.env.NODE_ENV !== 'production') { const w = window as unknown as { __miembroPrueba?: Miembro }; if (w.__miembroPrueba) return w.__miembroPrueba; }
  const sb = crearClienteNavegador();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) throw new Error('Sesión terminada; vuelva a entrar.');
  const { data, error } = await sb.from('miembros').select('*').eq('user_id', user.id).eq('activo', true).limit(1).maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('Su usuario no está ligado a un consultorio.');
  cache = data as Miembro;
  return cache;
}

export async function anotarBitacora(accion: string, tabla: string, registro_id: string, detalle: string) {
  try {
    const m = await miConsultorio();
    await crearClienteNavegador().from('bitacora').insert({ consultorio_id: m.consultorio_id, user_id: m.user_id, accion, tabla, registro_id, detalle });
  } catch { /* la bitácora nunca detiene el trabajo */ }
}

/** Bitácora de consultas: anota que el usuario abrió un expediente (una vez cada 30 minutos por paciente) */
export function verExpediente(pacienteId: string, codigo: string) {
  try {
    const k = 'ver:' + pacienteId, ahora = Date.now();
    if (Number(sessionStorage.getItem(k) || 0) > ahora - 30 * 60 * 1000) return;
    sessionStorage.setItem(k, String(ahora));
  } catch { /* sin sessionStorage: se anota igual */ }
  anotarBitacora('VER', 'pacientes', codigo, 'Abrió el expediente');
}
