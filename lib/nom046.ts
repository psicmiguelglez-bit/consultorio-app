'use client';
/** Formatos de la NOM-046-SSA2-2005 (violencia familiar, sexual y contra las mujeres), para imprimir en blanco y negro:
 *  1. Aviso al Ministerio Público (Apéndice Informativo 1) + constancia de información a la persona usuaria (6.5.4).
 *  2. Registro de atención en casos de violencia familiar o sexual (variables del Apéndice Informativo 2, punto 7.2).
 *  Se llenan con los datos del consultorio y del paciente; lo clínico se escribe a mano. */
import { cons, logoImg } from '@/lib/marca';
import type { PacienteDoc } from '@/lib/documentos';
import { edadDe } from '@/lib/opciones';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const v = (s: unknown, w = 160) => (s ? '<span class="dato">' + esc(s) + '</span>' : '<span class="linea" style="width:' + w + 'px"></span>');
const lineas = (n: number) => Array.from({ length: n }, () => '<div class="renglon"></div>').join('');
const chk = (t: string) => '<span class="op"><span class="chk"></span>' + t + '</span>';
const firma = (quien: string, sub = '') => '<div class="firma"><div class="ln"></div><b>' + quien + '</b>' + (sub ? '<br><small>' + sub + '</small>' : '') + '</div>';

const CSS = '@page{size:letter;margin:11mm 13mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;font-size:9.4pt;line-height:1.35;color:#000;margin:0}' +
  '.doc{page-break-after:always;break-after:page}.doc:last-child{page-break-after:auto}' +
  '.enc{position:relative;text-align:center;border-bottom:2px solid #000;padding-bottom:4px;margin-bottom:6px;min-height:46px}.enc .logo{position:absolute;left:0;top:0;height:44px}' +
  '.cen{font-weight:bold;font-size:10pt;letter-spacing:.4px}.dir{font-size:7.6pt}h1{font-size:12pt;margin:5px 0 1px}.sub{font-size:7.8pt;font-style:italic}' +
  'h2{font-size:9.4pt;margin:7px 0 2px;padding:2px 4px;background:#e6e6e6;border:1px solid #999}p{margin:0 0 4px;text-align:justify}' +
  'table.f{width:100%;border-collapse:collapse;margin:2px 0}table.f td{padding:3px 4px;vertical-align:bottom;border-bottom:1px solid #bbb}table.f td.l{width:28%;font-size:8.4pt;color:#222}' +
  '.linea{display:inline-block;border-bottom:1px solid #000;height:11px;vertical-align:bottom}.dato{padding:0 2px;font-weight:bold}' +
  '.renglon{border-bottom:1px solid #000;height:17px}.op{display:inline-block;margin:2px 14px 2px 0}' +
  '.chk{display:inline-block;width:10px;height:10px;border:1px solid #000;margin-right:4px;vertical-align:-1px}' +
  '.nota{border:1px solid #000;padding:5px 8px;margin:6px 0;font-size:8.4pt}' +
  '.firmas{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px 18px;margin-top:8px;break-inside:avoid}.firmas.dos{grid-template-columns:1fr 1fr}' +
  '.firma{text-align:center;font-size:7.8pt;line-height:1.2}.firma .ln{border-top:1px solid #000;margin:34px 0 2px}';

function base(p: PacienteDoc) {
  const c = cons(); const d = p.datos || {};
  const e = edadDe(p.fecha_nacimiento);
  const hoy = new Date().toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const sexo = /fem/i.test(d.genero || '') ? 'F' : /masc/i.test(d.genero || '') ? 'M' : '';
  const enc = (titulo: string, sub: string) => '<div class="enc">' + logoImg() + '<div class="cen">' + esc(c.nombre).toUpperCase() + '</div><div class="dir">' +
    esc([c.domicilio, c.telefono ? 'Tel. ' + c.telefono : ''].filter(Boolean).join(' · ')) + '</div><h1>' + titulo + '</h1><div class="sub">' + sub + '</div></div>';
  return { c, d, e, hoy, sexo, enc, nna: e != null && e < 18 };
}

