'use client';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { PRUEBAS, PRUEBA_POR_ID, AREAS, type Prueba, type Area } from '@/lib/catalogoPruebas';
import { ORIGENES, leerNormas, guardarNorma, normaDe, type Norma, type Origen } from '@/lib/normas';
import { CATEGORIAS, fichaDeArchivo, type Categoria } from '@/lib/catalogoGuias';
import { leerDisponibles, guardarDisponibles } from '@/lib/disponibles';

type Doc = {
  id: string; categoria: Categoria; titulo: string; autores: string | null; editorial: string | null; anio: string | null; resena: string | null;
  areas: string[]; edades: string | null; archivo: string | null; nombre_archivo: string | null; tamano: number | null; creado: string;
};

export default function Biblioteca() {
  return <Suspense fallback={<p className="mutado">Cargando…</p>}><BibliotecaInner /></Suspense>;
}

function BibliotecaInner() {
  const sp = useSearchParams();
  const [tab, setTab] = useState<'pruebas' | 'docs'>(sp.get('tab') === 'docs' ? 'docs' : 'pruebas');
  return (
    <>
      <div className="page-header">
        <div>
          <h2>📚 Biblioteca</h2>
          <p>Pruebas, guías clínicas y manuales · cada obra con el crédito de sus autores</p>
        </div>
      </div>
      <div className="grp-tabs" style={{ marginBottom: 16 }}>
        <a href="#" className={tab === 'pruebas' ? 'activo' : ''} onClick={(e) => { e.preventDefault(); setTab('pruebas'); }}>🧪 Pruebas</a>
        <a href="#" className={tab === 'docs' ? 'activo' : ''} onClick={(e) => { e.preventDefault(); setTab('docs'); }}>📖 Guías clínicas y manuales</a>
      </div>
      {tab === 'pruebas' ? <Pruebas inicial={sp.get('prueba') || ''} /> : <Documentos />}
    </>
  );
}

