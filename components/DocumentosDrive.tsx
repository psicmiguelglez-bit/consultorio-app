'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { hoyISO, fechaCorta } from '@/lib/opciones';
import { abrirCarpeta, subirArchivo, nombreArchivo, mensajeDrive, estadoDrive, urlConectar, type EstadoDrive } from '@/lib/drive';

type Doc = { id: string; nombre: string; tipo: string | null; url: string | null; creado_en: string };
const TIPOS = ['Prueba', 'Consentimiento', 'Estudio externo', 'Reporte escolar', 'Informe', 'Otro'];

/** Tarjeta «Expediente en Drive»: carpeta del paciente, subir PDF y lista de documentos */
export default function DocumentosDrive({ pacienteId }: { pacienteId: string }) {
  const [est, setEst] = useState<EstadoDrive | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [tipo, setTipo] = useState('Prueba');
  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState(hoyISO());
  const [archivo, setArchivo] = useState<File | null>(null);
  const [msg, setMsg] = useState<{ t: string; ok?: boolean } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [arrastre, setArrastre] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const cargar = useCallback(async () => {
    const { data } = await crearClienteNavegador().from('documentos_drive').select('id, nombre, tipo, url, creado_en').eq('paciente_id', pacienteId).order('creado_en', { ascending: false });
    setDocs((data as Doc[]) || []);
  }, [pacienteId]);
  useEffect(() => { estadoDrive().then(setEst); cargar(); }, [cargar]);

  function elegir(f?: File | null) {
    if (!f) return;
    setArchivo(f);
    if (!nombre) setNombre(f.name.replace(/\.[^.]+$/, '').slice(0, 60));
    setMsg(null);
  }
  async function subir() {
    if (!archivo) { setMsg({ t: 'Elija o arrastre el archivo.' }); return; }
    if (!nombre.trim()) { setMsg({ t: 'Escriba el nombre (ej. WISC-IV).' }); return; }
    setOcupado(true); setMsg({ t: 'Subiendo a su Drive…' });
    try {
      const ext = (archivo.name.split('.').pop() || 'pdf').toLowerCase();
      await subirArchivo(pacienteId, archivo, nombreArchivo(fecha, tipo, nombre, ext), tipo);
      setMsg({ t: 'Guardado en su Drive.', ok: true });
      setArchivo(null); setNombre(''); if (input.current) input.current.value = '';
      cargar();
    } catch (e) { setMsg({ t: mensajeDrive(e) }); } finally { setOcupado(false); }
  }
  async function carpeta() {
    setMsg(null);
    try { await abrirCarpeta(pacienteId); } catch (e) { setMsg({ t: mensajeDrive(e) }); }
  }

  const listo = est?.configurado && est.conectado;
  return (
    <div className="info-card">
      <h4 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>📁 Expediente en Drive</span>
        {listo && <button className="table-btn" onClick={carpeta}>Abrir carpeta</button>}
      </h4>
      {!est ? <p className="mutado">Revisando…</p> : !listo ? (
        <p className="mutado" style={{ margin: 0 }}>
          {est.faltaSQL ? 'Falta ejecutar en Supabase «8 google drive.sql».' : !est.configurado ? 'Falta terminar la configuración de Google en Netlify.' : <>Guarde los PDF de este paciente en su propio Google Drive. <a href={urlConectar()}>Conectar mi Drive</a></>}
        </p>
      ) : (
        <>
          <div className={'drive-drop' + (arrastre ? ' sobre' : '')}
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setArrastre(true); }} onDragLeave={() => setArrastre(false)}
            onDrop={(e) => { e.preventDefault(); setArrastre(false); elegir(e.dataTransfer.files?.[0]); }}>
            {archivo ? <>📄 <b>{archivo.name}</b> <span className="mutado">({Math.round(archivo.size / 1024)} KB)</span></> : <>Arrastre aquí el PDF de la prueba<br /><span className="mutado">o haga clic para elegirlo</span></>}
            <input ref={input} type="file" accept=".pdf,image/*,.doc,.docx,.xls,.xlsx" hidden onChange={(e) => elegir(e.target.files?.[0])} />
          </div>
          {archivo && (
            <div className="rejilla" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div><label>Tipo</label><select value={tipo} onChange={(e) => setTipo(e.target.value)}>{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></div>
              <div><label>Fecha</label><input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></div>
              <div className="ancho"><label>Nombre</label><input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. WISC-IV, BANFE-2, BRIEF-2…" /></div>
              <div className="ancho mutado" style={{ fontSize: 12 }}>Se guardará como: <b>{nombreArchivo(fecha, tipo, nombre || '…', (archivo.name.split('.').pop() || 'pdf').toLowerCase())}</b></div>
            </div>
          )}
          {archivo && <button className="boton chico" style={{ marginTop: 10, width: '100%' }} disabled={ocupado} onClick={subir}>{ocupado ? '⏳ Subiendo…' : '⬆ Guardar en mi Drive'}</button>}
          {docs.length > 0 && (
            <div className="drive-lista">
              {docs.slice(0, 8).map((d) => (
                <a key={d.id} href={d.url || '#'} target="_blank" rel="noreferrer" title={'Subido ' + fechaCorta(d.creado_en.slice(0, 10))}>📄 {d.nombre}</a>
              ))}
              {docs.length > 8 && <button className="table-btn" onClick={carpeta}>Ver los {docs.length} en la carpeta →</button>}
            </div>
          )}
        </>
      )}
      {msg && <p style={{ fontSize: 12.5, margin: '8px 0 0', color: msg.ok ? 'var(--success)' : 'var(--danger)' }}>{msg.ok ? '✅ ' : ''}{msg.t}</p>}
    </div>
  );
}
