'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { verExpediente, anotarBitacora } from '@/lib/consultorio';
import { hora12, etiquetaEstatus, fechaLarga } from '@/lib/fechas';
import { edadDe, tipoDe, sinAcentos } from '@/lib/opciones';
import { LogoCons, NombreCons } from './ConsDatos';

type Item = { id: string; codigo: string; nombre_completo: string; estatus: string };
type Pac = Item & {
  fecha_nacimiento: string | null; fecha_ingreso: string | null; tipo_paciente: string | null; tipo_servicio: string | null;
  telefono: string | null; datos: Record<string, string> | null;
};
type Cita = { id: string; fecha: string; hora_inicio: string; estatus: string };
type PruebaR = { nombre: string; quien: string; hecha: boolean; fecha?: string };
const K_ENT = 'ResumenEntrevista';
const K_ANA = 'ResumenAnamnesis';
const norm = (t: string) => sinAcentos(String(t || '')).replace(/[^a-z0-9]/g, '');

// Se guardan junto al historial clínico: así recepción no los ve
const K_HIP = 'ResumenHipotesis';
const K_NOTAS = 'ResumenNotas';
const fecha = (iso: string) => { const t = fechaLarga(iso); return t.charAt(0).toUpperCase() + t.slice(1); };

/** Pruebas del paciente desde la Ruta (escalas y puntajes directos) y las pruebas en línea. Si algo no se puede leer, se omite. */
async function cargarPruebas(pid: string): Promise<{ lista: PruebaR[]; ent: boolean; ana: boolean; motivo: string }> {
  const sb = crearClienteNavegador(), L: PruebaR[] = [];
  let ent = false, ana = false, motivo = '';
  const poner = (nombre: string, quien: string, hecha: boolean, f?: string) => {
    const k = norm(nombre) + '|' + norm(quien), y = L.find((x) => norm(x.nombre) + '|' + norm(x.quien) === k);
    if (y) { if (hecha && !y.hecha) { y.hecha = true; y.fecha = f; } return; }
    L.push({ nombre, quien, hecha, fecha: f });
  };
  const corta = (f?: string | null) => (f ? new Date(String(f).length <= 10 ? f + 'T12:00:00' : f).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) : undefined);
  try {
    const { data: casos } = await sb.from('ruta_casos').select('id, motivo').eq('paciente_id', pid).order('fecha_apertura', { ascending: false });
    const ids = (casos || []).map((c: { id: string }) => c.id);
    if (ids.length) {
      const [ses, esc, pun] = await Promise.all([
        sb.from('ruta_sesiones').select('sesion, estado, datos').in('caso_id', ids),
        sb.from('ruta_escalas').select('instrumento, informante, estado, fecha_devolucion, fecha_envio').in('caso_id', ids).order('orden'),
        sb.from('ruta_puntajes').select('prueba, fecha').in('caso_id', ids),
      ]);
      ent = (ses.data || []).some((x: { sesion: string; estado: string }) => x.sesion === 'S1' && (x.estado === 'COMPLETA' || x.estado === 'OMITIDA'));
      const s0 = (ses.data || []).find((x: { sesion: string }) => x.sesion === 'S0') as { datos?: Record<string, unknown> } | undefined;
      motivo = String(s0?.datos?.s0_motivo || '').trim() || String((casos || [])[0]?.motivo || '').trim();
      (esc.data || []).forEach((x: { instrumento: string; informante: string; estado: string; fecha_devolucion: string | null }) => {
        if (!x.instrumento || x.estado === 'NO_APLICA') return;
        poner(x.instrumento, x.informante || '', x.estado === 'DEVUELTA' || x.estado === 'CALIFICADA', corta(x.fecha_devolucion));
      });
      (pun.data || []).forEach((x: { prueba: string; fecha: string }) => { if (x.prueba) poner(x.prueba, 'Aplicación directa', true, corta(x.fecha)); });
    }
  } catch { /* sin acceso a la Ruta (p. ej. recepción) */ }
  try {
    const { data: env } = await sb.from('pruebas_envios').select('prueba, informante, estado, contestado_en').eq('paciente_id', pid).order('creado_en');
    (env || []).forEach((x: { prueba: string; informante: string; estado: string; contestado_en: string | null }) => {
      const hecha = x.estado === 'CONTESTADO';
      if (/anamnesis/i.test(x.prueba)) { if (hecha) ana = true; return; }
      poner(x.prueba.replace(/^Brújula · /, ''), x.informante || '', hecha, corta(x.contestado_en));
    });
  } catch { /* */ }
  return { lista: L, ent, ana, motivo };
}

