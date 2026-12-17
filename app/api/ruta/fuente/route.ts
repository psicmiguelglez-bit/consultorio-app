import { NextResponse } from 'next/server';
import { crearClienteServidor } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const maxDuration = 26;

/**
 * Ruta clínica · «Traer de mi programa»: lee, por medio del Puente de resultados (Apps Script del Centro),
 * los registros de un paciente en la hoja de resultados de un programa de pruebas.
 *  · Solo el Centro (no los consultorios Brújula) y solo para pacientes que el usuario puede ver.
 *  · La URL y la clave del puente viven en Netlify (RUTA_PUENTE_URL, RUTA_PUENTE_CLAVE), nunca en el código.
 */
export async function POST(req: Request) {
  const url = process.env.RUTA_PUENTE_URL, clave = process.env.RUTA_PUENTE_CLAVE;
  if (!url || !clave) return NextResponse.json({ error: 'Falta instalar el Puente de resultados (RUTA_PUENTE_URL y RUTA_PUENTE_CLAVE en Netlify).', codigo: 'sin-puente' }, { status: 400 });
  // Nunca se muestra el valor (podría ser la clave pegada en la casilla equivocada)
  if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url.trim())) return NextResponse.json({ error: 'En Netlify, RUTA_PUENTE_URL no es la dirección /exec del Puente (debe empezar con https://script.google.com/). Revise que no estén invertidas la URL y la clave.', codigo: 'sin-puente' }, { status: 400 });
  let b: { clave?: string; id?: string; nombre?: string; alias_id?: string; alias_nombre?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'Solicitud inválida' }, { status: 400 }); }
  const fuente = String(b.clave || '').slice(0, 40), pid = String(b.id || '').trim().slice(0, 60), nombre = String(b.nombre || '').trim().slice(0, 120);
  // Alias: cómo quedó escrito este paciente en la hoja (encontrado por el Escaneo general); el permiso se revisa con su ID real
  const aliasId = String(b.alias_id || '').trim().slice(0, 60), aliasNom = String(b.alias_nombre || '').trim().slice(0, 120);
  const usarAlias = !!(aliasId || aliasNom);
  if (!fuente || (!pid && !nombre)) return NextResponse.json({ error: 'Faltan datos' }, { status: 400 });

  const sb = await crearClienteServidor();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Sesión terminada; vuelva a entrar.' }, { status: 401 });
  const { data: yo } = await sb.from('miembros').select('consultorio_id, rol, consultorios(marca_plataforma)').eq('user_id', user.id).eq('activo', true).limit(1).maybeSingle();
  if (!yo) return NextResponse.json({ error: 'Sin consultorio' }, { status: 403 });
  if ((yo.consultorios as { marca_plataforma?: boolean } | null)?.marca_plataforma !== false) return NextResponse.json({ error: 'Disponible solo en el Centro.' }, { status: 403 });
  const cid = yo.consultorio_id as string;

  // El paciente debe existir y ser visible para este usuario (las reglas de la base deciden)
  if (pid) {
    const { data: pac } = await sb.from('pacientes').select('id').eq('consultorio_id', cid).eq('codigo', pid).maybeSingle();
    if (!pac) return NextResponse.json({ error: 'Paciente no encontrado o sin permiso.' }, { status: 403 });
  }
  const { data: cfg } = await sb.from('ruta_config').select('nombre, spreadsheet_id').eq('consultorio_id', cid).eq('clave', fuente).maybeSingle();
  const sid = String(cfg?.spreadsheet_id || '').trim();
  if (!sid) return NextResponse.json({ error: `Falta el SpreadsheetId de ${cfg?.nombre || fuente} en ⚙️ Configuración de la Ruta.`, codigo: 'sin-hoja' }, { status: 400 });

  // Puede haber varias hojas para un mismo programa (p. ej. padres y maestros): IDs separados por coma
  const sids = sid.split(/[\s,;]+/).filter(Boolean).slice(0, 4);
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 24000);
  try {
    const partes = await Promise.all(sids.map(async (uno) => {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k: clave, accion: 'buscar', sid: uno, id: usarAlias ? aliasId : pid, nombre: usarAlias ? aliasNom : nombre }), redirect: 'follow', signal: ctl.signal, cache: 'no-store' });
      const txt = await r.text();
      let j: { ok?: boolean; error?: string; nombre?: string; registros?: unknown[] };
      try { j = JSON.parse(txt); } catch { throw new Error('El Puente de resultados no contestó bien (revise que esté implementado como aplicación web).'); }
      if (!j.ok) throw new Error('Puente: ' + (j.error || 'error'));
      return j;
    }));
    const registros = partes.flatMap((j) => j.registros || []);
    await sb.from('bitacora').insert({ consultorio_id: cid, user_id: user.id, accion: 'LEER_FUENTE', tabla: fuente, registro_id: pid, detalle: `${registros.length} registro(s)` });
    return NextResponse.json({ ok: true, nombre: partes.map((j) => j.nombre).filter(Boolean).join(' + ') || cfg?.nombre || fuente, registros });
  } catch (e) {
    const m = (e as Error).name === 'AbortError' ? 'La hoja tardó demasiado en contestar.' : (e as Error).message.startsWith('Puente') || (e as Error).message.startsWith('El Puente') ? (e as Error).message : 'No se pudo conectar con el Puente de resultados.';
    return NextResponse.json({ error: m }, { status: 502 });
  } finally { clearTimeout(tm); }
}
