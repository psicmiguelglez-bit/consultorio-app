'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { resolverDuplicado } from '@/lib/duplicados';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import HistorialPaciente from './HistorialPaciente';
import EfectosMedicamento from './EfectosMedicamento';
import { SERVICIOS, FUENTES, GENEROS, LATERALIDAD, TURNOS, ESCOLARIDAD, ESTADO_CIVIL, ESTATUS, TIPOS_FAMILIA, RELIGIONES, ESTADO_ESTUDIOS, PAREJA, LEGADO_DATOS, tipoDe, edadDe, hoyISO, fechaCorta } from '@/lib/opciones';
import { useCons } from '@/components/ConsDatos';

type Tipo = 'Menor' | 'Adulto' | 'Pareja';
type Datos = Record<string, string>;

// Campos principales (columnas) y el resto va en «datos»
const PRINCIPALES = ['nombre_completo', 'fecha_nacimiento', 'fecha_ingreso', 'tipo_servicio', 'fuente', 'telefono', 'correo', 'costo_consulta', 'estatus', 'escuela_id', 'autoriza_escuela', 'autoriza_escuela_fecha'];

function Campo({ k, t, d, set, tipo = 'text', ops, ancho, ph }: {
  k: string; t: string; d: Datos; set: (k: string, v: string) => void; tipo?: string; ops?: string[]; ancho?: boolean; ph?: string;
}) {
  return (
    <div className={ancho ? 'ancho' : ''}>
      <label htmlFor={'f_' + k}>{t}</label>
      {ops ? (
        <select id={'f_' + k} value={d[k] || ''} onChange={(e) => set(k, e.target.value)}>
          <option value="">(Seleccionar)</option>
          {(d[k] && !ops.includes(d[k]) ? [...ops, d[k]] : ops).map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : tipo === 'area' ? (
        <textarea id={'f_' + k} value={d[k] || ''} onChange={(e) => set(k, e.target.value)} placeholder={ph} />
      ) : (
        <input id={'f_' + k} type={tipo} value={d[k] || ''} onChange={(e) => set(k, e.target.value)} placeholder={ph} />
      )}
    </div>
  );
}

export default function FichaPaciente({ id }: { id?: string }) {
  const K = useCons();
  const router = useRouter();
  const nuevo = !id;
  const [d, setD] = useState<Datos>({ fecha_ingreso: hoyISO(), estatus: 'ACTIVO' });
  const [tipo, setTipo] = useState<Tipo>('Menor');
  const [codigo, setCodigo] = useState('');
  const [cargando, setCargando] = useState(!nuevo);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [recarga, setRecarga] = useState(0);

  const set = (k: string, v: string) => setD((x) => ({ ...x, [k]: v }));
  // Escuelas con portal (SQL 20, solo el Centro). Si no hay, la sección Escuela queda como antes.
  const [escuelas, setEscuelas] = useState<{ id: string; nombre: string }[]>([]);
  useEffect(() => {
    crearClienteNavegador().from('escuelas').select('id, nombre').eq('activo', true).order('nombre').then(({ data, error }) => { if (!error) setEscuelas(data || []); });
  }, []);

  useEffect(() => {
    if (!id) return;
    crearClienteNavegador().from('pacientes').select('*').eq('id', id).maybeSingle().then(({ data, error }) => {
      if (error || !data) { setError(error?.message || 'No se encontró el paciente'); setCargando(false); return; }
      const base: Datos = {};
      PRINCIPALES.forEach((k) => { base[k] = data[k] == null ? '' : String(data[k]); });
      Object.entries((data.datos as Record<string, unknown>) || {}).forEach(([k, v]) => { base[k] = v == null ? '' : String(v); });
      // Pacientes importados del sistema anterior: el dato viejo pasa a su casilla nueva
      Object.entries(LEGADO_DATOS).forEach(([viejo, nuevo]) => {
        if (base[viejo] !== undefined) { if (!base[nuevo]) base[nuevo] = base[viejo]; delete base[viejo]; }
      });
      setD(base);
      setTipo(tipoDe(data) || 'Menor');
      setCodigo(data.codigo as string);
      setCargando(false);
    });
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('nuevo')) setOk('Ingreso registrado.');
  }, [id, recarga]);

  // Tipo automático: pareja por servicio; menor/adulto por edad
  const edad = edadDe(d.fecha_nacimiento);
  useEffect(() => {
    if (d.tipo_servicio === 'Terapia de pareja') setTipo('Pareja');
    else if (edad != null) setTipo(edad < 18 ? 'Menor' : 'Adulto');
  }, [d.tipo_servicio, edad]);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setOk('');
    const nombre = (d.nombre_completo || '').trim().replace(/\s+/g, ' ');
    if (nombre.length < 3) { setError('Escriba el nombre completo.'); return; }
    setGuardando(true);
    try {
      const m = await miConsultorio();
      const datos: Record<string, string> = {};
      Object.entries(d).forEach(([k, v]) => { if (!PRINCIPALES.includes(k) && v !== '') datos[k] = v; });
      if (datos.problema_salud === 'No') { delete datos.medico_tratante; delete datos.enfermedades_dx; delete datos.medicamentos; delete datos.efectos_referidos; }
      delete datos.ingreso_pendiente; // registrado rápido desde la Agenda: al guardar la ficha ya quedó completo
      const fila = {
        nombre_completo: nombre,
        fecha_nacimiento: d.fecha_nacimiento || null,
        fecha_ingreso: d.fecha_ingreso || null,
        tipo_paciente: tipo,
        tipo_servicio: d.tipo_servicio || null,
        fuente: d.fuente || null,
        telefono: (d.telefono || '').replace(/[^\d+]/g, '') || null,
        correo: (d.correo || '').trim().toLowerCase() || null,
        costo_consulta: d.costo_consulta ? Number(d.costo_consulta) : null,
        estatus: d.estatus || 'ACTIVO',
        datos,
        ...(escuelas.length ? {
          escuela_id: d.escuela_id || null,
          autoriza_escuela: !!d.escuela_id && d.autoriza_escuela === 'true',
          autoriza_escuela_fecha: d.escuela_id && d.autoriza_escuela === 'true' ? (d.autoriza_escuela_fecha || hoyISO()) : null,
        } : {}),
      };
      const sb = crearClienteNavegador();
      if (nuevo) {
        const dup = await resolverDuplicado(nombre);
        if (dup.cancelar) return;
        if (dup.usar) {
          // Mismo expediente: se actualiza con lo que se capturó ahora, sin borrar lo que ya tenía
          const { data: ant } = await sb.from('pacientes').select('datos').eq('id', dup.usar.id).single();
          // La fecha de su primer ingreso se conserva; la de hoy queda como fecha de reingreso
          const upd: Record<string, unknown> = { datos: { ...((ant?.datos as Record<string, unknown>) || {}), ...datos, fecha_reingreso: fila.fecha_ingreso || hoyISO() }, estatus: 'ACTIVO' };
          Object.entries(fila).forEach(([k, v]) => { if (!['datos', 'estatus', 'fecha_ingreso'].includes(k) && v !== null && v !== '' && v !== false) upd[k] = v; });
          const { error: eU } = await sb.from('pacientes').update(upd).eq('id', dup.usar.id);
          if (eU) throw eU;
          await anotarBitacora('ACTUALIZAR', 'pacientes', dup.usar.codigo, nombre + ' (reingreso desde Ingreso)');
          router.replace('/pacientes/' + dup.usar.id + '/datos');
          return;
        }
        const { data, error } = await sb.from('pacientes').insert({ ...fila, consultorio_id: m.consultorio_id, codigo: '' }).select('id, codigo').single();
        if (error) throw error;
        await anotarBitacora('INGRESO', 'pacientes', data.codigo, nombre);
        // Si su Drive está conectado, se crea de una vez la carpeta del paciente (sin esperar)
        fetch('/api/drive/carpeta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paciente_id: data.id }) }).catch(() => {});
        router.replace('/pacientes/' + data.id + '/datos?nuevo=1');
      } else {
        const { error } = await sb.from('pacientes').update(fila).eq('id', id!);
        if (error) throw error;
        await anotarBitacora('ACTUALIZAR', 'pacientes', codigo, nombre);
        setOk('Cambios guardados.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setError('No se pudo guardar: ' + (err as Error).message);
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) return <p className="mutado">Cargando…</p>;

  return (
    <form onSubmit={guardar}>
      <div className="fila-titulo">
        <div>
          <h1>{nuevo ? 'Ingreso de paciente' : d.nombre_completo || 'Paciente'}</h1>
          {!nuevo && d.ingreso_pendiente && <div className="aviso-ambar" style={{ background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: 8, padding: '6px 10px', margin: '6px 0', fontSize: 14 }}>📝 Se registró rápido desde la Agenda: complete sus datos y guarde.</div>}
          {!nuevo && <div className="mutado">ID: <b>{codigo}</b> · Ingreso: {fechaCorta(d.fecha_ingreso)}{edad != null ? ' · ' + edad + ' años' : ''}</div>}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {!nuevo && <Link href={'/pacientes/' + id} className="boton sec chico">📋 Citas del paciente</Link>}
          {!nuevo && <Link href={'/pacientes/' + id + '/resumen'} className="boton sec chico">🗓️ Resumen de citas</Link>}
          {!nuevo && <Link href={'/pacientes/' + id + '/medicamentos'} className="boton sec chico">💊 Medicamentos</Link>}
          {!nuevo && <Link href={'/pacientes/' + id + '/historial'} className="boton sec chico">🏥 Historial clínico</Link>}
          {!nuevo && <Link href={'/documentos?p=' + id} className="boton sec chico">📄 Documentos</Link>}
          <Link href="/pacientes" className="boton sec chico">← Pacientes</Link>
        </div>
      </div>
      {ok && <div className="ok-msg">✅ {ok}</div>}

      {!nuevo && id && (
        <HistorialPaciente id={id} nombre={d.nombre_completo || ''} codigo={codigo} ingreso={d.fecha_ingreso || null} estatus={d.estatus || 'ACTIVO'}
          onCambio={() => setRecarga((n) => n + 1)} />
      )}

      <div className="seccion">
        <h2>Tipo de paciente</h2>
        <div className="tipos">
          {(['Menor', 'Adulto', 'Pareja'] as Tipo[]).map((t) => (
            <button type="button" key={t} className={tipo === t ? 'on' : ''} onClick={() => setTipo(t)}>
              {t === 'Menor' ? '🧒 Niña, niño o adolescente' : t === 'Adulto' ? '🧑 Adulto' : '💑 Pareja'}
            </button>
          ))}
        </div>
        <p className="mutado" style={{ marginBottom: 0 }}>Se ajusta solo con la fecha de nacimiento o al elegir «Terapia de pareja».</p>
      </div>

      <div className="seccion">
        <h2>Datos generales</h2>
        <div className="rejilla">
          <Campo k="nombre_completo" t={tipo === 'Pareja' ? 'Nombre de la pareja (cómo aparecerá en agenda)' : 'Nombre completo'} d={d} set={set} ancho ph={tipo === 'Pareja' ? 'Ej: Juan Pérez y Ana López' : ''} />
          {tipo !== 'Pareja' && <Campo k="fecha_nacimiento" t={'Fecha de nacimiento' + (edad != null ? ` (${edad} años)` : '')} d={d} set={set} tipo="date" />}
          {tipo !== 'Pareja' && <Campo k="lugar_nacimiento" t="Lugar de nacimiento" d={d} set={set} ph="Ciudad y estado. Ej: Tijuana, B.C." />}
          {tipo !== 'Pareja' && <Campo k="genero" t="Género" d={d} set={set} ops={GENEROS} />}
          {tipo !== 'Pareja' && <Campo k="lateralidad" t="Lateralidad" d={d} set={set} ops={LATERALIDAD} />}
          <Campo k="telefono" t="Teléfono (WhatsApp)" d={d} set={set} tipo="tel" />
          <Campo k="correo" t="Correo" d={d} set={set} tipo="email" />
          {tipo !== 'Pareja' && <Campo k="ocupacion" t="Ocupación" d={d} set={set} ph={tipo === 'Adulto' ? 'Ej: Empleado, Comerciante, Jubilado, Hogar' : 'Ej: Estudiante'} />}
          <Campo k="domicilio" t="Domicilio" d={d} set={set} ancho />
        </div>
      </div>

      <div className="seccion">
        <h2>Servicio</h2>
        <div className="rejilla">
          <Campo k="tipo_servicio" t="Tipo de servicio" d={d} set={set} ops={SERVICIOS} />
          <Campo k="fuente" t="Fuente (cómo llegó)" d={d} set={set} ops={K.centro ? FUENTES : FUENTES.filter((f) => !/116/.test(f))} />
          <Campo k="costo_consulta" t="Costo por sesión ($)" d={d} set={set} tipo="number" />
          <Campo k="fecha_ingreso" t="Fecha de ingreso" d={d} set={set} tipo="date" />
          {!nuevo && <Campo k="estatus" t="Estatus" d={d} set={set} ops={ESTATUS} />}
          <Campo k="motivo_consulta" t="Motivo de consulta" d={d} set={set} tipo="area" ancho />
        </div>
      </div>

      {tipo === 'Menor' && (
        <>
          <div className="seccion">
            <h2>Tutor responsable</h2>
            <div className="rejilla">
              <Campo k="madre_nombre" t="Nombre de la madre" d={d} set={set} />
              <Campo k="madre_telefono" t="Teléfono de la madre" d={d} set={set} tipo="tel" />
              <Campo k="padre_nombre" t="Nombre del padre" d={d} set={set} />
              <Campo k="padre_telefono" t="Teléfono del padre" d={d} set={set} tipo="tel" />
              <Campo k="tutor_legal" t="Tutor legal (si es otra persona)" d={d} set={set} />
              <Campo k="vive_con" t="Vive con" d={d} set={set} />
              <Campo k="escolaridad_padres" t="Escolaridad de los padres" d={d} set={set} ph="Ej: Licenciatura, Preparatoria" />
              <Campo k="tipo_familia" t="Tipo de familia" d={d} set={set} ops={TIPOS_FAMILIA} />
            </div>
          </div>
          <div className="seccion">
            <h2>Escuela</h2>
            <div className="rejilla">
              {escuelas.length > 0 && (
                <div>
                  <label htmlFor="f_escuela_id">Escuela con portal</label>
                  <select id="f_escuela_id" value={d.escuela_id || ''} onChange={(e) => { const es = escuelas.find((x) => x.id === e.target.value); setD((x) => ({ ...x, escuela_id: e.target.value, ...(es ? { escuela: es.nombre } : {}) })); }}>
                    <option value="">(Ninguna / otra escuela)</option>
                    {escuelas.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                  </select>
                </div>
              )}
              <Campo k="escuela" t="Escuela" d={d} set={set} />
              <Campo k="grado" t="Grado" d={d} set={set} />
              <Campo k="grupo" t="Grupo" d={d} set={set} />
              <Campo k="turno" t="Turno" d={d} set={set} ops={TURNOS} />
            </div>
            {escuelas.length > 0 && d.escuela_id && (
              <div className="autoriza-esc">
                <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontWeight: 400 }}>
                  <input type="checkbox" style={{ width: 'auto', marginTop: 3 }} checked={d.autoriza_escuela === 'true'}
                    onChange={(e) => setD((x) => ({ ...x, autoriza_escuela: e.target.checked ? 'true' : 'false', autoriza_escuela_fecha: e.target.checked ? (x.autoriza_escuela_fecha || hoyISO()) : '' }))} />
                  <span><b>El padre, madre o tutor firmó la autorización para compartir con la escuela</b> el seguimiento (fecha de ingreso, asistencias, si sigue o terminó) y la retroalimentación del psicólogo.
                    <br /><span className="mutado">Sin esta casilla el alumno no aparece en el portal de la escuela. El formato está en Documentos → «Autorización para compartir con la escuela».</span></span>
                </label>
                {d.autoriza_escuela === 'true' && <div style={{ maxWidth: 220, marginTop: 6 }}><Campo k="autoriza_escuela_fecha" t="Fecha de la autorización" d={d} set={set} tipo="date" /></div>}
              </div>
            )}
          </div>
        </>
      )}

      {tipo === 'Adulto' && (
        <div className="seccion">
          <h2>Datos del adulto</h2>
          <div className="rejilla">
            <Campo k="estado_civil" t="Estado civil" d={d} set={set} ops={ESTADO_CIVIL} />
            <Campo k="escolaridad" t="Escolaridad máxima" d={d} set={set} ops={ESCOLARIDAD} />
            {d['escolaridad'] && d['escolaridad'] !== 'Sin estudios' && <Campo k='estudios_estado' t="¿Concluida?" d={d} set={set} ops={ESTADO_ESTUDIOS} />}
            {['Preparatoria / Bachillerato', 'Carrera técnica', 'Licenciatura', 'Posgrado'].includes(d['escolaridad'] || '') && <Campo k='estudios_area' t="Carrera, área o especialidad" d={d} set={set} ph="Ej: Artes visuales, Contaduría, Enfermería" />}
            {d['escolaridad'] && <Campo k='estudios_anios' t="Años de escolaridad" d={d} set={set} tipo="number" ph="Ej: 14 (para normas de pruebas)" />}
            <Campo k="lugar_trabajo" t="Lugar de trabajo" d={d} set={set} />
            <Campo k="religion" t="Religión" d={d} set={set} ops={RELIGIONES} />
            {d.religion === 'Otra' && <Campo k="religion_otra" t="¿Cuál religión?" d={d} set={set} />}
            <Campo k="numero_hijos" t="Número de hijos" d={d} set={set} tipo="number" />
            <Campo k="vive_con" t="¿Con quién vive?" d={d} set={set} />
            <Campo k="acompanante" t="Acompañante o responsable (si viene acompañado)" d={d} set={set} ph="Nombre y parentesco. Ej: Laura Pérez (hija)" />
          </div>
        </div>
      )}

      {tipo === 'Pareja' && (
        <>
          <div className="seccion">
            <h2>💑 Integrantes de la pareja</h2>
            <p className="mutado" style={{ marginTop: 0 }}>Se usan en los documentos de terapia de pareja (sección Documentos).</p>
            <div className="pj-cols">
              {([['esposo', 'Esposo / integrante 1'], ['esposa', 'Esposa / integrante 2']] as const).map(([q, tit]) => (
                <div className="pj-col" key={q}>
                  <div className="pj-tit">{tit}</div>
                  <div className="rejilla">
                    <Campo k={q + '_nombre'} t="Nombre completo" d={d} set={set} ancho />
                    <Campo k={q + '_fnac'} t={'Fecha de nacimiento' + (edadDe(d[q + '_fnac']) != null ? ` (${edadDe(d[q + '_fnac'])} años)` : '')} d={d} set={set} tipo="date" />
                    <Campo k={q + '_lugar_nacimiento'} t="Lugar de nacimiento" d={d} set={set} />
                    <Campo k={q + '_tel'} t="Teléfono" d={d} set={set} tipo="tel" />
                    <Campo k={q + '_ocupacion'} t="Ocupación" d={d} set={set} />
                    <Campo k={q + '_estudios'} t="Estudios" d={d} set={set} ops={ESCOLARIDAD} />
                    {d[q + '_estudios'] && d[q + '_estudios'] !== 'Sin estudios' && <Campo k={q + '_estudios_estado'} t="¿Concluidos?" d={d} set={set} ops={ESTADO_ESTUDIOS} />}
                    {['Preparatoria / Bachillerato', 'Carrera técnica', 'Licenciatura', 'Posgrado'].includes(d[q + '_estudios'] || '') && <Campo k={q + '_estudios_area'} t="Carrera o área" d={d} set={set} />}
                    {d[q + '_estudios'] && <Campo k={q + '_estudios_anios'} t="Años de escolaridad" d={d} set={set} tipo="number" />}
                    <Campo k={q + '_religion'} t="Religión" d={d} set={set} ops={RELIGIONES} />
                    {d[q + '_religion'] === 'Otra' && <Campo k={q + '_religion_otra'} t="¿Cuál religión?" d={d} set={set} />}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="seccion">
            <h2>La relación</h2>
            <div className="rejilla">
              <Campo k="situacion_pareja" t="Situación de la pareja" d={d} set={set} ops={PAREJA.situacion} />
              <Campo k="tiempo_relacion" t="Tiempo de relación" d={d} set={set} />
              <Campo k="viven_juntos" t="¿Viven juntos?" d={d} set={set} ops={['Sí', 'No']} />
              <Campo k="terapia_previa" t="¿Han tenido terapia de pareja antes?" d={d} set={set} ops={PAREJA.previa} />
              <Campo k="quien_propuso" t="¿Quién propuso venir a terapia?" d={d} set={set} ops={PAREJA.propuso} />
              <Campo k="tienen_hijos" t="¿Tienen hijos?" d={d} set={set} ops={['Sí', 'No']} />
              <Campo k="motivo_pareja" t="Motivo de consulta de la pareja (en sus palabras)" d={d} set={set} tipo="area" ancho />
              <Campo k="violencia_pareja" t="¿Ha habido episodios de violencia en la relación? (física, psicológica, sexual o económica · para valorar si la terapia conjunta es indicada)" d={d} set={set} ops={PAREJA.violencia} ancho />
            </div>
            {/^S[ií], actual/.test(d.violencia_pareja || '') && (
              <p className="aviso" style={{ marginBottom: 0 }}>⚠️ Violencia actual: valore si la terapia conjunta es indicada. El aviso al Ministerio Público y el registro de la NOM-046 están en <b>Documentos</b>.</p>
            )}
          </div>
          {d.tienen_hijos === 'Sí' && (
            <div className="seccion">
              <h2>Familia y estructura familiar</h2>
              <p className="mutado" style={{ marginTop: 0 }}>Enfoque estructural (Minuchin) y sistémico.</p>
              <div className="rejilla">
                <Campo k="hijos_detalle" t="Hijos (nombre, edad y de quién son)" d={d} set={set} tipo="area" ancho />
                <Campo k="tipo_familia_pareja" t="Tipo de familia" d={d} set={set} ops={PAREJA.tipoFamilia} />
                <Campo k="etapa_ciclo" t="Etapa del ciclo vital familiar" d={d} set={set} ops={PAREJA.etapa} />
                <Campo k="otros_en_casa" t="¿Quién más vive en la casa?" d={d} set={set} ancho />
                <Campo k="autoridad_reglas" t="¿Quién pone las reglas y los límites a los hijos? (subsistema parental y jerarquía)" d={d} set={set} ops={PAREJA.reglas} />
                <Campo k="acuerdo_crianza" t="¿Están de acuerdo en la forma de educar a los hijos?" d={d} set={set} ops={PAREJA.crianza} />
                <Campo k="hijo_triangulado" t="¿Algún hijo se involucra o toma partido en los problemas de la pareja? (triangulación)" d={d} set={set} ops={PAREJA.triangulacion} />
                <Campo k="coalicion" t="¿Algún padre se apoya en un hijo contra el otro padre? (coalición)" d={d} set={set} ops={PAREJA.coalicion} />
                <Campo k="familia_extensa" t="¿Qué tanto intervienen los suegros u otros familiares en sus decisiones?" d={d} set={set} ops={PAREJA.extensa} />
                <Campo k="tiempo_asolas" t="¿Tienen tiempo como pareja, a solas, sin los hijos? (subsistema conyugal)" d={d} set={set} ops={PAREJA.asolas} />
                <Campo k="limites_observados" t="Límites observados (lo llena el terapeuta)" d={d} set={set} ops={PAREJA.limites} />
              </div>
            </div>
          )}
        </>
      )}

      <div className="seccion">
        <h2>Contacto de emergencia</h2>
        <div className="rejilla">
          <Campo k="emergencia_nombre" t="Nombre" d={d} set={set} />
          <Campo k="emergencia_tel" t="Teléfono" d={d} set={set} tipo="tel" />
          <Campo k="emergencia_parentesco" t="Parentesco" d={d} set={set} ops={['Padre', 'Madre', 'Esposo/a', 'Hijo/a', 'Hermano/a', 'Abuelo/a', 'Tutor legal', 'Otro']} />
        </div>
      </div>

      <div className="seccion">
        <h2>Salud</h2>
        <div className="rejilla">
          <Campo k="problema_salud" t={tipo === 'Pareja' ? '¿Alguno tiene actualmente un problema de salud?' : '¿Actualmente tiene algún problema de salud?'} d={d} set={set} ops={['Sí', 'No']} />
          {(d.problema_salud === 'Sí' || (!d.problema_salud && (d.medico_tratante || d.enfermedades_dx || d.medicamentos))) && (<>
            <Campo k="medico_tratante" t="Médico tratante" d={d} set={set} ph="Nombre del médico (si aplica)" />
            <Campo k="enfermedades_dx" t="Enfermedades físicas diagnosticadas" d={d} set={set} ph="Ej: asma, diabetes, hipotiroidismo, epilepsia" ancho />
            <EfectosMedicamento valor={d.medicamentos || ''} onCambio={(v) => set('medicamentos', v)} referidos={d.efectos_referidos || ''} onReferidos={(v) => set('efectos_referidos', v)} />
          </>)}
          <Campo k="alergias" t="Alergias" d={d} set={set} ph="Liste las alergias conocidas (o «Ninguna»)" ancho />
        </div>
      </div>

      <div className="acciones">
        <button className="boton chico" type="submit" disabled={guardando}>
          {guardando ? 'Guardando…' : nuevo ? '💾 Registrar ingreso' : '💾 Guardar cambios'}
        </button>
        <Link href="/pacientes" className="boton sec chico">Cancelar</Link>
        <span className="error" role="alert" style={{ margin: 0 }}>{error}</span>
      </div>
    </form>
  );
}
