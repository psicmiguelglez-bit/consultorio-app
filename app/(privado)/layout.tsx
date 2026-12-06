import { redirect } from 'next/navigation';
import { crearClienteServidor } from '@/lib/supabase/server';
import { configurado } from '@/lib/supabase/config';
import Navegacion from '@/components/Navegacion';

export default async function LayoutPrivado({ children }: { children: React.ReactNode }) {
  if (!configurado) redirect('/entrar');
  const supabase = await crearClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/entrar');
  const { data: miembro } = await supabase
    .from('miembros')
    .select('nombre, rol, consultorios(nombre)')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle();
  const consultorio = (miembro?.consultorios as { nombre?: string } | null)?.nombre;

  return (
    <>
      <header className="barra">
        <div className="marca">
          <img src="/logo.png" alt="" />
          <div>
            <b>{consultorio || 'Centro Psicológico Aquí y Ahora'}</b>
            <small>{(miembro?.nombre as string) || user.email}{miembro?.rol ? ' · ' + miembro.rol : ''}</small>
          </div>
        </div>
        <Navegacion />
        <form action="/salir" method="post">
          <button className="boton sec" type="submit">Cerrar sesión</button>
        </form>
      </header>
      {!miembro && (
        <p className="aviso" style={{ margin: 20 }}>
          Su usuario entró, pero no está ligado a un consultorio. Ejecute «vincular mi usuario».
        </p>
      )}
      <main className="contenido">{children}</main>
    </>
  );
}
