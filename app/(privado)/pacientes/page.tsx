'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { edadDe, fechaCorta, sinAcentos } from '@/lib/opciones';

type Fila = {
  id: string; codigo: string; nombre_completo: string; tipo_paciente: string | null; tipo_servicio: string | null;
  fuente: string | null; telefono: string | null; estatus: string; fecha_ingreso: string | null; fecha_nacimiento: string | null;
};

export default function Pacientes() {
  const router = useRouter();
  const [filas, setFilas] = useState<Fila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [est, setEst] = useState('ACTIVO');

  useEffect(() => {
    crearClienteNavegador()
      .from('pacientes')
      .select('id, codigo, nombre_completo, tipo_paciente, tipo_servicio, fuente, telefono, estatus, fecha_ingreso, fecha_nacimiento')
      .order('nombre_completo')
      .then(({ data, error }) => {
        if (error) setError(error.message);
        setFilas((data as Fila[]) || []);
        setCargando(false);
      });
  }, []);

  const cuenta = useMemo(() => {
    const c: Record<string, number> = { TODOS: filas.length };
    filas.forEach((f) => { c[f.estatus] = (c[f.estatus] || 0) + 1; });
    return c;
  }, [filas]);

  const visibles = useMemo(() => {
    const pal = sinAcentos(q).split(/\s+/).filter(Boolean);
    return filas.filter((f) => {
      if (est !== 'TODOS' && f.estatus !== est) return false;
      const t = sinAcentos(f.nombre_completo + ' ' + f.codigo + ' ' + (f.telefono || ''));
      return pal.every((w) => t.includes(w));
    });
  }, [filas, q, est]);

  return (
    <>
      <div className="fila-titulo">
        <h1>Pacientes</h1>
        <Link href="/pacientes/nuevo" className="boton chico">➕ Nuevo ingreso</Link>
      </div>
      <div className="buscador">
        <input placeholder="Buscar por nombre, ID o teléfono…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
        {['ACTIVO', 'ALTA', 'INACTIVO', 'TODOS'].map((k) => (
          <button key={k} className={'chip' + (est === k ? ' on' : '')} onClick={() => setEst(k)}>
            {k === 'TODOS' ? 'Todos' : k.charAt(0) + k.slice(1).toLowerCase()} ({cuenta[k] || 0})
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {cargando ? (
        <p className="mutado">Cargando…</p>
      ) : visibles.length === 0 ? (
        <p className="mutado">{filas.length ? 'Sin resultados.' : 'Aún no hay pacientes. Use «Nuevo ingreso» para registrar el primero.'}</p>
      ) : (
        <table className="tabla">
          <thead>
            <tr><th>Nombre</th><th>ID</th><th className="ocultar">Edad</th><th className="ocultar">Servicio</th><th className="ocultar">Fuente</th><th className="ocultar">Ingreso</th><th>Estatus</th></tr>
          </thead>
          <tbody>
            {visibles.map((f) => (
              <tr key={f.id} className="clic" onClick={() => router.push('/pacientes/' + f.id)}>
                <td><b>{f.nombre_completo}</b>{f.tipo_paciente ? <div className="mutado">{f.tipo_paciente}</div> : null}</td>
                <td className="mutado">{f.codigo}</td>
                <td className="ocultar">{edadDe(f.fecha_nacimiento) ?? '—'}</td>
                <td className="ocultar">{f.tipo_servicio || '—'}</td>
                <td className="ocultar">{f.fuente || '—'}</td>
                <td className="ocultar">{fechaCorta(f.fecha_ingreso)}</td>
                <td><span className={'est ' + f.estatus}>{f.estatus}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="mutado" style={{ marginTop: 10 }}>{visibles.length} de {filas.length} pacientes</p>
    </>
  );
}
