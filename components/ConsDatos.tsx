'use client';
import { useEffect, useState } from 'react';
import { fijarCons, recordarMarca, cons, MARCA, type DatosCons } from '@/lib/marca';

/** Pone los datos del consultorio al alcance de impresiones, PDF y la Ruta; ajusta título e ícono de la pestaña */
export default function ConsDatos({ datos, plataforma }: { datos: Partial<DatosCons>; plataforma: boolean }) {
  fijarCons({ ...datos, centro: !plataforma });
  useEffect(() => {
    recordarMarca(plataforma);
    document.title = plataforma ? `${datos.nombre || 'Consultorio'} · ${MARCA.nombre}` : (datos.nombre || 'Consultorio');
    const icono = datos.logo || (plataforma ? MARCA.icono : '/logo.png');
    let l = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l); }
    l.href = icono;
  }, [datos.nombre, datos.logo, plataforma]);
  return null;
}

/** Datos del consultorio para componentes (se leen después de montar para no chocar con el render del servidor) */
export function useCons(): DatosCons {
  const [c, setC] = useState<DatosCons>({ nombre: '', domicilio: '', telefono: '', responsable: '', logo: null, centro: false });
  useEffect(() => { setC(cons()); }, []);
  return c;
}
export function LogoCons() { const c = useCons(); return c.logo ? <img src={c.logo} alt="" /> : null; }
export function NombreCons({ mayus }: { mayus?: boolean }) { const c = useCons(); return <>{mayus ? c.nombre.toUpperCase() : c.nombre}</>; }
