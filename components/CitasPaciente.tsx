'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora, verExpediente } from '@/lib/consultorio';
import { SERVICIOS, hoyISO, fechaCorta, edadDe } from '@/lib/opciones';
import { hora12, etiquetaEstatus } from '@/lib/fechas';
import { PLANTILLAS_SOAP, checklistBase, telWhatsApp, faltaTabla, AVISO_SQL, type Nota, type ItemChecklist } from '@/lib/expediente';
import PestanasPacientes from './PestanasPacientes';
import ProximaCita from './ProximaCita';
import NotaDetalle from './NotaDetalle';
import DocumentosDrive from './DocumentosDrive';
import { pdfNota, nombreNota, aDriveSiConectado } from '@/lib/expedientePDF';
import { cons } from '@/lib/marca';

type Pac = {
  id: string; codigo: string; nombre_completo: string; fecha_nacimiento: string | null; fecha_ingreso: string | null; tipo_paciente: string | null;
  tipo_servicio: string | null; telefono: string | null; correo: string | null; costo_consulta: number | null; estatus: string; datos: Record<string, string> | null;
};
type Cita = { id: string; fecha: string; hora_inicio: string; estatus: string; motivo: string | null };
const TIPOS_FAMILIA = ['Familia Unida', 'Familia Separada', 'Padre Ausente', 'Madre Ausente', 'Viven solos', 'Viven con los Abuelos'];

