'use client';
import { useState } from 'react';

/** Muestra la contraseña temporal recién generada, con el mensaje listo para mandar por WhatsApp */
export default function ClaveTemporal({ nombre, correo, clave, cerrar }: { nombre: string; correo?: string | null; clave: string; cerrar: () => void }) {
  const [copiado, setCopiado] = useState('');
  const url = typeof window !== 'undefined' ? window.location.origin + '/entrar' : '';
  const texto = 'Hola ' + (nombre || '').split(' ')[0] + ', su contraseña temporal para entrar a la plataforma es: ' + clave
    + '\nEntre en ' + url + (correo ? ' con su correo ' + correo : '') + '. Al entrar le pedirá elegir su propia contraseña.';
  const copiar = (t: string, q: string) => { navigator.clipboard?.writeText(t); setCopiado(q); setTimeout(() => setCopiado(''), 1500); };
  return (
    <div className="instalar-fondo" onClick={cerrar}>
      <div className="instalar-caja" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
        <h3 style={{ marginTop: 0 }}>🔑 Contraseña temporal de {nombre}</h3>
        <div className="clave-temp">{clave}</div>
        <p className="mutado" style={{ fontSize: 13 }}>Désela solo a esa persona. Su contraseña anterior ya no funciona. Al entrar con la temporal, la plataforma le pedirá elegir una nueva que usted no conocerá.</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="boton chico" style={{ width: 'auto' }} onClick={() => copiar(clave, 'clave')}>{copiado === 'clave' ? '✅ Copiada' : '📋 Copiar contraseña'}</button>
          <button className="boton sec chico" style={{ width: 'auto' }} onClick={() => copiar(texto, 'msg')}>{copiado === 'msg' ? '✅ Copiado' : '📋 Copiar mensaje'}</button>
          <a className="boton sec chico" style={{ width: 'auto' }} href={'https://wa.me/?text=' + encodeURIComponent(texto)} target="_blank" rel="noopener noreferrer">📱 WhatsApp</a>
          <button className="boton sec chico" style={{ width: 'auto' }} onClick={cerrar}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}
