'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora, verExpediente } from '@/lib/consultorio';
import { edadDe, hoyISO } from '@/lib/opciones';
import {
  LEYENDA, PSICOEDU, REVISION, acbDe, avisoEvaluacion, buscar, interacciones, medPorId, nivelAcb, semanas,
  type Med, type MedPaciente, type Opcion,
} from '@/lib/psicofarma';
import PestanasPacientes from './PestanasPacientes';
import { LogoCons, NombreCons } from './ConsDatos';

type Pac = { id: string; codigo: string; nombre_completo: string; fecha_nacimiento: string | null; datos: Record<string, string> | null };
const COLS = 'id, paciente_id, med_id, nombre, dosis, inicio, fin, motivo_fin, prescriptor, notas, autor, creado_en';
export const fechaC = (iso: string | null) => (iso ? new Date(iso.slice(0, 10) + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

/** Medicamentos del paciente con la información de PsicoFarma: efectos, qué observar en sesión,
 *  qué decirle al paciente, efecto cognitivo para la evaluación e interacciones. */
export default function MedicamentosPaciente({ id }: { id: string }) {
  const [p, setP] = useState<Pac | null>(null);
  const [lista, setLista] = useState<MedPaciente[]>([]);
  const [error, setError] = useState('');
  const [sinTabla, setSinTabla] = useState(false);
  const [form, setForm] = useState<null | { editar?: MedPaciente }>(null);
  const [abierta, setAbierta] = useState<string | null>(null);
  const [verSusp, setVerSusp] = useState(false);
  const [situacion, setSituacion] = useState(0);

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const a = await sb.from('pacientes').select('id, codigo, nombre_completo, fecha_nacimiento, datos').eq('id', id).maybeSingle();
    if (a.error || !a.data) { setError(a.error?.message || 'No se encontró el paciente'); return; }
    setP(a.data as Pac);
    verExpediente(id, (a.data as Pac).codigo);
    const b = await sb.from('paciente_medicamentos').select(COLS).eq('paciente_id', id).order('inicio', { ascending: false, nullsFirst: false });
    if (b.error) { if (/paciente_medicamentos|schema cache|does not exist/i.test(b.error.message)) setSinTabla(true); else setError(b.error.message); return; }
    setLista((b.data as MedPaciente[]) || []);
  }, [id]);
  useEffect(() => { cargar(); }, [cargar]);

  const activos = useMemo(() => lista.filter((x) => !x.fin), [lista]);
  const suspendidos = useMemo(() => lista.filter((x) => x.fin), [lista]);
  const acbTotal = activos.reduce((s, x) => s + acbDe(x), 0);
  const inter = useMemo(() => interacciones(activos.map((x) => x.med_id).filter((n): n is number => n != null)), [activos]);
  const avisos = activos.flatMap((x) => avisoEvaluacion(medPorId(x.med_id), acbDe(x)).map((t) => ({ nm: x.nombre, t })));

  async function suspender(x: MedPaciente) {
    const motivo = window.prompt('¿Por qué se suspendió ' + x.nombre + '? (lo indicó el médico, efectos, abandono…)', '');
    if (motivo === null) return;
    const { error } = await crearClienteNavegador().from('paciente_medicamentos').update({ fin: hoyISO(), motivo_fin: motivo || null }).eq('id', x.id);
    if (error) { alert(error.message); return; }
    await anotarBitacora('MEDICAMENTO', 'paciente_medicamentos', p?.codigo || '', 'Suspendido: ' + x.nombre + (motivo ? ' · ' + motivo : ''));
    cargar();
  }

  if (error) return <><PestanasPacientes activa="medicamentos" id={id} /><p className="error">{error}</p></>;
  if (sinTabla) return <><PestanasPacientes activa="medicamentos" id={id} /><div className="aviso-caja">Falta preparar la base de datos: ejecute en Supabase el archivo <b>«16 medicamentos del paciente.sql»</b>.</div></>;
  if (!p) return <><PestanasPacientes activa="medicamentos" id={id} /><p className="mutado">Cargando…</p></>;
  const edad = edadDe(p.fecha_nacimiento);
  const nivel = nivelAcb(acbTotal);
  const pe = PSICOEDU[situacion];

  return (
    <div>
      <PestanasPacientes activa="medicamentos" id={id} />
      <div className="rep-acciones no-imprimir">
        <button className="boton chico" onClick={() => setForm({})}>➕ Agregar medicamento</button>
        <button className="boton sec chico" onClick={() => window.print()}>🖨 Imprimir / PDF</button>
        <Link className="boton sec chico" href={'/pacientes/' + id + '/historial'}>🏥 Historial clínico</Link>
      </div>

      <div className="rep pf">
        <div className="rep-cab">
          <LogoCons />
          <div><div className="rep-org"><NombreCons /></div><h1>Medicamentos del paciente</h1></div>
          <div className="rep-meta"><b>{p.codigo}</b>{p.nombre_completo}{edad != null ? ' · ' + edad + ' años' : ''}</div>
        </div>
        <p className="pf-leyenda">{LEYENDA}</p>

        {activos.length === 0 ? (
          <p className="mutado">No tiene medicamentos registrados.{p.datos?.medicamentos ? <> En su ingreso dice: «<i>{p.datos.medicamentos}</i>». Regístrelos aquí para ver sus efectos.</> : ''}</p>
        ) : (<>
          <h2>Toma actualmente</h2>
          {activos.map((x) => {
            const m = medPorId(x.med_id), s = semanas(x.inicio), acb = acbDe(x);
            return (
              <div key={x.id} className="pf-tarjeta">
                <div className="pf-tarj-cab">
                  <div>
                    <b className="pf-nm">{x.nombre}</b>{m && <span className="pf-cl">{m.cl}</span>}{m && (m.act?.length || m.nuevo) ? <span className="pf-nuevo" title={'Actualizado ' + REVISION}>🆕 actualizado</span> : null}{acb > 0 && <span className={'pf-acb n' + Math.min(acb, 3)}>ACB {acb}</span>}
                    <div className="pf-meta">
                      {x.dosis && <span>💊 {x.dosis}</span>}
                      {x.inicio && <span>Desde {fechaC(x.inicio)}{s ? ' · semana ' + (s.semanas + 1) : ''}{m?.va?.inicio ? ' (efecto esperado: ' + m.va.inicio + ')' : ''}</span>}
                      {x.prescriptor && <span>Receta: {x.prescriptor}</span>}
                    </div>
                    {x.notas && <div className="pf-notas">{x.notas}</div>}
                  </div>
                  <div className="pf-btns no-imprimir">
                    {m && <button className="chip" onClick={() => setAbierta(abierta === x.id ? null : x.id)}>{abierta === x.id ? '▲ Cerrar ficha' : '📖 Ver ficha'}</button>}
                    <button className="chip" onClick={() => setForm({ editar: x })}>✏️</button>
                    <button className="chip" onClick={() => suspender(x)}>⏹ Suspender</button>
                  </div>
                </div>
                {m && abierta === x.id && <Ficha m={m} />}
              </div>
            );
          })}

          <h2>Para la sesión y la evaluación</h2>
          <div className="pf-panel">
            <div className={'pf-acb-total ' + nivel.c}><span>Carga anticolinérgica (ACB)</span><b>{acbTotal}</b><small>{nivel.t}</small></div>
            <div style={{ flex: 1 }}>
              <p style={{ marginTop: 0 }}>{nivel.m}</p>
              {avisos.length > 0 && (<>
                <div className="pf-et">Puede influir en el rendimiento en pruebas</div>
                <ul>{avisos.map((a, i) => <li key={i}><b>{a.nm}:</b> {a.t}</li>)}</ul>
                <p className="mutado" style={{ fontSize: 13 }}>Anote en el informe qué toma el paciente y a qué hora lo tomó el día de la evaluación.</p>
              </>)}
            </div>
          </div>
          {inter.length > 0 && (<>
            <div className="pf-et">Combinaciones a vigilar</div>
            <ul className="pf-inter">{inter.map((r, i) => <li key={i} className={r.s === 'alta' ? 'alta' : ''}>{r.m}</li>)}</ul>
          </>)}
        </>)}

        {suspendidos.length > 0 && (<>
          <h2 className="no-imprimir"><button className="chip" onClick={() => setVerSusp((v) => !v)}>{verSusp ? '▲' : '▼'} Suspendidos ({suspendidos.length})</button></h2>
          {(verSusp) && (
            <table className="pf-susp">
              <thead><tr><th>Medicamento</th><th>Dosis</th><th>Periodo</th><th>Motivo</th></tr></thead>
              <tbody>{suspendidos.map((x) => <tr key={x.id}><td>{x.nombre}</td><td>{x.dosis}</td><td>{fechaC(x.inicio)} – {fechaC(x.fin)}</td><td>{x.motivo_fin}</td></tr>)}</tbody>
            </table>
          )}
        </>)}

        <div className="no-imprimir">
          <h2>Qué decirle al paciente</h2>
          <select value={situacion} onChange={(e) => setSituacion(Number(e.target.value))} style={{ maxWidth: 460 }}>
            {PSICOEDU.map((x, i) => <option key={i} value={i}>{x.icon} {x.sit}{x.nuevo ? ' (nuevo)' : ''}</option>)}
          </select>
          <p className="mutado" style={{ margin: '6px 0' }}>{pe.sub}</p>
          {pe.frases.map((f, i) => (
            <div key={i} className="pf-frase">
              <div className="pf-et">{f.ctx}</div>
              <blockquote>«{f.txt}»</blockquote>
              <small>Por qué: {f.why}</small>
              <button className="chip" onClick={() => navigator.clipboard?.writeText(f.txt)}>📋 Copiar</button>
            </div>
          ))}
          {pe.alertas?.length > 0 && <ul className="pf-alertas">{pe.alertas.map((a, i) => <li key={i}>{a}</li>)}</ul>}
        </div>

        <div className="rep-pie"><span>Documento interno · Información confidencial · Contenido: PsicoFarma MX</span><span>{p.nombre_completo}</span></div>
      </div>

      {form && <FormMed paciente={p} editar={form.editar} onCerrar={() => setForm(null)} onListo={() => { setForm(null); cargar(); }} />}
    </div>
  );
}

