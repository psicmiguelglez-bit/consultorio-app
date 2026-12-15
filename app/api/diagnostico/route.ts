import { NextResponse } from 'next/server';
import { crearClienteServidor } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const maxDuration = 26;

/**
 * Autodiagnóstico (solo el administrador de la plataforma):
 *  · revisa que cada programa de pruebas (/exec de Apps Script) conteste;
 *  · dice qué llaves de Netlify están puestas (sí/no; nunca su valor).
 */
async function probar(url: string) {
  const t0 = Date.now();
  const ctl = new AbortController();
  const tm = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(url, { redirect: 'follow', signal: ctl.signal, cache: 'no-store' });
    const txt = (await r.text()).slice(0, 4000);
    const malo = /no se encontr[oó]|not found|unable to open|no se puede abrir|has been deleted|se ha eliminado|script function not found/i.test(txt);
    return { ok: r.ok && !malo, status: r.status, ms: Date.now() - t0, nota: r.ok && malo ? 'La implementación no existe o fue archivada' : r.ok ? '' : 'Respondió con error ' + r.status };
  } catch (e) {
    return { ok: false, status: 0, ms: Date.now() - t0, nota: (e as Error).name === 'AbortError' ? 'No contestó en 9 segundos' : 'Sin conexión' };
  } finally { clearTimeout(tm); }
}

export async function POST() {
  const sb = await crearClienteServidor();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Sesión terminada; vuelva a entrar.' }, { status: 401 });
  const { data: pa } = await sb.from('plataforma_admins').select('user_id').eq('user_id', user.id).maybeSingle();
  if (!pa) return NextResponse.json({ error: 'Solo el administrador de la plataforma.' }, { status: 403 });

  const { data: links, error } = await sb.from('pruebas_enlaces').select('nombre, url, activo').limit(300);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const porBase = new Map<string, { nombres: string[]; activos: number }>();
  for (const l of (links || []) as { nombre: string; url: string; activo: boolean }[]) {
    const base = String(l.url || '').split('?')[0];
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(base)) continue;
    const x = porBase.get(base) || { nombres: [], activos: 0 };
    x.nombres.push(l.nombre); if (l.activo) x.activos++;
    porBase.set(base, x);
  }
  const bases = Array.from(porBase.keys()).slice(0, 60);
  const res: { id: string; nombres: string[]; activos: number; ok: boolean; status: number; ms: number; nota: string }[] = [];
  for (let i = 0; i < bases.length; i += 8) {   // de 8 en 8 para no tardar demasiado
    const lote = bases.slice(i, i + 8);
    const r = await Promise.all(lote.map(probar));
    lote.forEach((b, k) => { const x = porBase.get(b)!; res.push({ id: '…' + b.split('/s/')[1].slice(-10, -5), nombres: x.nombres, activos: x.activos, ...r[k] }); });
  }
  const env = {
    google: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    googleClave: !!process.env.GOOGLE_TOKEN_KEY,
  };
  return NextResponse.json({ programas: res, env });
}
