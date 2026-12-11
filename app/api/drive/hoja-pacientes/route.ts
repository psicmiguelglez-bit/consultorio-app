import { NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import { miDrive, googleConfigurado, ErrorReconectar } from '@/lib/google';
import { tipoDe, escolaridadTexto, religionTexto } from '@/lib/opciones';

export const runtime = 'nodejs';
export const maxDuration = 26;

/**
 * Crea (o actualiza) en el Drive del psicólogo la hoja de Google «Pacientes del consultorio»
 * con los datos de ingreso de todos los pacientes. Siempre es la misma hoja: se reemplaza su contenido.
 */
const NOMBRE_HOJA = 'Pacientes del consultorio';
const NOMBRES_ANTES = ['Pacientes · Aquí y Ahora'];
const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const SHEET = 'application/vnd.google-apps.spreadsheet';

type Pac = {
  id: string; codigo: string; nombre_completo: string; fecha_ingreso: string | null; fecha_nacimiento: string | null;
  tipo_paciente: string | null; tipo_servicio: string | null; fuente: string | null; telefono: string | null; correo: string | null;
  costo_consulta: number | null; estatus: string; datos: Record<string, unknown> | null;
};

// [encabezado, ancho, valor]
type Col = [string, number, (p: Pac, d: (k: string) => string) => string | number | Date | null];
const fecha = (s: string | null) => (s ? new Date(s + 'T00:00:00Z') : null); // Excel guarda fechas en UTC
function edad(f: string | null) {
  if (!f) return null;
  const n = new Date(f + 'T12:00:00'), h = new Date();
  if (isNaN(n.getTime())) return null;
  let e = h.getFullYear() - n.getFullYear();
  if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) e--;
  return e;
}
const COLUMNAS: Col[] = [
  ['ID', 22, (p) => p.codigo],
  ['Nombre completo', 32, (p) => p.nombre_completo],
  ['Tipo', 9, (p) => tipoDe(p) || ''],
  ['Estatus', 10, (p) => p.estatus],
  ['Fecha de ingreso', 13, (p) => fecha(p.fecha_ingreso)],
  ['Fecha de nacimiento', 13, (p) => fecha(p.fecha_nacimiento)],
  ['Edad', 6, (p) => edad(p.fecha_nacimiento)],
  ['Lugar de nacimiento', 18, (_, d) => d('lugar_nacimiento')],
  ['Género', 10, (_, d) => d('genero')],
  ['Lateralidad', 11, (_, d) => d('lateralidad')],
  ['Teléfono', 14, (p) => p.telefono || ''],
  ['Correo', 26, (p) => p.correo || ''],
  ['Domicilio', 30, (_, d) => d('domicilio')],
  ['Tipo de servicio', 20, (p) => p.tipo_servicio || ''],
  ['Fuente', 18, (p) => p.fuente || ''],
  ['Costo por sesión', 10, (p) => (p.costo_consulta == null ? null : Number(p.costo_consulta))],
  ['Motivo de consulta', 40, (_, d) => d('motivo_consulta')],
  ['Madre', 24, (_, d) => d('madre_nombre')],
  ['Tel. madre', 14, (_, d) => d('madre_telefono')],
  ['Padre', 24, (_, d) => d('padre_nombre')],
  ['Tel. padre', 14, (_, d) => d('padre_telefono')],
  ['Tutor legal', 22, (_, d) => d('tutor_legal')],
  ['Vive con', 18, (_, d) => d('vive_con')],
  ['Escuela', 24, (_, d) => d('escuela')],
  ['Grado', 7, (_, d) => d('grado')],
  ['Grupo', 7, (_, d) => d('grupo')],
  ['Turno', 10, (_, d) => d('turno')],
  ['Estado civil', 12, (_, d) => d('estado_civil')],
  ['Ocupación', 18, (_, d) => d('ocupacion')],
  ['Escolaridad', 24, (_, d) => escolaridadTexto({ escolaridad: d('escolaridad'), estudios_estado: d('estudios_estado'), estudios_area: d('estudios_area'), estudios_anios: d('estudios_anios') })],
  ['Lugar de trabajo', 20, (_, d) => d('lugar_trabajo')],
  ['Religión', 14, (_, d) => religionTexto({ religion: d('religion'), religion_otra: d('religion_otra') })],
  ['Acompañante', 22, (_, d) => d('acompanante')],
  ['Escolaridad de los padres', 18, (_, d) => d('escolaridad_padres')],
  ['Tipo de familia', 16, (_, d) => d('tipo_familia')],
  ['Pareja: integrante 1', 24, (_, d) => d('esposo_nombre')],
  ['Pareja: integrante 2', 24, (_, d) => d('esposa_nombre')],
  ['Tiempo de relación', 12, (_, d) => d('tiempo_relacion')],
  ['Emergencia: nombre', 22, (_, d) => d('emergencia_nombre')],
  ['Emergencia: teléfono', 14, (_, d) => d('emergencia_tel')],
  ['Emergencia: parentesco', 12, (_, d) => d('emergencia_parentesco')],
  ['Médico tratante', 20, (_, d) => d('medico_tratante')],
  ['Medicamentos', 24, (_, d) => d('medicamentos')],
  ['Enfermedades diagnosticadas', 22, (_, d) => d('enfermedades_dx')],
  ['Alergias', 20, (_, d) => d('alergias')],
];

