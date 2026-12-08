'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

type Aviso = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Botón «Instalar en mi celular»: en Android/Chrome abre el aviso de instalación;
 *  en iPhone explica cómo agregarla a la pantalla de inicio. No aparece si ya está instalada. */
export default function InstalarApp() {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [instalada, setInstalada] = useState(true);
  const [ios, setIos] = useState(false);
  const [ayuda, setAyuda] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    setInstalada(standalone);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const f = (e: Event) => { e.preventDefault(); setAviso(e as Aviso); };
    window.addEventListener('beforeinstallprompt', f);
    window.addEventListener('appinstalled', () => setInstalada(true));
    return () => window.removeEventListener('beforeinstallprompt', f);
  }, []);
  if (instalada) return null;

  async function instalar() {
    if (aviso) { await aviso.prompt(); const r = await aviso.userChoice; if (r.outcome === 'accepted') setInstalada(true); setAviso(null); return; }
    setAyuda(true);
  }

  return (
    <>
      <button type="button" className="nav-btn" onClick={instalar}><span className="icono">📲</span>Instalar en mi celular</button>
      {ayuda && createPortal(
        <div className="instalar-fondo" onClick={() => setAyuda(false)}>
          <div className="instalar-caja" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>📲 Instalar en su celular</h3>
            {ios ? (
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
            <p className="mutado" style={{ fontSize: 13 }}>Le queda el ícono en su teléfono y se abre a pantalla completa, como cualquier app. Las mejoras le llegan solas.</p>
            <button className="boton chico" style={{ width: 'auto' }} onClick={() => setAyuda(false)}>Entendido</button>
          </div>
        </div>, document.body,
      )}
    </>
  );
}
