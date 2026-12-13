'use client';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { sinAcentos } from '@/lib/opciones';
import { AREAS_SUGERIDAS, COLORES, ICONOS } from '@/lib/materialesSugeridos';

type Area = { id: string; nombre: string; descripcion: string | null; color: string; icono: string; orden: number };
type Obj = { id: string; area_id: string; titulo: string; descripcion: string | null; actividades: string | null; edades: string | null; orden: number };
type Arch = { id: string; area_id: string; objetivo_id: string | null; titulo: string; archivo: string; nombre_archivo: string | null; tipo: string | null; tamano: number | null; creado: string };
const col = (c: string) => COLORES[c] || COLORES.azul;
const peso = (n: number | null) => !n ? '' : n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB';
const icoArchivo = (t: string | null) => !t ? '📄' : t.includes('pdf') ? '📕' : t.startsWith('image') ? '🖼️' : t.startsWith('audio') ? '🎵' : /word/.test(t) ? '📘' : /presentation|powerpoint/.test(t) ? '📙' : /sheet|excel/.test(t) ? '📗' : '📄';

export default function Materiales() {
  return <Suspense fallback={<p className="mutado">Cargando…</p>}><MaterialesInner /></Suspense>;
}

function MaterialesInner() {
  const router = useRouter();
  const ruta = usePathname();
  const sp = useSearchParams();
  const areaId = sp.get('area');
  const [cons, setCons] = useState('');
  const [areas, setAreas] = useState<Area[]>([]);
  const [objs, setObjs] = useState<Obj[]>([]);
  const [archs, setArchs] = useState<Arch[]>([]);
  const [q, setQ] = useState('');
  const [editArea, setEditArea] = useState<Partial<Area> | null>(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const [a, o, f] = await Promise.all([
      sb.from('mat_areas').select('*').order('orden'),
      sb.from('mat_objetivos').select('*').order('orden'),
      sb.from('mat_archivos').select('*').order('creado', { ascending: false }),
    ]);
    const e = a.error || o.error || f.error;
    if (e) setError(/mat_/.test(e.message) ? 'Falta correr en Supabase el SQL 22 (pendientes, materiales y recibos).' : e.message);
    setAreas((a.data as Area[]) || []); setObjs((o.data as Obj[]) || []); setArchs((f.data as Arch[]) || []);
    setCargando(false);
  }, []);
  useEffect(() => { miConsultorio().then((m) => setCons(m.consultorio_id)).catch((e) => setError((e as Error).message)); cargar(); }, [cargar]);

  async function sugeridas() {
    if (!cons) return;
    setError('');
    const sb = crearClienteNavegador();
    const ya = new Set(areas.map((a) => sinAcentos(a.nombre)));
    for (const [i, s] of AREAS_SUGERIDAS.entries()) {
      if (ya.has(sinAcentos(s.nombre))) continue;
      const { data, error } = await sb.from('mat_areas').insert({ consultorio_id: cons, nombre: s.nombre, descripcion: s.descripcion, color: s.color, icono: s.icono, orden: i }).select('id').single();
      if (error) { setError(error.message); break; }
      await sb.from('mat_objetivos').insert(s.objetivos.map((o, j) => ({ consultorio_id: cons, area_id: (data as { id: string }).id, titulo: o.titulo, actividades: o.actividades, edades: o.edades || null, orden: j })));
    }
    cargar();
  }

  const area = areas.find((a) => a.id === areaId);
  const lista = useMemo(() => {
    const pal = sinAcentos(q).split(/\s+/).filter(Boolean);
    if (!pal.length) return areas;
    return areas.filter((a) => {
      const texto = sinAcentos([a.nombre, a.descripcion, ...objs.filter((o) => o.area_id === a.id).map((o) => o.titulo + ' ' + (o.actividades || '')), ...archs.filter((f) => f.area_id === a.id).map((f) => f.titulo)].join(' '));
      return pal.every((w) => texto.includes(w));
    });
  }, [areas, objs, archs, q]);

  if (areaId && area) return <DetalleArea area={area} cons={cons} objs={objs.filter((o) => o.area_id === area.id)} archs={archs.filter((f) => f.area_id === area.id)}
    onVolver={() => router.push(ruta)} onCambio={cargar} onEditar={() => setEditArea(area)} editArea={editArea} setEditArea={setEditArea} />;

  return (
    <div>
      <div className="fila-titulo">
        <div><h1>🧰 Materiales de intervención</h1><div className="mutado">Biblioteca de recursos terapéuticos por área: objetivos, actividades y archivos para usar en sesión</div></div>
        <button className="boton chico" data-tour="mat-nueva" onClick={() => setEditArea({ color: 'azul', icono: '📁' })}>＋ Nueva área</button>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="buscador"><input placeholder="Buscar área, objetivo, actividad o archivo…" value={q} onChange={(e) => setQ(e.target.value)} /></div>

      {!cargando && areas.length === 0 && !error && (
        <div className="seccion" style={{ textAlign: 'center', padding: 30 }}>
          <p style={{ fontSize: 16, marginTop: 0 }}>Todavía no tiene áreas.</p>
          <p className="mutado">Puede crear las suyas o empezar con 10 áreas sugeridas (lenguaje, atención y funciones ejecutivas, memoria, lectoescritura, cálculo, regulación emocional, conducta, habilidades sociales, motricidad fina y autonomía), cada una con objetivos y actividades de ejemplo que puede editar.</p>
          <button className="boton chico" onClick={sugeridas}>✨ Agregar áreas sugeridas</button>
        </div>
      )}

      <div className="mat-rejilla" data-tour="mat-rejilla">
        {lista.map((a) => {
          const n = objs.filter((o) => o.area_id === a.id).length, nf = archs.filter((f) => f.area_id === a.id).length;
          return (
            <button key={a.id} className="mat-tarjeta" onClick={() => router.push(ruta + '?area=' + a.id)}>
              <span className="mat-icono" style={{ background: col(a.color).fondo }}>{a.icono}</span>
              <span className="mat-txt">
                <b>{a.nombre}</b>
                {a.descripcion && <span className="mat-desc">{a.descripcion}</span>}
                <span className="mat-cuenta" style={{ color: col(a.color).tinta }}>{n} objetivo{n === 1 ? '' : 's'}{nf ? ` · ${nf} archivo${nf === 1 ? '' : 's'}` : ''}</span>
              </span>
            </button>
          );
        })}
      </div>
      {areas.length > 0 && areas.length < AREAS_SUGERIDAS.length && <p className="mutado"><button className="enlace-btn" style={{ padding: 0 }} onClick={sugeridas}>✨ Agregar las áreas sugeridas que me falten</button></p>}

      {editArea && <EditarArea a={editArea} cons={cons} onCerrar={() => setEditArea(null)} onListo={() => { setEditArea(null); cargar(); }} />}
    </div>
  );
}