/** «Citas del paciente»: datos, nota SOAP, citas, notas y checklist (vista «historial» del original) */
export default function CitasPaciente({ id }: { id: string }) {
  const [p, setP] = useState<Pac | null>(null);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [notas, setNotas] = useState<Nota[]>([]);
  const [check, setCheck] = useState<ItemChecklist[]>([]);
  const [tab, setTab] = useState<'nota' | 'citas' | 'notas' | 'check'>('nota');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [toast, setToast] = useState('');
  const [verUpd, setVerUpd] = useState(false);
  const [verProx, setVerProx] = useState(false);
  const [verNota, setVerNota] = useState<Nota | null>(null);

  const avisar = (t: string) => { setToast(t); setTimeout(() => setToast(''), 3500); };

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const [a, b, c, d] = await Promise.all([
      sb.from('pacientes').select('*').eq('id', id).maybeSingle(),
      sb.from('citas').select('id, fecha, hora_inicio, estatus, motivo').eq('paciente_id', id).order('fecha', { ascending: false }).order('hora_inicio', { ascending: false }),
      sb.from('notas_sesion').select('*').eq('paciente_id', id).order('fecha', { ascending: false }).order('creado_en', { ascending: false }),
      sb.from('historial_clinico').select('checklist').eq('paciente_id', id).maybeSingle(),
    ]);
    if (a.error || !a.data) { setError(a.error?.message || 'No se encontró el paciente'); return; }
    const pac = a.data as Pac;
    setP(pac);
    if (pac) verExpediente(id, (pac as { codigo: string }).codigo);
    setCitas((b.data as Cita[]) || []);
    if (c.error || d.error) setAviso(faltaTabla(c.error?.message || d.error?.message) ? AVISO_SQL : (c.error?.message || d.error?.message || ''));
    setNotas((c.data as Nota[]) || []);
    const edad = edadDe(pac.fecha_nacimiento);
    const esMenor = pac.tipo_paciente === 'Menor' || (edad != null && edad < 18);
    setCheck(((d.data as { checklist: ItemChecklist[] | null } | null)?.checklist) || checklistBase(esMenor));
  }, [id]);
  useEffect(() => { cargar(); }, [cargar]);

  if (error) return <><PestanasPacientes activa="citas" /><p className="error">{error}</p></>;
  if (!p) return <><PestanasPacientes activa="citas" id={id} /><p className="mutado">Cargando…</p></>;

  const d = p.datos || {};
  const realizadas = citas.filter((c) => c.estatus === 'REALIZADA').length;
  const edad = edadDe(p.fecha_nacimiento);
  const esMenor = p.tipo_paciente === 'Menor' || (edad != null && edad < 18);

  function whatsapp() {
    const t = telWhatsApp(p!.telefono);
    if (!t) { avisar('El paciente no tiene teléfono registrado'); return; }
    const msj = `Hola ${p!.nombre_completo}, le escribimos de ${cons().nombre} para recordarle su próxima cita. ¿En qué podemos ayudarle?`;
    window.open('https://wa.me/' + t + '?text=' + encodeURIComponent(msj), '_blank');
  }

  async function cambiarEstatus(c: Cita, estatus: string) {
    if (estatus === 'CANCELADA' && !confirm('¿Cancelar la cita del ' + fechaCorta(c.fecha) + ' a las ' + hora12(c.hora_inicio) + '?')) return;
    const { error } = await crearClienteNavegador().from('citas').update({ estatus }).eq('id', c.id);
    if (error) { avisar('No se pudo: ' + error.message); return; }
    await anotarBitacora('ESTATUS', 'citas', c.id, p!.nombre_completo + ' → ' + estatus);
    avisar('Cita marcada como ' + etiquetaEstatus(estatus).toLowerCase());
    cargar();
  }

  return (
    <>
      <PestanasPacientes activa="citas" id={id} />
      <div className="page-header">
        <div><h2>Historial del Paciente</h2><p>Información completa y notas de sesión</p></div>
      </div>
      {aviso && <p className="aviso">{aviso}</p>}
      {toast && <div className="ok-msg">✅ {toast}</div>}

      <div className="no-imprimir" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Link href="/pacientes?ir=citas" className="boton sec chico">← Buscar otro</Link>
        <button className="boton chico btn-wa" onClick={whatsapp}>📱 WhatsApp</button>
        <button className="boton chico" style={{ background: '#f59e0b' }} onClick={() => setVerProx(true)}>📅 Próxima Cita</button>
        <Link href={'/ruta?paciente=' + encodeURIComponent(p.codigo)} className="boton sec chico">🧭 Ruta clínica</Link>
        <button className="boton chico" onClick={() => setVerUpd((v) => !v)}>✏️ Actualizar Datos</button>
      </div>

      {verUpd && <ActualizarDatos p={p} onCerrar={() => setVerUpd(false)} onListo={() => { setVerUpd(false); avisar('Datos actualizados'); cargar(); }} />}
      {verProx && <ProximaCita paciente={{ id: p.id, nombre: p.nombre_completo, codigo: p.codigo }} onCerrar={() => setVerProx(false)} onListo={(m) => { setVerProx(false); avisar(m); cargar(); }} />}
      {verNota && <NotaDetalle nota={verNota} paciente={p} onCerrar={() => setVerNota(null)} />}

      <div className="patient-info-grid">
        <div>
          <div className="info-card">
            <h4>Datos del Paciente</h4>
            <Fila l="Nombre" v={p.nombre_completo} />
            <Fila l="ID" v={p.codigo} />
            <Fila l="Teléfono" v={p.telefono} />
            <Fila l="Fecha Nac." v={p.fecha_nacimiento ? fechaCorta(p.fecha_nacimiento) + (edad != null ? ` (${edad} años)` : '') : ''} />
            <Fila l="Lugar de nacimiento" v={d.lugar_nacimiento} />
            <Fila l="Lateralidad" v={d.lateralidad} />
            <Fila l="Domicilio" v={d.domicilio} />
            <Fila l="Fecha de ingreso" v={p.fecha_ingreso ? fechaCorta(p.fecha_ingreso) : ''} />
            <Fila l="Servicio" v={p.tipo_servicio} />
          </div>
          {(d.medico_tratante || d.medicamentos || d.alergias || d.enfermedades_dx) && (
            <div className="info-card">
              <h4>Salud</h4>
              <Fila l="Médico tratante" v={d.medico_tratante} />
              <Fila l="Medicamentos" v={d.medicamentos} />
              <Fila l="Enfermedades" v={d.enfermedades_dx} />
              <Fila l="Alergias" v={d.alergias} />
            </div>
          )}
          <div className="info-card">
            <h4>Datos Escolares</h4>
            <Fila l="Escuela" v={d.escuela} />
            <Fila l="Grado/Grupo" v={(d.grado || '--') + ' / ' + (d.grupo || '--')} />
            <Fila l="Turno" v={d.turno} />
          </div>
          <div className="info-card">
            <h4>Resumen</h4>
            <Fila l="Motivo" v={d.motivo_consulta} />
            <Fila l="Sesiones" v={realizadas + ' sesiones'} />
            <div className="info-row"><span className="label">Estatus</span><span className="value"><span className={'status-badge ' + p.estatus}>{p.estatus}</span></span></div>
          </div>
<DocumentosDrive pacienteId={id} />
          <Link href={'/pacientes/' + id + '/historial'} className="boton sec chico" style={{ display: 'block', textAlign: 'center' }}>🏥 Abrir historial clínico</Link>
        </div>

        <div>
          <div className="tabs-container no-imprimir">
            <button className={'tab-btn' + (tab === 'nota' ? ' active' : '')} onClick={() => setTab('nota')}>Nueva Nota</button>
            <button className={'tab-btn' + (tab === 'citas' ? ' active' : '')} onClick={() => setTab('citas')}>Citas</button>
            <button className={'tab-btn' + (tab === 'notas' ? ' active' : '')} onClick={() => setTab('notas')}>Notas</button>
            <button className={'tab-btn' + (tab === 'check' ? ' active' : '')} onClick={() => setTab('check')}>✓ Checklist</button>
          </div>

          {tab === 'nota' && <NotaSOAP p={p} onListo={(r) => { avisar('Nota SOAP guardada' + (r ? ' · ' + r : '')); cargar(); }} />}

          {tab === 'citas' && (
            <div className="card">
              <div className="card-header"><h3>Historial de Citas</h3><span className="mutado">{citas.length} cita(s) · {realizadas} realizadas</span></div>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead><tr><th>Fecha</th><th>Hora</th><th>Estatus</th><th>Motivo</th><th>Acción</th></tr></thead>
                  <tbody>
                    {citas.length === 0 ? <tr><td colSpan={5} className="mutado" style={{ textAlign: 'center' }}>Sin citas</td></tr> : citas.map((c) => (
                      <tr key={c.id}>
                        <td>{fechaCorta(c.fecha)}</td><td>{hora12(c.hora_inicio)}</td>
                        <td><span className={'status-badge ' + c.estatus}>{etiquetaEstatus(c.estatus)}</span></td>
                        <td>{c.motivo || '--'}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {c.estatus !== 'REALIZADA' && <button className="table-btn" title="Marcar realizada" onClick={() => cambiarEstatus(c, 'REALIZADA')}>✓</button>}{' '}
                          {c.estatus === 'PROGRAMADA' && <button className="table-btn" title="Cancelar" onClick={() => cambiarEstatus(c, 'CANCELADA')}>✕</button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'notas' && (
            <div className="card">
              <div className="card-header"><h3>Notas de Sesión (SOAP)</h3></div>
              <table className="data-table">
                <thead><tr><th>Fecha</th><th>Subjetivo</th><th>Pruebas</th><th>Acción</th></tr></thead>
                <tbody>
                  {notas.length === 0 ? <tr><td colSpan={4} className="mutado" style={{ textAlign: 'center' }}>Sin notas</td></tr> : notas.map((n) => (
                    <tr key={n.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>{fechaCorta(n.fecha)}</td>
                      <td>{(n.subjetivo || n.temas || '--').slice(0, 50)}{(n.subjetivo || n.temas || '').length > 50 ? '…' : ''}</td>
                      <td>{n.pruebas || '--'}</td>
                      <td><button className="table-btn" onClick={() => setVerNota(n)}>Ver</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'check' && <Checklist id={id} esMenor={esMenor} items={check} setItems={setCheck} onListo={() => avisar('Checklist guardado')} />}
        </div>
      </div>
    </>
  );
}

function Fila({ l, v }: { l: string; v?: string | null }) {
  return <div className="info-row"><span className="label">{l}</span><span className="value" style={{ textAlign: 'right' }}>{v || '--'}</span></div>;
}

function ActualizarDatos({ p, onCerrar, onListo }: { p: Pac; onCerrar: () => void; onListo: () => void }) {
  const d0 = p.datos || {};
  const [f, setF] = useState({
    telefono: p.telefono || '', correo: p.correo || '', domicilio: d0.domicilio || '', costo: p.costo_consulta == null ? '' : String(p.costo_consulta),
    servicio: p.tipo_servicio || '', estatus: p.estatus, tipo_familia: d0.tipo_familia || '',
  });
  const [msg, setMsg] = useState('');
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  async function guardar() {
    setMsg('Guardando…');
    const datos: Record<string, string> = { ...d0, domicilio: f.domicilio, tipo_familia: f.tipo_familia };
    Object.keys(datos).forEach((k) => { if (datos[k] === '') delete datos[k]; });
    const { error } = await crearClienteNavegador().from('pacientes').update({
      telefono: f.telefono.replace(/[^\d+]/g, '') || null, correo: f.correo.trim().toLowerCase() || null,
      costo_consulta: f.costo ? Number(f.costo) : null, tipo_servicio: f.servicio || null, estatus: f.estatus, datos,
    }).eq('id', p.id);
    if (error) { setMsg('✗ ' + error.message); return; }
    await anotarBitacora('ACTUALIZAR', 'pacientes', p.codigo, p.nombre_completo);
    onListo();
  }

  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <div className="card-body">
        <h4 style={{ margin: '0 0 6px' }}>✏️ Actualizar Datos</h4>
        <div className="rejilla">
          <div><label>Teléfono</label><input value={f.telefono} onChange={(e) => set('telefono', e.target.value)} /></div>
          <div><label>Correo</label><input type="email" value={f.correo} onChange={(e) => set('correo', e.target.value)} /></div>
          <div><label>Domicilio</label><input value={f.domicilio} onChange={(e) => set('domicilio', e.target.value)} /></div>
          <div><label>Costo ($)</label><input type="number" min={0} value={f.costo} onChange={(e) => set('costo', e.target.value)} /></div>
          <div><label>Servicio</label><select value={f.servicio} onChange={(e) => set('servicio', e.target.value)}><option value="">(Seleccionar)</option>{SERVICIOS.map((s) => <option key={s}>{s}</option>)}</select></div>
          <div><label>Estatus</label>
            <select value={f.estatus} onChange={(e) => set('estatus', e.target.value)}>
              {['ACTIVO', 'INACTIVO', 'BAJA'].concat(p.estatus === 'ALTA' ? ['ALTA'] : []).map((s) => <option key={s}>{s}</option>)}
            </select>
            {p.estatus !== 'ALTA' && <div className="mutado" style={{ marginTop: 4 }}>Para cerrar el caso use <Link href="/altas">Cierre de caso</Link> (guarda motivo y seguimiento).</div>}
          </div>
          <div><label>Tipo Familia</label><select value={f.tipo_familia} onChange={(e) => set('tipo_familia', e.target.value)}><option value="">(Seleccionar)</option>{TIPOS_FAMILIA.map((s) => <option key={s}>{s}</option>)}</select></div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 16, flexWrap: 'wrap' }}>
          <button className="boton chico" onClick={guardar}>💾 Guardar</button>
          <button className="boton sec chico" onClick={onCerrar}>Cancelar</button>
          <Link href={'/pacientes/' + p.id + '/datos'} className="mutado">Ficha completa de ingreso →</Link>
          <span className="mutado">{msg}</span>
        </div>
      </div>
    </div>
  );
}

function NotaSOAP({ p, onListo }: { p: Pac; onListo: (r?: string) => void }) {
  const vacio = { fecha: hoyISO(), plantilla: '', s: '', o: '', a: '', pl: '', pruebas: '' };
  const [f, setF] = useState(vacio);
  const [msg, setMsg] = useState('');
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  function plantilla(idp: string) {
    const t = PLANTILLAS_SOAP.find((x) => x.id === idp);
    setF((x) => ({ ...x, plantilla: idp, ...(t ? { s: t.s, o: t.o, a: t.a, pl: t.p } : {}) }));
  }
  async function guardar() {
    if (!f.s.trim() && !f.o.trim() && !f.a.trim() && !f.pl.trim()) { setMsg('Escriba al menos una parte de la nota.'); return; }
    setMsg('Guardando…');
    try {
      const m = await miConsultorio();
      const sb = crearClienteNavegador();
      const { count } = await sb.from('notas_sesion').select('id', { count: 'exact', head: true }).eq('paciente_id', p.id);
      const { data: nota, error } = await sb.from('notas_sesion').insert({
        consultorio_id: m.consultorio_id, paciente_id: p.id, fecha: f.fecha || hoyISO(), numero: (count || 0) + 1, tipo: 'SOAP',
        subjetivo: f.s || null, objetivo: f.o || null, analisis: f.a || null, plan: f.pl || null, pruebas: f.pruebas || null,
        plantilla: PLANTILLAS_SOAP.find((x) => x.id === f.plantilla)?.nombre || null,
      }).select('*').single();
      if (error) throw error;
      await anotarBitacora('NOTA', 'notas_sesion', p.codigo, 'Nota SOAP ' + f.fecha);
      setF(vacio);
      setMsg('Guardando PDF en Drive…');
      const r = await aDriveSiConectado(p.id, () => pdfNota(nota as Nota, p, m.nombre, m.cedula), nombreNota(nota as Nota), 'Nota de sesión');
      setMsg(r); onListo(r);
    } catch (e) { const t = (e as Error).message; setMsg(faltaTabla(t) ? AVISO_SQL : 'No se pudo guardar: ' + t); }
  }
  return (
    <div className="card">
      <div className="card-body">
        <h4 style={{ margin: '0 0 6px' }}>Nueva Nota de Sesión (SOAP)</h4>
        <div className="rejilla">
          <div><label>Fecha</label><input type="date" value={f.fecha} onChange={(e) => set('fecha', e.target.value)} /></div>
          <div><label>Plantilla</label><select value={f.plantilla} onChange={(e) => plantilla(e.target.value)}><option value="">(Sin plantilla)</option>{PLANTILLAS_SOAP.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}</select></div>
          <div className="ancho"><label>Subjetivo (S)</label><textarea value={f.s} onChange={(e) => set('s', e.target.value)} placeholder="Lo que el paciente reporta..." /></div>
          <div className="ancho"><label>Objetivo (O)</label><textarea value={f.o} onChange={(e) => set('o', e.target.value)} placeholder="Observaciones del terapeuta..." /></div>
          <div className="ancho"><label>Análisis (A)</label><textarea value={f.a} onChange={(e) => set('a', e.target.value)} placeholder="Interpretación clínica..." /></div>
          <div className="ancho"><label>Plan (P)</label><textarea value={f.pl} onChange={(e) => set('pl', e.target.value)} placeholder="Plan de tratamiento..." /></div>
          <div className="ancho"><label>Pruebas Aplicadas</label><input value={f.pruebas} onChange={(e) => set('pruebas', e.target.value)} placeholder="Ej: BDI-II, HADS..." /></div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 16 }}>
          <button className="boton chico" onClick={guardar}>💾 Guardar Nota SOAP</button>
          <span className="mutado">{msg}</span>
        </div>
      </div>
    </div>
  );
}

function Checklist({ id, esMenor, items, setItems, onListo }: { id: string; esMenor: boolean; items: ItemChecklist[]; setItems: (x: ItemChecklist[]) => void; onListo: () => void }) {
  const [msg, setMsg] = useState('');
  async function guardar() {
    setMsg('Guardando…');
    try {
      const m = await miConsultorio();
      const { error } = await crearClienteNavegador().from('historial_clinico').upsert({ paciente_id: id, consultorio_id: m.consultorio_id, checklist: items }, { onConflict: 'paciente_id' });
      if (error) throw error;
      setMsg(''); onListo();
    } catch (e) { const t = (e as Error).message; setMsg(faltaTabla(t) ? AVISO_SQL : t); }
  }
  const listos = items.filter((i) => i.checked).length;
  return (
    <div className="card">
      <div className="card-header"><h3>✓ Checklist de Documentos</h3><span className="mutado">{listos} de {items.length}</span></div>
      <div className="card-body">
        <div style={{ marginBottom: 16, padding: 12, background: 'var(--mint-50)', borderRadius: 'var(--radius)' }}>
          <strong>Tipo de paciente:</strong> {esMenor ? 'Niña, niño o adolescente' : 'Adulto'}
        </div>
        <div className="checklist-grid">
          {items.map((it, i) => (
            <div key={it.id} className={'checklist-item ' + (it.requerido ? 'checklist-required' : 'checklist-optional')}>
              <label className="checklist-label">
                <input type="checkbox" className="checklist-checkbox" checked={it.checked} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, checked: e.target.checked } : x)))} />
                <span className={'checklist-text' + (it.checked ? ' completed' : '')}>{it.label}</span>
                <span className={it.requerido ? 'required-badge' : 'optional-badge'}>{it.requerido ? 'REQUERIDO' : 'OPCIONAL'}</span>
              </label>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 16, flexWrap: 'wrap' }}>
          <button className="boton chico" onClick={guardar}>💾 Guardar Checklist</button>
          <Link href={'/documentos?p=' + id} className="boton sec chico">📄 Imprimir documentos</Link>
          <span className="mutado">{msg}</span>
        </div>
      </div>
    </div>
  );
}
