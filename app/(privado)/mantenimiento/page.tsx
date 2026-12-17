'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora, type Miembro } from '@/lib/consultorio';
import { VERSION, FECHA_VERSION } from '@/lib/version';
import { normId, mismoNombreFlexible } from '@/lib/coincidencias';

/**
 * 🛠️ Mantenimiento (solo el administrador de la plataforma):
 *  · Respaldo descargado a esta computadora (.json).
 *  · Autodiagnóstico con semáforo.
 *  · Depuración: nunca borra expedientes, notas, citas ni pagos (NOM-004); solo limpia lo técnico y cancela enlaces vencidos.
 */
type Nivel = 'ok' | 'aviso' | 'mal' | 'info';
type Check = { k: string; t: string; nivel: Nivel; v: string; que?: string; lista?: { t: string; href?: string }[] };
type Envio = { id: string; prueba: string; informante: string; estado: string; creado_en: string; pacientes: { nombre_completo: string } | null };

const TABLAS = ['consultorios', 'miembros', 'pacientes', 'citas', 'pagos', 'recibos', 'altas', 'historial_clinico', 'historial_versiones', 'notas_sesion', 'notas_adendas',
  'referencias', 'paciente_medicamentos', 'ruta_casos', 'ruta_sesiones', 'ruta_puntajes', 'ruta_escalas', 'ruta_eventos', 'ruta_modulos', 'ruta_config',
  'pruebas_enlaces', 'pruebas_envios', 'pendientes', 'escuelas', 'escuela_asignaciones', 'escuela_notas', 'mat_areas', 'mat_objetivos', 'mat_archivos',
  'biblioteca_docs', 'documentos_drive', 'carpetas_drive', 'ajustes', 'bitacora'];
const ICONO: Record<Nivel, string> = { ok: '🟢', aviso: '🟡', mal: '🔴', info: '🔵' };
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const diasAtras = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv-SE', { timeZone: 'America/Tijuana' }); };
const fecha = (iso: string) => new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });

async function todo<T>(q: (desde: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const out: T[] = [];
  for (let d = 0; ; d += 1000) {
    const { data, error } = await q(d);
    if (error) throw new Error(error.message);
    out.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  return out;
}

export default function Mantenimiento() {
  const [yo, setYo] = useState<Miembro | null>(null);
  const [permiso, setPermiso] = useState<boolean | null>(null);
  useEffect(() => {
    (async () => {
      try {
        const m = await miConsultorio(); setYo(m);
        const { data } = await crearClienteNavegador().from('plataforma_admins').select('user_id').eq('user_id', m.user_id).maybeSingle();
        setPermiso(!!data);
      } catch { setPermiso(false); }
    })();
  }, []);
  if (permiso === null) return <p className="mutado">Cargando…</p>;
  if (!permiso || !yo) return <p className="aviso">Esta sección es solo para el administrador de la plataforma.</p>;
  return (
    <>
      <div className="page-header"><div><h2>🛠️ Mantenimiento</h2><p>Respaldo, revisión del sistema y limpieza · solo usted ve esta sección</p></div></div>
      <RespaldoLocal yo={yo} />
      <Diagnostico yo={yo} />
      <EscaneoResultados yo={yo} />
    </>
  );
}

/* ───────────── 1. Respaldo a esta computadora ───────────── */
function RespaldoLocal({ yo }: { yo: Miembro }) {
  const [avance, setAvance] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  async function bajar() {
    setMsg(null);
    const sb = crearClienteNavegador();
    const datos: Record<string, unknown[]> = {}, conteo: Record<string, number> = {};
    try {
      for (const t of TABLAS) {
        setAvance('Leyendo ' + t + '…');
        try {
          datos[t] = await todo<unknown>((d) => {
            const q = sb.from(t).select('*').range(d, d + 999);
            return t === 'consultorios' ? q.eq('id', yo.consultorio_id) : q.eq('consultorio_id', yo.consultorio_id);
          });
          conteo[t] = datos[t].length;
        } catch (e) {
          if (/does not exist|schema cache|column .* does not exist/i.test((e as Error).message)) continue;   // tabla que este consultorio no usa
          throw new Error(t + ': ' + (e as Error).message);
        }
      }
      const sello = new Date().toLocaleString('sv-SE', { timeZone: 'America/Tijuana' }).slice(0, 16).replace(' ', '_').replace(':', '-');
      const blob = new Blob([JSON.stringify({ tipo: 'respaldo-consultorio', version: VERSION, fecha: new Date().toISOString(), consultorio_id: yo.consultorio_id, conteo, datos })], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `Respaldo_${sello}.json`; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      const total = Object.values(conteo).reduce((x, y) => x + y, 0);
      setMsg({ ok: true, t: `Respaldo descargado: ${total.toLocaleString('es-MX')} registros (${conteo.pacientes || 0} pacientes, ${conteo.citas || 0} citas, ${conteo.notas_sesion || 0} notas). Quedó en su carpeta de Descargas.` });
      try { localStorage.setItem('ultimo_respaldo_local', new Date().toISOString()); } catch { /* */ }
      anotarBitacora('RESPALDO_LOCAL', 'todas', sello, Object.entries(conteo).map(([k, v]) => k + ':' + v).join(' '));
    } catch (e) { setMsg({ ok: false, t: 'No se pudo completar: ' + (e as Error).message }); }
    finally { setAvance(''); }
  }
  return (
    <div className="card" style={{ marginBottom: 16 }}><div className="card-body">
      <h3 style={{ marginTop: 0 }}>💾 Respaldo a esta computadora</h3>
      <p style={{ marginTop: 0 }}>Descarga <b>todo</b> el consultorio en un archivo <b>.json</b> (pacientes, citas, notas, pagos, Ruta, cuestionarios…). Úselo <b>antes de correr cualquier SQL</b> y una vez por semana. No necesita Google Drive.</p>
      <button className="boton" onClick={bajar} disabled={!!avance}>{avance ? '⏳ ' + avance : '⬇️ Descargar respaldo'}</button>
      <span className="mutado" style={{ marginLeft: 10, fontSize: 13 }}>También existe el <Link href="/respaldo">respaldo a Google Drive</Link>.</span>
      {msg && <div className={msg.ok ? 'ok-msg' : 'error'} style={{ marginTop: 10, marginBottom: 0 }}>{msg.ok ? '✅ ' : ''}{msg.t}</div>}
      <p className="mutado" style={{ fontSize: 12.5, marginBottom: 0 }}>El archivo tiene datos clínicos: guárdelo en una carpeta privada o en una memoria USB, nunca en un lugar compartido.</p>
    </div></div>
  );
}

/* ───────────── 2. Autodiagnóstico y 3. Depuración ───────────── */
function Diagnostico({ yo }: { yo: Miembro }) {
  const [checks, setChecks] = useState<Check[]>([]);
  const [corriendo, setCorriendo] = useState('');
  const [vencidos, setVencidos] = useState<Envio[]>([]);
  const [hecho, setHecho] = useState('');
  const [fechaRev, setFechaRev] = useState('');

  async function correr() {
    setCorriendo('Revisando…'); setHecho(''); setChecks([]);
    const sb = crearClienteNavegador(), L: Check[] = [];
    const agregar = (c: Check) => { L.push(c); setChecks([...L]); };
    const cid = yo.consultorio_id;

    // Conexión con la base de datos
    setCorriendo('Conexión con la base de datos…');
    const t0 = performance.now();
    const { error: eCon } = await sb.from('consultorios').select('id').eq('id', cid).limit(1);
    const ms = Math.round(performance.now() - t0);
    agregar(eCon ? { k: 'db', t: 'Base de datos (Supabase)', nivel: 'mal', v: 'Sin conexión', que: 'Revise su internet. Si el internet funciona, Supabase puede estar en mantenimiento: espere unos minutos.' }
      : { k: 'db', t: 'Base de datos (Supabase)', nivel: ms > 3000 ? 'aviso' : 'ok', v: `Conectada · respondió en ${ms} ms`, que: ms > 3000 ? 'Respondió lento. Si se repite, revise el internet del consultorio.' : '' });

    // Versión
    agregar({ k: 'ver', t: 'Versión publicada', nivel: 'info', v: `${VERSION} · ${FECHA_VERSION}`, que: 'Si en otra computadora ve una versión distinta, use «Limpiar la memoria de esta computadora» allá.' });

    // Llaves de Netlify y programas de pruebas
    setCorriendo('Probando los programas de pruebas (hasta 30 segundos)…');
    try {
      const r = await fetch('/api/diagnostico', { method: 'POST' });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Error ' + r.status);
      agregar({ k: 'llaves', t: 'Llaves de Google en Netlify', nivel: j.env.google && j.env.googleClave ? 'ok' : 'aviso', v: j.env.google && j.env.googleClave ? 'Completas' : 'Faltan',
        que: j.env.google && j.env.googleClave ? '' : 'Sin ellas no funcionan Drive, Calendar ni los respaldos a Drive. Se ponen en Netlify → Site configuration → Environment variables.' });
      type P = { id: string; nombres: string[]; activos: number; ok: boolean; ms: number; nota: string };
      const ps = j.programas as P[], malos = ps.filter((p) => !p.ok);
      agregar({ k: 'exec', t: 'Programas de pruebas (Apps Script)', nivel: !ps.length ? 'info' : malos.length ? (malos.some((p) => p.activos) ? 'mal' : 'aviso') : 'ok',
        v: ps.length ? `${ps.length - malos.length} de ${ps.length} contestan` : 'No hay links de pruebas',
        que: malos.length ? 'Abra ese proyecto en Apps Script → Implementar → Administrar implementaciones y revise que la implementación esté activa. Si creó una nueva, el enlace cambia y hay que actualizarlo en «⚙️ Mis links».' : '',
        lista: malos.map((p) => ({ t: `${p.nombres.slice(0, 3).join(', ')}${p.nombres.length > 3 ? '…' : ''} · ${p.nota}${p.activos ? '' : ' (links apagados)'}` })) });
    } catch (e) { agregar({ k: 'exec', t: 'Programas de pruebas (Apps Script)', nivel: 'aviso', v: 'No se pudo revisar', que: (e as Error).message }); }

    // Google
    setCorriendo('Google Drive y Calendar…');
    try {
      const g = await (await fetch('/api/google/estado', { cache: 'no-store' })).json();
      agregar({ k: 'g', t: 'Google Drive y Calendar', nivel: g.conectado ? 'ok' : 'aviso', v: g.conectado ? 'Conectado' + (g.correo ? ' · ' + g.correo : '') : 'No conectado',
        que: g.conectado ? '' : 'Conéctelo en Mi cuenta → Google Drive para expedientes, respaldos y agenda en Calendar.' });
    } catch { agregar({ k: 'g', t: 'Google Drive y Calendar', nivel: 'aviso', v: 'No se pudo revisar' }); }

    // Respaldos
    setCorriendo('Respaldos…');
    const { data: ur } = await sb.from('bitacora').select('accion, creado_en').eq('consultorio_id', cid).in('accion', ['RESPALDO', 'RESPALDO_LOCAL']).order('creado_en', { ascending: false }).limit(1);
    const ult = ur?.[0]?.creado_en as string | undefined, dias = ult ? Math.floor((Date.now() - new Date(ult).getTime()) / 86400000) : null;
    agregar({ k: 'resp', t: 'Último respaldo', nivel: dias === null ? 'mal' : dias > 14 ? 'mal' : dias > 7 ? 'aviso' : 'ok',
      v: ult ? `${fecha(ult)} (${dias === 0 ? 'hoy' : 'hace ' + dias + ' días'})` : 'Nunca',
      que: dias === null || dias > 7 ? 'Haga un respaldo ahora con el botón de arriba.' : '' });

    // Datos
    setCorriendo('Revisando los datos…');
    try {
      const pacs = await todo<{ id: string; codigo: string; nombre_completo: string; estatus: string }>((d) => sb.from('pacientes').select('id, codigo, nombre_completo, estatus').eq('consultorio_id', cid).range(d, d + 999));
      const grupos = new Map<string, typeof pacs>();
      pacs.forEach((p) => { const k = norm(p.nombre_completo || ''); if (k) grupos.set(k, [...(grupos.get(k) || []), p]); });
      const dup = Array.from(grupos.values()).filter((g) => g.length > 1);
      agregar({ k: 'dup', t: 'Pacientes con el mismo nombre', nivel: dup.length ? 'aviso' : 'ok', v: dup.length ? `${dup.length} nombres repetidos` : 'Ninguno',
        que: dup.length ? 'Pueden ser hermanos con el mismo nombre o un registro duplicado. Ábralos y, si es duplicado, pase la información al bueno y ponga el otro como BAJA. No se borra nada.' : '',
        lista: dup.flatMap((g) => g.map((p) => ({ t: `${p.nombre_completo} · ${p.codigo} · ${p.estatus}`, href: '/pacientes/' + p.id }))) });

      const { data: abiertas, count: nAb } = await sb.from('citas').select('id, fecha, hora_inicio, pacientes(nombre_completo)', { count: 'exact' })
        .eq('consultorio_id', cid).eq('estatus', 'PROGRAMADA').lt('fecha', diasAtras(1)).order('fecha', { ascending: false }).limit(40);
      agregar({ k: 'citas', t: 'Citas pasadas sin marcar', nivel: nAb ? 'aviso' : 'ok', v: nAb ? `${nAb} siguen como «Programada»` : 'Todas al día',
        que: nAb ? 'Márquelas como Realizada, Faltó o Cancelada en «Estatus de citas»; si no, los cobros y la asistencia salen mal.' : '',
        lista: ((abiertas || []) as unknown as { id: string; fecha: string; hora_inicio: string; pacientes: { nombre_completo: string } | null }[])
          .map((c) => ({ t: `${c.fecha} ${String(c.hora_inicio).slice(0, 5)} · ${c.pacientes?.nombre_completo || 'Paciente'}`, href: `/agenda?fecha=${c.fecha}&cita=${c.id}` })) });

      const desde = new Date(Date.now() - 30 * 86400000).toISOString();
      const { data: ven, error: eVen } = await sb.from('pruebas_envios').select('id, prueba, informante, estado, creado_en, pacientes(nombre_completo)')
        .eq('consultorio_id', cid).in('estado', ['ENVIADO', 'ABIERTO', 'EN_PROCESO']).lt('creado_en', desde).order('creado_en').limit(500);
      const V = (eVen ? [] : (ven || [])) as unknown as Envio[];
      setVencidos(V);
      agregar({ k: 'env', t: 'Cuestionarios enviados sin contestar (más de 30 días)', nivel: V.length ? 'aviso' : 'ok', v: V.length ? `${V.length} pendientes viejos` : 'Ninguno',
        que: V.length ? 'Se pueden cancelar abajo, en Depuración: el enlace deja de funcionar y sale de la lista de pendientes. No se borra nada.' : '' });

      const hace90 = diasAtras(90);
      const activos = pacs.filter((p) => p.estatus === 'ACTIVO');
      const { data: recientes } = await sb.from('citas').select('paciente_id').eq('consultorio_id', cid).gte('fecha', hace90).limit(5000);
      const conCita = new Set(((recientes || []) as { paciente_id: string }[]).map((c) => c.paciente_id));
      const dormidos = activos.filter((p) => !conCita.has(p.id));
      agregar({ k: 'dorm', t: 'Pacientes activos sin citas en 90 días', nivel: dormidos.length ? 'info' : 'ok', v: dormidos.length ? `${dormidos.length} pacientes` : 'Ninguno',
        que: dormidos.length ? 'Puede que hayan dejado el proceso. Si es así, cámbielos a INACTIVO o haga su alta; así los conteos y los pendientes salen reales.' : '',
        lista: dormidos.slice(0, 60).map((p) => ({ t: `${p.nombre_completo} · ${p.codigo}`, href: '/pacientes/' + p.id })) });
    } catch (e) { agregar({ k: 'datos', t: 'Revisión de datos', nivel: 'mal', v: 'No se pudo completar', que: (e as Error).message }); }

    // Esta computadora
    setCorriendo('Esta computadora…');
    let sw = 0; try { sw = (await navigator.serviceWorker?.getRegistrations?.())?.length || 0; } catch { /* */ }
    let uso = ''; try { const est = await navigator.storage?.estimate?.(); if (est?.usage !== undefined) uso = ' · memoria usada ' + (est.usage / 1048576).toFixed(1) + ' MB'; } catch { /* */ }
    agregar({ k: 'nav', t: 'Esta computadora', nivel: navigator.onLine ? 'ok' : 'mal', v: (navigator.onLine ? 'En línea' : 'Sin internet') + uso + (sw ? ' · app instalada' : ''),
      que: 'Si una pantalla se ve rara o con la versión anterior, use «Limpiar la memoria de esta computadora».' });

    setFechaRev(new Date().toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }));
    setCorriendo('');
    const malos = L.filter((c) => c.nivel === 'mal').length, avisos = L.filter((c) => c.nivel === 'aviso').length;
    anotarBitacora('DIAGNOSTICO', 'sistema', VERSION, `${malos} en rojo, ${avisos} en amarillo`);
  }

  async function cancelarVencidos() {
    if (!vencidos.length) return;
    if (!confirm(`Se cancelarán ${vencidos.length} cuestionarios enviados hace más de 30 días que nunca se contestaron. Sus enlaces dejarán de funcionar. No se borra nada. ¿Continuar?`)) return;
    const sb = crearClienteNavegador();
    let n = 0;
    for (let i = 0; i < vencidos.length; i += 100) {
      const ids = vencidos.slice(i, i + 100).map((v) => v.id);
      const { data, error } = await sb.from('pruebas_envios').update({ estado: 'CANCELADO', actualizado_en: new Date().toISOString() }).in('id', ids).select('id');
      if (error) { setHecho('❌ ' + error.message); return; }
      n += (data || []).length;
    }
    await anotarBitacora('DEPURAR', 'pruebas_envios', String(n), 'Canceló cuestionarios sin contestar de más de 30 días');
    setVencidos([]); setHecho(`✅ ${n} cuestionarios vencidos cancelados.`);
    setChecks((cs) => cs.map((c) => c.k === 'env' ? { ...c, nivel: 'ok', v: 'Ninguno (recién depurados)', que: '' } : c));
  }

  async function limpiarMemoria() {
    if (!confirm('Se borrará la memoria temporal de la plataforma en ESTA computadora y la página se recargará con la versión más nueva. Su sesión y sus datos no se tocan. ¿Continuar?')) return;
    try { const regs = await navigator.serviceWorker?.getRegistrations?.(); await Promise.all((regs || []).map((r) => r.unregister())); } catch { /* */ }
    try { const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k))); } catch { /* */ }
    try { sessionStorage.clear(); } catch { /* */ }
    try { ['cache_', 'ruta_cache', 'pel_cache'].forEach((p) => Object.keys(localStorage).filter((k) => k.startsWith(p)).forEach((k) => localStorage.removeItem(k))); } catch { /* */ }
    await anotarBitacora('DEPURAR', 'navegador', '', 'Limpió la memoria de esta computadora');
    location.replace(location.pathname + '?r=' + Date.now());
  }

  const resumen = checks.length && !corriendo ? (checks.some((c) => c.nivel === 'mal') ? 'mal' : checks.some((c) => c.nivel === 'aviso') ? 'aviso' : 'ok') : '';
  return (
    <>
      <div className="card" style={{ marginBottom: 16 }}><div className="card-body">
        <h3 style={{ marginTop: 0 }}>🩺 Autodiagnóstico</h3>
        <p style={{ marginTop: 0 }}>Revisa la conexión, los programas de pruebas, Google, los respaldos y los datos. Solo revisa: no cambia nada.</p>
        <button className="boton" onClick={correr} disabled={!!corriendo}>{corriendo ? '⏳ ' + corriendo : checks.length ? '🔄 Revisar otra vez' : '▶️ Revisar el sistema'}</button>
        {resumen && <span style={{ marginLeft: 12, fontWeight: 600 }}>{resumen === 'ok' ? '🟢 Todo en orden' : resumen === 'aviso' ? '🟡 Hay puntos por atender' : '🔴 Hay algo que requiere atención'} <span className="mutado" style={{ fontWeight: 400, fontSize: 13 }}>· {fechaRev}</span></span>}
        {checks.length > 0 && (
          <table className="data-table" style={{ marginTop: 14 }}>
            <thead><tr><th style={{ width: 36 }}></th><th>Qué se revisó</th><th>Resultado</th><th>Qué hacer</th></tr></thead>
            <tbody>{checks.map((c) => (
              <tr key={c.k}>
                <td style={{ fontSize: 18 }}>{ICONO[c.nivel]}</td>
                <td><b>{c.t}</b></td>
                <td>{c.v}</td>
                <td style={{ fontSize: 12.5 }}>{c.que || '—'}
                  {!!c.lista?.length && (
                    <details style={{ marginTop: 6 }}><summary style={{ cursor: 'pointer', color: 'var(--pizarra)' }}>Ver la lista ({c.lista.length})</summary>
                      <div style={{ marginTop: 4, maxHeight: 220, overflow: 'auto' }}>{c.lista.map((x, i) => <div key={i}>{x.href ? <Link href={x.href} target="_blank">{x.t}</Link> : x.t}</div>)}</div>
                    </details>
                  )}
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div></div>

      <div className="card"><div className="card-body">
        <h3 style={{ marginTop: 0 }}>🧹 Depuración</h3>
        <p style={{ marginTop: 0 }}>Limpia lo técnico. <b>Nunca borra</b> pacientes, expedientes, notas, citas ni pagos: la NOM-004 obliga a conservarlos al menos 5 años. Lo que encuentre el autodiagnóstico (duplicados, citas sin marcar) se corrige a mano desde su lista.</p>
        <div style={{ display: 'grid', gap: 12 }}>
          <div>
            <button className="boton sec" onClick={limpiarMemoria}>🧽 Limpiar la memoria de esta computadora</button>
            <div className="mutado" style={{ fontSize: 12.5, marginTop: 4 }}>Para cuando una pantalla se ve rara, no carga o muestra la versión anterior. No cierra su sesión.</div>
          </div>
          <div>
            <button className="boton sec" onClick={cancelarVencidos} disabled={!vencidos.length}>📲 Cancelar cuestionarios vencidos{vencidos.length ? ` (${vencidos.length})` : ''}</button>
            <div className="mutado" style={{ fontSize: 12.5, marginTop: 4 }}>{checks.length ? (vencidos.length ? 'Enviados hace más de 30 días y nunca contestados. Si se necesita, se vuelve a mandar uno nuevo.' : 'No hay cuestionarios vencidos.') : 'Primero corra el autodiagnóstico.'}</div>
            {vencidos.length > 0 && (
              <details style={{ marginTop: 4, fontSize: 12.5 }}><summary style={{ cursor: 'pointer' }}>Ver cuáles</summary>
                {vencidos.map((v) => <div key={v.id}>{fecha(v.creado_en)} · {v.pacientes?.nombre_completo || 'Paciente'} · {v.prueba} ({v.informante})</div>)}
              </details>
            )}
          </div>
        </div>
        {hecho && <div className={hecho.startsWith('✅') ? 'ok-msg' : 'error'} style={{ marginTop: 12, marginBottom: 0 }}>{hecho}</div>}
      </div></div>
    </>
  );
}

/* ───────────── 4. Escaneo general de resultados (solo el Centro) ───────────── */
type PacE = { id: string; codigo: string; nombre_completo: string; estatus: string | null };
type FilaI = { h: string; f: number; id: string; n: string; t: string };
type Hall = { n: number; ult: string; porNombre: boolean };
type Rep = { pac: PacE; pruebas: Record<string, Hall> };
type Suelto = { id: string; nombre: string; pruebas: Record<string, Hall> };

function EscaneoResultados({ yo }: { yo: Miembro }) {
  const [avance, setAvance] = useState('');
  const [error, setError] = useState('');
  const [rep, setRep] = useState<Rep[] | null>(null);
  const [sueltos, setSueltos] = useState<Suelto[]>([]);
  const [fallas, setFallas] = useState<string[]>([]);
  const [filtro, setFiltro] = useState<'con' | 'sin' | 'todos'>('con');
  const [q, setQ] = useState('');

  async function escanear() {
    setError(''); setRep(null); setSueltos([]); setFallas([]);
    try {
      setAvance('Leyendo sus pacientes…');
      const sb = crearClienteNavegador();
      const pacs = await todo<PacE>((d) => sb.from('pacientes').select('id, codigo, nombre_completo, estatus').eq('consultorio_id', yo.consultorio_id).order('nombre_completo').range(d, d + 999));
      const porCod = new Map(pacs.map((p) => [normId(p.codigo || ''), p]));
      const alias: Record<string, { f: string; id: string; n: string }[]> = {};
      const anotarAlias = (p: PacE, f: string, fila: FilaI) => {
        const L = alias[p.codigo] || (alias[p.codigo] = []);
        const id = fila.id && fila.id !== p.codigo ? fila.id : '', n = fila.n && norm(fila.n) !== norm(p.nombre_completo) ? fila.n : '';
        if ((id || n) && !L.some((x) => x.f === f && x.id === id && x.n === n) && L.length < 20) L.push({ f, id, n });
      };
      const R = new Map<string, Rep>(pacs.map((p) => [p.id, { pac: p, pruebas: {} }]));
      const S = new Map<string, Suelto>(), cache = new Map<string, PacE | null>(), malas: string[] = [];
      const anotar = (dest: Record<string, Hall>, prueba: string, fila: FilaI, porNombre: boolean) => {
        const x = dest[prueba] || (dest[prueba] = { n: 0, ult: '', porNombre });
        x.n++; if (fila.t > x.ult) x.ult = fila.t; if (!porNombre) x.porNombre = false;
      };
      const r0 = await fetch('/api/ruta/escaneo'); const j0 = await r0.json();
      if (!r0.ok) throw new Error(j0.error || 'Sin permiso');
      if (!j0.puente) throw new Error('Falta instalar el Puente de resultados.');
      const fuentes: { clave: string; nombre: string }[] = j0.fuentes || [];
      if (!fuentes.length) throw new Error('No hay programas con SpreadsheetId en ⚙️ Configuración de la Ruta.');
      let hechas = 0;
      const una = async (fu: { clave: string; nombre: string }) => {
        try {
          const r = await fetch('/api/ruta/escaneo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clave: fu.clave }) });
          const j = await r.json();
          if (!r.ok) { malas.push(fu.nombre + ': ' + (j.error || 'error')); return; }
          (j.filas as FilaI[]).forEach((fila) => {
            const nid = fila.id ? normId(fila.id) : '';
            let p: PacE | null | undefined = nid.length >= 6 ? porCod.get(nid) : undefined, porNombre = false;
            if (!p && fila.n) {
              const k = norm(fila.n);
              if (!cache.has(k)) cache.set(k, pacs.find((x) => mismoNombreFlexible(x.nombre_completo, fila.n)) || null);
              p = cache.get(k); porNombre = !!p;
            }
            if (p) {
              anotar(R.get(p.id)!.pruebas, fu.nombre, fila, porNombre);
              // escrito distinto en la hoja: se recuerda para que la Ruta lo encuentre
              if ((fila.id && fila.id !== p.codigo && !porNombre) || (porNombre && norm(fila.n) !== norm(p.nombre_completo))) anotarAlias(p, fu.clave, fila);
            }
            else {
              const k = norm(fila.n || fila.id);
              const s = S.get(k) || { id: fila.id, nombre: fila.n, pruebas: {} };
              if (!s.id && fila.id) s.id = fila.id; if (!s.nombre && fila.n) s.nombre = fila.n;
              S.set(k, s); anotar(s.pruebas, fu.nombre, fila, true);
            }
          });
        } catch { malas.push(fu.nombre + ': no contestó'); }
        finally { hechas++; setAvance(`Revisando programas… ${hechas} de ${fuentes.length}`); }
      };
      setAvance(`Revisando programas… 0 de ${fuentes.length}`);
      for (let i = 0; i < fuentes.length; i += 3) await Promise.all(fuentes.slice(i, i + 3).map(una));
      setRep([...R.values()]); setSueltos([...S.values()].sort((a, b) => (a.nombre || a.id).localeCompare(b.nombre || b.id))); setFallas(malas);
      await sb.from('ajustes').upsert({ consultorio_id: yo.consultorio_id, clave: 'alias_resultados', valor: { mapa: alias, fecha: new Date().toISOString() }, actualizado: new Date().toISOString() });
      const con = [...R.values()].filter((x) => Object.keys(x.pruebas).length).length;
      anotarBitacora('ESCANEO_RESULTADOS', 'ruta_config', '', `${con} de ${pacs.length} pacientes con resultados · ${S.size} sin expediente`);
    } catch (e) { setError((e as Error).message); }
    finally { setAvance(''); }
  }

  const lista = (rep || []).filter((x) => {
    const tiene = Object.keys(x.pruebas).length > 0;
    if (filtro === 'con' && !tiene) return false; if (filtro === 'sin' && tiene) return false;
    return !q || norm(x.pac.nombre_completo + ' ' + x.pac.codigo).includes(norm(q));
  });
  const chips = (P: Record<string, Hall>) => Object.entries(P).sort().map(([k, h]) => (
    <span key={k} className="chip" style={{ margin: '2px 4px 2px 0', display: 'inline-block' }} title={h.porNombre ? 'Encontrado por nombre (no por ID): confirme que sea la misma persona' : 'Encontrado por ID'}>
      {k}{h.n > 1 ? ' ×' + h.n : ''}{h.ult ? ' · ' + h.ult.slice(0, 10) : ''}{h.porNombre ? ' ⚠' : ''}
    </span>));
  function csv() {
    const filas = [['Codigo', 'Paciente', 'Estatus', 'Prueba', 'Veces', 'Ultima fecha', 'Encontrado por']];
    (rep || []).forEach((x) => Object.entries(x.pruebas).forEach(([k, h]) => filas.push([x.pac.codigo, x.pac.nombre_completo, x.pac.estatus || '', k, String(h.n), h.ult, h.porNombre ? 'nombre' : 'ID'])));
    sueltos.forEach((s) => Object.entries(s.pruebas).forEach(([k, h]) => filas.push([s.id, s.nombre, 'SIN EXPEDIENTE', k, String(h.n), h.ult, 'nombre'])));
    const txt = '﻿' + filas.map((f) => f.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' }));
    a.download = 'Escaneo_resultados_' + new Date().toLocaleDateString('sv-SE') + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }
  const con = (rep || []).filter((x) => Object.keys(x.pruebas).length).length;

  return (
    <div className="card" style={{ marginTop: 16 }}><div className="card-body">
      <h3 style={{ marginTop: 0 }}>🔎 Escaneo general de resultados</h3>
      <p style={{ marginTop: 0 }}>Revisa <b>todas</b> las hojas de sus programas de pruebas y cuestionarios (las de ⚙️ Configuración de la Ruta) y le dice qué ha contestado <b>cada paciente</b>, y quién aparece en las hojas pero <b>no tiene expediente</b> en la plataforma. Solo lee: no cambia nada. Úselo de vez en cuando.</p>
      <button className="boton" onClick={escanear} disabled={!!avance}>{avance ? '⏳ ' + avance : '🔎 Escanear ahora'}</button>
      {rep && <button className="boton sec" style={{ marginLeft: 8 }} onClick={csv}>⬇️ Descargar en Excel (.csv)</button>}
      {error && <div className="error" style={{ marginTop: 10 }}>{error}</div>}
      {fallas.length > 0 && <div className="aviso" style={{ marginTop: 10 }}>No se pudieron leer: {fallas.join(' · ')}</div>}
      {rep && <>
        <p style={{ margin: '12px 0 6px' }}><b>{con}</b> de {rep.length} pacientes tienen resultados en sus programas · <b>{sueltos.length}</b> personas en las hojas sin expediente.</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          <select value={filtro} onChange={(e) => setFiltro(e.target.value as 'con' | 'sin' | 'todos')}>
            <option value="con">Con resultados</option><option value="sin">Sin ningún resultado</option><option value="todos">Todos</option>
          </select>
          <input placeholder="Buscar paciente…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div style={{ overflowX: 'auto' }}><table className="tabla">
          <thead><tr><th>Paciente</th><th>Estatus</th><th>Pruebas y cuestionarios encontrados</th><th></th></tr></thead>
          <tbody>{lista.map((x) => (
            <tr key={x.pac.id}>
              <td><Link href={'/pacientes/' + x.pac.id}>{x.pac.nombre_completo}</Link><div className="mutado" style={{ fontSize: 12 }}>{x.pac.codigo}</div></td>
              <td>{x.pac.estatus || 'ACTIVO'}</td>
              <td>{Object.keys(x.pruebas).length ? chips(x.pruebas) : <span className="mutado">—</span>}</td>
              <td>{Object.keys(x.pruebas).length > 0 && <Link className="chip" href={'/ruta?paciente=' + encodeURIComponent(x.pac.codigo)}>🧭 Ruta</Link>}</td>
            </tr>))}</tbody>
        </table></div>
        <p className="mutado" style={{ fontSize: 12.5 }}>⚠ = encontrado por nombre (o con el nombre escrito un poco distinto), no por ID: confirme que sea la misma persona. Los IDs y nombres escritos distinto en las hojas quedan recordados para que la Ruta los encuentre.</p>
        <div className="ok-msg" style={{ marginTop: 8 }}>Para pasar estos resultados a los expedientes de una sola vez: <Link href="/ruta?cargar=todos"><b>📥 Cargar a todas las Rutas</b></Link> (entran como 🟡 por confirmar en cada caso abierto).</div>
        {sueltos.length > 0 && <details style={{ marginTop: 10 }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600 }}>En las hojas, pero sin expediente en la plataforma ({sueltos.length})</summary>
          <p className="mutado" style={{ fontSize: 12.5 }}>Puede ser un paciente que no se ha registrado, o un ID/nombre escrito distinto en el cuestionario. Si es un paciente suyo, corrija el ID en la hoja o registre su ingreso.</p>
          <table className="tabla"><thead><tr><th>Nombre en la hoja</th><th>ID en la hoja</th><th>Encontrado en</th></tr></thead>
            <tbody>{sueltos.map((s, i) => <tr key={i}><td>{s.nombre || '—'}</td><td>{s.id || '—'}</td><td>{chips(s.pruebas)}</td></tr>)}</tbody></table>
        </details>}
      </>}
    </div></div>
  );
}