export function Ficha({ m }: { m: Med }) {
  return (<>
    {(m.nuevo || m.act?.length) ? (
      <div className="pf-act">
        <div className="pf-et">{m.nuevo ? '🆕 Nuevo en el catálogo · por verificar' : '🆕 Actualización ' + REVISION}</div>
        <ul>{(m.act || []).map((a, i) => <li key={i}><b>{a.f}.</b> {a.t} <a href={a.url} target="_blank" rel="noopener noreferrer" className="no-imprimir">Fuente ↗</a></li>)}</ul>
      </div>
    ) : null}
    <div className="pf-ficha">
      <div className="pf-col">
        <Bloque t="Para qué se usa">{m.tr.join(' · ')}</Bloque>
        <Bloque t="Cómo actúa">{m.mc}</Bloque>
        <Bloque t="Efectos secundarios">{m.ef}</Bloque>
        <Bloque t="Efecto cognitivo">{m.cg}</Bloque>
        <Bloque t="Interacciones">{m.ix.length ? <ul>{m.ix.map((t, i) => <li key={i}>{t}</li>)}</ul> : '—'}</Bloque>
      </div>
      <div className="pf-col">
        <Bloque t="Qué observar en sesión"><ul>{m.ob.map((t, i) => <li key={i}>{t}</li>)}</ul></Bloque>
        <Bloque t="Lo que puede decir el paciente"><ul>{m.fp.map(([f, s], i) => <li key={i}>«{f}» → <span className="mutado">{s}</span></li>)}</ul></Bloque>
        <Bloque t="Avisos">{<ul>{m.at.map((t, i) => <li key={i}>{t}</li>)}</ul>}</Bloque>
        {m.va && <Bloque t={'Presentación y toma' + (m.vaRev ? ' (reescrita ' + REVISION + ')' : '')}>{m.va.vias.join(' · ')}{m.va.nota ? <div className="mutado" style={{ marginTop: 4 }}>{m.va.nota}</div> : null}</Bloque>}
        <Bloque t="Dosis habituales (referencia, las decide el médico)">{m.ds}</Bloque>
      </div>
    </div>
  </>);
}
function Bloque({ t, children }: { t: string; children: React.ReactNode }) {
  return <div className="pf-bloque"><div className="pf-et">{t}</div><div>{children}</div></div>;
}

