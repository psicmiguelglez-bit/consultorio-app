'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChartConfiguration } from 'chart.js';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio } from '@/lib/consultorio';
import { hoyISO } from '@/lib/opciones';
import Grafica from '@/components/Grafica';
import PestanasFinanzas from '@/components/PestanasFinanzas';
import { LogoCons, NombreCons } from '@/components/ConsDatos';
import Link from 'next/link';
import { costoCita, adeudosAl, todas, type Adeudo } from '@/lib/finanzas';

type Cita = { fecha: string; costo: number | null; paciente_id: string; pacientes: { costo_consulta: number | null; nombre_completo: string; codigo: string } | null };
type Mes = { mes: string; citas: number; total: number };

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const NM = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const fin$ = (n: number) => '$' + (Number(n) || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function finDeMes(ym: string) { const [a, m] = ym.split('-').map(Number); return ym + '-' + String(new Date(a, m, 0).getDate()).padStart(2, '0'); }
function hasta(ym: string, hoy: string) { const f = finDeMes(ym) < hoy ? finDeMes(ym) : hoy; return f.slice(8, 10) + '/' + f.slice(5, 7) + '/' + f.slice(0, 4); }
function mesMas(ym: string, n: number) { const [a, m] = ym.split('-').map(Number); const d = new Date(a, m - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
const costoDe = costoCita;

/** Reporte financiero corporativo (igual al original v8.35, imprimible en blanco y negro) */
export default function ReporteFinanciero() {
  const hoy = hoyISO();
  const [mes, setMes] = useState(hoy.slice(0, 7));
  const [pc, setPc] = useState(0.25);
  const [d, setD] = useState<{ hoy: { citas: number; total: number }; mes: { citas: number; total: number; cobrado: number; pagos: number; sinCosto: Cita[] }; serie: Mes[]; adeudos: Adeudo[] } | null>(null);
  const [error, setError] = useState('');
  const [actualizado, setActualizado] = useState('');
  const [verSin, setVerSin] = useState(false);

  const cargar = useCallback(async () => {
    setError('');
    const sb = crearClienteNavegador();
    const desde = mesMas(mes, -5) + '-01', hasta = finDeMes(mes);
    const m = await miConsultorio().catch(() => null);
    const SELC = 'fecha, costo, paciente_id, pacientes(costo_consulta, nombre_completo, codigo)';
    let C: Cita[] = [], A: Adeudo[] = [];
    try {
      [C, A] = await Promise.all([
        todas<Cita>(() => sb.from('citas').select(SELC).eq('estatus', 'REALIZADA').gte('fecha', desde).lte('fecha', hasta).order('id')),
        adeudosAl(sb, hasta < hoy ? hasta : hoy),
      ]);
    } catch (e) { setError('No se pudo cargar el reporte: ' + (e as Error).message); return; }
    const [h, p, conf] = await Promise.all([
      sb.from('citas').select(SELC).eq('estatus', 'REALIZADA').eq('fecha', hoy),
      sb.from('pagos').select('monto').eq('anulado', false).gte('fecha', mes + '-01').lte('fecha', hasta),
      m ? sb.from('consultorios').select('porcentaje_centro').eq('id', m.consultorio_id).maybeSingle() : Promise.resolve({ data: null, error: null }),
    ]);
    const err = h.error || p.error;
    if (err) { setError('No se pudo cargar el reporte: ' + err.message); return; }
    const pcBD = (conf.data as { porcentaje_centro: number } | null)?.porcentaje_centro;
    if (pcBD != null) setPc(Number(pcBD) / 100);
    const H = (h.data as unknown as Cita[]) || [];
    const delMes = C.filter((x) => x.fecha.startsWith(mes));
    const P = (p.data as { monto: number }[]) || [];
    setD({
      hoy: { citas: H.length, total: H.reduce((a, x) => a + costoDe(x), 0) },
      mes: { citas: delMes.length, total: delMes.reduce((a, x) => a + costoDe(x), 0), cobrado: P.reduce((a, x) => a + Number(x.monto), 0), pagos: P.length, sinCosto: delMes.filter((x) => !costoDe(x)).sort((a, b) => a.fecha.localeCompare(b.fecha)) },
      adeudos: A,
      serie: Array.from({ length: 6 }, (_, i) => {
        const ym = mesMas(mes, i - 5), xs = C.filter((x) => x.fecha.startsWith(ym));
        return { mes: ym, citas: xs.length, total: xs.reduce((a, x) => a + costoDe(x), 0) };
      }),
    });
    setActualizado('Actualizado ' + new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }));
  }, [mes, hoy]);
  useEffect(() => { cargar(); }, [cargar]);

  const grafica = useMemo<ChartConfiguration<'bar'> | null>(() => d && ({
    type: 'bar',
    data: {
      labels: d.serie.map((s) => NM[Number(s.mes.slice(5, 7)) - 1] + ' ' + s.mes.slice(2, 4)),
      datasets: [
        { label: 'Psicólogo', data: d.serie.map((s) => +(s.total * (1 - pc)).toFixed(2)), backgroundColor: '#2f3e55', borderRadius: 2, maxBarThickness: 56 },
        { label: 'Centro', data: d.serie.map((s) => +(s.total * pc).toFixed(2)), backgroundColor: '#a8b3c4', borderRadius: 2, maxBarThickness: 56 },
      ],
    },
    options: {
      animation: false,
      plugins: { legend: { position: 'bottom', align: 'end', labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: (ctx) => ctx.dataset.label + ': ' + fin$(ctx.parsed.y ?? 0) } } },
      scales: {
        x: { stacked: true, grid: { display: false } },
        y: { stacked: true, beginAtZero: true, grid: { color: 'rgba(0,0,0,.06)' }, ticks: { callback: (v) => '$' + Number(v).toLocaleString('es-MX') } },
      },
    },
  }), [d, pc]);

  const [a, m] = mes.split('-').map(Number);
  const H = d?.hoy || { citas: 0, total: 0 };
  const M = d?.mes || { citas: 0, total: 0, cobrado: 0, pagos: 0, sinCosto: [] as Cita[] };
  const ADE = d?.adeudos || [];
  const pend = ADE.reduce((x, a) => x + a.saldo, 0);
  const S = d?.serie || [];
  const tc = S.reduce((x, s) => x + s.citas, 0), tt = S.reduce((x, s) => x + s.total, 0);
  const notas: string[] = [];
  if (!M.pagos && M.total > 0) notas.push('El «Cobrado» solo suma los pagos registrados en «Pagos y adeudos».');
  notas.push('El costo se guarda en cada cita al agendarla; si una cita no lo tiene, se usa el costo actual del paciente.');
  notas.push('Pendiente de cobro = lo que debe cada paciente al cierre del mes: todas sus sesiones realizadas menos todos sus pagos (un pago de otro mes o un anticipo se acomoda con su paciente).');

  function exportarCSV() {
    if (!d) return;
    const q = (v: string | number) => '"' + String(v).replace(/"/g, '""') + '"';
    const L = [[q('Reporte financiero'), q(MESES[m - 1] + ' ' + a)].join(','), '', ['Concepto', 'Mes'].map(q).join(','),
      [q('Citas realizadas'), M.citas].join(','), [q('Ingreso devengado'), M.total.toFixed(2)].join(','),
      [q('Centro'), (M.total * pc).toFixed(2)].join(','), [q('Psicologo'), (M.total * (1 - pc)).toFixed(2)].join(','),
      [q('Cobrado'), M.cobrado.toFixed(2)].join(','), [q('Pendiente de cobro (por paciente)'), pend.toFixed(2)].join(','), [q('Citas sin costo'), M.sinCosto.length].join(','), '', ['Mes', 'Citas', 'Devengado', 'Centro', 'Psicologo'].map(q).join(',')];
    S.forEach((s) => L.push([q(s.mes), s.citas, s.total.toFixed(2), (s.total * pc).toFixed(2), (s.total * (1 - pc)).toFixed(2)].join(',')));
    const el = document.createElement('a');
    el.href = URL.createObjectURL(new Blob(['﻿' + L.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    el.download = 'reporte_financiero_' + mes + '.csv'; el.click();
  }

  return (
    <div className="vista-fin">
      <PestanasFinanzas activa="finanzas" />
      <div className="rep-acciones no-imprimir">
        <label htmlFor="fin_mes">Mes del reporte</label>
        <input type="month" id="fin_mes" value={mes} onChange={(e) => e.target.value && setMes(e.target.value)} />
        <button className="boton sec chico" onClick={() => setMes(hoy.slice(0, 7))}>Mes actual</button>
        <button className="boton sec chico" onClick={exportarCSV}>📥 Exportar CSV</button>
        <button className="boton sec chico" onClick={() => window.print()}>🖨 Imprimir / PDF</button>
        <button className="boton chico" onClick={cargar}>↺ Actualizar</button>
      </div>
      {error && <p className="error no-imprimir">{error}</p>}

      <div className="rep">
        <div className="rep-cab">
          <LogoCons />
          <div><div className="rep-org"><NombreCons /></div><h1>Reporte financiero</h1></div>
          <div className="rep-meta"><b>{MESES[m - 1]} {a}</b>Emitido: {new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' })}<br />{actualizado}</div>
        </div>

        <h2>Indicadores del mes</h2>
        <div className="rep-kpis">
          <div className="rep-kpi"><div className="k">Citas realizadas</div><div className="v">{M.citas}</div><div className="n">{M.citas ? 'Promedio ' + fin$(M.total / M.citas) + ' por cita' : '—'}</div></div>
          <div className="rep-kpi"><div className="k">Ingreso devengado</div><div className="v">{fin$(M.total)}</div><div className="n">Citas realizadas × costo</div></div>
          <div className="rep-kpi"><div className="k">Cobrado</div><div className="v">{fin$(M.cobrado)}</div><div className="n">{M.pagos ? M.pagos + ' pago(s) registrados' : 'Sin pagos registrados'}</div></div>
          <div className={'rep-kpi' + (pend > 0.01 ? ' alerta' : '')}><div className="k">Pendiente de cobro</div><div className="v">{fin$(pend)}</div>
            <div className="n">{pend > 0.01 ? ADE.length + ' paciente(s) con saldo al ' + (hasta(mes, hoy)) : 'Nadie debe'}</div></div>
        </div>

        <h2>Distribución de ingresos</h2>
        <table>
          <thead><tr><th>Concepto</th><th className="num">Hoy · {hoy.slice(8, 10)}/{hoy.slice(5, 7)}</th><th className="num">Mes</th></tr></thead>
          <tbody>
            <tr><td>Citas realizadas</td><td className="num">{H.citas}</td><td className="num">{M.citas}</td></tr>
            <tr><td>Ingreso devengado</td><td className="num">{fin$(H.total)}</td><td className="num">{fin$(M.total)}</td></tr>
            <tr><td>Centro ({Math.round(pc * 100)}%)</td><td className="num">{fin$(H.total * pc)}</td><td className="num">{fin$(M.total * pc)}</td></tr>
            <tr><td>Psicólogo ({Math.round((1 - pc) * 100)}%)</td><td className="num">{fin$(H.total * (1 - pc))}</td><td className="num">{fin$(M.total * (1 - pc))}</td></tr>
          </tbody>
        </table>

        <h2>Tendencia de los últimos 6 meses</h2>
        <div className="rep-graf">{grafica && <Grafica config={grafica} />}</div>
        <table>
          <thead><tr><th>Mes</th><th className="num">Citas</th><th className="num">Devengado</th><th className="num">Centro</th><th className="num">Psicólogo</th><th className="num">Vs. mes anterior</th></tr></thead>
          <tbody>
            {!d ? <tr><td colSpan={6} style={{ textAlign: 'center' }} className="mutado">Cargando…</td></tr> : S.map((s, i) => {
              const prev = i > 0 ? S[i - 1].total : 0;
              const dv = prev ? ((s.total - prev) / prev) * 100 : null;
              return (
                <tr key={s.mes}>
                  <td>{MESES[Number(s.mes.slice(5, 7)) - 1]} {s.mes.slice(0, 4)}</td><td className="num">{s.citas}</td><td className="num">{fin$(s.total)}</td>
                  <td className="num">{fin$(s.total * pc)}</td><td className="num">{fin$(s.total * (1 - pc))}</td>
                  <td className="num">{dv == null ? '—' : <span className={dv >= 0 ? 'sube' : 'baja'}>{dv >= 0 ? '▲ ' : '▼ '}{Math.abs(dv).toFixed(0)}%</span>}</td>
                </tr>
              );
            })}
            {d && <tr className="total"><td>Total 6 meses</td><td className="num">{tc}</td><td className="num">{fin$(tt)}</td><td className="num">{fin$(tt * pc)}</td><td className="num">{fin$(tt * (1 - pc))}</td><td className="num">Prom. {fin$(tt / 6)}/mes</td></tr>}
          </tbody>
        </table>
        {M.sinCosto.length > 0 && (
          <div className="rep-sincosto">
            <button type="button" className="no-imprimir" onClick={() => setVerSin((v) => !v)}>
              ⚠️ {M.sinCosto.length} cita(s) realizadas este mes no tienen costo y cuentan $0 en el devengado. {verSin ? 'Ocultar ▴' : 'Ver cuáles ▾'}
            </button>
            <div className="solo-imprimir">⚠️ {M.sinCosto.length} cita(s) realizadas este mes no tienen costo y cuentan $0 en el devengado.</div>
            {verSin && (
              <table className="no-imprimir"><thead><tr><th>Fecha</th><th>Paciente</th><th></th></tr></thead><tbody>
                {M.sinCosto.map((c, i) => (
                  <tr key={i}><td>{c.fecha.slice(8, 10)}/{c.fecha.slice(5, 7)}</td><td>{c.pacientes?.nombre_completo} <span className="mutado">· {c.pacientes?.codigo}</span></td>
                    <td className="num"><Link href={'/pacientes/' + c.paciente_id + '/datos'}>Capturar costo →</Link></td></tr>
                ))}
              </tbody></table>
            )}
          </div>
        )}
        {ADE.length > 0 && (
          <>
            <h2>Pendiente de cobro por paciente</h2>
            <table>
              <thead><tr><th>Paciente</th><th className="num">Sesiones realizadas</th><th className="num">Devengado</th><th className="num">Pagado</th><th className="num">Debe</th></tr></thead>
              <tbody>
                {ADE.map((a) => (
                  <tr key={a.id}><td>{a.nombre} <span className="mutado">· {a.codigo}</span></td><td className="num">{a.sesiones}</td><td className="num">{fin$(a.devengado)}</td><td className="num">{fin$(a.pagado)}</td><td className="num"><b>{fin$(a.saldo)}</b></td></tr>
                ))}
                <tr className="total"><td>Total</td><td className="num">{ADE.reduce((x, a) => x + a.sesiones, 0)}</td><td className="num">{fin$(ADE.reduce((x, a) => x + a.devengado, 0))}</td><td className="num">{fin$(ADE.reduce((x, a) => x + a.pagado, 0))}</td><td className="num">{fin$(pend)}</td></tr>
              </tbody>
            </table>
          </>
        )}
        <div className="rep-notas">{notas.map((n) => <div key={n}>{n}</div>)}</div>
        <div className="rep-pie"><span>Documento interno · Información confidencial</span><span>Devengado = citas marcadas «Realizada» × costo de la sesión</span></div>
      </div>
    </div>
  );
}
