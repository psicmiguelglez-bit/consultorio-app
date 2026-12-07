'use client';
import { useEffect, useRef, useState } from 'react';
import { miConsultorio, anotarBitacora, type Miembro } from '@/lib/consultorio';
import { leerXlsx, revisar, importar, type Libro, type Plan, type Resultado } from '@/lib/importar';
import { presentacionActiva } from '@/lib/presentacion';

export default function Respaldo() {
  const [yo, setYo] = useState<Miembro | null>(null);
  useEffect(() => { miConsultorio().then(setYo).catch(() => {}); }, []);
  if (!yo) return <p className="mutado">Cargando…</p>;
  if (yo.rol !== 'admin') return <p className="aviso">Solo el administrador puede hacer respaldos e importaciones.</p>;
  return (
    <>
      <div className="page-header"><div><h2>💾 Respaldo e importación</h2><p>Guardar una copia completa en su Google Drive y traer los datos del sistema anterior</p></div></div>
      <CopiaDrive />
      <Importar yo={yo} />
    </>
  );
}

function CopiaDrive() {
  const [estado, setEstado] = useState<'' | 'haciendo' | 'listo' | 'error'>('');
  const [msg, setMsg] = useState('');
  const [url, setUrl] = useState('');
  async function hacer() {
    if (presentacionActiva()) { setEstado('error'); setMsg('Modo presentación activo: quítelo para respaldar.'); return; }
    setEstado('haciendo'); setMsg(''); setUrl('');
    const w = window.open('about:blank', '_blank');
    try {
      const r = await fetch('/api/drive/respaldo', { method: 'POST' });
      const j = await r.json().catch(() => ({ error: 'Respuesta inválida del servidor' }));
      if (!r.ok) throw new Error(j.error || 'No se pudo respaldar');
      const total = Object.values(j.conteo as Record<string, number>).reduce((a, b) => a + b, 0);
      setEstado('listo'); setUrl(j.url);
      setMsg(`Respaldo guardado: ${total.toLocaleString('es-MX')} registros (${(j.conteo.pacientes || 0)} pacientes, ${(j.conteo.citas || 0)} citas, ${(j.conteo.notas_sesion || 0)} notas).` + (j.recortadas ? ` ${j.recortadas} celdas muy largas quedaron completas solo en el archivo .json.` : ''));
      try { localStorage.setItem('ultimo_respaldo', new Date().toISOString()); } catch { /* */ }
      if (w) w.location.href = j.url; else window.open(j.url, '_blank');
    } catch (e) { try { w?.close(); } catch { /* */ } setEstado('error'); setMsg((e as Error).message); }
  }
  let ultimo = ''; try { const u = localStorage.getItem('ultimo_respaldo'); if (u) ultimo = new Date(u).toLocaleString('es-MX', { dateStyle: 'long', timeStyle: 'short' }); } catch { /* */ }
  return (
    <div className="card" style={{ marginBottom: 16 }}><div className="card-body">
      <h3 style={{ marginTop: 0 }}>Respaldo a Google Drive</h3>
      <p style={{ marginTop: 0 }}>Guarda <b>todo</b> el consultorio (pacientes, citas, notas, pagos, altas, historial, Ruta…) en su Drive, carpeta <b>«Expedientes · Aquí y Ahora / Respaldos»</b>:</p>
      <ul style={{ marginTop: 0 }}>
        <li>una <b>hoja de Google</b> con una pestaña por tabla, para consultarla como su hoja actual;</li>
        <li>un archivo <b>.json</b> idéntico y completo, que sirve para restaurar.</li>
      </ul>
      <button className="boton" onClick={hacer} disabled={estado === 'haciendo'}>{estado === 'haciendo' ? '⏳ Respaldando… (puede tardar un minuto)' : '💾 Hacer respaldo ahora'}</button>
      {ultimo && estado !== 'listo' && <span className="mutado" style={{ marginLeft: 10, fontSize: 13 }}>Último respaldo desde esta computadora: {ultimo}</span>}
      {msg && <div className={estado === 'listo' ? 'ok-msg' : 'error'} style={{ marginTop: 10 }}>{estado === 'listo' ? '✅ ' : ''}{msg} {url && <a href={url} target="_blank" rel="noreferrer">Abrir la hoja</a>}</div>}
      <p className="mutado" style={{ fontSize: 12.5, marginBottom: 0 }}>Recomendación: un respaldo cada viernes y antes de cualquier cambio grande (por ejemplo, antes de importar).</p>
    </div></div>
  );
}

const ORDEN = ['Pacientes', 'Citas', 'Notas', 'Pagos', 'Historial clínico', 'Altas', 'Ruta · casos', 'Ruta · sesiones', 'Ruta · puntajes', 'Ruta · escalas', 'Ruta · eventos', 'Ruta · módulos'];

