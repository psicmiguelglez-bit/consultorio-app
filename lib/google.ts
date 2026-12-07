// Solo servidor: conexión con el Google Drive de cada psicólogo.
// Permiso «drive.file»: la plataforma solo ve los archivos y carpetas que ella misma crea.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';
import { crearClienteServidor } from '@/lib/supabase/server';

export const ALCANCE = 'https://www.googleapis.com/auth/drive.file openid email';
export const CARPETA_RAIZ = 'Expedientes del consultorio';

export function googleConfigurado() {
  return !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_TOKEN_KEY);
}
export const redireccion = (origen: string) => origen + '/api/google/callback';

// ── Cifrado del permiso (AES-256-GCM con la llave de Netlify) ──
const llave = () => createHash('sha256').update(String(process.env.GOOGLE_TOKEN_KEY)).digest();
export function cifrar(t: string) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', llave(), iv);
  const x = Buffer.concat([c.update(t, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), x].map((b) => b.toString('base64')).join('.');
}
export function descifrar(s: string) {
  const [iv, tag, x] = s.split('.').map((b) => Buffer.from(b, 'base64'));
  const d = createDecipheriv('aes-256-gcm', llave(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(x), d.final()]).toString('utf8');
}

// ── Tokens ──
export async function canjearCodigo(code: string, origen: string) {
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, redirect_uri: redireccion(origen), grant_type: 'authorization_code' }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error_description || j.error || 'Google rechazó la conexión');
  return j as { access_token: string; refresh_token?: string; id_token?: string; scope?: string };
}
export async function tokenDeAcceso(refresh: string) {
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ refresh_token: refresh, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, grant_type: 'refresh_token' }),
  });
  const j = await r.json();
  if (!r.ok) {
    if (j.error === 'invalid_grant') throw new ErrorReconectar();
    throw new Error(j.error_description || j.error || 'No se pudo renovar el permiso de Drive');
  }
  return j.access_token as string;
}
export class ErrorReconectar extends Error {
  constructor() { super('El permiso de Google Drive venció o se quitó. Vuelva a conectar su Drive.'); }
}

// ── Drive ──
type Archivo = { id: string; webViewLink?: string; trashed?: boolean };
export async function driveCarpeta(token: string, nombre: string, padre?: string | null): Promise<Archivo> {
  const r = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,webViewLink', {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: nombre, mimeType: 'application/vnd.google-apps.folder', ...(padre ? { parents: [padre] } : {}) }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error('Drive: ' + (j.error?.message || r.status));
  return j;
}
/** ¿Sigue existiendo (y fuera de la papelera)? */
export async function driveExiste(token: string, id: string): Promise<Archivo | null> {
  const r = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=id,webViewLink,trashed`, { headers: { Authorization: 'Bearer ' + token } });
  if (r.status === 404) return null;
  const j = await r.json();
  if (!r.ok) throw new Error('Drive: ' + (j.error?.message || r.status));
  return j.trashed ? null : j;
}

/** Conexión del usuario actual con su token de acceso listo */
export async function miDrive() {
  const sb = await crearClienteServidor();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) throw new Error('Sesión terminada; vuelva a entrar.');
  const { data, error } = await sb.from('google_drive').select('token_cifrado, carpeta_raiz_id, correo').eq('user_id', user.id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return { sb, user, conectado: false as const };
  let refresh: string;
  try { refresh = descifrar(data.token_cifrado); } catch { throw new ErrorReconectar(); }
  const token = await tokenDeAcceso(refresh);
  // Carpeta general de expedientes (la plataforma guarda su id; si ya existía con otro nombre, se sigue usando)
  let raiz = data.carpeta_raiz_id ? await driveExiste(token, data.carpeta_raiz_id) : null;
  if (!raiz) {
    raiz = await driveCarpeta(token, CARPETA_RAIZ);
    await sb.from('google_drive').update({ carpeta_raiz_id: raiz.id }).eq('user_id', user.id);
  }
  return { sb, user, conectado: true as const, token, raiz: raiz.id, correo: data.correo as string | null };
}

/** Sube un archivo a Drive (opcionalmente convertido a un tipo de Google, p. ej. hoja de cálculo) */
export async function driveSubir(token: string, opts: { nombre: string; tipo: string; contenido: Buffer; padre?: string | null; convertirA?: string }): Promise<Archivo> {
  const limite = 'limite' + Date.now();
  const meta = JSON.stringify({ name: opts.nombre, ...(opts.convertirA ? { mimeType: opts.convertirA } : {}), ...(opts.padre ? { parents: [opts.padre] } : {}) });
  const cuerpo = Buffer.concat([
    Buffer.from(`--${limite}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${limite}\r\nContent-Type: ${opts.tipo}\r\n\r\n`),
    opts.contenido, Buffer.from(`\r\n--${limite}--`),
  ]);
  const r = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'multipart/related; boundary=' + limite }, body: new Uint8Array(cuerpo),
  });
  const j = await r.json();
  if (!r.ok) throw new Error('Drive no aceptó «' + opts.nombre + '»: ' + (j.error?.message || r.status));
  return j;
}
/** Busca una carpeta por nombre dentro de otra (solo las que creó la plataforma) o la crea */
export async function driveSubcarpeta(token: string, nombre: string, padre: string): Promise<Archivo> {
  const q = `name = '${nombre.replace(/'/g, "\\'")}' and '${padre}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const r = await fetch('https://www.googleapis.com/drive/v3/files?fields=files(id,webViewLink)&q=' + encodeURIComponent(q), { headers: { Authorization: 'Bearer ' + token } });
  const j = await r.json();
  if (r.ok && j.files?.[0]) return j.files[0];
  return driveCarpeta(token, nombre, padre);
}
