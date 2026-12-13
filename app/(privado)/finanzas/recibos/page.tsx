'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { hoyISO, sinAcentos, fechaCorta } from '@/lib/opciones';
import PestanasFinanzas from '@/components/PestanasFinanzas';
import { VerRecibo, EmitirRecibo, FormFiscal } from '@/components/Recibos';
import { anotarBitacora } from '@/lib/consultorio';
import { folioTxt, dinero, tieneFiscales, filaContador, ENC_CONTADOR, rfcValido, type Recibo, type DatosFiscales } from '@/lib/recibos';

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
function mesMas(ym: string, n: number) { const [a, m] = ym.split('-').map(Number); return new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7); }
function finDeMes(ym: string) { const [a, m] = ym.split('-').map(Number); return new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10); }
type PagoSin = { id: string; fecha: string; monto: number; metodo: string; concepto: string | null; paciente_id: string; pacientes: { nombre_completo: string } | null };

export default function Recibos() {
  const [mes, setMes] = useState(hoyISO().slice(0, 7));
  const [q, setQ] = useState('');
  const [soloFactura, setSoloFactura] = useState(false);
  const [recibos, setRecibos] = useState<Recibo[]>([]);
  const [sinRecibo, setSinRecibo] = useState<PagoSin[]>([]);
  const [ver, setVer] = useState<string | null>(null);
  const [emitir, setEmitir] = useState<PagoSin | null>(null);
  const [fiscal, setFiscal] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    setCargando(true); setError('');
    const sb = crearClienteNavegador();
    const desde = mes + '-01', hasta = finDeMes(mes);
    const [r, p] = await Promise.all([
      sb.from('recibos').select('*').gte('fecha', desde).lte('fecha', hasta).order('folio', { ascending: false }),
      sb.from('pagos').select('id, fecha, monto, metodo, concepto, paciente_id, pacientes(nombre_completo)').gte('fecha', desde).lte('fecha', hasta).eq('anulado', false).order('fecha', { ascending: false }),
    ]);
    if (r.error) setError(/recibos/.test(r.error.message) ? 'Falta correr en Supabase el SQL 22 (pendientes, materiales y recibos).' : r.error.message);
    const R = (r.data as Recibo[]) || [];
    setRecibos(R);
    const con = new Set(R.map((x) => x.pago_id));
    setSinRecibo(((p.data as unknown as PagoSin[]) || []).filter((x) => !con.has(x.id)));
    setCargando(false);
  }, [mes]);
  useEffect(() => { cargar(); }, [cargar]);

  const lista = useMemo(() => {
    const pal = sinAcentos(q).split(/\s+/).filter(Boolean);
    return recibos.filter((r) => (!soloFactura || tieneFiscales(r.datos_fiscales)) &&
      pal.every((w) => sinAcentos(`${r.paciente_nombre} ${r.recibi_de} ${folioTxt(r.folio)} ${r.datos_fiscales?.rfc || ''}`).includes(w)));
  }, [recibos, q, soloFactura]);
  const vigentes = recibos.filter((r) => !r.cancelado);
  const total = vigentes.reduce((a, r) => a + Number(r.monto), 0);
  const conFactura = vigentes.filter((r) => tieneFiscales(r.datos_fiscales));
  const [anio, nmes] = mes.split('-').map(Number);

  function exportar(soloF: boolean) {
    const filas = [ENC_CONTADOR].concat((soloF ? recibos.filter((r) => tieneFiscales(r.datos_fiscales)) : recibos).slice().sort((a, b) => a.folio - b.folio).map(filaContador));
    const csv = '﻿' + filas.map((f) => f.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `recibos_${soloF ? 'para_facturar_' : ''}${mes}.csv`; a.click();
  }

  return (
    <div className="fin">
      <PestanasFinanzas activa="recibos" />
      <div className="fila-titulo">
        <div><h1>🧾 Recibos</h1><div className="mutado">Un recibo con folio por cada pago · imprimir, PDF o WhatsApp · datos para factura</div></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="boton sec chico" onClick={() => setFiscal(true)}>🗂 Datos para factura de un paciente</button>
          <button className="boton sec chico" data-tour="rec-contador" onClick={() => exportar(true)} disabled={!conFactura.length}>⬇ Para el contador ({conFactura.length})</button>
          <button className="boton sec chico" onClick={() => exportar(false)} disabled={!recibos.length}>⬇ Todos (CSV)</button>
        </div>
      </div>
      <div className="buscador">
        <button className="chip" onClick={() => setMes(mesMas(mes, -1))}>← Mes anterior</button>
        <b style={{ fontSize: 17, minWidth: 150, textAlign: 'center' }}>{MESES[nmes - 1]} {anio}</b>
        <button className="chip" onClick={() => setMes(mesMas(mes, 1))}>Mes siguiente →</button>
        <button className="chip" onClick={() => setMes(hoyISO().slice(0, 7))}>Este mes</button>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="kpis" data-tour="rec-kpis" style={{ opacity: cargando ? 0.5 : 1 }}>
        <div className="kpi"><small>Recibos vigentes</small><b>{vigentes.length}</b><span>{recibos.length - vigentes.length} cancelados</span></div>
        <div className="kpi"><small>Total en recibos</small><b>{dinero(total)}</b><span>del mes</span></div>
        <div className="kpi"><small>Piden factura</small><b>{conFactura.length}</b><span>{dinero(conFactura.reduce((a, r) => a + Number(r.monto), 0))}</span></div>
        <div className="kpi"><small>Pagos sin recibo</small><b className={sinRecibo.length ? 'alerta' : ''}>{sinRecibo.length}</b><span>del mes</span></div>
      </div>

      {sinRecibo.length > 0 && (
        <div className="seccion">
          <h2>Pagos del mes sin recibo</h2>
          <table className="tabla compacta">
            <thead><tr><th>Fecha</th><th>Paciente</th><th>Concepto</th><th>Método</th><th>Monto</th><th /></tr></thead>
            <tbody>{sinRecibo.slice(0, 30).map((p) => (
              <tr key={p.id}><td>{fechaCorta(p.fecha).slice(0, 5)}</td><td>{p.pacientes?.nombre_completo}</td><td>{p.concepto || ''}</td><td>{p.metodo}</td><td><b>{dinero(p.monto)}</b></td>
                <td><button className="chip" onClick={() => setEmitir(p)}>🧾 Emitir recibo</button></td></tr>
            ))}</tbody>
          </table>
        </div>
      )}

      <div className="seccion">
        <div className="fila-titulo" style={{ marginBottom: 8 }}>
          <h2 style={{ margin: 0 }}>Recibos emitidos</h2>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <input placeholder="Buscar paciente, folio o RFC…" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 240 }} />
            <button className={'chip' + (soloFactura ? ' on' : '')} onClick={() => setSoloFactura(!soloFactura)}>Solo los que piden factura</button>
          </div>
        </div>
        {lista.length === 0 ? <p className="mutado">{cargando ? 'Cargando…' : 'No hay recibos en este mes.'}</p> : (
          <table className="tabla compacta">
            <thead><tr><th>Folio</th><th>Fecha</th><th>Recibí de</th><th>Paciente</th><th>Monto</th><th>Factura</th><th /></tr></thead>
            <tbody>{lista.map((r) => (
              <tr key={r.id} className="clic" onClick={() => setVer(r.id)} style={r.cancelado ? { opacity: 0.55 } : undefined}>
                <td><b>{folioTxt(r.folio)}</b>{r.cancelado && <span className="mutado"> · cancelado</span>}</td>
                <td>{fechaCorta(r.fecha)}</td><td>{r.recibi_de}</td><td>{r.paciente_nombre}</td>
                <td style={r.cancelado ? { textDecoration: 'line-through' } : undefined}><b>{dinero(r.monto)}</b></td>
                <td>{tieneFiscales(r.datos_fiscales) ? r.datos_fiscales?.rfc || 'Sí' : <span className="mutado">—</span>}</td>
                <td><button className="chip">Ver</button></td>
              </tr>
            ))}</tbody>
          </table>
        )}
        <p className="mutado" style={{ marginBottom: 0 }}>Los recibos no se borran: se cancelan con su motivo y el folio no se vuelve a usar. Si se anula un pago, su recibo se cancela solo.</p>
      </div>

      {ver && <VerRecibo id={ver} onCerrar={() => setVer(null)} onCambio={cargar} />}
      {emitir && <EmitirRecibo pago={{ id: emitir.id, paciente_id: emitir.paciente_id, monto: Number(emitir.monto), fecha: emitir.fecha, nombre: emitir.pacientes?.nombre_completo || '' }}
        onCerrar={() => setEmitir(null)} onListo={(id) => { setEmitir(null); cargar(); setVer(id); }} />}
      {fiscal && <DatosFiscalesPaciente onCerrar={() => setFiscal(false)} />}
    </div>
  );
}

