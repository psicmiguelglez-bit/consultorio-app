'use client';
import { useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';

/** Elegir contraseña nueva: obligatorio tras una contraseña temporal o un enlace de recuperación; opcional en Mi cuenta */
export default function CambiarClave({ obligatorio = false, alTerminar }: { obligatorio?: boolean; alTerminar?: () => void }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [ver, setVer] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function guardar(e: React.FormEvent) {
    e.preventDefault(); setError(''); setMsg('');
    if (a.length < 8) { setError('Use al menos 8 caracteres.'); return; }
    if (!/[A-Za-zÑñ]/.test(a) || !/\d/.test(a)) { setError('Combine letras y números.'); return; }
    if (/^BRU-/i.test(a)) { setError('Elija una contraseña suya, distinta de la temporal.'); return; }
    if (a !== b) { setError('Las dos contraseñas no coinciden.'); return; }
    setOcupado(true);
    const { error: err } = await crearClienteNavegador().auth.updateUser({ password: a, data: { cambiar_clave: null } });
    setOcupado(false);
    if (err) {
      setError(/same/i.test(err.message) ? 'La nueva debe ser distinta de la anterior.' : /weak|short/i.test(err.message) ? 'Esa contraseña es muy débil; use una más larga.' : 'No se pudo guardar: ' + err.message);
      return;
    }
    setA(''); setB('');
    setMsg('✅ Contraseña guardada.');
    if (alTerminar) setTimeout(alTerminar, 800);
  }

  return (
    <form onSubmit={guardar} className={obligatorio ? 'clave-caja' : ''}>
      {obligatorio && <h2 style={{ marginTop: 0 }}>Elija su contraseña</h2>}
      {obligatorio && <p className="mutado" style={{ marginTop: 0 }}>Entró con una contraseña temporal o con un enlace de recuperación. Escriba la contraseña que usará de ahora en adelante; nadie más la conocerá.</p>}
      <label htmlFor="c1">Contraseña nueva</label>
      <input id="c1" type={ver ? 'text' : 'password'} autoComplete="new-password" value={a} onChange={(e) => setA(e.target.value)} required />
      <label htmlFor="c2">Repítala</label>
      <input id="c2" type={ver ? 'text' : 'password'} autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} required />
      <label className="clave-ver"><input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} /> Mostrar</label>
      <p className="mutado" style={{ fontSize: 13, margin: '4px 0 8px' }}>Mínimo 8 caracteres, con letras y números.</p>
      <button className="boton" type="submit" disabled={ocupado} style={obligatorio ? undefined : { width: 'auto' }}>{ocupado ? 'Guardando…' : '💾 Guardar contraseña'}</button>
      {error && <div className="error" role="alert">{error}</div>}
      {msg && <p style={{ color: '#15803d', margin: '6px 0 0' }}>{msg}</p>}
    </form>
  );
}
