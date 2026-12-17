'use client';
import { useCallback, useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora, type Miembro } from '@/lib/consultorio';
import { useCons } from '@/components/ConsDatos';
import { telWhatsApp } from '@/lib/expediente';
import { INFORMANTES } from '@/lib/pruebasEnLinea';

type Enlace = { id: string; nombre: string; url: string; informantes: string[]; activo: boolean; orden: number; global?: boolean };
type Fila = { n: string; v: string; nota?: string; alto?: boolean };
type Envio = { id: string; prueba: string; informante: string; token: string; estado: string; resumen: Record<string, unknown>; creado_en: string; abierto_en: string | null; contestado_en: string | null };
type Pac = { id: string; codigo: string; nombre_completo: string; consultorio_id: string; telefono: string | null };

const ESTADO: Record<string, [string, string]> = {
  ENVIADO: ['📨 Enviado', '#64748b'], ABIERTO: ['👀 Lo abrió', '#0369a1'], EN_PROCESO: ['✍️ A medias', '#b45309'],
  CONTESTADO: ['✅ Contestado', '#15803d'], CANCELADO: ['Cancelado', '#94a3b8'],
};
const fh = (iso: string | null) => (iso ? new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
const linkDe = (t: string) => (typeof window !== 'undefined' ? window.location.origin : '') + '/c/' + t;
/** Nombre para mostrar (los links globales se guardan como «Brújula · …») */
export const nombreVisible = (n: string) => n.replace(/^Br[uú]jula\s*·\s*/i, '');
const txt = (v: unknown): string => (v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v));

/** Resultado que mandó el programa al contestar (cuestionarios libres: tabla, alertas, lectura y respuestas). */
function Resultado({ e, consultorio }: { e: Envio; consultorio: string }) {
  const r = e.resumen || {};
  const tabla = Array.isArray(r.tabla) ? (r.tabla as Fila[]) : null;
  const alertas = Array.isArray(r.alertas) ? (r.alertas as string[]) : r.alertas ? [txt(r.alertas)] : [];
  const resp = Array.isArray(r.respuestas) ? (r.respuestas as string[]) : null;
  const otros = Object.entries(r).filter(([k]) => !['tabla', 'alertas', 'respuestas', 'lectura', 'prueba', 'forma', 'contesta', 'informante', 'comentarios'].includes(k));
  if (r.capturado && Object.keys(r).length === 1) return <p className="mutado" style={{ margin: 0 }}>Contestado en papel y capturado por el psicólogo en su programa ({fh(e.contestado_en)}). Los resultados están en la Ruta clínica → 📂 Resultados y en el 📄 PDF de resultados.</p>;
  if (!Object.keys(r).length) return <p className="mutado" style={{ margin: 0 }}>El programa no mandó resultados a la plataforma: véalos en el programa.</p>;
  return (
    <div className="pel-res">
      <div className="mutado" style={{ fontSize: 12.5 }}>{consultorio} · {txt(r.forma) || nombreVisible(e.prueba)} · contestó {txt(r.contesta) || e.informante} · {fh(e.contestado_en)}</div>
      {alertas.filter(Boolean).map((a, i) => <div key={i} className="bib-aviso" style={{ margin: '6px 0' }}>⚠️ {a}</div>)}
      {tabla && (
        <table className="data-table" style={{ margin: '6px 0' }}><tbody>{tabla.map((f, i) => (
          <tr key={i}><td>{f.n}</td><td style={{ fontWeight: f.alto ? 700 : 400, color: f.alto ? '#b91c1c' : undefined }}>{f.v}</td><td className="mutado" style={{ fontSize: 12.5 }}>{f.nota}</td></tr>
        ))}</tbody></table>
      )}
      {!tabla && otros.length > 0 && (
        <table className="data-table" style={{ margin: '6px 0' }}><tbody>{otros.map(([k, v]) => <tr key={k}><td>{k.replace(/_/g, ' ')}</td><td>{txt(v)}</td></tr>)}</tbody></table>
      )}
      {r.lectura ? <p style={{ margin: '6px 0' }}><b>Lectura:</b> {txt(r.lectura)}</p> : null}
      {r.comentarios ? <p style={{ margin: '6px 0' }}><b>Comentarios:</b> {txt(r.comentarios)}</p> : null}
      {resp && <details open={txt(r.prueba) === 'Anamnesis'}><summary>Respuestas ({resp.length})</summary><ol style={{ margin: '6px 0', paddingLeft: 18, fontSize: 13.5 }}>{resp.map((x, i) => <li key={i} style={{ listStyle: 'none', fontWeight: x.startsWith('— ') ? 700 : 400, marginTop: x.startsWith('— ') ? 6 : 0 }}>{x}</li>)}</ol></details>}
      <p className="mutado" style={{ fontSize: 12, margin: '6px 0 0' }}>Es un tamizaje: interprételo junto con la entrevista y otros informantes.</p>
    </div>
  );
}

