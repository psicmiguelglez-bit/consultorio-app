import { NextResponse } from 'next/server';
import { descifrar } from '@/lib/google';
import { crearClienteServidor } from '@/lib/supabase/server';

// Quita el permiso en Google y borra la conexión. Los archivos se quedan en su Drive.
export async function POST() {
  const sb = await crearClienteServidor();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Sesión terminada' }, { status: 401 });
  const { data } = await sb.from('google_drive').select('token_cifrado').eq('user_id', user.id).maybeSingle();
  if (data) {
    try { await fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(descifrar(data.token_cifrado)), { method: 'POST' }); } catch { /* */ }
    await sb.from('google_drive').delete().eq('user_id', user.id);
  }
  return NextResponse.json({ ok: true });
}
