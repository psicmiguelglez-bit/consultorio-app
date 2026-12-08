// @ts-nocheck
import { logoImg } from '@/lib/marca';
/* Textos de documentos tomados TAL CUAL del sistema actual (MejorasUI v8.57):
 * documentos de inicio de evaluación (niñas, niños y adolescentes), constancia para la escuela, psicoterapia (niñas, niños y adolescentes / adultos)
 * y terapia de pareja. Solo se cambió de dónde se toma el logo. */
var DOCS_CENTRO = { nombre: 'Consultorio', dom: '', tel: '', resp: '' };
/* Datos del consultorio que está usando la plataforma (los pone ConsDatos en la ventana) */
function docsCentro() { return (typeof window !== 'undefined' && window.DOCS_CENTRO) || DOCS_CENTRO; }

var DOCS_LOGO = '';

function docsLogoInit() { DOCS_LOGO = logoImg(); }

function docsEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function docsHTML(d, solo) {
  d = d || {};
  var L = function (v, w) { return v ? '<b class="dato">' + docsEsc(v) + '</b>' : '<span class="linea" style="min-width:' + (w || 180) + 'px"></span>'; };
  var C = docsCentro();
  docsLogoInit();
  var enc = function (titulo, sub) {
    return '<div class="enc">' + DOCS_LOGO + '<div class="cen">' + docsEsc(C.nombre).toUpperCase() + '</div><div class="dir">' + docsEsc(C.dom) + ' · Cel. ' + docsEsc(C.tel) + '</div>' +
      '<h1>' + titulo + '</h1>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div>' +
      '<table class="id"><tr><td>Paciente: ' + L(d.nombre, 260) + '</td><td>ID: ' + L(d.id, 120) + '</td></tr>' +
      '<tr><td>Fecha de nacimiento: ' + L(d.fnac, 110) + ' &nbsp; Edad: ' + L(d.edad, 90) + '</td><td>Fecha: ' + L(d.fecha, 120) + '</td></tr></table>';
  };
  var firma = function (quien, sub) { return '<div class="firma"><div class="ln"></div><b>' + quien + '</b>' + (sub ? '<br><small>' + sub + '</small>' : '') + '</div>'; };
  var chk = '<span class="chk"></span>';
  var tutor = L(d.tutor, 260);

  var css = '@page{size:letter;margin:11mm 13mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;font-size:9.6pt;line-height:1.34;color:#111;margin:0}' +
    '.doc{page-break-after:always;break-after:page;page-break-inside:avoid}.doc:last-child{page-break-after:auto}' +
    '.enc{position:relative;text-align:center;border-bottom:2px solid #1f3b57;padding-bottom:4px;margin-bottom:5px;min-height:46px}.enc .logo{position:absolute;left:0;top:0;height:44px}.cen{font-weight:bold;font-size:10pt;color:#1f3b57;letter-spacing:.4px}' +
    '.dir{font-size:7.6pt;color:#444}h1{font-size:11.6pt;margin:5px 0 1px;color:#1f3b57}.sub{font-size:7.8pt;color:#555;font-style:italic}' +
    'h2{font-size:9.4pt;margin:5px 0 1px;color:#1f3b57}p{margin:0 0 3px;text-align:justify}ul{margin:1px 0 3px 16px;padding:0}li{margin-bottom:1px;text-align:justify}' +
    'table.id{width:100%;border-collapse:collapse;margin:2px 0 5px;font-size:8.8pt}table.id td{padding:2px 0;vertical-align:bottom}' +
    '.linea{display:inline-block;border-bottom:1px solid #000;height:11px;vertical-align:bottom}.dato{border-bottom:1px solid #000;padding:0 3px}' +
    '.chk{display:inline-block;width:10px;height:10px;border:1px solid #000;margin-right:4px;vertical-align:-1px}' +
    '.firmas{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px 18px;margin-top:6px;break-inside:avoid;page-break-inside:avoid}.firmas.dos{grid-template-columns:1fr 1fr}.firma{text-align:center;font-size:7.8pt;line-height:1.2}.firma .ln{border-top:1px solid #000;margin:30px 0 2px}' +
    '.caja{border:1px solid #888;border-radius:4px;padding:4px 8px;margin:4px 0;break-inside:avoid}' +
    '.carta{font-size:11pt;line-height:1.55}.carta p{margin:0 0 10px}.carta .der{text-align:right;margin:14px 0 18px}.carta .dest{text-align:left;margin-bottom:16px}' +
    '.carta .firma{font-size:9pt}.carta .firma .ln{margin-top:60px}.sello{width:120px;height:80px;border:1px dashed #999;color:#999;font-size:8pt;text-align:center;line-height:80px;margin:18px auto 0}';

  var h = '';
  // ─────────────── 1. CONSENTIMIENTO INFORMADO ───────────────
  h += '<section class="doc">' + enc('Carta de consentimiento informado para evaluación neuropsicológica y psicológica', 'Niña, niño o adolescente · NOM-004-SSA3-2012') +
    '<p>En Tijuana, Baja California, quien suscribe ' + tutor + ', en mi carácter de ' + L(d.parentesco, 120) + ' (madre, padre o tutor legal) del paciente arriba señalado, que cursa ' + L(d.escolar, 220) + ', declaro que el personal del ' + docsEsc(C.nombre) + ' me explicó en lenguaje claro lo siguiente:</p>' +
    '<h2>1. En qué consiste la evaluación</h2><p>Es un estudio para conocer cómo están el desarrollo, la atención, la memoria, el lenguaje, el aprendizaje, la conducta y las emociones de mi hijo(a), y para orientar el apoyo que necesita. Incluye entrevistas a la familia y a mi hijo(a), cuestionarios para la familia y, con mi autorización, para la escuela, pruebas psicológicas y neuropsicológicas estandarizadas y observación del juego y de la conducta. Se programan hasta nueve sesiones de 50 a 90 minutos cada una; el número incluye margen por si alguna sesión se retrasa o mi hijo(a) no está en condiciones de cooperar ese día.</p>' +
    '<h2>2. Beneficios y molestias posibles</h2><p>La evaluación no es invasiva ni utiliza medicamentos. Puede producir cansancio, aburrimiento, frustración ante tareas difíciles o malestar al hablar de temas personales; si ocurre, se harán pausas o se suspenderá la sesión. El beneficio esperado es contar con una explicación de las dificultades y recomendaciones para la familia y la escuela.</p>' +
    '<h2>3. Resultados</h2><p>Al terminar recibiré una sesión de devolución y un informe escrito. Entiendo que la evaluación puede confirmar, descartar o dejar pendiente un diagnóstico, y que en ocasiones se recomienda otra valoración (médica, de lenguaje, de audición, etc.). Los protocolos y materiales de las pruebas son material protegido y no se entregan; sí se entregan los resultados y su interpretación.</p>' +
    '<h2>4. Confidencialidad y sus límites</h2><p>Lo que se diga y los resultados son confidenciales y forman parte del expediente clínico, que se resguarda por al menos cinco años. Solo se comparte información con la escuela u otros profesionales con mi autorización por escrito. La confidencialidad tiene límites legales y éticos: el centro dará aviso a quien corresponda si existe riesgo para la vida o la integridad de mi hijo(a) o de otras personas, sospecha de maltrato, abuso o violencia (NOM-046-SSA2-2005), o requerimiento de una autoridad competente.</p>' +
    '<h2>5. Participación de mi hijo(a) y del personal</h2><p>A mi hijo(a) se le explicará con palabras sencillas qué haremos y se buscará su acuerdo. La evaluación la realiza o supervisa el psicólogo responsable; puede participar personal clínico del centro bajo su supervisión y con el mismo deber de confidencialidad.</p>' +
    '<h2>6. Mis derechos</h2><p>Puedo hacer preguntas en cualquier momento, pedir una segunda opinión y retirar este consentimiento cuando lo decida, sin que ello afecte la atención que se me brinde.</p>' +
    '<div class="caja">Habiendo comprendido lo anterior, <b>otorgo mi consentimiento</b> para que se realice la evaluación de mi hijo(a). ' + chk + 'Autorizo además, de ser necesario, la grabación de audio o video de alguna prueba con fines exclusivamente de calificación, que se destruirá al concluir.</div>' +
    '<div class="firmas">' + firma('Madre, padre o tutor', 'Nombre, firma e identificación') + firma('Segundo responsable (opcional)', 'Nombre y firma') +
    firma('Psicólogo(a) responsable', 'Nombre, firma y cédula profesional') + firma('Testigo 1', 'Nombre y firma') + firma('Testigo 2', 'Nombre y firma') +
    firma('Asentimiento de la niña, niño o adolescente', '«Me explicaron lo que vamos a hacer y quiero participar»') + '</div></section>';

  // ─────────────── 2. AVISO DE PRIVACIDAD INTEGRAL ───────────────
  h += '<section class="doc">' + enc('Aviso de privacidad integral', 'Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF 20/03/2025)') +
    '<h2>Responsable</h2><p>' + docsEsc(C.nombre) + ', con domicilio en ' + docsEsc(C.dom) + ' y teléfono ' + docsEsc(C.tel) + ', es responsable del tratamiento de los datos personales que usted proporcione sobre usted y sobre el menor a su cargo.</p>' +
    '<h2>Datos que recabamos</h2><p>De identificación y contacto de la niña, niño o adolescente y de sus padres o tutores; escolares; familiares y del desarrollo. También recabamos <b>datos personales sensibles</b>: estado de salud física y mental, antecedentes médicos y del desarrollo, resultados de pruebas psicológicas, diagnósticos y la información que se comparta durante las sesiones.</p>' +
    '<h2>Finalidades necesarias</h2><ul><li>Realizar la evaluación, el diagnóstico, el informe, la devolución y, en su caso, el tratamiento y seguimiento.</li><li>Integrar y resguardar el expediente clínico conforme a la NOM-004-SSA3-2012.</li><li>Contactarle para citas, recordatorios y entrega de resultados.</li><li>Emitir comprobantes y llevar el control administrativo de los servicios.</li></ul>' +
    '<h2>Finalidades adicionales (puede negarse sin que afecte la atención)</h2><p>' + chk + '<b>No acepto</b> que mis datos, <b>sin nombre ni datos que identifiquen a mi hijo(a)</b>, se usen con fines estadísticos, de investigación o de formación de profesionales.<br>' + chk + '<b>No acepto</b> recibir información sobre talleres y servicios del centro.</p>' +
    '<h2>Con quién compartimos sus datos</h2><p>No transferimos sus datos sin su consentimiento, salvo en los casos que permite o exige la ley (por ejemplo, requerimiento de autoridad competente o aviso por riesgo o violencia). La información solo se comparte con la escuela u otros profesionales si usted firma una autorización específica. Los datos se resguardan en expedientes físicos y en sistemas electrónicos de almacenamiento que operan por cuenta del centro con obligación de confidencialidad.</p>' +
    '<p>' + chk + '<b>Sí acepto</b> &nbsp; ' + chk + '<b>No acepto</b> &nbsp; que, cuando sea necesario para la atención de mi hijo(a), se compartan datos con los profesionales de salud que yo indique (médico, terapeuta de lenguaje, terapeuta ocupacional).</p>' +
    '<h2>Sus derechos</h2><p>Usted puede <b>acceder</b> a sus datos, <b>rectificarlos</b>, <b>cancelarlos</b> u <b>oponerse</b> a su uso (derechos ARCO), así como <b>revocar su consentimiento</b> o limitar el uso de sus datos, mediante solicitud por escrito entregada en el domicilio del centro, o solicitándola al teléfono ' + docsEsc(C.tel) + '. La solicitud debe incluir su nombre, el de la niña, niño o adolescente, copia de su identificación y la descripción de lo que pide; le responderemos en los plazos que establece la ley. La cancelación de datos del expediente clínico está sujeta al plazo mínimo de conservación de la NOM-004-SSA3-2012. Si considera que su derecho fue vulnerado, puede acudir a la Secretaría Anticorrupción y Buen Gobierno.</p>' +
    '<h2>Cambios a este aviso</h2><p>Cualquier cambio se le comunicará en la recepción del centro o al entregarle sus documentos. Última actualización: noviembre de 2026.</p>' +
    '<div class="caja"><b>Consentimiento expreso para datos sensibles.</b> He leído este aviso de privacidad y <b>otorgo mi consentimiento expreso y por escrito</b> para el tratamiento de los datos personales, incluidos los sensibles, de mi hijo(a) y míos, para las finalidades necesarias aquí descritas.</div>' +
    '<div class="firmas dos">' + firma('Madre, padre o tutor', 'Nombre y firma') + firma('Recibió por el centro', 'Nombre y firma') + '</div></section>';

  // ─────────────── 3. AUTORIZACIÓN PARA LA ESCUELA ───────────────
  h += '<section class="doc">' + enc('Autorización para intercambiar información con la escuela', 'Válida solo para lo marcado; puede revocarse por escrito en cualquier momento') +
    '<p>Yo, ' + tutor + ', ' + L(d.parentesco, 110) + ' del alumno(a) arriba señalado, autorizo al ' + docsEsc(C.nombre) + ' a intercambiar información con:</p>' +
    '<table class="id"><tr><td>Escuela: ' + L(d.escuela, 300) + '</td><td>Grado y grupo: ' + L(d.grado, 90) + '</td></tr>' +
    '<tr><td>CCT: <span class="linea" style="min-width:120px"></span> &nbsp; Turno: <span class="linea" style="min-width:80px"></span></td><td>Tel.: <span class="linea" style="min-width:110px"></span></td></tr>' +
    '<tr><td colspan="2">Personas autorizadas: ' + chk + 'Maestro(a) de grupo ' + chk + 'Director(a) ' + chk + 'USAER / UDEEI ' + chk + 'Psicología escolar ' + chk + 'Otro: <span class="linea" style="min-width:120px"></span></td></tr></table>' +
    '<h2>Información que la escuela puede dar al centro</h2><p>' + chk + 'Cuestionarios o escalas para docentes &nbsp; ' + chk + 'Reportes de conducta y de desempeño &nbsp; ' + chk + 'Boletas y trabajos del alumno &nbsp; ' + chk + 'Entrevista o llamada con el personal docente</p>' +
    '<h2>Información que el centro puede dar a la escuela</h2><p>' + chk + '<b>Informe escolar</b>: resumen de la evaluación con las barreras para el aprendizaje y la participación y los ajustes razonables sugeridos<br>' + chk + 'Constancia de que el alumno está en evaluación o tratamiento<br>' + chk + 'Reunión o llamada para acordar apoyos en el aula<br>' + chk + 'Otro: <span class="linea" style="min-width:300px"></span></p>' +
    '<div class="caja"><b>No se entrega a la escuela</b>, salvo que yo lo indique por escrito: el informe clínico completo, la información familiar, los puntajes de las pruebas ni los datos médicos que no sean necesarios para apoyar al alumno.</div>' +
    '<h2>Finalidad</h2><p>Que la escuela conozca las necesidades del alumno y pueda aplicar ajustes razonables y apoyos en el marco de la educación inclusiva. La escuela se compromete a usar esta información solo para ese fin y a resguardarla de forma confidencial.</p>' +
    '<h2>Vigencia</h2><p>Esta autorización es válida hasta ' + chk + 'el fin del ciclo escolar ' + L(d.ciclo, 90) + ' &nbsp; ' + chk + 'la fecha: <span class="linea" style="min-width:110px"></span>, o hasta que la revoque por escrito.</p>' +
    '<div class="firmas dos">' + firma('Madre, padre o tutor', 'Nombre, firma y teléfono') + firma('Psicólogo(a) responsable', 'Nombre, firma y cédula profesional') +
    firma('Recibió por la escuela (opcional)', 'Nombre, cargo, firma y sello') + firma('Fecha de revocación (si aplica)', 'Firma del tutor') + '</div></section>';

  // ─────────────── 4. CONSTANCIA DE INICIO DE EVALUACIÓN (v8.30, para la escuela) ───────────────
  var cons = '<section class="doc carta"><div class="enc">' + DOCS_LOGO + '<div class="cen">' + docsEsc(C.nombre).toUpperCase() + '</div><div class="dir">' + docsEsc(C.dom) + ' · Cel. ' + docsEsc(C.tel) + '</div>' +
    '<h1>Constancia de inicio de evaluación neuropsicológica</h1></div>' +
    '<p class="der">Tijuana, Baja California, a ' + L(d.fecha, 120) + '</p>' +
    '<p class="dest"><b>' + (d.escuela ? docsEsc(d.escuela) : '<span class="linea" style="min-width:280px"></span>') + '</b><br>Orientación educativa<br>Presente</p>' +
    '<p>Por medio de la presente se hace constar que el(la) alumno(a) ' + L(d.nombre, 260) + (d.edad ? ', de ' + docsEsc(d.edad) : '') + ', que cursa ' + L(d.grado, 110) + ' en esta institución, fue dado(a) de alta en el ' + docsEsc(C.nombre) + ' el día ' + L(d.alta, 110) + ' y <b>ha comenzado su evaluación neuropsicológica</b>.</p>' +
    '<p>La evaluación consta de <b>entre 8 y 10 sesiones, con una frecuencia de una sesión por semana</b>. Al concluir, y solo con la autorización por escrito de los padres o tutores, se podrá entregar a la escuela un informe con las recomendaciones y los ajustes razonables sugeridos para apoyar al alumno.</p>' +
    '<p>Agradecemos las facilidades que puedan otorgarse para que el alumno asista a sus sesiones. Se extiende la presente a petición de los padres o tutores, para los fines que a ellos convengan.</p>' +
    '<p style="margin-top:10px">Atentamente</p>' +
    '<div class="firmas dos">' + firma(C.resp ? docsEsc(C.resp) : 'Psicólogo(a) responsable', 'Neuropsicólogo · Cédula profesional: ____________') + firma('Enterado(a): madre, padre o tutor', tutor.indexOf('linea') < 0 ? docsEsc(d.tutor) : 'Nombre y firma') + '</div>' +
    '<div class="sello">Sello del centro</div></section>';
  h = solo === 'constancia' ? cons : h + cons;

  return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>' + (solo === 'constancia' ? 'Constancia de inicio' : 'Documentos de inicio') + ' · ' + docsEsc(d.nombre || 'paciente') + '</title><style>' + css + '</style></head><body>' + h + '</body></html>';
}

function dtEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function dtFecha(x) {
  if (!x) return '';
  if (x instanceof Date) return ('0' + x.getDate()).slice(-2) + '/' + ('0' + (x.getMonth() + 1)).slice(-2) + '/' + x.getFullYear();
  var s = String(x), m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return m[3] + '/' + m[2] + '/' + m[1];
  var t = new Date(s); return isNaN(t) ? s : dtFecha(t);
}

function dtEdad(fn) {
  if (!fn) return null;
  var m = String(fn).match(/^(\d{4})-(\d{2})-(\d{2})/), a;
  if (m) a = new Date(+m[1], +m[2] - 1, +m[3]); else { var p = String(fn).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); a = p ? new Date(+p[3], +p[2] - 1, +p[1]) : new Date(fn); }
  if (isNaN(a)) return null;
  var h = new Date(), e = h.getFullYear() - a.getFullYear();
  if (h.getMonth() < a.getMonth() || (h.getMonth() === a.getMonth() && h.getDate() < a.getDate())) e--;
  return e >= 0 && e < 120 ? e : null;
}

function dtHTML(d, tipo) {
  d = d || {};
  var C = docsCentro();
  var menor = tipo === 'menor';
  var L = function (v, w) { return v ? '<b class="dato">' + dtEsc(v) + '</b>' : '<span class="linea" style="min-width:' + (w || 180) + 'px"></span>'; };
  var B = function (w) { return '<span class="linea" style="min-width:' + w + 'px"></span>'; };
  var chk = '<span class="chk"></span>';
  var enc = function (titulo, sub) {
    return '<div class="enc">' + (docsLogoInit(), DOCS_LOGO) + '<div class="cen">' + dtEsc(C.nombre).toUpperCase() + '</div><div class="dir">' + dtEsc(C.dom) + (C.tel ? ' · Tel. ' + dtEsc(C.tel) : '') + '</div>' +
      '<h1>' + titulo + '</h1>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div>' +
      '<table class="id"><tr><td>' + (menor ? 'Paciente (niña, niño o adolescente)' : 'Paciente') + ': ' + L(d.nombre, 260) + '</td><td>ID: ' + L(d.id, 110) + '</td></tr>' +
      '<tr><td>Fecha de nacimiento: ' + L(d.fnac, 100) + ' &nbsp; Edad: ' + L(d.edad, 70) + '</td><td>Fecha: ' + L(d.fecha, 110) + '</td></tr></table>';
  };
  var firma = function (quien, sub) { return '<div class="firma"><div class="ln"></div><b>' + quien + '</b>' + (sub ? '<br><small>' + sub + '</small>' : '') + '</div>'; };
  var tutor = L(d.tutor, 250), psic = L(d.psicologo, 230);

  var css = '@page{size:letter;margin:12mm 14mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;font-size:9.7pt;line-height:1.36;color:#000;margin:0}' +
    '.doc{page-break-after:always;break-after:page;page-break-inside:avoid}.doc:last-child{page-break-after:auto}' +
    '.enc{position:relative;text-align:center;border-bottom:1.5px solid #000;padding-bottom:4px;margin-bottom:6px;min-height:46px}.enc .logo{position:absolute;left:0;top:0;height:44px}.cen{font-weight:bold;font-size:10.5pt;letter-spacing:.3px}' +
    '.dir{font-size:7.8pt}h1{font-size:11.5pt;margin:6px 0 1px}.sub{font-size:7.8pt;font-style:italic}' +
    'h2{font-size:9.6pt;margin:6px 0 1px}p{margin:0 0 3px;text-align:justify}ul{margin:1px 0 3px 16px;padding:0}li{margin-bottom:1px;text-align:justify}' +
    'table.id{width:100%;border-collapse:collapse;margin:2px 0 6px;font-size:9pt}table.id td{padding:2px 0;vertical-align:bottom}' +
    '.linea{display:inline-block;border-bottom:1px solid #000;height:11px;vertical-align:bottom}.dato{border-bottom:1px solid #000;padding:0 3px}' +
    '.chk{display:inline-block;width:10px;height:10px;border:1px solid #000;margin-right:4px;vertical-align:-1px}' +
    '.firmas{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px 18px;margin-top:8px;break-inside:avoid;page-break-inside:avoid}.firmas.dos{grid-template-columns:1fr 1fr}' +
    '.firma{text-align:center;font-size:8pt;line-height:1.2}.firma .ln{border-top:1px solid #000;margin:32px 0 2px}' +
    '.caja{border:1px solid #000;padding:4px 8px;margin:5px 0;break-inside:avoid}';
  var h = '';

  // ─────────────── 1. AVISO DE PRIVACIDAD INTEGRAL ───────────────
  h += '<section class="doc">' + enc('Aviso de privacidad integral', 'Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF 20/03/2025)') +
    '<h2>Responsable</h2><p>' + dtEsc(C.nombre) + ', con domicilio en ' + dtEsc(C.dom) + (C.tel ? ' y teléfono ' + dtEsc(C.tel) : '') + ', es responsable del tratamiento de los datos personales que usted proporcione' + (menor ? ' sobre usted y sobre el menor a su cargo' : '') + '.</p>' +
    '<h2>Datos que recabamos</h2><p>' + (menor ? 'De identificación y contacto de la niña, niño o adolescente y de sus padres o tutores; escolares y familiares.' : 'De identificación y contacto; laborales o escolares; familiares y de contacto de emergencia.') +
    ' También recabamos <b>datos personales sensibles</b>: estado de salud física y mental, antecedentes médicos y psicológicos, medicamentos, la información que se comparte en las sesiones y las notas clínicas que se generan en ellas.</p>' +
    '<h2>Finalidades necesarias</h2><ul><li>Brindar el servicio de psicoterapia: entrevista inicial, plan de tratamiento, sesiones y seguimiento.</li><li>Integrar y resguardar el expediente clínico conforme a la NOM-004-SSA3-2012.</li><li>Contactarle para citas, cambios de horario y recordatorios.</li><li>Emitir comprobantes y llevar el control administrativo de los servicios.</li><li>Atender una situación de riesgo o emergencia' + (menor ? ' de mi hijo(a)' : '') + '.</li></ul>' +
    '<h2>Finalidades adicionales (puede negarse sin que afecte la atención)</h2><p>' + chk + '<b>No acepto</b> que mis datos, <b>sin nombre ni datos que ' + (menor ? 'identifiquen a mi hijo(a)' : 'me identifiquen') + '</b>, se usen con fines estadísticos, de investigación o de formación de profesionales.<br>' + chk + '<b>No acepto</b> recibir información sobre talleres y servicios del centro.</p>' +
    '<h2>Con quién compartimos sus datos</h2><p>No transferimos sus datos sin su consentimiento, salvo en los casos que permite o exige la ley (requerimiento de autoridad competente o aviso por riesgo o violencia). La información solo se comparte con ' + (menor ? 'la escuela u ' : '') + 'otras personas o profesionales si usted firma una autorización específica. Los datos se resguardan en expedientes físicos y en sistemas electrónicos que operan por cuenta del centro con obligación de confidencialidad.</p>' +
    '<h2>Sus derechos</h2><p>Usted puede <b>acceder</b> a sus datos, <b>rectificarlos</b>, <b>cancelarlos</b> u <b>oponerse</b> a su uso (derechos ARCO), así como <b>revocar su consentimiento</b> o limitar el uso de sus datos, mediante solicitud por escrito entregada en el domicilio del centro' + (C.tel ? ' o solicitándola al teléfono ' + dtEsc(C.tel) : '') + '. La solicitud debe incluir su nombre' + (menor ? ', el de la niña, niño o adolescente' : '') + ', copia de su identificación y la descripción de lo que pide; le responderemos en los plazos que establece la ley. La cancelación de datos del expediente clínico está sujeta al plazo mínimo de conservación de la NOM-004-SSA3-2012. Si considera que su derecho fue vulnerado, puede acudir a la Secretaría Anticorrupción y Buen Gobierno.</p>' +
    '<h2>Cambios a este aviso</h2><p>Cualquier cambio se le comunicará en la recepción del centro. Última actualización: noviembre de 2026.</p>' +
    '<div class="caja"><b>Consentimiento expreso para datos sensibles.</b> He leído este aviso de privacidad y <b>otorgo mi consentimiento expreso y por escrito</b> para el tratamiento de los datos personales, incluidos los sensibles, ' + (menor ? 'de mi hijo(a) y míos' : 'que proporciono') + ', para las finalidades necesarias aquí descritas.</div>' +
    '<div class="firmas dos">' + firma(menor ? 'Madre, padre o tutor' : 'Paciente', 'Nombre y firma') + firma('Recibió por el centro', 'Nombre y firma') + '</div></section>';

  // ─────────────── 2. CONSENTIMIENTO INFORMADO PARA PSICOTERAPIA ───────────────
  if (menor) {
    h += '<section class="doc">' + enc('Carta de consentimiento informado para psicoterapia', 'Niña, niño o adolescente · NOM-004-SSA3-2012') +
      '<p>En Tijuana, Baja California, quien suscribe ' + tutor + ', en mi carácter de ' + L(d.parentesco, 110) + ' (madre, padre o tutor legal) de la niña, niño o adolescente arriba señalado, declaro que tengo la patria potestad o la tutela de la niña, niño o adolescente y que el personal del centro me explicó en lenguaje claro lo siguiente:</p>' +
      '<h2>1. En qué consiste la psicoterapia</h2><p>Es un tratamiento psicológico para atender las dificultades emocionales, de conducta, familiares o escolares que motivan la consulta. Incluye una o dos entrevistas iniciales, la definición de objetivos y sesiones de aproximadamente 50 minutos, por lo general una vez por semana. La duración depende de la evolución y se revisa periódicamente con la familia. No es una evaluación neuropsicológica ni emite un diagnóstico neuropsicológico; si durante el tratamiento se considera necesario, se me propondrá por separado.</p>' +
      '<h2>2. Participación de la familia</h2><p>El avance depende en buena parte de la familia: me comprometo a llevar a mi hijo(a) puntualmente, a asistir a las sesiones o entrevistas con padres que se programen y a aplicar en casa las recomendaciones acordadas. Las cancelaciones se avisarán con anticipación, según las políticas del centro que se me explicaron.</p>' +
      '<h2>3. Beneficios y molestias posibles</h2><p>Se espera una mejoría en lo que motivó la consulta, aunque no puede garantizarse un resultado. Hablar de temas personales puede generar incomodidad o tristeza pasajeras, y en ocasiones la conducta empeora un poco antes de mejorar. Puedo comentar cualquier inquietud con el psicólogo.</p>' +
      '<h2>4. Confidencialidad de mi hijo(a) y sus límites</h2><p>Para que el tratamiento funcione, mi hijo(a) necesita un espacio de confianza. Por ello, a la familia se le informará el avance general y las recomendaciones, pero no el contenido detallado de lo que mi hijo(a) dice en sesión, salvo que él o ella esté de acuerdo. Se informará de inmediato a los padres o tutores, y en su caso a la autoridad correspondiente, cuando exista riesgo para la vida o la integridad de mi hijo(a) o de otras personas, sospecha de maltrato, abuso o violencia (NOM-046-SSA2-2005), o requerimiento de una autoridad competente. El expediente se resguarda por al menos cinco años.</p>' +
      '<h2>5. Emergencias</h2><p>El centro no presta servicio de urgencias. En una crisis acudiré al servicio de urgencias más cercano o llamaré al 911 o a la Línea de la Vida (800 911 2000).</p>' +
      '<h2>6. Mis derechos</h2><p>Puedo hacer preguntas en cualquier momento, pedir una segunda opinión, solicitar cambio de terapeuta y retirar este consentimiento cuando lo decida, sin que ello afecte la atención.</p>' +
      '<div class="caja">Habiendo comprendido lo anterior, <b>otorgo mi consentimiento</b> para que mi hijo(a) reciba psicoterapia con ' + psic + '.</div>' +
      '<div class="firmas">' + firma('Madre, padre o tutor', 'Nombre, firma e identificación') + firma('Segundo responsable (opcional)', 'Nombre y firma') + firma('Psicólogo(a) responsable', 'Nombre, firma y cédula profesional') +
      firma('Testigo 1', 'Nombre y firma') + firma('Testigo 2', 'Nombre y firma') + firma('Asentimiento de la niña, niño o adolescente', '«Me explicaron cómo será la terapia y quiero venir»') + '</div></section>';
  } else {
    h += '<section class="doc">' + enc('Carta de consentimiento informado para psicoterapia', 'NOM-004-SSA3-2012') +
      '<p>En Tijuana, Baja California, yo, ' + L(d.nombre, 250) + ', mayor de edad, declaro que el personal del centro me explicó en lenguaje claro lo siguiente:</p>' +
      '<h2>1. En qué consiste la psicoterapia</h2><p>Es un tratamiento psicológico para atender el malestar emocional, las dificultades de relación o las situaciones que motivan mi consulta. Incluye una o dos entrevistas iniciales, la definición de objetivos y sesiones de aproximadamente 50 minutos, por lo general una vez por semana. La duración depende de mi evolución y se revisa periódicamente conmigo. No es una evaluación neuropsicológica ni emite un diagnóstico neuropsicológico; si se considera necesario, se me propondrá por separado.</p>' +
      '<h2>2. Mi participación</h2><p>El avance depende en buena parte de mi participación: asistir con puntualidad, hablar con honestidad y llevar a cabo las tareas acordadas entre sesiones. Las cancelaciones se avisarán con anticipación, según las políticas del centro que se me explicaron.</p>' +
      '<h2>3. Beneficios y molestias posibles</h2><p>Se espera una mejoría en lo que motivó la consulta, aunque no puede garantizarse un resultado. Hablar de temas personales puede generar incomodidad, tristeza o ansiedad pasajeras. Puedo comentar cualquier inquietud con mi psicólogo(a). Si tomo medicamentos o estoy en tratamiento médico o psiquiátrico, lo informaré.</p>' +
      '<h2>4. Confidencialidad y sus límites</h2><p>Lo que digo en sesión y las notas clínicas son confidenciales y forman parte del expediente clínico, que se resguarda por al menos cinco años. No se comparte información con familiares, empleadores ni otras personas sin mi autorización por escrito. La confidencialidad tiene límites legales y éticos: el centro dará aviso a quien corresponda si existe riesgo grave para mi vida o la de otras personas, sospecha de maltrato o abuso de una niña, niño o adolescente o de una persona vulnerable (NOM-046-SSA2-2005), o requerimiento de una autoridad competente.</p>' +
      '<h2>5. Emergencias</h2><p>El centro no presta servicio de urgencias. En una crisis acudiré al servicio de urgencias más cercano o llamaré al 911 o a la Línea de la Vida (800 911 2000).</p>' +
      '<h2>6. Mis derechos</h2><p>Puedo hacer preguntas en cualquier momento, pedir una segunda opinión, solicitar cambio de terapeuta y terminar el tratamiento cuando lo decida, sin penalización.</p>' +
      '<div class="caja">Habiendo comprendido lo anterior, <b>otorgo mi consentimiento</b> para recibir psicoterapia con ' + psic + '.</div>' +
      '<div class="firmas">' + firma('Paciente', 'Nombre, firma e identificación') + firma('Psicólogo(a) responsable', 'Nombre, firma y cédula profesional') + firma('Testigo', 'Nombre y firma') + '</div></section>';
  }

  // ─────────────── 3. AUTORIZACIÓN ───────────────
  if (menor) {
    h += '<section class="doc">' + enc('Autorización para intercambiar información con la escuela', 'Válida solo para lo marcado; puede revocarse por escrito en cualquier momento') +
      '<p>Yo, ' + tutor + ', ' + L(d.parentesco, 100) + ' del alumno(a) arriba señalado, autorizo al ' + dtEsc(C.nombre) + ' a intercambiar información con:</p>' +
      '<table class="id"><tr><td>Escuela: ' + L(d.escuela, 290) + '</td><td>Grado y grupo: ' + L(d.grado, 90) + '</td></tr>' +
      '<tr><td>CCT: ' + B(120) + ' &nbsp; Turno: ' + L(d.turno, 80) + '</td><td>Tel.: ' + B(110) + '</td></tr>' +
      '<tr><td colspan="2">Personas autorizadas: ' + chk + 'Maestro(a) de grupo ' + chk + 'Director(a) ' + chk + 'USAER / UDEEI ' + chk + 'Orientación o psicología escolar ' + chk + 'Otro: ' + B(110) + '</td></tr></table>' +
      '<h2>Información que la escuela puede dar al centro</h2><p>' + chk + 'Reportes de conducta, convivencia y desempeño &nbsp; ' + chk + 'Observaciones del personal docente &nbsp; ' + chk + 'Entrevista o llamada con el personal docente</p>' +
      '<h2>Información que el centro puede dar a la escuela</h2><p>' + chk + 'Constancia de que el alumno asiste a psicoterapia (fechas y horario)<br>' + chk + 'Recomendaciones generales para apoyar al alumno en el aula<br>' + chk + 'Reunión o llamada para coordinar apoyos<br>' + chk + 'Otro: ' + B(300) + '</p>' +
      '<div class="caja"><b>No se entrega a la escuela</b>, salvo que yo lo indique por escrito: el contenido de las sesiones, la información familiar, las notas clínicas ni datos de salud que no sean necesarios para apoyar al alumno.</div>' +
      '<h2>Finalidad</h2><p>Coordinar el apoyo al alumno entre la familia, la escuela y el terapeuta. La escuela se compromete a usar esta información solo para ese fin y a resguardarla de forma confidencial.</p>' +
      '<h2>Vigencia</h2><p>Esta autorización es válida hasta ' + chk + 'el fin del ciclo escolar ' + L(d.ciclo, 90) + ' &nbsp; ' + chk + 'el fin del tratamiento &nbsp; ' + chk + 'la fecha: ' + B(110) + ', o hasta que la revoque por escrito.</p>' +
      '<div class="firmas dos">' + firma('Madre, padre o tutor', 'Nombre, firma y teléfono') + firma('Psicólogo(a) responsable', 'Nombre, firma y cédula profesional') +
      firma('Recibió por la escuela (opcional)', 'Nombre, cargo, firma y sello') + firma('Fecha de revocación (si aplica)', 'Firma del tutor') + '</div></section>';
  } else {
    h += '<section class="doc">' + enc('Autorización para compartir información con terceros', 'Válida solo para lo marcado; puede revocarse por escrito en cualquier momento') +
      '<p>Yo, ' + L(d.nombre, 250) + ', autorizo al ' + dtEsc(C.nombre) + ' a intercambiar información sobre mi tratamiento con la(s) persona(s) o institución(es) que marco a continuación:</p>' +
      '<p>' + chk + '<b>Médico o psiquiatra tratante:</b> ' + L(d.medico, 220) + ' &nbsp; Tel.: ' + B(110) + '</p>' +
      '<p>' + chk + '<b>Familiar o contacto de emergencia:</b> ' + L(d.contacto, 210) + ' &nbsp; Parentesco: ' + L(d.parentesco, 90) + '</p>' +
      '<p>' + chk + '<b>Escuela o universidad:</b> ' + B(320) + '</p>' +
      '<p>' + chk + '<b>Empleador o área de recursos humanos:</b> ' + B(260) + '</p>' +
      '<p>' + chk + '<b>Otro:</b> ' + B(300) + '</p>' +
      '<h2>Información que se puede compartir</h2><p>' + chk + 'Constancia de asistencia (fechas y horario) &nbsp; ' + chk + 'Asistencia y avance general del tratamiento<br>' + chk + 'Información necesaria para coordinar el tratamiento médico o psiquiátrico (síntomas, medicamentos, riesgos)<br>' + chk + 'Aviso al contacto de emergencia si estoy en riesgo &nbsp; ' + chk + 'Otro: ' + B(220) + '</p>' +
      '<div class="caja"><b>No se comparte</b>, salvo que yo lo indique por escrito: el contenido de las sesiones, las notas clínicas ni la información de mi vida personal y familiar que no sea necesaria para la finalidad marcada.</div>' +
      '<h2>Finalidad</h2><p>Coordinar mi atención y, en su caso, justificar mi asistencia. Quien reciba la información debe usarla solo para ese fin y resguardarla de forma confidencial.</p>' +
      '<h2>Vigencia</h2><p>Esta autorización es válida hasta ' + chk + 'el fin del tratamiento &nbsp; ' + chk + 'la fecha: ' + B(110) + ', o hasta que la revoque por escrito.</p>' +
      '<p>' + chk + 'No autorizo compartir información con terceros por ahora.</p>' +
      '<div class="firmas dos">' + firma('Paciente', 'Nombre y firma') + firma('Psicólogo(a) responsable', 'Nombre, firma y cédula profesional') + firma('Testigo (opcional)', 'Nombre y firma') + firma('Fecha de revocación (si aplica)', 'Firma del paciente') + '</div></section>';
  }
  return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Documentos de psicoterapia · ' + dtEsc(d.nombre || 'paciente') + '</title><style>' + css + '</style></head><body>' + h + '</body></html>';
}

