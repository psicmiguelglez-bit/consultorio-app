import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { SUPABASE_URL, SUPABASE_KEY, configurado } from '@/lib/supabase/config';

// Renueva la sesión en cada visita y protege todo excepto la pantalla de entrada.
export async function middleware(request: NextRequest) {
  let respuesta = NextResponse.next({ request });
  if (!configurado) return respuesta;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista) => {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        respuesta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  const ruta = request.nextUrl.pathname;
  const legal = ruta === '/privacidad' || ruta === '/terminos' || ruta === '/brujula';
  if (legal) return respuesta;   // páginas públicas (Google las pide)
  if (ruta === '/entrar/nueva-clave') return respuesta;   // enlace de recuperación: abre con o sin sesión
  if (ruta.startsWith('/c/') || ruta.startsWith('/cita/') || ruta.startsWith('/agendar/') || ruta === '/api/prueba-contestada') return respuesta;   // pruebas en línea (familias y Apps Script, sin sesión)
  const publica = ruta === '/entrar';

  if (!user && !publica) {
    const url = request.nextUrl.clone();
    url.pathname = '/entrar';
    return NextResponse.redirect(url);
  }
  if (user && publica) {
    const url = request.nextUrl.clone();
    url.pathname = '/inicio';
    return NextResponse.redirect(url);
  }
  return respuesta;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|logo.png|ruta/|iconos/|sw\\.js|manifest-[a-z]+\\.webmanifest|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)'],
};
