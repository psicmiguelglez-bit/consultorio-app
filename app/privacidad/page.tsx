export const metadata = { title: 'Aviso de privacidad · Plataforma del Centro Psicológico Aquí y Ahora' };

export default function Privacidad() {
  return (
    <main className="legal">
      <h1>Aviso de privacidad</h1>
      <p className="legal-m">Plataforma de gestión clínica · Centro Psicológico Aquí y Ahora A.C. · Última actualización: 7 de diciembre de 2026</p>

      <h2>1. Responsable</h2>
      <p>Centro Psicológico Aquí y Ahora A.C., con domicilio en C. 18 de Marzo 9502, Mariano Matamoros, 22206 Tijuana, Baja California, México, es responsable del tratamiento de los datos personales que se registran en esta plataforma, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.</p>
      <p>Cuando un psicólogo independiente usa la plataforma para su propio consultorio, ese psicólogo es el responsable de los datos de sus pacientes, y el Centro actúa solo como proveedor del servicio tecnológico.</p>

      <h2>2. Datos que se tratan</h2>
      <ul>
        <li>De los profesionales usuarios: nombre, correo electrónico y datos de acceso.</li>
        <li>De los pacientes: datos de identificación y contacto, datos escolares y familiares, citas, pagos y el expediente clínico (notas de sesión, historial, resultados de pruebas e informes). Estos últimos son datos personales sensibles y se tratan con medidas de seguridad reforzadas.</li>
      </ul>

      <h2>3. Para qué se usan</h2>
      <p>Únicamente para prestar el servicio clínico y administrativo: integrar y consultar el expediente, agendar citas, enviar recordatorios, llevar el registro de pagos y elaborar documentos clínicos. No se venden, no se usan con fines publicitarios y no se comparten con terceros, salvo obligación legal.</p>

      <h2>4. Uso de Google Drive (datos de usuario de Google)</h2>
      <p>Si el profesional decide conectar su cuenta de Google, la plataforma solicita únicamente el permiso <b>drive.file</b>, que solo permite ver y administrar los archivos y carpetas que la propia plataforma crea en su Google Drive (por ejemplo, la carpeta de cada paciente, los PDF de notas e informes, la hoja de pacientes y los respaldos). La plataforma no puede ver ni modificar ningún otro archivo de su Drive.</p>
      <ul>
        <li>Los archivos se guardan en el Drive del propio profesional: él es su dueño y puede borrarlos o compartirlos cuando quiera.</li>
        <li>El permiso de acceso se guarda cifrado y se usa solo para crear y actualizar esos archivos cuando el profesional lo solicita.</li>
        <li>Los datos obtenidos de Google no se transfieren a terceros, no se usan para publicidad y no se usan para entrenar modelos de inteligencia artificial.</li>
        <li>El uso de la información recibida de las API de Google cumple con la <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">Política de datos de usuario de los servicios de API de Google</a>, incluidos los requisitos de uso limitado.</li>
        <li>El profesional puede retirar el acceso en cualquier momento desde «Mi cuenta» en la plataforma o desde <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">myaccount.google.com/permissions</a>.</li>
      </ul>

      <h2>5. Seguridad</h2>
      <p>La información viaja cifrada (HTTPS) y se almacena en servidores con control de acceso por consultorio y por rol: cada consultorio solo ve sus datos, y dentro de un consultorio cada psicólogo solo ve a sus pacientes. Se lleva una bitácora de las acciones realizadas.</p>

      <h2>6. Derechos ARCO</h2>
      <p>Usted puede acceder, rectificar, cancelar u oponerse al tratamiento de sus datos, así como revocar su consentimiento, presentando su solicitud por escrito en el domicilio del responsable o a través de la página oficial del Centro en Facebook (facebook.com/centropsicaquiyahoraac). Si usted es paciente de un psicólogo independiente, dirija su solicitud a ese profesional.</p>

      <h2>7. Cambios a este aviso</h2>
      <p>Cualquier cambio se publicará en esta misma página.</p>
      <p className="legal-m"><a href="/terminos">Condiciones del servicio</a> · <a href="/entrar">Entrar a la plataforma</a></p>
    </main>
  );
}
