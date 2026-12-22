'use client';
import { useCallback, useEffect, useState } from 'react';
import { MessageCircle, CheckCircle2, RefreshCw, Clock, BellRing, ChevronDown, ChevronRight, Video } from 'lucide-react';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { hora12 } from '@/lib/fechas';
import { enviarRecordatorio, hoyLocal, mananaLocal, type CitaRec } from '@/lib/recordatorios';

type Fila = CitaRec & { confirmacion?: string | null; confirmacion_nota?: string | null; recordatorio_en?: string | null };

/** Panel «Citas de mañana»: un toque por paciente para mandar el recordatorio por WhatsApp, y quién ya confirmó. */
export default function RecordatoriosCitas({ siempreAbierto = false }: { siempreAbierto?: boolean }) {
  const [dia, setDia] = useState<'manana' | 'hoy'>('manana');
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [falta, setFalta] = useState(false);   // falta correr el SQL 29
  const [abierto, setAbierto] = useState(true);
  const [aviso, setAviso] = useState('');

  const cargar = useCallback(async () => {
    const f = dia === 'manana' ? mananaLocal() : hoyLocal();
    const sb = crearClienteNavegador();
    const { data, error } = await sb.from('citas')
      .select('id, fecha, hora_inicio, modalidad, confirm_token, confirmacion, confirmacion_nota, recordatorio_en, pacientes(nombre_completo, telefono)')
      .eq('fecha', f).eq('estatus', 'PROGRAMADA').order('hora_inicio');
    if (error) {
      setFalta(true);
      const r = await sb.from('citas').select('id, fecha, hora_inicio, modalidad, pacientes(nombre_completo, telefono)').eq('fecha', f).eq('estatus', 'PROGRAMADA').order('hora_inicio');
      setFilas((r.data || []) as unknown as Fila[]); return;
    }
    setFalta(false); setFilas((data || []) as unknown as Fila[]);
  }, [dia]);
  useEffect(() => { if (siempreAbierto) return; try { setAbierto(localStorage.getItem('rec_panel') !== '0'); } catch {} }, [siempreAbierto]);
  useEffect(() => { cargar(); const t = setInterval(cargar, 60000); return () => clearInterval(t); }, [cargar]);

  const mandar = async (c: Fila) => {
    if (!c.pacientes?.telefono) { setAviso('Ese paciente no tiene teléfono registrado.'); return; }
    const ok = await enviarRecordatorio(c);
    if (!ok) setAviso('Se mandó sin enlace de confirmación: falta correr el SQL 29 en Supabase.');
    cargar();
  };
  const alternar = () => { const n = !abierto; setAbierto(n); try { localStorage.setItem('rec_panel', n ? '1' : '0'); } catch {} };

  const L = filas || [];
  const sinAvisar = L.filter((c) => !c.recordatorio_en && !c.confirmacion).length;
  const conf = L.filter((c) => c.confirmacion === 'CONFIRMADA').length;
  const cambio = L.filter((c) => c.confirmacion === 'CAMBIO').length;
  const estado = (c: Fila) => c.confirmacion === 'CONFIRMADA' ? <span className="rec-chip ok"><CheckCircle2 size={14} /> Confirmó</span>
    : c.confirmacion === 'CAMBIO' ? <span className="rec-chip cambio"><RefreshCw size={14} /> Pide cambio</span>
    : c.recordatorio_en ? <span className="rec-chip espera"><Clock size={14} /> Avisado · sin respuesta</span>
    : <span className="rec-chip nada">Sin avisar</span>;

  return (
    <div className="rec-panel">
      <div className="rec-cab">
        <button type="button" className="rec-tit" onClick={alternar} aria-expanded={abierto}>
          {abierto ? <ChevronDown size={16} /> : <ChevronRight size={16} />}<span className="rec-cuadro"><BellRing size={16} /></span>
          Recordatorios · citas de {dia === 'manana' ? 'mañana' : 'hoy'}
        </button>
        <div className="rec-resumen">
          {filas && <><b>{L.length}</b> citas · <b className="t-ok">{conf}</b> confirmadas{cambio ? <> · <b className="t-cambio">{cambio}</b> piden cambio</> : null} · <b>{sinAvisar}</b> por avisar</>}
        </div>
        <div className="rec-dias">
          <button type="button" className={'chip' + (dia === 'manana' ? ' on' : '')} onClick={() => setDia('manana')}>Mañana</button>
          <button type="button" className={'chip' + (dia === 'hoy' ? ' on' : '')} onClick={() => setDia('hoy')}>Hoy</button>
        </div>
      </div>
      {(abierto || siempreAbierto) && (
        <div className="rec-cuerpo">
          {falta && <div className="aviso" style={{ marginBottom: 8 }}>Para que el mensaje lleve el enlace «Confirmo / Necesito cambiar», corra una vez el archivo <b>SQL_29_recordatorios_citas.sql</b> en Supabase. Mientras tanto se manda el recordatorio de siempre.</div>}
          {aviso && <div className="aviso" style={{ marginBottom: 8 }} onClick={() => setAviso('')}>{aviso}</div>}
          {filas === null ? <div className="mutado">Cargando…</div> : !L.length ? <div className="mutado">No hay citas programadas para {dia === 'manana' ? 'mañana' : 'hoy'}.</div> : (
            <table className="rec-tabla"><tbody>
              {L.map((c) => (
                <tr key={c.id} className={c.confirmacion === 'CAMBIO' ? 'pide' : ''}>
                  <td className="rec-hora">{hora12(c.hora_inicio)}</td>
                  <td>{c.pacientes?.nombre_completo || '—'}{/virtual|l[ií]nea/i.test(c.modalidad || '') && <span className="rec-virtual"><Video size={13} /> en línea</span>}
                    {c.confirmacion === 'CAMBIO' && c.confirmacion_nota ? <div className="mutado">«{c.confirmacion_nota}»</div> : c.confirmacion === 'CAMBIO' ? <div className="mutado">Llámele para reagendar</div> : null}</td>
                  <td>{estado(c)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" className={'boton chico ' + (c.recordatorio_en || c.confirmacion ? 'sec' : '')} onClick={() => mandar(c)} disabled={!c.pacientes?.telefono} title={c.pacientes?.telefono ? 'Abre WhatsApp con el mensaje listo' : 'Sin teléfono registrado'}>
                      <MessageCircle size={15} style={{ verticalAlign: -3 }} /> {c.recordatorio_en || c.confirmacion ? 'Reenviar' : 'Enviar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody></table>
          )}
        </div>
      )}
    </div>
  );
}
