'use client';
import { use, useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/supabase/config';
import { SERVICIOS } from '@/lib/opciones';

/* Agenda en línea (dic 2026): el cliente escoge día y hora (esta semana y la siguiente) y deja sus datos.
   Los clientes nuevos llenan una ficha corta y al final reciben el enlace a su anamnesis. Todo lo valida el SQL 30. */
type Cfg = { ok: boolean; msg?: string; consultorio: string; hoy: string; fin: string; ahora: string; dias: number[]; desde: string; hasta: string; duracion: number; anticip: number; ocupados: { f: string; i: string; h: string }[] };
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
    <Marco titulo={cfg.consultorio}>
      {!sel ? (<>
        <h1>Agende su cita</h1>
        <p className="ag-mut">Escoja el día y la hora que le acomoden. Cada cita dura {cfg.duracion} minutos.</p>
        <div className="ag-sem">
          <button className={semana === 0 ? 'on' : ''} onClick={() => setSemana(0)}>Esta semana</button>
          <button className={semana === 1 ? 'on' : ''} onClick={() => setSemana(1)}>Semana siguiente</button>
        </div>
        <div className="ag-dias">
          {dias.filter((x) => cfg.dias.includes(new Date(x.f + 'T12:00:00').getDay() || 7)).map((x) => (
            <div key={x.f} className="ag-dia">
              <div className="ag-dia-t"><b>{diaTxt(x.f, { weekday: 'long' })}</b><span>{diaTxt(x.f, { day: 'numeric', month: 'short' })}</span></div>
              {x.horas.length ? <div className="ag-horas">{x.horas.map((h) => <button key={h} onClick={() => { setSel({ f: x.f, h }); setMsg(''); window.scrollTo({ top: 0 }); }}>{h12(h)}</button>)}</div>
                : <div className="ag-mut ag-sin">{x.f < cfg.hoy ? '—' : 'Sin horarios'}</div>}
            </div>))}
        </div>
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

function Marco({ titulo, children }: { titulo?: string; children: React.ReactNode }) {
  return (
    <div className="ag-fondo"><style>{CSS}</style>
      <div className="ag-c">{titulo && <div className="ag-marca">{titulo}</div>}{children}</div>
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
@media(min-width:640px){.ag-c{padding:28px}}`;
