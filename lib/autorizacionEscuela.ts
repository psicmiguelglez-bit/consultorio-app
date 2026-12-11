'use client';
/** Autorización del padre, madre o tutor para compartir con la escuela el seguimiento del alumno (portal de escuelas, SQL 20).
 *  Blanco y negro, hoja carta, con los datos del paciente ya puestos. */
import { cons, logoImg } from '@/lib/marca';
import type { PacienteDoc } from '@/lib/documentos';
import { datosDocumento } from '@/lib/documentos';
import { edadDe } from '@/lib/opciones';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const v = (s: unknown, w = 180) => (s ? '<span class="dato">' + esc(s) + '</span>' : '<span class="linea" style="width:' + w + 'px"></span>');
const chk = (t: string) => '<span class="op"><span class="chk"></span>' + t + '</span>';
const firma = (quien: string, sub = '') => '<div class="firma"><div class="ln"></div><b>' + quien + '</b>' + (sub ? '<br><small>' + sub + '</small>' : '') + '</div>';

const CSS = '@page{size:letter;margin:14mm 16mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;font-size:10pt;line-height:1.4;color:#000;margin:0}' +
  '.enc{position:relative;text-align:center;border-bottom:2px solid #000;padding-bottom:4px;margin-bottom:8px;min-height:46px}.enc .logo{position:absolute;left:0;top:0;height:44px}' +
  '.cen{font-weight:bold;font-size:10.5pt;letter-spacing:.4px}.dir{font-size:8pt}h1{font-size:12.5pt;margin:6px 0 0}' +
  'h2{font-size:10pt;margin:9px 0 3px;padding:2px 5px;background:#e6e6e6;border:1px solid #999}p{margin:0 0 5px;text-align:justify}ul{margin:2px 0 6px 18px;padding:0}li{margin-bottom:2px}' +
  'table.f{width:100%;border-collapse:collapse}table.f td{padding:4px;border-bottom:1px solid #bbb;vertical-align:bottom}table.f td.l{width:30%;font-size:9pt}' +
  '.linea{display:inline-block;border-bottom:1px solid #000;height:12px;vertical-align:bottom}.dato{font-weight:bold;padding:0 2px}' +
  '.op{display:inline-block;margin:3px 22px 3px 0}.chk{display:inline-block;width:11px;height:11px;border:1px solid #000;margin-right:5px;vertical-align:-1px}' +
  '.renglon{border-bottom:1px solid #000;height:20px}.nota{border:1px solid #000;padding:6px 9px;margin:8px 0;font-size:9pt}' +
  '.firmas{display:grid;grid-template-columns:1fr 1fr;gap:6px 28px;margin-top:14px;break-inside:avoid}.firma{text-align:center;font-size:8.5pt;line-height:1.25}.firma .ln{border-top:1px solid #000;margin:40px 0 3px}';

export function autorizacionEscuelaHTML(p: PacienteDoc, psicologo: string, escuela = '') {
  const c = cons(); const d = datosDocumento(p, psicologo);
  const e = edadDe(p.fecha_nacimiento);
  const adolescente = e != null && e >= 12 && e < 18;
  const nomEsc = escuela || d.escuela;
  const cuerpo =
    '<div class="enc">' + logoImg() + '<div class="cen">' + esc(c.nombre).toUpperCase() + '</div><div class="dir">' +
    esc([c.domicilio, c.telefono ? 'Tel. ' + c.telefono : ''].filter(Boolean).join(' · ')) + '</div>' +
    '<h1>AUTORIZACIÓN PARA COMPARTIR INFORMACIÓN CON LA ESCUELA</h1></div>' +
    '<table class="f"><tr><td class="l">Alumno(a)</td><td>' + v(d.nombre, 300) + '</td><td class="l" style="width:12%">ID</td><td>' + v(d.id, 110) + '</td></tr>' +
    '<tr><td class="l">Escuela</td><td>' + v(nomEsc, 300) + '</td><td class="l">Grado y grupo</td><td>' + v(d.grado, 80) + '</td></tr>' +
    '<tr><td class="l">Padre, madre o tutor</td><td>' + v(d.tutor, 300) + '</td><td class="l">Parentesco</td><td>' + v(d.parentesco, 90) + '</td></tr></table>' +
    '<h2>¿Para qué sirve?</h2>' +
    '<p>Para que la escuela y ' + esc(c.nombre) + ' trabajen en equipo y apoyen mejor a su hijo(a) en el salón. La escuela consulta la información en una plataforma en línea, cada persona con su propia cuenta y contraseña.</p>' +
    '<h2>Qué SÍ se comparte</h2><ul>' +
    '<li>Con <b>orientación o dirección</b> de la escuela: la fecha en que inició la atención, cuántas citas ha asistido y si sigue en proceso, ya terminó o dejó de asistir.</li>' +
    '<li>Con los <b>maestros que el psicólogo designe</b>: lo anterior, más comentarios y sugerencias prácticas para el salón (por ejemplo, dónde sentarlo o cómo darle las instrucciones).</li>' +
    '<li>Los maestros podrán escribir al psicólogo cómo ven a su hijo(a) en clase.</li></ul>' +
    '<h2>Qué NO se comparte</h2><ul>' +
    '<li>El expediente clínico, las notas de las sesiones, los resultados de pruebas ni los diagnósticos.</li>' +
    '<li>Información de la familia o lo que su hijo(a) platique en sesión.</li></ul>' +
    '<p>Si en algún momento conviene compartir algo más (por ejemplo, un informe), se le pedirá una autorización aparte.</p>' +
    '<h2>Sus derechos</h2>' +
    '<p>Esta autorización es <b>voluntaria</b>: si no la firma, la atención de su hijo(a) sigue igual. Puede <b>retirarla en cualquier momento</b> avisando al Centro; desde ese día la escuela deja de ver la información. Sus datos se tratan conforme a la ley de protección de datos personales y al aviso de privacidad del Centro.</p>' +
    '<h2>Decisión</h2>' +
    '<p>' + chk('<b>SÍ autorizo</b> compartir con la escuela lo descrito arriba') + '<br>' + chk('<b>NO autorizo</b>') + '</p>' +
    '<p>Maestros o personas de la escuela que prefiero que <b>no</b> tengan acceso (opcional):</p><div class="renglon"></div>' +
    (adolescente ? '<div class="nota"><b>Asentimiento del alumno(a):</b> me explicaron qué se compartirá con mi escuela y estoy de acuerdo. ' + chk('Sí') + chk('No') + '</div>' : '') +
    '<p style="margin-top:8px">Tijuana, B.C., a ' + v(d.fecha, 130) + '</p>' +
    '<div class="firmas">' + firma(esc(d.tutor || 'Padre, madre o tutor'), 'Nombre y firma del padre, madre o tutor') +
    firma(esc(psicologo || 'Psicólogo(a)'), 'Psicólogo(a) responsable') +
    (adolescente ? firma(esc(d.nombre), 'Alumno(a)') : '') + '</div>';
  return '<!doctype html><html><head><meta charset="utf-8"><title>Autorización escuela · ' + esc(d.nombre) + '</title><style>' + CSS + '</style></head><body>' + cuerpo + '</body></html>';
}
