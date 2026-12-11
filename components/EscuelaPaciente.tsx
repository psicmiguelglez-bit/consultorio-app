'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { fechaCorta } from '@/lib/opciones';
import PestanasPacientes from './PestanasPacientes';

type Pac = { id: string; codigo: string; nombre_completo: string; consultorio_id: string; escuela_id: string | null; autoriza_escuela: boolean; autoriza_escuela_fecha: string | null; estatus: string; datos: Record<string, string> | null };
type Cuenta = { user_id: string; nombre: string; tipo: string; activo: boolean };
type Nota = { id: string; autor: string | null; de: 'psicologo' | 'escuela'; tipo: string; texto: string; leido: boolean; creado_en: string };
const fh = (iso: string) => new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Pestaña «🏫 Escuela» del paciente: maestros asignados y retroalimentación de ida y vuelta (SQL 20) */
export default function EscuelaPaciente({ id }: { id: string }) {
  const [p, setP] = useState<Pac | null>(null);
  const [escuela, setEscuela] = useState('');
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [asig, setAsig] = useState<string[]>([]);
  const [notas, setNotas] = useState<Nota[]>([]);
  const [tipo, setTipo] = useState('retro');
  const [texto, setTexto] = useState('');
  const [error, setError] = useState(''); const [aviso, setAviso] = useState(''); const [ocupado, setOcupado] = useState(false);

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const { data, error } = await sb.from('pacientes').select('id, codigo, nombre_completo, consultorio_id, escuela_id, autoriza_escuela, autoriza_escuela_fecha, estatus, datos').eq('id', id).maybeSingle();
    if (error) { setError(/escuela_id|does not exist|schema cache/i.test(error.message) ? 'Falta preparar la base de datos: ejecute en Supabase el archivo «SQL 20 escuelas».' : error.message); return; }
    if (!data) { setError('No se encontró el paciente.'); return; }
    const pac = data as Pac; setP(pac);
    if (!pac.escuela_id) return;
    const [e, c, a, n] = await Promise.all([
      sb.from('escuelas').select('nombre').eq('id', pac.escuela_id).maybeSingle(),
      sb.from('escuela_cuentas').select('user_id, nombre, tipo, activo').eq('escuela_id', pac.escuela_id).order('nombre'),
      sb.from('escuela_asignaciones').select('user_id').eq('paciente_id', id),
      sb.from('escuela_notas').select('id, autor, de, tipo, texto, leido, creado_en').eq('paciente_id', id).order('creado_en'),
    ]);
    setEscuela(e.data?.nombre || '');
    setCuentas((c.data || []) as Cuenta[]);
    setAsig(((a.data || []) as { user_id: string }[]).map((x) => x.user_id));
    const ns = (n.data || []) as Nota[]; setNotas(ns);
    const sinLeer = ns.filter((x) => x.de === 'escuela' && !x.leido).map((x) => x.id);
    if (sinLeer.length) sb.from('escuela_notas').update({ leido: true }).in('id', sinLeer).then(() => {});
  }, [id]);
  useEffect(() => { cargar(); }, [cargar]);

  async function asignar(c: Cuenta, si: boolean) {
    const sb = crearClienteNavegador(); setError('');
    const r = si
      ? await sb.from('escuela_asignaciones').insert({ user_id: c.user_id, paciente_id: id, escuela_id: p!.escuela_id, consultorio_id: p!.consultorio_id })
      : await sb.from('escuela_asignaciones').delete().eq('user_id', c.user_id).eq('paciente_id', id);
    if (r.error) { setError('No se pudo cambiar: ' + r.error.message); return; }
    setAsig((x) => (si ? [...x, c.user_id] : x.filter((u) => u !== c.user_id)));
  }

  async function enviar() {
    setError(''); setAviso('');
    if (texto.trim().length < 3) { setError('Escriba el mensaje.'); return; }
    setOcupado(true);
    const { error } = await crearClienteNavegador().rpc('nota_para_escuela', { p_paciente: id, p_tipo: tipo, p_texto: texto });
    setOcupado(false);
    if (error) { setError(error.message); return; }
    setTexto(''); setAviso(asig.length ? 'Enviado: lo verán los maestros asignados.' : 'Guardado. Asigne un maestro para que lo vea.');
    cargar();
  }

  if (error && !p) return <><PestanasPacientes activa="escuela" id={id} /><div className="aviso-caja">{error}</div></>;
  if (!p) return <><PestanasPacientes activa="escuela" id={id} /><p className="mutado">Cargando…</p></>;

  return (
    <div>
      <PestanasPacientes activa="escuela" id={id} />
      <div className="seccion">
        <h2>🏫 Escuela · {p.nombre_completo} <span className="mutado" style={{ fontWeight: 400 }}>{p.codigo}</span></h2>
        {!p.escuela_id ? (
          <p>Este paciente no tiene una escuela con portal. Elíjala en <Link href={'/pacientes/' + id + '/datos'}>Ingreso / actualizar → Escuela</Link>. Las escuelas se dan de alta en <Link href="/escuelas">Escuelas</Link>.</p>
        ) : (<>
          <p style={{ margin: '4px 0' }}><b>{escuela}</b>{p.datos?.grado || p.datos?.grupo ? ' · ' + [p.datos?.grado, p.datos?.grupo].filter(Boolean).join(' ') : ''}</p>
          {p.autoriza_escuela
            ? <p className="aviso-ok" style={{ display: 'inline-block' }}>✓ Autorización del tutor para compartir con la escuela{p.autoriza_escuela_fecha ? ' (' + fechaCorta(p.autoriza_escuela_fecha) + ')' : ''}</p>
            : <div className="autoriza-esc">⚠️ <b>Sin autorización del tutor:</b> la escuela no ve a este alumno aunque tenga maestros asignados. Cuando la firme, márquela en <Link href={'/pacientes/' + id + '/datos'}>Ingreso / actualizar</Link>. Formato en <Link href="/documentos">Documentos</Link>.</div>}
        </>)}
      </div>

      {p.escuela_id && (<>
        <div className="seccion">
          <h2>Quién lo ve en la escuela</h2>
          <p className="mutado" style={{ marginTop: 0 }}>Orientación ve a todos los alumnos autorizados (solo el resumen). Marque a los maestros que verán además la retroalimentación.</p>
          {!cuentas.length ? <p>Esta escuela aún no tiene cuentas. Invítelas en <Link href="/escuelas">Escuelas</Link>.</p> : (
            <div className="esc-asig">
              {cuentas.map((c) => (
                <label key={c.user_id} className={c.activo ? '' : 'mutado'}>
                  <input type="checkbox" style={{ width: 'auto' }} checked={asig.includes(c.user_id)} disabled={!c.activo} onChange={(e) => asignar(c, e.target.checked)} />
                  {c.nombre} <span className="mutado">· {c.tipo === 'orientador' ? 'orientación' : 'maestro(a)'}{c.activo ? '' : ' · dado de baja'}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="seccion">
          <h2>Retroalimentación con la escuela</h2>
          <div className="esc-hilo">
            {!notas.length && <p className="mutado">Todavía no hay mensajes.</p>}
            {notas.map((n) => (
              <div key={n.id} className={'esc-nota ' + (n.de === 'psicologo' ? 'escuela' : 'psicologo')}>
                <div className="esc-nota-cab"><b>{n.autor || (n.de === 'psicologo' ? 'Psicólogo' : 'Escuela')}</b> · {n.tipo === 'sugerencia' ? '💡 Sugerencia' : '📝 Retroalimentación'} · <span className="mutado">{fh(n.creado_en)}</span>{n.de === 'escuela' && !n.leido && <span className="esc-nuevo">nuevo</span>}</div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{n.texto}</div>
              </div>
            ))}
          </div>
          <div className="autoriza-esc" style={{ marginBottom: 10 }}>👀 Esto lo leen los maestros asignados: escriba en lenguaje sencillo y práctico para el salón. <b>No ponga diagnósticos, resultados de pruebas ni datos de la familia.</b></div>
          <div className="buscador" style={{ margin: '0 0 8px' }}>
            <button type="button" className={'chip' + (tipo === 'retro' ? ' on' : '')} onClick={() => setTipo('retro')}>📝 Retroalimentación</button>
            <button type="button" className={'chip' + (tipo === 'sugerencia' ? ' on' : '')} onClick={() => setTipo('sugerencia')}>💡 Sugerencia para el salón</button>
          </div>
          <textarea rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={4000} style={{ width: '100%', boxSizing: 'border-box', marginBottom: 8 }}
            placeholder={tipo === 'retro' ? 'Ej: Va avanzando; ya identifica cuándo se distrae y pide pausas.' : 'Ej: Sentarlo cerca del pizarrón y darle las instrucciones de una en una.'} />
          <button className="boton chico" disabled={ocupado} onClick={enviar}>{ocupado ? 'Enviando…' : '📨 Enviar a la escuela'}</button>
          {aviso && <span className="aviso-ok" style={{ marginLeft: 10 }}>{aviso}</span>}
          {error && <span className="error" style={{ marginLeft: 10 }}>{error}</span>}
        </div>
      </>)}
    </div>
  );
}
