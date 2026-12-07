import { redirect } from 'next/navigation';
import { crearClienteServidor } from '@/lib/supabase/server';
import { configurado } from '@/lib/supabase/config';
import Navegacion from '@/components/Navegacion';
import BotonPresentacion from '@/components/BotonPresentacion';

export default async function LayoutPrivado({ children }: { children: React.ReactNode }) {
  if (!configurado) redirect('/entrar');
  const supabase = await crearClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/entrar');
  const { data: miembro } = await supabase.from('miembros').select('nombre, rol, consultorios(nombre)').eq('user_id', user.id).limit(1).maybeSingle();
  const consultorio = (miembro?.consultorios as { nombre?: string } | null)?.nombre;
  const nombre = (miembro?.nombre as string) || user.email || '';

  return (
    <>
      <header className="app-header">
        <div className="marca">
          <img src="/logo.png" alt="" />
          <div><b>{consultorio || 'Centro Psicológico Aquí y Ahora A.C.'}</b><small>Sistema de Gestión</small></div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <BotonPresentacion />
          <form action="/salir" method="post"><button className="boton sec chico" type="submit">Cerrar sesión</button></form>
        </div>
      </header>
      <div className="layout">
        <Navegacion nombre={nombre + (miembro?.rol ? '' : '')} />
        <main className="contenido">
          {!miembro && <p className="aviso">Su usuario entró, pero no está ligado a un consultorio. Ejecute «vincular mi usuario».</p>}
          {children}
        </main>
      </div>
    </>
  );
}
