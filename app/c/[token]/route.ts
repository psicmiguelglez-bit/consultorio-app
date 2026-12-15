import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/supabase/config';
import { urlPrograma } from '@/lib/pruebasEnLinea';

export const dynamic = 'force-dynamic';

const pagina = (titulo: string, texto: string) => new NextResponse(
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titulo}</title>
<style>body{font-family:system-ui,Arial,sans-serif;background:#f8fafc;color:#1e293b;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:20px}
.c{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:28px;max-width:420px;text-align:center}h1{font-size:20px;margin:0 0 10px}p{margin:0;line-height:1.5}</style></head>
<body><div class="c"><h1>${titulo}</h1><p>${texto}</p></div></body></html>`,
  { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });

/** Link corto que se manda por WhatsApp: …/c/CÓDIGO → programa de la prueba con el ID ya puesto */
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{32}$/.test(token)) return pagina('Enlace no válido', 'Revise que haya copiado el enlace completo o pida uno nuevo a su psicólogo(a).');
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const { data, error } = await sb.rpc('prueba_abrir', { p_token: token });
  const r = data as { ok: boolean; msg?: string; url?: string; id?: string; nombre?: string; informante?: string; contestado?: boolean } | null;
  if (error || !r) return pagina('No se pudo abrir', 'Intente de nuevo en unos minutos. Si sigue igual, avise a su psicólogo(a).');
  if (!r.ok) return pagina('Enlace no disponible', r.msg || 'Pida un enlace nuevo a su psicólogo(a).');
  if (r.contestado) return pagina('¡Gracias!', 'Este cuestionario ya fue contestado y llegó a su psicólogo(a). No necesita hacer nada más.');
  return NextResponse.redirect(urlPrograma(r.url!, { id: r.id!, nombre: r.nombre || '', informante: r.informante!, token }), { status: 302, headers: { 'cache-control': 'no-store' } });
}
