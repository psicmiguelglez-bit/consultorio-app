'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { useCons } from '@/components/ConsDatos';
import { folioTxt, enLetras, dinero, textoWhatsApp, tieneFiscales, nombreRegimen, nombreUso, rfcValido, REGIMENES, USOS_CFDI, type Recibo, type DatosFiscales } from '@/lib/recibos';

const fechaTxt = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

/** Hoja del recibo (pantalla e impresión) */
function Hoja({ r, cedula, responsable }: { r: Recibo; cedula: string; responsable: string }) {
  const K = useCons();
  const f = r.datos_fiscales || {};
  return (
    <div className="recibo-hoja">
      {r.cancelado && <div className="recibo-sello">CANCELADO</div>}
      <div className="recibo-cab">
        {K.logo && <img src={K.logo} alt="" />}
        <div className="recibo-cons">
          <b>{K.nombre}</b>
          {K.domicilio && <span>{K.domicilio}</span>}
          {K.telefono && <span>Tel. {K.telefono}</span>}
        </div>
        <div className="recibo-folio"><small>RECIBO DE PAGO</small><b>{folioTxt(r.folio)}</b><span>{fechaTxt(r.fecha)}</span></div>
      </div>
      <div className="recibo-cuerpo">
        <p>Recibí de <b>{r.recibi_de}</b> la cantidad de</p>
        <div className="recibo-monto"><b>{dinero(r.monto)}</b><span>({enLetras(Number(r.monto))})</span></div>
        <table className="recibo-tabla"><tbody>
          <tr><th>Concepto</th><td>{r.concepto || 'Servicios psicológicos'}</td></tr>
          {r.recibi_de !== r.paciente_nombre && <tr><th>Paciente</th><td>{r.paciente_nombre}</td></tr>}
          <tr><th>Forma de pago</th><td>{r.metodo}</td></tr>
          {tieneFiscales(f) && <tr><th>Datos para factura</th><td>{[f.rfc && 'RFC ' + f.rfc, f.razon_social, f.regimen && 'Régimen ' + f.regimen + ' ' + nombreRegimen(f.regimen), f.cp && 'C.P. ' + f.cp, f.uso_cfdi && 'Uso ' + f.uso_cfdi + ' ' + nombreUso(f.uso_cfdi)].filter(Boolean).join(' · ')}</td></tr>}
        </tbody></table>
        {r.cancelado && <p className="recibo-cancel">Cancelado: {r.motivo_cancelacion}</p>}
      </div>
      <div className="recibo-pie">
        <div className="recibo-firma"><span />Recibió: {responsable || K.responsable || K.nombre}{cedula ? ' · Céd. prof. ' + cedula : ''}</div>
        <p>Este recibo ampara el pago descrito. No es un comprobante fiscal (CFDI){tieneFiscales(f) ? '; la factura se emite por separado con los datos indicados' : ''}.</p>
      </div>
    </div>
  );
}

