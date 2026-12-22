'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { resolverDuplicado } from '@/lib/duplicados';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { hoyISO, sinAcentos } from '@/lib/opciones';
import { cons } from '@/lib/marca';
import { descargarCalendario } from '@/lib/calendarioICS';
import RecordatoriosCitas from '@/components/RecordatoriosCitas';
import AgendaEnLineaConfig from '@/components/AgendaEnLineaConfig';
import { enviarRecordatorio } from '@/lib/recordatorios';

type Cita = {
  id: string; fecha: string; hora_inicio: string; hora_fin: string; estatus: string; motivo: string | null; costo: number | null;
  paciente_id: string; sala: string | null; modalidad: string | null;
  pacientes: { nombre_completo: string; tipo_servicio: string | null; telefono: string | null } | null;
};
type Modo = 'mover' | 'copiar';
type Pac = { id: string; nombre_completo: string; codigo: string; costo_consulta: number | null };

const HORAS = Array.from({ length: 12 }, (_, i) => String(8 + i).padStart(2, '0') + ':00'); // 8:00 a 19:00
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const COLOR: Record<string, string> = {
  'Evaluación': '#3b82f6', 'Psicoterapia': '#16a34a', 'Terapia de pareja': '#db2777', 'Orientación': '#ea580c', 'Diagnóstico neuropsicológico': '#7c3aed', 'Proceso universidad': '#0d9488',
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
  const [sesion, setSesion] = useState<Record<string, number>>({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [nueva, setNueva] = useState<{ fecha: string; hora: string } | null>(null);
  const [sel, setSel] = useState<Cita | null>(null);
  // Mover / copiar (arrastrar y soltar, o menú del clic derecho)
  const arrastre = useRef<Cita | null>(null);
  const [arrastrando, setArrastrando] = useState<string | null>(null);
  const [destino, setDestino] = useState('');
  const [pend, setPend] = useState<{ modo: Modo; cita: Cita } | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; cita: Cita } | null>(null);
  const [confirmar, setConfirmar] = useState<{ cita: Cita; fecha: string; hora: string } | null>(null);
  const [resultado, setResultado] = useState<{ modo: Modo; cita: Cita; fecha: string; hora: string } | null>(null);
  const [aviso, setAviso] = useState<{ t: string; ok?: boolean } | null>(null);
  const avisar = (t: string, ok = false) => { setAviso({ t, ok }); setTimeout(() => setAviso(null), 4500); };

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(null); setPend(null); } };
    const fuera = () => setMenu(null);
    window.addEventListener('keydown', tecla); window.addEventListener('click', fuera); window.addEventListener('scroll', fuera, true);
    return () => { window.removeEventListener('keydown', tecla); window.removeEventListener('click', fuera); window.removeEventListener('scroll', fuera, true); };
  }, []);

  async function ejecutar(modo: Modo, c: Cita, f: string, h: string) {
    setPend(null); setConfirmar(null);
    const dur = minutos(c.hora_fin) - minutos(c.hora_inicio) || 50;
    const sb = crearClienteNavegador();
    if (modo === 'mover') {
      const { data: actual } = await sb.from('citas').select('historial').eq('id', c.id).maybeSingle();
      const hist = Array.isArray(actual?.historial) ? actual!.historial : [];
      const { error } = await sb.from('citas').update({
        fecha: f, hora_inicio: h, hora_fin: masMin(h, dur),
        historial: [...hist, { t: new Date().toISOString(), accion: 'mover', de: c.fecha + ' ' + c.hora_inicio.slice(0, 5), a: f + ' ' + h }],
      }).eq('id', c.id);
      if (error) { avisar('No se pudo mover: ' + error.message.replace(/^.*?(Ese horario)/, '$1')); return; }
      await anotarBitacora('MOVER', 'citas', c.id, `${c.pacientes?.nombre_completo}: ${c.fecha} ${c.hora_inicio.slice(0, 5)} → ${f} ${h}`);
    } else {
      const m = await miConsultorio();
      const { error } = await sb.from('citas').insert({
        consultorio_id: m.consultorio_id, paciente_id: c.paciente_id, fecha: f, hora_inicio: h, hora_fin: masMin(h, dur),
        motivo: c.motivo, sala: c.sala, modalidad: c.modalidad || 'Presencial', estatus: 'PROGRAMADA',
      });
      if (error) { avisar('No se pudo copiar: ' + error.message.replace(/^.*?(Ese horario)/, '$1')); return; }
      await anotarBitacora('AGENDAR', 'citas', c.paciente_id, `${c.pacientes?.nombre_completo}: copia a ${f} ${h}`);
    }
    setResultado({ modo, cita: c, fecha: f, hora: h });
    cargar();
  }
  async function estatusRapido(c: Cita, estatus: string) {
    if (estatus === 'CANCELADA' && !confirm('¿Cancelar la cita de ' + (c.pacientes?.nombre_completo || '') + '?')) return;
    const { error } = await crearClienteNavegador().from('citas').update({ estatus }).eq('id', c.id);
    if (error) { avisar('No se pudo: ' + error.message); return; }
    await anotarBitacora('ESTATUS', 'citas', c.id, (c.pacientes?.nombre_completo || '') + ' → ' + estatus);
    avisar('Estatus: ' + etiqueta(estatus), true);
    cargar();
  }
  function soltar(f: string, h: string) {
    setDestino('');
    const c = arrastre.current; arrastre.current = null; setArrastrando(null);
    if (!c) return;
    if (c.fecha === f && c.hora_inicio.slice(0, 2) === h.slice(0, 2)) return;
    setConfirmar({ cita: c, fecha: f, hora: h });
  }

  async function exportarCalendario() {
    try {
      const r = await descargarCalendario();
      setAvisoCal(`Se descargó «Agenda ${r.desde} a ${r.hasta}.ics» con ${r.citas} cita(s). En Google Calendar: ⚙️ Configuración → Importar y exportar → Importar → elija el archivo. Si lo vuelve a importar, las citas se actualizan, no se duplican.`);
    } catch (e) { setError('No se pudo generar el calendario: ' + (e as Error).message); }
  }
  const [avisoCal, setAvisoCal] = useState('');

  const rango = useMemo(() => (vista === 'dia' ? [fecha, fecha] : [lunesDe(fecha), sumarDias(lunesDe(fecha), 6)]), [fecha, vista]);

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    const { data, error } = await crearClienteNavegador()
      .from('citas')
      .select('id, fecha, hora_inicio, hora_fin, estatus, motivo, costo, paciente_id, sala, modalidad, pacientes(nombre_completo, tipo_servicio, telefono)')
      .gte('fecha', rango[0]).lte('fecha', rango[1])
      .order('fecha').order('hora_inicio');
    if (error) setError(error.message);
    const lista = (data as unknown as Cita[]) || [];
    // Número de sesión: realizadas + programadas de hoy en adelante, en orden. Faltas y canceladas no cuentan.
    const ids = [...new Set(lista.map((c) => c.paciente_id))];
    const num: Record<string, number> = {};
    if (ids.length) {
      const { data: todas } = await crearClienteNavegador().from('citas')
        .select('id, paciente_id, fecha, estatus').in('paciente_id', ids).in('estatus', ['REALIZADA', 'PROGRAMADA'])
        .lte('fecha', rango[1]).order('fecha').order('hora_inicio');
      const cuenta: Record<string, number> = {};
      const hoy = hoyISO();
      ((todas as { id: string; paciente_id: string; fecha: string; estatus: string }[]) || []).forEach((x) => {
        const n = (cuenta[x.paciente_id] || 0) + 1;
        num[x.id] = n;
        if (x.estatus === 'REALIZADA' || x.fecha >= hoy) cuenta[x.paciente_id] = n;
      });
    }
    setSesion(num);
    setCitas(lista);
    setCargando(false);
  }, [rango]);
  useEffect(() => { cargar(); }, [cargar]);

  // Enlace desde «Estatus de citas»: /agenda?fecha=AAAA-MM-DD&cita=ID abre esa cita para moverla
  const abrirCita = useRef('');
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const f = p.get('fecha'); if (f && /^\d{4}-\d{2}-\d{2}$/.test(f)) setFecha(f);
    abrirCita.current = p.get('cita') || '';
  }, []);
  useEffect(() => {
    if (!abrirCita.current || cargando) return;
    const c = citas.find((x) => x.id === abrirCita.current);
    if (c) { abrirCita.current = ''; setSel(c); }
  }, [citas, cargando]);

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
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><AgendaEnLineaConfig />
        <button className="boton sec chico" onClick={exportarCalendario} title="Descarga un archivo con las citas de esta semana y la siguiente para importarlo en Google Calendar">📅 Google Calendar</button></div>
      </div>
      <RecordatoriosCitas />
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
      {avisoCal && <p className="aviso" onClick={() => setAvisoCal('')} style={{ cursor: 'pointer' }}>📅 {avisoCal} <span className="mutado">(clic para cerrar)</span></p>}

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
                <div key={f + h} className={'ag-celda' + (destino === f + h ? ' ag-destino' : '')}
                  onDragOver={(e) => { if (arrastre.current) { e.preventDefault(); if (destino !== f + h) setDestino(f + h); } }}
                  onDragLeave={() => setDestino((d) => (d === f + h ? '' : d))}
                  onDrop={(e) => { e.preventDefault(); soltar(f, h); }}>
                  {cs.map((c) => (
                    <button key={c.id} className={'ag-cita ' + c.estatus + (arrastrando === c.id ? ' ag-origen' : '')} style={{ borderLeftColor: COLOR[c.pacientes?.tipo_servicio || ''] || '#64748b' }}
                      draggable={c.estatus !== 'CANCELADA'}
                      onDragStart={(e) => { arrastre.current = c; setArrastrando(c.id); setMenu(null); try { e.dataTransfer.setData('text/plain', c.id); e.dataTransfer.effectAllowed = 'move'; } catch { /* */ } }}
                      onDragEnd={() => { setArrastrando(null); setDestino(''); setTimeout(() => { arrastre.current = null; }, 50); }}
                      onContextMenu={(e) => { if (c.estatus === 'CANCELADA') return; e.preventDefault(); e.stopPropagation(); setMenu({ x: e.clientX, y: e.clientY, cita: c }); }}
                      title="Arrastre para mover · clic derecho para más opciones"
                      onClick={() => setSel(c)}>
                      <b>{c.pacientes?.nombre_completo || 'Paciente'}{sesion[c.id] ? ' · Sesión ' + sesion[c.id] : ''}</b>
                      <span>{hora12(c.hora_inicio)} · {etiqueta(c.estatus)}</span>
                    </button>
                  ))}
                  {cs.filter((c) => c.estatus !== 'CANCELADA').length === 0 && (
                    <button className={'ag-libre' + (pend ? ' ag-pegar' : '')} onClick={() => (pend ? ejecutar(pend.modo, pend.cita, f, h) : setNueva({ fecha: f, hora: h }))}>
                      {pend ? (pend.modo === 'mover' ? 'Mover aquí' : 'Copiar aquí') : vista === 'dia' ? 'Libre · clic para agendar' : '+'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {aviso && <div className={aviso.ok ? 'ok-msg agm-aviso' : 'aviso agm-aviso'}>{aviso.ok ? '✅ ' : '⚠ '}{aviso.t}</div>}
      {pend && (
        <div className="agm-barra">
          {pend.modo === 'mover' ? '🕐 Moviendo' : '📋 Copiando'}: <b>{pend.cita.pacientes?.nombre_completo}</b> ({hora12(pend.cita.hora_inicio)}) — haga clic en un espacio <b>Libre</b> de cualquier día
          <button onClick={() => setPend(null)}>Cancelar (Esc)</button>
        </div>
      )}
      {menu && (
        <div className="agm-menu" style={{ left: Math.min(menu.x, (typeof window !== 'undefined' ? window.innerWidth : 1200) - 250), top: Math.min(menu.y, (typeof window !== 'undefined' ? window.innerHeight : 800) - 330) }} onClick={(e) => e.stopPropagation()}>
          <div className="agm-menu-tit">{menu.cita.pacientes?.nombre_completo}<small>{fechaCorta2(menu.cita.fecha)} · {hora12(menu.cita.hora_inicio)}</small></div>
          <button onClick={() => { setPend({ modo: 'mover', cita: menu.cita }); setMenu(null); }}>🕐 Mover a otro horario</button>
          <button onClick={() => { setPend({ modo: 'copiar', cita: menu.cita }); setMenu(null); }}>📋 Copiar (siguiente sesión)</button>
          <hr />
          <button onClick={() => { estatusRapido(menu.cita, 'REALIZADA'); setMenu(null); }}>✓ Realizada</button>
          <button onClick={() => { estatusRapido(menu.cita, 'FALTO'); setMenu(null); }}>⚠️ Faltó</button>
          <button className="peligro" onClick={() => { estatusRapido(menu.cita, 'CANCELADA'); setMenu(null); }}>✕ Cancelar cita</button>
          <button className="peligro" onClick={async () => { const c = menu.cita; setMenu(null); if (!confirm('¿Borrar por completo la cita de ' + (c.pacientes?.nombre_completo || '') + '? No se puede deshacer.\n\nSi solo no vino o la cancelaron, mejor márquela como Faltó o Cancelada.')) return; const e = await borrarCita(c); if (e) alert(e); cargar(); }}>🗑 Borrar cita</button>
          <hr />
          <button onClick={() => { const c = menu.cita; setMenu(null); enviarRecordatorio(c as never); }}>📱 Recordatorio por WhatsApp</button>
        </div>
      )}
      {confirmar && (
        <Modal titulo="¿Mover la cita?" onCerrar={() => setConfirmar(null)}>
          <p style={{ marginTop: 0, lineHeight: 1.6 }}>
            <b>{confirmar.cita.pacientes?.nombre_completo}</b><br />
            <span className="mutado">De {fechaCorta2(confirmar.cita.fecha)}, {hora12(confirmar.cita.hora_inicio)}</span><br />
            A <b>{fechaCorta2(confirmar.fecha)}, {hora12(confirmar.hora)}</b>
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <button className="boton sec chico" onClick={() => setConfirmar(null)}>Cancelar</button>
            <button className="boton sec chico" onClick={() => ejecutar('copiar', confirmar.cita, confirmar.fecha, confirmar.hora)}>📋 Copiar ahí</button>
            <button className="boton chico" onClick={() => ejecutar('mover', confirmar.cita, confirmar.fecha, confirmar.hora)}>🕐 Mover</button>
          </div>
        </Modal>
      )}
      {resultado && (
        <Modal titulo={resultado.modo === 'mover' ? '✅ Cita movida' : '✅ Cita copiada'} onCerrar={() => setResultado(null)}>
          <p style={{ marginTop: 0, lineHeight: 1.6 }}>
            <b>{resultado.cita.pacientes?.nombre_completo}</b><br />
            {resultado.modo === 'mover' && <span className="mutado">Antes: {fechaCorta2(resultado.cita.fecha)}, {hora12(resultado.cita.hora_inicio)}<br /></span>}
            Ahora: <b>{fechaCorta2(resultado.fecha)}, {hora12(resultado.hora)}</b>
          </p>
          <p className="mutado" style={{ fontSize: 13 }}>¿Avisar por WhatsApp?</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="boton chico btn-wa" onClick={() => whatsPaciente(resultado.modo, resultado.cita, resultado.fecha, resultado.hora)}>📱 Al paciente</button>
            <button className="boton sec chico" onClick={() => whatsRecepcion(resultado.modo, resultado.cita, resultado.fecha, resultado.hora)}>🏢 A recepción (consultorio)</button>
            <button className="boton sec chico" onClick={() => setResultado(null)}>Listo</button>
          </div>
        </Modal>
      )}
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
  // Paciente nuevo rápido: solo nombre, teléfono y costo; el resto se completa en «Ingreso / actualizar» cuando llegue
  const [nuevo, setNuevo] = useState<{ nombre: string; tel: string; costo: string } | null>(null);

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
    const nomNuevo = (nuevo?.nombre || '').trim().replace(/\s+/g, ' ');
    if (nuevo && nomNuevo.length < 3) { setError('Escriba el nombre del paciente nuevo.'); return; }
    if (!nuevo && !pac) { setError('Elija al paciente.'); return; }
    if (!/^\d{2}:\d{2}$/.test(hora)) { setError('Elija la hora.'); return; }
    setGuardando(true);
    try {
      const m = await miConsultorio();
      const sb = crearClienteNavegador();
      let elegido = pac as Pac;
      const dup = nuevo ? await resolverDuplicado(nomNuevo) : { usar: null };
      if ('cancelar' in dup && dup.cancelar) { setGuardando(false); return; }
      if (nuevo && dup.usar) elegido = { id: dup.usar.id, codigo: dup.usar.codigo, nombre_completo: dup.usar.nombre_completo, costo_consulta: dup.usar.costo_consulta ?? null } as Pac;
      else if (nuevo) {
        const { data, error: eP } = await sb.from('pacientes').insert({
          consultorio_id: m.consultorio_id, codigo: '', nombre_completo: nomNuevo, estatus: 'ACTIVO', fecha_ingreso: hoyISO(),
          telefono: nuevo.tel.replace(/[^\d+]/g, '') || null, costo_consulta: nuevo.costo ? Number(nuevo.costo) : null,
          datos: { ingreso_pendiente: 'Registrado desde la Agenda; faltan sus datos' },
        }).select('id, nombre_completo, codigo, costo_consulta').single();
        if (eP) throw eP;
        elegido = data as Pac;
        await anotarBitacora('INGRESO', 'pacientes', elegido.codigo, nomNuevo + ' (rápido, desde la Agenda)');
        setPac(elegido); setNuevo(null); setPacs((l) => [...l, elegido]);
      }
      const { error } = await sb.from('citas').insert({
        consultorio_id: m.consultorio_id, paciente_id: elegido.id, fecha, hora_inicio: hora, hora_fin: masMin(hora, dur),
        motivo: motivo || null, estatus: 'PROGRAMADA',
      });
      if (error) throw error;
      await anotarBitacora('AGENDAR', 'citas', elegido.codigo, `${fecha} ${hora}`);
      onListo();
    } catch (e) {
      setError((e as Error).message.replace(/^.*?(Ese horario)/, '$1'));
    } finally { setGuardando(false); }
  }

  return (
    <Modal titulo="Agendar cita" onCerrar={onCerrar}>
      <label>Paciente</label>
      {nuevo ? (
        <div className="ag-nuevo">
          <div className="rejilla">
            <div style={{ gridColumn: '1 / -1' }}><label>Nombre completo</label><input autoFocus value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} /></div>
            <div><label>Teléfono (opcional)</label><input inputMode="tel" value={nuevo.tel} onChange={(e) => setNuevo({ ...nuevo, tel: e.target.value })} /></div>
            <div><label>Costo de la consulta (opcional)</label><input inputMode="numeric" value={nuevo.costo} onChange={(e) => setNuevo({ ...nuevo, costo: e.target.value.replace(/[^\d.]/g, '') })} placeholder="$" /></div>
          </div>
          <p className="mutado" style={{ margin: '4px 0 0', fontSize: 13 }}>Cuando llegue, complete sus datos en su <b>Ingreso / actualizar</b>. No lo registre otra vez.</p>
          <button className="chip" onClick={() => setNuevo(null)}>← Buscar un paciente registrado</button>
        </div>
      ) : pac ? (
        <div className="elegido"><b>{pac.nombre_completo}</b> <span className="mutado">{pac.codigo}</span> <button className="chip" onClick={() => setPac(null)}>Cambiar</button></div>
      ) : (
        <>
          <input autoFocus placeholder="Escriba el nombre…" value={q} onChange={(e) => setQ(e.target.value)} />
          {lista.length > 0 && (
            <div className="sugerencias">{lista.map((p) => <button key={p.id} onClick={() => { setPac(p); setQ(''); }}>{p.nombre_completo} <span className="mutado">· {p.codigo}</span></button>)}</div>
          )}
          <button className="chip" style={{ marginTop: 6 }} onClick={() => { setNuevo({ nombre: q, tel: '', costo: '' }); setQ(''); }}>
            ➕ {q.trim() ? 'Registrar «' + q.trim() + '» como paciente nuevo' : 'Paciente nuevo (aún sin datos)'}
          </button>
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
  const [borrando, setBorrando] = useState(false);
  async function borrar() {
    setError(''); setOcupado(true);
    const r = await borrarCita(cita);
    setOcupado(false);
    if (r) { setError(r); return; }
    onListo();
  }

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
        <button className="boton sec chico" style={{ color: '#b42318', marginLeft: 'auto' }} disabled={ocupado} onClick={() => setBorrando(true)}>🗑 Borrar cita</button>
        <span className="error" style={{ margin: 0 }}>{error}</span>
      </div>
      {borrando && (
        <div className="borrar-confirma">
          <b>¿Borrar esta cita por completo?</b> Desaparece de la agenda y no se puede deshacer.
          Si solo no vino o la cancelaron, mejor márquela como <b>Faltó</b> o <b>Cancelada</b>, así queda en su historial.
          {' '}Los pagos que tenga se conservan.
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button className="boton peligro chico" style={{ width: 'auto', margin: 0, padding: '8px 16px' }} disabled={ocupado} onClick={borrar}>Sí, borrar</button>
            <button className="boton sec chico" onClick={() => setBorrando(false)}>No</button>
          </div>
        </div>
      )}
    </Modal>
  );
}

/** Borra una cita (los pagos ligados se conservan sin cita). Devuelve el mensaje de error o '' */
async function borrarCita(c: Cita): Promise<string> {
  const { error } = await crearClienteNavegador().from('citas').delete().eq('id', c.id);
  if (error) return 'No se pudo borrar: ' + error.message;
  await anotarBitacora('BORRAR', 'citas', c.id, `${c.pacientes?.nombre_completo || ''}: ${c.fecha} ${c.hora_inicio.slice(0, 5)} (${c.estatus})`);
  return '';
}

/* ── Mover / copiar: utilidades ── */
function minutos(h: string) { return Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5)); }
function fechaCorta2(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
}
function telWA(t?: string | null) { let d = String(t || '').replace(/\D/g, ''); if (d.length === 10) d = '52' + d; return d; }
function cuandoTxt(f: string) {
  const loc = (x: Date) => new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const hoy = loc(new Date()), man = loc(new Date(Date.now() + 86400000));
  return (f === hoy ? 'el día de hoy, ' : f === man ? 'el día de mañana, ' : 'el día ') + fechaCorta2(f);
}
function aLas(h: string) { const t = hora12(h); return (/^1:/.test(t) ? ', a la ' : ', a las ') + t; }
function whatsPaciente(modo: Modo | 'recordatorio', c: Cita, f: string, h: string) {
  const nombre = c.pacientes?.nombre_completo || '';
  let primer = nombre.trim().split(/\s+/)[0] || '';
  primer = primer ? primer.charAt(0).toUpperCase() + primer.slice(1).toLowerCase() : '';
  const msj = modo === 'recordatorio'
    ? `Hola${primer ? ' ' + primer : ''}, le recordamos su cita en ${cons().nombre} ${cuandoTxt(f)}${aLas(h)}. Por favor confirme su asistencia.`
    : `Hola${primer ? ' ' + primer : ''}, le confirmamos ${modo === 'mover' ? 'el cambio de su cita' : 'su próxima cita'} en ${cons().nombre} para ${cuandoTxt(f)}${aLas(h)}. Por favor confirme su asistencia.`;
  window.open('https://wa.me/' + telWA(c.pacientes?.telefono) + '?text=' + encodeURIComponent(msj), '_blank');
}
function whatsRecepcion(modo: Modo, c: Cita, f: string, h: string) {
  let t = ''; try { t = telWA(localStorage.getItem('tel_recepcion')); } catch { /* */ }
  const n = c.pacientes?.nombre_completo || '';
  const msj = modo === 'mover'
    ? `Cambio de horario: ${n} pasa del ${fechaCorta2(c.fecha)}, ${hora12(c.hora_inicio)}, al ${fechaCorta2(f)}, ${hora12(h)}. ¿Me aparta consultorio, por favor? Gracias.`
    : `Nueva cita: ${n} el ${fechaCorta2(f)}, ${hora12(h)}. ¿Me aparta consultorio, por favor? Gracias.`;
  window.open('https://wa.me/' + t + '?text=' + encodeURIComponent(msj), '_blank');
}