function Importar({ yo }: { yo: Miembro }) {
  const [libro, setLibro] = useState<Libro | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [nombre, setNombre] = useState('');
  const [leyendo, setLeyendo] = useState(false);
  const [avance, setAvance] = useState('');
  const [res, setRes] = useState<Resultado | null>(null);
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);
  const archivo = useRef<HTMLInputElement>(null);

  async function elegir(f: File | undefined) {
    if (!f) return;
    setError(''); setRes(null); setPlan(null); setLibro(null); setListo(false);
    if (!/\.xlsx$/i.test(f.name)) { setError('Descargue su hoja como Excel (.xlsx): en Google Sheets, Archivo → Descargar → Microsoft Excel.'); return; }
    setLeyendo(true); setNombre(f.name);
    try { const L = await leerXlsx(f); setLibro(L); setPlan(revisar(L)); }
    catch (e) { setError('No se pudo leer el archivo: ' + (e as Error).message); }
    finally { setLeyendo(false); }
  }
  async function correr() {
    if (!libro || !plan) return;
    if (!plan.pacientes) { setError('El archivo no tiene la hoja PACIENTES_MAESTRO con pacientes.'); return; }
    if (!confirm(`Se importarán ${plan.pacientes} pacientes con sus citas, notas, pagos, altas, historial y Ruta. Lo que ya exista no se duplica. ¿Continuar?`)) return;
    setError(''); setRes(null);
    try {
      const r = await importar(libro, yo.consultorio_id, setAvance);
      setRes(r); setListo(true);
      await anotarBitacora('IMPORTAR', 'varias', nombre, ORDEN.filter((k) => r[k]).map((k) => `${k}: ${r[k].nuevos}`).join(' · '));
    } catch (e) { setError((e as Error).message); }
    finally { setAvance(''); }
  }
  return (
    <div className="card"><div className="card-body">
      <h3 style={{ marginTop: 0 }}>Importar del sistema anterior</h3>
      <ol style={{ marginTop: 0, paddingLeft: 20 }}>
        <li><b>Primero haga un respaldo</b> con el botón de arriba (por si acaso).</li>
        <li>Abra su hoja de Google del sistema anterior → <b>Archivo → Descargar → Microsoft Excel (.xlsx)</b>.</li>
        <li>Suba aquí ese archivo. Primero verá lo que trae y nada se guarda hasta que presione «Importar».</li>
      </ol>
      <div className="drive-drop" onClick={() => !avance && archivo.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); elegir(e.dataTransfer.files[0]); }}>
        <input ref={archivo} type="file" accept=".xlsx" hidden onChange={(e) => { elegir(e.target.files?.[0]); e.target.value = ''; }} />
        {leyendo ? '⏳ Leyendo el archivo…' : nombre ? <>📄 <b>{nombre}</b> · clic para elegir otro</> : <>📤 <b>Arrastre aquí el .xlsx</b> de su sistema anterior o haga clic para elegirlo</>}
      </div>
      {error && <p className="error">{error}</p>}
      {plan && !listo && (
        <div style={{ marginTop: 14 }}>
          <div className="imp-resumen">
            {[['👤 Pacientes', plan.pacientes], ['📅 Citas', plan.citas], ['📝 Notas', plan.notas], ['💰 Pagos', plan.pagos], ['📋 Historiales', plan.historial], ['🏁 Altas', plan.altas], ['🧭 Casos de la Ruta', plan.casos]].map(([t, v]) => (
              <div key={t as string}><b>{(v as number).toLocaleString('es-MX')}</b><span>{t}</span></div>
            ))}
          </div>
          <details style={{ marginTop: 8 }}><summary className="mutado" style={{ cursor: 'pointer' }}>Hojas encontradas en el archivo ({plan.hojas.length})</summary>
            <div style={{ fontSize: 13, columns: 2, marginTop: 6 }}>{plan.hojas.map((h) => <div key={h.nombre}>{h.usa ? '✅' : '·'} {h.nombre} <span className="mutado">({h.filas})</span></div>)}</div>
            <p className="mutado" style={{ fontSize: 12 }}>✅ = se importa. Las demás (confirmaciones, adeudos calculados, bitácora del sistema anterior…) no hacen falta.</p>
          </details>
          <button className="boton" style={{ marginTop: 12 }} disabled={!!avance} onClick={correr}>{avance ? '⏳ ' + avance : '⬇️ Importar a la plataforma'}</button>
        </div>
      )}
      {res && (
        <div style={{ marginTop: 14 }}>
          <div className="ok-msg">✅ Importación terminada. Si vuelve a subir el mismo archivo, solo entra lo que falte.</div>
          <table className="data-table" style={{ marginTop: 10 }}>
            <thead><tr><th>Qué</th><th>Nuevos</th><th>Ya estaban</th><th>Con problema</th></tr></thead>
            <tbody>{ORDEN.filter((k) => res[k]).map((k) => (
              <tr key={k}><td><b>{k}</b></td><td>{res[k].nuevos}</td><td>{res[k].ya}</td><td>{res[k].errores.length ? <details><summary style={{ cursor: 'pointer', color: '#b91c1c' }}>{res[k].errores.length}</summary><div style={{ fontSize: 12 }}>{res[k].errores.map((e, i) => <div key={i}>{e}</div>)}</div></details> : '—'}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div></div>
  );
}
