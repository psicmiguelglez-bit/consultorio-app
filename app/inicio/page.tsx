import { redirect } from 'next/navigation';
import { crearClienteServidor } from '@/lib/supabase/server';
import { configurado } from '@/lib/supabase/config';

const MODULOS = [
  { t: 'Pacientes', d: 'Ingreso, actualizar y búsqueda', paso: 2 },
  { t: 'Agenda', d: 'Día y semana, agendar, mover y estatus', paso: 3 },
  { t: 'Dashboard', d: 'Resumen del día y de la semana', paso: 4 },
  { t: 'Finanzas', d: 'Ingresos, reporte mensual', paso: 4 },
  { t: 'Documentos', d: 'Consentimientos y avisos', paso: 5 },
  { t: 'Historial clínico', d: 'Expediente del paciente', paso: 5 },
  { t: 'Alta de paciente', d: 'Cierre del proceso y seguimiento', paso: 5 },
];

export default async function Inicio() {
  if (!configurado) redirect('/entrar');
  const supabase = await crearClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/entrar');

  const { data: miembro } = await supabase
    .from('miembros')
    .select('nombre, rol, consultorios(nombre)')
    .eq('user_id', user.id)
    .maybeSingle();

  const nombre = (miembro?.nombre as string) || user.email;
  const consultorio = (miembro?.consultorios as { nombre?: string } | null)?.nombre;

  return (
    <>
      <header className="barra">
        <div className="marca">
          <img src="/logo.png" alt="" />
          <div>
            <b>{consultorio || 'Centro Psicológico Aquí y Ahora'}</b>
            <small>{nombre}{miembro?.rol ? ' · ' + miembro.rol : ''}</small>
          </div>
        </div>
        <form action="/salir" method="post">
          <button className="boton sec" type="submit">Cerrar sesión</button>
        </form>
      </header>
      <main className="contenido">
        <h1 style={{ margin: 0 }}>Bienvenido</h1>
        <p style={{ color: 'var(--acero)', marginTop: 6 }}>
          Plataforma piloto. Los módulos se irán activando paso a paso; mientras tanto siga usando su sistema actual.
        </p>
        {!miembro && (
          <p className="aviso">
            Su usuario entró correctamente, pero todavía no está ligado a un consultorio. Ejecute el paso «vincular mi usuario» de las instrucciones.
          </p>
        )}
        <div className="tarjetas">
          {MODULOS.map((m) => (
            <div key={m.t} className="tarjeta pronto">
              <b>{m.t}</b>
              <span>{m.d}</span>
              <div className="etiqueta">Paso {m.paso}</div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