function DetalleArea({ area, cons, objs, archs, onVolver, onCambio, onEditar, editArea, setEditArea }: {
  area: Area; cons: string; objs: Obj[]; archs: Arch[]; onVolver: () => void; onCambio: () => void; onEditar: () => void;
  editArea: Partial<Area> | null; setEditArea: (a: Partial<Area> | null) => void;
}) {
  const [editObj, setEditObj] = useState<Partial<Obj> | null>(null);
  const [subir, setSubir] = useState<{ objetivo_id: string | null } | null>(null);
  const [error, setError] = useState('');
  async function abrir(f: Arch) {
    const { data, error } = await crearClienteNavegador().storage.from('materiales').createSignedUrl(f.archivo, 600);
    if (error || !data) { setError(error?.message || 'No se pudo abrir'); return; }
    window.open(data.signedUrl, '_blank', 'noopener');
  }
  async function borrarArch(f: Arch) {
    if (!window.confirm('¿Borrar el archivo «' + f.titulo + '»?')) return;
    const sb = crearClienteNavegador();
    await sb.storage.from('materiales').remove([f.archivo]);
    const { error } = await sb.from('mat_archivos').delete().eq('id', f.id);
    if (error) { setError(error.message); return; }
    onCambio();
  }
  const Archivos = ({ lista }: { lista: Arch[] }) => lista.length ? (
    <div className="mat-archivos">{lista.map((f) => (
      <div key={f.id} className="mat-archivo">
        <button className="enlace-btn" onClick={() => abrir(f)}>{icoArchivo(f.tipo)} {f.titulo}</button>
        <span className="mutado">{peso(f.tamano)}</span>
        <button className="chip" onClick={() => borrarArch(f)} aria-label="Borrar archivo">🗑</button>
      </div>
    ))}</div>
  ) : null;
  return (
    <div>
      <button className="enlace-btn" style={{ padding: 0, marginBottom: 8 }} onClick={onVolver}>← Todas las áreas</button>
      <div className="fila-titulo">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className="mat-icono" style={{ background: col(area.color).fondo }}>{area.icono}</span>
          <div><h1 style={{ margin: 0 }}>{area.nombre}</h1>{area.descripcion && <div className="mutado">{area.descripcion}</div>}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="boton sec chico" onClick={onEditar}>✏️ Editar área</button>
          <button className="boton sec chico" onClick={() => setSubir({ objetivo_id: null })}>📎 Subir archivo al área</button>
          <button className="boton chico" onClick={() => setEditObj({ area_id: area.id })}>＋ Objetivo</button>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      <Archivos lista={archs.filter((f) => !f.objetivo_id)} />
      {objs.length === 0 && <p className="mutado">Esta área todavía no tiene objetivos.</p>}
      {objs.map((o, i) => (
        <div key={o.id} className="seccion mat-obj">
          <div className="fila-titulo" style={{ marginBottom: 4 }}>
            <h2 style={{ margin: 0 }}><span className="mutado">{i + 1}.</span> {o.titulo}{o.edades && <span className="etiqueta" style={{ marginLeft: 8 }}>{o.edades} años</span>}</h2>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="chip" onClick={() => setSubir({ objetivo_id: o.id })}>📎 Archivo</button>
              <button className="chip" onClick={() => setEditObj(o)}>✏️</button>
            </div>
          </div>
          {o.descripcion && <p style={{ margin: '4px 0' }}>{o.descripcion}</p>}
          {o.actividades && <div className="mat-act"><b>Actividades:</b> {o.actividades}</div>}
          <Archivos lista={archs.filter((f) => f.objetivo_id === o.id)} />
        </div>
      ))}
      {editObj && <EditarObj o={editObj} cons={cons} onCerrar={() => setEditObj(null)} onListo={() => { setEditObj(null); onCambio(); }} />}
      {subir && <SubirArchivo cons={cons} areaId={area.id} objetivoId={subir.objetivo_id} onCerrar={() => setSubir(null)} onListo={() => { setSubir(null); onCambio(); }} />}
      {editArea && <EditarArea a={editArea} cons={cons} onCerrar={() => setEditArea(null)} onListo={(borrada) => { setEditArea(null); if (borrada) onVolver(); onCambio(); }} />}
    </div>
  );
}

