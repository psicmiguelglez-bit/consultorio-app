'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { hoyISO, sinAcentos } from '@/lib/opciones';

type Cita = {
  id: string; fecha: string; hora_inicio: string; hora_fin: string; estatus: string; motivo: string | null; costo: number | null;
  paciente_id: string; pacientes: { nombre_completo: string; tipo_servicio: string | null; telefono: string | null } | null;
};
type Pac = { id: string; nombre_completo: string; codigo: string; costo_consulta: number | null };

const HORAS = Array.from({ length: 12 }, (_, i) => String(8 + i).padStart(2, '0') + ':00'); // 8:00 a 19:00
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const COLOR: Record<string, string> = {
  'Evaluación': '#3b82f6', 'Psicoterapia': '#16a34a', 'Terapia de pareja': '#db2777', 'Orientación': '#ea580c', 'Diagnóstico neuropsicológico': '#7c3aed',
};

function sumarDias(iso: string, n: number) {
  const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
function lunesDe(iso: string) {
  const d = new Date(iso + 'T12:00:00'); const w = d.getDay() || 7;
  return sumarDias(iso, 1 - w);
}
function hora12(h: string) {
  const [H, M] = h.slice(0, 5).split(':').map(Number);
  return `${((H + 11) % 12) + 1}:${String(M).padStart(2, '0')} ${H < 12 ? 'a. m.' : 'p. m.'}`;
}
function masMin(h: string, min: number) {
  const [H, M] = h.slice(0, 5).split(':').map(Number); const t = H * 60 + M + min;
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
}
function fechaLarga(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export default function Agenda() {
  const [fecha, setFecha] = useState(hoyISO());
  const [vista, setVista] = useState<'dia' | 'semana'>('dia');
  const [citas, setCitas] = useState<Cita[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [nueva, setNueva] = useState<{ fecha: string; hora: string } | null>(null);
  const [sel, setSel] = useState<Cita | null>(null);

  const rango = useMemo(() => (vista === 'dia' ? [fecha, fecha] : [lunesDe(fecha), sumarDias(lunesDe(fecha), 6)]), [fecha, vista]);

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    const { data, error } = await crearClienteNavegador()
      .from('citas')
      .select('id, fecha, hora_inicio, hora_fin, estatus, motivo, costo, paciente_id, pacientes(nombre_completo, tipo_servicio, telefono)')
      .gte('fecha', rango[0]).lte('fecha', rango[1])
      .order('fecha').order('hora_inicio');
    if (error) setError(error.message);
    setCitas((data as unknown as Cita[]) || []);
    setCargando(false);
  }, [rango]);
  useEffect(() => { cargar(); }, [cargar]);

  const dias = vista === 'dia' ? [fecha] : Array.from({ length: 7 }, (_, i) => sumarDias(rango[0], i));
  const enHora = (f: string, h: string) => citas.filter((c) => c.fecha === f && c.hora_inicio.slice(0, 2) === h.slice(0, 2));
  const resumen = useMemo(() => {
    const r = { total: 0, real: 0, falta: 0 };
    citas.forEach((c) => { if (c.estatus !== 'CANCELADA') r.total++; if (c.estatus === 'REALIZADA') r.real++; if (c.estatus === 'FALTO') r.falta++; });
    return r;
  }, [citas]);

  return (
    <>
      <div className="fila-titulo">
        <div>
          <h1>Agenda</h1>
          <div className="mutado" style={{ textTransform: 'capitalize' }}>
            {vista === 'dia' ? fechaLarga(fecha) : `Semana del ${fechaLarga(rango[0])}`}
          </div>
        </div>
        <button className="boton chico" onClick={() => setNueva({ fecha, hora: '' })}>➕ Agendar cita</button>
      </div>
      <div className="buscador">
        <button className="chip" onClick={() => setFecha(sumarDias(fecha, vista === 'dia' ? -1 : -7))}>← Anterior</button>
        <button className="chip" onClick={() => setFecha(hoyISO())}>Hoy</button>
        <button className="chip" onClick={() => setFecha(sumarDias(fecha, vista === 'dia' ? 1 : 7))}>Siguiente →</button>
        <input type="date" value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} style={{ maxWidth: 170 }} />
        <button className={'chip' + (vista === 'dia' ? ' on' : '')} onClick={() => setVista('dia')}>Día</button>
        <button className={'chip' + (vista === 'semana' ? ' on' : '')} onClick={() => setVista('semana')}>Semana</button>
        <span className="mutado">{resumen.total} citas · {resumen.real} realizadas · {resumen.falta} faltas</span>
      </div>
      <div className="leyenda">
        {Object.entries(COLOR).map(([k, c]) => <span key={k}><i style={{ background: c }} />{k}</span>)}
      </div>
      {error && <p className="error">{error}</p>}

      <div className={'agenda ' + vista} style={{ opacity: cargando ? 0.5 : 1 }}>
        {vista === 'semana' && (
          <div className="ag-fila ag-cab">
            <div className="ag-hora" />
            {dias.map((f) => (
              <div key={f} className={'ag-dia-cab' + (f === hoyISO() ? ' hoy' : '')} onClick={() => { setFecha(f); setVista('dia'); }}>
                {DIAS[new Date(f + 'T12:00:00').getDay()]} {f.slice(8)}
              </div>
            ))}
          </div>
        )}
        {HORAS.map((h) => (
          <div key={h} className="ag-fila">
            <div className="ag-hora">{hora12(h)}</div>
            {dias.map((f) => {
              const cs = enHora(f, h);
              return (
                <div key={f + h} className="ag-celda">
                  {cs.map((c) => (
                    <button key={c.id} className={'ag-cita ' + c.estatus} style={{ borderLeftColor: COLOR[c.pacientes?.tipo_servicio || ''] || '#64748b' }} onClick={() => setSel(c)}>
                      <b>{c.pacientes?.nombre_completo || 'Paciente'}</b>
                      <span>{hora12(c.hora_inicio)} · {etiqueta(c.estatus)}</span>
                    </button>
                  ))}
                  {cs.filter((c) => c.estatus !== 'CANCELADA').length === 0 && (
                    <button className="ag-libre" onClick={() => setNueva({ fecha: f, hora: h })}>{vista === 'dia' ? 'Libre · clic para agendar' : '+'}</button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {nueva && <NuevaCita inicial={nueva} onCerrar={() => setNueva(null)} onListo={() => { setNueva(null); cargar(); }} />}
      {sel && <DetalleCita cita={sel} onCerrar={() => setSel(null)} onListo={() => { setSel(null); cargar(); }} />}
    </>
  );
}

function etiqueta(e: string) {
  return ({ PROGRAMADA: 'Programada', REALIZADA: 'Realizada', FALTO: 'Faltó', CANCELADA: 'Cancelada' } as Record<string, string>)[e] || e;
}

function Modal({ titulo, children, onCerrar }: { titulo: string; children: React.ReactNode; onCerrar: () => void }) {
  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="fila-titulo" style={{ marginBottom: 6 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>{titulo}</h2>
          <button className="boton sec chico" onClick={onCerrar}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function NuevaCita({ inicial, onCerrar, onListo }: { inicial: { fecha: string; hora: string }; onCerrar: () => void; onListo: () => void }) {
  const [pacs, setPacs] = useState<Pac[]>([]);
  const [q, setQ] = useState('');
  const [pac, setPac] = useState<Pac | null>(null);
  const [fecha, setFecha] = useState(inicial.fecha);
  const [hora, setHora] = useState(inicial.hora || '');
  const [dur, setDur] = useState(50);
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    crearClienteNavegador().from('pacientes').select('id, nombre_completo, codigo, costo_consulta').eq('estatus', 'ACTIVO').order('nombre_completo')
      .then(({ data }) => setPacs((data as Pac[]) || []));
  }, []);
  const lista = useMemo(() => {
    const pal = sinAcentos(q).split(/\s+/).filter(Boolean);
    if (!pal.length) return [];
    return pacs.filter((p) => pal.every((w) => sinAcentos(p.nombre_completo + ' ' + p.codigo).includes(w))).slice(0, 8);
  }, [q, pacs]);

  async function guardar() {
    setError('');
    if (!pac) { setError('Elija al paciente.'); return; }
    if (!/^\d{2}:\d{2}$/.test(hora)) { setError('Elija la hora.'); return; }
    setGuardando(true);
    try {
      const m = await miConsultorio();
      const { error } = await crearClienteNavegador().from('citas').insert({
        consultorio_id: m.consultorio_id, paciente_id: pac.id, fecha, hora_inicio: hora, hora_fin: masMin(hora, dur),
        motivo: motivo || null, estatus: 'PROGRAMADA',
      });
      if (error) throw error;
      await anotarBitacora('AGENDAR', 'citas', pac.codigo, `${fecha} ${hora}`);
      onListo();
    } catch (e) {
      setError((e as Error).message.replace(/^.*?(Ese horario)/, '$1'));
    } finally { setGuardando(false); }
  }

  return (
    <Modal titulo="Agendar cita" onCerrar={onCerrar}>
      <label>Paciente</label>
      {pac ? (
        <div className="elegido"><b>{pac.nombre_completo}</b> <span className="mutado">{pac.codigo}</span> <button className="chip" onClick={() => setPac(null)}>Cambiar</button></div>
      ) : (
        <>
          <input autoFocus placeholder="Escriba el nombre…" value={q} onChange={(e) => setQ(e.target.value)} />
          {lista.length > 0 && (
            <div className="sugerencias">{lista.map((p) => <button key={p.id} onClick={() => { setPac(p); setQ(''); }}>{p.nombre_completo} <span className="mutado">· {p.codigo}</span></button>)}</div>
          )}
        </>
      )}
      <div className="rejilla">
        <div><label>Fecha</label><input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></div>
        <div><label>Hora</label>
          <select value={hora} onChange={(e) => setHora(e.target.value)}>
            <option value="">(Elegir)</option>
            {HORAS.concat(['20:00']).map((h) => <option key={h} value={h}>{hora12(h)}</option>)}
            {hora && !HORAS.includes(hora) && hora !== '20:00' && <option value={hora}>{hora12(hora)}</option>}
          </select></div>
        <div><label>Duración</label>
          <select value={dur} onChange={(e) => setDur(Number(e.target.value))}>
            {[30, 45, 50, 60, 90, 120].map((n) => <option key={n} value={n}>{n} min{n === 50 ? ' (estándar)' : ''}</option>)}
          </select></div>
      </div>
      <label>Motivo (opcional)</label>
      <input value={motivo} onChange={(e) => setMotivo(e.target.value)} />
      <div className="acciones" style={{ position: 'static' }}>
        <button className="boton chico" disabled={guardando} onClick={guardar}>{guardando ? 'Guardando…' : '📅 Agendar'}</button>
        <span className="error" style={{ margin: 0 }}>{error}</span>
      </div>
    </Modal>
  );
}

function DetalleCita({ cita, onCerrar, onListo }: { cita: Cita; onCerrar: () => void; onListo: () => void }) {
  const [fecha, setFecha] = useState(cita.fecha);
  const [hora, setHora] = useState(cita.hora_inicio.slice(0, 5));
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const dur = (() => { const [a, b] = [cita.hora_inicio, cita.hora_fin].map((h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5))); return b - a || 50; })();

  async function cambiar(campos: Record<string, unknown>, accion: string) {
    setError(''); setOcupado(true);
    const { error } = await crearClienteNavegador().from('citas').update(campos).eq('id', cita.id);
    setOcupado(false);
    if (error) { setError(error.message.replace(/^.*?(Ese horario)/, '$1')); return; }
    await anotarBitacora(accion, 'citas', cita.id, cita.pacientes?.nombre_completo + ' ' + JSON.stringify(campos));
    onListo();
  }
  const tel = (cita.pacientes?.telefono || '').replace(/\D/g, '');

  return (
    <Modal titulo={cita.pacientes?.nombre_completo || 'Cita'} onCerrar={onCerrar}>
      <p className="mutado" style={{ marginTop: 0, textTransform: 'capitalize' }}>
        {fechaLarga(cita.fecha)} · {hora12(cita.hora_inicio)} a {hora12(cita.hora_fin)} · <b>{etiqueta(cita.estatus)}</b>
        {cita.costo ? ` · $${cita.costo}` : ''}{cita.motivo ? ` · ${cita.motivo}` : ''}
      </p>
      <label>Marcar como</label>
      <div className="tipos">
        <button disabled={ocupado} className={cita.estatus === 'REALIZADA' ? 'on' : ''} onClick={() => cambiar({ estatus: 'REALIZADA' }, 'ESTATUS')}>✔ Realizada</button>
        <button disabled={ocupado} className={cita.estatus === 'FALTO' ? 'on' : ''} onClick={() => cambiar({ estatus: 'FALTO' }, 'ESTATUS')}>✖ Faltó</button>
        <button disabled={ocupado} className={cita.estatus === 'CANCELADA' ? 'on' : ''} onClick={() => cambiar({ estatus: 'CANCELADA' }, 'ESTATUS')}>Cancelada</button>
        <button disabled={ocupado} className={cita.estatus === 'PROGRAMADA' ? 'on' : ''} onClick={() => cambiar({ estatus: 'PROGRAMADA' }, 'ESTATUS')}>Programada</button>
      </div>
      <label style={{ marginTop: 18 }}>Cambiar día u hora</label>
      <div className="rejilla">
        <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
        <select value={hora} onChange={(e) => setHora(e.target.value)}>
          {HORAS.concat(['20:00']).map((h) => <option key={h} value={h}>{hora12(h)}</option>)}
          {!HORAS.includes(hora) && hora !== '20:00' && <option value={hora}>{hora12(hora)}</option>}
        </select>
      </div>
      <div className="acciones" style={{ position: 'static' }}>
        <button className="boton chico" disabled={ocupado || (fecha === cita.fecha && hora === cita.hora_inicio.slice(0, 5))}
          onClick={() => cambiar({ fecha, hora_inicio: hora, hora_fin: masMin(hora, dur), estatus: 'PROGRAMADA' }, 'MOVER')}>🕐 Mover cita</button>
        {tel && <a className="boton sec chico" target="_blank" rel="noreferrer" href={`https://wa.me/${tel.length === 10 ? '52' + tel : tel}`}>WhatsApp</a>}
        <span className="error" style={{ margin: 0 }}>{error}</span>
      </div>
    </Modal>
  );
}
