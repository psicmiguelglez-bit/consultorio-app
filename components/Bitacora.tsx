'use client';
import { useEffect, useMemo, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { fechaHoraDe } from '@/lib/expediente';

type B = { id: number; user_id: string | null; accion: string; tabla: string | null; registro_id: string | null; detalle: string | null; creado_en: string };
const ACC: Record<string, string> = { VER: '👁 Abrió expediente', NOTA: '📝 Nota', ADENDA: '➕ Adenda', REFERENCIA: '📨 Referencia', BORRAR: '🗑 Borró', CONFIDENCIALIDAD: '🔒 Aceptó confidencialidad', RUTA_ABRIR: '🧭 Abrió caso en la Ruta', DEMO: '🧪 Paciente de prueba', PERMISOS: '👥 Cambió permisos' };

/** Bitácora del consultorio (solo administrador): quién hizo o consultó qué y cuándo. No se puede modificar ni borrar. */
export default function Bitacora({ nombres }: { nombres: Record<string, string> }) {
  const [filas, setFilas] = useState<B[]>([]);
  const [q, setQ] = useState('');
  const [soloVer, setSoloVer] = useState(false);
  useEffect(() => {
    crearClienteNavegador().from('bitacora').select('*').order('creado_en', { ascending: false }).limit(500).then(({ data }) => setFilas((data as B[]) || []));
  }, []);
  const vis = useMemo(() => {
    const t = q.trim().toLowerCase();
    return filas.filter((f) => (!soloVer || f.accion === 'VER') && (!t || [f.accion, f.registro_id, f.detalle, nombres[f.user_id || '']].join(' ').toLowerCase().includes(t))).slice(0, 200);
  }, [filas, q, soloVer, nombres]);
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="card-header"><h3>🔎 Bitácora del consultorio</h3><span className="mutado">últimos {filas.length} movimientos</span></div>
      <div className="card-body">
        <p className="mutado" style={{ marginTop: 0, fontSize: 13 }}>Quién abrió cada expediente, quién escribió notas, adendas y referencias, y otros movimientos. Nadie puede modificarla ni borrarla.</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
          <input style={{ maxWidth: 320 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por persona, código de paciente o acción" />
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', margin: 0, fontWeight: 400 }}><input type="checkbox" style={{ width: 'auto' }} checked={soloVer} onChange={(e) => setSoloVer(e.target.checked)} /> Solo consultas de expedientes</label>
        </div>
        <div style={{ maxHeight: 420, overflow: 'auto' }}>
          <table className="data-table">
            <thead><tr><th>Fecha y hora</th><th>Quién</th><th>Acción</th><th>Registro</th><th>Detalle</th></tr></thead>
            <tbody>{vis.map((f) => (
              <tr key={f.id}><td style={{ whiteSpace: 'nowrap' }}>{fechaHoraDe(f.creado_en)}</td><td>{nombres[f.user_id || ''] || '—'}</td><td>{ACC[f.accion] || f.accion}</td><td>{f.registro_id || ''}</td><td>{f.detalle || ''}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
