'use client';
import { useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { fechaHoraDe } from '@/lib/expediente';

type V = { id: number; datos: Record<string, unknown> | null; autor: string | null; guardado_en: string };
const etiqueta = (k: string) => k.replace(/_/g, ' ').replace(/([a-záéíóú])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());

/** Versiones anteriores del historial clínico (se guardan solas antes de cada sesión de edición) */
export default function VersionesHC({ pacienteId }: { pacienteId: string }) {
  const [lista, setLista] = useState<V[] | null>(null);
  const [ver, setVer] = useState<V | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    crearClienteNavegador().from('historial_versiones').select('id, datos, autor, guardado_en').eq('paciente_id', pacienteId).order('guardado_en', { ascending: false }).limit(100)
      .then(({ data, error }) => { if (error) setMsg(/historial_versiones|relation|schema cache/.test(error.message) ? 'Falta correr el SQL 14 en Supabase.' : error.message); setLista((data as V[]) || []); });
  }, [pacienteId]);
  return (
    <div className="card">
      <div className="card-header"><h3>🕘 Versiones anteriores del historial clínico</h3></div>
      <div className="card-body">
        <p className="mutado" style={{ marginTop: 0, fontSize: 13 }}>Antes de cada sesión de edición se guarda cómo estaba el historial, con fecha, hora y quién lo editó. No se pueden borrar (NOM-004).</p>
        {msg && <p className="error">{msg}</p>}
        {lista && lista.length === 0 && !msg && <p className="mutado">Aún no hay versiones anteriores: se crean la primera vez que alguien edita el historial.</p>}
        {lista?.map((v) => (
          <div key={v.id} className="version-item">
            <span>{fechaHoraDe(v.guardado_en)}{v.autor ? ' · editó ' + v.autor : ''}</span>
            <button className="table-btn" onClick={() => setVer(v)}>Ver cómo estaba</button>
          </div>
        ))}
      </div>
      {ver && (
        <div className="modal-fondo" onClick={(e) => { if (e.target === e.currentTarget) setVer(null); }}>
          <div className="modal" style={{ maxWidth: 760 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0 }}>Historial como estaba antes del {fechaHoraDe(ver.guardado_en)}</h3>
              <button className="boton sec chico" onClick={() => setVer(null)}>✕ Cerrar</button>
            </div>
            <div className="version-datos">
              {Object.entries(ver.datos || {}).filter(([, x]) => x !== '' && x != null).map(([k, x]) => (
                <div key={k}><b>{etiqueta(k)}</b> {typeof x === 'object' ? JSON.stringify(x) : String(x)}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