function EditarArea({ a, cons, onCerrar, onListo }: { a: Partial<Area>; cons: string; onCerrar: () => void; onListo: (borrada?: boolean) => void }) {
  const [v, setV] = useState<Partial<Area>>(a);
  const [error, setError] = useState('');
  async function guardar() {
    if (!v.nombre?.trim()) { setError('Escriba el nombre del área.'); return; }
    const sb = crearClienteNavegador();
    const datos = { nombre: v.nombre.trim(), descripcion: v.descripcion?.trim() || null, color: v.color || 'azul', icono: v.icono || '📁' };
    const { error } = a.id ? await sb.from('mat_areas').update(datos).eq('id', a.id) : await sb.from('mat_areas').insert({ ...datos, consultorio_id: cons });
    if (error) { setError(error.message); return; }
    onListo();
  }
  async function borrar() {
    if (!a.id || !window.confirm('¿Borrar el área «' + a.nombre + '» con todos sus objetivos y archivos?')) return;
    const sb = crearClienteNavegador();
    const { data: fs } = await sb.from('mat_archivos').select('archivo').eq('area_id', a.id);
    if (fs?.length) await sb.storage.from('materiales').remove((fs as { archivo: string }[]).map((f) => f.archivo));
    const { error } = await sb.from('mat_areas').delete().eq('id', a.id);
    if (error) { setError(error.message); return; }
    await anotarBitacora('BORRAR', 'mat_areas', a.id, a.nombre || '');
    onListo(true);
  }
  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="fila-titulo" style={{ marginBottom: 6 }}><h2 style={{ margin: 0, fontSize: 18 }}>{a.id ? 'Editar área' : 'Nueva área'}</h2><button className="boton sec chico" onClick={onCerrar}>✕</button></div>
        <label>Nombre</label><input autoFocus value={v.nombre || ''} maxLength={120} onChange={(e) => setV({ ...v, nombre: e.target.value })} placeholder="p. ej., Lenguaje, Atención, Autismo 0-5…" />
        <label>Descripción</label><textarea rows={2} value={v.descripcion || ''} onChange={(e) => setV({ ...v, descripcion: e.target.value })} />
        <label>Ícono</label>
        <div className="mat-elige">{ICONOS.map((i) => <button key={i} type="button" className={'chip' + (v.icono === i ? ' on' : '')} onClick={() => setV({ ...v, icono: i })}>{i}</button>)}</div>
        <label>Color</label>
        <div className="mat-elige">{Object.entries(COLORES).map(([k, c]) => <button key={k} type="button" aria-label={k} className={'mat-color' + (v.color === k ? ' on' : '')} style={{ background: c.fondo, borderColor: c.tinta }} onClick={() => setV({ ...v, color: k })} />)}</div>
        <div className="acciones" style={{ position: 'static' }}>
          <button className="boton chico" onClick={guardar}>💾 Guardar</button>
          {a.id && <button className="boton sec chico" onClick={borrar}>🗑 Borrar área</button>}
          <span className="error" style={{ margin: 0 }}>{error}</span>
        </div>
      </div>
    </div>
  );
}

