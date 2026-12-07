import { NextResponse, type NextRequest } from 'next/server';
import { randomBytes } from 'crypto';
import { ALCANCE, googleConfigurado, redireccion } from '@/lib/google';

// Lleva al psicólogo a la pantalla de Google para dar permiso a su Drive
export async function GET(req: NextRequest) {
  const origen = req.nextUrl.origin;
  if (!googleConfigurado()) return NextResponse.redirect(origen + '/configuracion?drive=sin-claves');
  const estado = randomBytes(16).toString('hex');
  const volver = req.nextUrl.searchParams.get('volver') || '/configuracion';
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!, redirect_uri: redireccion(origen), response_type: 'code', scope: ALCANCE,
    access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', state: estado,
  }).toString();
  const r = NextResponse.redirect(url.toString());
  const opc = { httpOnly: true, secure: true, sameSite: 'lax' as const, path: '/api/google', maxAge: 600 };
  r.cookies.set('g_estado', estado, opc);
  r.cookies.set('g_volver', volver.startsWith('/') && !volver.startsWith('//') ? volver : '/configuracion', opc);
  return r;
}
