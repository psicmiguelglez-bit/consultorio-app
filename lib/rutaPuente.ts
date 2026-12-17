'use client';
/**
 * Puente de la Ruta clínica: la interfaz original (RutaUI) llama a
 * google.script.run.ruta_xxx(token, …). Aquí se atienden esas mismas
 * funciones, con los mismos datos de entrada y salida que Ruta.gs,
 * pero contra la base de datos de la plataforma (Supabase).
 */
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { presentacionActiva } from '@/lib/presentacion';

// v8.32: datos de la carga automática («por confirmar») guardados dentro de resultado._imp
const META_K = ['PorConfirmar', 'ImportId', 'ImportInfo', 'Descartados', '_estadoPrevio'] as const;
function sinMeta(r: unknown): Record<string, unknown> { const o = { ...((r as Record<string, unknown>) || {}) }; delete o._imp; return o; }
function metaDe(r: unknown): Record<string, unknown> { const m = ((r as Record<string, unknown>) || {})._imp as Record<string, unknown> | undefined; return m && typeof m === 'object' ? { ...m } : {}; }
function conMeta(e: Record<string, unknown>): Record<string, unknown> {
  const r: Record<string, unknown> = { ...((e.Resultado as Record<string, unknown>) || {}) };
  delete r._imp;
  const m: Record<string, unknown> = {};
  META_K.forEach((k) => { const v = e[k]; if (v !== undefined && v !== '' && v !== false && !(Array.isArray(v) && !v.length)) m[k] = v; });
  if (Object.keys(m).length) r._imp = m;
  return r;
}