export function avisoMPHTML(p: PacienteDoc, psicologo: string) {
  const { c, d, e, hoy, sexo, enc, nna } = base(p);
  let h = '<div class="doc">' + enc('AVISO AL MINISTERIO PÚBLICO', 'NOM-046-SSA2-2005 · Apéndice Informativo 1 · Confidencial');
  h += '<h2>Establecimiento</h2><table class="f">' +
    '<tr><td class="l">Nombre, razón o denominación social</td><td colspan="3">' + v(c.nombre, 300) + '</td></tr>' +
    '<tr><td class="l">Domicilio</td><td colspan="3">' + v(c.domicilio, 300) + '</td></tr>' +
    '<tr><td class="l">Folio</td><td>' + v('', 90) + '</td><td class="l">Servicio</td><td>Psicología</td></tr>' +
    '<tr><td class="l">Municipio · Localidad · C.P.</td><td colspan="3">' + v('', 300) + '</td></tr>' +
    '<tr><td class="l">Entidad federativa</td><td>' + v('', 140) + '</td><td class="l">Fecha de elaboración</td><td>' + v(hoy, 100) + '</td></tr></table>';
  h += '<h2>Persona usuaria o afectada por violencia</h2><table class="f">' +
    '<tr><td class="l">Nombre(s) y apellidos</td><td colspan="3">' + v(p.nombre_completo, 300) + '</td></tr>' +
    '<tr><td class="l">Edad</td><td>' + v(e != null ? e + ' años' : '', 70) + '</td><td class="l">Sexo</td><td>' + (sexo ? '<b>' + sexo + '</b>' : chk('M') + chk('F')) + '</td></tr>' +
    '<tr><td class="l">Domicilio (calle, número, colonia)</td><td colspan="3">' + v(d.domicilio, 300) + '</td></tr>' +
    '<tr><td class="l">Localidad · Municipio · Entidad</td><td colspan="3">' + v('', 300) + '</td></tr>' +
    '<tr><td class="l">Fecha de atención</td><td>' + v('', 100) + '</td><td class="l">Hora de recepción</td><td>' + v('', 50) + ' : ' + v('', 40) + ' h</td></tr></table>';
  h += '<h2>Situaciones que se deben asentar</h2><p>' +
    chk('Niña, niño o adolescente' + (nna ? ' <b>(sí, por su edad)</b>' : '') + ': avisar además a la Procuraduría de Protección (6.5.5)') + '<br>' +
    chk('Persona con discapacidad mental para decidir (6.5.2)') + '<br>' +
    chk('Lesiones que ponen en peligro la vida, causan daño o incapacidad, o hacen riesgoso el traslado: aviso inmediato (6.5.3)') + '</p>';
  h += '<h2>Motivo de la atención</h2>' + lineas(2);
  h += '<h2>Diagnóstico(s)</h2>' + lineas(2);
  h += '<h2>Evolución, acto notificado y reporte de lesiones o daños (descripción técnica de lo dicho por la persona y de su estado físico y mental)</h2>' + lineas(5);
  h += '<h2>Plan</h2><p>' + chk('Farmacoterapia') + chk('Exámenes de laboratorio y gabinete') + chk('Canalización / referencia') + chk('Atención psicológica') + '</p>' + lineas(1);
  h += '<h2>Seguimiento del caso</h2><p>' + chk('Trabajo social') + chk('Psicología') + chk('Medicina preventiva') + chk('Asistencia social') + '</p>';
  h += '<h2>Pronóstico</h2>' + lineas(1);
  h += '<h2>Notificación</h2><table class="f">' +
    '<tr><td class="l">Fecha de notificación</td><td>' + v('', 110) + '</td><td class="l">Agencia del Ministerio Público</td><td>' + v('', 170) + '</td></tr>' +
    '<tr><td class="l">Nombre y cargo de quien recibe</td><td colspan="3">' + v('', 300) + '</td></tr></table>';
  h += '<div class="firmas">' + firma(psicologo ? esc(psicologo) : 'Psicólogo(a) que atendió', 'Elaboró · nombre, firma y cédula profesional') +
    firma(c.responsable ? esc(c.responsable) : 'Responsable del establecimiento', 'Da el aviso (6.5.2) · nombre y firma') + firma('Recibió en el Ministerio Público', 'Nombre, cargo, firma y sello') + '</div>';
  h += '<div class="nota">El aviso lo da la persona responsable del establecimiento, no el profesional tratante. Una copia de este aviso queda en el expediente clínico (6.5.2). La información es técnica y descriptiva de lo dicho por la persona usuaria y de su estado de salud física y mental.</div></div>';

  // Constancia 6.5.4
  h += '<div class="doc">' + enc('CONSTANCIA DE INFORMACIÓN A LA PERSONA USUARIA', 'NOM-046-SSA2-2005 · punto 6.5.4');
  h += '<table class="f"><tr><td class="l">Persona usuaria</td><td>' + v(p.nombre_completo, 300) + '</td></tr>' +
    '<tr><td class="l">Representante legal (si aplica)</td><td>' + v(nna ? (d.tutor_legal || d.madre_nombre || d.padre_nombre || '') : '', 300) + '</td></tr>' +
    '<tr><td class="l">Fecha</td><td>' + v(hoy, 110) + '</td></tr></table>';
  h += '<p style="margin-top:10px">Se me informó que, por la situación de violencia detectada durante la atención, el establecimiento dará aviso al Ministerio Público, y que la información contenida en ese aviso y en el expediente clínico <b>puede ser utilizada en el proceso penal</b> por el Ministerio Público o por quien tenga facultades para ello.</p>' +
    '<p>Se me informó también que, si los hechos no son de los que se persiguen de oficio, puedo presentar mi denuncia ante el Ministerio Público si así lo decido (6.5.6), y que tengo derecho a recibir atención psicológica y a ser referida(o) a los servicios que necesite.</p>' +
    '<p style="font-size:8.4pt">La persona representante no puede ser la probable persona agresora ni alguien con conflicto de intereses (6.5.4).</p>';
  h += '<div class="firmas">' + firma('Persona usuaria', 'Nombre y firma') + firma('Representante legal (si aplica)', 'Nombre, firma y parentesco') + firma(psicologo ? esc(psicologo) : 'Psicólogo(a)', 'Informó · nombre, firma y cédula profesional') + '</div></div>';
  return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Aviso al Ministerio Público · NOM-046</title><style>' + CSS + '</style></head><body>' + h + '</body></html>';
}

