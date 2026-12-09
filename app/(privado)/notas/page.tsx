'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { anotarBitacora } from '@/lib/consultorio';
import { hoyISO } from '@/lib/opciones';
import { horaDe, type Nota } from '@/lib/expediente';
import NotaDetalle from '@/components/NotaDetalle';
import { LogoCons, NombreCons } from '@/components/ConsDatos';

type Pac = { id: string; codigo: string; nombre_completo: string; fecha_nacimiento: string | null; fecha_ingreso: string | null };
type Fila = Nota & { pacientes: Pac | null };

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function fechaDia(iso: string) {
  const [a, m, d] = iso.split('-').map(Number);
  const dia = DIAS[new Date(a, m - 1, d).getDay()];
  return dia.charAt(0).toUpperCase() + dia.slice(1) + ' ' + d + ' de ' + MESES[m - 1] + ' de ' + a;
}
function masDias(iso: string, n: number) { const [a, m, d] = iso.split('-').map(Number); const x = new Date(a, m - 1, d + n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }

/** Notas del día: las notas de sesión (SOAP o evolución) de todos los pacientes en una fecha. */
export default function NotasDelDia() {
  const hoy = hoyISO();
  const [fecha, setFecha] = useState(hoy);
  const [notas, setNotas] = useState<Fila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [ver, setVer] = useState<Fila | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    const { data, error: e } = await crearClienteNavegador().from('notas_sesion')
      .select('*, pacientes(id, codigo, nombre_completo, fecha_nacimiento, fecha_ingreso)')
      .eq('fecha', fecha).order('creado_en');
    if (e) setError(e.message);
    const L = (data as unknown as Fila[]) || [];
    setNotas(L);
    setCargando(false);
    if (L.length) anotarBitacora('VER', 'notas_sesion', 'Notas del día', fecha + ' · ' + L.length + ' nota(s)');
  }, [fecha]);
  useEffect(() => { cargar(); }, [cargar]);

  const bloque = (t: string, v: string | null) => v ? <div className="nd-b"><b>{t}</b><p>{v}</p></div> : null;

  return (
    <div>
      <div className="rep-acciones no-imprimir" style={{ flexWrap: 'nowrap' }}>
        <button className="boton sec chico" onClick={() => setFecha(masDias(fecha, -1))}>◀ Día anterior</button>
        <input type="date" style={{ width: 170, flex: "none" }} value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} />
        <button className="boton sec chico" onClick={() => setFecha(masDias(fecha, 1))}>Día siguiente ▶</button>
        <button className="boton sec chico" onClick={() => setFecha(hoy)}>Hoy</button>
        <button className="boton sec chico" onClick={() => window.print()} disabled={!notas.length}>🖨 Imprimir el día</button>
      </div>
      {error && <p className="error no-imprimir">{error}</p>}

      <div className="rep">
        <div className="rep-cab">
          <LogoCons />
          <div><div className="rep-org"><NombreCons /></div><h1>Notas del día</h1></div>
          <div className="rep-meta"><b>{fechaDia(fecha)}</b>{cargando ? 'Cargando…' : notas.length + ' nota(s)'}</div>
        </div>

        {!cargando && notas.length === 0 && <p className="mutado" style={{ marginTop: 24 }}>No hay notas de sesión con esta fecha.</p>}

        {notas.map((n) => {
          const soap = n.subjetivo || n.objetivo || n.analisis || n.plan;
          return (
            <div key={n.id} className="nd-nota">
              <div className="nd-cab">
                <div>
                  <b>{n.pacientes?.nombre_completo || 'Paciente'}</b>
                  <span className="mutado"> · {n.pacientes?.codigo}{n.numero ? ' · Sesión ' + n.numero : ''} · {soap ? 'SOAP' : 'Evolución'}</span>
                </div>
                <div className="mutado nd-hora">{horaDe(n.creado_en)}{n.autor ? ' · ' + n.autor : ''}</div>
              </div>
              {soap ? (
                <>{bloque('S · Subjetivo', n.subjetivo)}{bloque('O · Objetivo', n.objetivo)}{bloque('A · Análisis', n.analisis)}{bloque('P · Plan', n.plan)}{bloque('Pruebas aplicadas', n.pruebas)}</>
              ) : (
                <>{bloque('Temas', n.temas)}{bloque('Intervención', n.intervencion)}{bloque('Cambios observados', n.cambios)}{bloque('Tareas', n.tareas)}{bloque('Observaciones', n.observaciones)}</>
              )}
              <div className="nd-acc no-imprimir">
                <button className="table-btn" onClick={() => setVer(n)}>Abrir (adendas y PDF)</button>
                {n.pacientes && <Link className="table-btn" href={'/pacientes/' + n.pacientes.id}>Ir al paciente</Link>}
              </div>
            </div>
          );
        })}
        <div className="rep-pie"><span>Documento interno · Información confidencial</span><span>{fechaDia(fecha)}</span></div>
      </div>
      {ver && <NotaDetalle nota={ver} paciente={ver.pacientes || undefined} onCerrar={() => { setVer(null); cargar(); }} />}
    </div>
  );
}
