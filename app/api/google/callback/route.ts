import { NextResponse, type NextRequest } from 'next/server';
import { canjearCodigo, cifrar, googleConfigurado } from '@/lib/google';
import { crearClienteServidor } from '@/lib/supabase/server';

// Google regresa aquí con el permiso: se guarda cifrado y se vuelve a la plataforma
export async function GET(req: NextRequest) {
  const origen = req.nextUrl.origin;
  const volver = req.cookies.get('g_volver')?.value || '/configuracion';
  const ir = (estado: string, msg?: string) => {
    const u = new URL(origen + volver);
    u.searchParams.set('drive', estado);
    if (msg) u.searchParams.set('msg', msg.slice(0, 200));
    const r = NextResponse.redirect(u.toString());
    r.cookies.delete({ name: 'g_estado', path: '/api/google' });
    r.cookies.delete({ name: 'g_volver', path: '/api/google' });
    return r;
  };
  if (!googleConfigurado()) return ir('sin-claves');
  const p = req.nextUrl.searchParams;
  if (p.get('error')) return ir('cancelado');
  if (!p.get('state') || p.get('state') !== req.cookies.get('g_estado')?.value) return ir('error', 'La solicitud expiró; intente de nuevo.');
  try {
    const t = await canjearCodigo(p.get('code') || '', origen);
    if (!t.scope?.includes('drive.file')) return ir('error', 'No se marcó el permiso de Drive en la pantalla de Google.');
    if (!t.refresh_token) return ir('error', 'Google no entregó el permiso permanente. Quite el acceso en myaccount.google.com/permissions y conecte de nuevo.');
    let correo: string | null = null;
    try { correo = JSON.parse(Buffer.from((t.id_token || '').split('.')[1], 'base64url').toString()).email || null; } catch { /* */ }
    const sb = await crearClienteServidor();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return ir('error', 'Sesión terminada; vuelva a entrar.');
    const { error } = await sb.from('google_drive').upsert({ user_id: user.id, correo, token_cifrado: cifrar(t.refresh_token), conectado_en: new Date().toISOString() }, { onConflict: 'user_id' });
    if (error) return ir('error', /google_drive/.test(error.message) ? 'Falta ejecutar en Supabase el archivo «8 google drive.sql».' : error.message);
    return ir('ok');
  } catch (e) {
    return ir('error', (e as Error).message);
  }
}
