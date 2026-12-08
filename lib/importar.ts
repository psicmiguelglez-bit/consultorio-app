/**
 * Importación del sistema anterior (Google Sheets → archivo .xlsx descargado).
 * Lee las hojas PACIENTES_MAESTRO, DATOS_ESCOLARES, FAMILIA_DOMICILIO, AGENDA_CITAS, SESIONES_NOTAS, FINANZAS,
 * HISTORIAL_CLINICO, CHECKLIST_PACIENTES, CIERRE_CASOS y RUTA_* y las pasa a la plataforma.
 * Se puede repetir: lo que ya está no se duplica.
 */
import { crearClienteNavegador } from '@/lib/supabase/client';
import { LEGADO_DATOS } from '@/lib/opciones';

export type Fila = Record<string, unknown>;
export type Libro = Record<string, Fila[]>;

/* ---------------- Lectura del .xlsx ---------------- */
function valorCelda(v: unknown): unknown {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return v;
  if (typeof v === 'object') {
    const o = v as { richText?: { text: string }[]; text?: string; result?: unknown; hyperlink?: string; error?: string };
    if (o.richText) return o.richText.map((x) => x.text).join('');
    if (o.result !== undefined) return valorCelda(o.result);
    if (o.text !== undefined) return o.text;
    if (o.error) return '';
  }
  return v;
}
export async function leerXlsx(archivo: File): Promise<Libro> {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await archivo.arrayBuffer());
  const L: Libro = {};
  wb.eachSheet((ws) => {
    const enc: string[] = [];
    ws.getRow(1).eachCell({ includeEmpty: true }, (c, i) => { enc[i] = String(valorCelda(c.value) || '').trim(); });
    const filas: Fila[] = [];
    ws.eachRow({ includeEmpty: false }, (r, n) => {
      if (n === 1) return;
      const f: Fila = {}; let algo = false;
      r.eachCell({ includeEmpty: false }, (c, i) => { const k = enc[i]; if (!k) return; const v = valorCelda(c.value); if (v !== '' && v !== null) { f[k] = v; algo = true; } });
      if (algo) filas.push(f);
    });
    L[ws.name.trim()] = filas;
  });
  return L;
}

/* ---------------- Conversión de valores ---------------- */
const t = (v: unknown) => (v === null || v === undefined ? '' : v instanceof Date ? v.toISOString() : String(v)).trim();
const n = (v: unknown) => { const x = Number(String(v ?? '').replace(/[$,\s]/g, '')); return isNaN(x) ? null : x; };
export function fecha(v: unknown): string | null {
  if (!v) return null;
  if (v instanceof Date) { if (isNaN(v.getTime())) return null; return v.getUTCFullYear() < 1901 ? null : v.toISOString().slice(0, 10); }
  if (typeof v === 'number') { const d = new Date(Math.round((v - 25569) * 864e5)); return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10); }
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/); if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
  const d = new Date(s); return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}
