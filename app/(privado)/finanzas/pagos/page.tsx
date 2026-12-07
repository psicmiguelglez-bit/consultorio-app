'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { hoyISO, sinAcentos, fechaCorta } from '@/lib/opciones';
import { pesos } from '@/lib/fechas';
import PestanasFinanzas from '@/components/PestanasFinanzas';
import { LogoCons, NombreCons } from '@/components/ConsDatos';

type Cita = { id: string; fecha: string; hora_inicio: string; estatus: string; costo: number | null; paciente_id: string; pacientes: { nombre_completo: string; fuente: string | null } | null };
type Pago = { id: string; fecha: string; monto: number; metodo: string; concepto: string | null; cita_id: string | null; paciente_id: string; anulado: boolean; pacientes: { nombre_completo: string } | null };
type Pac = { id: string; nombre_completo: string; codigo: string; costo_consulta: number | null };

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const METODOS = ['Efectivo', 'Transferencia', 'Tarjeta', 'Otro'];
function finDeMes(ym: string) { const [a, m] = ym.split('-').map(Number); return new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10); }
function mesMas(ym: string, n: number) { const [a, m] = ym.split('-').map(Number); const d = new Date(Date.UTC(a, m - 1 + n, 1)); return d.toISOString().slice(0, 7); }

