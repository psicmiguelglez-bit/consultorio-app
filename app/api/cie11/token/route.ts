import { NextResponse } from 'next/server';
import { crearClienteServidor } from '@/lib/supabase/server';

export const runtime = 'nodejs';

/**
 * Token de la OMS para el buscador oficial de la CIE-11 (Embedded Coding Tool).
 * El ClientId y el ClientSecret viven en Netlify (ICD_CLIENT_ID, ICD_CLIENT_SECRET) y nunca salen del servidor;
 * al navegador solo va el token temporal (dura 1 hora). Solo para usuarios con sesión.
 */
let cache: { token: string; vence: number } | null = null;

export async function GET() {
  const id = process.env.ICD_CLIENT_ID, secreto = process.env.ICD_CLIENT_SECRET;
  if (!id || !secreto) return NextResponse.json({ error: 'Falta ICD_CLIENT_ID / ICD_CLIENT_SECRET en Netlify.' }, { status: 400 });
  const sb = await crearClienteServidor();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Sesión terminada; vuelva a entrar.' }, { status: 401 });

  if (cache && cache.vence > Date.now() + 120000) return NextResponse.json({ token: cache.token });
  try {
    const r = await fetch('https://icdaccessmanagement.who.int/connect/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'client_credentials', client_id: id, client_secret: secreto, scope: 'icdapi_access' }),
      cache: 'no-store',
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) return NextResponse.json({ error: 'La OMS no entregó el token (revise las claves en Netlify).' }, { status: 502 });
    cache = { token: j.access_token, vence: Date.now() + (Number(j.expires_in) || 3600) * 1000 };
    return NextResponse.json({ token: cache.token });
  } catch {
    return NextResponse.json({ error: 'No se pudo conectar con la OMS.' }, { status: 504 });
  }
}
