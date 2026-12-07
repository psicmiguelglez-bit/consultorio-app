'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';

export default function FormularioEntrada() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setCargando(true);
    const supabase = crearClienteNavegador();
    const { error: err } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
    setCargando(false);
    if (err) {
      setError(
        /invalid login/i.test(err.message)
          ? 'Correo o contraseña incorrectos.'
          : /email not confirmed/i.test(err.message)
            ? 'El correo aún no está confirmado.'
            : /fetch/i.test(err.message)
              ? 'No se pudo conectar con la base de datos. Revise su internet.'
              : 'No se pudo entrar: ' + err.message,
      );
      return;
    }
    // Si traía una invitación pendiente, el layout la aceptará al entrar
    router.replace('/inicio');
    router.refresh();
  }

  return (
    <form onSubmit={entrar}>
      <label htmlFor="correo">Correo</label>
      <input id="correo" type="email" autoComplete="username" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
      <label htmlFor="clave">Contraseña</label>
      <input id="clave" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} required />
      <button className="boton" type="submit" disabled={cargando}>{cargando ? 'Entrando…' : 'Entrar'}</button>
      <div className="error" role="alert">{error}</div>
    </form>
  );
}