export default function PagosAdeudos() {
  const [mes, setMes] = useState(hoyISO().slice(0, 7));
  const [pc, setPc] = useState(25);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [serie, setSerie] = useState<{ ym: string; dev: number; cob: number }[]>([]);
  const [adeudos, setAdeudos] = useState<{ id: string; nombre: string; saldo: number; sesiones: number }[]>([]);
  const [cobrar, setCobrar] = useState<{ cita?: Cita; libre?: boolean } | null>(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    const sb = crearClienteNavegador();
    const desde6 = mesMas(mes, -5) + '-01', hasta = finDeMes(mes);
    const m = await miConsultorio().catch(() => null);
    const [c, p, conf, todasC, todosP] = await Promise.all([
      sb.from('citas').select('id, fecha, hora_inicio, estatus, costo, paciente_id, pacientes(nombre_completo, fuente)').gte('fecha', desde6).lte('fecha', hasta).in('estatus', ['REALIZADA', 'FALTO']).order('fecha').order('hora_inicio'),
      sb.from('pagos').select('id, fecha, monto, metodo, concepto, cita_id, paciente_id, anulado, pacientes(nombre_completo)').gte('fecha', desde6).lte('fecha', hasta).order('fecha').order('creado_en'),
      m ? sb.from('consultorios').select('porcentaje_centro').eq('id', m.consultorio_id).maybeSingle() : Promise.resolve({ data: null, error: null }),
      sb.from('citas').select('paciente_id, costo, pacientes(nombre_completo)').eq('estatus', 'REALIZADA'),
      sb.from('pagos').select('paciente_id, monto').eq('anulado', false),
    ]);
    const err = c.error || p.error || todasC.error || todosP.error;
    if (err) setError(err.message.includes('pagos') ? 'Falta ejecutar en Supabase el archivo de Finanzas (5_finanzas.sql).' : err.message);
    const C = (c.data as unknown as Cita[]) || [], P = (p.data as unknown as Pago[]) || [];
    if (conf.data && (conf.data as { porcentaje_centro: number }).porcentaje_centro != null) setPc(Number((conf.data as { porcentaje_centro: number }).porcentaje_centro));
    setCitas(C.filter((x) => x.fecha.startsWith(mes)));
    setPagos(P.filter((x) => x.fecha.startsWith(mes)));
    setSerie(Array.from({ length: 6 }, (_, i) => {
      const ym = mesMas(mes, i - 5);
      return {
        ym,
        dev: C.filter((x) => x.estatus === 'REALIZADA' && x.fecha.startsWith(ym)).reduce((a, x) => a + (Number(x.costo) || 0), 0),
        cob: P.filter((x) => !x.anulado && x.fecha.startsWith(ym)).reduce((a, x) => a + Number(x.monto), 0),
      };
    }));
    // Adeudos de todo el tiempo: sesiones realizadas menos pagos
    const s: Record<string, { nombre: string; dev: number; pag: number; n: number }> = {};
    ((todasC.data as unknown as { paciente_id: string; costo: number | null; pacientes: { nombre_completo: string } | null }[]) || []).forEach((x) => {
      const r = (s[x.paciente_id] ||= { nombre: x.pacientes?.nombre_completo || '', dev: 0, pag: 0, n: 0 });
      r.dev += Number(x.costo) || 0; r.n++;
    });
    ((todosP.data as { paciente_id: string; monto: number }[]) || []).forEach((x) => { if (s[x.paciente_id]) s[x.paciente_id].pag += Number(x.monto); });
    setAdeudos(Object.entries(s).map(([id, r]) => ({ id, nombre: r.nombre, saldo: r.dev - r.pag, sesiones: r.n })).filter((r) => r.saldo > 0.5).sort((a, b) => b.saldo - a.saldo));
    setCargando(false);
  }, [mes]);
  useEffect(() => { cargar(); }, [cargar]);

  const pagosValidos = pagos.filter((p) => !p.anulado);
  const pagadoPorCita = useMemo(() => {
    const r: Record<string, Pago[]> = {};
    pagosValidos.forEach((p) => { if (p.cita_id) (r[p.cita_id] ||= []).push(p); });
    return r;
  }, [pagosValidos]);
  const realizadas = citas.filter((c) => c.estatus === 'REALIZADA');
  const dev = realizadas.reduce((a, c) => a + (Number(c.costo) || 0), 0);
  const cob = pagosValidos.reduce((a, p) => a + Number(p.monto), 0);
  const porMetodo = METODOS.map((m) => ({ m, t: pagosValidos.filter((p) => p.metodo === m).reduce((a, p) => a + Number(p.monto), 0) })).filter((x) => x.t > 0);
  const sinCosto = realizadas.filter((c) => !Number(c.costo)).length;
  const maxSerie = Math.max(1, ...serie.flatMap((s) => [s.dev, s.cob]));
  const [anio, nmes] = mes.split('-').map(Number);

  async function anular(p: Pago) {
    const motivo = window.prompt('¿Por qué se anula este pago de ' + pesos(Number(p.monto)) + '?');
    if (!motivo) return;
    const { error } = await crearClienteNavegador().from('pagos').update({ anulado: true, motivo_anulacion: motivo }).eq('id', p.id);
    if (error) { setError(error.message); return; }
    await anotarBitacora('ANULAR_PAGO', 'pagos', p.id, motivo);
    cargar();
  }
  function exportarCSV() {
    const filas = [['Fecha', 'Paciente', 'Concepto', 'Método', 'Monto', 'Anulado']].concat(
      pagos.map((p) => [p.fecha, p.pacientes?.nombre_completo || '', p.concepto || '', p.metodo, String(p.monto), p.anulado ? 'Sí' : '']));
    const csv = '﻿' + filas.map((f) => f.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `pagos_${mes}.csv`; a.click();
  }

  return (
    <div className="fin">
      <PestanasFinanzas activa="pagos" />
      <div className="fila-titulo no-imprimir">
        <div><h1>Pagos y adeudos</h1><div className="mutado">Reparto: centro {pc} % · psicólogo {100 - pc} %</div></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="boton sec chico" onClick={exportarCSV}>⬇ Excel (CSV)</button>
          <button className="boton sec chico" onClick={() => window.print()}>🖨 Imprimir</button>
          <button className="boton chico" onClick={() => setCobrar({ libre: true })}>💵 Registrar pago</button>
        </div>
      </div>
      <div className="buscador no-imprimir">
        <button className="chip" onClick={() => setMes(mesMas(mes, -1))}>← Mes anterior</button>
        <b style={{ fontSize: 17, minWidth: 150, textAlign: 'center' }}>{MESES[nmes - 1]} {anio}</b>
        <button className="chip" onClick={() => setMes(mesMas(mes, 1))}>Mes siguiente →</button>
        <button className="chip" onClick={() => setMes(hoyISO().slice(0, 7))}>Este mes</button>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="solo-imprimir rep-enc">
        <LogoCons />
        <div><b><NombreCons mayus /></b><br />Pagos y adeudos · {MESES[nmes - 1]} {anio}</div>
      </div>

      <div className="kpis" style={{ opacity: cargando ? 0.5 : 1 }}>
        <div className="kpi"><small>Sesiones realizadas</small><b>{realizadas.length}</b><span>{citas.length - realizadas.length} faltas{sinCosto ? ` · ${sinCosto} sin costo` : ''}</span></div>
        <div className="kpi"><small>Devengado (sesiones × costo)</small><b>{pesos(dev)}</b><span>lo que se generó en el mes</span></div>
        <div className="kpi"><small>Cobrado</small><b>{pesos(cob)}</b><span>{pagosValidos.length} pagos{porMetodo.length ? ' · ' + porMetodo.map((x) => `${x.m} ${pesos(x.t)}`).join(' · ') : ''}</span></div>
        <div className="kpi"><small>Por cobrar del mes</small><b style={{ color: dev - cob > 0 ? '#b45309' : undefined }}>{pesos(Math.max(0, dev - cob))}</b><span>devengado − cobrado</span></div>
        <div className="kpi"><small>Centro {pc} %</small><b>{pesos(cob * pc / 100)}</b><span>del cobrado</span></div>
        <div className="kpi"><small>Psicólogo {100 - pc} %</small><b>{pesos(cob * (100 - pc) / 100)}</b><span>del cobrado</span></div>
      </div>

      <div className="dos-col">
        <div className="seccion">
          <h2>Sesiones realizadas del mes</h2>
          {realizadas.length === 0 ? <p className="mutado">Sin sesiones realizadas.</p> : (
            <table className="tabla compacta">
              <thead><tr><th>Fecha</th><th>Paciente</th><th>Costo</th><th>Pago</th></tr></thead>
              <tbody>
                {realizadas.map((c) => {
                  const ps = pagadoPorCita[c.id] || [];
                  const pagado = ps.reduce((a, p) => a + Number(p.monto), 0);
                  return (
                    <tr key={c.id}>
                      <td>{fechaCorta(c.fecha).slice(0, 5)}</td>
                      <td>{c.pacientes?.nombre_completo}</td>
                      <td>{c.costo ? pesos(Number(c.costo)) : <span className="mutado">—</span>}</td>
                      <td>{pagado > 0 ? <span className="pagado">✔ {ps[0].metodo}{pagado < Number(c.costo || 0) ? ' (parcial)' : ''}</span>
                        : <button className="chip no-imprimir" onClick={() => setCobrar({ cita: c })}>💵 Cobrar</button>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
        <div>
          <div className="seccion">
            <h2>Últimos 6 meses</h2>
            <div className="barras" style={{ height: 160 }}>
              {serie.map((s) => (
                <div key={s.ym} className={'barra-dia' + (s.ym === mes ? ' hoy' : '')}>
                  <div className="b-col" style={{ gap: 3 }}>
                    <div className="b-total" style={{ height: (100 * s.dev) / maxSerie + '%', width: '40%', background: '#94a3b8' }} />
                    <div className="b-total" style={{ height: (100 * s.cob) / maxSerie + '%', width: '40%', background: '#16a34a' }} />
                  </div>
                  <span>{MESES[Number(s.ym.slice(5)) - 1].slice(0, 3)}</span>
                </div>
              ))}
            </div>
            <div className="leyenda" style={{ marginTop: 8 }}><span><i style={{ background: '#94a3b8' }} />Devengado</span><span><i style={{ background: '#16a34a' }} />Cobrado</span></div>
          </div>
          <div className="seccion no-imprimir">
            <h2>Adeudos de pacientes</h2>
            {adeudos.length === 0 ? <p className="mutado">Nadie debe. 👍</p> : adeudos.slice(0, 12).map((a) => (
              <div key={a.id} className="fila-adeudo"><span>{a.nombre}</span><b>{pesos(a.saldo)}</b></div>
            ))}
            <p className="mutado" style={{ marginBottom: 0 }}>Sesiones realizadas menos pagos, desde el inicio.</p>
          </div>
        </div>
      </div>

      <div className="seccion">
        <h2>Pagos del mes</h2>
        {pagos.length === 0 ? <p className="mutado">Sin pagos registrados.</p> : (
          <table className="tabla compacta">
            <thead><tr><th>Fecha</th><th>Paciente</th><th>Concepto</th><th>Método</th><th>Monto</th><th className="no-imprimir" /></tr></thead>
            <tbody>
              {pagos.map((p) => (
                <tr key={p.id} style={p.anulado ? { textDecoration: 'line-through', opacity: 0.5 } : undefined}>
                  <td>{fechaCorta(p.fecha).slice(0, 5)}</td><td>{p.pacientes?.nombre_completo}</td><td>{p.concepto || ''}</td><td>{p.metodo}</td><td><b>{pesos(Number(p.monto))}</b></td>
                  <td className="no-imprimir">{!p.anulado && <button className="chip" onClick={() => anular(p)}>Anular</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {cobrar && <ModalPago cita={cobrar.cita} onCerrar={() => setCobrar(null)} onListo={() => { setCobrar(null); cargar(); }} />}
    </div>
  );
}

function ModalPago({ cita, onCerrar, onListo }: { cita?: Cita; onCerrar: () => void; onListo: () => void }) {
  const [pacs, setPacs] = useState<Pac[]>([]);
  const [q, setQ] = useState('');
  const [pac, setPac] = useState<{ id: string; nombre: string } | null>(cita ? { id: cita.paciente_id, nombre: cita.pacientes?.nombre_completo || '' } : null);
  const [monto, setMonto] = useState(cita?.costo ? String(cita.costo) : '');
  const [metodo, setMetodo] = useState('Efectivo');
  const [fecha, setFecha] = useState(cita ? cita.fecha : hoyISO());
  const [concepto, setConcepto] = useState(cita ? 'Sesión ' + fechaCorta(cita.fecha) : '');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (cita) return;
    crearClienteNavegador().from('pacientes').select('id, nombre_completo, codigo, costo_consulta').order('nombre_completo').then(({ data }) => setPacs((data as Pac[]) || []));
  }, [cita]);
  const lista = useMemo(() => {
    const pal = sinAcentos(q).split(/\s+/).filter(Boolean);
    return pal.length ? pacs.filter((p) => pal.every((w) => sinAcentos(p.nombre_completo + ' ' + p.codigo).includes(w))).slice(0, 8) : [];
  }, [q, pacs]);

  async function guardar() {
    setError('');
    if (!pac) { setError('Elija al paciente.'); return; }
    const n = Number(monto);
    if (!(n > 0)) { setError('Escriba el monto.'); return; }
    setGuardando(true);
    try {
      const m = await miConsultorio();
      const { error } = await crearClienteNavegador().from('pagos').insert({
        consultorio_id: m.consultorio_id, paciente_id: pac.id, cita_id: cita?.id || null, fecha, monto: n, metodo, concepto: concepto || null,
      });
      if (error) throw error;
      await anotarBitacora('PAGO', 'pagos', pac.id, `${pac.nombre} ${n} ${metodo}`);
      onListo();
    } catch (e) { setError((e as Error).message); } finally { setGuardando(false); }
  }

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="fila-titulo" style={{ marginBottom: 6 }}><h2 style={{ margin: 0, fontSize: 18 }}>💵 Registrar pago</h2><button className="boton sec chico" onClick={onCerrar}>✕</button></div>
        <label>Paciente</label>
        {pac ? <div className="elegido"><b>{pac.nombre}</b>{!cita && <button className="chip" onClick={() => setPac(null)}>Cambiar</button>}</div> : (
          <>
            <input autoFocus placeholder="Escriba el nombre…" value={q} onChange={(e) => setQ(e.target.value)} />
            {lista.length > 0 && <div className="sugerencias">{lista.map((p) => (
              <button key={p.id} onClick={() => { setPac({ id: p.id, nombre: p.nombre_completo }); if (!monto && p.costo_consulta) setMonto(String(p.costo_consulta)); }}>{p.nombre_completo} <span className="mutado">· {p.codigo}</span></button>
            ))}</div>}
          </>
        )}
        <div className="rejilla">
          <div><label>Monto ($)</label><input type="number" min="1" value={monto} onChange={(e) => setMonto(e.target.value)} /></div>
          <div><label>Método</label><select value={metodo} onChange={(e) => setMetodo(e.target.value)}>{METODOS.map((m) => <option key={m}>{m}</option>)}</select></div>
          <div><label>Fecha</label><input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></div>
        </div>
        <label>Concepto</label>
        <input value={concepto} onChange={(e) => setConcepto(e.target.value)} placeholder="Sesión, paquete, evaluación, anticipo…" />
        <div className="acciones" style={{ position: 'static' }}>
          <button className="boton chico" disabled={guardando} onClick={guardar}>{guardando ? 'Guardando…' : '💾 Guardar pago'}</button>
          <span className="error" style={{ margin: 0 }}>{error}</span>
        </div>
      </div>
    </div>
  );
}
