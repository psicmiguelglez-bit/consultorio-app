import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';
/* Enlace del recordatorio de cita (sin sesión): el paciente confirma o pide cambio. Solo toca ESA cita (RPC del SQL 29). */
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const html = (cuerpo: string) => new NextResponse(
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Su cita</title>
<style>body{font-family:system-ui,Arial,sans-serif;background:#f6f7f9;color:#1f2937;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:18px}
.c{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:26px 22px;max-width:420px;width:100%}h1{font-size:19px;margin:0 0 6px}p{margin:6px 0;line-height:1.5}
.d{background:#f3f4f6;border-radius:8px;padding:12px 14px;margin:14px 0;font-size:15px}button{width:100%;padding:13px;border-radius:9px;font-size:16px;font-weight:600;cursor:pointer;margin-top:10px}
.si{background:#1f6f43;color:#fff;border:0}.no{background:#fff;color:#9a3412;border:1px solid #fdba74}textarea{width:100%;box-sizing:border-box;border:1px solid #d1d5db;border-radius:8px;padding:10px;font:inherit;min-height:70px;margin-top:8px}
small{color:#6b7280}details{margin-top:6px}summary{list-style:none}summary::-webkit-details-marker{display:none}</style></head><body><div class="c">${cuerpo}</div></body></html>`,
  { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
const sb = () => createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
type Cita = { ok: boolean; msg?: string; fecha?: string; hora?: string; nombre?: string; consultorio?: string; modalidad?: string; estatus?: string; confirmacion?: string | null; pasada?: boolean };
function datos(c: Cita) {
  const f = new Date(c.fecha + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  const [H, M] = String(c.hora || '00:00').split(':').map(Number);
  const h = `${((H + 11) % 12) + 1}:${String(M).padStart(2, '0')} ${H < 12 ? 'a. m.' : 'p. m.'}`;
  return `<div class="d"><b>${esc(f.charAt(0).toUpperCase() + f.slice(1))}</b><br>${esc(h)}${/virtual|l[ií]nea/i.test(c.modalidad || '') ? ' · sesión en línea' : ''}<br><small>${esc(c.consultorio || '')}</small></div>`;
}

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{32}$/.test(token)) return html('<h1>Enlace no válido</h1><p>Revise que haya copiado el enlace completo.</p>');
  const { data, error } = await sb().rpc('cita_ver', { p_token: token });
  const c = data as Cita | null;
  if (error || !c) return html('<h1>No se pudo abrir</h1><p>Intente de nuevo en unos minutos o comuníquese con el consultorio.</p>');
  if (!c.ok) return html(`<h1>Enlace no disponible</h1><p>${esc(c.msg || 'Comuníquese con el consultorio.')}</p>`);
  const hola = `<h1>Hola${c.nombre ? ' ' + esc(c.nombre.charAt(0).toUpperCase() + c.nombre.slice(1).toLowerCase()) : ''}</h1>`;
  if (c.estatus !== 'PROGRAMADA' || c.pasada) return html(hola + datos(c) + '<p>Esta cita ya no está activa. Si tiene dudas, comuníquese con el consultorio.</p>');
  const ya = c.confirmacion === 'CONFIRMADA' ? '<p><b>✓ Usted ya confirmó esta cita.</b> ¡Lo esperamos!</p>' : c.confirmacion === 'CAMBIO' ? '<p><b>Usted pidió un cambio.</b> El consultorio se comunicará con usted.</p>' : '';
  return html(hola + '<p>Le recordamos su cita:</p>' + datos(c) + ya +
    `<form method="post"><input type="hidden" name="r" value="CONFIRMADA"><button class="si">Confirmo mi asistencia</button></form>
     <form method="post"><input type="hidden" name="r" value="CAMBIO"><details><summary><button type="button" class="no" onclick="this.closest('details').open=true">Necesito cambiar la cita</button></summary>
     <textarea name="nota" maxlength="300" placeholder="Opcional: ¿qué día u hora le acomoda mejor?"></textarea><button class="no">Enviar solicitud de cambio</button></details></form>`);
}

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{32}$/.test(token)) return html('<h1>Enlace no válido</h1>');
  const f = await req.formData().catch(() => null);
  const r = String(f?.get('r') || ''), nota = String(f?.get('nota') || '').slice(0, 300);
  const { data, error } = await sb().rpc('cita_responder', { p_token: token, p_respuesta: r, p_nota: nota });
  const x = data as { ok: boolean; msg?: string } | null;
  if (error || !x) return html('<h1>No se pudo guardar</h1><p>Intente de nuevo en unos minutos o comuníquese con el consultorio.</p>');
  if (!x.ok) return html(`<h1>No se pudo guardar</h1><p>${esc(x.msg || 'Comuníquese con el consultorio.')}</p>`);
  return html(r === 'CONFIRMADA' ? '<h1>¡Gracias!</h1><p>Su asistencia quedó confirmada. Lo esperamos.</p>' : '<h1>Solicitud recibida</h1><p>El consultorio se comunicará con usted para buscar otro horario.</p>');
}
