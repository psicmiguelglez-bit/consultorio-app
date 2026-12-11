import { redirect } from 'next/navigation';
import { crearClienteServidor } from '@/lib/supabase/server';
import { configurado } from '@/lib/supabase/config';

// Siempre en el servidor con la sesión de quien entra (nunca una página fija)
export const dynamic = 'force-dynamic';

/** Portal para escuelas (SQL 20): solo cuentas escolares. No usa el menú ni nada del consultorio. */
export default async function LayoutEscuela({ children }: { children: React.ReactNode }) {
  if (!configurado) redirect('/entrar');
  const supabase = await crearClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/entrar');
  const { data: acc } = await supabase.rpc('escuela_mis_accesos');
  if (!Array.isArray(acc) || !acc.length) redirect('/inicio');
  return <>{children}</>;
}