/* ====================== Pruebas ====================== */
function Pruebas({ inicial }: { inicial: string }) {
  const [q, setQ] = useState('');
  const [area, setArea] = useState<Area | ''>('');
  const [edad, setEdad] = useState('');
  const [inf, setInf] = useState('');
  const [soloMias, setSoloMias] = useState(false);
  const [mias, setMias] = useState<Set<string> | null>(null);
  const [abierta, setAbierta] = useState<string>(inicial);
  useEffect(() => { leerDisponibles().then(setMias); }, []);
  const [normas, setNormas] = useState<Record<string, Norma>>({});
  useEffect(() => { leerNormas().then(setNormas); }, []);
  async function cambiarNorma(id: string, n: Norma) {
    setNormas((x) => ({ ...x, [id]: n }));
    try { await guardarNorma(id, n); } catch (e) { alert('No se pudo guardar: ' + (e as Error).message); }
  }
  useEffect(() => { if (inicial) setTimeout(() => document.getElementById('p-' + inicial)?.scrollIntoView({ block: 'center' }), 300); }, [inicial]);

  async function alternar(id: string) {
    if (!mias) return;
    const n = new Set(mias); if (n.has(id)) n.delete(id); else n.add(id);
    setMias(n);
    try { await guardarDisponibles(n); } catch (e) { alert('No se pudo guardar: ' + (e as Error).message); }
  }

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const e = edad.trim() === '' ? null : Number(edad);
    return PRUEBAS.filter((p) => {
      if (area && !p.areas.includes(area)) return false;
      if (inf && !p.informantes.includes(inf as Prueba['informantes'][number])) return false;
      if (e !== null && !isNaN(e) && !(e >= p.edad[0] && e <= p.edad[1])) return false;
      if (soloMias && mias && !mias.has(p.id)) return false;
      if (t) { const s = (p.nombre + ' ' + p.completo + ' ' + p.autores + ' ' + p.evalua + ' ' + p.uso).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); if (!s.includes(t)) return false; }
      return true;
    });
  }, [q, area, edad, inf, soloMias, mias]);

  return (
    <>
      <div className="card"><div className="card-body">
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10 }}>
          <input placeholder="🔍 Buscar prueba, autor o lo que evalúa…" value={q} onChange={(e) => setQ(e.target.value)} />
          <input type="number" min={0} max={99} step={0.5} placeholder="Edad del paciente (años)" value={edad} onChange={(e) => setEdad(e.target.value)} />
          <select value={inf} onChange={(e) => setInf(e.target.value)}>
            <option value="">Cualquier informante</option>
            {['Padres', 'Maestro', 'Autoinforme', 'Aplicación directa', 'Entrevista', 'Observación'].map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
          <button className={'chip' + (area === '' ? ' on' : '')} onClick={() => setArea('')}>Todas</button>
          {AREAS.map((a) => <button key={a} className={'chip' + (area === a ? ' on' : '')} onClick={() => setArea(area === a ? '' : a)}>{a}</button>)}
        </div>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, fontWeight: 400 }}>
          <input type="checkbox" checked={soloMias} onChange={(e) => setSoloMias(e.target.checked)} style={{ width: 'auto' }} /> Solo las que tiene el consultorio
        </label>
      </div></div>

      <p className="mutado" style={{ margin: '10px 2px' }}>{lista.length} prueba{lista.length !== 1 ? 's' : ''} · marque ✓ las que tiene el consultorio: así, en «Pruebas del paciente», se proponen sustitutos de las que falten.</p>

      {lista.map((p) => {
        const abiertaEsta = abierta === p.id, tiene = mias?.has(p.id);
        return (
          <div key={p.id} id={'p-' + p.id} className="card bib-prueba" style={{ marginBottom: 10 }}>
            <div className="card-body" style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <button className={'bib-tengo' + (tiene ? ' si' : '')} title={tiene ? 'El consultorio la tiene (clic para quitar)' : 'Marcar que el consultorio la tiene'} onClick={() => alternar(p.id)} disabled={!mias}>{tiene ? '✓' : ''}</button>
                <div style={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => setAbierta(abiertaEsta ? '' : p.id)}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                    <b style={{ fontSize: 16 }}>{p.nombre}</b>
                    <span className="mutado" style={{ fontSize: 13 }}>{p.completo}</span>
                    {p.libre && <span className="bib-tag">uso libre</span>}
                  </div>
                  <div style={{ fontSize: 13, marginTop: 4 }}>{p.evalua}</div>
                  <div className="bib-meta">
                    <span>👤 {p.edadTxt}</span><span>🗣️ {p.informantes.join(', ')}</span><span>⏱️ {p.tiempo}</span><span>🏷️ {p.areas.join(', ')}</span>
                    {(() => { const n = normaDe(p.id, normas); return <span title={n.sugerida ? 'Sugerido: confírmelo con su manual' : 'Confirmado por el consultorio'}>📏 Normas: {n.origen}{n.anio ? ' ' + n.anio : ''}{n.sugerida ? ' (sugerido)' : ' ✓'}</span>; })()}
                  </div>
                </div>
                <span className="mutado" style={{ fontSize: 18 }}>{abiertaEsta ? '▴' : '▾'}</span>
              </div>
              {abiertaEsta && (
                <div className="bib-ficha">
                  <p><b>Para qué se usa:</b> {p.uso}</p>
                  <p><b>Autores:</b> {p.autores}{p.editorial ? ' · ' + p.editorial : ''}</p>
                  {p.sustitutos.length > 0 && <>
                    <p style={{ marginBottom: 6 }}><b>Si no la tiene, la puede sustituir:</b></p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {p.sustitutos.map((s) => { const x = PRUEBA_POR_ID[s]; if (!x) return null; const t = mias?.has(s);
                        return <button key={s} className="chip" onClick={() => { setQ(''); setArea(''); setEdad(''); setInf(''); setSoloMias(false); setAbierta(s); setTimeout(() => document.getElementById('p-' + s)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50); }}>
                          {t ? '✓ ' : ''}{x.nombre} <span className="mutado" style={{ fontSize: 11 }}>({x.edadTxt.split('(')[0].trim()})</span></button>; })}
                    </div>
                    {p.notaSustitucion && <p className="bib-aviso">⚠️ {p.notaSustitucion}</p>}
                  </>}
                  {!p.sustitutos.length && <p className="mutado">Sin sustituto directo en el catálogo.</p>}
                  {p.revisar && <p className="bib-aviso">📝 Por confirmar: {p.revisar}</p>}
                  <NormasEditor key={JSON.stringify(normaDe(p.id, normas))} id={p.id} n={normaDe(p.id, normas)} onCambio={(n) => cambiarNorma(p.id, n)} />
                  <p className="mutado" style={{ fontSize: 12, marginTop: 8 }}>Edades y tiempos orientativos: siempre manda el manual de la prueba.</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}

/* ====================== Guías y manuales ====================== */
function Documentos() {
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [error, setError] = useState('');
  const [cat, setCat] = useState<Categoria | ''>('');
  const [q, setQ] = useState('');
  const [subiendo, setSubiendo] = useState<{ hechos: number; total: number; actual: string } | null>(null);
  const [aviso, setAviso] = useState('');
  const [editar, setEditar] = useState<Doc | null>(null);
  const [arrastre, setArrastre] = useState(false);
  const archivo = useRef<HTMLInputElement>(null);

  const cargar = useCallback(async () => {
    const { data, error } = await crearClienteNavegador().from('biblioteca_docs').select('*').order('categoria').order('titulo');
    if (error) { setError(/does not exist|schema cache/i.test(error.message) ? 'Falta crear la biblioteca en Supabase: corra el archivo «10 biblioteca.sql».' : error.message); setDocs([]); return; }
    setDocs((data as Doc[]) || []);
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  async function subir(files: File[]) {
    const pdfs = files.filter((f) => /\.pdf$/i.test(f.name) || f.type === 'application/pdf');
    if (!pdfs.length) { setAviso('Solo se pueden subir archivos PDF.'); return; }
    const m = await miConsultorio();
    const sb = crearClienteNavegador();
    const ya = new Set((docs || []).map((d) => d.nombre_archivo));
    let hechos = 0, saltados = 0; const errores: string[] = [];
    for (const f of pdfs) {
      setSubiendo({ hechos, total: pdfs.length, actual: f.name });
      if (ya.has(f.name)) { saltados++; hechos++; continue; }
      try {
        const fi = fichaDeArchivo(f.name);
        const ruta = `${m.consultorio_id}/${Date.now()}-${f.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9._-]+/g, '_')}`;
        const up = await sb.storage.from('biblioteca').upload(ruta, f, { contentType: 'application/pdf', upsert: false });
        if (up.error) throw up.error;
        const { error } = await sb.from('biblioteca_docs').insert({
          consultorio_id: m.consultorio_id, categoria: fi.categoria, titulo: fi.titulo, autores: fi.autores || null, editorial: fi.editorial || null, anio: fi.anio || null,
          resena: fi.resena || null, areas: fi.areas, edades: fi.edades || null, archivo: ruta, nombre_archivo: f.name, tamano: f.size,
        });
        if (error) { await sb.storage.from('biblioteca').remove([ruta]); throw error; }
      } catch (e) { errores.push(f.name + ': ' + (e as Error).message); }
      hechos++;
    }
    setSubiendo(null);
    await anotarBitacora('BIBLIOTECA', 'biblioteca_docs', '', `${pdfs.length - saltados - errores.length} PDF subidos`);
    setAviso(`✅ ${pdfs.length - saltados - errores.length} subidos${saltados ? ` · ${saltados} ya estaban` : ''}${errores.length ? ` · ${errores.length} con error: ` + errores.join(' | ') : ''}`);
    cargar();
  }

  async function abrir(d: Doc) {
    if (!d.archivo) return;
    const w = window.open('about:blank', '_blank');
    const { data, error } = await crearClienteNavegador().storage.from('biblioteca').createSignedUrl(d.archivo, 3600);
    if (error || !data) { w?.close(); alert('No se pudo abrir: ' + (error?.message || '')); return; }
    if (w) w.location.href = data.signedUrl; else window.open(data.signedUrl, '_blank');
  }
  async function borrar(d: Doc) {
    if (!confirm(`¿Quitar «${d.titulo}» de la biblioteca? El PDF se borra de la plataforma (no de su computadora).`)) return;
    const sb = crearClienteNavegador();
    if (d.archivo) await sb.storage.from('biblioteca').remove([d.archivo]);
    const { error } = await sb.from('biblioteca_docs').delete().eq('id', d.id);
    if (error) alert(error.message); else cargar();
  }

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return (docs || []).filter((d) => (!cat || d.categoria === cat) && (!t || (d.titulo + ' ' + (d.autores || '') + ' ' + (d.resena || '') + ' ' + d.areas.join(' ')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(t)));
  }, [docs, cat, q]);

  return (
    <>
      {error && <p className="error">{error}</p>}
      {aviso && <div className={aviso.startsWith('✅') ? 'ok-msg' : 'error'} style={{ marginBottom: 12 }}>{aviso}</div>}
      <div className={'drive-drop' + (arrastre ? ' sobre' : '')} style={{ marginBottom: 14 }}
        onDragOver={(e) => { e.preventDefault(); setArrastre(true); }} onDragLeave={() => setArrastre(false)}
        onDrop={(e) => { e.preventDefault(); setArrastre(false); subir(Array.from(e.dataTransfer.files)); }}
        onClick={() => !subiendo && archivo.current?.click()}>
        <input ref={archivo} type="file" accept="application/pdf" multiple hidden onChange={(e) => { subir(Array.from(e.target.files || [])); e.target.value = ''; }} />
        {subiendo ? <>⏳ Subiendo {subiendo.hechos + 1} de {subiendo.total}: <b>{subiendo.actual}</b></>
          : <>📤 <b>Arrastre aquí los PDF</b> de guías o manuales (puede soltar varios a la vez) o haga clic para elegirlos.<br />
            <span className="mutado" style={{ fontSize: 12 }}>Si el archivo es una guía conocida, la ficha con sus autores se llena sola; si no, la puede completar con ✏️.</span></>}
      </div>
      <div className="card"><div className="card-body" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <input placeholder="🔍 Buscar por título, autor o tema…" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: '1 1 260px' }} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button className={'chip' + (cat === '' ? ' on' : '')} onClick={() => setCat('')}>Todos</button>
          {CATEGORIAS.map(([k, t]) => <button key={k} className={'chip' + (cat === k ? ' on' : '')} onClick={() => setCat(cat === k ? '' : k)}>{t} {docs ? `(${docs.filter((d) => d.categoria === k).length})` : ''}</button>)}
        </div>
      </div></div>

      {docs === null && <p className="mutado">Cargando…</p>}
      {docs?.length === 0 && !error && <p className="mutado" style={{ textAlign: 'center', padding: 24 }}>Todavía no hay documentos. Suba sus guías con el recuadro de arriba.</p>}
      {CATEGORIAS.filter(([k]) => lista.some((d) => d.categoria === k)).map(([k, t]) => (
        <div key={k} style={{ marginTop: 16 }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', margin: '0 0 8px' }}>{t}</h3>
          {lista.filter((d) => d.categoria === k).map((d) => (
            <div key={d.id} className="card" style={{ marginBottom: 8 }}>
              <div className="card-body" style={{ padding: '12px 16px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ fontSize: 26 }}>{k === 'MANUAL_PROPIO' ? '📘' : k === 'GUIA' ? '📗' : '📄'}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b>{d.titulo}</b>
                  <div className="bib-credito">✍️ {d.autores || 'Autor por completar'}{d.editorial ? ' · ' + d.editorial : ''}{d.anio ? ' · ' + d.anio : ''}</div>
                  {d.resena && <div style={{ fontSize: 13, marginTop: 4 }}>{d.resena}</div>}
                  {(d.areas.length > 0 || d.edades) && <div className="bib-meta">{d.areas.length > 0 && <span>🏷️ {d.areas.join(', ')}</span>}{d.edades && <span>👤 {d.edades}</span>}{d.tamano ? <span>{(d.tamano / 1048576).toFixed(1)} MB</span> : null}</div>}
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button className="boton chico" onClick={() => abrir(d)}>📄 Abrir</button>
                  <button className="boton sec chico" title="Editar ficha" onClick={() => setEditar(d)}>✏️</button>
                  <button className="boton sec chico" title="Quitar" onClick={() => borrar(d)}>🗑</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ))}
      {docs && docs.length > 0 && <p className="mutado" style={{ fontSize: 12, marginTop: 16 }}>Las obras pertenecen a sus autores y editoriales; se citan con su crédito y se comparten solo para consulta interna del consultorio.</p>}
      {editar && <EditarDoc doc={editar} cerrar={() => setEditar(null)} listo={() => { setEditar(null); cargar(); }} />}
    </>
  );
}

function EditarDoc({ doc, cerrar, listo }: { doc: Doc; cerrar: () => void; listo: () => void }) {
  const [f, setF] = useState({ titulo: doc.titulo, autores: doc.autores || '', editorial: doc.editorial || '', anio: doc.anio || '', resena: doc.resena || '', areas: doc.areas.join(', '), edades: doc.edades || '', categoria: doc.categoria });
  const [guardando, setGuardando] = useState(false);
  async function guardar() {
    if (!f.titulo.trim()) { alert('Falta el título'); return; }
    setGuardando(true);
    const { error } = await crearClienteNavegador().from('biblioteca_docs').update({
      titulo: f.titulo.trim(), autores: f.autores.trim() || null, editorial: f.editorial.trim() || null, anio: f.anio.trim() || null, resena: f.resena.trim() || null,
      areas: f.areas.split(',').map((x) => x.trim()).filter(Boolean), edades: f.edades.trim() || null, categoria: f.categoria,
    }).eq('id', doc.id);
    setGuardando(false);
    if (error) alert(error.message); else listo();
  }
  const c = (k: keyof typeof f) => ({ value: f[k] as string, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value }) });
  return (
    <div className="modal-fondo" onClick={(e) => { if (e.target === e.currentTarget) cerrar(); }}>
      <div className="modal" style={{ maxWidth: 640 }}>
        <h3 style={{ marginTop: 0 }}>Ficha del documento</h3>
        <p className="mutado" style={{ fontSize: 12, marginTop: -6 }}>{doc.nombre_archivo}</p>
        <label>Categoría</label><select {...c('categoria')}>{CATEGORIAS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
        <label>Título</label><input {...c('titulo')} />
        <label>Autores (crédito)</label><input {...c('autores')} placeholder="Nombre de los autores o coordinadores" />
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: 10 }}>
          <div><label>Institución o editorial</label><input {...c('editorial')} /></div>
          <div><label>Año</label><input {...c('anio')} /></div>
        </div>
        <label>Reseña</label><textarea rows={3} {...c('resena')} placeholder="De qué trata y para qué le sirve al clínico" />
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
          <div><label>Temas (separados por coma)</label><input {...c('areas')} /></div>
          <div><label>Edades</label><input {...c('edades')} /></div>
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 14 }}>
          <button className="boton sec" onClick={cerrar}>Cancelar</button>
          <button className="boton" onClick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </div>
    </div>
  );
}


/** Origen de los baremos de la prueba (APA, 2020, lineamientos 6, 10 y 12). Lo confirma el consultorio con su manual. */
function NormasEditor({ n, onCambio }: { id: string; n: Norma & { sugerida: boolean }; onCambio: (n: Norma) => void }) {
  const [o, setO] = useState<Origen>(n.origen), [anio, setAnio] = useState(n.anio || ''), [ed, setEd] = useState(n.edicion || '');
  const cambiado = o !== n.origen || anio !== (n.anio || '') || ed !== (n.edicion || '') || n.sugerida;
  return (
    <div className="caja-gris" style={{ marginTop: 10 }}>
      <b>📏 Normas que usa su consultorio</b> <span className="mutado" style={{ fontSize: 12 }}>{n.sugerida ? '· sugerido: confírmelo con la edición de su manual' : '· confirmado ✓'}</span>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 2fr auto', gap: 8, marginTop: 6, alignItems: 'end' }}>
        <div><label style={{ fontSize: 12 }}>De dónde son los baremos</label><select value={o} onChange={(e) => setO(e.target.value as Origen)}>{ORIGENES.map((x) => <option key={x}>{x}</option>)}</select></div>
        <div><label style={{ fontSize: 12 }}>Año</label><input value={anio} onChange={(e) => setAnio(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))} placeholder="Ej: 2007" /></div>
        <div><label style={{ fontSize: 12 }}>Edición / editorial</label><input value={ed} onChange={(e) => setEd(e.target.value)} placeholder="Ej: Manual Moderno, versión mexicana" /></div>
        <button className="boton chico" disabled={!cambiado} onClick={() => onCambio({ origen: o, anio: anio || undefined, edicion: ed || undefined, confirmado: true })}>{n.sugerida ? 'Confirmar' : 'Guardar'}</button>
      </div>
      <p className="mutado" style={{ fontSize: 11.5, margin: '6px 0 0' }}>Si no son normas mexicanas, el informe lo dice solo en «Pruebas administradas» y pide interpretar con cautela.</p>
    </div>
  );
}
