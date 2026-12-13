import { Suspense } from 'react';
import AyudaPantalla from '@/components/AyudaPantalla';
import Tutorial from '@/components/Tutorial';
import Guias from '@/components/Guias';
import { redirect } from 'next/navigation';
import { crearClienteServidor } from '@/lib/supabase/server';
import { configurado } from '@/lib/supabase/config';
import Navegacion from '@/components/Navegacion';
import BotonPresentacion from '@/components/BotonPresentacion';
import SinConsultorio from '@/components/SinConsultorio';
import ConsDatos from '@/components/ConsDatos';
import Bienvenida from '@/components/Bienvenida';
import CambiarClaveObligatorio from '@/components/CambiarClaveObligatorio';
import { MARCA } from '@/lib/marca';
import AvisoSuscripcion from '@/components/AvisoSuscripcion';
import type { MiSus } from '@/lib/suscripcion';

type Cons = { id: string; nombre?: string; domicilio?: string | null; telefono?: string | null; responsable?: string | null; logo?: string | null; marca_plataforma?: boolean };

export default async function LayoutPrivado({ children }: { children: React.ReactNode }) {
  if (!configurado) redirect('/entrar');
  const supabase = await crearClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/entrar');
  let { data: miembro, error } = await supabase.from('miembros')
    .select('nombre, rol, consultorios(id, nombre, domicilio, telefono, responsable, logo, marca_plataforma)')
    .eq('user_id', user.id).eq('activo', true).limit(1).maybeSingle();
  // Si todavía no se corre el SQL 12 (columnas nuevas), seguir funcionando como antes
  if (error) ({ data: miembro } = await supabase.from('miembros').select('nombre, rol, consultorios(id, nombre)').eq('user_id', user.id).eq('activo', true).limit(1).maybeSingle());
  if (!miembro) {
    // Cuenta escolar (orientador o maestro, SQL 20): no es miembro del consultorio; va a su portal
    const { data: acc } = await supabase.rpc('escuela_mis_accesos');
    if (Array.isArray(acc) && acc.length) redirect('/escuela');
    return <SinConsultorio correo={user.email || ''} />;
  }
  const c = (miembro.consultorios as unknown as Cons | null) || ({ id: '' } as Cons);
  const plataforma = c.marca_plataforma !== false && c.marca_plataforma !== undefined;
  const nombreCons = c.nombre || 'Consultorio';
  const logo = c.logo || (plataforma ? MARCA.icono : '/logo.png');
  const nombre = (miembro.nombre as string) || user.email || '';
  const rol = (miembro.rol as string) || 'recepcion';
  const datos = { nombre: nombreCons, domicilio: c.domicilio || '', telefono: c.telefono || '', responsable: c.responsable || '', logo: c.logo || (plataforma ? null : '/logo.png') };

  // Entró con contraseña temporal (SQL 18): primero elige la suya
  if (user.user_metadata?.cambiar_clave) {
    return (
      <main className="entrada">
        <div className="caja"><CambiarClaveObligatorio /></div>
      </main>
    );
  }

  if (!user.user_metadata?.bienvenida) {
    return (
      <>
        <ConsDatos datos={datos} plataforma={plataforma} />
        <Bienvenida plataforma={plataforma} esAdmin={rol === 'admin'} rol={rol} nombre={nombre} cons={plataforma ? { id: c.id, nombre: '', domicilio: '', telefono: '', responsable: '', logo: null } : { id: c.id, ...datos, logo: c.logo || null }} />
      </>
    );
  }

  // Suscripción (SQL 15). Si todavía no se corre, no se muestra nada.
  const [susR, paR] = await Promise.all([
    c.id ? supabase.rpc('mi_suscripcion', { cid: c.id }) : Promise.resolve({ data: null, error: null }),
    supabase.from('plataforma_admins').select('user_id').eq('user_id', user.id).maybeSingle(),
  ]);
  const sus = (susR.error ? null : susR.data) as MiSus | null;
  const esPlataforma = !!paR.data;

  return (
    <>
      <ConsDatos datos={datos} plataforma={plataforma} />
      <header className="app-header">
        <div className="marca">
          <img src={logo} alt="" />
          <div><b>{nombreCons}</b><small>{plataforma ? MARCA.nombre : 'Sistema de Gestión'}</small></div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Guias rol={rol} />
          <Suspense fallback={null}><AyudaPantalla /></Suspense>
          <BotonPresentacion />
          <form action="/salir" method="post"><button className="boton sec chico" type="submit">Cerrar sesión</button></form>
        </div>
      </header>
      <div className="layout">
        <Navegacion nombre={nombre} rol={rol} plataforma={esPlataforma} centro={!plataforma} />
        <Tutorial primeraVez={!user.user_metadata?.tutorial} />
        <main className="contenido">
          <AvisoSuscripcion sus={sus} esAdmin={rol === 'admin'} />
          {children}
        </main>
      </div>
    </>
  );
}
