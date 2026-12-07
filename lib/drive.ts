'use client';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { presentacionActiva } from '@/lib/presentacion';

export type EstadoDrive = { configurado: boolean; conectado: boolean; correo?: string | null; desde?: string | null; faltaSQL?: boolean };
export async function estadoDrive(): Promise<EstadoDrive> {
  const r = await fetch('/api/google/estado', { cache: 'no-store' });
  try { return await r.json(); } catch { return { configurado: false, conectado: false }; }
}
export const urlConectar = (volver?: string) => '/api/google/conectar?volver=' + encodeURIComponent(volver || window.location.pathname);

class ErrorDrive extends Error { constructor(m: string, public codigo?: string) { super(m); } }
export { ErrorDrive };

async function carpeta(paciente_id: string, subir = false) {
  if (presentacionActiva()) throw new ErrorDrive('Modo presentación activo: Drive está desactivado para no mostrar archivos reales.');
  const r = await fetch('/api/drive/carpeta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paciente_id, subir }) });
  const j = await r.json().catch(() => ({ error: 'Respuesta inválida del servidor' }));
  if (!r.ok) throw new ErrorDrive(j.error || 'No se pudo abrir Drive', j.codigo);
  return j as { carpeta_id: string; url: string; consultorio_id: string; token?: string };
}

/** Abre la carpeta del paciente (la crea si no existe). Abre la pestaña antes para que el navegador no la bloquee. */
export async function abrirCarpeta(paciente_id: string) {
  const w = window.open('about:blank', '_blank');
  try {
    const c = await carpeta(paciente_id);
    if (w) w.location.href = c.url; else window.open(c.url, '_blank');
    return c.url;
  } catch (e) {
    try { w?.close(); } catch { /* */ }
    throw e;
  }
}

/** Nombre de archivo ordenable: «2026-12-06 · Prueba · WISC-IV.pdf» */
export function nombreArchivo(fecha: string, tipo: string, nombre: string, ext = 'pdf') {
  const limpio = (s: string) => s.replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim();
  return [fecha, limpio(tipo), limpio(nombre)].filter(Boolean).join(' · ') + '.' + ext;
}

/** Sube un archivo (o un PDF generado) directo al Drive del psicólogo y lo anota en la lista del paciente */
export async function subirArchivo(paciente_id: string, archivo: Blob, nombre: string, tipo: string) {
  const c = await carpeta(paciente_id, true);
  const meta = { name: nombre, parents: [c.carpeta_id] };
  const fd = new FormData();
  fd.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' }));
  fd.append('file', archivo);
  const r = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', {
    method: 'POST', headers: { Authorization: 'Bearer ' + c.token }, body: fd,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ErrorDrive('Drive no aceptó el archivo: ' + (j.error?.message || r.status));
  const sb = crearClienteNavegador();
  await sb.from('documentos_drive').insert({ paciente_id, consultorio_id: c.consultorio_id, nombre, tipo, archivo_id: j.id, url: j.webViewLink || null });
  return { id: j.id as string, url: (j.webViewLink as string) || c.url };
}

export function mensajeDrive(e: unknown) {
  const x = e as ErrorDrive;
  if (x.codigo === 'sin-conectar') return 'Primero conecte su Google Drive (Mi cuenta → Google Drive).';
  if (x.codigo === 'sin-claves') return 'Falta terminar la configuración de Google en Netlify.';
  return x.message || String(e);
}

/** Crea o actualiza la hoja «Pacientes del consultorio» (datos de ingreso) en el Drive del psicólogo y la abre */
export async function hojaPacientes() {
  if (presentacionActiva()) throw new ErrorDrive('Modo presentación activo: Drive está desactivado para no mostrar datos reales.');
  const w = window.open('about:blank', '_blank');
  try {
    const r = await fetch('/api/drive/hoja-pacientes', { method: 'POST' });
    const j = await r.json().catch(() => ({ error: 'Respuesta inválida del servidor' }));
    if (!r.ok) throw new ErrorDrive(j.error || 'No se pudo crear la hoja', j.codigo);
    if (w) w.location.href = j.url; else window.open(j.url, '_blank');
    return j as { url: string; total: number; nueva: boolean };
  } catch (e) {
    try { w?.close(); } catch { /* */ }
    throw e;
  }
}