function FormMed({ paciente, editar, onCerrar, onListo }: { paciente: Pac; editar?: MedPaciente; onCerrar: () => void; onListo: () => void }) {
  const [q, setQ] = useState('');
  const [elegido, setElegido] = useState<Opcion | null>(editar ? { med_id: editar.med_id, nombre: editar.nombre, sub: '' } : null);
  const [dosis, setDosis] = useState(editar?.dosis || '');
  const [inicio, setInicio] = useState(editar?.inicio || hoyISO());
  const [prescriptor, setPrescriptor] = useState(editar?.prescriptor || '');
  const [notas, setNotas] = useState(editar?.notas || '');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const opciones = useMemo(() => buscar(q), [q]);

  async function guardar() {
    setError('');
    const nombre = elegido?.nombre || q.trim();
    if (nombre.length < 3) { setError('Escriba o elija el medicamento.'); return; }
    setOcupado(true);
    try {
      const sb = crearClienteNavegador();
      const fila = { med_id: elegido ? elegido.med_id : null, nombre, dosis: dosis.trim() || null, inicio: inicio || null, prescriptor: prescriptor.trim() || null, notas: notas.trim() || null };
      if (editar) {
        const { error } = await sb.from('paciente_medicamentos').update(fila).eq('id', editar.id);
        if (error) throw error;
        await anotarBitacora('MEDICAMENTO', 'paciente_medicamentos', paciente.codigo, 'Corregido: ' + nombre);
      } else {
        const m = await miConsultorio();
        const { error } = await sb.from('paciente_medicamentos').insert({ ...fila, consultorio_id: m.consultorio_id, paciente_id: paciente.id });
        if (error) throw error;
        await anotarBitacora('MEDICAMENTO', 'paciente_medicamentos', paciente.codigo, 'Registrado: ' + nombre + (fila.dosis ? ' ' + fila.dosis : ''));
      }
      onListo();
    } catch (e) { setError((e as Error).message); } finally { setOcupado(false); }
  }

  return (
    <div className="instalar-fondo" onClick={onCerrar}>
      <div className="instalar-caja pf-form" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginTop: 0 }}>{editar ? 'Corregir medicamento' : 'Agregar medicamento'}</h3>
        <label>Medicamento</label>
        {elegido ? (
          <div className="elegido"><b>{elegido.nombre}</b> <span className="mutado">{elegido.sub}</span> {!editar && <button className="chip" onClick={() => setElegido(null)}>Cambiar</button>}</div>
        ) : (<>
          <input autoFocus placeholder="Nombre genérico o comercial (ej. sertralina, Altruline, Rivotril)…" value={q} onChange={(e) => setQ(e.target.value)} />
          {opciones.length > 0 && <div className="sugerencias">{opciones.map((o, i) => <button key={i} onClick={() => { setElegido(o); setQ(''); }}>{o.nombre} <span className="mutado">· {o.sub}</span></button>)}</div>}
          {q.trim().length >= 3 && opciones.length === 0 && <p className="mutado" style={{ fontSize: 13 }}>No está en el catálogo: se guardará como «{q.trim()}», sin ficha.</p>}
        </>)}
        <div className="rejilla">
          <div><label>Dosis (como la indicó el médico)</label><input value={dosis} onChange={(e) => setDosis(e.target.value)} placeholder="Ej. 50 mg en la mañana" /></div>
          <div><label>Desde</label><input type="date" value={inicio || ''} onChange={(e) => setInicio(e.target.value)} /></div>
        </div>
        <label>Quién lo receta</label>
        <input value={prescriptor} onChange={(e) => setPrescriptor(e.target.value)} placeholder="Ej. Dra. Pérez, psiquiatra" />
        <label>Notas (opcional)</label>
        <input value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Ej. a veces olvida la dosis de la noche" />
        <p className="pf-leyenda" style={{ marginTop: 10 }}>{LEYENDA}</p>
        <div className="bv-botones" style={{ justifyContent: 'flex-start' }}>
          <button className="boton chico" style={{ width: 'auto' }} disabled={ocupado} onClick={guardar}>{ocupado ? 'Guardando…' : '💾 Guardar'}</button>
          <button className="boton sec chico" style={{ width: 'auto' }} onClick={onCerrar}>Cancelar</button>
          <span className="error" style={{ margin: 0 }}>{error}</span>
        </div>
      </div>
    </div>
  );
}