/** Buscar a un paciente y guardar sus datos para factura (se copian a cada recibo que se emita después) */
function DatosFiscalesPaciente({ onCerrar }: { onCerrar: () => void }) {
  const [pacs, setPacs] = useState<{ id: string; nombre_completo: string; codigo: string; datos_fiscales: DatosFiscales | null }[]>([]);
  const [q, setQ] = useState('');
  const [pac, setPac] = useState<{ id: string; nombre: string } | null>(null);
  const [v, setV] = useState<DatosFiscales>({});
  const [msg, setMsg] = useState('');
  useEffect(() => {
    crearClienteNavegador().from('pacientes').select('id, nombre_completo, codigo, datos_fiscales').order('nombre_completo')
      .then(({ data }) => setPacs((data as typeof pacs) || []));
  }, []);
  const lista = useMemo(() => {
    const pal = sinAcentos(q).split(/\s+/).filter(Boolean);
    return pal.length ? pacs.filter((p) => pal.every((w) => sinAcentos(p.nombre_completo + ' ' + p.codigo).includes(w))).slice(0, 8) : [];
  }, [q, pacs]);
  async function guardar() {
    if (!pac) return;
    if (v.rfc && !rfcValido(v.rfc)) { setMsg('El RFC no tiene el formato correcto (12 o 13 caracteres).'); return; }
    const { error } = await crearClienteNavegador().from('pacientes').update({ datos_fiscales: { ...v, rfc: (v.rfc || '').toUpperCase().trim() } }).eq('id', pac.id);
    if (error) { setMsg(error.message); return; }
    await anotarBitacora('DATOS_FISCALES', 'pacientes', pac.id, pac.nombre);
    setMsg('✔ Guardado. Los próximos recibos de este paciente llevarán estos datos.');
  }
  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="fila-titulo" style={{ marginBottom: 6 }}><h2 style={{ margin: 0, fontSize: 18 }}>🗂 Datos para factura</h2><button className="boton sec chico" onClick={onCerrar}>✕</button></div>
        <p className="mutado" style={{ marginTop: 0 }}>La plataforma no timbra facturas: guarda los datos para pasárselos a su contador (exportación «Para el contador»).</p>
        {pac ? <div className="elegido"><b>{pac.nombre}</b><button className="chip" onClick={() => { setPac(null); setMsg(''); }}>Cambiar</button></div> : (<>
          <input autoFocus placeholder="Escriba el nombre del paciente…" value={q} onChange={(e) => setQ(e.target.value)} />
          {lista.length > 0 && <div className="sugerencias">{lista.map((p) => (
            <button key={p.id} onClick={() => { setPac({ id: p.id, nombre: p.nombre_completo }); setV(p.datos_fiscales || {}); }}>{p.nombre_completo} <span className="mutado">· {p.codigo}{tieneFiscales(p.datos_fiscales) ? ' · ' + (p.datos_fiscales?.rfc || 'con datos') : ''}</span></button>
          ))}</div>}
        </>)}
        {pac && <FormFiscal v={v} onCambio={(x) => { setV(x); setMsg(''); }} />}
        <div className="acciones" style={{ position: 'static' }}>
          {pac && <button className="boton chico" onClick={guardar}>💾 Guardar</button>}
          <span className={msg.startsWith('✔') ? '' : 'error'} style={{ margin: 0, color: msg.startsWith('✔') ? '#166534' : undefined, fontWeight: 600 }}>{msg}</span>
        </div>
      </div>
    </div>
  );
}
