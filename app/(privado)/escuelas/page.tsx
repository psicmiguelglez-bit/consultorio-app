'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, type Miembro } from '@/lib/consultorio';
import { fechaCorta } from '@/lib/opciones';

type Esc = { id: string; nombre: string; clave: string | null; activo: boolean };
type Cuenta = { user_id: string; escuela_id: string; nombre: string; correo: string | null; tipo: string; activo: boolean };
type Inv = { id: string; codigo: string; email: string; rol: string; nombre: string | null; escuela_id: string; vence: string; usada_en: string | null };
type Alu = { id: string; nombre_completo: string; autoriza_escuela: boolean; estatus: string; datos: Record<string, string> | null };
type Nota = { id: string; autor: string | null; tipo: string; texto: string; leido: boolean; creado_en: string; paciente_id: string | null; escuela_id: string };
const enlace = (c: string) => (typeof window !== 'undefined' ? window.location.origin : '') + '/entrar?invitacion=' + c;
const fh = (iso: string) => new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Escuelas con portal (SQL 20): alta de escuelas, invitaciones a orientación y maestros, asignación de alumnos y mensajes */
export default function Escuelas() {
  const [yo, setYo] = useState<Miembro | null>(null);
  const [escuelas, setEscuelas] = useState<Esc[]>([]);
  const [sel, setSel] = useState('');
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [invs, setInvs] = useState<Inv[]>([]);
  const [alumnos, setAlumnos] = useState<Alu[]>([]);
  const [asig, setAsig] = useState<{ user_id: string; paciente_id: string }[]>([]);
  const [notas, setNotas] = useState<Nota[]>([]);
  const [nueva, setNueva] = useState({ nombre: '', clave: '' });
  const [inv, setInv] = useState({ nombre: '', email: '', rol: 'maestro' });
  const [abierta, setAbierta] = useState('');
  const [error, setError] = useState(''); const [aviso, setAviso] = useState(''); const [copiado, setCopiado] = useState('');

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const m = await miConsultorio(); setYo(m);
    const { data, error } = await sb.from('escuelas').select('id, nombre, clave, activo').order('nombre');
    if (error) { setError(/does not exist|schema cache/i.test(error.message) ? 'Falta preparar la base de datos: ejecute en Supabase el archivo «SQL 20 escuelas».' : error.message); return; }
    const es = (data || []) as Esc[]; setEscuelas(es);
    setSel((s) => s || es[0]?.id || '');
    const [c, i, n] = await Promise.all([
      sb.from('escuela_cuentas').select('user_id, escuela_id, nombre, correo, tipo, activo').order('nombre'),
      sb.from('invitaciones').select('id, codigo, email, rol, nombre, escuela_id, vence, usada_en').eq('tipo', 'escuela').is('usada_en', null).order('creada_en', { ascending: false }),
      sb.from('escuela_notas').select('id, autor, tipo, texto, leido, creado_en, paciente_id, escuela_id').eq('de', 'escuela').order('creado_en', { ascending: false }).limit(200),
    ]);
    setCuentas((c.data || []) as Cuenta[]); setInvs((i.data || []) as Inv[]); setNotas((n.data || []) as Nota[]);
  }, []);
  useEffect(() => { cargar().catch((e) => setError(e.message)); }, [cargar]);

  const cargarAlumnos = useCallback(async () => {
    if (!sel) return;
    const sb = crearClienteNavegador();
    const [a, s] = await Promise.all([
      sb.from('pacientes').select('id, nombre_completo, autoriza_escuela, estatus, datos').eq('escuela_id', sel).order('nombre_completo'),
      sb.from('escuela_asignaciones').select('user_id, paciente_id').eq('escuela_id', sel),
    ]);
    setAlumnos((a.data || []) as Alu[]); setAsig((s.data || []) as { user_id: string; paciente_id: string }[]);
  }, [sel]);
  useEffect(() => { cargarAlumnos(); }, [cargarAlumnos]);

  async function crearEscuela() {
    setError(''); if (nueva.nombre.trim().length < 3) { setError('Escriba el nombre de la escuela.'); return; }
    const { data, error } = await crearClienteNavegador().from('escuelas').insert({ consultorio_id: yo!.consultorio_id, nombre: nueva.nombre.trim(), clave: nueva.clave.trim() || null }).select('id').single();
    if (error) { setError(/row-level security/i.test(error.message) ? 'Solo el administrador del Centro puede dar de alta escuelas.' : error.message); return; }
    setNueva({ nombre: '', clave: '' }); setSel(data.id); cargar();
  }

  async function invitar() {
    setError(''); setAviso('');
    const email = inv.email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setError('Escriba un correo válido.'); return; }
    if (inv.nombre.trim().length < 3) { setError('Escriba el nombre de la persona.'); return; }
    const { data, error } = await crearClienteNavegador().from('invitaciones').insert({ email, tipo: 'escuela', consultorio_id: yo!.consultorio_id, escuela_id: sel, rol: inv.rol, nombre: inv.nombre.trim() }).select('codigo').single();
    if (error) { setError(error.message); return; }
    try { await navigator.clipboard.writeText(enlace(data.codigo as string)); } catch { /* */ }
    setInv({ nombre: '', email: '', rol: inv.rol }); setAviso('Invitación creada y enlace copiado. Mándelo por WhatsApp o correo.'); cargar();
  }

  async function cancelarInv(i: Inv) {
    if (!confirm('¿Cancelar la invitación de ' + i.email + '?')) return;
    await crearClienteNavegador().from('invitaciones').delete().eq('id', i.id); cargar();
  }

  async function activar(c: Cuenta, activo: boolean) {
    if (!activo && !confirm('¿Quitarle el acceso a ' + c.nombre + '? Ya no podrá entrar al portal de la escuela.')) return;
    const { error } = await crearClienteNavegador().from('escuela_cuentas').update({ activo }).eq('user_id', c.user_id).eq('escuela_id', c.escuela_id);
    if (error) { setError(error.message); return; }
    cargar();
  }

  async function asignar(uid: string, pid: string, si: boolean) {
    const sb = crearClienteNavegador(); setError('');
    const r = si ? await sb.from('escuela_asignaciones').insert({ user_id: uid, paciente_id: pid, escuela_id: sel, consultorio_id: yo!.consultorio_id })
      : await sb.from('escuela_asignaciones').delete().eq('user_id', uid).eq('paciente_id', pid);
    if (r.error) { setError('No se pudo cambiar: ' + r.error.message); return; }
    setAsig((x) => (si ? [...x, { user_id: uid, paciente_id: pid }] : x.filter((a) => !(a.user_id === uid && a.paciente_id === pid))));
  }

  async function leida(n: Nota) {
    await crearClienteNavegador().from('escuela_notas').update({ leido: true }).eq('id', n.id);
    setNotas((x) => x.map((y) => (y.id === n.id ? { ...y, leido: true } : y)));
  }

  const msj = (i: Inv) => `Hola ${i.nombre || ''}, le comparto el acceso al portal para escuelas del Centro Psicológico Aquí y Ahora. Entre a este enlace con su correo ${i.email} y cree su contraseña: ${enlace(i.codigo)}`;
  const esc = escuelas.find((e) => e.id === sel);
  const cs = cuentas.filter((c) => c.escuela_id === sel);
  const is = invs.filter((i) => i.escuela_id === sel);
  const ns = notas.filter((n) => n.escuela_id === sel);
  const nombreAlu = (pid: string | null) => alumnos.find((a) => a.id === pid)?.nombre_completo || 'Alumno';
  const autorizados = alumnos.filter((a) => a.autoriza_escuela);

  return (
    <div>
      <h1>🏫 Escuelas</h1>
      <p className="mutado" style={{ marginTop: -6 }}>Portal para orientadores y maestros. Solo ven a los alumnos cuyo padre o tutor autorizó compartir con la escuela, y nunca el expediente clínico.</p>
      {error && <div className="error" role="alert">{error}</div>}

      <div className="seccion">
        <h2>Escuelas</h2>
        <div className="buscador" style={{ margin: '8px 0', flexWrap: 'wrap' }}>
          {escuelas.map((e) => {
            const nuevas = notas.filter((n) => n.escuela_id === e.id && !n.leido).length;
            return <button key={e.id} className={'chip' + (sel === e.id ? ' on' : '')} onClick={() => { setSel(e.id); setAbierta(''); }}>{e.nombre}{nuevas ? ` · ${nuevas} ✉️` : ''}</button>;
          })}
        </div>
        <div className="esc-alta">
          <input placeholder="Nombre de la escuela (ej: Secundaria 116 «Siglo XXI»)" value={nueva.nombre} onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })} />
          <input placeholder="Clave CCT (opcional)" value={nueva.clave} onChange={(e) => setNueva({ ...nueva, clave: e.target.value })} style={{ maxWidth: 200 }} />
          <button className="boton chico" onClick={crearEscuela}>➕ Agregar escuela</button>
        </div>
      </div>

      {esc && (<>
        <div className="esc-resumen" style={{ marginBottom: 14 }}>
          <div><b>{alumnos.length}</b><span>pacientes de esta escuela</span></div>
          <div><b style={{ color: '#15803d' }}>{autorizados.length}</b><span>con autorización</span></div>
          <div><b>{cs.filter((c) => c.activo).length}</b><span>cuentas activas</span></div>
          <div><b style={{ color: '#dc2626' }}>{ns.filter((n) => !n.leido).length}</b><span>mensajes sin leer</span></div>
        </div>

        <div className="seccion">
          <h2>Mensajes de la escuela</h2>
          {!ns.length ? <p className="mutado">Aún no hay mensajes de {esc.nombre}.</p> : ns.slice(0, 30).map((n) => (
            <div key={n.id} className="sug-item">
              <div className="sug-item-cab">
                <span><b>{n.autor}</b> · {n.tipo === 'sugerencia' ? '💡 Sugerencia' : '📝 Comentario'} · {n.paciente_id ? <Link href={'/pacientes/' + n.paciente_id + '/escuela'}>{nombreAlu(n.paciente_id)}</Link> : <i>general</i>}</span>
                <span className="mutado">{fh(n.creado_en)} {!n.leido && <button className="table-btn" onClick={() => leida(n)}>✓ Leído</button>}</span>
              </div>
              <div className="sug-texto">{n.texto}</div>
            </div>
          ))}
        </div>

        <div className="seccion">
          <h2>Cuentas de {esc.nombre}</h2>
          {!cs.length && <p className="mutado">Todavía no hay cuentas. Invite abajo a orientación o a los maestros.</p>}
          {cs.length > 0 && (
            <table className="data-table">
              <thead><tr><th>Nombre</th><th>Tipo</th><th>Correo</th><th>Alumnos asignados</th><th></th></tr></thead>
              <tbody>{cs.map((c) => (
                <tr key={c.user_id} className={c.activo ? '' : 'mutado'}>
                  <td><b>{c.nombre}</b>{c.activo ? '' : ' (sin acceso)'}</td>
                  <td>{c.tipo === 'orientador' ? 'Orientación / dirección' : 'Maestro(a)'}</td>
                  <td>{c.correo}</td>
                  <td>{asig.filter((a) => a.user_id === c.user_id).length}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {c.activo && <button className="table-btn" onClick={() => setAbierta(abierta === c.user_id ? '' : c.user_id)}>👥 Asignar alumnos</button>}{' '}
                    <button className="table-btn" onClick={() => activar(c, !c.activo)}>{c.activo ? '⛔ Quitar acceso' : '↺ Devolver acceso'}</button>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          )}
          {abierta && (() => { const c = cs.find((x) => x.user_id === abierta); if (!c) return null; return (
            <div className="esc-asignar">
              <b>Alumnos de {c.nombre}</b> <span className="mutado">· {c.tipo === 'orientador' ? 'orientación ya ve la lista de todos; aquí marca de quiénes ve también la retroalimentación' : 'verá el resumen y la retroalimentación de los que marque'}</span>
              {!alumnos.length && <p className="mutado">No hay pacientes con esta escuela. Se elige en el ingreso del paciente → Escuela.</p>}
              <div className="esc-asig" style={{ marginTop: 8 }}>
                {alumnos.map((a) => (
                  <label key={a.id}>
                    <input type="checkbox" style={{ width: 'auto' }} checked={asig.some((x) => x.user_id === c.user_id && x.paciente_id === a.id)} onChange={(e) => asignar(c.user_id, a.id, e.target.checked)} />
                    {a.nombre_completo} <span className="mutado">{[a.datos?.grado, a.datos?.grupo].filter(Boolean).join(' ')}</span>
                    {!a.autoriza_escuela && <span className="esc-sinaut">sin autorización: no lo verá</span>}
                  </label>
                ))}
              </div>
            </div>
          ); })()}
        </div>

        <div className="seccion">
          <h2>Invitar a orientación o a un maestro</h2>
          <div className="esc-alta">
            <input placeholder="Nombre (ej: Profa. Laura Méndez)" value={inv.nombre} onChange={(e) => setInv({ ...inv, nombre: e.target.value })} />
            <input placeholder="Correo" type="email" value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} />
            <select value={inv.rol} onChange={(e) => setInv({ ...inv, rol: e.target.value })} style={{ width: 'auto' }}>
              <option value="maestro">Maestro(a): solo sus alumnos asignados</option>
              <option value="orientador">Orientación / dirección: lista de toda la escuela</option>
            </select>
            <button className="boton chico" onClick={invitar}>✉️ Crear invitación</button>
          </div>
          {aviso && <p className="aviso-ok" style={{ display: 'inline-block' }}>{aviso}</p>}
          {is.length > 0 && (<>
            <div className="mutado" style={{ margin: '10px 0 4px', fontSize: 13 }}>Invitaciones pendientes (el enlace sirve una vez):</div>
            <table className="data-table"><tbody>{is.map((i) => (
              <tr key={i.id}>
                <td>{i.nombre} · {i.email}</td><td>{i.rol === 'orientador' ? 'Orientación' : 'Maestro(a)'}</td><td className="mutado">vence {fechaCorta(i.vence)}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="table-btn" onClick={async () => { try { await navigator.clipboard.writeText(enlace(i.codigo)); setCopiado(i.id); } catch { prompt('Copie el enlace:', enlace(i.codigo)); } }}>{copiado === i.id ? '✓ Copiado' : '📋 Enlace'}</button>{' '}
                  <a className="table-btn" target="_blank" rel="noreferrer" href={'https://wa.me/?text=' + encodeURIComponent(msj(i))} style={{ textDecoration: 'none' }}>📱 WhatsApp</a>{' '}
                  <button className="table-btn" onClick={() => cancelarInv(i)}>✕</button>
                </td>
              </tr>
            ))}</tbody></table>
          </>)}
        </div>
      </>)}
    </div>
  );
}
