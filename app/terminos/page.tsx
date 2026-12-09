export const metadata = { title: 'Términos de uso · Brújula Clínica' };

export default function Terminos() {
  return (
    <main className="legal">
      <p className="legal-borrador">Versión en revisión. Estos términos están siendo revisados por un especialista y pueden cambiar antes de su versión definitiva.</p>
      <h1>Términos de uso</h1>
      <p className="legal-m">Brújula Clínica · Centro Psicológico Aquí y Ahora A.C. · Última actualización: 9 de diciembre de 2026</p>
      <p>Al crear su cuenta en Brújula Clínica, usted acepta estos términos. Si no está de acuerdo, no use la plataforma.</p>

      <h2>1. El servicio</h2>
      <p>Brújula Clínica es una plataforma en línea para administrar un consultorio psicológico: agenda, expediente clínico, documentos, cobros y la Ruta clínica de evaluación del neurodesarrollo. Se renta por mes o por año; no se vende ni se instala.</p>

      <h2>2. Su cuenta</h2>
      <ul>
        <li>Usted es responsable de su contraseña y de lo que se haga con su cuenta. No la comparta: invite a cada persona de su equipo con su propio usuario.</li>
        <li>Usted decide qué permisos da a cada persona (administración, psicólogo o recepción) y responde por el uso que hagan de la plataforma.</li>
      </ul>

      <h2>3. Prueba, precio y pagos</h2>
      <table className="legal-t">
        <tbody>
          <tr><td>Prueba</td><td>7 días gratis, con todas las funciones y sin tarjeta</td></tr>
          <tr><td>Precio mensual</td><td>$300 MXN por psicólogo (administrador y psicólogos; recepción no paga)</td></tr>
          <tr><td>Precio anual</td><td>12 meses por el precio de 10: $3,000 MXN por psicólogo</td></tr>
          <tr><td>Formas de pago</td><td>Transferencia, depósito u OXXO</td></tr>
          <tr><td>Aviso de vencimiento</td><td>7 días antes, dentro de la plataforma</td></tr>
          <tr><td>Gracia</td><td>10 días después del vencimiento, con servicio completo</td></tr>
          <tr><td>Después de la gracia</td><td>Solo lectura hasta que se registre el pago; nada se borra</td></tr>
        </tbody>
      </table>
      <ul>
        <li>Los precios [INCLUYEN / NO INCLUYEN] IVA. [Cómo pedir factura, si aplica.]</li>
        <li>Un cambio de precio se avisa con al menos 30 días y aplica a partir del siguiente pago.</li>
        <li>[POLÍTICA DE REEMBOLSO.]</li>
      </ul>

      <h2>4. Uso permitido</h2>
      <ul>
        <li>La plataforma es para uso profesional de psicólogos y su personal.</li>
        <li>Usted es responsable de la información que captura, de contar con el consentimiento de sus pacientes y de cumplir las normas de su profesión, como la NOM-004-SSA3-2012.</li>
        <li>No está permitido usar la plataforma para fines ilícitos, intentar entrar a cuentas ajenas, copiar el programa o revenderlo.</li>
      </ul>

      <h2>5. Juicio clínico y pruebas</h2>
      <ul>
        <li>La Ruta clínica, las sugerencias, los cálculos y los formatos son apoyos. <b>Las decisiones diagnósticas y de tratamiento son siempre del psicólogo.</b></li>
        <li>La plataforma no incluye pruebas psicológicas con licencia. Cada psicólogo es responsable de adquirir, aplicar e interpretar sus propias pruebas.</li>
      </ul>

      <h2>6. Propiedad</h2>
      <ul>
        <li>El programa, la Ruta clínica, los textos, formatos y la marca Brújula Clínica son propiedad de Centro Psicológico Aquí y Ahora A.C.</li>
        <li>La información que usted captura es suya. Puede respaldarla en su Google Drive y pedir una copia completa cuando quiera.</li>
      </ul>

      <h2>7. Disponibilidad</h2>
      <ul>
        <li>Hacemos lo razonable para que la plataforma funcione todo el tiempo, pero puede haber interrupciones por mantenimiento o por fallas de los proveedores.</li>
        <li>Recomendamos usar el respaldo a Google Drive con regularidad.</li>
        <li>Las mejoras se publican sin costo adicional dentro de su plan.</li>
      </ul>

      <h2>8. Responsabilidad</h2>
      <p>La plataforma no responde por decisiones clínicas tomadas con su apoyo, ni por daños derivados de que el usuario comparta su contraseña o no respalde su información. [LÍMITE DE RESPONSABILIDAD.]</p>

      <h2>9. Cancelación</h2>
      <ul>
        <li>Usted puede cancelar en cualquier momento; el servicio sigue hasta el final del periodo pagado.</li>
        <li>Podemos suspender una cuenta que viole estos términos, avisando antes salvo en casos graves. Aun así, la información no se borra sin aviso y se le entrega si la pide.</li>
      </ul>

      <h2>10. Cambios y ley aplicable</h2>
      <ul>
        <li>Los cambios a estos términos se avisan dentro de la plataforma con al menos 30 días.</li>
        <li>Estos términos se rigen por las leyes de México. Para cualquier controversia, las partes se someten a los tribunales de Tijuana, Baja California.</li>
      </ul>
      <p className="legal-m"><a href="/privacidad">Aviso de privacidad</a> · <a href="/entrar">Entrar a la plataforma</a></p>
    </main>
  );
}