/** Ventana con el recibo: imprimir o guardar PDF, enviar por WhatsApp, cancelar (administrador) */
export function VerRecibo({ id, onCerrar, onCambio }: { id: string; onCerrar: () => void; onCambio?: () => void }) {
  const K = useCons();
  const [r, setR] = useState<Recibo | null>(null);
  const [tel, setTel] = useState('');
  const [cedula, setCedula] = useState('');
  const [responsable, setResponsable] = useState('');
  const [admin, setAdmin] = useState(false);
  const [error, setError] = useState('');
  const [imprimiendo, setImprimiendo] = useState(false);

  async function cargar() {
    const sb = crearClienteNavegador();
    const { data, error } = await sb.from('recibos').select('*').eq('id', id).maybeSingle();
    if (error || !data) { setError(error?.message || 'No encontré el recibo.'); return; }
    setR(data as Recibo);
    const { data: p } = await sb.from('pacientes').select('telefono').eq('id', (data as Recibo).paciente_id).maybeSingle();
    setTel(((p as { telefono?: string } | null)?.telefono || '').replace(/\D/g, ''));
  }
  useEffect(() => {
    cargar();
    miConsultorio().then((m) => { setAdmin(m.rol === 'admin'); setCedula(m.cedula || ''); setResponsable(m.nombre || ''); }).catch(() => {});
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!imprimiendo) return;
    document.body.classList.add('imp-recibo');
    const t = setTimeout(() => { window.print(); document.body.classList.remove('imp-recibo'); setImprimiendo(false); }, 250);
    return () => { clearTimeout(t); document.body.classList.remove('imp-recibo'); };
  }, [imprimiendo]);

  async function cancelar() {
    if (!r) return;
    const motivo = window.prompt('¿Por qué se cancela el recibo ' + folioTxt(r.folio) + '? (el folio no se vuelve a usar)');
    if (!motivo) return;
    const { error } = await crearClienteNavegador().rpc('cancelar_recibo', { p_recibo: r.id, p_motivo: motivo });
    if (error) { setError(error.message); return; }
    await anotarBitacora('CANCELAR_RECIBO', 'recibos', r.id, folioTxt(r.folio) + ': ' + motivo);
    cargar(); onCambio?.();
  }

  const wa = r ? 'https://wa.me/' + (tel.length === 10 ? '52' + tel : tel) + '?text=' + encodeURIComponent(textoWhatsApp(r, K.nombre)) : '';
  return (
    <div className="modal-fondo no-imprimir" onClick={onCerrar}>
      <div className="modal" style={{ maxWidth: 720 }} onClick={(e) => e.stopPropagation()}>
        <div className="fila-titulo" style={{ marginBottom: 8 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>🧾 Recibo {r ? folioTxt(r.folio) : ''}</h2>
          <button className="boton sec chico" onClick={onCerrar}>✕</button>
        </div>
        {error && <p className="error">{error}</p>}
        {r && <>
          <Hoja r={r} cedula={cedula} responsable={responsable} />
          <div className="acciones" style={{ position: 'static', flexWrap: 'wrap' }}>
            <button className="boton chico" onClick={() => setImprimiendo(true)}>🖨 Imprimir / PDF</button>
            {tel ? <a className="boton sec chico" href={wa} target="_blank" rel="noreferrer">💬 Enviar por WhatsApp</a>
              : <a className="boton sec chico" href={wa} target="_blank" rel="noreferrer" title="El paciente no tiene teléfono: elija el contacto en WhatsApp">💬 WhatsApp (elegir contacto)</a>}
            {admin && !r.cancelado && <button className="boton sec chico" onClick={cancelar}>Cancelar recibo</button>}
          </div>
        </>}
      </div>
      {r && imprimiendo && createPortal(<div id="recibo-print"><Hoja r={r} cedula={cedula} responsable={responsable} /></div>, document.body)}
    </div>
  );
}

/** Emitir el recibo de un pago: pregunta quién pagó y revisa los datos para factura; si ya tenía recibo, lo abre */
export function EmitirRecibo({ pago, onCerrar, onListo }: {
  pago: { id: string; paciente_id: string; monto: number; fecha: string; nombre: string };
  onCerrar: () => void; onListo: (reciboId: string) => void;
}) {
  const [recibiDe, setRecibiDe] = useState(pago.nombre);
  const [opciones, setOpciones] = useState<string[]>([]);
  const [fis, setFis] = useState<DatosFiscales>({});
  const [editarFis, setEditarFis] = useState(false);
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    const sb = crearClienteNavegador();
    sb.from('recibos').select('id').eq('pago_id', pago.id).maybeSingle().then(({ data }) => { if (data) onListo((data as { id: string }).id); else setListo(true); });
    sb.from('pacientes').select('nombre_completo, datos, datos_fiscales').eq('id', pago.paciente_id).maybeSingle().then(({ data }) => {
      const p = data as { nombre_completo: string; datos: Record<string, string> | null; datos_fiscales: DatosFiscales | null } | null;
      if (!p) return;
      const d = p.datos || {};
      setOpciones(Array.from(new Set([p.nombre_completo, d.madre_nombre, d.padre_nombre, d.tutor_legal].filter((x): x is string => !!x && !!x.trim()))));
      setFis(p.datos_fiscales || {});
    });
  }, [pago.id, pago.paciente_id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function emitir() {
    setError(''); setGuardando(true);
    try {
      const sb = crearClienteNavegador();
      if (editarFis) {
        if (fis.rfc && !rfcValido(fis.rfc)) throw new Error('El RFC no tiene el formato correcto (12 o 13 caracteres).');
        const { error: e1 } = await sb.from('pacientes').update({ datos_fiscales: { ...fis, rfc: (fis.rfc || '').toUpperCase().trim() } }).eq('id', pago.paciente_id);
        if (e1) throw e1;
      }
      const { data, error } = await sb.rpc('emitir_recibo', { p_pago: pago.id, p_recibi_de: recibiDe });
      if (error) throw error;
      const r = data as Recibo;
      await anotarBitacora('RECIBO', 'recibos', r.id, folioTxt(r.folio) + ' ' + recibiDe + ' ' + pago.monto);
      onListo(r.id);
    } catch (e) { setError((e as Error).message.includes('emitir_recibo') ? 'Falta correr en Supabase el SQL 22 (recibos).' : (e as Error).message); }
    finally { setGuardando(false); }
  }

  if (!listo) return null;
  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="fila-titulo" style={{ marginBottom: 6 }}><h2 style={{ margin: 0, fontSize: 18 }}>🧾 Emitir recibo</h2><button className="boton sec chico" onClick={onCerrar}>✕</button></div>
        <p className="mutado" style={{ marginTop: 0 }}>{pago.nombre} · {dinero(pago.monto)} · {pago.fecha.split('-').reverse().join('/')}. El folio es consecutivo y no se repite.</p>
        <label>Recibí de (quien paga)</label>
        <input value={recibiDe} onChange={(e) => setRecibiDe(e.target.value)} list="recibi-opciones" />
        <datalist id="recibi-opciones">{opciones.map((o) => <option key={o} value={o} />)}</datalist>
        <div style={{ marginTop: 12 }}>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="checkbox" style={{ width: 'auto' }} checked={editarFis || tieneFiscales(fis)} onChange={(e) => setEditarFis(e.target.checked)} /> Pide factura (datos para el contador)
          </label>
          {(editarFis || tieneFiscales(fis)) && <FormFiscal v={fis} onCambio={(x) => { setFis(x); setEditarFis(true); }} />}
        </div>
        <div className="acciones" style={{ position: 'static' }}>
          <button className="boton chico" disabled={guardando} onClick={emitir}>{guardando ? 'Emitiendo…' : '🧾 Emitir recibo'}</button>
          <span className="error" style={{ margin: 0 }}>{error}</span>
        </div>
      </div>
    </div>
  );
}

