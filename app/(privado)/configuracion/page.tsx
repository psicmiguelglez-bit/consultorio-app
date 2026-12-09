import DriveConexion from '@/components/DriveConexion';
import MiCedula from '@/components/MiCedula';
import MiSuscripcion from '@/components/MiSuscripcion';

export default function Configuracion() {
  return (
    <>
      <div className="page-header"><div><h2>Mi cuenta</h2><p>Conexiones y preferencias</p></div></div>
      <MiSuscripcion />
      <MiCedula />
      <DriveConexion />
    </>
  );
}
