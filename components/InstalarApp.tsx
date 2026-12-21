'use client';
import { MonitorDown, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

type Aviso = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Botón «Instalar en mi celular»: en Android/Chrome abre el aviso de instalación;
 *  en iPhone explica cómo agregarla a la pantalla de inicio. No aparece si ya está instalada. */
export default function InstalarApp({ grande = false }: { grande?: boolean }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [instalada, setInstalada] = useState(true);
  const [ios, setIos] = useState(false);
  const [movil, setMovil] = useState(false);
  const [mac, setMac] = useState(false);
  const [safari, setSafari] = useState(false);
  const [ayuda, setAyuda] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    setInstalada(standalone);
    const ua = navigator.userAgent;
    setIos(/iphone|ipad|ipod/i.test(ua));
    setMovil(/android|iphone|ipad|ipod|mobile/i.test(ua));
    setMac(/macintosh/i.test(ua));
    setSafari(/safari/i.test(ua) && !/chrome|crios|edg|android/i.test(ua));
    const f = (e: Event) => { e.preventDefault(); setAviso(e as Aviso); };
    window.addEventListener('beforeinstallprompt', f);
    window.addEventListener('appinstalled', () => setInstalada(true));
    return () => window.removeEventListener('beforeinstallprompt', f);
  }, []);
  if (instalada) return grande ? <p className="bv-instalada">✅ Ya está usando la plataforma instalada en este equipo.</p> : null;
  const texto = movil ? 'Instalar en mi celular' : 'Instalar ícono en esta computadora';

  async function instalar() {
    if (aviso) { await aviso.prompt(); const r = await aviso.userChoice; if (r.outcome === 'accepted') setInstalada(true); setAviso(null); return; }
    setAyuda(true);
  }

  return (
    <>
      {grande
        ? <button type="button" className="boton" style={{ width: 'auto' }} onClick={instalar}>{movil ? '📲' : '💻'} {texto}</button>
        : <button type="button" className="nav-btn" onClick={instalar} title={texto}>{movil ? <Smartphone size={16} strokeWidth={1.75} className="icono" aria-hidden /> : <MonitorDown size={16} strokeWidth={1.75} className="icono" aria-hidden />}<span className="nav-txt">{texto}</span></button>}
      {ayuda && createPortal(
        <div className="instalar-fondo" onClick={() => setAyuda(false)}>
          <div className="instalar-caja" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>{movil ? '📲 Instalar en su celular' : '💻 Instalar en su computadora'}</h3>
            {!movil ? (mac && safari ? (
              <ol>
                <li>En el menú de arriba, abra <b>Archivo</b>.</li>
                <li>Elija <b>Agregar al Dock</b> y luego <b>Agregar</b>.</li>
              </ol>
            ) : (
              <ol>
                <li>Use <b>Google Chrome</b> o <b>Microsoft Edge</b>.</li>
                <li>En la barra de la dirección, a la derecha, dé clic en el ícono de <b>instalar</b> (una pantalla con una flecha).</li>
                <li>Si no lo ve: menú <b>⋮</b> → <b>Transmitir, guardar y compartir</b> → <b>Instalar página como app</b> (en Edge: <b>Aplicaciones → Instalar este sitio</b>).</li>
              </ol>
            )) : ios ? (
              <ol>
                <li>Abra esta página en <b>Safari</b>.</li>
                <li>Toque el botón <b>Compartir</b> (el cuadro con la flecha hacia arriba).</li>
                <li>Elija <b>Agregar a pantalla de inicio</b> y luego <b>Agregar</b>.</li>
              </ol>
            ) : (
              <ol>
                <li>Abra esta página en su celular con <b>Chrome</b>.</li>
                <li>Toque el menú <b>⋮</b> (arriba a la derecha).</li>
                <li>Elija <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.</li>
              </ol>
            )}
            <p className="mutado" style={{ fontSize: 13 }}>Le queda el ícono {movil ? 'en su teléfono' : 'en su escritorio y en la barra de tareas'} y se abre en su propia ventana, como cualquier programa. Las mejoras le llegan solas.</p>
            <button className="boton chico" style={{ width: 'auto' }} onClick={() => setAyuda(false)}>Entendido</button>
          </div>
        </div>, document.body,
      )}
    </>
  );
}
