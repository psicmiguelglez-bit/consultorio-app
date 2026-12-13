/** Recibos de pago (SQL 22): folio, cantidad con letra, datos para factura y texto para WhatsApp */

export type DatosFiscales = { rfc?: string; razon_social?: string; regimen?: string; cp?: string; uso_cfdi?: string; correo?: string; requiere?: boolean };
export type Recibo = {
  id: string; folio: number; pago_id: string; paciente_id: string; fecha: string; monto: number; metodo: string; concepto: string | null;
  recibi_de: string; paciente_nombre: string; datos_fiscales: DatosFiscales | null; cancelado: boolean; motivo_cancelacion: string | null; creado: string;
};

export const folioTxt = (n: number) => 'R-' + String(n).padStart(5, '0');

// Regímenes y usos del CFDI más comunes para pacientes (catálogo del SAT)
export const REGIMENES = [
  ['605', 'Sueldos y salarios'], ['612', 'Personas físicas con actividades empresariales y profesionales'], ['626', 'Régimen Simplificado de Confianza (RESICO)'],
  ['606', 'Arrendamiento'], ['616', 'Sin obligaciones fiscales'], ['601', 'General de ley personas morales'], ['603', 'Personas morales con fines no lucrativos'],
];
export const USOS_CFDI = [
  ['D01', 'Honorarios médicos, dentales y gastos hospitalarios (deducible)'], ['G03', 'Gastos en general'], ['S01', 'Sin efectos fiscales'], ['CP01', 'Pagos'],
];
export const nombreRegimen = (c?: string) => (REGIMENES.find((r) => r[0] === c) || [c || '', ''])[1] || '';
export const nombreUso = (c?: string) => (USOS_CFDI.find((r) => r[0] === c) || [c || '', ''])[1] || '';

export function rfcValido(rfc: string) {
  return /^([A-ZÑ&]{3,4})\d{6}([A-Z\d]{3})$/.test(rfc.trim().toUpperCase());
}
export function tieneFiscales(d?: DatosFiscales | null) {
  return !!(d && (d.rfc || d.razon_social));
}

// ── Cantidad con letra (estilo de recibo mexicano: «QUINIENTOS PESOS 00/100 M.N.») ──
const U = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE',
  'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE', 'VEINTE', 'VEINTIÚN', 'VEINTIDÓS', 'VEINTITRÉS', 'VEINTICUATRO', 'VEINTICINCO',
  'VEINTISÉIS', 'VEINTISIETE', 'VEINTIOCHO', 'VEINTINUEVE'];
const D = ['', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
const C = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];
function hasta999(n: number): string {
  if (n === 0) return '';
  if (n === 100) return 'CIEN';
  const c = Math.floor(n / 100), r = n % 100;
  let s = C[c];
  if (r) {
    const t = r < 30 ? U[r] : D[Math.floor(r / 10)] + (r % 10 ? ' Y ' + U[r % 10] : '');
    s = (s ? s + ' ' : '') + t;
  }
  return s;
}
export function enLetras(n: number): string {
  const ent = Math.floor(n), cent = Math.round((n - ent) * 100);
  let s = '';
  if (ent === 0) s = 'CERO';
  else {
    const mill = Math.floor(ent / 1e6), miles = Math.floor((ent % 1e6) / 1000), resto = ent % 1000;
    if (mill) s += (mill === 1 ? 'UN MILLÓN' : hasta999(mill) + ' MILLONES') + ' ';
    if (miles) s += (miles === 1 ? 'MIL' : hasta999(miles) + ' MIL') + ' ';
    s += hasta999(resto);
  }
  s = s.trim().replace(/\s+/g, ' ');
  const pesos = ent === 1 ? 'PESO' : (ent % 1e6 === 0 && ent > 0 ? 'DE PESOS' : 'PESOS');
  return `${s} ${pesos} ${String(cent).padStart(2, '0')}/100 M.N.`;
}

export const dinero = (n: number) => '$' + Number(n).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Texto del recibo para mandarlo por WhatsApp */
export function textoWhatsApp(r: Recibo, consultorio: string) {
  return [`*${consultorio}*`, `Recibo ${folioTxt(r.folio)} · ${r.fecha.split('-').reverse().join('/')}`,
    `Recibimos de ${r.recibi_de} la cantidad de ${dinero(r.monto)} (${enLetras(Number(r.monto))})`,
    `Concepto: ${r.concepto || 'Servicios psicológicos'}${r.recibi_de !== r.paciente_nombre ? ' · Paciente: ' + r.paciente_nombre : ''}`,
    `Forma de pago: ${r.metodo}`, r.cancelado ? '*RECIBO CANCELADO*' : '¡Gracias!'].join('\n');
}

/** Renglón para el contador (una línea por recibo con los datos para facturar) */
export function filaContador(r: Recibo) {
  const f = r.datos_fiscales || {};
  return [folioTxt(r.folio), r.fecha, r.cancelado ? 'CANCELADO' : 'Vigente', r.paciente_nombre, r.recibi_de, r.concepto || '', r.metodo, String(r.monto),
    f.rfc || '', f.razon_social || '', f.regimen ? f.regimen + ' ' + nombreRegimen(f.regimen) : '', f.cp || '', f.uso_cfdi ? f.uso_cfdi + ' ' + nombreUso(f.uso_cfdi) : '', f.correo || ''];
}
export const ENC_CONTADOR = ['Folio', 'Fecha', 'Estado', 'Paciente', 'Recibí de', 'Concepto', 'Forma de pago', 'Monto', 'RFC', 'Nombre o razón social', 'Régimen fiscal', 'C.P. fiscal', 'Uso del CFDI', 'Correo para la factura'];
