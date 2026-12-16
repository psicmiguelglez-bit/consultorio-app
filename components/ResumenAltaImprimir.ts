import { fechaCorta } from '@/lib/opciones';
import type { Alta } from '@/lib/altas';
import { cons, logoImg } from '@/lib/marca';

// Hoja en blanco y negro, formato convencional, con el logo del centro.
export function imprimirResumenAlta(a: Alta, nombre: string, codigo: string, ingreso: string | null, psicologo: string, cedula?: string | null) {
  const e = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
  const fila = (k: string, v: string) => `<tr><td class="k">${k}</td><td>${v || '—'}</td></tr>`;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Hoja de egreso</title><style>
@page{size:letter;margin:18mm}.pie{margin-top:16px;font-size:8.5pt;color:#333}body{font-family:Arial,Helvetica,sans-serif;color:#000;font-size:11.5pt;line-height:1.45}
.enc{text-align:center;border-bottom:1.5px solid #000;padding-bottom:8px;margin-bottom:14px}.enc img{height:52px;filter:grayscale(1)}
.cen{font-weight:700;font-size:12.5pt}h1{font-size:14pt;margin:8px 0 0;letter-spacing:.5px}
table{width:100%;border-collapse:collapse;margin:8px 0}td{border:1px solid #000;padding:5px 8px;vertical-align:top}td.k{width:34%;font-weight:700}
h2{font-size:11.5pt;margin:14px 0 4px;text-transform:uppercase}.caja{border:1px solid #000;padding:8px 10px;min-height:50px}
.firma{margin-top:60px;text-align:center}.firma .ln{border-top:1px solid #000;width:280px;margin:0 auto 4px}</style></head><body>
<div class="enc">${logoImg('l')}<div class="cen">${e(cons().nombre.toUpperCase())}</div><h1>HOJA DE EGRESO</h1></div>
<table>${fila('Paciente', e(nombre))}${fila('ID', e(codigo))}${fila('Fecha de ingreso', fechaCorta(ingreso))}${fila('Fecha de egreso', fechaCorta(a.fecha_alta))}
${fila('Sesiones realizadas', a.sesiones + (a.primera_sesion ? ` (del ${fechaCorta(a.primera_sesion)} al ${fechaCorta(a.ultima_sesion)})` : ''))}
${fila('Motivo del egreso', e(a.motivo === 'Otro' ? a.motivo_otro : a.motivo))}${fila('Estado al egreso', e(a.estado_al_alta))}
${fila('Diagnóstico final', e(a.diagnostico_final))}${fila('Código CIE-11', e(a.codigo_cie11))}${fila('Pronóstico', e(a.pronostico))}
${fila('Seguimiento', a.seguimiento ? fechaCorta(a.fecha_seguimiento) + ' · ' + e(a.tipo_seguimiento) : 'No programado')}</table>
${a.resumen_evolucion ? `<h2>Resumen de la evolución y del tratamiento</h2><div class="caja">${e(a.resumen_evolucion)}</div>` : ''}
<h2>Comentarios del psicólogo</h2><div class="caja">${e(a.comentarios) || '&nbsp;'}</div>
${a.recomendaciones ? `<h2>Recomendaciones</h2><div class="caja">${e(a.recomendaciones)}</div>` : ''}
<div class="firma"><div class="ln"></div><b>${e(psicologo)}</b><br><small>Psicólogo tratante${cedula ? ' · Cédula profesional ' + e(cedula) : ' · Cédula profesional: ______________'}</small></div>
${a.codigo_cie11 ? '<div class="pie">CIE-11 © Organización Mundial de la Salud (CC BY-ND 3.0 IGO).</div>' : ''}
<script>window.onload=function(){setTimeout(function(){window.print()},300)}</script></body></html>`;
  const w = window.open('', '_blank');
  if (w) { w.document.write(html); w.document.close(); }
}