export function hora(v: unknown): string | null {
  if (v === null || v === undefined || v === '') return null;
  if (v instanceof Date) return `${String(v.getUTCHours()).padStart(2, '0')}:${String(v.getUTCMinutes()).padStart(2, '0')}`;
  if (typeof v === 'number') { const min = Math.round((v % 1) * 1440); return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`; }
  const s = String(v).trim().toLowerCase();
  const m = s.match(/(\d{1,2})(?::(\d{2}))?\s*(a\.?\s*m\.?|p\.?\s*m\.?)?/); if (!m) return null;
  let h = Number(m[1]); const mi = Number(m[2] || 0);
  if (m[3]?.startsWith('p') && h < 12) h += 12; if (m[3]?.startsWith('a') && h === 12) h = 0;
  return h > 23 ? null : `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
}
const masMin = (h: string, m: number) => { const x = Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5)) + m; return `${String(Math.min(23, Math.floor(x / 60))).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
const json = (v: unknown, def: unknown) => { if (v && typeof v === 'object' && !(v instanceof Date)) return v; const s = t(v); if (!s) return def; try { return JSON.parse(s); } catch { return def; } };
const si = (v: unknown) => /^(s[ií]|true|1|verdadero|x)$/i.test(t(v));

/* ---------------- Mapeos ---------------- */
const PAC_DATOS: Record<string, string> = {
  Genero: 'genero', Lateralidad: 'lateralidad', Domicilio: 'domicilio', ContactoEmergenciaNombre: 'emergencia_nombre', ContactoEmergenciaTel: 'emergencia_tel',
  ParentescoContacto: 'emergencia_parentesco', Ocupacion: 'ocupacion', EstadoCivil: 'estado_civil', EscolaridadMaxima: 'escolaridad', LugarTrabajo: 'lugar_trabajo',
  NumeroHijos: 'numero_hijos', ViveCon: 'vive_con', EsposoNombre: 'esposo_nombre', EsposoFechaNacimiento: 'esposo_fnac', EsposoTelefono: 'esposo_tel',
  EsposoOcupacion: 'esposo_ocupacion', EsposaNombre: 'esposa_nombre', EsposaFechaNacimiento: 'esposa_fnac', EsposaTelefono: 'esposa_tel', EsposaOcupacion: 'esposa_ocupacion',
  TiempoRelacion: 'tiempo_relacion', TieneHijos: 'tienen_hijos', MotivoConsulta: 'motivo_consulta', TutorLegal: 'tutor_legal',
  Escuela: 'escuela', Grado: 'grado', Grupo: 'grupo', Turno: 'turno', Madre: 'madre_nombre', Padre: 'padre_nombre',
  TelefonoMadre: 'madre_telefono', TelefonoPadre: 'padre_telefono', MadreTelefono: 'madre_telefono', PadreTelefono: 'padre_telefono',
  ...LEGADO_DATOS,
};
const PAC_COLUMNAS = new Set(['PatientID', 'NombreCompleto', 'Telefono', 'Correo', 'FechaNacimiento', 'FechaAlta', 'TipoServicio', 'Fuente', 'CostoConsulta', 'EstatusPaciente', 'TipoPaciente', 'CarpetaDrive', 'CarpetaDriveUrl']);
const estatusPac = (v: unknown) => { const s = t(v).toLowerCase(); return /alta/.test(s) ? 'ALTA' : /baja/.test(s) ? 'BAJA' : /inact/.test(s) ? 'INACTIVO' : 'ACTIVO'; };
const estatusCita = (v: unknown) => { const s = t(v).toLowerCase(); return /realiz|asisti|complet/.test(s) && !/no asist/.test(s) ? 'REALIZADA' : /cancel/.test(s) ? 'CANCELADA' : /falt|no asist|inasist|no se present/.test(s) ? 'FALTO' : 'PROGRAMADA'; };
const metodo = (v: unknown) => { const s = t(v).toLowerCase(); return /efect|cash/.test(s) ? 'Efectivo' : /transf|spei|dep[oó]s/.test(s) ? 'Transferencia' : /tarj|card|cr[eé]d|d[eé]b/.test(s) ? 'Tarjeta' : 'Otro'; };

function hoja(L: Libro, ...nombres: string[]) { for (const x of nombres) { const k = Object.keys(L).find((y) => y.toUpperCase() === x.toUpperCase()); if (k) return L[k]; } return [] as Fila[]; }

export type Plan = { hojas: { nombre: string; filas: number; usa: boolean }[]; pacientes: number; citas: number; notas: number; pagos: number; altas: number; historial: number; casos: number };
const USADAS = ['PACIENTES_MAESTRO', 'DATOS_ESCOLARES', 'FAMILIA_DOMICILIO', 'AGENDA_CITAS', 'SESIONES_NOTAS', 'FINANZAS', 'HISTORIAL_CLINICO', 'CHECKLIST_PACIENTES', 'CIERRE_CASOS',
  'RUTA_CASOS', 'RUTA_SESIONES', 'RUTA_PUNTAJES', 'RUTA_ESCALAS', 'RUTA_EVENTOS', 'RUTA_MODULOS'];
export function revisar(L: Libro): Plan {
  return {
    hojas: Object.keys(L).map((k) => ({ nombre: k, filas: L[k].length, usa: USADAS.includes(k.toUpperCase()) })),
    pacientes: hoja(L, 'PACIENTES_MAESTRO').filter((f) => t(f.PatientID) && t(f.NombreCompleto)).length,
    citas: hoja(L, 'AGENDA_CITAS').length, notas: hoja(L, 'SESIONES_NOTAS').length, pagos: hoja(L, 'FINANZAS').length,
    altas: hoja(L, 'CIERRE_CASOS').length, historial: hoja(L, 'HISTORIAL_CLINICO').length, casos: hoja(L, 'RUTA_CASOS').length,
  };
}

export type Avance = (texto: string) => void;
export type Resultado = Record<string, { nuevos: number; ya: number; errores: string[] }>;

async function insertar(tabla: string, filas: Fila[], res: Resultado, etiqueta: string, avance: Avance, opciones?: { onConflict?: string }) {
  const sb = crearClienteNavegador();
  const r = (res[etiqueta] ||= { nuevos: 0, ya: 0, errores: [] });
  for (let i = 0; i < filas.length; i += 200) {
    avance(`${etiqueta}: ${Math.min(i + 200, filas.length)} de ${filas.length}`);
    const bloque = filas.slice(i, i + 200);
    const q = opciones?.onConflict ? sb.from(tabla).upsert(bloque, { onConflict: opciones.onConflict, ignoreDuplicates: true }) : sb.from(tabla).insert(bloque);
    const { error } = await q;
    if (!error) { r.nuevos += bloque.length; continue; }
    // Si el bloque falla, uno por uno para saber cuál
    for (const f of bloque) {
      const q1 = opciones?.onConflict ? sb.from(tabla).upsert(f, { onConflict: opciones.onConflict, ignoreDuplicates: true }) : sb.from(tabla).insert(f);
      const { error: e } = await q1;
      if (e) { if (r.errores.length < 60) r.errores.push((t(f.__ref) || '') + ' ' + e.message); } else r.nuevos++;
    }
  }
}
const sinRef = (f: Fila) => { const o = { ...f }; delete o.__ref; return o; };

export async function importar(L: Libro, consultorio_id: string, avance: Avance): Promise<Resultado> {
  const sb = crearClienteNavegador();
  const res: Resultado = {};
  const porPac = (nombre: string) => { const M: Record<string, Fila> = {}; hoja(L, nombre).forEach((f) => { const id = t(f.PatientID); if (id) M[id] = { ...(M[id] || {}), ...f }; }); return M; };
  const escolar = porPac('DATOS_ESCOLARES'), familia = porPac('FAMILIA_DOMICILIO');

  // 1) Pacientes
  avance('Leyendo pacientes…');
  const { data: ya0 } = await sb.from('pacientes').select('codigo').eq('consultorio_id', consultorio_id);
  const existentes = new Set(((ya0 as { codigo: string }[]) || []).map((x) => x.codigo));
  const pacs: Fila[] = [];
  hoja(L, 'PACIENTES_MAESTRO').forEach((f0) => {
    const codigo = t(f0.PatientID), nombre = t(f0.NombreCompleto);
    if (!codigo || !nombre) return;
    const f = { ...f0, ...(escolar[codigo] || {}), ...(familia[codigo] || {}) };
    const datos: Fila = {};
    Object.keys(f).forEach((k) => {
      if (PAC_COLUMNAS.has(k)) return;
      const v = /Fecha/.test(k) ? fecha(f[k]) || t(f[k]) : t(f[k]);
      if (v) datos[PAC_DATOS[k] || k] = v;
    });
    if (t(f.CarpetaDriveUrl)) datos.carpeta_drive_anterior = t(f.CarpetaDriveUrl);
    const tp = t(f.TipoPaciente);
    if (existentes.has(codigo)) { (res.Pacientes ||= { nuevos: 0, ya: 0, errores: [] }).ya++; return; }
    pacs.push({
      __ref: codigo, consultorio_id, codigo, nombre_completo: nombre.replace(/\s+/g, ' '), telefono: t(f.Telefono) || null, correo: t(f.Correo) || null,
      fecha_nacimiento: fecha(f.FechaNacimiento), fecha_ingreso: fecha(f.FechaAlta), tipo_servicio: t(f.TipoServicio) || null, fuente: t(f.Fuente) || null,
      costo_consulta: n(f.CostoConsulta), estatus: estatusPac(f.EstatusPaciente), tipo_paciente: /pareja/i.test(tp) ? 'Pareja' : /adult/i.test(tp) ? 'Adulto' : tp ? 'Menor' : null, datos,
    });
  });
  await insertar('pacientes', pacs.map(sinRef), res, 'Pacientes', avance, { onConflict: 'consultorio_id,codigo' });

  const { data: todos } = await sb.from('pacientes').select('id, codigo').eq('consultorio_id', consultorio_id);
  const PID: Record<string, string> = {}; ((todos as { id: string; codigo: string }[]) || []).forEach((p) => { PID[p.codigo] = p.id; });
  const pid = (f: Fila) => PID[t(f.PatientID)];
  const falta = (etq: string, f: Fila) => { const r = (res[etq] ||= { nuevos: 0, ya: 0, errores: [] }); if (r.errores.length < 60) r.errores.push(`${t(f.PatientID) || '(sin ID)'}: paciente no encontrado`); };

  // 2) Citas (no se repiten por CitaID)
  avance('Revisando citas…');
  const { data: c0 } = await sb.from('citas').select('codigo').eq('consultorio_id', consultorio_id).not('codigo', 'is', null);
  const citasYa = new Set(((c0 as { codigo: string }[]) || []).map((x) => x.codigo));
  const citas: Fila[] = [];
  hoja(L, 'AGENDA_CITAS').forEach((f) => {
    const p = pid(f); if (!p) { falta('Citas', f); return; }
    const codigo = t(f.CitaID); if (codigo && citasYa.has(codigo)) { (res.Citas ||= { nuevos: 0, ya: 0, errores: [] }).ya++; return; }
    const fe = fecha(f.Fecha), hi = hora(f.HoraInicio) || hora(f.Hora); if (!fe || !hi) { falta('Citas', { PatientID: t(f.PatientID) + ' (cita sin fecha u hora)' }); return; }
    let hf = hora(f.HoraFin); const dur = n(f.DuracionMinutos);
    if (!hf || hf <= hi) hf = masMin(hi, dur && dur > 0 ? dur : 60);
    citas.push({
      __ref: codigo || t(f.PatientID), consultorio_id, codigo: codigo || null, paciente_id: p, fecha: fe, hora_inicio: hi, hora_fin: hf, estatus: estatusCita(f.EstatusCita || f.Estatus),
      motivo: t(f.Motivo) || null, sala: t(f.Sala) || null, modalidad: t(f.Modalidad) || 'Presencial', notas: t(f.Notas) || null, historial: json(f.HistorialCambios, []),
    });
  });
  // Primero las canceladas (no chocan) y luego por fecha
  citas.sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)) || String(a.hora_inicio).localeCompare(String(b.hora_inicio)));
  await insertar('citas', citas.map(sinRef), res, 'Citas', avance);

  // 3) Notas de sesión
  avance('Revisando notas…');
  const { data: n0 } = await sb.from('notas_sesion').select('paciente_id, fecha, numero').eq('consultorio_id', consultorio_id);
  // Cuántas hay ya en la plataforma con la misma clave: así dos notas del mismo día no se pierden y al repetir no se duplican
  const notasYa = new Map<string, number>(); ((n0 as { paciente_id: string; fecha: string; numero: number | null }[]) || []).forEach((x) => { const k = `${x.paciente_id}|${x.fecha}|${x.numero ?? ''}`; notasYa.set(k, (notasYa.get(k) || 0) + 1); });
  const notas: Fila[] = [];
  hoja(L, 'SESIONES_NOTAS').forEach((f) => {
    const p = pid(f); if (!p) { falta('Notas', f); return; }
    const fe = fecha(f.FechaSesion) || fecha(f.Fecha); if (!fe) return;
    const num = n(f.NumeroSesion);
    const k = `${p}|${fe}|${num ?? ''}`; const q = notasYa.get(k) || 0; if (q > 0) { notasYa.set(k, q - 1); (res.Notas ||= { nuevos: 0, ya: 0, errores: [] }).ya++; return; }
    const soap = ['SOAP_Subjetivo', 'SOAP_Objetivo', 'SOAP_Analisis', 'SOAP_Plan'].some((c) => t(f[c]));
    const extra = [t(f.Diagnostico) && 'Diagnóstico: ' + t(f.Diagnostico), t(f.ProximaSesion) && 'Próxima sesión: ' + t(f.ProximaSesion)].filter(Boolean).join('\n');
    notas.push({
      __ref: t(f.SessionID) || t(f.PatientID), consultorio_id, paciente_id: p, fecha: fe, numero: num, tipo: soap ? 'SOAP' : 'EVOLUCION',
      subjetivo: t(f.SOAP_Subjetivo) || null, objetivo: t(f.SOAP_Objetivo) || null, analisis: t(f.SOAP_Analisis) || null, plan: t(f.SOAP_Plan) || null,
      cambios: t(f.Evolucion) || null, tareas: t(f.TareasAsignadas) || null, observaciones: [t(f.Observaciones), extra].filter(Boolean).join('\n') || null,
      pruebas: t(f.PruebasAplicadas) || null, plantilla: t(f.PlantillaUsada) || null,
    });
  });
  await insertar('notas_sesion', notas.map(sinRef), res, 'Notas', avance);

  // 4) Pagos
  avance('Revisando pagos…');
  const { data: g0 } = await sb.from('pagos').select('paciente_id, fecha, monto, concepto').eq('consultorio_id', consultorio_id);
  const pagosYa = new Map<string, number>(); ((g0 as Fila[]) || []).forEach((x) => { const k = `${x.paciente_id}|${x.fecha}|${Number(x.monto)}|${t(x.concepto)}`; pagosYa.set(k, (pagosYa.get(k) || 0) + 1); });
  const pagos: Fila[] = [];
  hoja(L, 'FINANZAS').forEach((f) => {
    const p = pid(f); if (!p) { falta('Pagos', f); return; }
    const monto = n(f.Monto), fe = fecha(f.Fecha); if (!monto || monto <= 0 || !fe) return;
    const concepto = [t(f.Concepto), t(f.MetodoPagoEspecifico)].filter(Boolean).join(' · ') || null;
    const k = `${p}|${fe}|${monto}|${concepto || ''}`; const q = pagosYa.get(k) || 0; if (q > 0) { pagosYa.set(k, q - 1); (res.Pagos ||= { nuevos: 0, ya: 0, errores: [] }).ya++; return; }
    pagos.push({ __ref: t(f.RegistroID), consultorio_id, paciente_id: p, fecha: fe, monto, metodo: metodo(f.MetodoPago), concepto });
  });
  await insertar('pagos', pagos.map(sinRef), res, 'Pagos', avance);

  // 5) Historial clínico (no se sobrescribe si ya hay) y checklist
  const chk: Record<string, unknown> = {}; hoja(L, 'CHECKLIST_PACIENTES').forEach((f) => { if (t(f.PatientID)) chk[t(f.PatientID)] = json(f.ChecklistData, {}); });
  const { data: h0 } = await sb.from('historial_clinico').select('paciente_id').eq('consultorio_id', consultorio_id);
  const hcYa = new Set(((h0 as { paciente_id: string }[]) || []).map((x) => x.paciente_id));
  const hcs: Fila[] = [];
  hoja(L, 'HISTORIAL_CLINICO').forEach((f) => {
    const p = pid(f); if (!p) { falta('Historial clínico', f); return; }
    if (hcYa.has(p)) { (res['Historial clínico'] ||= { nuevos: 0, ya: 0, errores: [] }).ya++; return; }
    const datos: Fila = {}; Object.keys(f).forEach((k) => { if (k !== 'PatientID') { const v = /^Fecha/.test(k) ? fecha(f[k]) || t(f[k]) : t(f[k]); if (v) datos[k] = v; } });
    hcs.push({ __ref: t(f.PatientID), paciente_id: p, consultorio_id, datos, checklist: chk[t(f.PatientID)] || {} });
  });
  Object.keys(chk).forEach((id) => { if (PID[id] && !hcYa.has(PID[id]) && !hcs.some((h) => h.paciente_id === PID[id])) hcs.push({ __ref: id, paciente_id: PID[id], consultorio_id, datos: {}, checklist: chk[id] }); });
  await insertar('historial_clinico', hcs.map(sinRef), res, 'Historial clínico', avance, { onConflict: 'paciente_id' });

  // 6) Altas (cierre de caso)
  const { data: a0 } = await sb.from('altas').select('paciente_id, fecha_alta').eq('consultorio_id', consultorio_id);
  const altasYa = new Set(((a0 as Fila[]) || []).map((x) => `${x.paciente_id}|${x.fecha_alta}`));
  const altas: Fila[] = [];
  hoja(L, 'CIERRE_CASOS').forEach((f) => {
    const p = pid(f); if (!p) { falta('Altas', f); return; }
    const fe = fecha(f.FechaCierre); if (!fe) return;
    if (altasYa.has(`${p}|${fe}`)) { (res.Altas ||= { nuevos: 0, ya: 0, errores: [] }).ya++; return; }
    altas.push({
      __ref: t(f.CierreID), consultorio_id, paciente_id: p, fecha_alta: fe, motivo: t(f.MotivoAlta) || 'Sin motivo registrado', motivo_otro: t(f.MotivoOtro) || null,
      estado_al_alta: t(f.EstadoAlCierre) || t(f.EstadoFinalGAF) || null, sesiones: Math.max(0, Math.round(n(f.SesionesRealizadas) || 0)), primera_sesion: fecha(f.PrimeraSesion), ultima_sesion: fecha(f.UltimaSesion),
      comentarios: t(f.Observaciones) || null, recomendaciones: t(f.RecomendacionesPostAlta) || null, seguimiento: si(f.Seguimiento), fecha_seguimiento: fecha(f.FechaSeguimiento),
      tipo_seguimiento: t(f.TipoSeguimiento) || null, seguimiento_hecho: fecha(f.SeguimientoHecho), nota_seguimiento: t(f.NotaSeguimiento) || null,
      citas_canceladas: Math.max(0, Math.round(n(f.CitasCanceladas) || 0)), reingreso: fecha(f.Reingreso),
    });
  });
  await insertar('altas', altas.map(sinRef), res, 'Altas', avance);

  // 7) Ruta clínica: casos completos (un caso que ya existe no se toca)
  const casosHoja = hoja(L, 'RUTA_CASOS');
  if (casosHoja.length) {
    const { data: r0 } = await sb.from('ruta_casos').select('id, codigo').eq('consultorio_id', consultorio_id);
    const yaCaso = new Set(((r0 as { codigo: string }[]) || []).map((x) => x.codigo));
    const nuevos: Fila[] = [];
    casosHoja.forEach((f) => {
      const p = pid(f), codigo = t(f.CasoID); if (!codigo) return; if (!p) { falta('Ruta · casos', f); return; }
      if (yaCaso.has(codigo)) { (res['Ruta · casos'] ||= { nuevos: 0, ya: 0, errores: [] }).ya++; return; }
      nuevos.push({
        __ref: codigo, consultorio_id, codigo, paciente_id: p, nombre_paciente: t(f.NombrePaciente) || null, fecha_nacimiento: fecha(f.FechaNacimiento), sexo: t(f.Sexo) || null,
        escuela: t(f.Escuela) || null, grado: t(f.Grado) || null, protocolo: t(f.Protocolo) || 'ND618', fecha_apertura: fecha(f.FechaApertura) || new Date().toISOString().slice(0, 10),
        estado: /cerr/i.test(t(f.Estado)) ? 'CERRADO' : 'ABIERTO', etapa: t(f.Etapa) || 'S0', motivo: t(f.Motivo) || null,
        hipotesis: json(f.Hipotesis, {}), ramas: json(f.Ramas, []), banderas: json(f.Banderas, {}), diagnostico: json(f.Diagnostico, {}), fecha_reevaluacion: t(f.FechaReevaluacion) || null,
      });
    });
    await insertar('ruta_casos', nuevos.map(sinRef), res, 'Ruta · casos', avance, { onConflict: 'consultorio_id,codigo' });
    const nuevosCod = new Set(nuevos.map((x) => x.codigo as string));
    const { data: r1 } = await sb.from('ruta_casos').select('id, codigo').eq('consultorio_id', consultorio_id);
    const CID: Record<string, string> = {}; ((r1 as { id: string; codigo: string }[]) || []).forEach((c) => { if (nuevosCod.has(c.codigo)) CID[c.codigo] = c.id; });
    const de = (f: Fila) => CID[t(f.CasoID)];
    const ses = hoja(L, 'RUTA_SESIONES').filter(de).map((f) => ({ caso_id: de(f), consultorio_id, sesion: t(f.Sesion), estado: t(f.Estado) || 'PENDIENTE', datos: json(f.Datos, {}), fecha_plan: t(f.FechaPlan) || null, fecha_inicio: fecha(f.FechaInicio), fecha_cierre: fecha(f.FechaCierre) })).filter((x) => x.sesion);
    // Las sesiones que no vinieron se crean vacías (la Ruta espera las 10)
    Object.values(CID).forEach((cid) => ['S0', 'S1', 'ESC', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'].forEach((s) => { if (!ses.some((x) => x.caso_id === cid && x.sesion === s)) ses.push({ caso_id: cid, consultorio_id, sesion: s, estado: 'PENDIENTE', datos: {}, fecha_plan: null, fecha_inicio: null, fecha_cierre: null }); }));
    await insertar('ruta_sesiones', ses, res, 'Ruta · sesiones', avance, { onConflict: 'caso_id,sesion' });
    await insertar('ruta_puntajes', hoja(L, 'RUTA_PUNTAJES').filter(de).map((f) => ({ caso_id: de(f), consultorio_id, sesion: t(f.Sesion), prueba: t(f.Prueba), medida: t(f.Medida), puntaje: t(f.Puntaje), tipo: t(f.Tipo), rango: t(f.Rango), observacion: t(f.Observacion), factor: t(f.Factor), fuente: t(f.Fuente), fecha: fecha(f.Fecha) || new Date().toISOString() })), res, 'Ruta · puntajes', avance);
    await insertar('ruta_escalas', hoja(L, 'RUTA_ESCALAS').filter(de).map((f, i) => ({ caso_id: de(f), consultorio_id, escala_id: t(f.EscalaID) || null, instrumento: t(f.Instrumento), informante: t(f.Informante), paquete: t(f.Paquete), fecha_envio: t(f.FechaEnvio), fecha_limite: t(f.FechaLimite), fecha_devolucion: t(f.FechaDevolucion), estado: t(f.Estado) || 'PENDIENTE', resultado: json(f.Resultado, {}), elevada: t(f.Elevada), notas: t(f.Notas), tanda: t(f.Tanda), fecha_plan: t(f.FechaPlan), orden: i })), res, 'Ruta · escalas', avance);
    await insertar('ruta_eventos', hoja(L, 'RUTA_EVENTOS').filter(de).map((f) => ({ caso_id: de(f), consultorio_id, fecha: (f.Fecha instanceof Date ? f.Fecha.toISOString() : fecha(f.Fecha)) || new Date().toISOString(), sesion: t(f.Sesion), tipo: t(f.Tipo), hipotesis: t(f.Hipotesis), direccion: t(f.Direccion), dato: t(f.Dato) })), res, 'Ruta · eventos', avance);
    await insertar('ruta_modulos', hoja(L, 'RUTA_MODULOS').filter(de).map((f) => ({ caso_id: de(f), consultorio_id, modulo: t(f.Modulo), seccion: t(f.Seccion), datos: json(f.Datos, {}) })).filter((x) => x.modulo && x.seccion), res, 'Ruta · módulos', avance, { onConflict: 'caso_id,modulo,seccion' });
  }
  avance('Terminado');
  return res;
}
