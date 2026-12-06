import { configurado } from '@/lib/supabase/config';
import FormularioEntrada from './formulario';

export default function Entrar() {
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
          <FormularioEntrada />
        ) : (
          <p className="aviso">
            Falta configurar la conexión con la base de datos (variables de Supabase en Netlify).
          </p>
        )}
        <p className="pie">Acceso solo para personal autorizado</p>
      </div>
    </main>
  );
}
