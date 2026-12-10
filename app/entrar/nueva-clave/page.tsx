'use client';
import { useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import CambiarClave from '@/components/CambiarClave';
import MarcaEntrada from '../MarcaEntrada';

/** Llega desde el enlace del correo de recuperación. Acepta los tres formatos de Supabase:
 *  ?token_hash=…&type=recovery (sirve en cualquier dispositivo), ?code=… (mismo navegador) o #access_token=… */
export default function NuevaClave() {
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'error'>('cargando');
  const [error, setError] = useState('');

  useEffect(() => {
    const sb = crearClienteNavegador();
    const u = new URL(window.location.href);
    const th = u.searchParams.get('token_hash'), code = u.searchParams.get('code'), errDesc = u.searchParams.get('error_description') || new URLSearchParams(u.hash.slice(1)).get('error_description');
    (async () => {
      try {
        if (errDesc) throw new Error(errDesc);
        if (th) { const { error } = await sb.auth.verifyOtp({ token_hash: th, type: 'recovery' }); if (error) throw error; }
        else if (code) { const { error } = await sb.auth.exchangeCodeForSession(code); if (error) throw error; }
        else { await new Promise((r) => setTimeout(r, 400)); }
        const { data } = await sb.auth.getUser();
        if (!data.user) throw new Error('sin sesión');
        window.history.replaceState(null, '', '/entrar/nueva-clave');
        setEstado('listo');
      } catch (e) {
        const m = (e as Error).message || '';
        setError(/code verifier|both auth code/i.test(m) ? 'Abra el enlace en el mismo navegador y equipo donde lo pidió, o pida uno nuevo.' : /expired|invalid|sin sesión/i.test(m) ? 'El enlace ya venció o ya se usó. Pida uno nuevo.' : 'No se pudo abrir el enlace: ' + m);
        setEstado('error');
      }
    })();
  }, []);

  return (
    <main className="entrada">
      <div className="caja">
        <MarcaEntrada invitacion={false} />
        {estado === 'cargando' && <p className="mutado">Verificando el enlace…</p>}
        {estado === 'error' && (<>
          <h2 style={{ marginTop: 0 }}>No se pudo usar el enlace</h2>
          <p>{error}</p>
          <a className="boton" href="/entrar" style={{ display: 'inline-block', textAlign: 'center' }}>Volver a la entrada</a>
        </>)}
        {estado === 'listo' && <CambiarClave obligatorio alTerminar={() => { window.location.href = '/inicio'; }} />}
      </div>
    </main>
  );
}
