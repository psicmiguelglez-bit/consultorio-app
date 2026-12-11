'use client';
import ClaveTemporal from '@/components/ClaveTemporal';
import { useCallback, useEffect, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora, type Miembro } from '@/lib/consultorio';
import DatosConsultorio, { type DatosForm } from '@/components/DatosConsultorio';
import Bitacora from '@/components/Bitacora';

type Mi = { user_id: string; nombre: string; correo: string | null; rol: string; activo: boolean };
type Inv = { id: string; codigo: string; email: string; tipo: string; rol: string | null; nombre: string | null; nombre_consultorio: string | null; creada_en: string; vence: string; usada_en: string | null };
const ROLES: [string, string, string][] = [
  ['psicologo', 'Psicólogo', 'Solo ve a SUS pacientes: expediente, Ruta, sus citas y sus cobros'],
  ['recepcion', 'Recepción', 'Agenda y datos de contacto; no ve expedientes ni finanzas'],
  ['admin', 'Administrador', 'Ve y hace todo; invita y da permisos'],
];
const nomRol = (r: string | null) => ROLES.find((x) => x[0] === r)?.[1] || r || '';
const enlace = (c: string) => (typeof window !== 'undefined' ? window.location.origin : '') + '/entrar?invitacion=' + c;
const fecha = (s: string) => new Date(s).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Equipo() {
  const [yo, setYo] = useState<Miembro | null>(null);
  const [temporal, setTemporal] = useState<{ nombre: string; correo: string | null; clave: string } | null>(null);
  const [plataforma, setPlataforma] = useState(false);
  const [miembros, setMiembros] = useState<Mi[]>([]);
  const [invs, setInvs] = useState<Inv[]>([]);
  const [cons, setCons] = useState<DatosForm | null>(null);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const m = await miConsultorio(); setYo(m);
    const [{ data: ms }, { data: iv, error: e1 }, { data: pa }, { data: c }] = await Promise.all([
      sb.from('miembros').select('user_id, nombre, correo, rol, activo').eq('consultorio_id', m.consultorio_id).order('nombre'),
      sb.from('invitaciones').select('*').neq('tipo', 'escuela').order('creada_en', { ascending: false }),
      sb.rpc('es_plataforma_admin'),
      sb.from('consultorios').select('*').eq('id', m.consultorio_id).maybeSingle(),
    ]);
    if (e1 && /does not exist|schema cache/i.test(e1.message)) setError('Falta correr «11 roles y permisos.sql» en Supabase.');
    setMiembros((ms as Mi[]) || []); setInvs((iv as Inv[]) || []); setPlataforma(!!pa); setCons(c ? { id: c.id, nombre: c.nombre || '', domicilio: c.domicilio || '', telefono: c.telefono || '', responsable: c.responsable || '', logo: c.logo || null } : null);
  }, []);
  useEffect(() => { cargar().catch((e) => setError(e.message)); }, [cargar]);

  if (!yo) return <p className="mutado">Cargando…</p>;
  if (yo.rol !== 'admin') return <p className="aviso">Solo el administrador del consultorio puede ver esta pantalla.</p>;

  async function cambiar(m: Mi, cambios: Partial<Mi>) {
    const { error } = await crearClienteNavegador().from('miembros').update(cambios).eq('user_id', m.user_id).eq('consultorio_id', yo!.consultorio_id);
    if (error) { setAviso('No se pudo cambiar: ' + error.message); return; }
    await anotarBitacora('PERMISOS', 'miembros', m.user_id, `${m.nombre}: ${JSON.stringify(cambios)}`);
    cargar();
  }
  async function borrarInv(i: Inv) {
    if (!confirm('¿Cancelar la invitación de ' + i.email + '?')) return;
    await crearClienteNavegador().from('invitaciones').delete().eq('id', i.id); cargar();
  }

  const equipo = invs.filter((i) => i.tipo === 'equipo');
  const independientes = invs.filter((i) => i.tipo === 'consultorio');

  async function claveTemporal(m: { user_id: string; nombre: string; correo?: string | null }) {
    if (!confirm('¿Generar una contraseña temporal para ' + m.nombre + '? Su contraseña actual dejará de funcionar.')) return;
    const { data, error: e } = await crearClienteNavegador().rpc('restablecer_clave_miembro', { p_user: m.user_id });
    if (e) { setAviso(/function|does not exist|schema cache/i.test(e.message) ? 'Falta correr el SQL 18 en Supabase.' : e.message); return; }
    setTemporal({ nombre: m.nombre, correo: m.correo || null, clave: String(data) });
  }

  return (
    <>
      {temporal && <ClaveTemporal {...temporal} cerrar={() => setTemporal(null)} />}
      <div className="page-header"><div><h2>👥 Equipo y permisos</h2><p>Quién entra a su consultorio y qué puede ver cada quien</p></div></div>
      {error && <p className="error">{error}</p>}
      {aviso && <div className={aviso.startsWith('✅') ? 'ok-msg' : 'error'} style={{ marginBottom: 12 }}>{aviso}</div>}

      <div className="card" style={{ marginBottom: 14 }}><div className="card-body">
        <h3 style={{ marginTop: 0 }}>Mi consultorio</h3>
        <p className="mutado" style={{ marginTop: 0 }}>Estos datos salen en recibos, constancias, documentos impresos y mensajes de WhatsApp.</p>
        {cons && <DatosConsultorio key={cons.id} inicial={cons} alGuardar={() => setAviso('✅ Datos del consultorio guardados. Presione Ctrl + F5 para verlos en toda la plataforma.')} />}
      </div></div>

      <div className="card" style={{ marginBottom: 14 }}><div className="card-body">
        <h3 style={{ marginTop: 0 }}>Personas con acceso</h3>
        <table className="data-table">
          <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Acceso</th></tr></thead>
          <tbody>
            {miembros.map((m) => {
              const soyYo = m.user_id === yo.user_id;
              return (
                <tr key={m.user_id} style={{ opacity: m.activo ? 1 : 0.5 }}>
                  <td><b>{m.nombre}</b>{soyYo ? <span className="mutado"> (usted · <a href="/configuracion">corregir mi nombre</a>)</span> : (
                    <button className="chip" style={{ marginLeft: 6 }} title="Corregir nombre" onClick={() => {
                      const n = window.prompt('Nombre correcto de ' + m.nombre + ' (así sale en notas, agenda e impresos):', m.nombre);
                      const limpio = (n || '').trim().replace(/\s+/g, ' ');
                      if (limpio.length >= 3 && limpio !== m.nombre) cambiar(m, { nombre: limpio });
                    }}>✏️</button>)}</td>
                  <td>{m.correo || '—'}</td>
                  <td>{soyYo ? nomRol(m.rol) : <select value={m.rol} onChange={(e) => cambiar(m, { rol: e.target.value })} style={{ width: 'auto' }}>{ROLES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>}</td>
                  <td>{soyYo ? '—' : <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button className="boton sec chico" onClick={() => { if (m.activo && !confirm('¿Quitarle el acceso a ' + m.nombre + '? Sus datos se conservan.')) return; cambiar(m, { activo: !m.activo }); }}>{m.activo ? '🚫 Quitar acceso' : '✅ Devolver acceso'}</button>
                    {m.activo && yo?.rol === 'admin' && <button className="boton sec chico" title="Si olvidó su contraseña" onClick={() => claveTemporal(m)}>🔑 Contraseña temporal</button>}
                  </div>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="mutado" style={{ fontSize: 12.5, marginTop: 10 }}>
          {ROLES.map(([, t, d]) => <div key={t}><b>{t}:</b> {d}.</div>)}
        </div>
      </div></div>

      <Invitar titulo="Invitar a alguien a mi consultorio" tipo="equipo" yo={yo} listo={(t) => { setAviso(t); cargar(); }} />
      {equipo.length > 0 && <ListaInv titulo="Invitaciones a mi equipo" lista={equipo} borrar={borrarInv} />}

      {yo?.rol === 'admin' && <Bitacora nombres={Object.fromEntries(miembros.map((x) => [x.user_id, x.nombre]))} />}

      {plataforma && <>
        <div style={{ marginTop: 26, paddingTop: 16, borderTop: '2px dashed var(--ink-200, #e2e8f0)' }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', margin: '0 0 4px' }}>🌐 Psicólogos independientes (prueba de la plataforma)</h3>
          <p className="mutado" style={{ marginTop: 0 }}>Cada uno recibe su propio consultorio vacío: usted no ve sus pacientes y ellos no ven los suyos. Solo usted puede invitar así.</p>
        </div>
        <Invitar titulo="Invitar a un psicólogo independiente" tipo="consultorio" yo={yo} listo={(t) => { setAviso(t); cargar(); }} />
        {independientes.length > 0 && <ListaInv titulo="Psicólogos independientes invitados" lista={independientes} borrar={borrarInv} />}
      </>}
    </>
  );
}

function Invitar({ titulo, tipo, yo, listo }: { titulo: string; tipo: 'equipo' | 'consultorio'; yo: Miembro; listo: (t: string) => void }) {
  const [f, setF] = useState({ email: '', nombre: '', rol: 'psicologo', cons: '' });
  const [ocupado, setOcupado] = useState(false);
  async function crear() {
    const email = f.email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { listo('Escriba un correo válido.'); return; }
    setOcupado(true);
    const fila: Record<string, unknown> = tipo === 'equipo'
      ? { email, tipo, consultorio_id: yo.consultorio_id, rol: f.rol, nombre: f.nombre.trim() || null }
      : { email, tipo, nombre: f.nombre.trim() || null, nombre_consultorio: f.cons.trim() || null };
    const { data, error } = await crearClienteNavegador().from('invitaciones').insert(fila).select('codigo').single();
    setOcupado(false);
    if (error) { listo('No se pudo crear: ' + error.message); return; }
    await anotarBitacora('INVITAR', 'invitaciones', email, tipo + (tipo === 'equipo' ? ' · ' + f.rol : ''));
    try { await navigator.clipboard.writeText(enlace(data.codigo as string)); } catch { /* */ }
    setF({ email: '', nombre: '', rol: 'psicologo', cons: '' });
    listo('✅ Invitación creada y enlace copiado. Mándelo por WhatsApp o correo (abajo está el botón).');
  }
  return (
    <div className="card" style={{ marginBottom: 14 }}><div className="card-body">
      <h3 style={{ marginTop: 0 }}>{titulo}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: tipo === 'equipo' ? '2fr 2fr 1fr auto' : '2fr 2fr 2fr auto', gap: 8, alignItems: 'end' }}>
        <div><label>Correo (con el que entrará)</label><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="correo@ejemplo.com" /></div>
        <div><label>Nombre</label><input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} placeholder="Psic. Nombre Apellido" /></div>
        {tipo === 'equipo'
          ? <div><label>Rol</label><select value={f.rol} onChange={(e) => setF({ ...f, rol: e.target.value })}>{ROLES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></div>
          : <div><label>Nombre de su consultorio</label><input value={f.cons} onChange={(e) => setF({ ...f, cons: e.target.value })} placeholder="Consultorio Psic. …" /></div>}
        <button className="boton" disabled={ocupado} onClick={crear}>{ocupado ? '…' : '✉️ Crear invitación'}</button>
      </div>
      <p className="mutado" style={{ fontSize: 12, margin: '8px 0 0' }}>El enlace vence en 30 días y solo funciona con ese correo.</p>
    </div></div>
  );
}

function ListaInv({ titulo, lista, borrar }: { titulo: string; lista: Inv[]; borrar: (i: Inv) => void }) {
  const [copiado, setCopiado] = useState('');
  const msj = (i: Inv) => `Hola${i.nombre ? ' ' + i.nombre : ''}, te invito a usar la plataforma del consultorio. Entra a este enlace con tu correo ${i.email} y crea tu contraseña: ${enlace(i.codigo)}`;
  return (
    <div className="card" style={{ marginBottom: 14 }}><div className="card-body">
      <h3 style={{ marginTop: 0 }}>{titulo}</h3>
      <table className="data-table">
        <thead><tr><th>Correo</th><th>Nombre</th><th>{lista[0]?.tipo === 'equipo' ? 'Rol' : 'Consultorio'}</th><th>Estado</th><th></th></tr></thead>
        <tbody>
          {lista.map((i) => (
            <tr key={i.id}>
              <td>{i.email}</td><td>{i.nombre || '—'}</td><td>{i.tipo === 'equipo' ? nomRol(i.rol) : i.nombre_consultorio || '—'}</td>
              <td>{i.usada_en ? <span className="status-badge REALIZADA">Aceptada {fecha(i.usada_en)}</span> : new Date(i.vence) < new Date() ? <span className="status-badge CANCELADA">Venció</span> : <span className="status-badge PROGRAMADA">Pendiente · vence {fecha(i.vence)}</span>}</td>
              <td style={{ whiteSpace: 'nowrap' }}>
                {!i.usada_en && <>
                  <button className="table-btn" onClick={async () => { try { await navigator.clipboard.writeText(enlace(i.codigo)); setCopiado(i.id); } catch { prompt('Copie el enlace:', enlace(i.codigo)); } }}>{copiado === i.id ? '✓ Copiado' : '📋 Enlace'}</button>
                  <a className="table-btn" target="_blank" rel="noreferrer" href={'https://wa.me/?text=' + encodeURIComponent(msj(i))} style={{ textDecoration: 'none' }}>📱 WhatsApp</a>
                  <a className="table-btn" href={`mailto:${i.email}?subject=${encodeURIComponent('Invitación a la plataforma')}&body=${encodeURIComponent(msj(i))}`} style={{ textDecoration: 'none' }}>✉️</a>
                  <button className="table-btn" onClick={() => borrar(i)} title="Cancelar">🗑</button>
                </>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div></div>
  );
}
