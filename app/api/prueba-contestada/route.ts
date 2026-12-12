import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

/** Aviso que manda cada programa de Apps Script al guardar: { bt, estado: 'Borrador'|'Completo', resumen? } */
export async function POST(req: Request) {
  let b: { bt?: string; token?: string; estado?: string; resumen?: unknown } = {};
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, msg: 'JSON no válido' }, { status: 400 }); }
  const token = String(b.bt || b.token || '');
  if (!/^[a-f0-9]{32}$/.test(token)) return NextResponse.json({ ok: false, msg: 'Código no válido' }, { status: 400 });
  const resumen = b.resumen && typeof b.resumen === 'object' && !Array.isArray(b.resumen) ? b.resumen : {};
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const { data, error } = await sb.rpc('prueba_contestada', { p_token: token, p_estado: String(b.estado || ''), p_resumen: resumen });
  if (error) return NextResponse.json({ ok: false, msg: error.message }, { status: 500 });
  return NextResponse.json(data);
}
