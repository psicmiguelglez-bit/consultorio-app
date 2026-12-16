'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { cargarCie11, escucharCie11, type Cie11Sel } from '@/lib/cie11';

/** Caja de búsqueda de la CIE-11 oficial (OMS). Al elegir un diagnóstico llama a onElegir con código y nombre. */
export default function Cie11Buscador({ onElegir, ph }: { onElegir: (s: Cie11Sel) => void; ph?: string }) {
  const ino = 'c11' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const [err, setErr] = useState('');
  const cb = useRef(onElegir); cb.current = onElegir;
  useEffect(() => {
    let vivo = true;
    const quitar = escucharCie11(ino, (s) => cb.current(s));
    cargarCie11().then((ECT) => { if (vivo) { try { ECT.Handler.bind(ino); } catch (e) { setErr((e as Error).message); } } }).catch((e) => vivo && setErr((e as Error).message));
    return () => { vivo = false; quitar(); };
  }, [ino]);
  return (
    <div className="cie11-caja">
      <input type="text" className="ctw-input" autoComplete="off" data-ctw-ino={ino} placeholder={ph || '🔎 Buscar en la CIE-11 (OMS): escriba el diagnóstico o el código…'} style={{ width: '100%' }} />
      <div className="ctw-window" data-ctw-ino={ino}></div>
      {err && <div className="error" style={{ fontSize: 12, marginTop: 4 }}>{err}</div>}
      <div className="mutado" style={{ fontSize: 11, marginTop: 2 }}>CIE-11 para Estadísticas de Mortalidad y Morbilidad © Organización Mundial de la Salud · CC BY-ND 3.0 IGO</div>
    </div>
  );
}
