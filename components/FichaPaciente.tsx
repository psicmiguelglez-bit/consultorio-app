'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import HistorialPaciente from './HistorialPaciente';
import { SERVICIOS, FUENTES, GENEROS, LATERALIDAD, TURNOS, ESCOLARIDAD, ESTADO_CIVIL, ESTATUS, edadDe, hoyISO, fechaCorta } from '@/lib/opciones';
import { useCons } from '@/components/ConsDatos';

type Tipo = 'Menor' | 'Adulto' | 'Pareja';
type Datos = Record<string, string>;

// Campos principales (columnas) y el resto va en «datos»
const PRINCIPALES = ['nombre_completo', 'fecha_nacimiento', 'fecha_ingreso', 'tipo_servicio', 'fuente', 'telefono', 'correo', 'costo_consulta', 'estatus'];

function Campo({ k, t, d, set, tipo = 'text', ops, ancho, ph }: {
  k: string; t: string; d: Datos; set: (k: string, v: string) => void; tipo?: string; ops?: string[]; ancho?: boolean; ph?: string;
}) {
  return (
    <div className={ancho ? 'ancho' : ''}>
      <label htmlFor={'f_' + k}>{t}</label>
      {ops ? (
        <select id={'f_' + k} value={d[k] || ''} onChange={(e) => set(k, e.target.value)}>
          <option value="">(Seleccionar)</option>
          {ops.map((o) => <option key={o}>{o}</option>)}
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

  useEffect(() => {
    if (!id) return;
    crearClienteNavegador().from('pacientes').select('*').eq('id', id).maybeSingle().then(({ data, error }) => {
      if (error || !data) { setError(error?.message || 'No se encontró el paciente'); setCargando(false); return; }
      const base: Datos = {};
      PRINCIPALES.forEach((k) => { base[k] = data[k] == null ? '' : String(data[k]); });
      Object.entries((data.datos as Record<string, unknown>) || {}).forEach(([k, v]) => { base[k] = v == null ? '' : String(v); });
      setD(base);
      setTipo(((data.tipo_paciente as Tipo) || 'Menor'));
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
      };
      const sb = crearClienteNavegador();
      if (nuevo) {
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
          {!nuevo && <div className="mutado">ID: <b>{codigo}</b> · Ingreso: {fechaCorta(d.fecha_ingreso)}{edad != null ? ' · ' + edad + ' años' : ''}</div>}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {!nuevo && <Link href={'/pacientes/' + id} className="boton sec chico">📋 Citas del paciente</Link>}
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
          {tipo !== 'Pareja' && <Campo k="genero" t="Género" d={d} set={set} ops={GENEROS} />}
          {tipo !== 'Pareja' && <Campo k="lateralidad" t="Lateralidad" d={d} set={set} ops={LATERALIDAD} />}
          <Campo k="telefono" t="Teléfono (WhatsApp)" d={d} set={set} tipo="tel" />
          <Campo k="correo" t="Correo" d={d} set={set} tipo="email" />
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
            </div>
          </div>
          <div className="seccion">
            <h2>Escuela</h2>
            <div className="rejilla">
              <Campo k="escuela" t="Escuela" d={d} set={set} />
              <Campo k="grado" t="Grado" d={d} set={set} />
              <Campo k="grupo" t="Grupo" d={d} set={set} />
              <Campo k="turno" t="Turno" d={d} set={set} ops={TURNOS} />
            </div>
          </div>
        </>
      )}

      {tipo === 'Adulto' && (
        <div className="seccion">
          <h2>Datos del adulto</h2>
          <div className="rejilla">
            <Campo k="estado_civil" t="Estado civil" d={d} set={set} ops={ESTADO_CIVIL} />
            <Campo k="ocupacion" t="Ocupación" d={d} set={set} />
            <Campo k="escolaridad" t="Escolaridad máxima" d={d} set={set} ops={ESCOLARIDAD} />
            <Campo k="numero_hijos" t="Número de hijos" d={d} set={set} tipo="number" />
            <Campo k="vive_con" t="Vive con" d={d} set={set} />
            <Campo k="lugar_trabajo" t="Lugar de trabajo" d={d} set={set} />
          </div>
        </div>
      )}

      {tipo === 'Pareja' && (
        <div className="seccion">
          <h2>Integrantes de la pareja</h2>
          <div className="rejilla">
            <Campo k="esposo_nombre" t="Nombre del esposo / integrante 1" d={d} set={set} />
            <Campo k="esposo_fnac" t="Fecha de nacimiento" d={d} set={set} tipo="date" />
            <Campo k="esposo_tel" t="Teléfono" d={d} set={set} tipo="tel" />
            <Campo k="esposo_ocupacion" t="Ocupación" d={d} set={set} />
            <Campo k="esposa_nombre" t="Nombre de la esposa / integrante 2" d={d} set={set} />
            <Campo k="esposa_fnac" t="Fecha de nacimiento" d={d} set={set} tipo="date" />
            <Campo k="esposa_tel" t="Teléfono" d={d} set={set} tipo="tel" />
            <Campo k="esposa_ocupacion" t="Ocupación" d={d} set={set} />
            <Campo k="tiempo_relacion" t="Tiempo de relación" d={d} set={set} />
            <Campo k="tienen_hijos" t="¿Tienen hijos?" d={d} set={set} ops={['Sí', 'No']} />
          </div>
        </div>
      )}

      <div className="seccion">
        <h2>Contacto de emergencia</h2>
        <div className="rejilla">
          <Campo k="emergencia_nombre" t="Nombre" d={d} set={set} />
          <Campo k="emergencia_tel" t="Teléfono" d={d} set={set} tipo="tel" />
          <Campo k="emergencia_parentesco" t="Parentesco" d={d} set={set} />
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
