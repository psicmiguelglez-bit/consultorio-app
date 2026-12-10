import DriveConexion from '@/components/DriveConexion';
import MiCedula from '@/components/MiCedula';
import MiSuscripcion from '@/components/MiSuscripcion';
import CambiarClave from '@/components/CambiarClave';

export default function Configuracion() {
  return (
    <>
      <div className="page-header"><div><h2>Mi cuenta</h2><p>Conexiones y preferencias</p></div></div>
      <MiSuscripcion />
      <MiCedula />
      <div className="card" style={{ marginBottom: 16, maxWidth: 720 }}><div className="card-header"><h3>🔒 Cambiar mi contraseña</h3></div><div className="card-body" style={{ maxWidth: 420 }}><CambiarClave /></div></div>
      <DriveConexion />
    </>
  );
}
