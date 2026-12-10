'use client';
import { useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { anotarBitacora } from '@/lib/consultorio';
import { MARCA } from '@/lib/marca';
import InstalarApp from './InstalarApp';
import DatosConsultorio, { type DatosForm } from './DatosConsultorio';
import { crearPacienteDemo } from '@/lib/pacienteDemo';

/** Primera entrada: bienvenida, confidencialidad (debe aceptar) y, si es administrador, datos de su consultorio */
export default function Bienvenida({ plataforma, esAdmin, rol, nombre, cons }: { plataforma: boolean; esAdmin: boolean; rol: string; nombre: string; cons: DatosForm }) {
  const [paso, setPaso] = useState(1);
  const [acepto, setAcepto] = useState(false);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [preparando, setPreparando] = useState(false);
  const [host, setHost] = useState('');
  useEffect(() => setHost(window.location.host), []);
  const primer = (nombre.includes('@') ? '' : nombre.split(' ')[0]) || '';
  const casa = plataforma ? MARCA.nombre : cons.nombre;

  // Registra la bienvenida y pasa al último paso (instalar el ícono)
  async function terminar() {
    setOcupado(true); setError('');
    const { error } = await crearClienteNavegador().auth.updateUser({ data: { bienvenida: new Date().toISOString(), bienvenida_version: 1 } });
    if (error) { setOcupado(false); setError(error.message); return; }
    await anotarBitacora('CONFIDENCIALIDAD', 'miembros', '', 'Aceptó el aviso de confidencialidad en su primera entrada');
    // Paciente de prueba para conocer la plataforma: independientes y psicólogos del Centro (no recepción ni el dueño del Centro)
    if (rol === 'psicologo' || (plataforma && rol === 'admin')) {
      setPreparando(true);
      try { await crearPacienteDemo(plataforma); } catch { /* no impide la entrada */ }
      setPreparando(false);
    }
    setOcupado(false); setPaso(3);
  }
  const ultimo = esAdmin ? 3 : 2;

  return (
    <main className="entrada bienvenida">
      <div className="caja ancha">
        <div className="marca">
          <img src={plataforma ? MARCA.icono : (cons.logo || '/logo.png')} alt="" />
          <div><b>{casa}</b><small>{plataforma ? MARCA.lema : 'Sistema de Gestión'}</small></div>
        </div>
        <div className="bv-pasos"><span className={paso === 1 ? 'on' : ''}>1. Bienvenida</span>{esAdmin && <span className={paso === 2 ? 'on' : ''}>2. Su consultorio</span>}<span className={paso === 3 ? 'on' : ''}>{ultimo}. Instalar</span></div>

        {paso === 1 && (<>
          <h2>¡Bienvenido(a){primer ? ', ' + primer : ''}!</h2>
          <p>{plataforma
            ? <>Gracias por sumarse a <b>{MARCA.nombre}</b>. Aquí llevará su agenda, sus pacientes, expedientes, pruebas y cobros en un solo lugar, con el nombre de <b>su</b> consultorio.</>
            : <>Ya forma parte del equipo de <b>{cons.nombre}</b>. Aquí llevará la agenda, los pacientes, expedientes, pruebas y cobros en un solo lugar.</>}</p>

          <h3>🔒 Confidencialidad</h3>
          <ul className="bv-lista">
            {plataforma ? (<>
              <li><b>Su información es solo suya.</b> Los pacientes, citas, notas, pruebas y pagos que registre pertenecen a su consultorio. Ningún otro psicólogo ni consultorio de la plataforma puede verlos: el sistema lo bloquea.</li>
              <li>El administrador técnico de la plataforma <b>no consulta sus expedientes</b>. Solo entraría a la base de datos para resolver una falla, y con su autorización.</li>
              <li>Usted es responsable de la confidencialidad frente a sus pacientes: de su aviso de privacidad, de los consentimientos y de quién usa su cuenta.</li>
            </>) : (<>
              <li>Toda la información de los pacientes es <b>confidencial</b>. Úsela solo para la atención clínica y administrativa que le corresponde.</li>
              <li>Cada quien ve solo lo que su puesto necesita: los psicólogos ven sus pacientes y recepción ve la agenda y los datos de contacto.</li>
              <li>No comparta datos de pacientes por fuera de la plataforma, ni capturas de pantalla.</li>
            </>)}
            <li><b>Su contraseña es personal.</b> No la comparta. Cierre sesión si usa una computadora que no es suya.</li>
          </ul>

          {plataforma && (<>
            <h3>💾 Respaldos en su Google Drive</h3>
            <ul className="bv-lista">
              <li>En <b>Administración → Respaldo e importación</b> puede bajar una copia completa de su consultorio a <b>su propio Google Drive</b>, como hoja de cálculo de Google.</li>
              <li>Le recomendamos hacerlo <b>una vez por semana</b>. La copia queda en su Drive y solo usted la ve.</li>
            </ul>
          </>)}

          <p className="mutado" style={{ fontSize: 13 }}>Lea también el <a href="/privacidad" target="_blank">aviso de privacidad</a> y las <a href="/terminos" target="_blank">condiciones de uso</a>.</p>
          <label className="bv-acepto"><input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} /> He leído y acepto cuidar la confidencialidad de la información.</label>
          <div className="bv-botones">
            <button className="boton" disabled={!acepto || ocupado} onClick={() => (esAdmin ? setPaso(2) : terminar())}>{ocupado ? 'Guardando…' : 'Continuar →'}</button>
          </div>
        </>)}

        {paso === 2 && (<>
          <h2>Datos de su consultorio</h2>
          <p className="mutado">Salen en sus recibos, constancias, documentos impresos y en los mensajes de WhatsApp a sus pacientes. Puede cambiarlos después en <b>Administración → Equipo y permisos</b>.</p>
          <DatosConsultorio inicial={cons} textoBoton="💾 Guardar" alGuardar={() => terminar()} />
          <div className="bv-botones">
            <button className="boton sec chico" onClick={() => setPaso(1)}>← Atrás</button>
            <button className="boton sec chico" disabled={ocupado} onClick={terminar}>Lo hago después</button>
          </div>
        </>)}
        {paso === 3 && (<>
          <h2>Tenga {plataforma ? MARCA.nombre : 'la plataforma'} a un clic</h2>
          <p>Instale el ícono para abrirla como un programa, sin buscar la página cada vez.</p>
          <div className="bv-uso">
            <div><b>💻 Computadora: su equipo principal</b><span>Para el trabajo de fondo: ingresos, expedientes, notas, pruebas, informes, documentos y finanzas. Se ve completo y es más cómodo escribir.</span></div>
            <div><b>📱 Teléfono: su apoyo</b><span>Para consultar la agenda, mover una cita, avisar por WhatsApp o revisar una nota fuera del consultorio.</span></div>
          </div>
          <div className="bv-botones" style={{ justifyContent: 'flex-start' }}><InstalarApp grande /></div>
          <p className="mutado" style={{ fontSize: 13 }}>Para tenerla también en el otro equipo, abra <b>{host}</b> ahí, entre con su correo y contraseña, y use el botón de instalar del menú. Puede hacerlo cuando guste.</p>
          <div className="bv-botones">
            <button className="boton" onClick={() => { window.location.href = '/inicio'; }}>Entrar →</button>
          </div>
        </>)}
        {preparando && <p className="mutado" style={{ textAlign: 'center' }}>Preparando un paciente de prueba para que conozca la plataforma…</p>}
        {error && <p className="error">{error}</p>}
      </div>
    </main>
  );
}
