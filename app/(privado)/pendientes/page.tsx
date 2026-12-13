'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio } from '@/lib/consultorio';
import { hoyISO, fechaCorta } from '@/lib/opciones';

type Estado = 'hacer' | 'progreso' | 'hecho';
type Tarea = { id: string; titulo: string; notas: string | null; estado: Estado; fecha_limite: string | null; creado_por: string; asignado_a: string; orden: number; completado_en: string | null; creado: string };
type Persona = { user_id: string; nombre: string; rol: string };
const COLS: { k: Estado; t: string; c: string }[] = [
  { k: 'hacer', t: 'Por hacer', c: '#7c3aed' },
  { k: 'progreso', t: 'En progreso', c: '#ea580c' },
  { k: 'hecho', t: 'Completado', c: '#16a34a' },
];
const VISTAS = [{ k: 'mias', t: 'Mis tareas' }, { k: 'pedi', t: 'Las que asigné' }, { k: 'todas', t: 'Todo lo que veo' }] as const;

export default function Pendientes() {
  const [yo, setYo] = useState('');
  const [rol, setRol] = useState('');
  const [cons, setCons] = useState('');
  const [equipo, setEquipo] = useState<Persona[]>([]);
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [vista, setVista] = useState<(typeof VISTAS)[number]['k']>('mias');
  const [nuevo, setNuevo] = useState('');
  const [fecha, setFecha] = useState('');
  const [para, setPara] = useState('');
  const [editar, setEditar] = useState<Tarea | null>(null);
  const [arrastre, setArrastre] = useState<string | null>(null);
  const [sobre, setSobre] = useState<Estado | null>(null);
  const [error, setError] = useState('');
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const { data, error } = await sb.from('pendientes').select('*').order('orden');
    if (error) { setError(/pendientes/.test(error.message) ? 'Falta correr en Supabase el SQL 22 (pendientes, materiales y recibos).' : error.message); return; }
    // Las completadas hace más de 30 días ya no se muestran
    const lim = new Date(Date.now() - 30 * 864e5).toISOString();
    setTareas(((data as Tarea[]) || []).filter((t) => t.estado !== 'hecho' || !t.completado_en || t.completado_en > lim));
  }, []);
  useEffect(() => {
    miConsultorio().then(async (m) => {
      setYo(m.user_id); setRol(m.rol); setCons(m.consultorio_id); setPara(m.user_id);
      const { data } = await crearClienteNavegador().rpc('mi_equipo', { cid: m.consultorio_id });
      setEquipo((data as Persona[]) || []);
    }).catch((e) => setError((e as Error).message));
    cargar();
  }, [cargar]);

  const nombre = (id: string) => (id === yo ? 'Yo' : equipo.find((p) => p.user_id === id)?.nombre || 'Otra persona');
  const visibles = useMemo(() => tareas.filter((t) => vista === 'todas' || (vista === 'mias' ? t.asignado_a === yo : t.creado_por === yo && t.asignado_a !== yo)), [tareas, vista, yo]);

  async function agregar() {
    const titulo = nuevo.trim();
    if (!titulo || !cons) return;
    setError('');
    const { error } = await crearClienteNavegador().from('pendientes').insert({ consultorio_id: cons, titulo, fecha_limite: fecha || null, asignado_a: para || yo });
    if (error) { setError(error.message); return; }
    setNuevo(''); setFecha('');
    if (para && para !== yo && vista === 'mias') setVista('pedi');
    setPara(yo);
    cargar();
  }
  async function mover(t: Tarea, estado: Estado) {
    if (t.estado === estado) return;
    setTareas((xs) => xs.map((x) => (x.id === t.id ? { ...x, estado } : x)));
    const { error } = await crearClienteNavegador().from('pendientes').update({ estado, orden: Date.now() / 1000 }).eq('id', t.id);
    if (error) setError(error.message);
    cargar();
  }

  const vencida = (t: Tarea) => t.estado !== 'hecho' && !!t.fecha_limite && t.fecha_limite < hoy;
  return (
    <div>
      <div className="fila-titulo">
        <div><h1>✅ Pendientes</h1><div className="mutado">Arrastre las tarjetas entre columnas (en el celular use las flechas). Puede asignar tareas a su equipo.</div></div>
        <div className="grp-tabs" style={{ margin: 0, border: 0 }}>
          {VISTAS.map((v) => <button key={v.k} className={vista === v.k ? 'activo' : ''} onClick={() => setVista(v.k)}>{v.t}</button>)}
        </div>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="seccion pend-nueva" data-tour="pend-nueva">
        <input placeholder="Agregar tarea… (Enter para guardar)" value={nuevo} maxLength={300} onChange={(e) => setNuevo(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') agregar(); }} />
        <label className="pend-mini">Fecha límite<input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>
        {equipo.length > 1 && <label className="pend-mini">Para<select value={para} onChange={(e) => setPara(e.target.value)}>
          {equipo.map((p) => <option key={p.user_id} value={p.user_id}>{p.user_id === yo ? 'Mí' : p.nombre}</option>)}
        </select></label>}
        <button className="boton chico" onClick={agregar} disabled={!nuevo.trim()}>＋ Agregar</button>
      </div>

      <div className="pend-tablero" data-tour="pend-tablero">
        {COLS.map((c, i) => {
          const L = visibles.filter((t) => t.estado === c.k);
          return (
            <div key={c.k} className={'pend-col' + (sobre === c.k ? ' sobre' : '')}
              onDragOver={(e) => { e.preventDefault(); setSobre(c.k); }} onDragLeave={() => setSobre(null)}
              onDrop={(e) => { e.preventDefault(); setSobre(null); const t = tareas.find((x) => x.id === arrastre); if (t) mover(t, c.k); setArrastre(null); }}>
              <div className="pend-col-cab"><i style={{ background: c.c }} /><b>{c.t}</b><span className="pend-cuenta" style={{ color: c.c }}>{L.length}</span></div>
              {L.length === 0 && <div className="pend-vacio">Sin tareas</div>}
              {L.map((t) => (
                <div key={t.id} className={'pend-tarjeta' + (vencida(t) ? ' vencida' : '') + (t.estado === 'hecho' ? ' hecha' : '')} draggable
                  onDragStart={() => setArrastre(t.id)} onDragEnd={() => { setArrastre(null); setSobre(null); }} onClick={() => setEditar(t)}>
                  <div className="pend-tit">{t.titulo}</div>
                  <div className="pend-meta">
                    {t.fecha_limite && <span className={vencida(t) ? 'pend-venc' : ''}>📅 {fechaCorta(t.fecha_limite)}{vencida(t) ? ' · vencida' : t.fecha_limite === hoy ? ' · hoy' : ''}</span>}
                    {t.asignado_a !== yo && <span>👤 {nombre(t.asignado_a)}</span>}
                    {t.creado_por !== yo && <span>de {nombre(t.creado_por)}</span>}
                    {t.notas && <span title={t.notas}>📝</span>}
                  </div>
                  <div className="pend-flechas" onClick={(e) => e.stopPropagation()}>
                    {i > 0 && <button className="chip" aria-label="Mover a la columna anterior" onClick={() => mover(t, COLS[i - 1].k)}>←</button>}
                    {i < COLS.length - 1 && <button className="chip" aria-label="Mover a la siguiente columna" onClick={() => mover(t, COLS[i + 1].k)}>→</button>}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <p className="mutado">Las tareas completadas se ocultan después de 30 días. {rol === 'admin' ? 'Como administrador ve también las que su equipo se asigna entre sí (no las personales de cada quien).' : 'Sus tareas personales solo las ve usted.'}</p>

      {editar && <Editar t={editar} yo={yo} admin={rol === 'admin'} equipo={equipo} onCerrar={() => setEditar(null)} onListo={() => { setEditar(null); cargar(); }} />}
    </div>
  );
}

function Editar({ t, yo, admin, equipo, onCerrar, onListo }: { t: Tarea; yo: string; admin: boolean; equipo: Persona[]; onCerrar: () => void; onListo: () => void }) {
  const [titulo, setTitulo] = useState(t.titulo);
  const [notas, setNotas] = useState(t.notas || '');
  const [fecha, setFecha] = useState(t.fecha_limite || '');
  const [asig, setAsig] = useState(t.asignado_a);
  const [estado, setEstado] = useState<Estado>(t.estado);
  const [error, setError] = useState('');
  const puedeTodo = t.creado_por === yo || admin;
  async function guardar() {
    const cambios: Partial<Tarea> = { notas: notas.trim() || null, estado };
    if (puedeTodo) Object.assign(cambios, { titulo: titulo.trim() || t.titulo, fecha_limite: fecha || null, asignado_a: asig });
    const { error } = await crearClienteNavegador().from('pendientes').update(cambios).eq('id', t.id);
    if (error) { setError(error.message); return; }
    onListo();
  }
  async function borrar() {
    if (!window.confirm('¿Borrar esta tarea?')) return;
    const { error } = await crearClienteNavegador().from('pendientes').delete().eq('id', t.id);
    if (error) { setError(error.message); return; }
    onListo();
  }
  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="fila-titulo" style={{ marginBottom: 6 }}><h2 style={{ margin: 0, fontSize: 18 }}>Tarea</h2><button className="boton sec chico" onClick={onCerrar}>✕</button></div>
        <label>Tarea</label><input value={titulo} disabled={!puedeTodo} maxLength={300} onChange={(e) => setTitulo(e.target.value)} />
        <label>Notas</label><textarea rows={3} value={notas} onChange={(e) => setNotas(e.target.value)} />
        <div className="rejilla">
          <div><label>Estado</label><select value={estado} onChange={(e) => setEstado(e.target.value as Estado)}>{COLS.map((c) => <option key={c.k} value={c.k}>{c.t}</option>)}</select></div>
          <div><label>Fecha límite</label><input type="date" value={fecha} disabled={!puedeTodo} onChange={(e) => setFecha(e.target.value)} /></div>
          {equipo.length > 1 && <div><label>Asignada a</label><select value={asig} disabled={!puedeTodo} onChange={(e) => setAsig(e.target.value)}>
            {equipo.map((p) => <option key={p.user_id} value={p.user_id}>{p.user_id === yo ? 'Mí' : p.nombre}</option>)}</select></div>}
        </div>
        {!puedeTodo && <p className="mutado">Se la asignó otra persona: usted puede cambiar el estado y agregar notas.</p>}
        <div className="acciones" style={{ position: 'static' }}>
          <button className="boton chico" onClick={guardar}>💾 Guardar</button>
          {puedeTodo && <button className="boton sec chico" onClick={borrar}>🗑 Borrar</button>}
          <span className="error" style={{ margin: 0 }}>{error}</span>
        </div>
      </div>
    </div>
  );
}
