'use client';
import { useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';

/** Usuario que entró pero aún no pertenece a ningún consultorio: aceptar su invitación */
export default function SinConsultorio({ correo }: { correo: string }) {
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function aceptar(c: string) {
    const cod = c.trim().replace(/.*invitacion=/, '');
    if (!cod) return;
    setOcupado(true); setError('');
    const { error } = await crearClienteNavegador().rpc('aceptar_invitacion', { p_codigo: cod });
    setOcupado(false);
    if (error) { setError(error.message.replace(/^.*?: /, '')); return; }
    try { localStorage.removeItem('invitacion'); } catch { /* */ }
    window.location.href = '/inicio';
  }
  useEffect(() => {
    let c = new URLSearchParams(window.location.search).get('invitacion') || ''; try { c = c || localStorage.getItem('invitacion') || ''; } catch { /* */ }
    if (c) { setCodigo(c); aceptar(c); }
  }, []);

  return (
    <main className="entrada">
      <div className="caja">
        <div className="marca"><img src="/brujula.svg" alt="" /><div><b>Bienvenido(a)</b><small>{correo}</small></div></div>
        <p>Su usuario ya existe, pero todavía no está ligado a un consultorio. Pegue aquí el enlace o el código de la invitación que recibió:</p>
        <input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Enlace o código de invitación" />
        <button className="boton" disabled={ocupado || !codigo.trim()} onClick={() => aceptar(codigo)}>{ocupado ? 'Revisando…' : 'Aceptar invitación'}</button>
        <div className="error" role="alert">{error}</div>
        <form action="/salir" method="post" style={{ marginTop: 14 }}><button className="boton sec chico" type="submit">Salir</button></form>
      </div>
    </main>
  );
}
