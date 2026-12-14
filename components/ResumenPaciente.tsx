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

// Se guardan junto al historial clínico: así recepción no los ve
const K_HIP = 'ResumenHipotesis';
const K_NOTAS = 'ResumenNotas';
const fecha = (iso: string) => { const t = fechaLarga(iso); return t.charAt(0).toUpperCase() + t.slice(1); };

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
      verExpediente(id, (a.data as Pac).codigo);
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

  const cambiado = hip !== guardado.hip || notas !== guardado.notas;
  async function guardar() {
    if (!p) return;
    setAviso(''); setError('');
    const cambios: Record<string, string> = {};
    if (hip !== guardado.hip) cambios[K_HIP] = hip;
    if (notas !== guardado.notas) cambios[K_NOTAS] = notas;
    const { error } = await crearClienteNavegador().rpc('hc_guardar', { p_paciente: p.id, p_cambios: cambios });
    if (error) { setError('No se pudo guardar: ' + error.message); return; }
    setGuardado({ hip, notas });
    setAviso('✓ Guardado');
    await anotarBitacora('ACTUALIZAR', 'historial_clinico', p.codigo, 'Resumen de paciente: hipótesis y notas de ayuda');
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
  const motivo = d.motivo_consulta || (tipo === 'Pareja' ? d.motivo_pareja : '') || motivoHC;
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
            <button className="boton chico" onClick={guardar} disabled={!cambiado}>💾 Guardar hipótesis y notas</button>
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
              {dato(tipo === 'Pareja' ? 'Pareja' : 'Nombre', <b>{p.nombre_completo}</b>)}
              {tipo === 'Pareja' ? <>{dato('Integrante 1', par('esposo'))}{dato('Integrante 2', par('esposa'))}</> : <>{dato('Edad', edad != null ? edad + ' años' : '')}{dato('Sexo', d.genero)}</>}
              {dato('Teléfono', p.telefono)}
              {dato('Fecha de inicio', p.fecha_ingreso ? fecha(p.fecha_ingreso) : '')}
              {dato('Servicio', p.tipo_servicio)}
              {tipo === 'Menor' && dato('Tutor', tutores.length ? tutores.map((t) => <div key={t}>{t}</div>) : '')}
              {(tipo === 'Menor' || escuela) && dato('Escuela', escuela)}
            </div>

            <h2>Motivo de consulta</h2>
            <p className="rp-texto">{motivo || 'Sin motivo capturado.'}</p>

            <h2>Hipótesis</h2>
            <textarea className="no-imprimir" rows={3} value={hip} onChange={(e) => { setHip(e.target.value); setAviso(''); }} placeholder="Hipótesis de trabajo" />
            <p className="rp-texto solo-papel">{hip || '—'}</p>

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
