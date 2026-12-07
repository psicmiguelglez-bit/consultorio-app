'use client';
import { useEffect, useState } from 'react';
import { estadoDrive, urlConectar, type EstadoDrive } from '@/lib/drive';

/** Tarjeta «Google Drive»: conectar / desconectar el Drive del psicólogo */
export default function DriveConexion() {
  const [e, setE] = useState<EstadoDrive | null>(null);
  const [aviso, setAviso] = useState<{ t: string; ok?: boolean } | null>(null);
  const cargar = () => estadoDrive().then(setE);

  useEffect(() => {
    cargar();
    const p = new URLSearchParams(window.location.search);
    const d = p.get('drive');
    if (d === 'ok') setAviso({ t: 'Su Google Drive quedó conectado.', ok: true });
    else if (d === 'cancelado') setAviso({ t: 'Se canceló la conexión en la pantalla de Google.' });
    else if (d === 'sin-claves') setAviso({ t: 'Falta pegar en Netlify las claves de Google (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET y GOOGLE_TOKEN_KEY).' });
    else if (d === 'error') setAviso({ t: 'No se pudo conectar: ' + (p.get('msg') || 'error desconocido') });
    if (d) window.history.replaceState(null, '', window.location.pathname);
  }, []);

  async function desconectar() {
    if (!confirm('¿Desconectar su Google Drive? Sus archivos se quedan en su Drive; la plataforma solo deja de poder guardar nuevos.')) return;
    await fetch('/api/google/desconectar', { method: 'POST' });
    setAviso({ t: 'Drive desconectado.' });
    cargar();
  }

  return (
    <div className="card" style={{ maxWidth: 720 }}>
      <div className="card-header"><h3>📁 Google Drive</h3>{e?.conectado && <span className="status-badge REALIZADA">Conectado</span>}</div>
      <div className="card-body">
        {aviso && <p className={aviso.ok ? 'ok-msg' : 'aviso'} style={{ marginTop: 0 }}>{aviso.ok ? '✅ ' : ''}{aviso.t}</p>}
        <p style={{ marginTop: 0 }}>Los expedientes en PDF se guardan en <b>su propio Google Drive</b>, en una carpeta por paciente dentro de «Expedientes · Aquí y Ahora». Usted es el dueño de sus documentos.</p>
        <p className="mutado">La plataforma solo puede ver los archivos que ella misma crea; el resto de su Drive no lo ve. Puede quitar el permiso cuando quiera.</p>
        {!e ? <p className="mutado">Revisando…</p> : e.faltaSQL ? (
          <p className="aviso">Falta ejecutar en Supabase el archivo «8 google drive.sql».</p>
        ) : !e.configurado ? (
          <p className="aviso">Falta terminar la configuración de Google en Netlify.</p>
        ) : e.conectado ? (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span>Cuenta: <b>{e.correo || '—'}</b>{e.desde ? <span className="mutado"> · desde {new Date(e.desde).toLocaleDateString('es-MX')}</span> : null}</span>
            <a className="boton sec chico" href="https://drive.google.com" target="_blank" rel="noreferrer">Abrir mi Drive</a>
            <a className="boton sec chico" href={urlConectar('/configuracion')}>Reconectar</a>
            <button className="boton sec chico" onClick={desconectar}>Desconectar</button>
          </div>
        ) : (
          <a className="boton chico" href={urlConectar('/configuracion')}>Conectar mi Google Drive</a>
        )}
      </div>
    </div>
  );
}
