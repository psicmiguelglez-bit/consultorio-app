'use client';
import { useEffect, useState } from 'react';
import { presentacionActiva, cambiarPresentacion } from '@/lib/presentacion';

/** Botón del encabezado y franja de aviso del modo presentación */
export default function BotonPresentacion() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const a = presentacionActiva();
    setOn(a);
    document.documentElement.classList.toggle('presentacion', a);
  }, []);
  return (
    <>
      <button type="button" className={'boton chico ' + (on ? '' : 'sec')} style={on ? { background: '#b45309' } : undefined}
        title="Muestra datos ficticios y oculta montos, para enseñar el programa a colegas"
        onClick={() => cambiarPresentacion(!on)}>
        {on ? '🎭 Salir de presentación' : '🎭 Modo presentación'}
      </button>
      {on && <div className="franja-presentacion">🎭 Modo presentación: los pacientes, teléfonos y textos clínicos que ve son ficticios, los montos están ocultos y no se guardan cambios.</div>}
    </>
  );
}
