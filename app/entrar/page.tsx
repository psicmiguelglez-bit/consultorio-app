import { configurado } from '@/lib/supabase/config';
import FormularioEntrada from './formulario';
import Registro from './registro';

export default async function Entrar({ searchParams }: { searchParams: Promise<{ invitacion?: string }> }) {
  const { invitacion } = await searchParams;
  return (
    <main className="entrada">
      <div className="caja">
        <div className="marca">
          <img src="/logo.png" alt="" />
          <div>
            <b>Centro Psicológico Aquí y Ahora</b>
            <small>Sistema de gestión clínica</small>
          </div>
        </div>
        {configurado ? (
          invitacion ? <Registro codigo={invitacion} /> : <FormularioEntrada />
        ) : (
          <p className="aviso">
            Falta configurar la conexión con la base de datos (variables de Supabase en Netlify).
          </p>
        )}
        <p className="pie">Acceso solo para personal autorizado · <a href="/privacidad">Aviso de privacidad</a> · <a href="/terminos">Condiciones</a></p>
      </div>
    </main>
  );
}
