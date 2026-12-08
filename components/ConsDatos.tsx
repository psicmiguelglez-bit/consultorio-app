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
    // App instalable: manifiesto, ícono y nombre según la marca (Brújula o el Centro)
    const m = plataforma ? 'brujula' : 'centro';
    const pon = (sel: string, crear: () => HTMLElement, f: (e: HTMLElement) => void) => { let e = document.querySelector<HTMLElement>(sel); if (!e) { e = crear(); document.head.appendChild(e); } f(e); };
    pon('link[rel="manifest"]', () => Object.assign(document.createElement('link'), { rel: 'manifest' }), (e) => { (e as HTMLLinkElement).href = `/manifest-${m}.webmanifest`; });
    pon('link[rel="apple-touch-icon"]', () => Object.assign(document.createElement('link'), { rel: 'apple-touch-icon' }), (e) => { (e as HTMLLinkElement).href = `/iconos/${m}-apple-180.png`; });
    pon('meta[name="apple-mobile-web-app-title"]', () => Object.assign(document.createElement('meta'), { name: 'apple-mobile-web-app-title' }), (e) => { (e as HTMLMetaElement).content = plataforma ? 'Brújula' : 'Aquí y Ahora'; });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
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
