'use client';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { type MiSus, pesos, fechaSus } from '@/lib/suscripcion';

/** Aviso arriba de cada pantalla: prueba, por vencer, gracia o solo lectura. No sale si está al corriente o es cortesía. */
export default function AvisoSuscripcion({ sus, esAdmin }: { sus: MiSus | null; esAdmin: boolean }) {
  const [abierto, setAbierto] = useState(false);
  if (!sus || sus.estado === 'cortesia' || sus.estado === 'al_corriente') return null;
  const d = sus.dias ?? 0;
  const txt = {
    prueba: <>Está en su <b>periodo de prueba</b>: {d > 1 ? <>le quedan <b>{d} días</b></> : d === 1 ? <>le queda <b>1 día</b></> : <>termina <b>hoy</b></>} (hasta el {fechaSus(sus.vence)}).</>,
    por_vencer: <>Su suscripción vence el <b>{fechaSus(sus.vence)}</b> ({d === 0 ? 'hoy' : d === 1 ? 'mañana' : `en ${d} días`}).</>,
    gracia: <>Su suscripción <b>venció el {fechaSus(sus.vence)}</b>. Tiene hasta el <b>{fechaSus(sus.fin_gracia)}</b> para pagar; después la plataforma pasa a solo lectura.</>,
    solo_lectura: <><b>Modo solo lectura:</b> puede consultar, imprimir y respaldar todo, pero no registrar pacientes, citas ni notas nuevas hasta que se registre su pago.</>,
  }[sus.estado];
  return (
    <>
      <div className={'aviso-sus sus-' + sus.estado}>
        <span>{txt}</span>
        <button type="button" onClick={() => setAbierto(true)}>{esAdmin ? 'Cómo pagar' : 'Más información'}</button>
      </div>
      {abierto && createPortal(
        <div className="instalar-fondo" onClick={() => setAbierto(false)}>
          <div className="instalar-caja" style={{ maxWidth: 520, textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 8px' }}>Pago de la plataforma</h3>
            {esAdmin ? (
              <>
                <table className="tabla compacta" style={{ marginBottom: 10 }}><tbody>
                  <tr><td>Psicólogos en su cuenta</td><td className="num"><b>{sus.psicologos}</b></td></tr>
                  <tr><td>Pago mensual ({pesos(sus.precio_mensual)} por psicólogo)</td><td className="num"><b>{pesos(sus.cuota_mensual)}</b></td></tr>
                  <tr><td>Pago anual (12 meses por el precio de 10)</td><td className="num"><b>{pesos(sus.cuota_anual)}</b></td></tr>
                </tbody></table>
                {sus.datos_pago
                  ? <div className="sus-datos">{sus.datos_pago}</div>
                  : <p className="mutado">Pronto aparecerán aquí los datos para pagar por transferencia, depósito u OXXO.</p>}
                <p className="mutado" style={{ fontSize: 13 }}>Después de pagar, envíe su comprobante. En cuanto se registre, la plataforma se actualiza sola; sus datos nunca se borran.</p>
              </>
            ) : <p>La persona administradora de su consultorio puede ver los datos de pago en <b>Mi cuenta</b>. Sus datos y expedientes están seguros y nunca se borran.</p>}
            <button className="boton chico" style={{ width: 'auto' }} onClick={() => setAbierto(false)}>Cerrar</button>
          </div>
        </div>, document.body)}
    </>
  );
}
