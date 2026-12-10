'use client';
import ClaveTemporal from '@/components/ClaveTemporal';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { anotarBitacora } from '@/lib/consultorio';
import { hoyISO } from '@/lib/opciones';
import { ESTADO_SUS, PLAN_SUS, pesos, fechaSus, type EstadoSus } from '@/lib/suscripcion';

type Cliente = {
  consultorio_id: string; nombre: string; responsable: string | null; correo: string | null; plan: string; vence: string | null;
  estado: EstadoSus; psicologos: number; recepcion: number; pacientes_activos: number; ultimo_acceso: string | null;
  ultimo_pago: string | null; total_pagado: number; creado_en: string;
};
type Config = { precio_mensual: number; meses_anual: number; dias_prueba: number; dias_aviso: number; dias_gracia: number; datos_pago: string };
type Pago = { id: string; consultorio_id: string; fecha: string; monto: number; metodo: string; plan: string; meses: number; psicologos: number; referencia: string | null; vence_despues: string | null; consultorios: { nombre: string } | null };

const ORDEN: EstadoSus[] = ['solo_lectura', 'gracia', 'por_vencer', 'prueba', 'al_corriente', 'cortesia'];
const hace = (iso: string | null) => {
  if (!iso) return 'nunca';
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : `hace ${d} días`;
};

