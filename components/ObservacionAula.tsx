'use client';
import { useEffect, useRef, useState } from 'react';

const N = 30;   // 30 intervalos de 30 segundos = 15 minutos
const CONDUCTAS = [
  'Se levanta de su lugar', 'Habla sin turno o interrumpe', 'Se distrae con lo que pasa alrededor', 'Tarda en iniciar la tarea',
  'No termina la tarea', 'Pide que le repitan la consigna', 'Juega con objetos', 'Molesta a compañeros', 'Parece desconectado o «soñando»',
];
type Marca = '' | 'si' | 'no';

/** Observación en el aula (15 min) para orientadores y maestros: se envía al psicólogo como retroalimentación */
export default function ObservacionAula({ nombre, enviar, cerrar }: { nombre: string; enviar: (texto: string) => Promise<boolean>; cerrar: () => void }) {
  const [al, setAl] = useState<Marca[]>(Array(N).fill(''));
  const [co, setCo] = useState<Marca[]>(Array(N).fill(''));
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const [hora, setHora] = useState(''); const [actividad, setActividad] = useState('Trabajo individual');
  const [cond, setCond] = useState<string[]>([]); const [ajustes, setAjustes] = useState('');
  const [t, setT] = useState(-1);   // segundos desde «Iniciar»; -1 = detenido
  const actual = t < 0 ? -1 : Math.floor(t / 30), seg = t < 0 ? 30 : 30 - (t % 30);
  const [err, setErr] = useState(''); const [ocupado, setOcupado] = useState(false);
  const reloj = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (reloj.current) clearInterval(reloj.current); }, []);
  useEffect(() => {
    if (t >= N * 30 && reloj.current) { clearInterval(reloj.current); reloj.current = null; setT(-1); }
    else if (t > 0 && t % 30 === 0) { try { navigator.vibrate?.(150); } catch { /* */ } }
  }, [t]);
  function iniciar() {
    if (reloj.current) { clearInterval(reloj.current); reloj.current = null; setT(-1); return; }
    setT(0);
    reloj.current = setInterval(() => setT((x) => (x < 0 ? x : x + 1)), 1000);
  }
  const marcar = (quien: 'al' | 'co', i: number) => {
    const set = quien === 'al' ? setAl : setCo;
    set((v) => v.map((x, j) => (j === i ? (x === '' ? 'si' : x === 'si' ? 'no' : '') : x)));
  };
  const pct = (v: Marca[]) => { const r = v.filter((x) => x); return r.length ? Math.round((r.filter((x) => x === 'si').length / r.length) * 100) : null; };
  const pa = pct(al), pc = pct(co), nAl = al.filter((x) => x).length, nCo = co.filter((x) => x).length;

  async function mandar() {
    setErr('');
    if (nAl < 10 || nCo < 10) { setErr('Marque al menos 10 intervalos del alumno y 10 del compañero (5 minutos).'); return; }
    const cad = (v: Marca[]) => v.map((x) => (x === 'si' ? '1' : x === 'no' ? '0' : '·')).join('');
    const texto = ['[OBSERVACIÓN EN EL AULA]',
      `Fecha: ${fecha} · Hora o materia: ${hora || '—'} · Actividad: ${actividad}`,
      `En la tarea: alumno ${pa}% (${al.filter((x) => x === 'si').length} de ${nAl}) · compañero ${pc}% (${co.filter((x) => x === 'si').length} de ${nCo})`,
      `Conductas observadas: ${cond.length ? cond.join(', ') : 'ninguna de la lista'}`,
      `Consignas que entiende y ajustes que funcionan: ${ajustes.trim() || '—'}`,
      `Intervalos alumno: ${cad(al)} · compañero: ${cad(co)}`].join('\n');
    setOcupado(true); const ok = await enviar(texto); setOcupado(false);
    if (ok) cerrar();
  }

  const celda = (m: Marca, on: boolean) => ({ width: 34, height: 30, borderRadius: 6, border: on ? '2px solid #0369a1' : '1px solid #cbd5e1', cursor: 'pointer', fontWeight: 700,
    background: m === 'si' ? '#dcfce7' : m === 'no' ? '#fee2e2' : '#fff', color: m === 'si' ? '#15803d' : m === 'no' ? '#b42318' : '#94a3b8' });

  return (
    <div className="esc-form" style={{ marginTop: 12 }}>
      <h3 style={{ marginTop: 0 }}>🔎 Observación en el aula · {nombre}</h3>
      <p className="mutado" style={{ marginTop: 0 }}>15 minutos, a la hora en que más le cuesta. Cada 30 segundos mire al alumno y a <b>un compañero cualquiera</b> (sin anotar su nombre) y marque si están trabajando en la tarea: un toque = ✓ en la tarea, dos toques = ✗ fuera de la tarea. Con «Iniciar» el recuadro avanza solo cada 30 segundos.</p>
      <div className="buscador" style={{ gap: 8, flexWrap: 'wrap', margin: '0 0 10px' }}>
        <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} style={{ width: 150 }} />
        <input placeholder="Hora o materia" value={hora} onChange={(e) => setHora(e.target.value)} style={{ width: 170 }} />
        <select value={actividad} onChange={(e) => setActividad(e.target.value)} style={{ width: 'auto' }}>
          {['Trabajo individual', 'Exposición del maestro', 'Trabajo en equipo', 'Examen', 'Otra'].map((a) => <option key={a}>{a}</option>)}
        </select>
        <button type="button" className="boton chico" onClick={iniciar}>{actual >= 0 ? `⏸ Detener (${seg}s)` : '▶ Iniciar'}</button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'separate', borderSpacing: 3 }}><tbody>
          {(['al', 'co'] as const).map((q) => (
            <tr key={q}><td style={{ paddingRight: 8, whiteSpace: 'nowrap' }}><b>{q === 'al' ? 'Alumno' : 'Compañero'}</b></td>
              {(q === 'al' ? al : co).map((m, i) => (
                <td key={i}><button type="button" title={`Intervalo ${i + 1} (min ${Math.floor(i / 2)}:${i % 2 ? '30' : '00'})`} style={celda(m, i === actual)} onClick={() => marcar(q, i)}>{m === 'si' ? '✓' : m === 'no' ? '✗' : i + 1}</button></td>
              ))}</tr>
          ))}
        </tbody></table>
      </div>
      <p style={{ margin: '6px 0 10px' }}><b>En la tarea:</b> alumno {pa === null ? '—' : pa + '%'} · compañero {pc === null ? '—' : pc + '%'}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', fontSize: 14, marginBottom: 8 }}>
        {CONDUCTAS.map((c) => (
          <label key={c} style={{ display: 'flex', gap: 4, alignItems: 'center', fontWeight: 400 }}>
            <input type="checkbox" style={{ width: 'auto' }} checked={cond.includes(c)} onChange={(e) => setCond((x) => (e.target.checked ? [...x, c] : x.filter((y) => y !== c)))} />{c}
          </label>
        ))}
      </div>
      <textarea rows={3} value={ajustes} onChange={(e) => setAjustes(e.target.value)} maxLength={1500} placeholder="¿Qué consignas entiende? ¿Qué le funciona (sentarlo adelante, instrucciones cortas, recordatorios…)?" />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <button className="boton chico" disabled={ocupado} onClick={mandar}>{ocupado ? 'Enviando…' : '📨 Enviar observación al psicólogo'}</button>
        <button className="boton sec chico" type="button" onClick={cerrar}>Cancelar</button>
        {err && <span className="error">{err}</span>}
      </div>
    </div>
  );
}
