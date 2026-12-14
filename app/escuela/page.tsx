'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { fechaCorta, sinAcentos } from '@/lib/opciones';
import ObservacionAula from '@/components/ObservacionAula';

type Acceso = { escuela_id: string; escuela: string; tipo: 'orientador' | 'maestro'; nombre: string; consultorio: string; logo: string | null };
type Alumno = { paciente_id: string; nombre: string; grado: string | null; grupo: string | null; fecha_ingreso: string | null; citas_asistidas: number; ultima_asistencia: string | null; situacion: string; asignado: boolean; notas_nuevas: number };
type Nota = { id: string; autor: string | null; de: 'psicologo' | 'escuela'; tipo: string; texto: string; creado_en: string };
type Msg = { id: string; tipo: string; texto: string; creado_en: string };

const COLOR: Record<string, string> = { 'En proceso': '#0369a1', 'Terminó el proceso': '#15803d', 'Dejó de asistir': '#b45309' };
const fh = (iso: string) => new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const citasTxt = (n: number) => n + ' ' + (n === 1 ? 'cita asistida' : 'citas asistidas');

/** Portal para orientadores y maestros: resumen de los alumnos, retroalimentación y mensajes al psicólogo */
export default function PortalEscuela() {
  const sb = useMemo(() => crearClienteNavegador(), []);
  const [accesos, setAccesos] = useState<Acceso[]>([]);
  const [esc, setEsc] = useState<Acceso | null>(null);
  const [vista, setVista] = useState<'alumnos' | 'mensajes' | 'recursos'>('alumnos');
  const [alumnos, setAlumnos] = useState<Alumno[] | null>(null);
  const [q, setQ] = useState('');
  const [abierto, setAbierto] = useState<Alumno | null>(null);
  const [notas, setNotas] = useState<Nota[]>([]);
  const [mios, setMios] = useState<Msg[]>([]);
  const [tipo, setTipo] = useState('retro');
  const [texto, setTexto] = useState('');
  const [aviso, setAviso] = useState(''); const [err, setErr] = useState(''); const [ocupado, setOcupado] = useState(false);
  const [obs, setObs] = useState(false);

  useEffect(() => {
    sb.rpc('escuela_mis_accesos').then(({ data, error }) => {
      if (error) { setErr(error.message); return; }
      const a = (data || []) as Acceso[]; setAccesos(a);
      let guardada = ''; try { guardada = localStorage.getItem('escuela_sel') || ''; } catch { /* */ }
      setEsc(a.find((x) => x.escuela_id === guardada) || a[0] || null);
    });
  }, [sb]);

  const cargar = useCallback(async () => {
    if (!esc) return;
    const { data, error } = await sb.rpc('escuela_alumnos', { p_escuela: esc.escuela_id });
    if (error) { setErr(error.message); return; }
    setAlumnos((data || []) as Alumno[]);
    const m = await sb.rpc('escuela_mis_mensajes', { p_escuela: esc.escuela_id });
    setMios((m.data || []) as Msg[]);
  }, [sb, esc]);
  useEffect(() => { cargar(); }, [cargar]);

  async function abrir(a: Alumno) {
    setAbierto(a); setNotas([]); setTexto(''); setAviso(''); setErr(''); setTipo('retro'); setObs(false);
    const { data, error } = await sb.rpc('escuela_notas_alumno', { p_escuela: esc!.escuela_id, p_paciente: a.paciente_id });
    if (error) { setErr(error.message); return; }
    setNotas((data || []) as Nota[]);
  }

  async function enviar(paciente: string | null) {
    setErr(''); setAviso('');
    if (texto.trim().length < 3) { setErr('Escriba el mensaje.'); return; }
    setOcupado(true);
    const { error } = await sb.rpc('escuela_escribir', { p_escuela: esc!.escuela_id, p_paciente: paciente, p_tipo: tipo, p_texto: texto });
    setOcupado(false);
    if (error) { setErr(error.message); return; }
    setTexto(''); setAviso('Enviado. ¡Gracias! El psicólogo lo verá en el expediente.');
    if (paciente && abierto) abrir(abierto); else cargar();
  }

  if (!esc) return <main className="entrada"><div className="caja">{err ? <div className="error">{err}</div> : 'Cargando…'}</div></main>;
  const orient = esc.tipo === 'orientador';
  const lista = (alumnos || []).filter((a) => !q || sinAcentos(a.nombre + ' ' + (a.grado || '') + (a.grupo || '')).includes(sinAcentos(q)));
  const asignados = lista.filter((a) => a.asignado);
  const cuenta = (s: string) => (alumnos || []).filter((a) => a.situacion === s).length;
  const botonRetro = (a: Alumno) => <span className="table-btn">💬 Retroalimentación{a.notas_nuevas > 0 && <span className="esc-nuevo">{a.notas_nuevas} nueva{a.notas_nuevas > 1 ? 's' : ''}</span>}</span>;

  return (
    <div className="esc">
      <header className="app-header">
        <div className="marca">
          <img src={esc.logo || '/logo.png'} alt="" />
          <div><b>{esc.consultorio}</b><small>Portal para escuelas</small></div>
        </div>
        <form action="/salir" method="post"><button className="boton sec chico" type="submit">Cerrar sesión</button></form>
      </header>
      <main className="esc-main">
        <div className="esc-cab">
          <div>
            <h1 style={{ margin: 0 }}>{esc.escuela}</h1>
            <div className="mutado">{esc.nombre} · {orient ? 'Orientación / dirección' : 'Maestro(a)'}</div>
          </div>
          {accesos.length > 1 && (
            <select value={esc.escuela_id} onChange={(e) => { const n = accesos.find((x) => x.escuela_id === e.target.value)!; setEsc(n); setAbierto(null); try { localStorage.setItem('escuela_sel', n.escuela_id); } catch { /* */ } }}>
              {accesos.map((a) => <option key={a.escuela_id} value={a.escuela_id}>{a.escuela}</option>)}
            </select>
          )}
        </div>

        <div className="buscador esc-tabs">
          <button className={'chip' + (vista === 'alumnos' ? ' on' : '')} onClick={() => { setVista('alumnos'); setAbierto(null); }}>{orient ? '👥 Alumnos de la escuela' : '👥 Mis alumnos'}</button>
          <button className={'chip' + (vista === 'mensajes' ? ' on' : '')} onClick={() => { setVista('mensajes'); setAbierto(null); setTipo('sugerencia'); setTexto(''); setAviso(''); setErr(''); }}>✉️ Escribir al psicólogo</button>
          <button className={'chip' + (vista === 'recursos' ? ' on' : '')} onClick={() => { setVista('recursos'); setAbierto(null); }}>📚 Recursos para el salón</button>
        </div>

        {vista === 'alumnos' && !abierto && (
          <div className="seccion">
            {orient && alumnos && (
              <div className="esc-resumen">
                <div><b>{alumnos.length}</b><span>alumnos</span></div>
                <div><b style={{ color: COLOR['En proceso'] }}>{cuenta('En proceso')}</b><span>en proceso</span></div>
                <div><b style={{ color: COLOR['Terminó el proceso'] }}>{cuenta('Terminó el proceso')}</b><span>terminaron</span></div>
                <div><b style={{ color: COLOR['Dejó de asistir'] }}>{cuenta('Dejó de asistir')}</b><span>dejaron de asistir</span></div>
              </div>
            )}
            <input type="search" placeholder="Buscar por nombre o grupo…" value={q} onChange={(e) => setQ(e.target.value)} style={{ margin: '4px 0 12px' }} />
            {alumnos === null ? <p className="mutado">Cargando…</p> : !lista.length ? (
              <p className="mutado">{orient ? 'Aún no hay alumnos con autorización de sus padres para compartir información con la escuela.' : 'Todavía no tiene alumnos asignados. El psicólogo se los asigna cuando los padres lo autorizan.'}</p>
            ) : (
              <>
                <div className="esc-tarjetas">
                  {lista.map((a) => (
                    <div key={a.paciente_id} className={'esc-tarjeta' + (a.asignado ? ' clic' : '')} onClick={() => a.asignado && abrir(a)}>
                      <div className="esc-tarjeta-cab"><b>{a.nombre}</b><span className="esc-sit" style={{ background: COLOR[a.situacion] }}>{a.situacion}</span></div>
                      <div className="mutado">{[a.grado, a.grupo].filter(Boolean).join(' ') || 'Sin grupo'} · Ingreso {fechaCorta(a.fecha_ingreso)}</div>
                      <div className="mutado">{citasTxt(a.citas_asistidas)}{a.ultima_asistencia ? ' · última ' + fechaCorta(a.ultima_asistencia) : ''}</div>
                      {a.asignado && <div style={{ marginTop: 6 }}>{botonRetro(a)}</div>}
                    </div>
                  ))}
                </div>
                <div className="esc-tabla" style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead><tr><th>Alumno</th><th>Grado y grupo</th><th>Ingreso</th><th>Citas asistidas</th><th>Última asistencia</th><th>Situación</th><th></th></tr></thead>
                    <tbody>{lista.map((a) => (
                      <tr key={a.paciente_id} className={a.asignado ? 'clic' : ''} onClick={() => a.asignado && abrir(a)}>
                        <td><b>{a.nombre}</b></td>
                        <td>{[a.grado, a.grupo].filter(Boolean).join(' ') || '—'}</td>
                        <td>{fechaCorta(a.fecha_ingreso)}</td>
                        <td style={{ textAlign: 'center' }}>{a.citas_asistidas}</td>
                        <td>{fechaCorta(a.ultima_asistencia)}</td>
                        <td><span className="esc-sit" style={{ background: COLOR[a.situacion] }}>{a.situacion}</span></td>
                        <td>{a.asignado && botonRetro(a)}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              </>
            )}
            {orient && asignados.length === 0 && lista.length > 0 && <p className="mutado" style={{ fontSize: 13 }}>La retroalimentación del psicólogo aparece en los alumnos que le asignen a usted.</p>}
          </div>
        )}

        {vista === 'alumnos' && abierto && (
          <div className="seccion">
            <button className="enlace-btn" onClick={() => { setAbierto(null); cargar(); }}>← Volver a la lista</button>
            <h2 style={{ marginTop: 8 }}>{abierto.nombre}</h2>
            <div className="mutado" style={{ marginBottom: 12 }}>
              {[abierto.grado, abierto.grupo].filter(Boolean).join(' ') || 'Sin grupo'} · Ingreso {fechaCorta(abierto.fecha_ingreso)} · {citasTxt(abierto.citas_asistidas)} · <b style={{ color: COLOR[abierto.situacion] }}>{abierto.situacion}</b>
            </div>
            <div className="esc-hilo">
              {!notas.length && <p className="mutado">El psicólogo todavía no ha escrito retroalimentación de este alumno. Usted puede escribirle primero.</p>}
              {notas.map((n) => (
                <div key={n.id} className={'esc-nota ' + n.de}>
                  <div className="esc-nota-cab"><b>{n.de === 'psicologo' ? (n.autor || 'Psicólogo') : 'Usted'}</b> · {n.tipo === 'sugerencia' ? '💡 Sugerencia' : '📝 Retroalimentación'} · <span className="mutado">{fh(n.creado_en)}</span></div>
                  <div style={{ whiteSpace: 'pre-wrap' }}>{n.texto}</div>
                </div>
              ))}
            </div>
            <button type="button" className="boton sec chico" style={{ margin: '4px 0 10px' }} onClick={() => setObs((x) => !x)}>{obs ? 'Cerrar la observación' : '🔎 Observación en el aula (15 min)'}</button>
            {obs && <ObservacionAula nombre={abierto.nombre.split(' ')[0]} cerrar={() => setObs(false)} enviar={async (t) => {
              setErr('');
              const { error } = await sb.rpc('escuela_escribir', { p_escuela: esc!.escuela_id, p_paciente: abierto.paciente_id, p_tipo: 'retro', p_texto: t });
              if (error) { setErr(error.message); return false; }
              await abrir(abierto); setAviso('Observación enviada. ¡Gracias! El psicólogo la verá en el expediente.'); return true;
            }} />}
            {!obs && <div className="esc-form">
              <div className="buscador" style={{ margin: '0 0 8px' }}>
                <button type="button" className={'chip' + (tipo === 'retro' ? ' on' : '')} onClick={() => setTipo('retro')}>📝 Cómo lo veo en clase</button>
                <button type="button" className={'chip' + (tipo === 'sugerencia' ? ' on' : '')} onClick={() => setTipo('sugerencia')}>💡 Sugerencia o pregunta</button>
              </div>
              <textarea rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={4000}
                placeholder={tipo === 'retro' ? 'Ej: Esta semana entregó todas las tareas; le cuesta concentrarse después del recreo…' : 'Ej: ¿Conviene darle más tiempo en los exámenes?'} />
              <button className="boton chico" disabled={ocupado} onClick={() => enviar(abierto.paciente_id)}>{ocupado ? 'Enviando…' : '📨 Enviar al psicólogo'}</button>
              {aviso && <span className="aviso-ok" style={{ marginLeft: 10 }}>{aviso}</span>}
              {err && <span className="error" style={{ marginLeft: 10 }}>{err}</span>}
            </div>}
            {obs && (aviso || err) && <p>{aviso && <span className="aviso-ok">{aviso}</span>}{err && <span className="error">{err}</span>}</p>}
          </div>
        )}

        {vista === 'mensajes' && (
          <div className="seccion">
            <h2>Escribir al psicólogo</h2>
            <p className="mutado" style={{ marginTop: 0 }}>Comentarios, sugerencias o necesidades generales de la escuela (talleres, pláticas, casos que le preocupan…). Para algo de un alumno en particular, ábralo en la lista.</p>
            <div className="buscador" style={{ margin: '0 0 8px' }}>
              <button type="button" className={'chip' + (tipo === 'sugerencia' ? ' on' : '')} onClick={() => setTipo('sugerencia')}>💡 Sugerencia</button>
              <button type="button" className={'chip' + (tipo === 'retro' ? ' on' : '')} onClick={() => setTipo('retro')}>📝 Comentario</button>
            </div>
            <textarea rows={5} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={4000} placeholder="Escriba aquí…" style={{ width: '100%', boxSizing: 'border-box' }} />
            <button className="boton chico" disabled={ocupado} onClick={() => enviar(null)}>{ocupado ? 'Enviando…' : '📨 Enviar'}</button>
            {aviso && <span className="aviso-ok" style={{ marginLeft: 10 }}>{aviso}</span>}
            {err && <span className="error" style={{ marginLeft: 10 }}>{err}</span>}
            {mios.length > 0 && (<>
              <h2 style={{ marginTop: 20 }}>Lo que ha enviado</h2>
              {mios.map((m) => <div key={m.id} className="esc-nota escuela"><div className="esc-nota-cab">{m.tipo === 'sugerencia' ? '💡 Sugerencia' : '📝 Comentario'} · <span className="mutado">{fh(m.creado_en)}</span></div><div style={{ whiteSpace: 'pre-wrap' }}>{m.texto}</div></div>)}
            </>)}
          </div>
        )}

        {vista === 'recursos' && (
          <div className="seccion">
            <h2>📚 Recursos para el salón</h2>
            <p>Muy pronto encontrará aquí ejercicios para trabajar con sus alumnos: <b>conciencia fonológica, lectura, escritura, cálculo, atención (TDAH) y lenguaje</b>.</p>
            <p className="mutado">Son material de práctica para el salón, no pruebas de evaluación.</p>
          </div>
        )}

        <p className="mutado esc-pie">🔒 Información confidencial que los padres o tutores autorizaron compartir con la escuela. Úsela solo para apoyar al alumno; no la comparta, no la copie ni la imprima fuera de la escuela.</p>
      </main>
    </div>
  );
}