/** Panel de la plataforma (solo el administrador): clientes, estado de pago y registro de pagos. Nunca muestra pacientes. */
export default function Plataforma() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cfg, setCfg] = useState<Config | null>(null);
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [cobrar, setCobrar] = useState<Cliente | null>(null);
  const [editar, setEditar] = useState<Cliente | null>(null);
  const [verCfg, setVerCfg] = useState(false);
  const [filtro, setFiltro] = useState<'todos' | 'atender'>('todos');

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const [a, b, c] = await Promise.all([
      sb.rpc('panel_plataforma'),
      sb.from('plataforma_config').select('*').eq('id', 1).maybeSingle(),
      sb.from('pagos_plataforma').select('id, consultorio_id, fecha, monto, metodo, plan, meses, psicologos, referencia, vence_despues, consultorios(nombre)').order('fecha', { ascending: false }).order('creado_en', { ascending: false }).limit(50),
    ]);
    if (a.error) { setError(/function|does not exist|schema cache/i.test(a.error.message) ? 'Falta correr el SQL 15 (suscripciones) en Supabase.' : a.error.message); return; }
    setError('');
    setClientes(((a.data as Cliente[]) || []).sort((x, y) => ORDEN.indexOf(x.estado) - ORDEN.indexOf(y.estado) || (x.vence || '9').localeCompare(y.vence || '9')));
    setCfg(b.data as Config);
    setPagos((c.data as unknown as Pago[]) || []);
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const k = useMemo(() => {
    const pagan = clientes.filter((c) => c.estado !== 'cortesia');
    const mes = hoyISO().slice(0, 7);
    return {
      clientes: pagan.length,
      psicologos: pagan.reduce((s, c) => s + c.psicologos, 0),
      corriente: pagan.filter((c) => c.estado === 'al_corriente' || c.estado === 'por_vencer').length,
      prueba: pagan.filter((c) => c.estado === 'prueba').length,
      atender: pagan.filter((c) => c.estado === 'por_vencer' || c.estado === 'gracia' || c.estado === 'solo_lectura').length,
      esperado: pagan.filter((c) => c.plan === 'mensual' && c.estado !== 'solo_lectura').reduce((s, c) => s + c.psicologos * (cfg?.precio_mensual || 0), 0),
      cobradoMes: pagos.filter((p) => p.fecha.startsWith(mes)).reduce((s, p) => s + Number(p.monto), 0),
    };
  }, [clientes, pagos, cfg]);

  const lista = filtro === 'atender' ? clientes.filter((c) => ['por_vencer', 'gracia', 'solo_lectura'].includes(c.estado)) : clientes;

  if (error) return <><h1>🌐 Clientes y pagos</h1><p className="error">{error}</p></>;

  return (
    <>
      <div className="fila-titulo">
        <div><h1>🌐 Clientes y pagos</h1><div className="mutado">Psicólogos que usan Brújula Clínica. Aquí solo hay números: nunca se ven sus pacientes.</div></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link href="/equipo" className="boton sec chico">✉️ Invitar a un psicólogo</Link>
          <button className="boton sec chico" onClick={() => setVerCfg(true)}>⚙️ Precio y datos de pago</button>
        </div>
      </div>
      {aviso && <p className="aviso">{aviso}</p>}

      <div className="kpis" style={{ marginBottom: 16 }}>
        <div className="kpi"><small>Clientes</small><b>{k.clientes}</b><span>{k.psicologos} psicólogo(s) que pagan</span></div>
        <div className="kpi"><small>Al corriente</small><b>{k.corriente}</b><span>{k.prueba} en prueba</span></div>
        <div className="kpi" style={k.atender ? { borderColor: '#f3d38a' } : undefined}><small>Por atender</small><b style={k.atender ? { color: '#b45309' } : undefined}>{k.atender}</b><span>por vencer, en gracia o en solo lectura</span></div>
        <div className="kpi"><small>Cobrado este mes</small><b>{pesos(k.cobradoMes)}</b><span>esperado mensual {pesos(k.esperado)}</span></div>
      </div>

      <div className="seccion">
        <div className="fila-titulo" style={{ marginBottom: 6 }}>
          <h2>Clientes</h2>
          <div className="grp-tabs">
            <button className={filtro === 'todos' ? 'activo' : ''} onClick={() => setFiltro('todos')}>Todos</button>
            <button className={filtro === 'atender' ? 'activo' : ''} onClick={() => setFiltro('atender')}>Por atender ({k.atender})</button>
          </div>
        </div>
        {lista.length === 0 ? <p className="mutado">Sin clientes en esta vista.</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table className="tabla compacta">
              <thead><tr><th>Consultorio</th><th>Plan</th><th>Vence</th><th>Estado</th><th className="num">Psicólogos</th><th className="num">Pacientes activos</th><th>Último acceso</th><th>Último pago</th><th /></tr></thead>
              <tbody>
                {lista.map((c) => {
                  const e = ESTADO_SUS[c.estado];
                  return (
                    <tr key={c.consultorio_id}>
                      <td><b>{c.nombre}</b><div className="mutado" style={{ fontSize: 12 }}>{c.responsable}{c.correo ? ' · ' + c.correo : ''}</div></td>
                      <td>{PLAN_SUS[c.plan] || c.plan}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{c.estado === 'cortesia' ? '—' : fechaSus(c.vence)}</td>
                      <td><span className="sus-chip" style={{ color: e.color, background: e.fondo }}>{e.t}</span></td>
                      <td className="num">{c.psicologos}{c.recepcion ? <span className="mutado" style={{ fontSize: 12 }}> +{c.recepcion} rec.</span> : null}</td>
                      <td className="num">{c.pacientes_activos}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{hace(c.ultimo_acceso)}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{c.ultimo_pago ? fechaSus(c.ultimo_pago) : '—'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {c.estado !== 'cortesia' && <button className="table-btn" onClick={() => setCobrar(c)}>💵 Registrar pago</button>}{' '}
                        <button className="table-btn" onClick={() => setEditar(c)} title="Cambiar plan, fecha o pausar">✏️</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mutado" style={{ fontSize: 12.5, marginBottom: 0 }}>
          Se cobra por psicólogo (administrador y psicólogos; recepción no paga). Aviso {cfg?.dias_aviso ?? 7} días antes · {cfg?.dias_gracia ?? 10} días de gracia · después, solo lectura (pueden ver, imprimir y respaldar, pero no crear pacientes, citas ni notas).
        </p>
      </div>

      <div className="seccion">
        <h2>Pagos recibidos</h2>
        {pagos.length === 0 ? <p className="mutado">Todavía no hay pagos registrados.</p> : (
          <table className="tabla compacta">
            <thead><tr><th>Fecha</th><th>Consultorio</th><th>Plan</th><th>Forma</th><th>Referencia</th><th className="num">Monto</th><th>Nuevo vencimiento</th></tr></thead>
            <tbody>{pagos.map((p) => (
              <tr key={p.id}><td>{fechaSus(p.fecha)}</td><td>{p.consultorios?.nombre}</td><td>{PLAN_SUS[p.plan]} · {p.meses} mes(es) · {p.psicologos} psic.</td><td>{p.metodo}</td><td>{p.referencia || '—'}</td><td className="num"><b>{pesos(p.monto)}</b></td><td>{fechaSus(p.vence_despues)}</td></tr>
            ))}</tbody>
          </table>
        )}
      </div>

      {cobrar && cfg && <Cobrar c={cobrar} cfg={cfg} cerrar={(t) => { setCobrar(null); if (t) { setAviso(t); cargar(); } }} />}
      {editar && <Editar c={editar} cerrar={(t) => { setEditar(null); if (t) { setAviso(t); cargar(); } }} />}
      {verCfg && cfg && <Ajustes cfg={cfg} cerrar={(t) => { setVerCfg(false); if (t) { setAviso(t); cargar(); } }} />}
    </>
  );
}

function Modal({ children, cerrar }: { children: React.ReactNode; cerrar: () => void }) {
  return createPortal(
    <div className="instalar-fondo" onClick={cerrar}>
      <div className="instalar-caja" style={{ maxWidth: 520, textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>, document.body);
}

function Cobrar({ c, cfg, cerrar }: { c: Cliente; cfg: Config; cerrar: (t?: string) => void }) {
  const [plan, setPlan] = useState<'mensual' | 'anual'>(c.plan === 'anual' ? 'anual' : 'mensual');
  const [meses, setMeses] = useState(1);
  const sugerido = plan === 'anual' ? cfg.precio_mensual * cfg.meses_anual * c.psicologos : cfg.precio_mensual * c.psicologos * meses;
  const [monto, setMonto] = useState(String(sugerido));
  const [metodo, setMetodo] = useState('Transferencia');
  const [fecha, setFecha] = useState(hoyISO());
  const [ref, setRef] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => { setMonto(String(sugerido)); }, [sugerido]);

  async function guardar() {
    const m = Number(monto);
    if (!(m >= 0)) { setError('Escriba el monto.'); return; }
    setOcupado(true);
    const { data, error: e } = await crearClienteNavegador().rpc('registrar_pago_plataforma', {
      p_consultorio: c.consultorio_id, p_plan: plan, p_meses: plan === 'anual' ? 12 : meses, p_monto: m, p_metodo: metodo, p_fecha: fecha, p_referencia: ref,
    });
    setOcupado(false);
    if (e) { setError(e.message); return; }
    await anotarBitacora('PAGO_PLATAFORMA', 'pagos_plataforma', c.nombre, pesos(m) + ' · ' + metodo);
    cerrar(`✅ Pago de ${pesos(m)} registrado para ${c.nombre}. Ahora vence el ${fechaSus((data as { vence: string }).vence)}.`);
  }

  return (
    <Modal cerrar={() => cerrar()}>
      <h3 style={{ margin: '0 0 2px' }}>💵 Registrar pago</h3>
      <p className="mutado" style={{ marginTop: 0 }}>{c.nombre} · {c.psicologos} psicólogo(s) · vence {fechaSus(c.vence)}</p>
      <div className="rejilla">
        <div><label>Plan</label><select value={plan} onChange={(e) => setPlan(e.target.value as 'mensual' | 'anual')}><option value="mensual">Mensual</option><option value="anual">Anual (12 meses por el precio de {cfg.meses_anual})</option></select></div>
        {plan === 'mensual' && <div><label>Meses que paga</label><select value={meses} onChange={(e) => setMeses(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}</select></div>}
        <div><label>Monto recibido</label><input type="number" min="0" step="1" value={monto} onChange={(e) => setMonto(e.target.value)} /><div className="mutado" style={{ fontSize: 12 }}>Sugerido: {pesos(sugerido)}</div></div>
        <div><label>Forma de pago</label><select value={metodo} onChange={(e) => setMetodo(e.target.value)}>{['Transferencia', 'Depósito', 'OXXO', 'Efectivo', 'Otro'].map((x) => <option key={x}>{x}</option>)}</select></div>
        <div><label>Fecha del pago</label><input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></div>
        <div><label>Referencia o folio (opcional)</label><input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Folio, clave de rastreo…" /></div>
      </div>
      <p className="mutado" style={{ fontSize: 12.5 }}>Si paga antes de vencer o dentro de la gracia, los meses se suman a su fecha; si ya estaba en solo lectura, cuentan desde hoy.</p>
      {error && <p className="error">{error}</p>}
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="boton" style={{ width: 'auto' }} disabled={ocupado} onClick={guardar}>{ocupado ? 'Guardando…' : 'Registrar pago'}</button>
        <button className="boton sec" style={{ width: 'auto' }} onClick={() => cerrar()}>Cancelar</button>
      </div>
    </Modal>
  );
}

function Editar({ c, cerrar }: { c: Cliente; cerrar: (t?: string) => void }) {
  const [plan, setPlan] = useState(c.plan);
  const [vence, setVence] = useState(c.vence || '');
  const [pausada, setPausada] = useState(c.estado === 'solo_lectura');
  const [notas, setNotas] = useState('');
  const [titular, setTitular] = useState(c.responsable || '');
  const [error, setError] = useState('');
  useEffect(() => {
    crearClienteNavegador().from('suscripciones').select('pausada, notas').eq('consultorio_id', c.consultorio_id).maybeSingle()
      .then(({ data }) => { if (data) { setPausada(!!data.pausada); setNotas((data.notas as string) || ''); } });
  }, [c.consultorio_id]);
  const [temporal, setTemporal] = useState<{ nombre: string; correo: string | null; clave: string } | null>(null);
  async function claveTemp() {
    if (!confirm('¿Generar una contraseña temporal para el titular de ' + c.nombre + '? Su contraseña actual dejará de funcionar.')) return;
    const { data, error: e } = await crearClienteNavegador().rpc('plataforma_restablecer_clave', { p_consultorio: c.consultorio_id });
    if (e) { setError(/function|does not exist|schema cache/i.test(e.message) ? 'Falta correr el SQL 18 en Supabase.' : e.message); return; }
    const d = data as { clave: string; nombre: string; correo: string | null };
    setTemporal({ nombre: d.nombre || c.nombre, correo: d.correo, clave: d.clave });
  }
  async function guardar() {
    const { error: e } = await crearClienteNavegador().from('suscripciones').upsert({
      consultorio_id: c.consultorio_id, plan, vence: plan === 'cortesia' ? null : vence || null, pausada, notas: notas.trim() || null,
    });
    if (e) { setError(e.message); return; }
    const t = titular.trim().replace(/\s+/g, ' ');
    if (t && t !== (c.responsable || '')) {
      const { error: e2 } = await crearClienteNavegador().rpc('plataforma_renombrar', { p_consultorio: c.consultorio_id, p_nombre: t });
      if (e2) { setError(/function|does not exist|schema cache/i.test(e2.message) ? 'Para corregir el nombre falta correr el SQL 17 en Supabase.' : e2.message); return; }
      await anotarBitacora('PERMISOS', 'miembros', c.nombre, 'Nombre del titular corregido: ' + (c.responsable || '') + ' → ' + t);
    }
    await anotarBitacora('EDITAR_SUSCRIPCION', 'suscripciones', c.nombre, plan + (vence ? ' · vence ' + vence : '') + (pausada ? ' · pausada' : ''));
    cerrar('✅ ' + c.nombre + ' actualizado.');
  }
  return (
    <Modal cerrar={() => cerrar()}>
      {temporal && <ClaveTemporal {...temporal} cerrar={() => setTemporal(null)} />}
      <h3 style={{ margin: '0 0 2px' }}>✏️ Suscripción</h3>
      <p className="mutado" style={{ marginTop: 0 }}>{c.nombre}</p>
      <label>Nombre del psicólogo titular (como sale en notas e impresos)</label>
      <input value={titular} onChange={(e) => setTitular(e.target.value)} />
      <button type="button" className="boton sec chico" style={{ width: 'auto', marginTop: 6 }} onClick={claveTemp}>🔑 Contraseña temporal (si olvidó la suya)</button>
      <div className="rejilla">
        <div><label>Plan</label><select value={plan} onChange={(e) => setPlan(e.target.value)}>{Object.entries(PLAN_SUS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></div>
        {plan !== 'cortesia' && <div><label>Vence</label><input type="date" value={vence} onChange={(e) => setVence(e.target.value)} /></div>}
      </div>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 400, margin: '10px 0' }}>
        <input type="checkbox" checked={pausada} onChange={(e) => setPausada(e.target.checked)} style={{ width: 'auto' }} /> Poner en solo lectura ahora (pausar)
      </label>
      <label>Notas internas</label>
      <textarea rows={2} value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Ej. pidió prórroga hasta el día 20" />
      <p className="mutado" style={{ fontSize: 12.5 }}>«Cortesía» no vence ni paga (para colegas invitados o pruebas largas). Para alargar la prueba, cambie la fecha de vencimiento.</p>
      {error && <p className="error">{error}</p>}
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="boton" style={{ width: 'auto' }} onClick={guardar}>Guardar</button>
        <button className="boton sec" style={{ width: 'auto' }} onClick={() => cerrar()}>Cancelar</button>
      </div>
    </Modal>
  );
}

function Ajustes({ cfg, cerrar }: { cfg: Config; cerrar: (t?: string) => void }) {
  const [f, setF] = useState({ ...cfg });
  const [error, setError] = useState('');
  const num = (k: keyof Config) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: Number(e.target.value) });
  async function guardar() {
    const { error: e } = await crearClienteNavegador().from('plataforma_config').update({
      precio_mensual: f.precio_mensual, meses_anual: f.meses_anual, dias_prueba: f.dias_prueba, dias_aviso: f.dias_aviso, dias_gracia: f.dias_gracia,
      datos_pago: f.datos_pago, actualizado_en: new Date().toISOString(),
    }).eq('id', 1);
    if (e) { setError(e.message); return; }
    cerrar('✅ Precio y datos de pago guardados.');
  }
  return (
    <Modal cerrar={() => cerrar()}>
      <h3 style={{ margin: '0 0 8px' }}>⚙️ Precio y datos de pago</h3>
      <div className="rejilla">
        <div><label>Precio mensual por psicólogo</label><input type="number" min="0" value={f.precio_mensual} onChange={num('precio_mensual')} /></div>
        <div><label>Meses que se cobran en el plan anual</label><input type="number" min="1" max="12" value={f.meses_anual} onChange={num('meses_anual')} /></div>
        <div><label>Días de prueba</label><input type="number" min="0" value={f.dias_prueba} onChange={num('dias_prueba')} /></div>
        <div><label>Días de aviso antes de vencer</label><input type="number" min="0" value={f.dias_aviso} onChange={num('dias_aviso')} /></div>
        <div><label>Días de gracia</label><input type="number" min="0" value={f.dias_gracia} onChange={num('dias_gracia')} /></div>
      </div>
      <label style={{ marginTop: 10 }}>Datos para pagar (los ve cada cliente al tocar «Cómo pagar»)</label>
      <textarea rows={7} value={f.datos_pago} onChange={(e) => setF({ ...f, datos_pago: e.target.value })}
        placeholder={'Transferencia: Banco …, CLABE …, a nombre de …\nDepósito: cuenta …\nOXXO: tarjeta …\nEnvíe su comprobante por WhatsApp al …'} />
      <p className="mutado" style={{ fontSize: 12.5 }}>Un cambio de precio aplica a los pagos que se registren desde ahora; no cambia lo ya pagado.</p>
      {error && <p className="error">{error}</p>}
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="boton" style={{ width: 'auto' }} onClick={guardar}>Guardar</button>
        <button className="boton sec" style={{ width: 'auto' }} onClick={() => cerrar()}>Cancelar</button>
      </div>
    </Modal>
  );
}
