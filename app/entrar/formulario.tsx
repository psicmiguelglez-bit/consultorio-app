'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';

export default function FormularioEntrada() {
  const router = useRouter();
  const [modo, setModo] = useState<'entrar' | 'olvido'>('entrar');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [cargando, setCargando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setCargando(true);
    const supabase = crearClienteNavegador();
    const { error: err } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave.trim() });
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

  async function recuperar(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setAviso('');
    const c = correo.trim();
    if (!/^\S+@\S+\.\S+$/.test(c)) { setError('Escriba el correo con el que entra a la plataforma.'); return; }
    setCargando(true);
    const { error: err } = await crearClienteNavegador().auth.resetPasswordForEmail(c, { redirectTo: window.location.origin + '/entrar/nueva-clave' });
    setCargando(false);
    if (err && !/not authorized|rate limit|security purposes/i.test(err.message)) { setError('No se pudo enviar: ' + err.message); return; }
    if (err && /rate limit|security purposes/i.test(err.message)) { setError('Ya se pidieron varios enlaces. Espere unos minutos o pida una contraseña temporal a su administrador.'); return; }
    // Mismo mensaje exista o no la cuenta (no revela qué correos están registrados)
    setAviso('Si ese correo está registrado, en unos minutos le llegará un enlace para elegir una contraseña nueva. Revise también «Spam» o «Correo no deseado».');
  }

  if (modo === 'olvido') {
    return (
      <form onSubmit={recuperar}>
        <p style={{ marginTop: 0 }}><b>¿Olvidó su contraseña?</b> Escriba su correo y le mandamos un enlace para elegir una nueva.</p>
        <label htmlFor="correo">Correo</label>
        <input id="correo" type="email" autoComplete="username" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
        <button className="boton" type="submit" disabled={cargando}>{cargando ? 'Enviando…' : 'Enviarme el enlace'}</button>
        <div className="error" role="alert">{error}</div>
        {aviso && <p className="aviso-ok">{aviso}</p>}
        <p className="mutado" style={{ fontSize: 13 }}>¿No le llega? Pida al administrador de su consultorio una <b>contraseña temporal</b>; al entrar con ella, la plataforma le pedirá elegir la suya.</p>
        <button type="button" className="enlace-btn" onClick={() => { setModo('entrar'); setError(''); setAviso(''); }}>← Volver a entrar</button>
      </form>
    );
  }

  return (
    <form onSubmit={entrar}>
      <label htmlFor="correo">Correo</label>
      <input id="correo" type="email" autoComplete="username" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
      <label htmlFor="clave">Contraseña</label>
      <input id="clave" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} required />
      <button className="boton" type="submit" disabled={cargando}>{cargando ? 'Entrando…' : 'Entrar'}</button>
      <div className="error" role="alert">{error}</div>
      <button type="button" className="enlace-btn" onClick={() => { setModo('olvido'); setError(''); }}>¿Olvidó su contraseña?</button>
    </form>
  );
}