function dpHTML(d1, d2) {
  d1 = d1 || {}; d2 = d2 || {};
  var C = docsCentro();
  var L = function (v, w) { return v ? '<b class="dato">' + dtEsc(v) + '</b>' : '<span class="linea" style="min-width:' + (w || 180) + 'px"></span>'; };
  var chk = '<span class="chk"></span>';
  var fecha = d1.fecha || dtFecha(new Date());
  var logo = (docsLogoInit(), DOCS_LOGO);
  var enc = function (titulo, sub) {
    return '<div class="enc">' + logo + '<div class="cen">' + dtEsc(C.nombre).toUpperCase() + '</div><div class="dir">' + dtEsc(C.dom) + (C.tel ? ' · Tel. ' + dtEsc(C.tel) : '') + '</div>' +
      '<h1>' + titulo + '</h1>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div>' +
      '<table class="id"><tr><td>Integrante 1: ' + L(d1.nombre, 240) + '</td><td>ID: ' + L(d1.id, 100) + '</td></tr>' +
      '<tr><td>Integrante 2: ' + L(d2.nombre, 240) + '</td><td>Fecha: ' + L(fecha, 100) + '</td></tr></table>';
  };
  var firma = function (quien, sub) { return '<div class="firma"><div class="ln"></div><b>' + quien + '</b>' + (sub ? '<br><small>' + sub + '</small>' : '') + '</div>'; };
  var css = '@page{size:letter;margin:12mm 14mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;font-size:9.3pt;line-height:1.32;color:#000;margin:0}' +
    '.doc{page-break-after:always;break-after:page}.doc:last-child{page-break-after:auto}' +
    '.enc{position:relative;text-align:center;border-bottom:1.5px solid #000;padding-bottom:4px;margin-bottom:6px;min-height:46px}.enc .logo{position:absolute;left:0;top:0;height:44px}.cen{font-weight:bold;font-size:10.5pt;letter-spacing:.3px}' +
    '.dir{font-size:7.8pt}h1{font-size:11.5pt;margin:6px 0 1px}.sub{font-size:7.8pt;font-style:italic}' +
    'h2{font-size:9.6pt;margin:6px 0 1px}p{margin:0 0 3px;text-align:justify}ul{margin:1px 0 3px 16px;padding:0}li{margin-bottom:1px;text-align:justify}' +
    'table.id{width:100%;border-collapse:collapse;margin:2px 0 6px;font-size:9pt}table.id td{padding:2px 0;vertical-align:bottom}' +
    '.linea{display:inline-block;border-bottom:1px solid #000;height:11px;vertical-align:bottom}.dato{border-bottom:1px solid #000;padding:0 3px}' +
    '.chk{display:inline-block;width:10px;height:10px;border:1px solid #000;margin-right:4px;vertical-align:-1px}' +
    '.firmas{display:grid;grid-template-columns:1fr 1fr;gap:4px 26px;margin-top:8px;break-inside:avoid;page-break-inside:avoid}.firmas.cuatro{grid-template-columns:repeat(4,1fr);gap:4px 14px}' +
    '.firma{text-align:center;font-size:8pt;line-height:1.2}.firma .ln{border-top:1px solid #000;margin:26px 0 2px}' +
    '.caja{border:1px solid #000;padding:4px 8px;margin:5px 0;break-inside:avoid}';
  var h = '';
  // 1. Aviso de privacidad
  h += '<section class="doc">' + enc('Aviso de privacidad integral · terapia de pareja', 'Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF 20/03/2025)') +
    '<h2>Responsable</h2><p>' + dtEsc(C.nombre) + ', con domicilio en ' + dtEsc(C.dom) + (C.tel ? ' y teléfono ' + dtEsc(C.tel) : '') + ', es responsable del tratamiento de los datos personales que ustedes proporcionen.</p>' +
    '<h2>Datos que recabamos</h2><p>De identificación y contacto de ambos integrantes; datos familiares y de la relación; contacto de emergencia. También recabamos <b>datos personales sensibles</b>: estado de salud física y mental, antecedentes médicos y psicológicos, información sobre la vida en pareja y familiar que se comparte en las sesiones, y las notas clínicas que se generan en ellas.</p>' +
    '<h2>Finalidades necesarias</h2><ul><li>Brindar el servicio de terapia de pareja: entrevista inicial, plan de trabajo, sesiones conjuntas o individuales y seguimiento.</li><li>Integrar y resguardar el expediente clínico conforme a la NOM-004-SSA3-2012.</li><li>Contactarles para citas, cambios de horario y recordatorios.</li><li>Emitir comprobantes y llevar el control administrativo.</li><li>Atender una situación de riesgo o emergencia.</li></ul>' +
    '<h2>Finalidades adicionales (pueden negarse sin que afecte la atención)</h2><p>' + chk + '<b>No aceptamos</b> que nuestros datos, <b>sin nombres ni datos que nos identifiquen</b>, se usen con fines estadísticos, de investigación o de formación de profesionales.<br>' + chk + '<b>No aceptamos</b> recibir información sobre talleres y servicios del centro.</p>' +
    '<h2>Con quién compartimos sus datos</h2><p>No transferimos sus datos sin su consentimiento, salvo en los casos que permite o exige la ley (requerimiento de autoridad competente o aviso por riesgo o violencia). Los datos se resguardan en expedientes físicos y en sistemas electrónicos que operan por cuenta del centro con obligación de confidencialidad.</p>' +
    '<h2>Sus derechos</h2><p>Cada integrante puede <b>acceder</b> a sus datos, <b>rectificarlos</b>, <b>cancelarlos</b> u <b>oponerse</b> a su uso (derechos ARCO), así como <b>revocar su consentimiento</b>, mediante solicitud por escrito entregada en el domicilio del centro. La cancelación de datos del expediente clínico está sujeta al plazo mínimo de conservación de la NOM-004-SSA3-2012.</p>' +
    '<h2>Cambios a este aviso</h2><p>Cualquier cambio se les comunicará en la recepción del centro. Última actualización: diciembre de 2026.</p>' +
    '<div class="caja"><b>Consentimiento expreso para datos sensibles.</b> Hemos leído este aviso de privacidad y cada uno <b>otorga su consentimiento expreso y por escrito</b> para el tratamiento de sus datos personales, incluidos los sensibles, para las finalidades necesarias aquí descritas.</div>' +
    '<div class="firmas">' + firma('Integrante 1', 'Nombre y firma') + firma('Integrante 2', 'Nombre y firma') + firma('Recibió por el centro', 'Nombre y firma') + '</div></section>';
  // 2. Consentimiento informado para terapia de pareja
  h += '<section class="doc">' + enc('Carta de consentimiento informado para terapia de pareja', 'NOM-004-SSA3-2012') +
    '<p>En Tijuana, Baja California, quienes suscribimos, mayores de edad, declaramos que el personal del centro nos explicó en lenguaje claro lo siguiente:</p>' +
    '<h2>1. En qué consiste la terapia de pareja</h2><p>Es un tratamiento psicológico centrado en la relación: la comunicación, los acuerdos, los conflictos y lo que motiva la consulta. Incluye una o dos entrevistas iniciales, la definición de objetivos en común y sesiones conjuntas de aproximadamente 50 a 60 minutos, por lo general una vez por semana. Cuando sea útil, el psicólogo puede proponer alguna sesión individual con cada integrante. La duración depende de la evolución y se revisa periódicamente con ambos.</p>' +
    '<h2>2. Nuestra participación</h2><p>El avance depende de la participación de ambos: asistir con puntualidad, hablar con honestidad y respeto, y llevar a cabo las tareas acordadas. Las cancelaciones se avisarán con anticipación, según las políticas del centro que se nos explicaron.</p>' +
    '<h2>3. Beneficios y molestias posibles</h2><p>Se espera una mejoría en la relación o una mayor claridad sobre ella, aunque no puede garantizarse un resultado: en algunos casos la terapia ayuda a la pareja a tomar la decisión de separarse de la mejor manera posible. Hablar de temas de la relación puede generar incomodidad, enojo o tristeza pasajeros.</p>' +
    '<h2>4. Información compartida entre los dos («sin secretos»)</h2><p>Lo que uno de nosotros comparta con el psicólogo en una sesión individual, una llamada o un mensaje podrá tratarse en las sesiones conjuntas cuando sea importante para el trabajo de pareja; el psicólogo no guardará secretos de uno frente al otro que afecten la terapia, y buscará la mejor manera de abordarlos.</p>' +
    '<h2>5. Confidencialidad y sus límites</h2><p>Lo que se dice en sesión y las notas clínicas son confidenciales y forman parte del expediente clínico, que se resguarda por al menos cinco años. No se comparte información con familiares u otras personas sin autorización por escrito de quien corresponda. La confidencialidad tiene límites legales y éticos: el centro dará aviso a quien corresponda si existe riesgo grave para la vida de alguno de nosotros o de otras personas, sospecha de maltrato o abuso de una niña, niño o adolescente o de una persona vulnerable (NOM-046-SSA2-2005), o requerimiento de una autoridad competente.</p>' +
    '<h2>6. Violencia en la relación</h2><p>Si en la relación existe violencia física, sexual, psicológica o económica, la prioridad será la seguridad. En ese caso el psicólogo puede suspender las sesiones conjuntas y recomendar atención individual o especializada, e informar sobre las instancias de apoyo.</p>' +
    '<h2>7. Procesos legales</h2><p>La terapia de pareja tiene un fin terapéutico, no pericial. Acordamos no solicitar al psicólogo informes, constancias ni testimonios para usarlos en procesos legales entre nosotros (divorcio, custodia u otros), salvo que lo ordene una autoridad competente.</p>' +
    '<h2>8. Emergencias</h2><p>El centro no presta servicio de urgencias. En una crisis acudiremos al servicio de urgencias más cercano o llamaremos al 911 o a la Línea de la Vida (800 911 2000).</p>' +
    '<h2>9. Nuestros derechos</h2><p>Podemos hacer preguntas en cualquier momento, pedir una segunda opinión, solicitar cambio de terapeuta y terminar el tratamiento cuando lo decidamos; cada uno puede retirar su consentimiento por escrito, lo que da por terminada la terapia de pareja.</p>' +
    '<div class="caja">Habiendo comprendido lo anterior, <b>otorgamos nuestro consentimiento</b> para recibir terapia de pareja con ' + L(d1.psicologo, 230) + '.</div>' +
    '<div class="firmas cuatro">' + firma('Integrante 1', 'Nombre, firma e identificación') + firma('Integrante 2', 'Nombre, firma e identificación') +
    firma('Psicólogo(a) responsable', 'Nombre, firma y cédula profesional') + firma('Testigo', 'Nombre y firma') + '</div></section>';
  return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Terapia de pareja · ' + dtEsc((d1.nombre || '') + (d2.nombre ? ' y ' + d2.nombre : '')) + '</title><style>' + css + '</style></head><body>' + h + '</body></html>';
}

export { DOCS_CENTRO, docsHTML, dtHTML, dpHTML, dtFecha, dtEdad };