function EditarObj({ o, cons, onCerrar, onListo }: { o: Partial<Obj>; cons: string; onCerrar: () => void; onListo: () => void }) {
  const [v, setV] = useState<Partial<Obj>>(o);
  const [error, setError] = useState('');
  async function guardar() {
    if (!v.titulo?.trim()) { setError('Escriba el objetivo.'); return; }
    const sb = crearClienteNavegador();
    const datos = { titulo: v.titulo.trim(), descripcion: v.descripcion?.trim() || null, actividades: v.actividades?.trim() || null, edades: v.edades?.trim() || null };
    const { error } = o.id ? await sb.from('mat_objetivos').update(datos).eq('id', o.id) : await sb.from('mat_objetivos').insert({ ...datos, area_id: o.area_id, consultorio_id: cons });
    if (error) { setError(error.message); return; }
    onListo();
  }
  async function borrar() {
    if (!o.id || !window.confirm('¿Borrar este objetivo y sus archivos?')) return;
    const sb = crearClienteNavegador();
    const { data: fs } = await sb.from('mat_archivos').select('archivo').eq('objetivo_id', o.id);
    if (fs?.length) await sb.storage.from('materiales').remove((fs as { archivo: string }[]).map((f) => f.archivo));
    const { error } = await sb.from('mat_objetivos').delete().eq('id', o.id);
    if (error) { setError(error.message); return; }
    onListo();
  }
  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="fila-titulo" style={{ marginBottom: 6 }}><h2 style={{ margin: 0, fontSize: 18 }}>{o.id ? 'Editar objetivo' : 'Nuevo objetivo'}</h2><button className="boton sec chico" onClick={onCerrar}>✕</button></div>
        <label>Objetivo</label><input autoFocus value={v.titulo || ''} maxLength={300} onChange={(e) => setV({ ...v, titulo: e.target.value })} placeholder="Qué se busca lograr, en una frase" />
        <label>Descripción o criterio de logro</label><textarea rows={2} value={v.descripcion || ''} onChange={(e) => setV({ ...v, descripcion: e.target.value })} placeholder="p. ej., 4 de 5 intentos sin ayuda en 3 sesiones seguidas" />
        <label>Actividades</label><textarea rows={4} value={v.actividades || ''} onChange={(e) => setV({ ...v, actividades: e.target.value })} />
        <label>Edades (años)</label><input value={v.edades || ''} maxLength={20} onChange={(e) => setV({ ...v, edades: e.target.value })} placeholder="p. ej., 4-8" style={{ maxWidth: 160 }} />
        <div className="acciones" style={{ position: 'static' }}>
          <button className="boton chico" onClick={guardar}>💾 Guardar</button>
          {o.id && <button className="boton sec chico" onClick={borrar}>🗑 Borrar</button>}
          <span className="error" style={{ margin: 0 }}>{error}</span>
        </div>
      </div>
    </div>
  );
}