/** Resumen de paciente: datos generales de cualquier paciente (el de neuropsicología es aparte, en la Ruta). */
export default function ResumenPaciente({ id }: { id: string }) {
  const router = useRouter();
  const [lista, setLista] = useState<Item[]>([]);
  const [q, setQ] = useState('');
  const [p, setP] = useState<Pac | null>(null);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [hip, setHip] = useState('');
  const [notas, setNotas] = useState('');
  const [guardado, setGuardado] = useState({ hip: '', notas: '' });
  const [motivoHC, setMotivoHC] = useState('');
  const [pruebas, setPruebas] = useState<PruebaR[]>([]);
  const [motivoRuta, setMotivoRuta] = useState('');
  const [auto, setAuto] = useState({ ent: false, ana: false });          // lo que la plataforma ya sabe
  const [marca, setMarca] = useState({ ent: false, ana: false });        // lo que se marcó a mano
  const [marcaG, setMarcaG] = useState({ ent: false, ana: false });
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    crearClienteNavegador().from('pacientes').select('id, codigo, nombre_completo, estatus').order('nombre_completo')
      .then(({ data, error }) => { if (error) setError(error.message); else setLista((data as Item[]) || []); });
  }, []);

  useEffect(() => {
    setP(null); setCitas([]); setHip(''); setNotas(''); setGuardado({ hip: '', notas: '' }); setMotivoHC(''); setAviso(''); setError('');
    if (!id) return;
    let vigente = true;
    const sb = crearClienteNavegador();
    Promise.all([
      sb.from('pacientes').select('id, codigo, nombre_completo, estatus, fecha_nacimiento, fecha_ingreso, tipo_paciente, tipo_servicio, telefono, datos').eq('id', id).maybeSingle(),
      sb.from('citas').select('id, fecha, hora_inicio, estatus').eq('paciente_id', id).order('fecha').order('hora_inicio'),
      sb.from('historial_clinico').select('datos').eq('paciente_id', id).maybeSingle(),
    ]).then(([a, b, c]) => {
      if (!vigente) return;
      const err = a.error || b.error || c.error;
      // Si algo falla no se muestra la hoja: guardar sobre campos vacíos borraría lo ya escrito
      if (err || !a.data) { setError(err?.message || 'No se encontró el paciente'); return; }
      const hc = (c.data?.datos || {}) as Record<string, string>;
      setP(a.data as Pac); setCitas((b.data as Cita[]) || []);
      setHip(hc[K_HIP] || ''); setNotas(hc[K_NOTAS] || ''); setGuardado({ hip: hc[K_HIP] || '', notas: hc[K_NOTAS] || '' });
      setMotivoHC(hc.MotivoConsulta || '');
      const m = { ent: hc[K_ENT] === '1', ana: hc[K_ANA] === '1' }; setMarca(m); setMarcaG(m);
      verExpediente(id, (a.data as Pac).codigo);
      cargarPruebas(id).then((r) => { if (vigente) { setPruebas(r.lista); setAuto({ ent: r.ent, ana: r.ana }); setMotivoRuta(r.motivo); } });
    });
    return () => { vigente = false; };
  }, [id]);

  const hallados = useMemo(() => {
    const t = sinAcentos(q.trim());
    if (!t) return [];
    return lista.filter((x) => sinAcentos(x.nombre_completo + ' ' + x.codigo).includes(t)).slice(0, 8);
  }, [q, lista]);

  // Sesión N = realizadas y programadas en orden, igual que en «Resumen de citas»
  const filas = useMemo(() => {
    let n = 0;
    return citas.filter((c) => c.estatus === 'REALIZADA' || c.estatus === 'PROGRAMADA').map((c) => ({ ...c, num: ++n }));
  }, [citas]);
  const cuenta = (e: string) => citas.filter((c) => c.estatus === e).length;

  const cambiado = hip !== guardado.hip || notas !== guardado.notas || marca.ent !== marcaG.ent || marca.ana !== marcaG.ana;
  async function guardar() {
    if (!p) return;
    setAviso(''); setError('');
    const cambios: Record<string, string> = {};
    if (hip !== guardado.hip) cambios[K_HIP] = hip;
    if (notas !== guardado.notas) cambios[K_NOTAS] = notas;
    if (marca.ent !== marcaG.ent) cambios[K_ENT] = marca.ent ? '1' : '';
    if (marca.ana !== marcaG.ana) cambios[K_ANA] = marca.ana ? '1' : '';
    const { error } = await crearClienteNavegador().rpc('hc_guardar', { p_paciente: p.id, p_cambios: cambios });
    if (error) { setError('No se pudo guardar: ' + error.message); return; }
    setGuardado({ hip, notas }); setMarcaG(marca);
    setAviso('✓ Guardado');
    await anotarBitacora('ACTUALIZAR', 'historial_clinico', p.codigo, 'Resumen de paciente: hipótesis, notas y casillas');
  }

  const d = p?.datos || {};
  const tipo = p ? tipoDe(p) : null;
  const edad = edadDe(p?.fecha_nacimiento);
  const par = (k: 'esposo' | 'esposa') => [d[k + '_nombre'], edadDe(d[k + '_fnac']) != null ? edadDe(d[k + '_fnac']) + ' años' : '', d[k + '_tel']].filter(Boolean).join(' · ');
  const tutores = [
    d.tutor_legal && d.tutor_legal + ' (tutor legal)',
    d.madre_nombre && d.madre_nombre + ' (madre)' + (d.madre_telefono ? ' · ' + d.madre_telefono : ''),
    d.padre_nombre && d.padre_nombre + ' (padre)' + (d.padre_telefono ? ' · ' + d.padre_telefono : ''),
  ].filter(Boolean) as string[];
  const escuela = [d.escuela, d.grado && 'grado ' + d.grado, d.grupo && 'grupo ' + d.grupo, d.turno].filter(Boolean).join(' · ');
  // El motivo puede estar en la ficha, en el historial clínico o en el triaje de la Ruta
  const motivo = d.motivo_consulta || (tipo === 'Pareja' ? d.motivo_pareja : '') || motivoHC || motivoRuta;
  const dato = (t: string, v: React.ReactNode) => <div><span className="rc-et">{t}</span><span>{v || '—'}</span></div>;

  return (
    <div>
      <div className="fila-titulo no-imprimir">
        <div><h1>🪪 Resumen de paciente</h1><div className="mutado">Datos generales, citas y notas de ayuda.</div></div>
        <Link className="boton sec chico" href="/inicio">← Dashboard</Link>
      </div>
      <div className="seccion no-imprimir">
        <label htmlFor="rp_buscar">Buscar paciente</label>
        <input id="rp_buscar" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Escriba parte del nombre o el ID" autoComplete="off" />
        {q.trim() && (
          <div className="side-lista">
            {hallados.length === 0 ? <span className="mutado">Sin resultados.</span> : hallados.map((x) => (
              <a key={x.id} href={'/resumen-paciente?p=' + x.id} onClick={(e) => {
                e.preventDefault();
                if (cambiado && !window.confirm('Hay cambios sin guardar. ¿Salir sin guardarlos?')) return;
                setQ(''); router.push('/resumen-paciente?p=' + x.id);
              }}>{x.nombre_completo} <span className="mutado">· {x.codigo}{x.estatus !== 'ACTIVO' ? ' · ' + x.estatus.toLowerCase() : ''}</span></a>
            ))}
          </div>
        )}
      </div>
      {error && <p className="error">{error}</p>}
      {id && !p && !error && <p className="mutado">Cargando…</p>}

      {p && (
        <>
          <div className="rep-acciones no-imprimir" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end', marginBottom: 12 }}>
            <button className="boton chico" onClick={guardar} disabled={!cambiado}>💾 Guardar cambios</button>
            <span className="mutado">{aviso}</span>
            <button className="boton sec chico" onClick={() => window.print()}>🖨 Imprimir / PDF</button>
            <Link className="boton sec chico" href={'/pacientes/' + p.id + '/datos'}>✏️ Corregir datos</Link>
          </div>
          <div className="rep resumen-citas">
            <div className="rep-cab">
              <LogoCons />
              <div><div className="rep-org"><NombreCons /></div><h1>Resumen de paciente</h1></div>
              <div className="rep-meta"><b>{p.codigo}</b>Emitido: {new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
            </div>

            <h2>Datos generales</h2>
            <div className="rp-rejilla">
              {dato(tipo === 'Pareja' ? 'Pareja' : 'Nombre completo', <b>{p.nombre_completo}</b>)}
              {tipo === 'Pareja' ? <>{dato('Integrante 1', par('esposo'))}{dato('Integrante 2', par('esposa'))}</> : dato('Sexo', d.genero || d.sexo)}
              {dato('Fecha de inicio', p.fecha_ingreso ? fecha(p.fecha_ingreso) : '')}
              {tipo !== 'Pareja' && dato('Escuela', escuela)}
              {tipo !== 'Pareja' && dato('Edad', edad != null ? edad + ' años' : '')}
              {dato('Teléfono', p.telefono)}
              {tipo === 'Menor' && dato('Tutor y teléfono de contacto', tutores.length ? tutores.map((t) => <div key={t}>{t}</div>) : (d.responsable ? d.responsable + (d.parentesco ? ' (' + String(d.parentesco).toLowerCase() + ')' : '') + (p.telefono ? ' · ' + p.telefono : '') : ''))}
              {dato('Tipo de servicio', p.tipo_servicio)}
            </div>

            <h2>Motivo de consulta</h2>
            <p className="rp-texto">{motivo || 'Sin motivo capturado.'}</p>

            <h2>Resumen de citas</h2>
            <div className="rc-mini">
              <span>Realizadas: <b>{cuenta('REALIZADA')}</b></span>
              <span>Programadas: <b>{cuenta('PROGRAMADA')}</b></span>
              <span>Faltas: <b>{cuenta('FALTO')}</b></span>
              <span>Canceladas: <b>{cuenta('CANCELADA')}</b></span>
            </div>
            {filas.length === 0 ? <p className="mutado">Este paciente todavía no tiene citas.</p> : (
              <table>
                <thead><tr><th style={{ width: 90 }}>Sesión</th><th>Fecha</th><th>Hora</th><th>Estatus</th></tr></thead>
                <tbody>
                  {filas.map((f) => (
                    <tr key={f.id}><td><b>Sesión {f.num}</b></td><td>{fecha(f.fecha)}</td><td style={{ whiteSpace: 'nowrap' }}>{hora12(f.hora_inicio)}</td><td>{etiquetaEstatus(f.estatus)}</td></tr>
                  ))}
                </tbody>
              </table>
            )}

            <h2>Avance de la evaluación</h2>
            <div className="rp-checks">
              {([['ent', 'Entrevista inicial', auto.ent, 'Completada en la Ruta (Sesión 1)'], ['ana', 'Anamnesis', auto.ana, 'Contestada en línea']] as const).map(([k, t, a2, por]) => {
                const ok = a2 || marca[k];
                return (
                  <label key={k} className={'rp-check' + (ok ? ' si' : '')}>
                    <input type="checkbox" className="no-imprimir" checked={ok} disabled={a2} onChange={(e) => { setMarca({ ...marca, [k]: e.target.checked }); setAviso(''); }} />
                    <span className="solo-papel rp-caja">{ok ? '☑' : '☐'}</span>
                    <b>{t}</b>{a2 ? <span className="mutado"> · {por}</span> : marca[k] ? <span className="mutado"> · marcada a mano</span> : null}
                  </label>);
              })}
            </div>
            <div className="rp-dos">
              <div>
                <h3>Pruebas realizadas</h3>
                {pruebas.filter((x) => x.hecha).length === 0 ? <p className="mutado">Ninguna todavía.</p> :
                  <ul className="rp-lista">{pruebas.filter((x) => x.hecha).map((x) => <li key={'h' + x.nombre + x.quien}><span className="rp-caja si">☑</span>{x.nombre}{x.quien && <span className="mutado"> · {x.quien}</span>}{x.fecha && <span className="mutado"> · {x.fecha}</span>}</li>)}</ul>}
              </div>
              <div>
                <h3>Pruebas por hacer</h3>
                {pruebas.filter((x) => !x.hecha).length === 0 ? <p className="mutado">No hay pruebas pendientes registradas.</p> :
                  <ul className="rp-lista">{pruebas.filter((x) => !x.hecha).map((x) => <li key={'p' + x.nombre + x.quien}><span className="rp-caja">☐</span>{x.nombre}{x.quien && <span className="mutado"> · {x.quien}</span>}</li>)}</ul>}
              </div>
            </div>

            <h2>Hipótesis</h2>
            <textarea className="no-imprimir" rows={3} value={hip} onChange={(e) => { setHip(e.target.value); setAviso(''); }} placeholder="Hipótesis de trabajo" />
            <p className="rp-texto solo-papel">{hip || '—'}</p>

            <h2>Notas de ayuda</h2>
            <textarea className="no-imprimir" rows={5} value={notas} onChange={(e) => { setNotas(e.target.value); setAviso(''); }} placeholder="Recordatorios, acuerdos, qué revisar en la próxima sesión…" />
            <p className="rp-texto solo-papel">{notas || '—'}</p>

            <div className="rep-pie"><span>Documento interno · Información confidencial</span><span>{p.nombre_completo}</span></div>
          </div>
        </>
      )}
    </div>
  );
}
