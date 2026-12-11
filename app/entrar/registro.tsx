'use client';
import { useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import FormularioEntrada from './formulario';

type Info = { ok: boolean; error?: string; email?: string; tipo?: string; rol?: string; nombre?: string; consultorio?: string; escuela?: string };
const ROL: Record<string, string> = { admin: 'administrador', psicologo: 'psicólogo', recepcion: 'recepción', orientador: 'orientación / dirección', maestro: 'maestro(a)' };

/** Registro con invitación: crea el usuario y lo liga a su consultorio */
export default function Registro({ codigo }: { codigo: string }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [nombre, setNombre] = useState('');
  const [clave, setClave] = useState('');
  const [clave2, setClave2] = useState('');
  const [yaTengo, setYaTengo] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    try { localStorage.setItem('invitacion', codigo); } catch { /* */ }
    crearClienteNavegador().rpc('info_invitacion', { p_codigo: codigo }).then(({ data, error }) => {
      if (error) setInfo({ ok: false, error: 'No se pudo revisar la invitación: ' + error.message });
      else {
        setInfo(data as Info); setNombre((data as Info)?.nombre || '');
        // Invitación ya usada o vencida: no se intenta aceptar otra vez al entrar
        if (!(data as Info)?.ok) { try { localStorage.removeItem('invitacion'); } catch { /* */ } }
      }
    });
  }, [codigo]);

  async function aceptarYEntrar() {
    const sb = crearClienteNavegador();
    const { error } = await sb.rpc('aceptar_invitacion', { p_codigo: codigo });
    if (error && !/ya se us/i.test(error.message)) { setError(error.message.replace(/^.*?: /, '')); return; }
    try { localStorage.removeItem('invitacion'); } catch { /* */ }
    window.location.href = '/inicio';
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault(); setError(''); setMsg('');
    if (!info?.email) return;
    const sb = crearClienteNavegador();
    setOcupado(true);
    try {
      if (yaTengo) {
        const { error } = await sb.auth.signInWithPassword({ email: info.email, password: clave });
        if (error) { setError(/invalid login/i.test(error.message) ? 'Contraseña incorrecta.' : error.message); return; }
        await aceptarYEntrar(); return;
      }
      if (clave.length < 8) { setError('La contraseña debe tener al menos 8 caracteres.'); return; }
      if (clave !== clave2) { setError('Las contraseñas no coinciden.'); return; }
      const { data, error } = await sb.auth.signUp({ email: info.email, password: clave, options: { data: { nombre }, emailRedirectTo: window.location.origin + '/entrar?invitacion=' + codigo } });
      if (error) { setError(/already registered|already exists/i.test(error.message) ? 'Ese correo ya tiene usuario: marque «Ya tengo usuario» y escriba su contraseña.' : error.message); return; }
      if (data.session) { await aceptarYEntrar(); return; }
      setMsg('Listo. Le enviamos un correo a ' + info.email + ' para confirmarlo. Abra ese correo, dé clic en el enlace y después entre con su contraseña.');
    } finally { setOcupado(false); }
  }

  if (!info) return <p>Revisando la invitación…</p>;
  if (!info.ok && /ya se usó/.test(info.error || '')) return (
    <>
      <p className="aviso" style={{ marginTop: 0 }}>
        Esta invitación ya se usó: el enlace sirve <b>una sola vez</b>, para crear la cuenta. Si usted ya creó su cuenta
        (por ejemplo, desde su celular), entre aquí con su <b>correo y la contraseña</b> que eligió. Funciona igual en cualquier computadora o celular.
      </p>
      <FormularioEntrada />
    </>
  );
  if (!info.ok) return <div className="error">{info.error}</div>;
  return (
    <form onSubmit={enviar}>
      <p style={{ marginTop: 0 }}>
        {info.tipo === 'consultorio'
          ? <>Invitación para crear su consultorio <b>{info.consultorio}</b>. Usted será su administrador(a) y solo usted verá sus pacientes.</>
          : info.tipo === 'escuela'
            ? <>Invitación de <b>{info.consultorio}</b> para el <b>portal de escuelas</b> de <b>{info.escuela}</b> como <b>{ROL[info.rol || ''] || info.rol}</b>. Podrá ver el seguimiento de los alumnos que los padres autorizaron compartir.</>
            : <>Invitación para unirse a <b>{info.consultorio}</b> como <b>{ROL[info.rol || ''] || info.rol}</b>.</>}
      </p>
      <label>Correo</label><input value={info.email} disabled />
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 400 }}><input type="checkbox" checked={yaTengo} onChange={(e) => setYaTengo(e.target.checked)} style={{ width: 'auto' }} /> Ya tengo usuario en esta plataforma</label>
      {!yaTengo && <><label>Su nombre (como aparecerá en los documentos)</label><input value={nombre} onChange={(e) => setNombre(e.target.value)} required placeholder="Ej.: Psic. Ana López" /></>}
      <label>{yaTengo ? 'Contraseña' : 'Cree una contraseña'}</label><input type="password" autoComplete={yaTengo ? 'current-password' : 'new-password'} value={clave} onChange={(e) => setClave(e.target.value)} required />
      {!yaTengo && <><label>Repita la contraseña</label><input type="password" autoComplete="new-password" value={clave2} onChange={(e) => setClave2(e.target.value)} required /></>}
      <button className="boton" type="submit" disabled={ocupado}>{ocupado ? 'Un momento…' : yaTengo ? 'Entrar y aceptar' : 'Crear mi cuenta'}</button>
      {msg && <div className="ok-msg" style={{ marginTop: 10 }}>{msg}</div>}
      <div className="error" role="alert">{error}</div>
    </form>
  );
}
