'use client';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { cons } from '@/lib/marca';
import { hora12 } from '@/lib/fechas';

/* Recordatorios de cita por WhatsApp con enlace para confirmar (dic 2026).
   Si todavía no se corre el SQL 29, manda el recordatorio de antes (sin enlace) y avisa. */
export type CitaRec = { id: string; fecha: string; hora_inicio: string; modalidad?: string | null; confirm_token?: string | null;
  pacientes?: { nombre_completo?: string; telefono?: string | null } | null };

export function telWA(t?: string | null) { let d = String(t || '').replace(/\D/g, ''); if (d.length === 10) d = '52' + d; return d; }
const local = (x: Date) => new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const hoyLocal = () => local(new Date());
export const mananaLocal = () => local(new Date(Date.now() + 86400000));
function cuando(f: string) {
  const larga = new Date(f + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  return (f === hoyLocal() ? 'hoy, ' : f === mananaLocal() ? 'mañana, ' : 'el ') + larga;
}
function nuevoToken() { const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join(''); }

export function mensajeRecordatorio(c: CitaRec, enlace: string) {
  const n = (c.pacientes?.nombre_completo || '').trim().split(/\s+/)[0] || '';
  const primer = n ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : '';
  const h = hora12(c.hora_inicio);
  const linea = (/virtual|l[ií]nea/i.test(c.modalidad || '') ? 'su sesión en línea' : 'su cita') + ' en ' + (cons().nombre || 'el consultorio');
  return `Hola${primer ? ' ' + primer : ''}, le recordamos ${linea} ${cuando(c.fecha)}, ${/^1:/.test(h) ? 'a la' : 'a las'} ${h}.` +
    (enlace ? `\n\nPor favor confírmenos aquí: ${enlace}` : '\n\nPor favor confirme su asistencia.') + '\n\nGracias.';
}

/** Abre WhatsApp con el recordatorio. Devuelve true si el mensaje lleva el enlace de confirmación. */
export async function enviarRecordatorio(c: CitaRec): Promise<boolean> {
  const tel = telWA(c.pacientes?.telefono);
  // La ventana se abre en el clic (si no, el navegador la bloquea) y luego se le pone la dirección
  const v = window.open('about:blank', '_blank');
  let token = c.confirm_token || '', conEnlace = false;
  try {
    const sb = crearClienteNavegador();
    if (!token) {
      token = nuevoToken();
      const { error } = await sb.from('citas').update({ confirm_token: token }).eq('id', c.id).is('confirm_token', null);
      if (error) throw error;
      const { data } = await sb.from('citas').select('confirm_token').eq('id', c.id).maybeSingle();
      token = (data?.confirm_token as string) || token;
    }
    await sb.from('citas').update({ recordatorio_en: new Date().toISOString() }).eq('id', c.id);
    conEnlace = true;
  } catch { token = ''; }
  const msj = mensajeRecordatorio(c, conEnlace ? location.origin + '/cita/' + token : '');
  const url = 'https://wa.me/' + tel + '?text=' + encodeURIComponent(msj);
  if (v) v.location.href = url; else window.open(url, '_blank');
  return conEnlace;
}