export function registroViolenciaHTML(p: PacienteDoc, psicologo: string) {
  const { c, d, e, hoy, sexo, enc } = base(p);
  let h = '<div class="doc">' + enc('REGISTRO DE ATENCIÓN EN CASOS DE VIOLENCIA FAMILIAR O SEXUAL', 'NOM-046-SSA2-2005 · punto 7.2 · variables del Apéndice Informativo 2 · Confidencial');
  h += '<h2>Unidad</h2><table class="f"><tr><td class="l">Establecimiento</td><td>' + v(c.nombre, 260) + '</td><td class="l">Folio</td><td>' + v('', 90) + '</td></tr></table>';
  h += '<h2>Persona afectada</h2><table class="f">' +
    '<tr><td class="l">Nombre</td><td colspan="3">' + v(p.nombre_completo, 300) + '</td></tr>' +
    '<tr><td class="l">CURP</td><td>' + v(d.curp, 160) + '</td><td class="l">Edad · Sexo</td><td>' + v(e != null ? e + ' años' : '', 60) + ' &nbsp; ' + (sexo ? '<b>' + sexo + '</b>' : chk('M') + chk('F')) + '</td></tr>' +
    '<tr><td class="l">Domicilio</td><td colspan="3">' + v(d.domicilio, 300) + '</td></tr></table>' +
    '<p>' + chk('Está embarazada') + chk('Discapacidad: ' + '<span class="linea" style="width:120px"></span>') + chk('Derechohabiencia: ' + '<span class="linea" style="width:120px"></span>') + '</p>';
  h += '<h2>Evento más reciente</h2><table class="f">' +
    '<tr><td class="l">Fecha en que ocurrió</td><td>' + v('', 110) + '</td><td class="l">Día de la semana · ¿festivo?</td><td>' + v('', 120) + '</td></tr></table>' +
    '<p><b>Tipo de violencia:</b> ' + chk('Física') + chk('Psicológica') + chk('Sexual') + chk('Económica / patrimonial') + chk('Abandono / negligencia') + '</p>' +
    '<p><b>Prevalencia:</b> ' + chk('Primera vez') + chk('Repetida') + ' &nbsp; <b>Sitio:</b> ' + chk('Vivienda') + chk('Escuela') + chk('Vía pública') + chk('Trabajo') + chk('Otro') + '</p>' +
    '<p><b>Consecuencia:</b></p>' + lineas(1) + '<p><b>Agente y parte del cuerpo afectada (si aplica):</b></p>' + lineas(1);
  h += '<h2>Probable persona agresora</h2><table class="f"><tr><td class="l">Edad</td><td>' + v('', 60) + '</td><td class="l">Sexo</td><td>' + chk('M') + chk('F') + '</td></tr>' +
    '<tr><td class="l">Parentesco o relación con la persona afectada</td><td colspan="3">' + v('', 260) + '</td></tr></table>';
  h += '<h2>Atención</h2><table class="f"><tr><td class="l">Fecha de atención</td><td>' + v(hoy, 100) + '</td><td class="l">Servicio</td><td>Psicología</td></tr></table>' +
    '<p><b>Atenciones otorgadas:</b> ' + chk('Psicológica') + chk('Consejería') + chk('Referencia') + chk('Aviso al Ministerio Público') + chk('Otra') + '</p>' +
    '<p><b>Destino después de la atención:</b> ' + chk('Domicilio') + chk('Refugio') + chk('Otra unidad de salud') + chk('Ministerio Público') + chk('Otro') + '</p>';
  h += '<h2>Notificación</h2><table class="f"><tr><td class="l">Fecha</td><td>' + v('', 110) + '</td><td class="l">Notificante</td><td>' + v(psicologo, 200) + '</td></tr></table>';
  h += '<div class="firmas dos">' + firma(psicologo ? esc(psicologo) : 'Notificante', 'Nombre, firma y cédula profesional') + firma(c.responsable ? esc(c.responsable) : 'Responsable del establecimiento', 'Nombre y firma') + '</div>';
  h += '<div class="nota">Cada probable caso de violencia familiar o sexual se registra en este formato o en uno propio que contenga estas variables (7.2). Además, los casos probables nuevos se notifican en el formato de vigilancia epidemiológica que corresponda. Una copia queda en el expediente clínico.</div></div>';
  return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Registro de atención · NOM-046</title><style>' + CSS + '</style></head><body>' + h + '</body></html>';
}
