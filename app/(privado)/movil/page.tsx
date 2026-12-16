'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { resolverDuplicado } from '@/lib/duplicados';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { hoyISO } from '@/lib/opciones';
import { COLOR_SERVICIO, etiquetaEstatus } from '@/lib/fechas';
import { HORAS_CITA, SALAS, espaciosLibres, agendarCita } from '@/lib/agenda';
import { mensajeRecordatorioCita, telWhatsApp } from '@/lib/expediente';

/* Agenda móvil: el «Panel de recepción» del sistema original, pensado para el celular */

type Cita = {
  id: string; fecha: string; hora_inicio: string; hora_fin: string; estatus: string; motivo: string | null; sala: string | null;
  pacientes: { nombre_completo: string; telefono: string | null; tipo_servicio: string | null } | null;
};
type Pantalla = 'inicio' | 'hoy' | 'semana' | 'manana' | 'espacios' | 'agendar' | 'asistencia' | 'libres';

const SEL = 'id, fecha, hora_inicio, hora_fin, estatus, motivo, sala, pacientes(nombre_completo, telefono, tipo_servicio)';
const HORAS_DIA = Array.from({ length: 12 }, (_, i) => 8 + i); // 8 a 19
const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const masDias = (f: string, n: number) => { const d = new Date(f + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const lunes = (f: string) => { const d = new Date(f + 'T12:00:00'); const w = d.getDay(); return masDias(f, w === 0 ? -6 : 1 - w); };
const h12 = (h: number) => (h % 12 || 12) + ':00 ' + (h < 12 ? 'a. m.' : 'p. m.');
const h12c = (ho: string) => { const h = parseInt(ho, 10); return (h % 12 || 12) + (h < 12 ? ' am' : ' pm'); };
const hora = (h: string) => { const [H, M] = h.slice(0, 5).split(':').map(Number); return `${H % 12 || 12}:${String(M).padStart(2, '0')}`; };
const aMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
const pasado = (f: string, h: number) => { const hoy = hoyISO(); return f < hoy || (f === hoy && h <= new Date().getHours()); };
const fechaTxt = (f: string, o: Intl.DateTimeFormatOptions) => { const t = new Date(f + 'T12:00:00').toLocaleDateString('es-MX', o); return t.charAt(0).toUpperCase() + t.slice(1); };
const color = (c: Cita) => {
  if (c.estatus === 'CANCELADA') return { bg: '#f2f2f2', bd: '#b0b0b0' };
  const sv = c.pacientes?.tipo_servicio || '';
  const k = Object.keys(COLOR_SERVICIO).find((x) => sv.toLowerCase().includes(x.toLowerCase()));
  const bd = k ? COLOR_SERVICIO[k] : '#94a3b8';
  return { bg: bd + '22', bd };
};
/** Cita que ocupa la hora h (no cuenta canceladas) */
const enHora = (cs: Cita[], f: string, h: number) => cs.find((c) => c.fecha === f && c.estatus !== 'CANCELADA' && aMin(c.hora_inicio) < (h + 1) * 60 && aMin(c.hora_fin) > h * 60);

export default function AgendaMovil() {
  const [pant, setPant] = useState<Pantalla>('inicio');
  const [aviso, setAviso] = useState<{ t: string; ok: boolean } | null>(null);
  const avisar = (t: string, ok = true) => { setAviso({ t, ok }); setTimeout(() => setAviso(null), 3800); };
  const [prefill, setPrefill] = useState<{ fecha: string; hora: string } | null>(null);

  // En el celular se oculta el menú lateral y aparece la barra inferior, como en el original
  useEffect(() => {
    document.body.classList.add('rec-bottombar-on');
    return () => document.body.classList.remove('rec-bottombar-on');
  }, []);
  const ir = (p: Pantalla) => { setPant(p); window.scrollTo(0, 0); };
  const agendarDesde = (fecha: string, h: string) => { setPrefill({ fecha, hora: h }); ir('agendar'); };

  const hoyLargo = fechaTxt(hoyISO(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="rec-movil">
      <div className="page-header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2, marginBottom: 16 }}>
        <h2>📱 Agenda móvil</h2>
        <p style={{ margin: 0 }}>{hoyLargo}</p>
      </div>
      {aviso && <div className={aviso.ok ? 'ok-msg' : 'error'} style={{ marginBottom: 12 }}>{aviso.ok ? '✅ ' : ''}{aviso.t}</div>}

      {pant === 'inicio' && <Inicio ir={ir} />}
      {pant === 'hoy' && <ListaDia titulo="📅 Citas de Hoy" fecha={hoyISO()} wa est resumen volver={() => ir('inicio')} avisar={avisar} />}
      {pant === 'asistencia' && <ListaDia titulo="✅ Registrar Asistencia" fecha={hoyISO()} est volver={() => ir('inicio')} avisar={avisar} />}
      {pant === 'manana' && <ListaDia titulo="🔔 Pacientes de Mañana" fecha={masDias(hoyISO(), 1)} wa aviso volver={() => ir('inicio')} avisar={avisar} />}
      {pant === 'semana' && <Semana volver={() => ir('inicio')} agendar={agendarDesde} />}
      {pant === 'espacios' && <Espacios volver={() => ir('inicio')} agendar={agendarDesde} semana={() => ir('semana')} />}
      {pant === 'libres' && <Libres volver={() => ir('inicio')} agendar={agendarDesde} avisar={avisar} />}
      {pant === 'agendar' && <Agendar volver={() => ir('inicio')} prefill={prefill} limpiar={() => setPrefill(null)} avisar={avisar} />}

      <nav className="rec-bottombar">
        {([['hoy', '📅', 'Hoy'], ['semana', '🗓️', 'Semana'], ['libres', '📤', 'Libres'], ['agendar', '➕', 'Agendar'], ['inicio', '☰', 'Menú']] as [Pantalla, string, string][]).map(([p, i, t]) => (
          <button key={p} className={pant === p ? 'activo' : ''} onClick={() => ir(p)}><span className="bb-ico">{i}</span>{t}</button>
        ))}
      </nav>
    </div>
  );
}

function Sub({ titulo, volver, recargar }: { titulo: string; volver: () => void; recargar?: () => void }) {
  return (
    <div className="rec-subheader">
      <button className="boton sec chico" onClick={volver}>← Inicio</button>
      <h3>{titulo}</h3>
      {recargar ? <button className="boton sec chico" onClick={recargar} title="Actualizar">🔄</button> : <div />}
    </div>
  );
}

function Inicio({ ir }: { ir: (p: Pantalla) => void }) {
  const [n, setN] = useState<{ hoy: number | null; man: number | null }>({ hoy: null, man: null });
  useEffect(() => {
    const sb = crearClienteNavegador();
    const contar = (f: string) => sb.from('citas').select('id', { count: 'exact', head: true }).eq('fecha', f).neq('estatus', 'CANCELADA').then((r) => r.count ?? 0);
    Promise.all([contar(hoyISO()), contar(masDias(hoyISO(), 1))]).then(([hoy, man]) => setN({ hoy, man }));
  }, []);
  const T = ({ p, col, i, t, s, ancho }: { p: Pantalla; col: string; i: string; t: string; s: string; ancho?: boolean }) => (
    <button className="rec-card-btn" onClick={() => ir(p)} style={{ ['--col' as string]: col, gridColumn: ancho ? '1 / -1' : undefined }}>
      <div className="rcb-icon">{i}</div><div className="rcb-title">{t}</div><div className="rcb-sub">{s}</div>
    </button>
  );
  return (
    <div className="rec-tiles">
      <T p="hoy" col="#3b82f6" i="📅" t="Agenda de Hoy" s={n.hoy === null ? 'Ver citas del día' : `${n.hoy} cita${n.hoy !== 1 ? 's' : ''} hoy`} />
      <T p="semana" col="#8b5cf6" i="🗓️" t="Agenda Semanal" s="Vista de la semana" />
      <T p="manana" col="#f59e0b" i="🔔" t="Pacientes de Mañana" s={n.man === null ? 'Recordatorios WhatsApp' : `${n.man} paciente${n.man !== 1 ? 's' : ''} mañana`} />
      <T p="espacios" col="#10b981" i="🕐" t="Espacios Libres" s="Disponibilidad y agendar" />
      <T p="agendar" col="#6366f1" i="➕" t="Agendar Cita" s="Paciente actual o nuevo" />
      <T p="asistencia" col="#ef4444" i="✅" t="Registrar Asistencia" s="Marcar citas realizadas" />
      <T p="libres" col="#0e7490" i="📤" t="Compartir horarios libres" s="Lista lista para mandar por WhatsApp" ancho />
    </div>
  );
}

function ListaDia({ titulo, fecha, wa, est, resumen, aviso, volver, avisar }: {
  titulo: string; fecha: string; wa?: boolean; est?: boolean; resumen?: boolean; aviso?: boolean; volver: () => void; avisar: (t: string, ok?: boolean) => void;
}) {
  const [citas, setCitas] = useState<Cita[] | null>(null);
  const [ocupado, setOcupado] = useState('');
  const cargar = useCallback(async () => {
    setCitas(null);
    const { data, error } = await crearClienteNavegador().from('citas').select(SEL).eq('fecha', fecha).order('hora_inicio');
    if (error) avisar('Error de conexión: ' + error.message, false);
    let c = (data as unknown as Cita[]) || [];
    // Primero las programadas (acción pendiente), luego el resto
    if (resumen) c = c.slice().sort((a, b) => (a.estatus === 'PROGRAMADA' ? 0 : 1) - (b.estatus === 'PROGRAMADA' ? 0 : 1) || a.hora_inicio.localeCompare(b.hora_inicio));
    setCitas(c);
  }, [fecha, resumen, avisar]);
  useEffect(() => { cargar(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [fecha]);

  async function borrar(c: Cita) {
    if (!confirm('¿Borrar por completo la cita de ' + (c.pacientes?.nombre_completo || '') + '? No se puede deshacer.\n\nSi solo no vino o la cancelaron, mejor márquela como Faltó o Canceló.')) return;
    setOcupado(c.id);
    const { error } = await crearClienteNavegador().from('citas').delete().eq('id', c.id);
    setOcupado('');
    if (error) { avisar('No se pudo borrar: ' + error.message, false); return; }
    await anotarBitacora('BORRAR', 'citas', c.id, (c.pacientes?.nombre_completo || '') + ': ' + c.fecha + ' ' + c.hora_inicio.slice(0, 5));
    avisar('Cita borrada');
    cargar();
  }
  async function marcar(c: Cita, e: string) {
    setOcupado(c.id);
    const { error } = await crearClienteNavegador().from('citas').update({ estatus: e }).eq('id', c.id);
    setOcupado('');
    if (error) { avisar('Error actualizando: ' + error.message, false); return; }
    await anotarBitacora('ESTATUS', 'citas', c.id, (c.pacientes?.nombre_completo || '') + ' → ' + e);
    avisar('Estatus: ' + etiquetaEstatus(e));
    cargar();
  }
  const label = fechaTxt(fecha, { weekday: 'long', day: 'numeric', month: 'long' });
  const r = useMemo(() => ({ total: citas?.length || 0, ok: citas?.filter((c) => c.estatus === 'REALIZADA').length || 0, pend: citas?.filter((c) => c.estatus === 'PROGRAMADA').length || 0 }), [citas]);

  return (
    <>
      <Sub titulo={titulo} volver={volver} recargar={cargar} />
      {resumen && citas && citas.length > 0 && (
        <div className="rec-resumen">
          <div className="rr-item"><div className="rr-num">{r.total}</div><div className="rr-lbl">Citas hoy</div></div>
          <div className="rr-item"><div className="rr-num">{r.ok}</div><div className="rr-lbl">Atendidas</div></div>
          <div className="rr-item pend"><div className="rr-num">{r.pend}</div><div className="rr-lbl">Pendientes</div></div>
        </div>
      )}
      {citas === null && <p className="rec-vacio">Cargando…</p>}
      {citas?.length === 0 && <p className="rec-vacio">No hay citas para {fecha === hoyISO() ? 'hoy' : label}</p>}
      {aviso && !!citas?.length && (
        <div style={{ background: '#fef3c7', borderRadius: 8, padding: 10, marginBottom: 12, fontSize: 13, color: '#92400e' }}>
          🔔 <b>{citas.length} paciente{citas.length !== 1 ? 's' : ''}</b> el <b>{label}</b> — Toca WhatsApp para enviar recordatorio
        </div>
      )}
      {citas?.map((c) => {
        const tel = telWhatsApp(c.pacientes?.telefono);
        const cls = c.estatus === 'REALIZADA' ? ' rec-cita-realizada' : c.estatus === 'CANCELADA' ? ' rec-cita-cancelada' : '';
        const nombre = c.pacientes?.nombre_completo || '--';
        return (
          <div key={c.id} className={'rec-cita-card' + cls}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <div className="rec-cita-hora">{hora(c.hora_inicio)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="rec-cita-nom">{nombre}</div>
                <div className="rec-cita-det">{[c.sala, c.motivo].filter(Boolean).join(' · ')}</div>
              </div>
              <span className={'status-badge ' + c.estatus}>{etiquetaEstatus(c.estatus)}</span>
            </div>
            {((wa && tel) || (est && c.estatus === 'PROGRAMADA')) && (
              <div className="rec-cita-acc">
                {wa && tel && <a className="wa-btn" target="_blank" rel="noreferrer" href={`https://wa.me/${tel}?text=${encodeURIComponent(mensajeRecordatorioCita(nombre, c.fecha, c.hora_inicio.slice(0, 5)))}`}>📱 WhatsApp</a>}
                {est && c.estatus === 'PROGRAMADA' && <>
                  <button className="table-btn" disabled={ocupado === c.id} style={{ background: '#dcfce7', color: '#15803d' }} onClick={() => marcar(c, 'REALIZADA')}>✓ Asistió</button>
                  <button className="table-btn" disabled={ocupado === c.id} style={{ background: '#fef3c7', color: '#b45309' }} onClick={() => marcar(c, 'FALTO')}>— No asistió</button>
                  <button className="table-btn" disabled={ocupado === c.id} style={{ background: '#fee2e2', color: '#b91c1c' }} onClick={() => marcar(c, 'CANCELADA')}>✗ Canceló</button>
                  <button className="table-btn" disabled={ocupado === c.id} style={{ background: '#fff', color: '#b91c1c', border: '1px solid #f1b5ae' }} onClick={() => borrar(c)}>🗑 Borrar</button>
                </>}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

function useSemana(inicio: string) {
  const [citas, setCitas] = useState<Cita[] | null>(null);
  const cargar = useCallback(async () => {
    setCitas(null);
    const { data } = await crearClienteNavegador().from('citas').select(SEL).gte('fecha', inicio).lte('fecha', masDias(inicio, 6)).order('hora_inicio');
    setCitas((data as unknown as Cita[]) || []);
  }, [inicio]);
  useEffect(() => { cargar(); }, [cargar]);
  return { citas, cargar };
}

function Semana({ volver, agendar }: { volver: () => void; agendar: (f: string, h: string) => void }) {
  const [f, setF] = useState(hoyISO());
  const ini = lunes(f);
  const { citas } = useSemana(ini);
  const dias = Array.from({ length: 7 }, (_, i) => masDias(ini, i));
  const abr = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  return (
    <>
      <Sub titulo="🗓️ Agenda Semanal" volver={volver} />
      <div className="card"><div className="card-body">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
          <input type="date" value={f} onChange={(e) => e.target.value && setF(e.target.value)} style={{ width: 'auto' }} />
          <button className="boton sec chico" onClick={() => setF(masDias(f, -7))}>← Ant</button>
          <button className="boton sec chico" onClick={() => setF(hoyISO())}>Hoy</button>
          <button className="boton sec chico" onClick={() => setF(masDias(f, 7))}>Sig →</button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          {citas === null ? <p className="rec-vacio">Cargando semana…</p> : (
            <table className="rec-sem-tabla">
              <thead><tr><th className="rec-sem-hora-th">Hora</th>{dias.map((d, i) => <th key={d}>{abr[i]}<br />{Number(d.slice(8))}</th>)}</tr></thead>
              <tbody>
                {HORAS_DIA.map((h) => (
                  <tr key={h}>
                    <td className="rec-sem-hora-th">{h12(h)}</td>
                    {dias.map((d) => {
                      const c = enHora(citas, d, h);
                      if (c) { const col = color(c); return <td key={d}><div className="rs-ocupado" style={{ background: col.bg, borderLeft: '3px solid ' + col.bd }} title={c.pacientes?.nombre_completo || ''}>{(c.pacientes?.nombre_completo || '').split(' ').slice(0, 2).join(' ')}</div></td>; }
                      if (!pasado(d, h)) return <td key={d}><button className="rs-libre" onClick={() => agendar(d, String(h).padStart(2, '0') + ':00')}>Libre</button></td>;
                      return <td key={d}><span style={{ color: '#cbd5e1', fontSize: 9 }}>—</span></td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div></div>
    </>
  );
}

function Espacios({ volver, agendar, semana }: { volver: () => void; agendar: (f: string, h: string) => void; semana: () => void }) {
  const [f, setF] = useState(hoyISO());
  const [citas, setCitas] = useState<Cita[] | null>(null);
  useEffect(() => {
    setCitas(null);
    crearClienteNavegador().from('citas').select(SEL).eq('fecha', f).then(({ data }) => setCitas((data as unknown as Cita[]) || []));
  }, [f]);
  return (
    <>
      <Sub titulo="🕐 Espacios Libres" volver={volver} />
      <div className="card"><div className="card-body">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
          <input type="date" value={f} onChange={(e) => e.target.value && setF(e.target.value)} style={{ width: 'auto' }} />
          <select value="dia" onChange={(e) => e.target.value === 'semana' && semana()} style={{ width: 'auto' }}>
            <option value="dia">Vista día</option><option value="semana">Vista semana</option>
          </select>
        </div>
        {citas === null ? <p className="rec-vacio">Cargando espacios…</p> : <>
          <p style={{ fontSize: 13, color: 'var(--ink-500)', marginBottom: 10 }}>📅 {fechaTxt(f, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <div className="rec-esp">
            {HORAS_DIA.map((h) => {
              const c = enHora(citas, f, h), r = `${h12(h)} – ${h12(h + 1)}`;
              if (c) { const col = color(c); return <div key={h} className="rec-esp-slot ocupado" style={{ background: col.bg, borderColor: col.bd, borderLeft: '5px solid ' + col.bd }}><div className="res-hora">{r}</div><div className="res-label">{(c.pacientes?.nombre_completo || '').split(' ').slice(0, 2).join(' ')}</div></div>; }
              if (!pasado(f, h)) return <button key={h} className="rec-esp-slot libre" onClick={() => agendar(f, String(h).padStart(2, '0') + ':00')}><div className="res-hora">{r}</div><div className="res-label">🟢 Libre — toca para agendar</div></button>;
              return <div key={h} className="rec-esp-slot nodis"><div className="res-hora">{r}</div><div className="res-label">—</div></div>;
            })}
          </div>
        </>}
      </div></div>
    </>
  );
}

function Libres({ volver, agendar, avisar }: { volver: () => void; agendar: (f: string, h: string) => void; avisar: (t: string, ok?: boolean) => void }) {
  const [sem, setSem] = useState(0);
  const [turno, setTurno] = useState('todo');
  const [nd, setNd] = useState(6);
  const [centro, setCentro] = useState('');
  const ini = lunes(masDias(hoyISO(), 7 * sem));
  const { citas, cargar } = useSemana(ini);
  useEffect(() => {
    miConsultorio().then((m) => crearClienteNavegador().from('consultorios').select('nombre').eq('id', m.consultorio_id).maybeSingle())
      .then((r) => setCentro((r?.data?.nombre as string) || '')).catch(() => {});
  }, []);
  const datos = useMemo(() => {
    if (!citas) return [];
    return Array.from({ length: nd }, (_, i) => masDias(ini, i)).map((fecha) => ({
      fecha,
      horas: HORAS_DIA.filter((h) => !enHora(citas, fecha, h) && !pasado(fecha, h) && (turno === 'man' ? h < 14 : turno === 'tar' ? h >= 14 : true)).map((h) => String(h).padStart(2, '0') + ':00'),
    })).filter((d) => d.horas.length);
  }, [citas, nd, turno, ini]);
  const texto = () => !datos.length ? '' :
    `Horarios disponibles${centro ? ' · ' + centro : ''}\n\n` + datos.map((d) => '• ' + fechaTxt(d.fecha, { weekday: 'long', day: 'numeric', month: 'short' }) + ': ' + d.horas.map(h12c).join(', ')).join('\n') + '\n\n¿Cuál le acomoda mejor?';
  const copiar = async () => {
    const t = texto(); if (!t) { avisar('No hay horarios para copiar', false); return; }
    try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch { /* */ } a.remove(); }
    avisar('Horarios copiados');
  };
  const whats = () => { const t = texto(); if (!t) { avisar('No hay horarios para enviar', false); return; } window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank'); };
  return (
    <>
      <Sub titulo="📤 Horarios libres" volver={volver} recargar={cargar} />
      <div className="card"><div className="card-body">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
          <select value={sem} onChange={(e) => setSem(Number(e.target.value))}><option value={0}>Esta semana</option><option value={1}>Próxima semana</option><option value={2}>En 2 semanas</option></select>
          <select value={turno} onChange={(e) => setTurno(e.target.value)}><option value="todo">Todo el día</option><option value="man">Mañana (8–2)</option><option value="tar">Tarde (2–8)</option></select>
          <select value={nd} onChange={(e) => setNd(Number(e.target.value))} style={{ gridColumn: '1 / -1' }}><option value={6}>Lunes a sábado</option><option value={5}>Lunes a viernes</option><option value={7}>Toda la semana</option></select>
        </div>
        {citas === null ? <p className="rec-vacio">Buscando horarios…</p> : !datos.length ? <p className="rec-vacio">No hay horarios libres con esos filtros</p> :
          datos.map((d) => (
            <div key={d.fecha} style={{ marginBottom: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{fechaTxt(d.fecha, { weekday: 'long', day: 'numeric', month: 'short' })}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {d.horas.map((h) => <button key={h} className="rs-libre" style={{ fontSize: 13, padding: '7px 11px', border: '1px solid var(--mint-300)', borderRadius: 8 }} onClick={() => agendar(d.fecha, h)}>{h12c(h)}</button>)}
              </div>
            </div>
          ))}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
          <button className="boton sec" onClick={copiar}>📋 Copiar</button>
          <button className="boton" style={{ background: '#25d366', borderColor: '#25d366' }} onClick={whats}>📱 WhatsApp</button>
        </div>
        <p style={{ fontSize: 11, color: 'var(--ink-400)', margin: '8px 0 0' }}>Toca un horario para agendar ahí directamente.</p>
      </div></div>
    </>
  );
}

type Pac = { id: string; codigo: string; nombre_completo: string; telefono: string | null };
function Agendar({ volver, prefill, limpiar, avisar }: { volver: () => void; prefill: { fecha: string; hora: string } | null; limpiar: () => void; avisar: (t: string, ok?: boolean) => void }) {
  const [tipo, setTipo] = useState<'actual' | 'nuevo'>('actual');
  const [q, setQ] = useState('');
  const [res, setRes] = useState<Pac[] | null>(null);
  const [pac, setPac] = useState<Pac | null>(null);
  const [nvo, setNvo] = useState({ nombre: '', tel: '', nac: '', motivo: '' });
  const [fecha, setFecha] = useState(prefill?.fecha || hoyISO());
  const [horas, setHoras] = useState<string[] | null>(null);
  const [hora, setHora] = useState(prefill?.hora || '');
  const [sala, setSala] = useState(SALAS[0]);
  const [mod, setMod] = useState('Presencial');
  const [motivo, setMotivo] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { if (prefill) limpiar(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  useEffect(() => {
    if (!fecha) return;
    setHoras(null);
    espaciosLibres(fecha, 60).then((h) => {
      const libres = h.filter((x) => !pasado(fecha, parseInt(x, 10)));
      setHoras(libres);
      setHora((ant) => (ant && libres.includes(ant) ? ant : ''));
    }).catch(() => setHoras(HORAS_CITA));
  }, [fecha]);

  async function buscar() {
    const t = q.trim(); if (!t) { avisar('Escribe nombre o ID', false); return; }
    setRes(null);
    const { data } = await crearClienteNavegador().from('pacientes').select('id, codigo, nombre_completo, telefono')
      .or(`nombre_completo.ilike.%${t.replace(/[%,()]/g, ' ')}%,codigo.ilike.%${t.replace(/[%,()]/g, ' ')}%`).order('nombre_completo').limit(5);
    setRes((data as Pac[]) || []);
  }

  async function confirmar() {
    if (!fecha || !hora) { avisar('Selecciona fecha y hora', false); return; }
    setGuardando(true);
    try {
      let p = pac;
      if (tipo === 'actual') { if (!p) { avisar('Selecciona un paciente', false); return; } }
      else {
        const nombre = nvo.nombre.trim().replace(/\s+/g, ' '), tel = nvo.tel.replace(/[^\d+]/g, '');
        if (!nombre || !tel) { avisar('Nombre y teléfono obligatorios', false); return; }
        const dup = await resolverDuplicado(nombre);
        if (dup.cancelar) return;
        const m = await miConsultorio();
        if (dup.usar) p = { id: dup.usar.id, codigo: dup.usar.codigo, nombre_completo: dup.usar.nombre_completo, telefono: dup.usar.telefono || tel } as Pac;
        else {
        const { data, error } = await crearClienteNavegador().from('pacientes').insert({
          consultorio_id: m.consultorio_id, codigo: '', nombre_completo: nombre, telefono: tel, fecha_nacimiento: nvo.nac || null,
          fecha_ingreso: hoyISO(), estatus: 'ACTIVO', datos: nvo.motivo ? { motivo_consulta: nvo.motivo } : {},
        }).select('id, codigo, nombre_completo, telefono').single();
        if (error) throw error;
        await anotarBitacora('INGRESO', 'pacientes', data.codigo, nombre + ' (desde Agenda móvil)');
        fetch('/api/drive/carpeta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paciente_id: data.id }) }).catch(() => {});
        p = data as Pac;
        }
      }
      await agendarCita({ paciente_id: p!.id, codigo: p!.codigo, fecha, hora, duracion: 60, motivo: motivo || (tipo === 'nuevo' ? nvo.motivo : '') || undefined, sala, modalidad: mod });
      avisar(`Cita agendada: ${p!.nombre_completo} el ${fechaTxt(fecha, { weekday: 'long', day: 'numeric', month: 'long' })} a las ${hora12txt(hora)}`);
      setPac(null); setQ(''); setRes(null); setNvo({ nombre: '', tel: '', nac: '', motivo: '' }); setMotivo(''); setHora('');
      setHoras((h) => h?.filter((x) => x !== hora) || h);
    } catch (e) {
      avisar('No se pudo agendar: ' + (e as Error).message, false);
    } finally { setGuardando(false); }
  }

  return (
    <>
      <Sub titulo="➕ Agendar Cita" volver={volver} />
      <div className="card"><div className="card-body">
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <button className={'boton' + (tipo === 'actual' ? '' : ' sec')} style={{ flex: 1 }} onClick={() => { setTipo('actual'); setPac(null); }}>👤 Paciente Actual</button>
          <button className={'boton' + (tipo === 'nuevo' ? '' : ' sec')} style={{ flex: 1 }} onClick={() => { setTipo('nuevo'); setPac(null); }}>🆕 Paciente Nuevo</button>
        </div>
        {tipo === 'actual' ? <>
          <label>Buscar Paciente</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
            <input value={q} placeholder="Nombre o ID" onChange={(e) => setQ(e.target.value)} onKeyUp={(e) => e.key === 'Enter' && buscar()} />
            <button className="boton" onClick={buscar} style={{ width: 'auto' }}>🔍</button>
          </div>
          <div style={{ margin: '8px 0' }}>
            {res?.length === 0 && <p className="rec-vacio">Sin resultados</p>}
            {!pac && res?.map((p) => (
              <button key={p.id} onClick={() => { setPac(p); setRes(null); }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: 10, border: '1px solid var(--ink-200)', borderRadius: 8, marginBottom: 6, cursor: 'pointer', background: 'var(--ink-50)', fontFamily: 'inherit' }}>
                <b>{p.nombre_completo}</b> <span style={{ color: 'var(--ink-400)', fontSize: 11 }}>{p.codigo}</span>
                {p.telefono && <div style={{ fontSize: 12, color: 'var(--ink-500)', marginTop: 2 }}>📱 {p.telefono}</div>}
              </button>
            ))}
          </div>
          {pac && <div style={{ background: '#e8f5e9', borderRadius: 8, padding: 10, marginBottom: 12, display: 'flex', justifyContent: 'space-between', color: '#1f2937' }}>
            <span>✅ {pac.nombre_completo}{pac.telefono ? ' · 📱 ' + pac.telefono : ''}</span>
            <button onClick={() => setPac(null)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: 16 }}>✕</button>
          </div>}
        </> : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            <div><label>Nombre Completo *</label><input value={nvo.nombre} placeholder="Nombre completo" onChange={(e) => setNvo({ ...nvo, nombre: e.target.value })} /></div>
            <div><label>Teléfono *</label><input type="tel" value={nvo.tel} placeholder="10 dígitos" onChange={(e) => setNvo({ ...nvo, tel: e.target.value })} /></div>
            <div><label>Fecha Nacimiento</label><input type="date" value={nvo.nac} onChange={(e) => setNvo({ ...nvo, nac: e.target.value })} /></div>
            <div><label>Motivo</label><input value={nvo.motivo} placeholder="Motivo de consulta" onChange={(e) => setNvo({ ...nvo, motivo: e.target.value })} /></div>
          </div>
        )}
        <div style={{ borderTop: '1px solid var(--ink-200)', paddingTop: 14, marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
          <div><label>Fecha *</label><input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></div>
          <div><label>Hora *</label>
            <select value={hora} onChange={(e) => setHora(e.target.value)}>
              <option value="">{horas === null ? 'Cargando…' : horas.length ? 'Selecciona hora' : 'Sin horarios libres'}</option>
              {(horas || []).map((h) => <option key={h} value={h}>{hora12txt(h)}</option>)}
            </select>
          </div>
          <div><label>Consultorio</label><select value={sala} onChange={(e) => setSala(e.target.value)}>{SALAS.map((s) => <option key={s}>{s}</option>)}</select></div>
          <div><label>Modalidad</label><select value={mod} onChange={(e) => setMod(e.target.value)}><option>Presencial</option><option>En línea</option></select></div>
          <div style={{ gridColumn: '1 / -1' }}><label>Motivo cita</label><input value={motivo} placeholder="Motivo" onChange={(e) => setMotivo(e.target.value)} /></div>
        </div>
        <button className="boton" disabled={guardando} onClick={confirmar} style={{ width: '100%', minHeight: 48, fontSize: 16, marginTop: 12 }}>{guardando ? 'Agendando…' : '📅 Confirmar Cita'}</button>
      </div></div>
    </>
  );
}
function hora12txt(h: string) { const H = parseInt(h, 10); return `${H % 12 || 12}:${h.slice(3, 5) || '00'} ${H < 12 ? 'a. m.' : 'p. m.'}`; }
