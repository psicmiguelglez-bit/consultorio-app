'use client';
import { useEffect, useState } from 'react';
import { Link2, Copy, MessageCircle, RefreshCw } from 'lucide-react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio } from '@/lib/consultorio';
import { cons } from '@/lib/marca';

/* Configuración del link de «Agenda en línea» (solo administrador). Se guarda en ajustes → 'agenda_publica'. */
type Cfg = { activo: boolean; token: string; dias: number[]; desde: string; hasta: string; duracion: number; anticip: number; anamnesis: boolean; titulo?: string; direccion?: string; descripcion?: string };
const DIAS = [['1', 'L'], ['2', 'M'], ['3', 'Mi'], ['4', 'J'], ['5', 'V'], ['6', 'S'], ['7', 'D']];
const nuevoToken = () => { const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join(''); };
const BASE: Cfg = { activo: false, token: '', dias: [1, 2, 3, 4, 5], desde: '09:00', hasta: '19:00', duracion: 60, anticip: 12, anamnesis: true };

export default function AgendaEnLineaConfig({ etiqueta = 'Agenda en línea', clase = 'boton sec chico' }: { etiqueta?: string; clase?: string }) {
  const [admin, setAdmin] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const [c, setC] = useState<Cfg>(BASE);
  const [cid, setCid] = useState('');
  const [msg, setMsg] = useState('');
  const [guardado, setGuardado] = useState(false);
  useEffect(() => { miConsultorio().then((m) => { setAdmin(m.rol === 'admin'); setCid(m.consultorio_id); }).catch(() => {}); }, []);
  const abrir = async () => {
    setAbierto(true); setMsg('');
    const { data } = await crearClienteNavegador().from('ajustes').select('valor').eq('consultorio_id', cid).eq('clave', 'agenda_publica').maybeSingle();
    const v = { ...BASE, ...((data?.valor as Partial<Cfg>) || {}) };
    // Si aún no los escribe, se proponen los datos del consultorio (Configuración → datos del consultorio)
    const k = cons();
    if (!v.titulo && k.responsable) v.titulo = k.responsable;
    if (!v.direccion && k.domicilio) v.direccion = k.domicilio;
    setC(v);
  };
  const guardar = async (n: Cfg) => {
    const v = { ...n, token: n.token || nuevoToken() };
    const { error } = await crearClienteNavegador().from('ajustes').upsert({ consultorio_id: cid, clave: 'agenda_publica', valor: v, actualizado: new Date().toISOString() });
    if (error) { setMsg('No se pudo guardar: ' + error.message); return; }
    setC(v); setMsg('Guardado.'); setGuardado(true);
  };
  const link = c.token ? location.origin + '/agendar/' + c.token : '';
  const horas = Array.from({ length: 29 }, (_, i) => String(7 + Math.floor(i / 2)).padStart(2, '0') + (i % 2 ? ':30' : ':00'));
  return (<>
    <button className={clase} onClick={abrir} title="Link para que los clientes nuevos agenden solos"><Link2 size={15} style={{ verticalAlign: -3 }} /> {etiqueta}</button>
    {abierto && (
      <div className="modal-fondo" onClick={() => setAbierto(false)}>
        <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520 }}>
          <div className="fila-titulo" style={{ marginBottom: 6 }}><h2 style={{ margin: 0, fontSize: 18 }}>{admin ? 'Agenda en línea' : 'Link para cliente nuevo'}</h2><button className="boton sec chico" onClick={() => setAbierto(false)}>✕</button></div>
          <p className="mutado">El cliente ve los horarios libres de esta semana y la siguiente, escoge uno y deja sus datos. La cita queda firme en la Agenda. A los nuevos se les crea su expediente y se les da el enlace a su anamnesis.</p>
          {!admin && !c.activo && <div className="aviso">El administrador todavía no ha activado la agenda en línea.</div>}
          {admin && <>
          <label className="ag-cfg-sw"><input type="checkbox" checked={c.activo} onChange={(e) => guardar({ ...c, activo: e.target.checked })} /> <b>{c.activo ? 'Link activo' : 'Link apagado'}</b></label>
          <label>Días de atención</label>
          <div style={{ display: 'flex', gap: 6 }}>{DIAS.map(([n, t]) => { const k = Number(n), on = c.dias.includes(k); return <button key={n} className={'chip' + (on ? ' on' : '')} onClick={() => setC({ ...c, dias: on ? c.dias.filter((x) => x !== k) : [...c.dias, k].sort() })}>{t}</button>; })}</div>
          <div className="rejilla" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
            <div><label>Desde</label><select value={c.desde} onChange={(e) => setC({ ...c, desde: e.target.value })}>{horas.map((h) => <option key={h}>{h}</option>)}</select></div>
            <div><label>Hasta</label><select value={c.hasta} onChange={(e) => setC({ ...c, hasta: e.target.value })}>{horas.map((h) => <option key={h}>{h}</option>)}</select></div>
            <div><label>Duración de cada cita</label><select value={c.duracion} onChange={(e) => setC({ ...c, duracion: Number(e.target.value) })}>{[30, 45, 50, 60, 90, 120].map((m) => <option key={m} value={m}>{m} minutos</option>)}</select></div>
            <div><label>Agendar con anticipación de</label><select value={c.anticip} onChange={(e) => setC({ ...c, anticip: Number(e.target.value) })}>{[2, 4, 12, 24, 48].map((h) => <option key={h} value={h}>{h} horas</option>)}</select></div>
          </div>
          <label>Nombre que verá el cliente</label>
          <input value={c.titulo || ''} placeholder="Ej.: Psic. Miguel González" onChange={(e) => setC({ ...c, titulo: e.target.value })} />
          <label>Dirección</label>
          <input value={c.direccion || ''} placeholder="Calle, número, colonia, ciudad" onChange={(e) => setC({ ...c, direccion: e.target.value })} />
          <label>Información para el cliente</label>
          <textarea value={c.descripcion || ''} maxLength={800} placeholder="Qué ofrece, costo de la consulta, formas de pago, qué traer…" onChange={(e) => setC({ ...c, descripcion: e.target.value })} />
          <label className="ag-cfg-sw"><input type="checkbox" checked={c.anamnesis} onChange={(e) => setC({ ...c, anamnesis: e.target.checked })} /> A los clientes nuevos darles su anamnesis al terminar</label>
          <button className="boton" onClick={() => guardar(c)}>Guardar horario</button>
          </>}
          {msg && <p className="mutado" style={{ marginTop: 8 }}>{msg}</p>}
          {guardado && (<div className="ag-cfg-guia">
            <b>¿Qué es este link y qué hago con él?</b>
            <ol>
              <li><b>Es su agenda abierta para clientes nuevos.</b> Quien lo abra ve los horarios libres de esta semana y la siguiente, como en Google Calendar, y solo puede escoger los que usted tiene disponibles.</li>
              <li><b>Mándelo</b> por WhatsApp a la persona que le pide cita (botón «Mandar por WhatsApp»), o cópielo para ponerlo en Facebook o en su página.</li>
              <li><b>El cliente escoge día y hora</b>, dice si es la primera vez que viene y llena sus datos. Si es nuevo, al terminar se le abre su <b>anamnesis</b> para llenarla antes de la cita.</li>
              <li><b>La cita aparece sola en su Agenda</b>, ya confirmada. Si es nuevo, también se crea su expediente con su ID; usted solo le asigna el psicólogo.</li>
              <li>Un día antes, mándele su recordatorio desde el panel <b>Recordatorios</b>.</li>
            </ol>
            <p className="mutado">{c.activo ? 'El link está activo.' : 'Ojo: el link está apagado. Márquelo como activo para que funcione.'} Si alguna vez quiere que deje de funcionar, apáguelo o pida un «Link nuevo».</p>
          </div>)}
          {link && (admin || c.activo) && (<div className="seccion" style={{ marginTop: 14 }}>
            <b>Su link</b><div style={{ wordBreak: 'break-all', fontSize: 13, margin: '6px 0 10px' }}>{link}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="boton sec chico" onClick={() => { navigator.clipboard.writeText(link); setMsg('Link copiado.'); }}><Copy size={14} style={{ verticalAlign: -2 }} /> Copiar</button>
              <a className="boton sec chico" target="_blank" rel="noreferrer" href={'https://wa.me/?text=' + encodeURIComponent('Para agendar su cita, escoja aquí el día y la hora que le acomoden: ' + link)}><MessageCircle size={14} style={{ verticalAlign: -2 }} /> Mandar por WhatsApp</a>
              {admin && <button className="boton sec chico" onClick={() => { if (confirm('¿Hacer un link nuevo? El anterior dejará de funcionar.')) guardar({ ...c, token: nuevoToken() }); }}><RefreshCw size={14} style={{ verticalAlign: -2 }} /> Link nuevo</button>}
            </div></div>)}
        </div>
      </div>)}
  </>);
}
