'use client';
import { use, useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/supabase/config';
import { SERVICIOS } from '@/lib/opciones';

/* Agenda en línea (dic 2026): el cliente escoge día y hora (esta semana y la siguiente) y deja sus datos.
   Los clientes nuevos llenan una ficha corta y al final reciben el enlace a su anamnesis. Todo lo valida el SQL 30. */
type Cfg = { ok: boolean; msg?: string; consultorio: string; titulo?: string; direccion?: string; descripcion?: string; zona?: string; hoy: string; fin: string; ahora: string; dias: number[]; desde: string; hasta: string; duracion: number; anticip: number; ocupados: { f: string; i: string; h: string }[] };
type Res = { ok: boolean; msg?: string; ocupado?: boolean; fecha?: string; hora?: string; cita?: string; anamnesis?: string | null; consultorio?: string };
const sb = () => createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
const aMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
const deMin = (m: number) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const h12 = (h: string) => { const [H, M] = h.split(':').map(Number); return `${((H + 11) % 12) + 1}:${String(M).padStart(2, '0')} ${H < 12 ? 'a. m.' : 'p. m.'}`; };
const sumar = (iso: string, n: number) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const diaTxt = (iso: string, o: Intl.DateTimeFormatOptions) => { const t = new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', o); return t.charAt(0).toUpperCase() + t.slice(1); };
const lunes = (iso: string) => { const d = new Date(iso + 'T12:00:00'); return sumar(iso, 1 - (d.getDay() || 7)); };

export default function Agendar({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [cfg, setCfg] = useState<Cfg | null>(null);
  const [error, setError] = useState('');
  const [semana, setSemana] = useState(0);
  const [sel, setSel] = useState<{ f: string; h: string } | null>(null);
  const [nuevo, setNuevo] = useState<boolean | null>(null);
  const [menor, setMenor] = useState<boolean | null>(null);
  const [d, setD] = useState<Record<string, string>>({ parentesco: 'Madre' });
  const [acepta, setAcepta] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [msg, setMsg] = useState('');
  const [hecho, setHecho] = useState<Res | null>(null);

  const cargar = () => sb().rpc('agenda_ver', { p_token: token }).then(({ data, error: e }) => {
    const c = data as Cfg | null;
    if (e || !c) setError('No se pudo abrir la agenda. Intente de nuevo en unos minutos.');
    else if (!c.ok) setError(c.msg || 'Este enlace no está disponible.');
    else setCfg(c);
  });
  useEffect(() => { if (/^[a-f0-9]{32}$/.test(token)) cargar(); else setError('Enlace no válido.'); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const dias = useMemo(() => {
    if (!cfg) return [] as { f: string; horas: string[] }[];
    const ini = lunes(cfg.hoy), limite = new Date(cfg.ahora).getTime() + cfg.anticip * 3600000;
    return Array.from({ length: 7 }, (_, i) => sumar(ini, semana * 7 + i)).map((f) => {
      const dow = new Date(f + 'T12:00:00').getDay() || 7;
      if (f < cfg.hoy || f > cfg.fin || !cfg.dias.includes(dow)) return { f, horas: [] };
      const horas: string[] = [];
      for (let m = aMin(cfg.desde); m + cfg.duracion <= aMin(cfg.hasta); m += cfg.duracion) {
        const h = deMin(m);
        if (new Date(f + 'T' + h).getTime() < limite) continue;
        if (cfg.ocupados.some((o) => o.f === f && aMin(o.i) < m + cfg.duracion && aMin(o.h) > m)) continue;
        horas.push(h);
      }
      return { f, horas };
    });
  }, [cfg, semana]);

  const conHorario = useMemo(() => {   // días con algún horario libre (para el calendario del mes)
    const set = new Set<string>(); if (!cfg) return set;
    const limite = new Date(cfg.ahora).getTime() + cfg.anticip * 3600000;
    for (let f = cfg.hoy; f <= cfg.fin; f = sumar(f, 1)) {
      if (!cfg.dias.includes(new Date(f + 'T12:00:00').getDay() || 7)) continue;
      for (let m = aMin(cfg.desde); m + cfg.duracion <= aMin(cfg.hasta); m += cfg.duracion) {
        if (new Date(f + 'T' + deMin(m)).getTime() < limite) continue;
        if (cfg.ocupados.some((o) => o.f === f && aMin(o.i) < m + cfg.duracion && aMin(o.h) > m)) continue;
        set.add(f); break;
      }
    }
    return set;
  }, [cfg]);

  const campo = (k: string, label: string, tipo = 'text', ph = '', req = false) => (
    <label className="ag-l">{label}{req && <span className="ag-req"> *</span>}
      {tipo === 'area' ? <textarea value={d[k] || ''} placeholder={ph} maxLength={600} onChange={(e) => setD({ ...d, [k]: e.target.value })} />
        : <input type={tipo} value={d[k] || ''} placeholder={ph} onChange={(e) => setD({ ...d, [k]: e.target.value })} />}
    </label>);

  const enviar = async () => {
    setMsg('');
    if (!sel) return;
    const tel = (d.telefono || '').replace(/\D/g, '');
    if ((d.paciente || '').trim().split(/\s+/).length < 2) return setMsg('Escriba el nombre completo del paciente (nombre y apellido).');
    if (tel.length < 10) return setMsg('Escriba un número de WhatsApp de 10 dígitos.');
    if (nuevo && menor && !(d.responsable || '').trim()) return setMsg('Escriba el nombre de la persona responsable.');
    if (!acepta) return setMsg('Para continuar, acepte el aviso de privacidad.');
    setEnviando(true);
    const { data, error: e } = await sb().rpc('agenda_reservar', { p_token: token, p: { ...d, fecha: sel.f, hora: sel.h, nuevo, acepta, responsable: nuevo && menor ? d.responsable : '', parentesco: nuevo && menor ? d.parentesco : '' } });
    setEnviando(false);
    const r = data as Res | null;
    if (e || !r) return setMsg('No se pudo agendar. Revise su conexión e intente de nuevo.');
    if (!r.ok) { setMsg(r.msg || 'No se pudo agendar.'); if (r.ocupado) { setSel(null); cargar(); } return; }
    setHecho(r); window.scrollTo({ top: 0 });
  };

  if (error) return <Marco><h1>Agenda no disponible</h1><p>{error}</p></Marco>;
  if (!cfg) return <Marco><p className="ag-mut">Cargando horarios…</p></Marco>;
  if (hecho) return (
    <Marco titulo={cfg.consultorio}>
      <h1>¡Su cita quedó agendada!</h1>
      <div className="ag-caja"><b>{diaTxt(hecho.fecha!, { weekday: 'long', day: 'numeric', month: 'long' })}</b><br />{h12(hecho.hora!)}<br /><span className="ag-mut">{cfg.consultorio}</span></div>
      <p>Un día antes le enviaremos un recordatorio por WhatsApp.</p>
      {hecho.anamnesis && (<>
        <h2>Último paso: historia del paciente</h2>
        <p>Para aprovechar mejor la primera cita, por favor llene este cuestionario (15 a 20 minutos). Puede hacerlo ahora o antes de su cita con el mismo botón.</p>
        <a className="ag-btn" href={'/c/' + hecho.anamnesis}>Llenar el cuestionario</a>
        <p className="ag-mut" style={{ marginTop: 10 }}>Guarde este enlace para llenarlo después:<br /><span className="ag-link">{location.origin + '/c/' + hecho.anamnesis}</span></p>
      </>)}
      <p className="ag-mut" style={{ marginTop: 16 }}>Si necesita cambiar la cita, use este enlace: <a href={'/cita/' + hecho.cita}>ver mi cita</a></p>
    </Marco>);

  return (
    <Marco titulo={cfg.consultorio} ancho={!sel}>
      {!sel ? (<>
        <div className="gc-cab">
          <div className="gc-quien">
            <div className="gc-nombre">{cfg.titulo || cfg.consultorio}</div>
            <div className="gc-dato"><Reloj /> <span>Citas de {cfg.duracion} minutos que se pueden reservar<br /><small>{resumenDias(cfg.dias)}</small></span></div>
            {(cfg.direccion || cfg.titulo) && <div className="gc-dato"><Pin /> <span>{cfg.titulo ? <>{cfg.consultorio}<br /></> : null}{cfg.direccion && <a className="gc-mapa" href={'https://maps.google.com/?q=' + encodeURIComponent(cfg.direccion)} target="_blank" rel="noreferrer">{cfg.direccion}</a>}</span></div>}
          </div>
          <div className="gc-info"><div className="gc-tit">Cita agendada para:</div>{cfg.descripcion && <p>{cfg.descripcion}</p>}</div>
        </div>
        <div className="gc-barra"><span>Seleccione un horario para la cita</span><small>Hora de {(cfg.zona || 'America/Tijuana').split('/').pop()!.replace('_', ' ')}</small></div>
        <div className="gc-cuerpo">
          <MiniMes hoy={cfg.hoy} fin={cfg.fin} con={conHorario} semanaIni={sumar(lunes(cfg.hoy), semana * 7)} elegir={(f) => setSemana(f >= sumar(lunes(cfg.hoy), 7) ? 1 : 0)} />
          <div className="gc-semana">
            <button className="gc-flecha" disabled={semana === 0} onClick={() => setSemana(0)} aria-label="Semana anterior">‹</button>
            <div className="gc-cols">
              {dias.map((x) => {
                const dow = new Date(x.f + 'T12:00:00').getDay() || 7, esHoy = x.f === cfg.hoy, filas = Math.max(...dias.map((y) => y.horas.length), 1);
                return (
                  <div key={x.f} className={'gc-col' + (cfg.dias.includes(dow) ? '' : ' cerrado') + (x.horas.length ? '' : ' sin')}>
                    <div className={'gc-fecha' + (esHoy ? ' hoy' : '')}><small>{diaTxt(x.f, { weekday: 'short' }).replace('.', '').toUpperCase()}</small><b>{Number(x.f.slice(8))}</b></div>
                    {x.horas.map((h) => <button key={h} className="gc-hora" onClick={() => { setSel({ f: x.f, h }); setMsg(''); window.scrollTo({ top: 0 }); }}>{h12(h).replace(' a. m.', 'am').replace(' p. m.', 'pm')}</button>)}
                    {Array.from({ length: filas - x.horas.length }, (_, i) => <div key={i} className="gc-vacio">—</div>)}
                  </div>);
              })}
            </div>
            <button className="gc-flecha" disabled={semana === 1} onClick={() => setSemana(1)} aria-label="Semana siguiente">›</button>
          </div>
        </div>
        <p className="ag-mut gc-nota">Solo aparecen los horarios libres. Puede agendar en esta semana y la siguiente.</p>
      </>) : (<>
        <button className="ag-volver" onClick={() => { setSel(null); setNuevo(null); }}>← Cambiar horario</button>
        <div className="ag-caja"><b>{diaTxt(sel.f, { weekday: 'long', day: 'numeric', month: 'long' })}</b> · {h12(sel.h)}</div>
        {nuevo === null ? (<>
          <h2>¿Es la primera vez que viene con nosotros?</h2>
          <div className="ag-dos"><button onClick={() => setNuevo(true)}>Sí, es la primera vez</button><button onClick={() => setNuevo(false)}>No, ya he venido antes</button></div>
        </>) : nuevo && menor === null ? (<>
          <h2>¿La cita es para…?</h2>
          <div className="ag-dos"><button onClick={() => setMenor(true)}>Un niño, niña o adolescente</button><button onClick={() => setMenor(false)}>Un adulto (18 años o más)</button></div>
        </>) : (<>
          <h2>{nuevo ? 'Datos para su expediente' : 'Sus datos'}</h2>
          {nuevo && menor && <>{campo('responsable', 'Nombre de quien agenda (padre, madre o tutor)', 'text', '', true)}
            <label className="ag-l">Parentesco<select value={d.parentesco} onChange={(e) => setD({ ...d, parentesco: e.target.value })}>{['Madre', 'Padre', 'Tutor', 'Otro familiar'].map((x) => <option key={x}>{x}</option>)}</select></label></>}
          {campo('paciente', nuevo && menor ? 'Nombre completo del niño(a) o adolescente' : 'Nombre completo del paciente', 'text', 'Nombre y apellidos', true)}
          {nuevo && campo('fnac', 'Fecha de nacimiento del paciente', 'date')}
          {campo('telefono', 'WhatsApp', 'tel', '10 dígitos', true)}
          {nuevo && campo('correo', 'Correo electrónico (opcional)', 'email')}
          {nuevo && menor && <div className="ag-2">{campo('escuela', 'Escuela')}{campo('grado', 'Grado escolar')}</div>}
          {nuevo && <label className="ag-l">Tipo de servicio<select value={d.servicio || ''} onChange={(e) => setD({ ...d, servicio: e.target.value })}><option value="">No estoy seguro(a)</option>{SERVICIOS.map((x) => <option key={x}>{x}</option>)}</select></label>}
          {campo('motivo', nuevo ? '¿Por qué busca atención? (breve)' : 'Motivo de la cita (opcional)', 'area')}
          {nuevo && campo('refiere', '¿Cómo nos conoció? (opcional)', 'text', 'Escuela, recomendación, Facebook…')}
          <input className="ag-trampa" tabIndex={-1} autoComplete="off" value={d.web || ''} onChange={(e) => setD({ ...d, web: e.target.value })} aria-hidden />
          <label className="ag-chk"><input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} /> Autorizo que {cfg.consultorio} use estos datos para agendar y dar seguimiento a mi cita, conforme a su aviso de privacidad.</label>
          {msg && <div className="ag-err">{msg}</div>}
          <button className="ag-btn" onClick={enviar} disabled={enviando}>{enviando ? 'Agendando…' : 'Agendar mi cita'}</button>
        </>)}
        {msg && nuevo === null && <div className="ag-err">{msg}</div>}
      </>)}
    </Marco>);
}

function resumenDias(d: number[]) {
  const N = ['', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], x = [...d].sort();
  if (x.length === 7) return 'Cada semana, todos los días';
  if (x.join() === '1,2,3,4,5') return 'Cada semana, de lunes a viernes';
  if (x.join() === '1,2,3,4,5,6') return 'Cada semana, de lunes a sábado';
  return 'Cada semana: ' + x.map((n) => N[n]).join(', ').replace(/, ([^,]*)$/, ' y $1');
}
function Reloj() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>; }
function Pin() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>; }
function MiniMes({ hoy, fin, con, semanaIni, elegir }: { hoy: string; fin: string; con: Set<string>; semanaIni: string; elegir: (f: string) => void }) {
  const [mes, setMes] = useState(hoy.slice(0, 7));
  const primero = mes + '-01', ini = lunes(primero);
  const celdas = Array.from({ length: 42 }, (_, i) => sumar(ini, i)).filter((f, i) => i < 35 || f.slice(0, 7) === mes);
  const mover = (n: number) => { const d = new Date(primero + 'T12:00:00'); d.setMonth(d.getMonth() + n); setMes(d.toISOString().slice(0, 7)); };
  const finSem = sumar(semanaIni, 6);
  return (
    <div className="gc-mes">
      <div className="gc-mes-t"><b>{diaTxt(primero, { month: 'long', year: 'numeric' })}</b><span><button onClick={() => mover(-1)} aria-label="Mes anterior">‹</button><button onClick={() => mover(1)} aria-label="Mes siguiente">›</button></span></div>
      <div className="gc-mes-g">{['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => <i key={d}>{d}</i>)}
        {celdas.map((f) => { const ok = con.has(f), enSem = f >= semanaIni && f <= finSem, fuera = f.slice(0, 7) !== mes;
          return <button key={f} disabled={!ok} onClick={() => elegir(f)} className={(ok ? 'si' : 'no') + (f === hoy ? ' hoy' : '') + (enSem && ok ? ' sem' : '') + (fuera ? ' fuera' : '') + (f < hoy || f > fin ? ' pasado' : '')}>{Number(f.slice(8))}</button>; })}
      </div>
    </div>);
}

function Marco({ titulo, children, ancho }: { titulo?: string; children: React.ReactNode; ancho?: boolean }) {
  return (
    <div className="ag-fondo"><style>{CSS}</style>
      <div className={'ag-c' + (ancho ? ' ancho' : '')}>{titulo && !ancho && <div className="ag-marca">{titulo}</div>}{children}</div>
    </div>);
}
const CSS = `.ag-fondo{min-height:100vh;background:#f6f7f9;padding:18px 12px;font-family:system-ui,Arial,sans-serif;color:#1f2937}
.ag-c{max-width:720px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:22px 18px}
.ag-marca{font-size:13px;color:#6b7280;margin-bottom:6px}.ag-c h1{font-family:system-ui,Arial,sans-serif;font-size:22px;margin:0 0 6px}.ag-c h2{font-size:17px;margin:18px 0 10px}
.ag-mut{color:#6b7280;font-size:14px}.ag-sem{display:flex;gap:8px;margin:14px 0}.ag-sem button{flex:1;padding:10px;border:1px solid #d1d5db;background:#fff;border-radius:8px;font-size:15px;cursor:pointer}
.ag-sem button.on{background:#1f2937;color:#fff;border-color:#1f2937}.ag-dias{display:flex;flex-direction:column;gap:10px}
.ag-dia{border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px}.ag-dia-t{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}
.ag-dia-t span{color:#6b7280;font-size:13px}.ag-horas{display:flex;flex-wrap:wrap;gap:8px}.ag-horas button{padding:9px 12px;border:1px solid #2f6fd6;color:#2f6fd6;background:#fff;border-radius:8px;font-size:15px;cursor:pointer;min-width:92px}
.ag-horas button:hover{background:#2f6fd6;color:#fff}.ag-sin{font-size:13px}.ag-caja{background:#f3f4f6;border-radius:8px;padding:12px 14px;margin:12px 0;font-size:15px;text-transform:none}
.ag-volver{border:0;background:none;color:#2f6fd6;font-size:14px;cursor:pointer;padding:0}
.ag-dos{display:flex;flex-direction:column;gap:10px}.ag-dos button{padding:14px;border:1px solid #d1d5db;background:#fff;border-radius:10px;font-size:16px;cursor:pointer;text-align:left}
.ag-dos button:hover{border-color:#2f6fd6}.ag-l{display:block;font-size:14px;font-weight:600;margin:12px 0 0}.ag-req{color:#b91c1c}
.ag-l input,.ag-l select,.ag-l textarea{display:block;width:100%;box-sizing:border-box;margin-top:5px;padding:11px 12px;border:1px solid #d1d5db;border-radius:8px;font:inherit;font-weight:400;font-size:16px;background:#fff}
.ag-l textarea{min-height:80px}.ag-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ag-chk{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;margin:16px 0 6px;color:#374151}
.ag-chk input{margin-top:3px;width:18px;height:18px;flex:none}.ag-btn{display:block;width:100%;box-sizing:border-box;text-align:center;margin-top:14px;padding:14px;background:#1f6f43;color:#fff;border:0;border-radius:10px;font-size:17px;font-weight:600;cursor:pointer;text-decoration:none}
.ag-btn:disabled{opacity:.6}.ag-err{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:10px 12px;border-radius:8px;margin-top:12px;font-size:14px}
.ag-trampa{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}.ag-link{word-break:break-all;color:#374151}
@media(min-width:640px){.ag-c{padding:28px}}
.ag-c.ancho{max-width:1180px}.gc-cab{display:grid;grid-template-columns:minmax(220px,300px) 1fr;gap:28px;padding-bottom:18px;border-bottom:1px solid #e5e7eb}
.gc-nombre{font-size:22px;font-weight:600;margin-bottom:12px;color:#1f2937}.gc-dato{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:#374151;margin:8px 0}.gc-dato svg{flex:none;color:#4b5563;margin-top:1px}.gc-dato small{color:#6b7280;font-size:12.5px}.gc-mapa{display:block;color:#1a56db;font-size:12.5px;text-decoration:none;margin-top:2px}.gc-mapa:hover{text-decoration:underline}
.gc-tit{font-size:20px;color:#1f2937;margin-bottom:8px}.gc-info p{font-size:13.5px;line-height:1.55;color:#374151;margin:0;white-space:pre-line}
.gc-barra{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px;margin:18px 0 12px}.gc-barra span{font-size:17px;color:#1f2937}.gc-barra small{color:#4b5563;font-size:13px}
.gc-cuerpo{display:grid;grid-template-columns:230px 1fr;gap:22px;align-items:start}
.gc-mes-t{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:14px}.gc-mes-t b{font-weight:600}.gc-mes-t b::first-letter{text-transform:uppercase}
.gc-mes-t button{border:0;background:none;font-size:20px;color:#4b5563;cursor:pointer;padding:0 6px}
.gc-mes-g{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}.gc-mes-g i{font-style:normal;font-size:11px;color:#6b7280;padding:4px 0}
.gc-mes-g button{border:0;width:28px;height:28px;margin:0 auto;border-radius:50%;font-size:12px;background:none;color:#9ca3af;text-decoration:line-through;cursor:default}
.gc-mes-g button.si{background:#dbe7fb;color:#1d4ed8;text-decoration:none;cursor:pointer;font-weight:600}.gc-mes-g button.si.sem{background:#bcd3f7}
.gc-mes-g button.hoy{outline:2px solid #1a56db}.gc-mes-g button.fuera{opacity:.45}.gc-mes-g button.pasado{text-decoration:line-through}
.gc-semana{display:flex;align-items:flex-start;gap:6px;min-width:0}.gc-flecha{border:0;background:none;font-size:26px;line-height:1;color:#374151;cursor:pointer;padding:8px 4px}.gc-flecha:disabled{opacity:.2;cursor:default}
.gc-cols{flex:1;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px;min-width:0}.gc-col{display:flex;flex-direction:column;gap:9px;align-items:stretch}
.gc-fecha{text-align:center;margin-bottom:6px;height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center}.gc-fecha small{font-size:11px;color:#4b5563;letter-spacing:.03em}.gc-fecha b{font-size:22px;font-weight:500;color:#1f2937}
.gc-fecha.hoy{background:#1a56db;border-radius:50%;width:54px;height:54px;margin:2px auto 8px;color:#fff}.gc-fecha.hoy small,.gc-fecha.hoy b{color:#fff}
.gc-hora{border:1px solid #9ca3af;background:#fff;color:#1a56db;border-radius:22px;padding:9px 4px;font-size:14px;font-weight:500;cursor:pointer;white-space:nowrap}.gc-hora:hover{background:#eef4fe;border-color:#1a56db}
.gc-vacio{text-align:center;color:#c0c4cc;padding:9px 0;font-size:14px}.gc-col.cerrado .gc-fecha{opacity:.5}.gc-nota{margin-top:14px}
@media(max-width:900px){.gc-cab,.gc-cuerpo{grid-template-columns:1fr;gap:14px}.gc-mes{display:none}.gc-cols{grid-template-columns:1fr;gap:14px}
.gc-col{border:1px solid #e5e7eb;border-radius:10px;padding:10px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.gc-col.cerrado,.gc-col.sin{display:none}
.gc-fecha{grid-column:1/-1;flex-direction:row;gap:8px;height:auto;justify-content:flex-start;margin:0}.gc-fecha.hoy{width:auto;height:auto;border-radius:8px;padding:4px 10px;margin:0}.gc-vacio{display:none}}`;