async function armarExcel(pacs: Pac[], carpetas: Map<string, string>) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Brújula Clínica';
  const ws = wb.addWorksheet('Pacientes', { views: [{ state: 'frozen', xSplit: 2, ySplit: 1 }] });
  const cols = [...COLUMNAS.map(([t, w]) => ({ header: t, width: w })), { header: 'Carpeta en Drive', width: 14 }];
  ws.columns = cols;
  const borde = { style: 'thin' as const, color: { argb: 'FF999999' } };
  const bordes = { top: borde, left: borde, bottom: borde, right: borde };

  for (const p of pacs) {
    const datos = p.datos || {};
    const d = (k: string) => (datos[k] == null ? '' : String(datos[k]));
    const fila = ws.addRow([...COLUMNAS.map(([, , v]) => v(p, d)), null]);
    const url = carpetas.get(p.id);
    if (url) fila.getCell(cols.length).value = { text: 'Abrir', hyperlink: url };
  }

  const enc = ws.getRow(1);
  enc.height = 30;
  enc.eachCell((c) => {
    c.font = { bold: true, name: 'Arial', size: 10 };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };
    c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    c.border = bordes;
  });
  ws.eachRow((r, n) => {
    if (n === 1) return;
    r.eachCell({ includeEmpty: true }, (c, i) => {
      c.font = { name: 'Arial', size: 10 };
      c.border = bordes;
      c.alignment = { vertical: 'top', wrapText: i === 16 || i === 12 };
    });
  });
  ['E', 'F'].forEach((l) => { ws.getColumn(l).numFmt = 'dd/mm/yyyy'; });
  ws.getColumn('O').numFmt = '"$"#,##0';
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } };
  return Buffer.from(await wb.xlsx.writeBuffer());
}

export async function POST() {
  try {
    if (!googleConfigurado()) return NextResponse.json({ error: 'Falta configurar Google en Netlify.', codigo: 'sin-claves' }, { status: 400 });
    const dr = await miDrive();
    if (!dr.conectado) return NextResponse.json({ error: 'Conecte primero su Google Drive.', codigo: 'sin-conectar' }, { status: 400 });
    const { sb, user, token, raiz } = dr;

    const { data: pacs, error } = await sb.from('pacientes')
      .select('id, codigo, nombre_completo, fecha_ingreso, fecha_nacimiento, tipo_paciente, tipo_servicio, fuente, telefono, correo, costo_consulta, estatus, datos')
      .order('nombre_completo');
    if (error) throw new Error(error.message);
    const { data: cs } = await sb.from('carpetas_drive').select('paciente_id, carpeta_id, url').eq('user_id', user.id);
    const carpetas = new Map<string, string>((cs || []).map((c) => [c.paciente_id as string, (c.url as string) || 'https://drive.google.com/drive/folders/' + c.carpeta_id]));

    const archivo = await armarExcel((pacs as Pac[]) || [], carpetas);
    const auth = { Authorization: 'Bearer ' + token };

    // ¿Ya existe la hoja en su carpeta? (con «drive.file» solo vemos lo que creó la plataforma)
    const q = `(${[NOMBRE_HOJA, ...NOMBRES_ANTES].map((n) => `name = '${n}'`).join(' or ')}) and '${raiz}' in parents and mimeType = '${SHEET}' and trashed = false`;
    const b = await fetch('https://www.googleapis.com/drive/v3/files?fields=files(id,webViewLink)&q=' + encodeURIComponent(q), { headers: auth });
    const bj = await b.json();
    if (!b.ok) throw new Error('Drive: ' + (bj.error?.message || b.status));
    const existente = bj.files?.[0] as { id: string; webViewLink?: string } | undefined;

    let res: { id: string; webViewLink?: string } | null = null;
    if (existente) {
      // Reemplaza el contenido de la misma hoja (el enlace no cambia)
      const u = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${existente.id}?uploadType=media&fields=id,webViewLink`, {
        method: 'PATCH', headers: { ...auth, 'Content-Type': XLSX }, body: new Uint8Array(archivo),
      });
      if (u.ok) res = await u.json();
    }
    if (!res) {
      const limite = 'limite' + Date.now();
      const meta = JSON.stringify({ name: NOMBRE_HOJA, mimeType: SHEET, parents: [raiz] });
      const cuerpo = Buffer.concat([
        Buffer.from(`--${limite}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${limite}\r\nContent-Type: ${XLSX}\r\n\r\n`),
        archivo,
        Buffer.from(`\r\n--${limite}--`),
      ]);
      const c = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', {
        method: 'POST', headers: { ...auth, 'Content-Type': 'multipart/related; boundary=' + limite }, body: new Uint8Array(cuerpo),
      });
      const cj = await c.json();
      if (!c.ok) throw new Error('Drive no aceptó la hoja: ' + (cj.error?.message || c.status));
      res = cj;
      // Si había una anterior que no se pudo actualizar, va a la papelera para no duplicar
      if (existente) await fetch(`https://www.googleapis.com/drive/v3/files/${existente.id}`, { method: 'PATCH', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ trashed: true }) }).catch(() => {});
    }
    const url = res!.webViewLink || `https://docs.google.com/spreadsheets/d/${res!.id}/edit`;
    return NextResponse.json({ url, total: pacs?.length || 0, nueva: !existente });
  } catch (e) {
    const reconectar = e instanceof ErrorReconectar;
    return NextResponse.json({ error: (e as Error).message, codigo: reconectar ? 'reconectar' : 'error' }, { status: reconectar ? 401 : 500 });
  }
}
