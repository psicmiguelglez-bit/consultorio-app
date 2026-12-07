import { NextResponse } from 'next/server';
import { googleConfigurado } from '@/lib/google';
import { crearClienteServidor } from '@/lib/supabase/server';

export async function GET() {
  const configurado = googleConfigurado();
  const sb = await crearClienteServidor();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ configurado, conectado: false }, { status: 401 });
  const { data, error } = await sb.from('google_drive').select('correo, conectado_en').eq('user_id', user.id).maybeSingle();
  return NextResponse.json({ configurado, conectado: !!data, correo: data?.correo || null, desde: data?.conectado_en || null, faltaSQL: !!error && /google_drive/.test(error.message) });
}
