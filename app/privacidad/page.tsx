export const metadata = { title: 'Aviso de privacidad · Brújula Clínica' };

const RESP = 'Centro Psicológico Aquí y Ahora A.C.';

export default function Privacidad() {
  return (
    <main className="legal">
      <p className="legal-borrador">Versión en revisión. Este aviso está siendo revisado por un especialista y puede cambiar antes de su versión definitiva.</p>
      <h1>Aviso de privacidad</h1>
      <p className="legal-m">Brújula Clínica · Plataforma de gestión clínica · Conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF 20/03/2025) · Última actualización: 9 de diciembre de 2026</p>

      <p>Brújula Clínica tiene dos papeles distintos frente a los datos personales:</p>
      <table className="legal-t">
        <thead><tr><th>Datos</th><th>Responsable</th><th>Papel de la plataforma</th></tr></thead>
        <tbody>
          <tr><td>De los psicólogos que contratan la plataforma</td><td>{RESP}</td><td>Responsable (Parte 1)</td></tr>
          <tr><td>De los pacientes y sus familias</td><td>Cada psicólogo o consultorio</td><td>Encargada: solo los guarda y procesa por cuenta del psicólogo (Parte 2)</td></tr>
        </tbody>
      </table>

      <h2>Parte 1 · Psicólogos usuarios</h2>
      <h3>Quién es el responsable</h3>
      <p>{RESP}, que ofrece la plataforma Brújula Clínica, con domicilio en C. 18 de Marzo 9502, Mariano Matamoros, 22206 Tijuana, Baja California, México, es responsable del tratamiento de los datos personales de las personas que contratan y usan la plataforma.</p>
      <h3>Qué datos tratamos</h3>
      <ul>
        <li><b>Identificación y contacto:</b> nombre, correo electrónico, teléfono o WhatsApp.</li>
        <li><b>Profesionales:</b> nombre, domicilio, teléfono y logotipo del consultorio y, solo si usted la captura, cédula profesional.</li>
        <li><b>De la cuenta:</b> contraseña (guardada cifrada; nadie puede leerla), fecha de alta, último acceso, rol de cada persona de su equipo y registro de accesos (bitácora).</li>
        <li><b>De pago:</b> plan contratado, fechas, montos, forma de pago y referencia del depósito o transferencia. No recibimos ni guardamos números de tarjeta ni de cuenta bancaria.</li>
      </ul>
      <p>No tratamos datos personales sensibles de usted. Los datos de sus pacientes se explican en la Parte 2.</p>
      <h3>Para qué los usamos</h3>
      <p>Finalidades necesarias para darle el servicio:</p>
      <ol>
        <li>Crear y administrar su cuenta y la de las personas que usted invite.</li>
        <li>Prestarle el servicio y mostrar los datos de su consultorio en sus documentos impresos.</li>
        <li>Registrar sus pagos y avisarle de su periodo de prueba, su vencimiento y su periodo de gracia.</li>
        <li>Darle soporte y atender sus dudas o reportes.</li>
        <li>Proteger la seguridad de la plataforma y cumplir obligaciones legales.</li>
      </ol>
      <p>Finalidades que <b>requieren su consentimiento</b> y que puede rechazar sin perder el servicio:</p>
      <ol>
        <li>Enviarle novedades, materiales, cursos y promociones del Centro Psicológico Aquí y Ahora.</li>
        <li>Elaborar estadísticas de uso con información sin nombre, domicilio ni ningún dato que identifique a usted o a sus pacientes.</li>
      </ol>
      <h3>Con quién se comparten</h3>
      <p>No vendemos ni cedemos sus datos. La plataforma se apoya en proveedores que guardan o procesan datos por nuestra cuenta y bajo nuestras instrucciones: alojamiento de la base de datos y publicación del sitio [PROVEEDORES Y PAÍS DEL SERVIDOR] y, solo si usted conecta su cuenta, Google Drive para guardar sus respaldos en su propio Drive. Solo se entregarían datos a una autoridad cuando una ley o una orden judicial lo exija.</p>
      <h3>Cómo limitar el uso de sus datos</h3>
      <p>Puede pedir en cualquier momento que dejemos de enviarle promociones, respondiendo «BAJA» a cualquiera de nuestros mensajes o por los medios de contacto de este aviso.</p>
      <h3>Sus derechos ARCO</h3>
      <p>Usted puede <b>Acceder</b> a sus datos, <b>Rectificarlos</b>, <b>Cancelarlos</b> u <b>Oponerse</b> a su uso, y revocar su consentimiento. Presente su solicitud por escrito en el domicilio del responsable o a través de la página oficial del Centro en Facebook (facebook.com/centropsicaquiyahoraac), con:</p>
      <ul>
        <li>su nombre y un medio para responderle;</li>
        <li>una identificación, o la de su representante y el documento que lo acredita;</li>
        <li>qué datos y qué derecho quiere ejercer (para rectificar, el cambio y el documento que lo respalde).</li>
      </ul>
      <p>Le responderemos en un máximo de <b>20 días</b> y, si procede, lo haremos efectivo en los <b>15 días</b> siguientes; ambos plazos pueden ampliarse una vez por el mismo periodo cuando haya causa justificada. El trámite es gratuito.</p>
      <h3>Cookies</h3>
      <p>La plataforma solo usa las cookies indispensables para mantener su sesión abierta. No usamos cookies de publicidad ni de rastreo.</p>

      <h2>Parte 2 · Datos de los pacientes</h2>
      <p>Los expedientes que cada psicólogo captura pertenecen a su consultorio: <b>el psicólogo es el responsable</b> de esos datos frente a sus pacientes, y la plataforma actúa solo como <b>encargada</b>, es decir, los guarda y procesa por cuenta del psicólogo y según sus instrucciones. Si usted es paciente, dirija sus solicitudes a su psicólogo.</p>
      <h3>Lo que le toca al psicólogo</h3>
      <ul>
        <li>Entregar su propio aviso de privacidad a cada paciente o a quien ejerza la patria potestad. La plataforma lo genera ya lleno en «Documentos».</li>
        <li>Obtener el <b>consentimiento expreso y por escrito</b> para tratar datos de salud, que la ley considera sensibles.</li>
        <li>Mencionar en su aviso que el expediente se resguarda en una plataforma digital de un proveedor que actúa como encargado.</li>
        <li>Atender las solicitudes ARCO de sus pacientes; la plataforma le ayuda a consultar, corregir o exportar lo que haga falta.</li>
      </ul>
      <h3>Lo que la plataforma se compromete a hacer como encargada</h3>
      <ol>
        <li>Tratar los datos de pacientes <b>solo para prestar el servicio</b> al psicólogo; nunca para fines propios, publicidad ni venta.</li>
        <li>Mantener cada consultorio separado: ni otros psicólogos ni el administrador de la plataforma pueden abrir los expedientes de un consultorio.</li>
        <li>Aplicar medidas de seguridad: conexión cifrada (HTTPS), contraseñas cifradas, permisos por persona (recepción no ve notas clínicas), notas que no se borran y bitácora de quién consultó cada expediente.</li>
        <li>Guardar confidencialidad, también después de terminar el servicio.</li>
        <li>Usar solo proveedores que se obliguen a lo mismo y que guarden o procesen los datos por cuenta de la plataforma.</li>
        <li>Avisar al psicólogo sin demora de cualquier incidente de seguridad que afecte sus datos.</li>
        <li>Entregar datos a una autoridad solo cuando una ley o una orden judicial lo exija, avisando al psicólogo cuando la ley lo permita.</li>
        <li>Elaborar estadísticas solo con información que no identifique a ninguna persona, y solo si el psicólogo lo acepta.</li>
      </ol>
      <h3>Al terminar el servicio</h3>
      <ul>
        <li>Si el pago vence, la plataforma queda en <b>solo lectura</b>: los expedientes no se borran ni se ocultan, y el psicólogo puede consultarlos, imprimirlos y respaldarlos.</li>
        <li>Si el psicólogo cancela, se le entrega su información completa en un formato que pueda abrir, y sus datos se conservan [NÚMERO] días para que pueda recuperarlos; después se eliminan de la plataforma, salvo que él pida otra cosa por escrito.</li>
        <li>La NOM-004-SSA3-2012 obliga a conservar el expediente clínico al menos 5 años. Esa obligación es del psicólogo: antes de cancelar debe guardar su respaldo.</li>
      </ul>

      <h2>Uso de Google Drive (datos de usuario de Google)</h2>
      <p>Si el profesional decide conectar su cuenta de Google, la plataforma solicita únicamente el permiso <b>drive.file</b>, que solo permite ver y administrar los archivos y carpetas que la propia plataforma crea en su Google Drive (por ejemplo, la carpeta de cada paciente, los PDF de notas e informes, la hoja de pacientes y los respaldos). La plataforma no puede ver ni modificar ningún otro archivo de su Drive.</p>
      <ul>
        <li>Los archivos se guardan en el Drive del propio profesional: él es su dueño y puede borrarlos o compartirlos cuando quiera.</li>
        <li>El permiso de acceso se guarda cifrado y se usa solo para crear y actualizar esos archivos cuando el profesional lo solicita.</li>
        <li>Los datos obtenidos de Google no se transfieren a terceros, no se usan para publicidad y no se usan para entrenar modelos de inteligencia artificial.</li>
        <li>El uso de la información recibida de las API de Google cumple con la <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">Política de datos de usuario de los servicios de API de Google</a>, incluidos los requisitos de uso limitado.</li>
        <li>El profesional puede retirar el acceso en cualquier momento desde «Mi cuenta» en la plataforma o desde <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">myaccount.google.com/permissions</a>.</li>
      </ul>

      <h2>Cambios a este aviso</h2>
      <p>Cualquier cambio se publicará en esta misma página y se avisará dentro de la plataforma la próxima vez que usted entre.</p>
      <p className="legal-m"><a href="/terminos">Términos de uso</a> · <a href="/entrar">Entrar a la plataforma</a></p>
    </main>
  );
}
