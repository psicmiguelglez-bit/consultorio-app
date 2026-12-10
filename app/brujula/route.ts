// Página de venta de Brújula Clínica (pública). El HTML sale del diseño aprobado en el canvas.
import { readFileSync } from 'fs';
import { join } from 'path';

export const dynamic = 'force-static';

export function GET() {
  const html = readFileSync(join(process.cwd(), 'app', 'brujula', 'pagina.html'), 'utf8');
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
