'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { verExpediente } from '@/lib/consultorio';
import { hora12, etiquetaEstatus } from '@/lib/fechas';
import { hoyISO } from '@/lib/opciones';
import PestanasPacientes from './PestanasPacientes';
import { LogoCons, NombreCons } from './ConsDatos';

type Pac = { id: string; codigo: string; nombre_completo: string; fecha_ingreso: string | null; tipo_servicio: string | null; datos: Record<string, string> | null };
type Cita = { id: string; fecha: string; hora_inicio: string; estatus: string; motivo: string | null };

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** «Martes 8 de diciembre de 2026» */
function fechaDia(iso: string) {
  const [a, m, d] = iso.split('-').map(Number);
  const dia = DIAS[new Date(a, m - 1, d).getDay()];
  return dia.charAt(0).toUpperCase() + dia.slice(1) + ' ' + d + ' de ' + MESES[m - 1] + ' de ' + a;
}

/** Resumen de citas del paciente: nombre, motivo de consulta y lista de sesiones numeradas (imprimible). */
export default function ResumenCitas({ id }: { id: string }) {
  const [p, setP] = useState<Pac | null>(null);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [todas, setTodas] = useState(false);
  const [error, setError] = useState('');
  const [copiado, setCopiado] = useState(false);

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const [a, b] = await Promise.all([
      sb.from('pacientes').select('id, codigo, nombre_completo, fecha_ingreso, tipo_servicio, datos').eq('id', id).maybeSingle(),
      sb.from('citas').select('id, fecha, hora_inicio, estatus, motivo').eq('paciente_id', id).order('fecha').order('hora_inicio'),
    ]);
    if (a.error || !a.data) { setError(a.error?.message || 'No se encontró el paciente'); return; }
    setP(a.data as Pac);
    verExpediente(id, (a.data as Pac).codigo);
    setCitas((b.data as Cita[]) || []);
  }, [id]);
  useEffect(() => { cargar(); }, [cargar]);

  // Sesión N = citas realizadas y programadas, en orden; las faltas y cancelaciones no llevan número
  const filas = useMemo(() => {
    let n = 0;
    return citas.map((c) => ({ ...c, num: c.estatus === 'REALIZADA' || c.estatus === 'PROGRAMADA' ? ++n : null }));
  }, [citas]);
  const visibles = todas ? filas : filas.filter((f) => f.num != null);
  const cuenta = (e: string) => citas.filter((c) => c.estatus === e).length;
  const hoy = hoyISO();

  if (error) return <><PestanasPacientes activa="resumen" id={id} /><p className="error">{error}</p></>;
  if (!p) return <><PestanasPacientes activa="resumen" id={id} /><p className="mutado">Cargando…</p></>;
  const motivo = p.datos?.motivo_consulta || '';

  function textoPlano() {
    const L = ['Resumen de citas', 'Paciente: ' + p!.nombre_completo, motivo ? 'Motivo de consulta: ' + motivo : '', ''].filter((x, i) => x || i === 3);
    visibles.forEach((f) => L.push((f.num ? 'Sesión ' + f.num : '—') + ' · ' + fechaDia(f.fecha) + ' · ' + hora12(f.hora_inicio) + (f.estatus !== 'REALIZADA' ? ' (' + etiquetaEstatus(f.estatus).toLowerCase() + ')' : '')));
    return L.join('\n');
  }
  async function copiar() {
    try { await navigator.clipboard.writeText(textoPlano()); setCopiado(true); setTimeout(() => setCopiado(false), 2500); } catch { /* sin portapapeles */ }
  }

  return (
    <div>
      <PestanasPacientes activa="resumen" id={id} />
      <div className="rep-acciones no-imprimir">
        <button className="boton sec chico" onClick={() => setTodas((v) => !v)}>{todas ? '☑' : '☐'} Incluir faltas y cancelaciones</button>
        <button className="boton sec chico" onClick={copiar}>{copiado ? '✓ Copiado' : '📋 Copiar como texto'}</button>
        <button className="boton sec chico" onClick={() => window.print()}>🖨 Imprimir / PDF</button>
        <Link className="boton sec chico" href={'/pacientes/' + id + '/historial'}>🏥 Historial clínico</Link>
      </div>

      <div className="rep resumen-citas">
        <div className="rep-cab">
          <LogoCons />
          <div><div className="rep-org"><NombreCons /></div><h1>Resumen de citas</h1></div>
          <div className="rep-meta"><b>{p.codigo}</b>Emitido: {new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
        </div>

        <div className="rc-datos">
          <div><span className="rc-et">Paciente</span><b>{p.nombre_completo}</b></div>
          <div><span className="rc-et">Motivo de consulta</span>{motivo ? <p>{motivo}</p> : <p className="mutado">Sin motivo capturado. <Link className="no-imprimir" href={'/pacientes/' + id + '/datos'}>Capturarlo →</Link></p>}</div>
          <div className="rc-mini">
            {p.tipo_servicio && <span>Servicio: <b>{p.tipo_servicio}</b></span>}
            {p.fecha_ingreso && <span>Ingreso: <b>{fechaDia(p.fecha_ingreso)}</b></span>}
            <span>Realizadas: <b>{cuenta('REALIZADA')}</b></span>
            <span>Programadas: <b>{cuenta('PROGRAMADA')}</b></span>
            {cuenta('FALTO') > 0 && <span>Faltas: <b>{cuenta('FALTO')}</b></span>}
            {cuenta('CANCELADA') > 0 && <span>Canceladas: <b>{cuenta('CANCELADA')}</b></span>}
          </div>
        </div>

        <h2>Sesiones</h2>
        {visibles.length === 0 ? <p className="mutado">Este paciente todavía no tiene citas.</p> : (
          <table>
            <thead><tr><th style={{ width: 90 }}>Sesión</th><th>Fecha</th><th>Hora</th><th>Estatus</th></tr></thead>
            <tbody>
              {visibles.map((f) => (
                <tr key={f.id} className={f.num == null ? 'rc-tenue' : f.fecha >= hoy && f.estatus === 'PROGRAMADA' ? 'rc-prox' : ''}>
                  <td><b>{f.num != null ? 'Sesión ' + f.num : '—'}</b></td>
                  <td>{fechaDia(f.fecha)}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{hora12(f.hora_inicio)}</td>
                  <td>{etiquetaEstatus(f.estatus)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="rep-notas">
          <div>Se numeran las sesiones realizadas y programadas en orden de fecha; las faltas y cancelaciones no llevan número.</div>
        </div>
        <div className="rep-pie"><span>Documento interno · Información confidencial</span><span>{p.nombre_completo}</span></div>
      </div>
    </div>
  );
}
