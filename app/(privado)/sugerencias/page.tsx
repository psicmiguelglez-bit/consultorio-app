'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { ayudaDe } from '@/lib/ayuda';
import { NIVELES, nivelDe, ESTADOS, TIPOS, BENEFICIOS_ACTIVOS } from '@/lib/participacion';
import { fechaCorta } from '@/lib/opciones';

type Sug = { id: string; autor: string | null; tipo: string; pantalla: string | null; texto: string; estado: string; respuesta: string | null; puntos: number; creado_en: string; user_id: string };
type Part = { user_id: string; autor: string; consultorio: string; enviadas: number; utiles: number; puntos: number; ultima: string };

function Estrellas({ n, grande }: { n: number; grande?: boolean }) {
  return <span className={'sug-estrellas' + (grande ? ' grande' : '')} aria-label={n + ' de 5 estrellas'}>{[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= n ? 'on' : ''}>★</span>)}</span>;
}

function Buzon() {
  const params = useSearchParams();
  const desde = params.get('desde') || '';
  const nombrePantalla = desde ? (ayudaDe(desde.split('?')[0], new URLSearchParams(desde.split('?')[1] || ''))?.t || desde) : '';
  const [tipo, setTipo] = useState('mejora');
  const [texto, setTexto] = useState('');
  const [pantalla, setPantalla] = useState(nombrePantalla);
  const [mias, setMias] = useState<Sug[]>([]);
  const [admin, setAdmin] = useState(false);
  const [todas, setTodas] = useState<Sug[]>([]);
  const [part, setPart] = useState<Part[]>([]);
  const [filtro, setFiltro] = useState('nueva');
  const [msg, setMsg] = useState(''); const [err, setErr] = useState(''); const [enviando, setEnviando] = useState(false);
  const [edit, setEdit] = useState<Record<string, { estado: string; respuesta: string }>>({});

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const { data: { user } } = await sb.auth.getUser();
    const yo = user?.id || '';
    const { data: esAdm } = await sb.rpc('es_plataforma_admin');
    setAdmin(!!esAdm);
    const { data } = await sb.from('sugerencias').select('*').order('creado_en', { ascending: false }).limit(500);
    const filas = (data || []) as Sug[];
    setMias(filas.filter((s) => s.user_id === yo));
    if (esAdm) {
      setTodas(filas);
      const { data: p } = await sb.rpc('plataforma_participacion');
      setPart((p || []) as Part[]);
    }
  }, []);
  useEffect(() => { cargar().catch((e) => setErr(e.message)); }, [cargar]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setMsg('');
    if (texto.trim().length < 10) { setErr('Escriba un poco más (al menos una frase).'); return; }
    setEnviando(true);
    const { error } = await crearClienteNavegador().rpc('enviar_sugerencia', { p_tipo: tipo, p_pantalla: pantalla, p_texto: texto });
    setEnviando(false);
    if (error) { setErr(error.message); return; }
    setTexto(''); setMsg('¡Gracias! Su sugerencia llegó. Ya sumó 1 punto; si se acepta o se hace, gana más.');
    cargar();
  }

  async function calificar(s: Sug) {
    const v = edit[s.id] || { estado: s.estado, respuesta: s.respuesta || '' };
    const { error } = await crearClienteNavegador().rpc('plataforma_calificar_sugerencia', { p_id: s.id, p_estado: v.estado, p_respuesta: v.respuesta });
    if (error) { alert(error.message); return; }
    setEdit((x) => { const y = { ...x }; delete y[s.id]; return y; });
    cargar();
  }

  const puntos = mias.reduce((a, s) => a + (s.puntos || 0), 0);
  const nv = nivelDe(puntos);
  const lista = todas.filter((s) => filtro === 'todas' || s.estado === filtro);

  return (
    <div>
      <h1>💡 Sugerencias y mejoras</h1>
      <p className="mutado" style={{ marginTop: -6 }}>Esta plataforma la hacemos entre todos. Cuéntenos qué mejorar, qué no funciona o qué le gustaría tener.</p>

      <div className="seccion sug-nivel">
        <div className="sug-nivel-cab">
          <Estrellas n={nv.actual?.estrellas || 0} grande />
          <div>
            <b>{nv.actual ? nv.actual.nombre : 'Aún sin estrellas'}</b>
            <div className="mutado">{puntos} {puntos === 1 ? 'punto' : 'puntos'} · {mias.length} {mias.length === 1 ? 'sugerencia enviada' : 'sugerencias enviadas'}</div>
          </div>
        </div>
        <div className="sug-barra" role="progressbar" aria-valuenow={nv.avance} aria-valuemin={0} aria-valuemax={100}><div style={{ width: nv.avance + '%' }} /></div>
        <div className="mutado" style={{ fontSize: 13 }}>
          {nv.sig ? <>Le faltan <b>{nv.faltan}</b> {nv.faltan === 1 ? 'punto' : 'puntos'} para {'★'.repeat(nv.sig.estrellas)} {nv.sig.nombre}.</> : '¡Llegó al nivel más alto! Gracias por tanto.'}
          {' '}Cada sugerencia suma 1 punto; si se acepta, 3; si ya quedó hecha en la plataforma, 5.
        </div>
        <details className="sug-niveles">
          <summary>Ver los niveles{BENEFICIOS_ACTIVOS ? ' y sus beneficios' : ''}</summary>
          <table className="data-table"><tbody>
            {NIVELES.map((n) => <tr key={n.estrellas}><td><Estrellas n={n.estrellas} /></td><td><b>{n.nombre}</b></td><td>desde {n.min} puntos</td>{BENEFICIOS_ACTIVOS && <td>{n.beneficio}</td>}</tr>)}
          </tbody></table>
          {!BENEFICIOS_ACTIVOS && <p className="mutado" style={{ margin: '8px 0 0' }}>Quienes más participen tendrán beneficios en la plataforma; pronto los anunciamos.</p>}
        </details>
      </div>

      <form className="seccion" onSubmit={enviar}>
        <h2>Enviar una sugerencia</h2>
        <div className="buscador" style={{ margin: '10px 0' }}>
          {Object.entries(TIPOS).map(([k, t]) => <button type="button" key={k} className={'chip' + (tipo === k ? ' on' : '')} onClick={() => setTipo(k)}>{t}</button>)}
        </div>
        <label htmlFor="sug_pant">¿En qué pantalla? (opcional)</label>
        <input id="sug_pant" value={pantalla} onChange={(e) => setPantalla(e.target.value)} placeholder="Ej: Agenda, Ingreso de paciente, Ruta clínica…" />
        <label htmlFor="sug_txt" style={{ marginTop: 10, display: 'block' }}>{tipo === 'error' ? '¿Qué pasó? ¿Qué esperaba que pasara?' : tipo === 'opinion' ? 'Su opinión' : '¿Qué le gustaría que cambiara o se agregara?'}</label>
        <textarea id="sug_txt" rows={5} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={3000}
          placeholder={tipo === 'error' ? 'Ej: Al guardar la nota de un paciente adulto me salió un mensaje de error…' : 'Ej: Que en la agenda se pueda ver el color de cada psicólogo…'} />
        <p className="mutado" style={{ fontSize: 12.5, margin: '4px 0 10px' }}>No escriba nombres ni datos de pacientes.</p>
        <button className="boton chico" type="submit" disabled={enviando}>{enviando ? 'Enviando…' : '📨 Enviar'}</button>
        {msg && <span className="aviso-ok" style={{ marginLeft: 10 }}>{msg}</span>}
        {err && <span className="error" role="alert" style={{ marginLeft: 10 }}>{err}</span>}
      </form>

      <div className="seccion">
        <h2>Mis sugerencias</h2>
        {!mias.length && <p className="mutado">Aún no ha enviado ninguna. ¡La primera le da su primera estrella!</p>}
        {mias.map((s) => (
          <div key={s.id} className="sug-item">
            <div className="sug-item-cab">
              <span>{TIPOS[s.tipo] || s.tipo}{s.pantalla ? ' · ' + s.pantalla : ''}</span>
              <span className="sug-estado" style={{ background: ESTADOS[s.estado]?.c }}>{ESTADOS[s.estado]?.t || s.estado}</span>
            </div>
            <div className="sug-texto">{s.texto}</div>
            {s.respuesta && <div className="sug-resp"><b>Respuesta:</b> {s.respuesta}</div>}
            <div className="mutado" style={{ fontSize: 12 }}>{fechaCorta(s.creado_en)} · +{s.puntos} {s.puntos === 1 ? 'punto' : 'puntos'}</div>
          </div>
        ))}
      </div>

      {admin && (<>
        <div className="seccion">
          <h2>🌐 Administración · todas las sugerencias</h2>
          <div className="buscador" style={{ margin: '10px 0' }}>
            {['nueva', 'revisada', 'aceptada', 'hecha', 'descartada', 'todas'].map((k) => (
              <button key={k} type="button" className={'chip' + (filtro === k ? ' on' : '')} onClick={() => setFiltro(k)}>
                {k === 'todas' ? 'Todas' : ESTADOS[k].t} ({k === 'todas' ? todas.length : todas.filter((s) => s.estado === k).length})
              </button>
            ))}
          </div>
          {!lista.length && <p className="mutado">Nada en esta bandeja.</p>}
          {lista.map((s) => {
            const v = edit[s.id] || { estado: s.estado, respuesta: s.respuesta || '' };
            const cambiado = v.estado !== s.estado || v.respuesta !== (s.respuesta || '');
            return (
              <div key={s.id} className="sug-item">
                <div className="sug-item-cab"><span><b>{s.autor || '—'}</b> · {TIPOS[s.tipo]}{s.pantalla ? ' · ' + s.pantalla : ''}</span><span className="mutado">{fechaCorta(s.creado_en)}</span></div>
                <div className="sug-texto">{s.texto}</div>
                <div className="sug-admin">
                  <select value={v.estado} onChange={(e) => setEdit((x) => ({ ...x, [s.id]: { ...v, estado: e.target.value } }))}>
                    {Object.entries(ESTADOS).map(([k, e]) => <option key={k} value={k}>{e.t} ({k === 'aceptada' ? 3 : k === 'hecha' ? 5 : 1} pt)</option>)}
                  </select>
                  <input value={v.respuesta} placeholder="Respuesta para el psicólogo (opcional)" onChange={(e) => setEdit((x) => ({ ...x, [s.id]: { ...v, respuesta: e.target.value } }))} />
                  <button type="button" className="boton chico" disabled={!cambiado} onClick={() => calificar(s)}>Guardar</button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="seccion">
          <h2>🏆 Participación</h2>
          {!part.length ? <p className="mutado">Todavía nadie ha enviado sugerencias.</p> : (
            <table className="data-table">
              <thead><tr><th>Psicólogo</th><th>Consultorio</th><th>Enviadas</th><th>Útiles</th><th>Puntos</th><th>Nivel</th></tr></thead>
              <tbody>{part.map((p) => { const n = nivelDe(Number(p.puntos)); return (
                <tr key={p.user_id}><td>{p.autor}</td><td>{p.consultorio}</td><td>{p.enviadas}</td><td>{p.utiles}</td><td><b>{p.puntos}</b></td><td><Estrellas n={n.actual?.estrellas || 0} /> {n.actual?.nombre || ''}</td></tr>
              ); })}</tbody>
            </table>
          )}
        </div>
      </>)}
    </div>
  );
}

export default function Sugerencias() {
  return <Suspense fallback={null}><Buzon /></Suspense>;
}
