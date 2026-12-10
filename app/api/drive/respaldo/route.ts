import { NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import { miDrive, googleConfigurado, ErrorReconectar, driveSubir, driveSubcarpeta } from '@/lib/google';

export const runtime = 'nodejs';
export const maxDuration = 26;

/**
 * Respaldo manual: TODO el consultorio a Google Drive del administrador, carpeta «Respaldos».
 *  · Una hoja de Google con una pestaña por tabla (para consultar, como la hoja del sistema anterior).
 *  · Un archivo .json idéntico, completo, que sirve para restaurar.
 */
const TABLAS: [string, string][] = [
  ['consultorios', 'Consultorio'], ['miembros', 'Equipo'], ['pacientes', 'Pacientes'], ['citas', 'Citas'], ['pagos', 'Pagos'], ['altas', 'Altas'],
  ['historial_clinico', 'Historial clínico'], ['notas_sesion', 'Notas de sesión'],
  ['notas_adendas', 'Adendas'], ['referencias', 'Referencias'], ['historial_versiones', 'Versiones del historial'],
  ['ruta_casos', 'Ruta · casos'], ['ruta_sesiones', 'Ruta · sesiones'], ['ruta_puntajes', 'Ruta · puntajes'], ['ruta_escalas', 'Ruta · escalas'],
  ['ruta_eventos', 'Ruta · eventos'], ['ruta_modulos', 'Ruta · módulos'], ['ruta_config', 'Ruta · config'], ['paciente_medicamentos', 'Medicamentos'],
  ['biblioteca_docs', 'Biblioteca'], ['ajustes', 'Ajustes'], ['bitacora', 'Bitácora'],
];
const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const MAX_CELDA = 49000;   // límite de Google Sheets: 50 000 caracteres por celda

export async function POST() {
  try {
    if (!googleConfigurado()) return NextResponse.json({ error: 'Falta configurar Google en Netlify.' }, { status: 400 });
    const dr = await miDrive();
    if (!dr.conectado) return NextResponse.json({ error: 'Conecte primero su Google Drive (Mi cuenta).', codigo: 'sin-conectar' }, { status: 400 });
    const { sb, user, token, raiz } = dr;
    const { data: yo } = await sb.from('miembros').select('consultorio_id, rol, consultorios(nombre)').eq('user_id', user.id).eq('activo', true).limit(1).maybeSingle();
    if (!yo || yo.rol !== 'admin') return NextResponse.json({ error: 'Solo el administrador puede hacer respaldos.' }, { status: 403 });
    const cid = yo.consultorio_id as string;
    const nomCons = ((yo.consultorios as { nombre?: string } | null)?.nombre) || 'Consultorio';

    // Leer todo (en bloques de 1000)
    const datos: Record<string, Record<string, unknown>[]> = {};
    const conteo: Record<string, number> = {};
    for (const [t] of TABLAS) {
      const filas: Record<string, unknown>[] = [];
      for (let desde = 0; ; desde += 1000) {
        let qy = sb.from(t).select('*').range(desde, desde + 999);
        qy = t === 'consultorios' ? qy.eq('id', cid) : qy.eq('consultorio_id', cid);
        const { data, error } = await qy;
        if (error) { if (/does not exist|schema cache/i.test(error.message)) break; throw new Error(t + ': ' + error.message); }
        filas.push(...((data as Record<string, unknown>[]) || []));
        if (!data || data.length < 1000) break;
      }
      datos[t] = filas; conteo[t] = filas.length;
    }

    // Hoja de cálculo: una pestaña por tabla
    const wb = new ExcelJS.Workbook();
    const resumen = wb.addWorksheet('Resumen');
    resumen.columns = [{ header: 'Tabla', width: 24 }, { header: 'Registros', width: 12 }];
    const sello = new Date().toLocaleString('es-MX', { timeZone: 'America/Tijuana' });
    resumen.addRow(['Respaldo de', nomCons]); resumen.addRow(['Fecha', sello]); resumen.addRow([]);
    let recortadas = 0;
    for (const [t, nombre] of TABLAS) {
      resumen.addRow([nombre, conteo[t] ?? 0]);
      const filas = datos[t] || [];
      if (!filas.length) continue;
      const cols = Array.from(new Set(filas.flatMap((f) => Object.keys(f))));
      const ws = wb.addWorksheet(nombre.slice(0, 31), { views: [{ state: 'frozen', ySplit: 1 }] });
      ws.columns = cols.map((c) => ({ header: c, width: Math.min(40, Math.max(10, c.length + 2)) }));
      ws.getRow(1).font = { bold: true };
      for (const f of filas) {
        ws.addRow(cols.map((c) => {
          const v = f[c];
          if (v === null || v === undefined) return null;
          let s = typeof v === 'object' ? JSON.stringify(v) : v;
          if (typeof s === 'string' && s.length > MAX_CELDA) { s = s.slice(0, MAX_CELDA) + ' …[completo en el .json]'; recortadas++; }
          return s as string | number | boolean;
        }));
      }
    }
    resumen.getRow(1).font = { bold: true };
    const xlsx = Buffer.from(await wb.xlsx.writeBuffer());

    const carpeta = await driveSubcarpeta(token, 'Respaldos', raiz);
    const fechaNom = new Date().toLocaleString('sv-SE', { timeZone: 'America/Tijuana' }).slice(0, 16).replace(':', '.');
    const base = `Respaldo · ${nomCons} · ${fechaNom}`;
    const hoja = await driveSubir(token, { nombre: base, tipo: XLSX, contenido: xlsx, padre: carpeta.id, convertirA: 'application/vnd.google-apps.spreadsheet' });
    const json = Buffer.from(JSON.stringify({ version: 1, consultorio: nomCons, consultorio_id: cid, fecha: new Date().toISOString(), tablas: datos }));
    await driveSubir(token, { nombre: base + '.json', tipo: 'application/json', contenido: json, padre: carpeta.id });

    await sb.from('bitacora').insert({ consultorio_id: cid, user_id: user.id, accion: 'RESPALDO', tabla: 'todas', registro_id: hoja.id, detalle: Object.entries(conteo).map(([k, v]) => k + ':' + v).join(' ') });
    return NextResponse.json({ ok: true, url: hoja.webViewLink || `https://docs.google.com/spreadsheets/d/${hoja.id}/edit`, carpeta: carpeta.webViewLink, conteo, recortadas });
  } catch (e) {
    const reconectar = e instanceof ErrorReconectar;
    return NextResponse.json({ error: (e as Error).message, codigo: reconectar ? 'reconectar' : 'error' }, { status: reconectar ? 401 : 500 });
  }
}
