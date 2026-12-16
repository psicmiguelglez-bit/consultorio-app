import { NextResponse } from 'next/server';
import { crearClienteServidor } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const maxDuration = 26;

/**
 * 🔎 Escaneo general (Mantenimiento · solo el administrador de la plataforma, solo el Centro).
 *  GET  → programas con hoja configurada en ⚙️ Configuración de la Ruta.
 *  POST {clave} → quién aparece en esa hoja (ID, nombre, fecha), sin respuestas, vía el Puente de resultados (acción «indice»).
 */
async function permiso() {
  const sb = await crearClienteServidor();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: 'Sesión terminada; vuelva a entrar.' }, { status: 401 }) };
  const { data: adm } = await sb.from('plataforma_admins').select('user_id').eq('user_id', user.id).maybeSingle();
  if (!adm) return { error: NextResponse.json({ error: 'Solo el administrador de la plataforma.' }, { status: 403 }) };
  const { data: yo } = await sb.from('miembros').select('consultorio_id, consultorios(marca_plataforma)').eq('user_id', user.id).eq('activo', true).limit(1).maybeSingle();
  if (!yo || (yo.consultorios as { marca_plataforma?: boolean } | null)?.marca_plataforma !== false) return { error: NextResponse.json({ error: 'Disponible solo en el Centro.' }, { status: 403 }) };
  return { sb, user, cid: yo.consultorio_id as string };
}

export async function GET() {
  const p = await permiso(); if ('error' in p) return p.error;
  const { data } = await p.sb.from('ruta_config').select('clave, nombre, spreadsheet_id').eq('consultorio_id', p.cid);
  const fuentes = (data || []).filter((c) => String(c.spreadsheet_id || '').trim()).map((c) => ({ clave: c.clave as string, nombre: (c.nombre as string) || (c.clave as string) }));
  return NextResponse.json({ ok: true, fuentes, puente: !!(process.env.RUTA_PUENTE_URL && process.env.RUTA_PUENTE_CLAVE) });
}

export async function POST(req: Request) {
  const url = process.env.RUTA_PUENTE_URL, clave = process.env.RUTA_PUENTE_CLAVE;
  if (!url || !clave) return NextResponse.json({ error: 'Falta instalar el Puente de resultados.' }, { status: 400 });
  // Nunca se muestra el valor (podría ser la clave pegada en la casilla equivocada)
  if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url.trim())) return NextResponse.json({ error: 'En Netlify, RUTA_PUENTE_URL no es la dirección /exec del Puente (debe empezar con https://script.google.com/). Revise que no estén invertidas la URL y la clave.', codigo: 'sin-puente' }, { status: 400 });
  const p = await permiso(); if ('error' in p) return p.error;
  let b: { clave?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'Solicitud inválida' }, { status: 400 }); }
  const fuente = String(b.clave || '').slice(0, 40);
  const { data: cfg } = await p.sb.from('ruta_config').select('nombre, spreadsheet_id').eq('consultorio_id', p.cid).eq('clave', fuente).maybeSingle();
  const sids = String(cfg?.spreadsheet_id || '').split(/[\s,;]+/).filter(Boolean).slice(0, 4);
  if (!sids.length) return NextResponse.json({ error: 'Sin hoja configurada' }, { status: 400 });
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 24000);
  try {
    const partes = await Promise.all(sids.map(async (sid) => {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k: clave, accion: 'indice', sid }), redirect: 'follow', signal: ctl.signal, cache: 'no-store' });
      let j: { ok?: boolean; error?: string; nombre?: string; filas?: unknown[] };
      try { j = JSON.parse(await r.text()); } catch { throw new Error('El Puente no contestó bien.'); }
      if (!j.ok) throw new Error(/no válida/.test(j.error || '') ? 'Actualice el Puente de resultados a la versión 2 (acción «indice»).' : 'Puente: ' + (j.error || 'error'));
      return j;
    }));
    const filas = partes.flatMap((j) => j.filas || []);
    return NextResponse.json({ ok: true, nombre: cfg?.nombre || fuente, filas });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).name === 'AbortError' ? 'La hoja tardó demasiado en contestar.' : (e as Error).message }, { status: 502 });
  } finally { clearTimeout(tm); }
}