type Obj = Record<string, unknown>;
const sb = () => crearClienteNavegador();
const ok = (o: Obj = {}) => ({ ok: true, ...o });
const SESIONES = ['S0', 'S1', 'ESC', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'];
const HIPS = ['H0', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7', 'H8'];
const MODULOS = ['TDAH', 'TEA', 'DI', 'LEN', 'GUIA', 'DXNP'];

// Programas y manuales: mismos nombres que el sistema original (sin IDs de hojas privadas)
const FUENTES: [string, string, string, string][] = [
  ['BRIEF2', 'fuente', 'BRIEF-2 (familia y escuela)', ''], ['CBCL', 'fuente', 'CBCL (inventario de conductas)', ''], ['VINELAND', 'fuente', 'Vineland-3', ''],
  ['PS2', 'fuente', 'Perfil Sensorial 2', ''], ['SRS2', 'fuente', 'SRS-2', ''], ['VANDERBILT', 'fuente', 'Vanderbilt (TDAH)', ''], ['ADIR', 'fuente', 'ADI-R', ''],
  ['AUTISMO_CUEST', 'fuente', 'Cuestionario de autismo', ''], ['ESTADO_MENTAL', 'fuente', 'Estado mental infantil', ''], ['AUTOESTIMA', 'fuente', 'Autoestima', ''],
  ['LSB50', 'fuente', 'LSB-50', ''], ['CDI', 'fuente', 'CDI (depresión infantil)', ''], ['AMASA', 'fuente', 'AMAS-A (ansiedad)', ''],
  ['CONNERS', 'fuente', 'Conners (padres y maestros)', ''], ['SCARED', 'fuente', 'SCARED (ansiedad, padres y niño)', ''], ['STROOP', 'fuente', 'Stroop (colores y palabras)', ''],
  ['BANFE2', 'fuente', 'BANFE-2 (funciones ejecutivas)', ''], ['BANPE', 'fuente', 'BANPE (preescolares 3 a 5)', ''], ['CMASR', 'fuente', 'CMAS-R (ansiedad)', ''],
  ['WISC', 'fuente', 'WISC-IV (tu programa)', ''], ['SDQ', 'fuente', 'SDQ (capacidades y dificultades)', ''], ['SNAP', 'fuente', 'SNAP-IV (padres y maestros)', ''],
  ['DSM1', 'fuente', 'DSM-5-TR nivel 1 (síntomas transversales)', ''], ['NEUROPSI', 'fuente', 'NEUROPSI A y M (tu programa)', ''], ['SCQ', 'fuente', 'SCQ (comunicación social)', ''],
  ['ANAMNESIS_INF', 'fuente', 'Anamnesis infantil independiente', ''],
  ['MANUAL_618', 'manual', 'Manual 6 a 18 años (neurodesarrollo)', ''],
  ['MANUAL_TDAH', 'manual', 'Manual técnico de evaluación del TDAH', 'https://claude.ai/artifact/2rL26D63CZaN4ZZi7uXXzi'],
  ['MANUAL_DI', 'manual', 'Manual técnico de evaluación de la discapacidad intelectual', 'https://claude.ai/artifact/DWYgvgadttQUAD8r1b8Rgr'],
  ['MANUAL_TEA', 'manual', 'Manual técnico de evaluación del TEA', ''],
];

function ahora() {
  const d = new Date(), p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function hoy() { return ahora().slice(0, 10); }
function fmt(ts?: string | null) {
  if (!ts) return '';
  const d = new Date(ts); if (isNaN(d.getTime())) return String(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function edad(fechaNac?: string | null) {
  if (!fechaNac) return null;
  const d = new Date(String(fechaNac).slice(0, 10) + 'T12:00:00'); if (isNaN(d.getTime())) return null;
  const r = new Date();
  let meses = (r.getFullYear() - d.getFullYear()) * 12 + (r.getMonth() - d.getMonth());
  if (r.getDate() < d.getDate()) meses--;
  return { anos: Math.floor(meses / 12), meses: meses % 12, totalMeses: meses };
}
function err(e: unknown): never {
  const m = (e as { message?: string })?.message || String(e);
  if (/ruta_|relation .* does not exist|schema cache/i.test(m)) throw new Error('Falta preparar la base de datos de la Ruta: ejecute en Supabase el archivo «9 ruta clinica.sql».');
  throw new Error(m);
}
async function q<T>(p: PromiseLike<{ data: T; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p;
  if (error) err(error);
  return data;
}

type Caso = {
  id: string; consultorio_id: string; codigo: string; paciente_id: string; nombre_paciente: string | null; fecha_nacimiento: string | null; sexo: string | null;
  escuela: string | null; grado: string | null; protocolo: string; fecha_apertura: string; estado: string; etapa: string | null; motivo: string | null;
  hipotesis: Obj; ramas: unknown[]; banderas: Obj; diagnostico: Obj; fecha_reevaluacion: string | null; actualizado: string;
  pacientes?: { codigo: string } | null;
};
const SEL_CASO = '*, pacientes(codigo)';

function casoPublico(c: Caso): Obj {
  return {
    CasoID: c.codigo, PatientID: c.pacientes?.codigo || '', NombrePaciente: c.nombre_paciente || '',
    FechaNacimiento: (c.fecha_nacimiento || '').slice(0, 10), Sexo: c.sexo || '', Escuela: c.escuela || '', Grado: c.grado || '',
    Protocolo: c.protocolo, FechaApertura: fmt(c.fecha_apertura), Estado: c.estado, Etapa: c.etapa || '', Motivo: c.motivo || '',
    Hipotesis: c.hipotesis || {}, Ramas: c.ramas || [], Banderas: c.banderas || {}, Diagnostico: c.diagnostico || {},
    FechaReevaluacion: c.fecha_reevaluacion || '', Actualizado: fmt(c.actualizado),
  };
}
type Ses = { caso_id: string; sesion: string; estado: string; datos: Obj; fecha_plan: string | null; fecha_inicio: string | null; fecha_cierre: string | null; actualizado: string };
type Pun = { id: string; caso_id: string; sesion: string; prueba: string; medida: string; puntaje: string; tipo: string; rango: string; observacion: string; factor: string; fuente: string; fecha: string };
type Esc = { id: string; caso_id: string; escala_id: string; instrumento: string; informante: string; paquete: string; fecha_envio: string; fecha_limite: string; fecha_devolucion: string; estado: string; resultado: Obj; elevada: string; notas: string; tanda: string; fecha_plan: string; orden: number };
const punPublico = (p: Pun) => ({ PuntajeID: p.id.slice(0, 8), Sesion: p.sesion, Prueba: p.prueba, Medida: p.medida, Puntaje: p.puntaje, Tipo: p.tipo || '', Rango: p.rango || '', Observacion: p.observacion || '', Factor: p.factor || '', Fuente: p.fuente || '', Fecha: fmt(p.fecha) });
const escPublica = (e: Esc) => ({
  EscalaID: e.escala_id || e.id.slice(0, 8), Instrumento: e.instrumento, Informante: e.informante, Paquete: e.paquete || '',
  FechaEnvio: (e.fecha_envio || '').slice(0, 10), FechaLimite: (e.fecha_limite || '').slice(0, 10), FechaDevolucion: (e.fecha_devolucion || '').slice(0, 10),
  Estado: e.estado, Resultado: sinMeta(e.resultado), Elevada: e.elevada || '', Notas: e.notas || '',
  ...metaDe(e.resultado),
  Tanda: e.tanda === '' || e.tanda === null || e.tanda === undefined ? '' : Number(e.tanda), FechaPlan: (e.fecha_plan || '').slice(0, 10),
});

async function casoPorCodigo(codigo: string): Promise<Caso> {
  const c = await q(sb().from('ruta_casos').select(SEL_CASO).eq('codigo', codigo).maybeSingle());
  if (!c) throw new Error('No existe el caso ' + codigo);
  return c as unknown as Caso;
}
async function evento(c: { id: string; consultorio_id: string }, sesion: string, tipo: string, hip: string, dir: string, dato: string) {
  await q(sb().from('ruta_eventos').insert({ caso_id: c.id, consultorio_id: c.consultorio_id, sesion, tipo, hipotesis: hip, direccion: dir, dato: String(dato || '').slice(0, 1000) }));
}
async function configLista() {
  const m = await miConsultorio();
  let filas = await q(sb().from('ruta_config').select('*').eq('consultorio_id', m.consultorio_id).order('orden'));
  if (!filas?.length) {
    await q(sb().from('ruta_config').insert(FUENTES.map(([clave, tipo, nombre, url], i) => ({ consultorio_id: m.consultorio_id, clave, tipo, nombre, url, spreadsheet_id: '', notas: '', orden: i }))));
    filas = await q(sb().from('ruta_config').select('*').eq('consultorio_id', m.consultorio_id).order('orden'));
  }
  // Si un programa no tiene su link aquí, se toma el de «Pruebas en línea» (Mis links de pruebas)
  const { data: en } = await sb().from('pruebas_enlaces').select('nombre, url, informantes, activo').eq('activo', true).order('orden');
  const norm = (x: unknown) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const linkDe = (clave: string) => {
    const pre = CLAVE_LINK[clave]; if (!pre) return '';
    const L = ((en || []) as { nombre: string; url: string; informantes: string[] }[]).filter((e) => norm(e.nombre).startsWith(pre));
    const padres = L.find((e) => (e.informantes || []).some((i) => ['Madre', 'Padre', 'Tutor'].includes(i)));
    return (padres || L[0])?.url || '';
  };
  return (filas as Obj[]).map((r) => {
    const propio = String(r.url || ''), del = propio ? '' : linkDe(String(r.clave));
    return { Clave: r.clave, Tipo: r.tipo || '', Nombre: r.nombre || '', SpreadsheetId: r.spreadsheet_id || '', Url: propio || del, Notas: r.notas || (del ? 'Link tomado de Pruebas en línea' : '') };
  });
}
// Clave de la Ruta → cómo empieza el nombre de su link en «Pruebas en línea»
const CLAVE_LINK: Record<string, string> = {
  BRIEF2: 'brief2', CBCL: 'cbcl', VINELAND: 'vineland', PS2: 'perfilsensorial2', SRS2: 'srs2', VANDERBILT: 'vanderbilt', ADIR: 'adir',
  AUTISMO_CUEST: 'filtrotea', ESTADO_MENTAL: 'entrevistaconelnino', AUTOESTIMA: 'rosenberg', LSB50: 'lsb50', CDI: 'cdi', AMASA: 'amasa',
  CONNERS: 'connersabreviad', SCARED: 'scared', STROOP: 'stroop', BANFE2: 'banfe2', BANPE: 'banpe', CMASR: 'cmasr', WISC: 'wisc', SDQ: 'sdq',
  SNAP: 'snap', DSM1: 'dsm5nivel1', NEUROPSI: 'neuropsi', SCQ: 'scq', ANAMNESIS_INF: 'anamnesisinfantil',
};

/* ================= Funciones con el mismo nombre que en Ruta.gs ================= */
export const FUNCIONES: Record<string, (...a: never[]) => Promise<unknown>> = {
  async ruta_init() {
    const m = await miConsultorio();
    return ok({ version: '1.0.0 (2026-11) · plataforma', usuario: m.nombre, config: await configLista(), hoy: hoy() });
  },

  async ruta_guardarConfig(lista: Obj[]) {
    const m = await miConsultorio();
    await q(sb().from('ruta_config').delete().eq('consultorio_id', m.consultorio_id));
    const filas = (lista || []).filter((o) => o && o.Clave).map((o, i) => ({
      consultorio_id: m.consultorio_id, clave: String(o.Clave), tipo: String(o.Tipo || ''), nombre: String(o.Nombre || ''),
      spreadsheet_id: String(o.SpreadsheetId || ''), url: String(o.Url || ''), notas: String(o.Notas || ''), orden: i,
    }));
    if (filas.length) await q(sb().from('ruta_config').insert(filas));
    return ok({ config: await configLista() });
  },

  async ruta_listCasos(incluirCerrados: boolean) {
    let consulta = sb().from('ruta_casos').select(SEL_CASO).order('fecha_apertura');
    if (!incluirCerrados) consulta = consulta.neq('estado', 'CERRADO');
    const casos = ((await q(consulta)) || []) as unknown as Caso[];
    const ids = casos.map((c) => c.id);
    const [ses, esc, pun] = ids.length ? await Promise.all([
      q(sb().from('ruta_sesiones').select('caso_id, sesion, estado, datos, fecha_plan, fecha_cierre').in('caso_id', ids)),
      q(sb().from('ruta_escalas').select('*').in('caso_id', ids).order('orden')),
      q(sb().from('ruta_puntajes').select('*').in('caso_id', ids).order('fecha')),
    ]) : [[], [], []];
    return ok({
      hoy: hoy(),
      casos: casos.map((c) => {
        const o = casoPublico(c);
        const S: Obj = {};
        ((ses || []) as Ses[]).filter((s) => s.caso_id === c.id).forEach((s) => { S[s.sesion] = { Estado: s.estado, FechaPlan: s.fecha_plan || '', FechaCierre: fmt(s.fecha_cierre), Datos: s.datos || {} }; });
        o.Sesiones = S;
        o.Escalas = ((esc || []) as Esc[]).filter((e) => e.caso_id === c.id).map(escPublica);
        o.Puntajes = ((pun || []) as Pun[]).filter((p) => p.caso_id === c.id).map(punPublico);
        return o;
      }),
    });
  },

  async ruta_abrirCaso(patientId: string, motivo: string) {
    if (!patientId) throw new Error('Falta el paciente');
    const m = await miConsultorio();
    const pac = await q(sb().from('pacientes').select('id, codigo, nombre_completo, fecha_nacimiento, datos').eq('codigo', patientId).maybeSingle()) as
      { id: string; codigo: string; nombre_completo: string; fecha_nacimiento: string | null; datos: Record<string, string> | null } | null;
    if (!pac) throw new Error('No se encontró el paciente ' + patientId);
    const ya = await q(sb().from('ruta_casos').select('codigo').eq('paciente_id', pac.id).neq('estado', 'CERRADO').limit(1));
    if ((ya as Obj[])?.length) return ok({ casoId: (ya as Obj[])[0].codigo, existente: true });
    const d = pac.datos || {};
    const f = hoy().replace(/-/g, '');
    const { count } = await sb().from('ruta_casos').select('id', { count: 'exact', head: true }).like('codigo', 'RUTA-' + f + '-%');
    const codigo = `RUTA-${f}-${String((count || 0) + 1).padStart(4, '0')}`;
    const hip: Obj = {}; HIPS.forEach((k) => { hip[k] = { estado: 'abierta', nota: '' }; });
    const caso = await q(sb().from('ruta_casos').insert({
      consultorio_id: m.consultorio_id, codigo, paciente_id: pac.id, nombre_paciente: pac.nombre_completo, fecha_nacimiento: pac.fecha_nacimiento,
      sexo: d.genero || '', escuela: d.escuela || '', grado: d.grado || '', protocolo: 'ND618', estado: 'ABIERTO', etapa: 'S0', motivo: motivo || '',
      hipotesis: hip, ramas: [], banderas: {}, diagnostico: {},
    }).select('id, consultorio_id').single()) as { id: string; consultorio_id: string };
    await q(sb().from('ruta_sesiones').insert(SESIONES.map((s) => ({ caso_id: caso.id, consultorio_id: m.consultorio_id, sesion: s, estado: 'PENDIENTE', datos: {} }))));
    await evento(caso, 'S0', 'APERTURA', '', '', 'Caso abierto por ' + m.nombre);
    await anotarBitacora('RUTA_ABRIR', 'ruta_casos', codigo, pac.codigo);
    return ok({ casoId: codigo, existente: false });
  },

  async ruta_getCaso(casoId: string) {
    const c = await casoPorCodigo(casoId);
    const caso = casoPublico(c);
    const [ses, pun, esc, eve, pac, hc, carp] = await Promise.all([
      q(sb().from('ruta_sesiones').select('*').eq('caso_id', c.id)),
      q(sb().from('ruta_puntajes').select('*').eq('caso_id', c.id).order('fecha')),
      q(sb().from('ruta_escalas').select('*').eq('caso_id', c.id).order('orden')),
      q(sb().from('ruta_eventos').select('*').eq('caso_id', c.id).order('fecha')),
      q(sb().from('pacientes').select('*').eq('id', c.paciente_id).maybeSingle()),
      sb().from('historial_clinico').select('datos').eq('paciente_id', c.paciente_id).maybeSingle().then((r) => r.data),
      sb().from('carpetas_drive').select('url').eq('paciente_id', c.paciente_id).maybeSingle().then((r) => r.data),
    ]);
    const S: Obj = {};
    ((ses || []) as Ses[]).forEach((s) => {
      S[s.sesion] = { Estado: s.estado, Datos: s.datos || {}, FechaPlan: (s.fecha_plan || '').slice(0, 10), FechaInicio: fmt(s.fecha_inicio), FechaCierre: fmt(s.fecha_cierre), Actualizado: fmt(s.actualizado) };
    });
    caso.Sesiones = S;
    caso.Puntajes = ((pun || []) as Pun[]).map(punPublico);
    caso.Escalas = ((esc || []) as Esc[]).map(escPublica);
    caso.Eventos = ((eve || []) as Obj[]).map((e) => ({ Fecha: fmt(e.fecha as string), Sesion: e.sesion || '', Tipo: e.tipo || '', Hipotesis: e.hipotesis || '', Direccion: e.direccion || '', Dato: e.dato || '' }));
    const p = pac as { nombre_completo: string; fecha_nacimiento: string | null; telefono: string | null; fecha_ingreso: string | null; datos: Record<string, string> | null } | null;
    if (p) {
      const d = p.datos || {};
      const hd = ((hc as { datos?: Record<string, string> } | null)?.datos) || {};
      caso.Expediente = {
        NombreCompleto: p.nombre_completo, FechaNacimiento: p.fecha_nacimiento || '', Genero: d.genero || '', Lateralidad: d.lateralidad || '',
        Telefono: p.telefono || '', MedicamentosActuales: hd.MedicamentosActuales || '', CarpetaDriveUrl: (carp as { url?: string } | null)?.url || '',
        ContactoEmergenciaNombre: d.emergencia_nombre || d.madre_nombre || d.padre_nombre || '', ParentescoContacto: d.emergencia_parentesco || '',
        FechaAlta: (p.fecha_ingreso || '').slice(0, 10), Escuela: d.escuela || '', Grado: d.grado || '', Grupo: d.grupo || '', Turno: d.turno || '',
      };
      // El ingreso manda: si la fecha de nacimiento se corrigió, se actualiza también en el caso
      const fn = (p.fecha_nacimiento || '').slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(fn) && fn !== String(caso.FechaNacimiento || '').slice(0, 10)) {
        caso.FechaAnterior = caso.FechaNacimiento || '';
        caso.FechaNacimiento = fn;
        await sb().from('ruta_casos').update({ fecha_nacimiento: fn }).eq('id', c.id);
      }
      if (!caso.NombrePaciente) caso.NombrePaciente = p.nombre_completo;
    }
    caso.Edad = edad(caso.FechaNacimiento as string);
    return ok({ caso, hoy: hoy() });
  },

  async ruta_actualizarCaso(casoId: string, patch: Obj) {
    const c = await casoPorCodigo(casoId);
    const mapa: Record<string, string> = {
      Etapa: 'etapa', Estado: 'estado', Motivo: 'motivo', Hipotesis: 'hipotesis', Ramas: 'ramas', Banderas: 'banderas', Diagnostico: 'diagnostico',
      FechaReevaluacion: 'fecha_reevaluacion', Escuela: 'escuela', Grado: 'grado', FechaNacimiento: 'fecha_nacimiento', Sexo: 'sexo', NombrePaciente: 'nombre_paciente',
    };
    const upd: Obj = {};
    Object.keys(mapa).forEach((k) => { if (patch && k in patch) upd[mapa[k]] = k === 'FechaNacimiento' ? (patch[k] || null) : patch[k]; });
    await q(sb().from('ruta_casos').update(upd).eq('id', c.id));
    return ok({});
  },

  async ruta_guardarSesion(casoId: string, sesion: string, datos: Obj, estado?: string, fechaPlan?: string | null) {
    if (!SESIONES.includes(sesion)) throw new Error('Sesión no válida: ' + sesion);
    const c = await casoPorCodigo(casoId);
    const s = await q(sb().from('ruta_sesiones').select('*').eq('caso_id', c.id).eq('sesion', sesion).maybeSingle()) as Ses | null;
    const ya = new Date().toISOString();
    const obj: Obj = { datos: datos || {}, actualizado: ya };
    if (estado) obj.estado = estado;
    if (fechaPlan !== undefined && fechaPlan !== null) obj.fecha_plan = fechaPlan;
    if (s) {
      if (!s.fecha_inicio && estado && estado !== 'PENDIENTE') obj.fecha_inicio = ya;
      if (estado === 'COMPLETA' && s.estado !== 'COMPLETA') obj.fecha_cierre = ya;
      if (estado && estado !== 'COMPLETA') obj.fecha_cierre = null;
      await q(sb().from('ruta_sesiones').update(obj).eq('caso_id', c.id).eq('sesion', sesion));
    } else {
      await q(sb().from('ruta_sesiones').insert({ ...obj, caso_id: c.id, consultorio_id: c.consultorio_id, sesion, estado: estado || 'EN_CURSO', fecha_inicio: ya, fecha_cierre: estado === 'COMPLETA' ? ya : null }));
    }
    if (estado === 'COMPLETA' && (!s || s.estado !== 'COMPLETA')) await evento(c, sesion, 'SESION_COMPLETA', '', '', 'Sesión ' + sesion + ' completada');
    await sb().from('ruta_casos').update({ actualizado: ya }).eq('id', c.id);
    return ok({ guardado: ahora() });
  },

  async ruta_registrarEventos(casoId: string, lista: Obj[]) {
    const c = await casoPorCodigo(casoId);
    const filas = (lista || []).map((ev) => ({ caso_id: c.id, consultorio_id: c.consultorio_id, sesion: String(ev.Sesion || ''), tipo: String(ev.Tipo || 'NOTA'), hipotesis: String(ev.Hipotesis || ''), direccion: String(ev.Direccion || ''), dato: String(ev.Dato || '').slice(0, 1000) }));
    if (filas.length) await q(sb().from('ruta_eventos').insert(filas));
    return ok({ n: filas.length });
  },

  async ruta_cerrarCaso(casoId: string, motivo: string) {
    const c = await casoPorCodigo(casoId);
    await q(sb().from('ruta_casos').update({ estado: 'CERRADO' }).eq('id', c.id));
    await evento(c, '', 'CIERRE', '', '', motivo || 'Caso cerrado');
    return ok({});
  },

  async ruta_reabrirCaso(casoId: string) {
    const c = await casoPorCodigo(casoId);
    await q(sb().from('ruta_casos').update({ estado: 'ABIERTO' }).eq('id', c.id));
    await evento(c, '', 'REAPERTURA', '', '', 'Caso reabierto');
    return ok({});
  },

  async ruta_guardarPuntajes(casoId: string, sesion: string, prueba: string, lista: Obj[]) {
    const c = await casoPorCodigo(casoId);
    await q(sb().from('ruta_puntajes').delete().eq('caso_id', c.id).eq('sesion', sesion).eq('prueba', prueba));
    const filas = (lista || []).filter((p) => p && p.Puntaje !== '' && p.Puntaje !== null && p.Puntaje !== undefined).map((p) => ({
      caso_id: c.id, consultorio_id: c.consultorio_id, sesion, prueba, medida: String(p.Medida ?? ''), puntaje: String(p.Puntaje), tipo: String(p.Tipo || ''),
      rango: String(p.Rango || ''), observacion: String(p.Observacion || ''), factor: String(p.Factor || ''), fuente: String(p.Fuente || 'Manual'),
    }));
    if (filas.length) await q(sb().from('ruta_puntajes').insert(filas));
    return ok({ n: filas.length });
  },

  async ruta_guardarEscalas(casoId: string, lista: Obj[]) {
    const c = await casoPorCodigo(casoId);
    await q(sb().from('ruta_escalas').delete().eq('caso_id', c.id));
    const filas = (lista || []).map((e, i) => ({
      caso_id: c.id, consultorio_id: c.consultorio_id, escala_id: String(e.EscalaID || Math.random().toString(16).slice(2, 10)),
      instrumento: String(e.Instrumento || ''), informante: String(e.Informante || ''), paquete: String(e.Paquete || ''),
      fecha_envio: String(e.FechaEnvio || ''), fecha_limite: String(e.FechaLimite || ''), fecha_devolucion: String(e.FechaDevolucion || ''),
      estado: String(e.Estado || 'PENDIENTE'), resultado: conMeta(e), elevada: String(e.Elevada || ''), notas: String(e.Notas || ''),
      tanda: e.Tanda === undefined || e.Tanda === null ? '' : String(e.Tanda), fecha_plan: String(e.FechaPlan || ''), orden: i,
    }));
    if (filas.length) await q(sb().from('ruta_escalas').insert(filas));
    return ok({ n: filas.length });
  },

  async ruta_buscarEnFuente(clave: string, patientId?: string, nombre?: string, aliasId?: string, aliasNombre?: string) {
    const r = await fetch('/api/ruta/fuente', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clave, id: patientId || '', nombre: nombre || '', alias_id: aliasId || '', alias_nombre: aliasNombre || '' }) });
    const j = await r.json().catch(() => ({ error: 'Respuesta inválida del servidor' }));
    if (!r.ok) throw new Error(j.error || 'No se pudo leer el programa');
    return ok({ nombre: j.nombre, registros: j.registros || [] });
  },

  /** Lista de programas con hoja conectada (para la pestaña Resultados) */
  async ruta_fuentesConectadas() {
    const cfg = await configLista();
    return ok({ fuentes: cfg.filter((c) => c.Tipo === 'fuente' && String(c.SpreadsheetId || '').trim()).map((c) => ({ Clave: c.Clave, Nombre: c.Nombre })) });
  },

  /** Cuestionarios en línea de la plataforma ya contestados por (o sobre) el paciente */
  async ruta_enviosContestados(patientId: string) {
    const m = await miConsultorio();
    const pac = await q(sb().from('pacientes').select('id').eq('consultorio_id', m.consultorio_id).eq('codigo', patientId).maybeSingle());
    if (!pac) return ok({ envios: [] });
    const env = await q(sb().from('pruebas_envios').select('id, prueba, informante, estado, resumen, contestado_en, creado_en').eq('paciente_id', (pac as { id: string }).id).eq('estado', 'CONTESTADO').order('contestado_en', { ascending: false }).limit(100));
    return ok({ envios: ((env || []) as Obj[]).map((e) => ({ Prueba: e.prueba, Informante: e.informante, Fecha: fmt((e.contestado_en || e.creado_en) as string), Resumen: e.resumen || {} })) });
  },

  async ruta_crearInformeDoc(casoId: string, titulo: string, secciones: { titulo?: string; parrafos?: unknown[] }[]) {
    if (presentacionActiva()) throw new Error('Modo presentación activo: no se crean documentos.');
    const c = await casoPorCodigo(casoId);
    const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let html = `<html><head><meta charset="utf-8"></head><body style="font-family:Arial"><h1>${esc(titulo || 'INFORME DE EVALUACIÓN NEUROPSICOLÓGICA')}</h1>`;
    (secciones || []).forEach((s) => {
      if (s.titulo) html += `<h2>${esc(s.titulo)}</h2>`;
      (s.parrafos || []).forEach((p) => {
        const o = p as { tabla?: unknown[][]; lista?: unknown[] };
        if (p && typeof p === 'object' && o.tabla) html += '<table border="1" cellpadding="4" style="border-collapse:collapse">' + o.tabla.map((f, i) => '<tr>' + (f as unknown[]).map((x) => (i ? '<td>' : '<td><b>') + esc(x) + (i ? '</td>' : '</b></td>')).join('') + '</tr>').join('') + '</table>';
        else if (p && typeof p === 'object' && o.lista) html += '<ul>' + o.lista.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>';
        else html += '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>';
      });
    });
    html += '</body></html>';
    const r = await fetch('/api/drive/carpeta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paciente_id: c.paciente_id, subir: true }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.codigo === 'sin-conectar' ? 'Conecte su Google Drive (Mi cuenta) para crear el informe como documento de Google. ' : '') + (j.error || 'No se pudo abrir Drive'));
    const fd = new FormData();
    fd.append('metadata', new Blob([JSON.stringify({ name: titulo || 'Informe neuropsicológico · ' + (c.nombre_paciente || ''), mimeType: 'application/vnd.google-apps.document', parents: [j.carpeta_id] })], { type: 'application/json' }));
    fd.append('file', new Blob([html], { type: 'text/html' }));
    const up = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', { method: 'POST', headers: { Authorization: 'Bearer ' + j.token }, body: fd });
    const u = await up.json().catch(() => ({}));
    if (!up.ok) throw new Error('Drive no aceptó el informe: ' + (u.error?.message || up.status));
    await sb().from('documentos_drive').insert({ paciente_id: c.paciente_id, consultorio_id: c.consultorio_id, nombre: titulo || 'Informe neuropsicológico', tipo: 'Informe', archivo_id: u.id, url: u.webViewLink || null });
    await evento(c, 'S6', 'INFORME', '', '', 'Borrador de informe creado: ' + (u.webViewLink || ''));
    return ok({ url: u.webViewLink, id: u.id });
  },

  /* Nota SOAP de la sesión al historial del paciente (Anexo 8) */
  async addSessionNote(payload: Obj) {
    const m = await miConsultorio();
    const pac = await q(sb().from('pacientes').select('id, codigo').eq('codigo', String(payload.PatientID || '')).maybeSingle()) as { id: string; codigo: string } | null;
    if (!pac) throw new Error('No se encontró el paciente');
    const { count } = await sb().from('notas_sesion').select('id', { count: 'exact', head: true }).eq('paciente_id', pac.id);
    const n = await q(sb().from('notas_sesion').insert({
      consultorio_id: m.consultorio_id, paciente_id: pac.id, fecha: String(payload.FechaSesion || hoy()), numero: (count || 0) + 1, tipo: 'SOAP',
      subjetivo: payload.SOAP_Subjetivo || null, objetivo: payload.SOAP_Objetivo || null, analisis: payload.SOAP_Analisis || null, plan: payload.SOAP_Plan || null,
      pruebas: payload.PruebasAplicadas || null, plantilla: payload.PlantillaUsada || null, observaciones: payload.Observaciones || null,
    }).select('id').single()) as { id: string };
    await anotarBitacora('NOTA', 'notas_sesion', pac.codigo, 'Nota SOAP desde la ruta');
    return ok({ sessionId: n.id.slice(0, 8) });
  },

  /* Módulos por hipótesis (TDAH, TEA, DI, LEN, GUIA, DXNP) */
  async mod_get(casoId: string, modulo: string) {
    if (!MODULOS.includes(modulo)) throw new Error('Módulo no válido: ' + modulo);
    const c = await casoPorCodigo(casoId);
    const filas = (await q(sb().from('ruta_modulos').select('seccion, datos, actualizado').eq('caso_id', c.id).eq('modulo', modulo))) as Obj[];
    const datos: Obj = {}, act: Obj = {};
    (filas || []).forEach((r) => { datos[r.seccion as string] = r.datos || {}; act[r.seccion as string] = fmt(r.actualizado as string); });
    return ok({ datos, actualizado: act });
  },
  async mod_guardar(casoId: string, modulo: string, seccion: string, datos: Obj) {
    if (!MODULOS.includes(modulo)) throw new Error('Módulo no válido: ' + modulo);
    if (!casoId || !seccion) throw new Error('Faltan datos');
    const c = await casoPorCodigo(casoId);
    await q(sb().from('ruta_modulos').upsert({ caso_id: c.id, consultorio_id: c.consultorio_id, modulo, seccion, datos: datos || {}, actualizado: new Date().toISOString() }, { onConflict: 'caso_id,modulo,seccion' }));
    return ok({ guardado: ahora() });
  },
  async mod_resumen(modulo: string) {
    const casos = ((await q(sb().from('ruta_casos').select('id, codigo, nombre_paciente, pacientes(codigo)').neq('estado', 'CERRADO'))) || []) as unknown as Caso[];
    const porId: Record<string, Caso> = {}; casos.forEach((c) => { porId[c.id] = c; });
    const filas = casos.length ? ((await q(sb().from('ruta_modulos').select('*').eq('modulo', modulo).in('caso_id', casos.map((c) => c.id)))) as Obj[]) : [];
    const out: Record<string, Obj> = {};
    (filas || []).forEach((r) => {
      const c = porId[r.caso_id as string]; if (!c) return;
      const o = (out[c.codigo] ||= { CasoID: c.codigo, Nombre: c.nombre_paciente || c.pacientes?.codigo || '' });
      const d = (r.datos || {}) as Obj;
      if (r.seccion === 'seguimiento') {
        const v = ((d.visitas as Obj[]) || []).slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
        const u = v[v.length - 1] || {};
        o.ultima = u.fecha || ''; o.proxima = u.proxima || d.proxima || ''; o.efectos = ((u.efectos as unknown[]) || []).length; o.nVisitas = v.length;
      }
      if (r.seccion === 'dx') { o.conclusion = d.conclusion || ''; o.grav = d.grav || ''; o.leng = d.leng || ''; o.actualizado = fmt(r.actualizado as string); }
      if (r.seccion === 'gabinete') { o.conclusion = d.conclusion || ''; o.presentacion = d.presentacion || ''; if (d._res) o.res = d._res; }
    });
    return ok({ casos: Object.values(out) });
  },

  /* Buscar paciente para abrir caso (devuelve la lista directa, como el original) */
  async searchPatients(texto: string) {
    const t = String(texto || '').trim();
    const pal = t.normalize('NFD').replace(/[̀-ͯ]/g, '').split(/\s+/).filter(Boolean);
    let consulta = sb().from('pacientes').select('codigo, nombre_completo, fecha_nacimiento, estatus').order('nombre_completo').limit(60);
    if (/^PAT-/i.test(t)) consulta = consulta.ilike('codigo', t + '%');
    else if (pal.length) consulta = consulta.ilike('nombre_completo', '%' + pal[0] + '%');
    const filas = ((await q(consulta)) || []) as Obj[];
    const norm = (s: unknown) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return filas.filter((p) => pal.every((w) => norm(p.nombre_completo + ' ' + p.codigo).includes(norm(w))))
      .map((p) => ({ PatientID: p.codigo, NombreCompleto: p.nombre_completo, FechaNacimiento: p.fecha_nacimiento || '', EstatusPaciente: p.estatus }));
  },

  /* Pruebas en línea desde la Ruta (Escalas): links del consultorio, envíos del paciente y crear un envío */
  async pel_datos(patientId: string) {
    const pac = await q(sb().from('pacientes').select('id, telefono').eq('codigo', patientId).maybeSingle()) as { id: string; telefono: string | null } | null;
    if (!pac) return ok({ enlaces: [], envios: [], telefono: '' });
    const { data: en, error } = await sb().from('pruebas_enlaces').select('id, nombre, informantes, activo, orden').eq('activo', true).order('orden').order('nombre');
    if (error) return ok({ enlaces: [], envios: [], telefono: '', falta: /does not exist|schema cache/i.test(error.message) });
    const { data: ev } = await sb().from('pruebas_envios').select('id, enlace_id, prueba, informante, token, estado, creado_en, contestado_en').eq('paciente_id', pac.id).order('creado_en', { ascending: false });
    return ok({ enlaces: en || [], envios: ev || [], telefono: pac.telefono || '' });
  },
  async pel_crear(patientId: string, enlaceId: string, informante: string) {
    const pac = await q(sb().from('pacientes').select('id, codigo, consultorio_id').eq('codigo', patientId).maybeSingle()) as { id: string; codigo: string; consultorio_id: string } | null;
    if (!pac) throw new Error('No encontré al paciente.');
    const en = await q(sb().from('pruebas_enlaces').select('id, nombre').eq('id', enlaceId).maybeSingle()) as { id: string; nombre: string } | null;
    if (!en) throw new Error('Ese link ya no existe.');
    const { data, error } = await sb().from('pruebas_envios')
      .insert({ consultorio_id: pac.consultorio_id, paciente_id: pac.id, enlace_id: en.id, prueba: en.nombre, informante })
      .select('id, enlace_id, prueba, informante, token, estado, creado_en, contestado_en').single();
    if (error) throw new Error(/row-level security/i.test(error.message) ? 'No tiene permiso para enviar pruebas a este paciente.' : error.message);
    await anotarBitacora('PRUEBA_ENLACE', 'pruebas_envios', pac.codigo, en.nombre + ' (' + informante + ') · desde la Ruta');
    return ok({ envio: data });
  },

  async pel_agregarEnlace(nombre: string, url: string, informantes: string[]) {
    const m = await miConsultorio();
    if (m.rol !== 'admin') throw new Error('Solo el administrador puede agregar links de pruebas.');
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(String(url || '').trim())) throw new Error('El link debe ser el de la aplicación web de Apps Script (empieza con https://script.google.com/ y termina en /exec).');
    const { data, error } = await sb().from('pruebas_enlaces').insert({ consultorio_id: m.consultorio_id, nombre: String(nombre).slice(0, 120), url: String(url).trim(), informantes, orden: 90 })
      .select('id, nombre, informantes, activo, orden').single();
    if (error) throw new Error(error.message);
    await anotarBitacora('PRUEBA_LINK_ALTA', 'pruebas_enlaces', '', String(nombre));
    return ok({ enlace: data });
  },

  /* Observación en el aula: pedirla por el portal de escuelas y traer la última que mandó la escuela */
  async ruta_pedirObsAula(patientId: string, texto: string) {
    const pac = await q(sb().from('pacientes').select('id, escuela_id, autoriza_escuela').eq('codigo', patientId).maybeSingle()) as { id: string; escuela_id: string | null; autoriza_escuela: boolean } | null;
    if (!pac) throw new Error('No encontré al paciente.');
    if (!pac.escuela_id) throw new Error('El paciente no tiene escuela registrada (expediente → datos de ingreso).');
    if (!pac.autoriza_escuela) throw new Error('Falta la autorización de los padres para compartir con la escuela.');
    const { error } = await sb().rpc('nota_para_escuela', { p_paciente: pac.id, p_tipo: 'sugerencia', p_texto: texto });
    if (error) throw new Error(error.message);
    return ok({});
  },
  async ruta_obsAula(patientId: string) {
    const pac = await q(sb().from('pacientes').select('id').eq('codigo', patientId).maybeSingle()) as { id: string } | null;
    if (!pac) return ok({ obs: null });
    const { data } = await sb().from('escuela_notas').select('autor, texto, creado_en').eq('paciente_id', pac.id).eq('de', 'escuela')
      .like('texto', '[OBSERVACIÓN EN EL AULA]%').order('creado_en', { ascending: false }).limit(1);
    const n = (data || [])[0] as { autor: string | null; texto: string; creado_en: string } | undefined;
    if (!n) return ok({ obs: null });
    const m = /alumno\s+(\d+)%.*?compa[ñn]ero\s+(\d+)%/i.exec(n.texto);
    if (!m) return ok({ obs: null });
    const resto = n.texto.split('\n').filter((l) => !/^\[OBSERVACI|^Intervalos/i.test(l)).join(' · ');
    return ok({ obs: { alumno: Number(m[1]), par: Number(m[2]), autor: n.autor || 'escuela', fecha: n.creado_en.slice(0, 10), texto: resto.slice(0, 900) } });
  },

  /* Llenado del historial clínico desde la Ruta: solo campos vacíos, nunca sobrescribe */
  async hc_llenarVacios(patientId: string, campos: Record<string, string>) {
    const pac = await q(sb().from('pacientes').select('id').eq('codigo', patientId).maybeSingle()) as { id: string } | null;
    if (!pac) return ok({ puestos: [] });
    const { data } = await sb().from('historial_clinico').select('datos').eq('paciente_id', pac.id).maybeSingle();
    const actual = ((data as { datos?: Record<string, string> } | null)?.datos) || {};
    const nuevos: Record<string, string> = {};
    Object.entries(campos || {}).forEach(([k, v]) => { if (v && !String(actual[k] || '').trim()) nuevos[k] = v; });
    if (!Object.keys(nuevos).length) return ok({ puestos: [] });
    const { error } = await sb().rpc('hc_guardar', { p_paciente: pac.id, p_cambios: nuevos });
    if (error) throw new Error(error.message);
    return ok({ puestos: Object.keys(nuevos) });
  },
};

/* ================= google.script.run de imitación ================= */
type Runner = Record<string, unknown> & { withSuccessHandler: (f: (r: unknown) => void) => Runner; withFailureHandler: (f: (e: unknown) => void) => Runner };
function crearRunner(ok?: (r: unknown) => void, fail?: (e: unknown) => void): Runner {
  return new Proxy({} as Runner, {
    get(_t, prop: string) {
      if (prop === 'withSuccessHandler') return (f: (r: unknown) => void) => crearRunner(f, fail);
      if (prop === 'withFailureHandler') return (f: (e: unknown) => void) => crearRunner(ok, f);
      const fn = FUNCIONES[prop];
      if (!fn) return undefined;   // así «typeof google.script.run.x === 'function'» dice la verdad
      return (_token: unknown, ...args: unknown[]) => {
        (fn as (...a: unknown[]) => Promise<unknown>)(...args)
          .then((r) => ok && ok(r))
          .catch((e) => {
            const msg = (e as Error)?.message || String(e);
            if (ok && prop !== 'searchPatients') ok({ ok: false, error: msg });
            else if (fail) fail(new Error(msg));
            else console.error(prop, e);
          });
      };
    },
  });
}

const VISTAS_LOCALES = ['ruta', 'guia', 'dxnp'];

export function instalarPuente(nav: (ruta: string) => void) {
  const w = window as unknown as Record<string, unknown>;
  w.google = { script: { run: crearRunner() } };
  w.currentToken = 'plataforma';
  // goToView se define una sola vez: los módulos (TDAH, TEA, Guía, Diagnóstico…) lo envuelven al cargar
  // y esas envolturas deben sobrevivir cuando se vuelve a entrar a la página.
  w.__rutaNav = nav;
  if (!w.__goToViewBase) {
    const base = (v: string) => {
      if (VISTAS_LOCALES.includes(v)) {
        document.querySelectorAll('.ruta-host .view').forEach((s) => s.classList.toggle('active', s.id === 'view-' + v));
        try {
          const u = new URL(window.location.href);
          if (v === 'ruta') u.searchParams.delete('vista'); else { u.searchParams.set('vista', v); u.searchParams.delete('caso'); u.searchParams.delete('tab'); }
          u.searchParams.delete('tablero');
          window.history.replaceState(window.history.state, '', u.pathname + u.search);
        } catch { /* */ }
        window.dispatchEvent(new Event('ruta-vista'));
        window.scrollTo(0, 0);
        return;
      }
      const destino: Record<string, string> = { alta: '/pacientes/nuevo', agendar: '/agenda', pacientes: '/pacientes', buscar: '/pacientes', agenda: '/agenda', dashboard: '/inicio' };
      (w.__rutaNav as (r: string) => void)(destino[v] || '/inicio');
    };
    w.__goToViewBase = base;
    w.goToView = base;
  }
  w.showToast = (m: string, tipo?: string) => {
    let caja = document.getElementById('ru-toasts');
    if (!caja) { caja = document.createElement('div'); caja.id = 'ru-toasts'; document.body.appendChild(caja); }
    const t = document.createElement('div');
    t.className = 'ru-toast ' + (tipo || 'success');
    t.textContent = String(m || '');
    caja.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 400); }, tipo === 'error' ? 7000 : 3800);
  };
}