/** Campos de los datos para factura (CFDI 4.0) */
export function FormFiscal({ v, onCambio }: { v: DatosFiscales; onCambio: (d: DatosFiscales) => void }) {
  const s = (k: keyof DatosFiscales) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onCambio({ ...v, [k]: e.target.value });
  return (
    <div className="rejilla" style={{ marginTop: 6 }}>
      <div><label>RFC</label><input value={v.rfc || ''} onChange={s('rfc')} maxLength={13} style={{ textTransform: 'uppercase' }} placeholder="XAXX010101000" /></div>
      <div><label>Nombre o razón social (como en la constancia)</label><input value={v.razon_social || ''} onChange={s('razon_social')} /></div>
      <div><label>Régimen fiscal</label><select value={v.regimen || ''} onChange={s('regimen')}><option value="">—</option>{REGIMENES.map(([c, n]) => <option key={c} value={c}>{c} · {n}</option>)}</select></div>
      <div><label>C.P. fiscal</label><input value={v.cp || ''} onChange={s('cp')} maxLength={5} inputMode="numeric" /></div>
      <div><label>Uso del CFDI</label><select value={v.uso_cfdi || ''} onChange={s('uso_cfdi')}><option value="">—</option>{USOS_CFDI.map(([c, n]) => <option key={c} value={c}>{c} · {n}</option>)}</select></div>
      <div><label>Correo para la factura</label><input type="email" value={v.correo || ''} onChange={s('correo')} /></div>
    </div>
  );
}
