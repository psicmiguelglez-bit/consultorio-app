'use client';
// Modo presentación: para enseñar el programa a colegas sin exponer pacientes ni dinero.
// Cambia, solo en pantalla, nombres, teléfonos, domicilios y textos clínicos por datos ficticios,
// oculta los montos y NO permite guardar cambios (para no grabar datos ficticios).

const CLAVE = 'modo_presentacion';
// dic 2026: el modo presentación se retiró (no se usaba). Si alguien lo tenía prendido, se apaga solo.
export function presentacionActiva() {
  try { localStorage.removeItem(CLAVE); } catch { /* */ }
  return false;
}
export function cambiarPresentacion(on: boolean) {
  try { if (on) localStorage.setItem(CLAVE, '1'); else localStorage.removeItem(CLAVE); } catch { /* */ }
  window.location.reload();
}

const NOMBRES = ['Sofía', 'Mateo', 'Valentina', 'Santiago', 'Regina', 'Diego', 'Camila', 'Emiliano', 'Ximena', 'Leonardo', 'Renata', 'Sebastián', 'Fernanda', 'Daniel', 'Mariana', 'Iker', 'Natalia', 'Andrés', 'Paola', 'Javier'];
const APELLIDOS = ['Hernández', 'García', 'Martínez', 'López', 'González', 'Pérez', 'Rodríguez', 'Sánchez', 'Ramírez', 'Cruz', 'Flores', 'Gómez', 'Morales', 'Vázquez', 'Reyes', 'Jiménez', 'Torres', 'Díaz', 'Ruiz', 'Mendoza'];
function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function nombreFicticio(real: string) {
  const h = hash(real);
  return `${NOMBRES[h % 20]} ${APELLIDOS[(h >>> 5) % 20]} ${APELLIDOS[(h >>> 11) % 20]}`;
}
const telFicticio = (real: string) => '664 ' + String(100 + (hash(real) % 900)) + ' ' + String(1000 + (hash(real + 'x') % 9000));
const OCULTO = 'Contenido clínico oculto en modo presentación.';

const NOMBRE_K = new Set(['nombre_completo', 'madre_nombre', 'padre_nombre', 'tutor_legal', 'emergencia_nombre', 'nombre_paciente', 'esposo_nombre', 'esposa_nombre', 'acompanante', 'medico_tratante']);
const TEL_K = new Set(['telefono', 'madre_telefono', 'padre_telefono', 'emergencia_tel', 'esposo_tel', 'esposa_tel']);
const TEXTO_K = new Set(['domicilio', 'motivo_consulta', 'temas', 'intervencion', 'cambios', 'tareas', 'observaciones', 'subjetivo', 'objetivo',
  'analisis', 'plan', 'comentarios', 'recomendaciones', 'nota_seguimiento', 'notas', 'detalle',
  'motivo_pareja', 'hijos_detalle', 'otros_en_casa', 'medicamentos', 'alergias', 'enfermedades_dx', 'estudios_area', 'religion_otra']);
const DINERO_K = new Set(['monto', 'costo', 'costo_consulta']);

function disfrazar(v: unknown, tabla: string, k?: string): unknown {
  if (Array.isArray(v)) return v.map((x) => disfrazar(x, tabla, k));
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [kk, x] of Object.entries(v as Record<string, unknown>)) {
      // El historial clínico guarda todo en «datos»: se ocultan los textos largos, quedan las opciones cortas
      if (tabla === 'historial_clinico' && kk === 'datos' && x && typeof x === 'object') {
        o[kk] = Object.fromEntries(Object.entries(x as Record<string, unknown>).map(([a, b]) => [a, typeof b === 'string' && b.length > 28 ? OCULTO : b]));
      } else o[kk] = disfrazar(x, tabla, kk);
    }
    return o;
  }
  if (typeof v !== 'string' && typeof v !== 'number') return v;
  if (!k) return v;
  if (NOMBRE_K.has(k) && typeof v === 'string' && v) return nombreFicticio(v);
  if (TEL_K.has(k) && v) return telFicticio(String(v));
  if (k === 'correo' && v) return 'paciente@ejemplo.com';
  if (TEXTO_K.has(k) && typeof v === 'string' && v.trim()) return OCULTO;
  if (DINERO_K.has(k) && v !== null) return 0;
  return v;
}

/** fetch para Supabase: disfraza lo que se lee y bloquea lo que se escribe */
export const fetchPresentacion: typeof fetch = async (entrada, init) => {
  if (!presentacionActiva()) return fetch(entrada, init);
  const url = typeof entrada === 'string' ? entrada : entrada instanceof URL ? entrada.href : entrada.url;
  const metodo = (init?.method || (entrada instanceof Request ? entrada.method : 'GET')).toUpperCase();
  const m = /\/rest\/v1\/(rpc\/)?([a-z_]+)/.exec(url);
  if (!m) return fetch(entrada, init);
  if (metodo !== 'GET' && metodo !== 'HEAD') {
    return new Response(JSON.stringify({ message: 'Modo presentación activo: no se guardan cambios. Desactívelo arriba para trabajar.' }), { status: 403, headers: { 'Content-Type': 'application/json' } });
  }
  const r = await fetch(entrada, init);
  const tipo = r.headers.get('content-type') || '';
  if (!r.ok || !tipo.includes('json')) return r;
  try {
    const datos = await r.clone().json();
    return new Response(JSON.stringify(disfrazar(datos, m[2])), { status: r.status, statusText: r.statusText, headers: r.headers });
  } catch { return r; }
};
