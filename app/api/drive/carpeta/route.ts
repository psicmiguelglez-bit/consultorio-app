import { NextResponse, type NextRequest } from 'next/server';
import { miDrive, driveCarpeta, driveExiste, googleConfigurado, ErrorReconectar } from '@/lib/google';

/**
 * Devuelve (y si hace falta crea) la carpeta del paciente en el Drive del psicólogo.
 * Con { subir: true } también entrega un permiso temporal (1 h, solo archivos de la plataforma)
 * para que el navegador suba el PDF directo a Drive, sin límite de tamaño del servidor.
 */
export async function POST(req: NextRequest) {
  try {
    if (!googleConfigurado()) return NextResponse.json({ error: 'Falta configurar Google en Netlify.', codigo: 'sin-claves' }, { status: 400 });
    const { paciente_id, subir } = await req.json();
    if (!paciente_id) return NextResponse.json({ error: 'Falta el paciente' }, { status: 400 });
    const d = await miDrive();
    if (!d.conectado) return NextResponse.json({ error: 'Conecte primero su Google Drive.', codigo: 'sin-conectar' }, { status: 400 });
    const { sb, user, token, raiz } = d;

    const { data: pac, error: e1 } = await sb.from('pacientes').select('id, codigo, nombre_completo, consultorio_id').eq('id', paciente_id).maybeSingle();
    if (e1 || !pac) return NextResponse.json({ error: e1?.message || 'Paciente no encontrado' }, { status: 404 });

    const { data: ya } = await sb.from('carpetas_drive').select('carpeta_id, url').eq('paciente_id', pac.id).eq('user_id', user.id).maybeSingle();
    let carpeta = ya ? await driveExiste(token, ya.carpeta_id) : null;
    if (!carpeta) {
      carpeta = await driveCarpeta(token, `${pac.nombre_completo} · ${pac.codigo}`, raiz);
      const { error } = await sb.from('carpetas_drive').upsert({ paciente_id: pac.id, user_id: user.id, consultorio_id: pac.consultorio_id, carpeta_id: carpeta.id, url: carpeta.webViewLink || null }, { onConflict: 'paciente_id,user_id' });
      if (error) throw new Error(error.message);
    }
    const url = carpeta.webViewLink || 'https://drive.google.com/drive/folders/' + carpeta.id;
    return NextResponse.json({ carpeta_id: carpeta.id, url, consultorio_id: pac.consultorio_id, ...(subir ? { token } : {}) });
  } catch (e) {
    const reconectar = e instanceof ErrorReconectar;
    return NextResponse.json({ error: (e as Error).message, codigo: reconectar ? 'reconectar' : 'error' }, { status: reconectar ? 401 : 500 });
  }
}