/** Pruebas en línea (SQL 21 y 24): mandar el link por WhatsApp, abrirlo aquí, saber si ya lo contestaron y ver el resultado.
 *  El Centro usa sus propios programas; los demás consultorios, los cuestionarios de uso libre (links globales). */
export default function PruebasEnLinea({ codigo }: { codigo: string }) {
  const c = useCons();
  const [yo, setYo] = useState<Miembro | null>(null);
  const [pac, setPac] = useState<Pac | null>(null);
  const [enlaces, setEnlaces] = useState<Enlace[] | null>(null);
  const [envios, setEnvios] = useState<Envio[]>([]);
  const [sel, setSel] = useState('');
  const [inf, setInf] = useState('');
  const [tel, setTel] = useState('');
  const [msg, setMsg] = useState(''); const [err, setErr] = useState(''); const [falta, setFalta] = useState(false);
  const [config, setConfig] = useState(false);
  const [ver, setVer] = useState('');
  const [nuevo, setNuevo] = useState({ nombre: '', url: '', informantes: ['Madre', 'Padre'] as string[] });

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    setYo(await miConsultorio());
    const { data: p } = await sb.from('pacientes').select('id, codigo, nombre_completo, consultorio_id, telefono').eq('codigo', codigo).maybeSingle();
    if (!p) return;
    setPac(p as Pac); setTel((t) => t || String(p.telefono || ''));
    let r1 = await sb.from('pruebas_enlaces').select('id, nombre, url, informantes, activo, orden, global').order('orden').order('nombre') as { data: unknown[] | null; error: { message: string } | null };
    if (r1.error && /global/i.test(r1.error.message)) r1 = await sb.from('pruebas_enlaces').select('id, nombre, url, informantes, activo, orden').order('orden').order('nombre');   // aún sin SQL 24
    const { data: en, error } = r1;
    if (error) { setFalta(/does not exist|schema cache/i.test(error.message)); setEnlaces([]); return; }
    setEnlaces((en || []) as Enlace[]);
    const { data: ev } = await sb.from('pruebas_envios').select('id, prueba, informante, token, estado, resumen, creado_en, abierto_en, contestado_en').eq('paciente_id', p.id).order('creado_en', { ascending: false });
    setEnvios((ev || []) as Envio[]);
  }, [codigo]);
  useEffect(() => { cargar(); }, [cargar]);

  if (falta && !c.centro) return null;
  if (falta) return <div className="bib-aviso" style={{ marginBottom: 12 }}>📲 Pruebas en línea: falta preparar la base de datos (ejecute en Supabase el archivo «SQL 21 pruebas en línea»).</div>;
  if (!pac || enlaces === null) return null;

  const propios = c.centro ? enlaces.filter((e) => !e.global) : enlaces.filter((e) => e.global);   // el Centro manda sus programas; los demás, los libres
  const activos = propios.filter((e) => e.activo);
  const enlace = activos.find((e) => e.id === sel) || null;
  const nombrePila = pac.nombre_completo.split(' ')[0];
  const admin = yo?.rol === 'admin' && !!c.centro;
  const texto = (prueba: string, t: string) =>
    `Hola, le saluda ${c.nombre || 'su psicólogo(a)'}. Le compartimos el cuestionario *${nombreVisible(prueba)}* sobre ${nombrePila}. Puede contestarlo desde su celular en este enlace:\n${linkDe(t)}\n\n${c.centro ? 'Si lo deja a medias, al guardar le aparece un enlace para continuar después. ' : ''}¡Gracias!`;

  async function crear(): Promise<Envio | null> {
    setErr(''); setMsg('');
    if (!enlace) { setErr('Elija la prueba.'); return null; }
    const informante = inf || enlace.informantes[0] || 'Madre';
    const { data, error } = await crearClienteNavegador().from('pruebas_envios')
      .insert({ consultorio_id: pac!.consultorio_id, paciente_id: pac!.id, enlace_id: enlace.id, prueba: enlace.nombre, informante })
      .select('id, prueba, informante, token, estado, resumen, creado_en, abierto_en, contestado_en').single();
    if (error) { setErr(/row-level security/i.test(error.message) ? 'No tiene permiso para enviar pruebas a este paciente.' : error.message); return null; }
    await anotarBitacora('PRUEBA_ENLACE', 'pruebas_envios', pac!.codigo, enlace.nombre + ' (' + informante + ')');
    setEnvios((x) => [data as Envio, ...x]);
    return data as Envio;
  }
  function whatsapp(e: Envio) {
    const n = telWhatsApp(tel);
    window.open('https://wa.me/' + (n.length >= 11 ? n : '') + '?text=' + encodeURIComponent(texto(e.prueba, e.token)), '_blank');
  }
  async function copiar(e: Envio) {
    try { await navigator.clipboard.writeText(texto(e.prueba, e.token)); setMsg('Mensaje con el enlace copiado.'); } catch { prompt('Copie el enlace:', linkDe(e.token)); }
  }
  async function cancelar(e: Envio) {
    if (!confirm('¿Cancelar este enlace? Ya no se podrá abrir.')) return;
    await crearClienteNavegador().from('pruebas_envios').update({ estado: 'CANCELADO', actualizado_en: new Date().toISOString() }).eq('id', e.id);
    cargar();
  }
  // Contestado en papel y capturado por el psicólogo directamente en su programa (sin el link): se marca a mano
  async function capturado(e: Envio) {
    if (!confirm('¿Marcar «' + nombreVisible(e.prueba) + '» como contestado?\n\nÚselo cuando lo contestaron en papel y usted capturó las respuestas en su programa. Los resultados se ven en la Ruta → 📂 Resultados y en el PDF de resultados.')) return;
    const ahora = new Date().toISOString();
    const { error } = await crearClienteNavegador().from('pruebas_envios')
      .update({ estado: 'CONTESTADO', contestado_en: ahora, actualizado_en: ahora, resumen: { ...(e.resumen || {}), capturado: 'En papel; capturado por el psicólogo en su programa' } }).eq('id', e.id);
    if (error) { setErr('No se pudo marcar: ' + error.message); return; }
    setMsg('Marcado como contestado.'); cargar();
  }
  async function agregarEnlace() {
    setErr('');
    const url = nuevo.url.trim();
    if (nuevo.nombre.trim().length < 2) { setErr('Escriba el nombre de la prueba.'); return; }
    if (!/^https:\/\/script\.google\.com\/.+\/exec/.test(url)) { setErr('El link debe ser el de su aplicación web de Apps Script (empieza con https://script.google.com/ y termina en /exec).'); return; }
    if (!nuevo.informantes.length) { setErr('Marque quién la puede contestar.'); return; }
    const { error } = await crearClienteNavegador().from('pruebas_enlaces').insert({ consultorio_id: yo!.consultorio_id, nombre: nuevo.nombre.trim(), url, informantes: nuevo.informantes, orden: enlaces!.length });
    if (error) { setErr(error.message); return; }
    setNuevo({ nombre: '', url: '', informantes: ['Madre', 'Padre'] }); cargar();
  }
  async function activarEnlace(e: Enlace) {
    await crearClienteNavegador().from('pruebas_enlaces').update({ activo: !e.activo }).eq('id', e.id); cargar();
  }

  const pendientes = envios.filter((e) => ['ENVIADO', 'ABIERTO', 'EN_PROCESO'].includes(e.estado)).length;

  return (
    <div className="card pel" data-tour="pel" style={{ marginBottom: 14 }}><div className="card-body">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'baseline' }}>
        <h3 style={{ margin: 0 }}>📲 Pruebas en línea</h3>
        <span className="mutado" style={{ fontSize: 13 }}>{envios.filter((e) => e.estado === 'CONTESTADO').length} contestadas · {pendientes} pendientes</span>
      </div>
      {!activos.length ? (
        <p className="mutado" style={{ margin: '8px 0 0' }}>{admin ? 'Aún no hay links de pruebas. Agréguelos abajo en «⚙️ Mis links de pruebas».' : c.centro ? 'El administrador aún no agrega los links de las pruebas.' : 'Muy pronto: cuestionarios de uso libre para mandar por WhatsApp.'}</p>
      ) : (
        <div className="pel-form">
          <select data-tour="pel-prueba" value={sel} onChange={(e) => { setSel(e.target.value); setInf(''); }}>
            <option value="">Elija la prueba…</option>
            {activos.map((e) => <option key={e.id} value={e.id}>{nombreVisible(e.nombre)}</option>)}
          </select>
          {enlace && (
            <select data-tour="pel-quien" value={inf || enlace.informantes[0]} onChange={(e) => setInf(e.target.value)} style={{ width: 'auto' }}>
              {enlace.informantes.map((i) => <option key={i} value={i}>{i === 'Paciente' ? 'Lo contesta el paciente' : 'Lo contesta: ' + i}</option>)}
            </select>
          )}
          <input data-tour="pel-tel" value={tel} onChange={(e) => setTel(e.target.value)} placeholder="WhatsApp (10 dígitos)" style={{ width: 170 }} />
          <button className="boton chico" data-tour="pel-enviar" disabled={!enlace} onClick={async () => { const e = await crear(); if (e) whatsapp(e); }}>📱 Enviar por WhatsApp</button>
          <button className="boton sec chico" disabled={!enlace} onClick={async () => { const e = await crear(); if (e) copiar(e); }}>📋 Copiar</button>
          <button className="boton sec chico" disabled={!enlace} title="Para que lo llenen en la tablet o computadora del consultorio" onClick={async () => { const e = await crear(); if (e) window.open('/c/' + e.token, '_blank'); }}>🖥️ Abrir aquí</button>
        </div>
      )}
      {msg && <div className="ok-msg" style={{ marginTop: 8 }}>{msg}</div>}
      {err && <div className="error" style={{ marginTop: 8 }}>{err}</div>}

      {envios.length > 0 && (
        <div style={{ overflowX: 'auto', marginTop: 10 }} data-tour="pel-tabla">
          <table className="data-table">
            <thead><tr><th>Prueba</th><th>Quién</th><th>Estado</th><th>Enviado</th><th>Contestado</th><th></th></tr></thead>
            <tbody>{envios.map((e) => (
              <tr key={e.id} className={e.estado === 'CANCELADO' ? 'mutado' : ''}>
                <td><b>{nombreVisible(e.prueba)}</b></td>
                <td>{e.informante}</td>
                <td><span className="pel-est" style={{ background: ESTADO[e.estado]?.[1] }}>{ESTADO[e.estado]?.[0] || e.estado}</span></td>
                <td>{fh(e.creado_en)}</td>
                <td>{fh(e.contestado_en)}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  {e.estado === 'CONTESTADO' && <button className="table-btn" onClick={() => setVer(ver === e.id ? '' : e.id)}>{ver === e.id ? 'Ocultar' : '📊 Ver resultado'}</button>}
                  {e.estado !== 'CANCELADO' && e.estado !== 'CONTESTADO' && (<>
                    <button className="table-btn" title="Volver a mandar el mismo enlace" onClick={() => whatsapp(e)}>📱</button>{' '}
                    <button className="table-btn" title="Copiar mensaje con el enlace" onClick={() => copiar(e)}>📋</button>{' '}
                    <button className="table-btn" title="Abrir aquí" onClick={() => window.open('/c/' + e.token, '_blank')}>🖥️</button>{' '}
                    <button className="table-btn" title="Ya lo contestaron en papel y usted lo capturó en su programa" onClick={() => capturado(e)}>✓ Lo capturé yo</button>{' '}
                    <button className="table-btn" title="Cancelar enlace" onClick={() => cancelar(e)}>✕</button>
                  </>)}
                </td>
              </tr>
            )).flatMap((tr, i) => envios[i].id === ver ? [tr, <tr key={envios[i].id + 'r'}><td colSpan={6}><Resultado e={envios[i]} consultorio={c.nombre || ''} /></td></tr>] : [tr])}</tbody>
          </table>
        </div>
      )}

      {admin && (
        <details className="pel-config" open={config} onToggle={(ev) => setConfig((ev.target as HTMLDetailsElement).open)}>
          <summary>⚙️ Mis links de pruebas ({activos.length})</summary>
          {enlaces.length > 0 && (
            <table className="data-table" style={{ marginTop: 8 }}><tbody>{enlaces.map((e) => (
              <tr key={e.id} className={e.activo ? '' : 'mutado'}>
                <td><b>{e.nombre}</b>{e.global && <span className="mutado"> · para todos los consultorios</span>}<div className="mutado" style={{ fontSize: 11.5, wordBreak: 'break-all' }}>{e.url}</div></td>
                <td>{e.informantes.join(', ')}</td>
                <td><button className="table-btn" onClick={() => activarEnlace(e)}>{e.activo ? 'Desactivar' : 'Activar'}</button></td>
              </tr>
            ))}</tbody></table>
          )}
          <div className="pel-form" style={{ marginTop: 10 }}>
            <input placeholder="Nombre (ej: Vineland-3)" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} style={{ maxWidth: 200 }} />
            <input placeholder="Link de la aplicación web (…/exec)" value={nuevo.url} onChange={(e) => setNuevo({ ...nuevo, url: e.target.value })} style={{ flex: 1, minWidth: 260 }} />
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '8px 0', fontSize: 14 }}>
            <span className="mutado">Quién la contesta:</span>
            {INFORMANTES.map((i) => (
              <label key={i} style={{ display: 'flex', gap: 4, alignItems: 'center', fontWeight: 400 }}>
                <input type="checkbox" style={{ width: 'auto' }} checked={nuevo.informantes.includes(i)}
                  onChange={(ev) => setNuevo({ ...nuevo, informantes: ev.target.checked ? [...nuevo.informantes, i] : nuevo.informantes.filter((x) => x !== i) })} />{i}
              </label>
            ))}
          </div>
          <button className="boton chico" onClick={agregarEnlace}>➕ Agregar link</button>
        </details>
      )}
    </div></div>
  );
}