const TIPOS = '.pdf,.png,.jpg,.jpeg,.webp,.gif,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.mp3,.m4a,.wav,.txt';
function SubirArchivo({ cons, areaId, objetivoId, onCerrar, onListo }: { cons: string; areaId: string; objetivoId: string | null; onCerrar: () => void; onListo: () => void }) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [titulo, setTitulo] = useState('');
  const [error, setError] = useState('');
  const [subiendo, setSubiendo] = useState(false);
  async function subir() {
    if (!archivo) { setError('Elija el archivo.'); return; }
    if (archivo.size > 50 * 1048576) { setError('El archivo pasa de 50 MB.'); return; }
    setSubiendo(true); setError('');
    try {
      const sb = crearClienteNavegador();
      const limpio = archivo.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '_').slice(-80);
      const ruta = `${cons}/${crypto.randomUUID()}-${limpio}`;
      const { error: e1 } = await sb.storage.from('materiales').upload(ruta, archivo, { contentType: archivo.type || undefined });
      if (e1) throw new Error(/mime|type/i.test(e1.message) ? 'Ese tipo de archivo no se acepta (use PDF, imagen, Word, PowerPoint, Excel o audio).' : e1.message);
      const { error: e2 } = await sb.from('mat_archivos').insert({ consultorio_id: cons, area_id: areaId, objetivo_id: objetivoId, titulo: titulo.trim() || archivo.name, archivo: ruta, nombre_archivo: archivo.name, tipo: archivo.type || null, tamano: archivo.size });
      if (e2) { await sb.storage.from('materiales').remove([ruta]); throw e2; }
      onListo();
    } catch (e) { setError((e as Error).message); } finally { setSubiendo(false); }
  }
  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="fila-titulo" style={{ marginBottom: 6 }}><h2 style={{ margin: 0, fontSize: 18 }}>📎 Subir archivo</h2><button className="boton sec chico" onClick={onCerrar}>✕</button></div>
        <p className="mutado" style={{ marginTop: 0 }}>Fichas, hojas de trabajo, láminas o audios (hasta 50 MB). Se guardan en privado: solo su equipo los ve. No suba aquí datos de pacientes.</p>
        <input type="file" accept={TIPOS} onChange={(e) => { const f = e.target.files?.[0] || null; setArchivo(f); if (f && !titulo) setTitulo(f.name.replace(/\.[^.]+$/, '')); }} />
        <label>Título</label><input value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        <div className="acciones" style={{ position: 'static' }}>
          <button className="boton chico" disabled={subiendo || !archivo} onClick={subir}>{subiendo ? 'Subiendo…' : '⬆ Subir'}</button>
          <span className="error" style={{ margin: 0 }}>{error}</span>
        </div>
      </div>
    </div>
  );
}
