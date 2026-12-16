'use client';
// PDF de las notas de sesión y del resumen de alta, y su envío al Drive del psicólogo
import { crearPDF } from './pdf';
import { fechaCorta, edadDe } from './opciones';
import { estadoDrive, subirArchivo, nombreArchivo, mensajeDrive } from './drive';
import { fechaHoraDe, type Nota, type Adenda } from './expediente';
import type { Alta } from './altas';

export type PacPDF = { id: string; codigo: string; nombre_completo: string; fecha_nacimiento?: string | null; fecha_ingreso?: string | null };
const num2 = (n: number | null | undefined) => (n == null ? '' : String(n).padStart(2, '0'));

export function nombreNota(n: Nota) {
  return nombreArchivo(n.fecha, 'Sesión ' + (num2(n.numero) || 's-n'), n.tipo === 'SOAP' ? 'Nota SOAP' : 'Nota de evolución');
}
export function pdfNota(n: Nota, p: PacPDF, psicologo: string, cedula?: string | null, adendas: Adenda[] = []) {
  const edad = edadDe(p.fecha_nacimiento || null);
  const soap = n.tipo === 'SOAP';
  return crearPDF({
    titulo: soap ? 'Nota de sesión (SOAP)' : 'Nota de evolución',
    filas: [
      ['Paciente', p.nombre_completo], ['ID', p.codigo], ['Edad', edad != null ? edad + ' años' : ''],
      ['Fecha de sesión', fechaCorta(n.fecha)], ['Número de sesión', n.numero ?? ''],
      ['Registrada', fechaHoraDe(n.creado_en)], ['Elaboró', n.autor || psicologo],
      ...(n.pruebas ? [['Pruebas aplicadas', n.pruebas] as [string, string]] : []),
    ],
    secciones: (soap
      ? [{ t: 'S - Subjetivo', texto: n.subjetivo }, { t: 'O - Objetivo', texto: n.objetivo }, { t: 'A - Análisis', texto: n.analisis }, { t: 'P - Plan', texto: n.plan }]
      : [{ t: 'Temas tratados', texto: n.temas }, { t: 'Intervención realizada', texto: n.intervencion }, { t: 'Cambios observados', texto: n.cambios }, { t: 'Tareas asignadas', texto: n.tareas },
        ...(n.observaciones ? [{ t: 'Observaciones adicionales', texto: n.observaciones }] : [])]).concat(
        adendas.map((a) => ({ t: 'Adenda · ' + fechaHoraDe(a.creado_en) + ' · ' + (a.autor || ''), texto: a.texto }))),
    firma: n.autor || psicologo,
    cedula: n.autor_cedula ?? cedula ?? null,
  });
}

export function nombreAlta(a: Alta) { return nombreArchivo(a.fecha_alta, 'Alta', 'Resumen'); }
export function pdfAlta(a: Alta, p: PacPDF, psicologo: string, cedula?: string | null) {
  return crearPDF({
    titulo: 'Hoja de egreso',
    filas: [
      ['Paciente', p.nombre_completo], ['ID', p.codigo], ['Fecha de ingreso', fechaCorta(p.fecha_ingreso || null)], ['Fecha de alta', fechaCorta(a.fecha_alta)],
      ['Sesiones realizadas', a.sesiones + (a.primera_sesion ? ` (del ${fechaCorta(a.primera_sesion)} al ${fechaCorta(a.ultima_sesion)})` : '')],
      ['Motivo del egreso', a.motivo === 'Otro' ? a.motivo_otro : a.motivo], ['Estado al egreso', a.estado_al_alta],
      ['Diagnóstico final', a.diagnostico_final || null], ['Código CIE-11', a.codigo_cie11 || null], ['Pronóstico', a.pronostico || null],
      ['Seguimiento', a.seguimiento ? fechaCorta(a.fecha_seguimiento) + ' · ' + (a.tipo_seguimiento || '') : 'No programado'],
    ],
    secciones: [...(a.resumen_evolucion ? [{ t: 'Resumen de la evolución y del tratamiento', texto: a.resumen_evolucion }] : []), { t: 'Comentarios del psicólogo', texto: a.comentarios }, ...(a.recomendaciones ? [{ t: 'Recomendaciones', texto: a.recomendaciones }] : [])],
    firma: psicologo,
    cedula: cedula ?? null,
  });
}

/**
 * Si el Drive del psicólogo está conectado, genera y sube el PDF.
 * Devuelve un mensaje corto para mostrar (o '' si no hay Drive conectado).
 */
export async function aDriveSiConectado(paciente_id: string, generar: () => Promise<Blob>, nombre: string, tipo: string): Promise<string> {
  try {
    const e = await estadoDrive();
    if (!e.configurado || !e.conectado) return '';
    const b = await generar();
    await subirArchivo(paciente_id, b, nombre, tipo);
    return 'PDF guardado en su Drive';
  } catch (e) {
    return '⚠ No se pudo guardar el PDF en Drive: ' + mensajeDrive(e);
  }
}
