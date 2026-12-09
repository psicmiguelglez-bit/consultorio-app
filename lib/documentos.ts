'use client';
import { dtFecha, dtEdad } from './documentos-legado';

export type PacienteDoc = {
  id: string; codigo: string; nombre_completo: string; fecha_nacimiento: string | null; fecha_ingreso: string | null;
  tipo_paciente: string | null; tipo_servicio: string | null; datos: Record<string, string> | null;
};

// Arma los datos que esperan los documentos del sistema actual, a partir de la ficha nueva
export function datosDocumento(p: PacienteDoc, psicologo: string) {
  const x = p.datos || {};
  const hoy = new Date();
  const e = dtEdad(p.fecha_nacimiento);
  let tutor = '', parentesco = '';
  if (x.tutor_legal) { tutor = x.tutor_legal; parentesco = 'Tutor legal'; }
  else if (x.madre_nombre) { tutor = x.madre_nombre; parentesco = 'Madre'; }
  else if (x.padre_nombre) { tutor = x.padre_nombre; parentesco = 'Padre'; }
  else if (x.emergencia_nombre) { tutor = x.emergencia_nombre; parentesco = x.emergencia_parentesco || ''; }
  const grado = [x.grado, x.grupo].filter(Boolean).join(' ');
  const y = hoy.getMonth() >= 7 ? hoy.getFullYear() : hoy.getFullYear() - 1;
  return {
    id: p.codigo, nombre: p.nombre_completo, fnac: dtFecha(p.fecha_nacimiento), edad: e === null ? '' : e + ' años', edadNum: e,
    fecha: dtFecha(hoy), tutor, parentesco, contacto: x.emergencia_nombre || tutor, medico: x.medico_tratante || '',
    escuela: x.escuela || '', grado, turno: x.turno || '', escolar: [grado, x.escuela].filter(Boolean).join(', '),
    ingreso: dtFecha(p.fecha_ingreso), ciclo: `${y}-${y + 1}`, psicologo, tipo: p.tipo_paciente || '', servicio: p.tipo_servicio || '',
    esposo: x.esposo_nombre || '', esposa: x.esposa_nombre || '',
  };
}

// Abre el documento en una ventana nueva y manda a imprimir (si el navegador bloquea ventanas, usa un marco oculto)
export function imprimirHTML(html: string) {
  const conImpresion = html.replace('</body>', '<script>window.onload=function(){setTimeout(function(){window.print()},350)}</script></body>');
  const w = window.open('', '_blank');
  if (w) { w.document.write(conImpresion); w.document.close(); return; }
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  const doc = f.contentWindow!.document;
  doc.open(); doc.write(html); doc.close();
  setTimeout(() => { f.contentWindow!.focus(); f.contentWindow!.print(); setTimeout(() => f.remove(), 2000); }, 500);
}
