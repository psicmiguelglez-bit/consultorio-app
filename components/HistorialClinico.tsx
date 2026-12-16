'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { hoyISO, fechaCorta, edadDe, ESTADO_CIVIL, escolaridadTexto } from '@/lib/opciones';
import { hora12, pesos, etiquetaEstatus } from '@/lib/fechas';
import { espaciosLibres, agendarCita } from '@/lib/agenda';
import {
  EDITOR_HC, SECCIONES_HC, camposDe, telWhatsApp, faltaTabla, AVISO_SQL, mensajeRecordatorioCita, type Nota,
} from '@/lib/expediente';
import PestanasPacientes from './PestanasPacientes';
import NotaDetalle from './NotaDetalle';
import { abrirCarpeta, mensajeDrive } from '@/lib/drive';
import { pdfNota, nombreNota, aDriveSiConectado } from '@/lib/expedientePDF';
import { LogoCons, NombreCons } from '@/components/ConsDatos';
import { cons } from '@/lib/marca';
import Referencias from './Referencias';
import Cie11Buscador from './Cie11Buscador';
import VersionesHC from './VersionesHC';
import { horaDe } from '@/lib/expediente';
import { verExpediente } from '@/lib/consultorio';

type Pac = {
  id: string; codigo: string; nombre_completo: string; fecha_nacimiento: string | null; fecha_ingreso: string | null; tipo_paciente: string | null;
  tipo_servicio: string | null; telefono: string | null; correo: string | null; costo_consulta: number | null; estatus: string; datos: Record<string, string> | null;
};
type Cita = { id: string; fecha: string; hora_inicio: string; estatus: string; motivo: string | null; costo: number | null };
type H = Record<string, string>;
type Tab = 'notas' | 'citas' | 'adeudos' | 'nueva' | 'editar' | 'referencias' | 'versiones';

const v = (x?: string | null) => (x && String(x).trim() ? String(x) : '--');
const TIPOS_FAMILIA = ['Familia Unida', 'Familia Separada', 'Padre Ausente', 'Madre Ausente', 'Viven solos', 'Viven con los Abuelos'];
const lleno = (x?: string | null) => !!(x && String(x).trim() && String(x).trim() !== '--');

/** Historial clínico: las 18 secciones, notas, citas, adeudos y editor con guardado automático */
export default function HistorialClinico({ id }: { id: string }) {
  const [p, setP] = useState<Pac | null>(null);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [notas, setNotas] = useState<Nota[]>([]);
  const [h, setH] = useState<H>({});
  const [actualizado, setActualizado] = useState('');
  const [pagado, setPagado] = useState(0);
  const [terapeuta, setTerapeuta] = useState('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [toast, setToast] = useState('');
  const [tab, setTab] = useState<Tab>('notas');
  const [secActiva, setSecActiva] = useState(1);
  const [verNota, setVerNota] = useState<Nota | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const avisar = (t: string) => { setToast(t); setTimeout(() => setToast(''), 3500); };

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const [a, b, c, d, e, m] = await Promise.all([
      sb.from('pacientes').select('*').eq('id', id).maybeSingle(),
      sb.from('citas').select('id, fecha, hora_inicio, estatus, motivo, costo').eq('paciente_id', id).order('fecha', { ascending: false }).order('hora_inicio', { ascending: false }),
      sb.from('notas_sesion').select('*').eq('paciente_id', id).order('fecha', { ascending: false }).order('creado_en', { ascending: false }),
      sb.from('historial_clinico').select('datos, actualizado_en').eq('paciente_id', id).maybeSingle(),
      sb.from('pagos').select('monto').eq('paciente_id', id).eq('anulado', false),
      miConsultorio().catch(() => null),
    ]);
    if (a.error || !a.data) { setError(a.error?.message || 'No se encontró el paciente'); return; }
    setP(a.data as Pac);
    setCitas((b.data as Cita[]) || []);
    setNotas((c.data as Nota[]) || []);
    const fallo = c.error?.message || d.error?.message;
    setAviso(fallo ? (faltaTabla(fallo) ? AVISO_SQL : fallo) : '');
    const hd = (d.data as { datos: H; actualizado_en: string } | null);
    setH(hd?.datos || {});
    setActualizado(hd?.actualizado_en || '');
    setPagado(((e.data as { monto: number }[]) || []).reduce((s, x) => s + Number(x.monto), 0));
    setTerapeuta(m?.nombre || '');
    verExpediente(id, (a.data as Pac).codigo);
  }, [id]);
  useEffect(() => { cargar(); }, [cargar]);

  const hoy = hoyISO();
  const calc = useMemo(() => {
    const real = citas.filter((c) => c.estatus === 'REALIZADA');
    const faltas = citas.filter((c) => c.estatus === 'FALTO').length;
    const canc = citas.filter((c) => c.estatus === 'CANCELADA').length;
    const prox = citas.filter((c) => c.estatus === 'PROGRAMADA' && c.fecha >= hoy).sort((x, y) => (x.fecha + x.hora_inicio).localeCompare(y.fecha + y.hora_inicio))[0];
    const dev = real.reduce((s, c) => s + (Number(c.costo) || 0), 0);
    return { real: real.length, faltas, canc, prox, asist: real.length + faltas ? Math.round((100 * real.length) / (real.length + faltas)) : null, dev, adeudo: Math.max(0, dev - pagado) };
  }, [citas, hoy, pagado]);

  if (error) return <><PestanasPacientes activa="historial" /><p className="error">{error}</p></>;
  if (!p) return <><PestanasPacientes activa="historial" id={id} /><p className="mutado">Cargando…</p></>;

  const d = p.datos || {};
  const edad = edadDe(p.fecha_nacimiento);
  const esMenor = p.tipo_paciente === 'Menor' || (edad != null && edad < 18);
  const iniciales = p.nombre_completo.split(' ').filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
  // El riesgo valorado por el clínico manda; si no hay, se estima con ideación y autolesiones
  const riesgo = /alto/i.test(h.RiesgoActual || '') ? 'alto' : /moderado/i.test(h.RiesgoActual || '') ? 'medio' : /bajo|sin riesgo/i.test(h.RiesgoActual || '') ? 'bajo'
    : /intento|con plan/i.test(h.IntentosSuicidas || '') || /actuales/i.test(h.Autolesiones || '') ? 'alto'
    : /ideaci/i.test(h.IntentosSuicidas || '') || /pasado/i.test(h.Autolesiones || '') ? 'medio' : 'bajo';
  const escolaridad = d.grado ? [d.grado, d.grupo, d.escuela].filter(Boolean).join(' · ') : escolaridadTexto(d);
  const motivo = h.MotivoConsulta || d.motivo_consulta || '';
  const dx = (h.DiagnosticoPrincipal || '').match(/^([A-Z]\d+[.\d]*)\s*(.*)$/);

  // Campos que cuentan para el avance de cada una de las 18 secciones
  const campos: (string | undefined | null)[][] = [
    [p.nombre_completo, p.codigo, p.fecha_nacimiento, d.genero, p.telefono, d.domicilio],
    [h.Solicitante, h.InicioProblema, motivo, h.PreguntaEvaluacion],
    [h.Evolucion, h.FrecuenciaIntensidad, h.Contextos, h.ImpactoFuncional, h.FactoresDesencadenantes, h.IntentosSolucion, h.TratamientosAnteriores],
    esMenor ? [h.AntecedentesPrenatales, h.AntecedentesPerinatales, h.DesarrolloPsicomotor, h.DesarrolloLenguaje, h.DesarrolloSocial, h.Lateralidad, h.Sueno]
      : [h.AntecedentesPrenatales, h.AntecedentesPerinatales, h.DesarrolloPsicomotor, h.Lateralidad, h.Sueno],
    [h.Enfermedades || d.enfermedades_dx, h.VisionAudicion, h.Traumatismos, h.Hospitalizaciones, h.Cirugias, h.Neurologicas, h.MedicamentosActuales, h.Alergias],
    [h.DiagnosticosPrevios, h.PsicoterapiaAnterior, h.HospitalizacionesPsiquiatricas, h.Psicofarmacos, h.IntentosSuicidas, h.Autolesiones, h.RiesgoActual],
    [d.tipo_familia || d.vive_con, h.RelacionFamiliar, h.AntecedentesFamiliares],
    [h.EscolaridadAnos, h.Idiomas, h.Rendimiento, h.Dificultades, h.ConductaEscolar, h.Repitencia, h.Bullying],
    [d.ocupacion, h.EstabilidadLaboral, h.EstresLaboral],
    [h.RelacionesSociales, h.ActividadesRecreativas, h.Autonomia, h.ApoyoSocial],
    [h.AparienciaConducta, h.NivelConciencia, h.Cooperacion, h.Orientacion, h.Atencion, h.Memoria, h.Lenguaje, h.Pensamiento, h.AfectoEstadoAnimo, h.JuicioInsight],
    [h.PruebasAplicadas, h.ValidezResultados, h.Puntuaciones, h.Interpretacion],
    [h.FormulacionQue, h.FormulacionPorque, h.FormulacionFactores],
    [h.CertezaDx, h.DiagnosticoPrincipal, h.DiagnosticoDiferencial],
    [h.ObjetivosTerapeuticos, h.Tecnicas, h.IndicadoresExito, h.FrecuenciaTratamiento, h.DuracionTratamiento],
    [notas.length ? 'x' : ''],
    esMenor ? [h.ConsentimientoInformado, h.AsentimientoMenor, h.AvisoPrivacidad, h.ContratoTerapeutico] : [h.ConsentimientoInformado, h.AvisoPrivacidad, h.ContratoTerapeutico],
    [p.costo_consulta != null ? 'x' : '', citas.length ? 'x' : ''],
  ];
  const pct = campos.map((cs) => Math.round((100 * cs.filter(lleno).length) / cs.length));
  const total = Math.round(pct.reduce((s, x) => s + x, 0) / pct.length);

  function irA(n: number) {
    setSecActiva(n);
    const el = document.getElementById('hc-s' + n), sc = scrollRef.current;
    if (el && sc) sc.scrollTo({ top: el.offsetTop - sc.offsetTop - 16, behavior: 'smooth' });
  }
  function abrirTab(t: Tab) { setTab(t); scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' }); }
  function whatsapp() {
    const t = telWhatsApp(p!.telefono);
    if (!t) { avisar('El paciente no tiene teléfono registrado'); return; }
    const msj = `Hola ${p!.nombre_completo}, le escribimos de ${cons().nombre} para recordarle su próxima cita. ¿En qué podemos ayudarle?`;
    window.open('https://wa.me/' + t + '?text=' + encodeURIComponent(msj), '_blank');
  }

  async function guardarHC(k: string, valor: string) {
    const { data, error } = await crearClienteNavegador().rpc('hc_guardar', { p_paciente: id, p_cambios: { [k]: valor } });
    if (error) throw new Error(faltaTabla(error.message) ? AVISO_SQL : error.message);
    setH((x) => ({ ...x, [k]: valor }));
    if (typeof data === 'string') setActualizado(data);
  }
  async function guardarPac(k: string, valor: string) {
    const actual = p!;
    const cambio: Record<string, unknown> = {};
    if (k === 'telefono' || k === 'correo') cambio[k] = valor || null;
    else { const datos = { ...(actual.datos || {}), [k]: valor }; if (!valor) delete datos[k]; cambio.datos = datos; }
    const { error } = await crearClienteNavegador().from('pacientes').update(cambio).eq('id', id);
    if (error) throw new Error(error.message);
    setP({ ...actual, ...(cambio as Partial<Pac>) });
  }
  const ctx: EdCtx = { pct, guardarHC, guardarPac, avisar };

  return (
    <Ctx.Provider value={ctx}>
      <PestanasPacientes activa="historial" id={id} />
      {aviso && <p className="aviso no-imprimir">{aviso}</p>}
      {toast && <div className="ok-msg no-imprimir">✅ {toast}</div>}
      {verNota && <NotaDetalle nota={verNota} paciente={p} onCerrar={() => setVerNota(null)} />}

      {/* Encabezado solo para imprimir */}
      <div className="solo-imprimir rep-enc">
        <LogoCons />
        <div><b><NombreCons /></b><div>Expediente Clínico · {p.nombre_completo} · {p.codigo}</div></div>
      </div>

      {/* ── Encabezado del paciente ── */}
      <div className="hc-ph no-imprimir">
        <div className="hc-ph-top">
          <div className="hc-avatar">{iniciales || '?'}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <Link href="/pacientes?ir=historial" className="boton sec chico" style={{ padding: '4px 12px', fontSize: 12, marginBottom: 6 }}>‹ Cambiar paciente</Link>
            <div className="hc-name">{p.nombre_completo}</div>
            <div className="hc-chips">
              <span className="hc-chip">{p.codigo}</span>
              <span className="hc-chip">{edad != null ? edad + ' años' : 'Edad —'}</span>
              <span className="hc-chip">{d.genero || 'Género —'}</span>
              <span className={'hc-chip' + (p.estatus === 'ACTIVO' ? ' c-activo' : '')}>{p.estatus.charAt(0) + p.estatus.slice(1).toLowerCase()}</span>
              <span className={'hc-chip c-r' + riesgo}><span className="hc-cdot" /> Riesgo {riesgo}</span>
              <span className="hc-chip c-ter">♡ {h.TerapeutaAsignado || terapeuta || '—'}</span>
            </div>
          </div>
          <div className="hc-stats">
            <div><div className="hc-stat-v">{calc.real}</div><div className="hc-stat-l">Sesiones</div></div>
            <div className="hc-stat-sep" />
            <div><div className="hc-stat-v">{calc.asist == null ? '--' : calc.asist + '%'}</div><div className="hc-stat-l">Asistencia</div></div>
            <div className="hc-stat-sep" />
            <div><div className="hc-stat-v" style={{ fontSize: 13 }}>{calc.prox ? fechaCorta(calc.prox.fecha) + ' · ' + hora12(calc.prox.hora_inicio) : '--'}</div><div className="hc-stat-l">Próxima Cita</div></div>
          </div>
        </div>
        <div className="hc-abar">
          <span className="hc-abar-badge">{total >= 80 ? '✓ Expediente al día' : 'Expediente ' + total + '% completo'}</span>
          <span className="hc-lupd">Última actualización: {actualizado ? new Date(actualizado).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }) : '--'}</span>
          <div className="hc-abar-r">
            <button className="hc-icon-btn" title="Llamar" onClick={() => p.telefono && window.open('tel:' + p.telefono)}>📞</button>
            <button className="hc-icon-btn" title="Correo" onClick={() => p.correo && window.open('mailto:' + p.correo)}>✉</button>
            <button className="hc-icon-btn" title="Carpeta en mi Google Drive" onClick={() => abrirCarpeta(id).catch((e) => avisar('⚠ ' + mensajeDrive(e)))}>📁</button>
            <Link href={'/ruta?paciente=' + encodeURIComponent(p.codigo)} className="boton sec chico">🧭 Ruta</Link>
            <button className="boton sec chico" onClick={() => window.print()}>🖨 Imprimir</button>
            <button className="boton sec chico" style={{ borderColor: '#25d366', color: '#1a9e4b' }} onClick={whatsapp}>📱 WhatsApp</button>
            <button className="boton chico" onClick={() => abrirTab('nueva')}>+ Nueva nota de sesión</button>
          </div>
        </div>
      </div>

      <div className="hc-body">
        <nav className="hc-nav no-imprimir">
          <div className="hc-nav-prog-wrap">
            <div className="hc-nav-prog-lbl">Expediente · {total}% completo</div>
            <div className="hc-nav-prog-track"><div className="hc-nav-prog-fill" style={{ width: total + '%' }} /></div>
          </div>
          {SECCIONES_HC.map((s, i) => (
            <div key={i} className={'hc-nitem' + (secActiva === i + 1 ? ' active' : '')} onClick={() => irA(i + 1)}>
              <span className="hc-nnum">{String(i + 1).padStart(2, '0')}</span>
              <span className="hc-nlbl">{s[0]}</span>
              <span className={'hc-nind ' + (pct[i] === 100 ? 'ok' : pct[i] > 0 ? 'part' : 'mty')}>{pct[i] === 100 ? '✓' : pct[i] > 0 ? '◐' : '·'}</span>
            </div>
          ))}
        </nav>

        <div className="hc-scroll" ref={scrollRef}>
          <div className="hc-tabs-bar no-imprimir">
            <button className={'hc-tabbtn' + (tab === 'notas' ? ' active' : '')} onClick={() => abrirTab('notas')}>Notas de Sesión</button>
            <button className={'hc-tabbtn' + (tab === 'citas' ? ' active' : '')} onClick={() => abrirTab('citas')}>Citas</button>
            <button className={'hc-tabbtn' + (tab === 'adeudos' ? ' active' : '')} onClick={() => abrirTab('adeudos')}>Adeudos</button>
            <button className={'hc-tabbtn add' + (tab === 'nueva' ? ' active' : '')} onClick={() => abrirTab('nueva')}>+ Nueva Nota</button>
            <button className={'hc-tabbtn' + (tab === 'referencias' ? ' active' : '')} onClick={() => abrirTab('referencias')}>Referencias e interconsultas</button>
            <button className={'hc-tabbtn edit' + (tab === 'editar' ? ' active' : '')} onClick={() => abrirTab('editar')}>✏ Editar HC</button>
            <button className={'hc-tabbtn' + (tab === 'versiones' ? ' active' : '')} onClick={() => abrirTab('versiones')}>🕘 Versiones</button>
          </div>

          <div className="no-imprimir">
            {tab === 'notas' && (
              <div className="card">
                <div className="card-header"><h3>Notas de Sesión</h3></div>
                <table className="data-table">
                  <thead><tr><th>Fecha</th><th>Núm. Sesión</th><th>Resumen</th><th>Elaboró</th><th>Acciones</th></tr></thead>
                  <tbody>
                    {notas.length === 0 ? <tr><td colSpan={5} className="mutado" style={{ textAlign: 'center' }}>Sin notas registradas</td></tr> : notas.map((n, i) => {
                      const r = n.observaciones || n.temas || n.subjetivo || '--';
                      return (
                        <tr key={n.id}>
                          <td style={{ whiteSpace: 'nowrap' }}>{fechaCorta(n.fecha)}<br /><small className="mutado">{horaDe(n.creado_en)}</small></td><td>{n.numero ?? notas.length - i}</td>
                          <td>{r.slice(0, 60)}{r.length > 60 ? '…' : ''}</td><td style={{ fontSize: 12.5 }}>{n.autor || ''}</td>
                          <td><button className="table-btn" onClick={() => setVerNota(n)}>Ver</button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'citas' && (
              <div className="card">
                <div className="card-header"><h3>Historial de Citas</h3><span className="mutado">{calc.real} realizadas · {calc.faltas} faltas · {calc.canc} canceladas</span></div>
                <table className="data-table">
                  <thead><tr><th>Fecha</th><th>Hora</th><th>Estatus</th><th>Motivo</th></tr></thead>
                  <tbody>
                    {citas.length === 0 ? <tr><td colSpan={4} className="mutado" style={{ textAlign: 'center' }}>Sin citas</td></tr> : citas.map((c) => (
                      <tr key={c.id}><td>{fechaCorta(c.fecha)}</td><td>{hora12(c.hora_inicio)}</td><td><span className={'status-badge ' + c.estatus}>{etiquetaEstatus(c.estatus)}</span></td><td>{c.motivo || '--'}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'adeudos' && (
              <div className="card">
                <div className="card-header"><h3>Estado de Cuenta</h3><Link href="/finanzas" className="mutado">Registrar pago en Finanzas →</Link></div>
                <div className="card-body">
                  <div className="info-row"><span className="label">Total Sesiones (realizadas)</span><span className="value">{calc.real}</span></div>
                  <div className="info-row"><span className="label">Total de sesiones (devengado)</span><span className="value">{pesos(calc.dev)}</span></div>
                  <div className="info-row"><span className="label">Total pagado</span><span className="value">{pesos(pagado)}</span></div>
                  <div className="info-row"><span className="label">Monto Adeudado</span><span className="value" style={{ color: calc.adeudo > 0 ? 'var(--danger)' : 'var(--success)' }}>{pesos(calc.adeudo)}</span></div>
                  <div className="info-row"><span className="label">Estado</span><span className="value"><span className={'status-badge ' + (calc.adeudo > 0 ? 'CANCELADA' : 'REALIZADA')}>{calc.adeudo > 0 ? 'Con adeudo' : 'Al corriente'}</span></span></div>
                </div>
              </div>
            )}

            {tab === 'nueva' && (
              <NuevaNota p={p} numero={notas.length + 1} onListo={(m) => { avisar(m); setTab('notas'); cargar(); }} />
            )}

            {tab === 'referencias' && <Referencias p={p} />}
            {tab === 'versiones' && <VersionesHC pacienteId={id} />}

            {tab === 'editar' && (
              <EditorHC id={id} esMenor={esMenor} inicial={h} motivoFicha={d.motivo_consulta || ''} onGuardado={(nuevo, t) => { setH(nuevo); if (t) setActualizado(t); }}
                onCerrar={() => { setTab('notas'); cargar(); }} />
            )}
          </div>

          {/* ══ Las 18 secciones de lectura ══ */}
          <Sec n={1}>
            <div className="hc-grid">
              <F l="Nombre completo" x={p.nombre_completo} req />
              <F l="ID Expediente" x={p.codigo} />
              <F l="Fecha de nacimiento" x={p.fecha_nacimiento ? fechaCorta(p.fecha_nacimiento) : ''} />
              <F l="Edad" x={edad != null ? edad + ' años' : ''} />
              <F l="Lugar de nacimiento" x={d.lugar_nacimiento} pk="lugar_nacimiento" />
              <F l="Sexo / Género" x={d.genero} />
              <F l="Estado civil" x={d.estado_civil} pk="estado_civil" />
              <F l="Escolaridad" x={escolaridad} />
              <F l="Ocupación" x={d.ocupacion} pk="ocupacion" />
              <F l="Teléfono" x={p.telefono} pk="telefono" />
              <F l="Correo" x={p.correo} pk="correo" />
              <F l="Primera consulta" x={p.fecha_ingreso ? fechaCorta(p.fecha_ingreso) : ''} />
              <F l="Terapeuta responsable" x={h.TerapeutaAsignado || terapeuta} k="TerapeutaAsignado" />
            </div>
            <div className="hc-grid g1" style={{ marginTop: 16 }}><F l="Dirección" x={d.domicilio} pk="domicilio" /></div>
            {esMenor && (
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--ink-100)' }}>
                <div className="hc-field-lbl" style={{ marginBottom: 10 }}>Datos del padre / tutor</div>
                <div className="hc-grid">
                  <F l="Madre" x={[d.madre_nombre, d.madre_telefono].filter(Boolean).join(' · ')} />
                  <F l="Padre" x={[d.padre_nombre, d.padre_telefono].filter(Boolean).join(' · ')} />
                  <F l="Tutor legal" x={d.tutor_legal} pk="tutor_legal" />
                  <F l="Contacto de emergencia" x={[d.emergencia_nombre, d.emergencia_tel].filter(Boolean).join(' · ')} />
                  <F l="Parentesco" x={d.emergencia_parentesco} pk="emergencia_parentesco" />
                  <F l="Vive con" x={d.vive_con} pk="vive_con" />
                </div>
              </div>
            )}
          </Sec>
          <Sec n={2}>
            <div className="hc-grid"><F l="Quién solicita" x={h.Solicitante} k="Solicitante" /><F l="Quién lo refiere" x={h.FuenteReferencia} k="FuenteReferencia" /><F l="Inicio del problema" x={h.InicioProblema} k="InicioProblema" /></div>
            <div className="hc-grid g1" style={{ marginTop: 14 }}>
              <F l="Motivo (palabras del paciente o la familia)" x={motivo} k="MotivoConsulta" />
              <F l="Lo que pide quien refiere" x={h.MotivoReferente} k="MotivoReferente" />
              <F l="Pregunta que la evaluación debe responder" x={h.PreguntaEvaluacion} k="PreguntaEvaluacion" />
              <F l="Versión del paciente (conciencia del problema)" x={h.ConcienciaProblema} k="ConcienciaProblema" />
            </div>
          </Sec>
          <Sec n={3}>
            <div className="hc-grid g1">
              <F l="Evolución temporal" x={h.Evolucion} k="Evolucion" /><F l="Frecuencia e intensidad" x={h.FrecuenciaIntensidad} k="FrecuenciaIntensidad" />
              <F l="Contextos en que aparece" x={h.Contextos} k="Contextos" /><F l="Impacto en la vida diaria" x={h.ImpactoFuncional} k="ImpactoFuncional" />
              <F l="Factores desencadenantes" x={h.FactoresDesencadenantes} k="FactoresDesencadenantes" /><F l="Intentos previos de solución" x={h.IntentosSolucion} k="IntentosSolucion" />
              <F l="Tratamientos anteriores" x={h.TratamientosAnteriores} k="TratamientosAnteriores" />
            </div>
          </Sec>
          <Sec n={4}>
            <div className="hc-grid g1"><F l="Antecedentes prenatales" x={h.AntecedentesPrenatales} k="AntecedentesPrenatales" /><F l="Antecedentes perinatales" x={h.AntecedentesPerinatales} k="AntecedentesPerinatales" /><F l="Desarrollo motor" x={h.DesarrolloPsicomotor} k="DesarrolloPsicomotor" />
              {esMenor && <><F l="Desarrollo del lenguaje" x={h.DesarrolloLenguaje} k="DesarrolloLenguaje" /><F l="Desarrollo social y juego" x={h.DesarrolloSocial} k="DesarrolloSocial" /></>}</div>
            <div className="hc-grid" style={{ marginTop: 14 }}><F l="Lateralidad" x={h.Lateralidad} k="Lateralidad" /><F l="Sueño" x={h.Sueno} k="Sueno" />
              {esMenor && <><F l="Control de esfínteres" x={h.ControlEsfinteres} k="ControlEsfinteres" /><F l="Pantallas al día" x={h.Pantallas} k="Pantallas" /></>}</div>
          </Sec>
          <Sec n={5}>
            <div className="hc-grid">
              <F l="Enfermedades relevantes" x={h.Enfermedades || d.enfermedades_dx} k="Enfermedades" /><F l="Vista y audición" x={h.VisionAudicion} k="VisionAudicion" /><F l="Traumatismos craneoencefálicos" x={h.Traumatismos} k="Traumatismos" /><F l="Hospitalizaciones" x={h.Hospitalizaciones} k="Hospitalizaciones" />
              <F l="Cirugías" x={h.Cirugias} k="Cirugias" /><F l="Epilepsia / Neurológicas" x={h.Neurologicas} k="Neurologicas" /><F l="Estudios realizados" x={h.EstudiosMedicos} k="EstudiosMedicos" /><F l="Medicación actual" x={h.MedicamentosActuales || d.medicamentos} k="MedicamentosActuales" />
              {!esMenor && <F l="Consumo de sustancias" x={h.ConsumoSustancias} k="ConsumoSustancias" />}<F l="Alergias" x={h.Alergias || d.alergias} k="Alergias" />
            </div>
          </Sec>
          <Sec n={6}>
            <div className="hc-grid">
              <F l="Diagnósticos previos" x={h.DiagnosticosPrevios} k="DiagnosticosPrevios" /><F l="Evaluaciones previas" x={h.EvaluacionesPrevias} k="EvaluacionesPrevias" /><F l="Psicoterapia anterior" x={h.PsicoterapiaAnterior} k="PsicoterapiaAnterior" /><F l="Hospitalizaciones psiquiátricas" x={h.HospitalizacionesPsiquiatricas} k="HospitalizacionesPsiquiatricas" />
              <F l="Uso de psicofármacos" x={h.Psicofarmacos} k="Psicofarmacos" /><F l="Ideación o intentos suicidas" x={h.IntentosSuicidas} k="IntentosSuicidas" /><F l="Autolesiones" x={h.Autolesiones} k="Autolesiones" /><F l="Riesgo actual (valoración clínica)" x={h.RiesgoActual} k="RiesgoActual" />
            </div>
            <div className="hc-grid g1" style={{ marginTop: 14 }}><F l="Exposición a violencia o eventos adversos" x={h.EventosAdversos} k="EventosAdversos" /></div>
          </Sec>
          <Sec n={7}>
            <div className="hc-grid g1"><F l="Estructura familiar" x={d.tipo_familia || d.vive_con} pk="tipo_familia" /><F l="Dinámica familiar" x={h.RelacionFamiliar} k="RelacionFamiliar" />
              {esMenor && <><F l="Pautas de crianza" x={h.PautasCrianza} k="PautasCrianza" /><F l="Escolaridad de los padres" x={h.EscolaridadPadres} k="EscolaridadPadres" /></>}
              <F l="Cambios o eventos familiares" x={h.EventosFamiliares} k="EventosFamiliares" /><F l="Antecedentes familiares" x={h.AntecedentesFamiliares} k="AntecedentesFamiliares" /></div>
          </Sec>
          <Sec n={8}>
            <div className="hc-grid">
              <F l="Escuela actual" x={[d.escuela, [d.grado, d.grupo].filter(Boolean).join(' '), d.turno].filter(Boolean).join(' · ')} />
              <F l="Años de escolaridad" x={h.EscolaridadAnos} k="EscolaridadAnos" /><F l="Idiomas" x={h.Idiomas} k="Idiomas" />
              <F l="Rendimiento académico" x={h.Rendimiento} k="Rendimiento" /><F l="Materias con dificultad" x={h.Dificultades} k="Dificultades" />
              <F l="Conducta en clase" x={h.ConductaEscolar} k="ConductaEscolar" />{esMenor && <F l="Apoyos escolares" x={h.Apoyos} k="Apoyos" />}<F l="Cambios de escuela" x={h.CambiosEscuela} k="CambiosEscuela" />
              <F l="Repitencia" x={h.Repitencia} k="Repitencia" /><F l="Bullying" x={h.Bullying} k="Bullying" />
            </div>
          </Sec>
          <Sec n={9}>
            <div className="hc-grid"><F l="Ocupación actual" x={d.ocupacion} pk="ocupacion" /><F l="Estabilidad laboral" x={h.EstabilidadLaboral} k="EstabilidadLaboral" /><F l="Estrés laboral" x={h.EstresLaboral} k="EstresLaboral" />
              {!esMenor && <><F l="Ocupación previa" x={h.OcupacionPrevia} k="OcupacionPrevia" /><F l="Cambios en el desempeño laboral" x={h.DesempenoLaboral} k="DesempenoLaboral" /></>}</div>
          </Sec>
          <Sec n={10}>
            <div className="hc-grid g1"><F l="Amigos / Relaciones" x={h.RelacionesSociales} k="RelacionesSociales" /><F l="Actividades recreativas" x={h.ActividadesRecreativas} k="ActividadesRecreativas" /><F l="Autonomía en la vida diaria" x={h.Autonomia} k="Autonomia" /><F l="Apoyo social" x={h.ApoyoSocial} k="ApoyoSocial" /></div>
          </Sec>
          <Sec n={11}>
            <div className="hc-grid"><F l="Nivel de alerta" x={h.NivelConciencia} k="NivelConciencia" /><F l="Cooperación" x={h.Cooperacion} k="Cooperacion" /><F l="Orientación" x={h.Orientacion} k="Orientacion" /><F l="Atención" x={h.Atencion} k="Atencion" />
              <F l="Psicomotricidad" x={h.Psicomotricidad} k="Psicomotricidad" /><F l="Memoria" x={h.Memoria} k="Memoria" /><F l="Lenguaje" x={h.Lenguaje} k="Lenguaje" /><F l="Sensopercepción" x={h.Sensopercepcion} k="Sensopercepcion" /><F l="Juicio e Insight" x={h.JuicioInsight} k="JuicioInsight" /></div>
            <div className="hc-grid g1" style={{ marginTop: 14 }}><F l="Apariencia y conducta" x={h.AparienciaConducta} k="AparienciaConducta" /><F l="Pensamiento" x={h.Pensamiento} k="Pensamiento" /><F l="Afecto y estado de ánimo" x={h.AfectoEstadoAnimo} k="AfectoEstadoAnimo" /></div>
          </Sec>
          <Sec n={12}>
            <div className="hc-grid g1"><F l="Pruebas aplicadas (edición y normas)" x={h.PruebasAplicadas} k="PruebasAplicadas" /></div>
            <div className="hc-grid" style={{ marginTop: 14 }}><F l="Lengua de la evaluación" x={h.LenguaEvaluacion} k="LenguaEvaluacion" /><F l="Validez de los resultados" x={h.ValidezResultados} k="ValidezResultados" /></div>
            <div className="hc-grid g1" style={{ marginTop: 14 }}><F l="Puntuaciones por dominio" x={h.Puntuaciones} k="Puntuaciones" /><F l="Interpretación clínica" x={h.Interpretacion} k="Interpretacion" /><F l="Fortalezas" x={h.Fortalezas} k="Fortalezas" /></div>
          </Sec>
          <Sec n={13}>
            <div className="hc-form3">
              <div className="hc-fcol"><div className="hc-fcol-tit">¿Qué pasa?</div><Editable className="hc-fcol-val" valor={h.FormulacionQue} k="FormulacionQue" /></div>
              <div className="hc-fcol"><div className="hc-fcol-tit">¿Por qué?</div><Editable className="hc-fcol-val" valor={h.FormulacionPorque} k="FormulacionPorque" /></div>
              <div className="hc-fcol"><div className="hc-fcol-tit">¿Qué lo mantiene?</div><Editable className="hc-fcol-val" valor={h.FormulacionFactores} k="FormulacionFactores" /></div>
              <div className="hc-fcol"><div className="hc-fcol-tit">¿Qué lo protege?</div><Editable className="hc-fcol-val" valor={h.FormulacionProtectores} k="FormulacionProtectores" /></div>
            </div>
          </Sec>
          <Sec n={14}>
            <div className="hc-diag">
              <div className="hc-field-lbl" style={{ marginBottom: 6 }}>Grado de certeza</div><Editable className="hc-field-val" valor={h.CertezaDx} k="CertezaDx" />
              <div className="hc-diag-code" style={{ marginTop: 10 }}>{dx ? dx[1] : '—'}{h.CodigoCIE11 ? <span style={{ fontSize: 13, fontWeight: 500, marginLeft: 10 }}>CIE-11 {h.CodigoCIE11}</span> : null}</div>
              <Editable className="hc-diag-name" valor={h.DiagnosticoPrincipal} k="DiagnosticoPrincipal" mostrar={dx ? dx[2] || '--' : undefined} />
              <div className="hc-grid" style={{ marginTop: 12 }}><F l="Especificadores y gravedad" x={h.Especificadores} k="Especificadores" /><F l="Código CIE-11" x={h.CodigoCIE11} k="CodigoCIE11" /></div>
              <div style={{ marginTop: 12 }}><div className="hc-field-lbl">Diagnósticos secundarios o comórbidos</div><Editable className="hc-field-val" valor={h.DiagnosticosSecundarios} k="DiagnosticosSecundarios" /></div>
              <div style={{ marginTop: 12 }}><div className="hc-field-lbl">Diagnósticos considerados y descartados</div><Editable className="hc-field-val" valor={h.DiagnosticoDiferencial} k="DiagnosticoDiferencial" /></div>
              <div style={{ marginTop: 12 }}><div className="hc-field-lbl">Diagnóstico neuropsicológico</div><Editable className="hc-field-val" valor={h.DiagnosticoNeuropsicologico} k="DiagnosticoNeuropsicologico" /></div>
              <div style={{ marginTop: 12 }}><div className="hc-field-lbl">Respuesta a la pregunta de la evaluación</div><Editable className="hc-field-val" valor={h.RespuestaPregunta} k="RespuestaPregunta" /></div>
            </div>
          </Sec>
          <Sec n={15}>
            <div className="hc-grid"><F l="Tipo de intervención" x={h.TipoIntervencion} k="TipoIntervencion" /><F l="Enfoque de rehabilitación" x={h.EnfoqueRehabilitacion} k="EnfoqueRehabilitacion" /></div>
            <div className="hc-grid g1" style={{ marginTop: 14 }}><F l="Línea base funcional" x={h.LineaBase} k="LineaBase" /><F l="Objetivos terapéuticos" x={h.ObjetivosTerapeuticos} k="ObjetivosTerapeuticos" /><F l="Técnicas a utilizar" x={h.Tecnicas} k="Tecnicas" /><F l="Indicadores de avance y criterio de alta" x={h.IndicadoresExito} k="IndicadoresExito" /></div>
            <div className="hc-grid" style={{ marginTop: 14 }}><F l="Frecuencia de sesiones" x={h.FrecuenciaTratamiento} k="FrecuenciaTratamiento" /><F l="Duración estimada" x={h.DuracionTratamiento} k="DuracionTratamiento" /><F l="Revaloración" x={h.Revaloracion} k="Revaloracion" /></div>
          </Sec>
          <Sec n={16}>
            {notas.length === 0 ? <p className="mutado">Sin notas de evolución registradas</p> : notas.map((n, i) => (
              <div key={n.id} className="hc-evo">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, gap: 8 }}>
                  <strong>Sesión #{n.numero ?? notas.length - i} - {fechaCorta(n.fecha)}{n.tipo === 'SOAP' ? ' · SOAP' : ''}</strong>
                  <button className="table-btn no-imprimir" onClick={() => setVerNota(n)}>Ver completo</button>
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink-600)' }}>
                  {n.tipo === 'SOAP' ? (
                    <>{n.subjetivo && <p><strong>S:</strong> {n.subjetivo}</p>}{n.objetivo && <p><strong>O:</strong> {n.objetivo}</p>}{n.analisis && <p><strong>A:</strong> {n.analisis}</p>}{n.plan && <p><strong>P:</strong> {n.plan}</p>}</>
                  ) : (
                    <>{n.temas && <p><strong>Temas:</strong> {n.temas}</p>}{n.intervencion && <p><strong>Intervención:</strong> {n.intervencion}</p>}{n.cambios && <p><strong>Cambios:</strong> {n.cambios}</p>}{n.tareas && <p><strong>Tareas:</strong> {n.tareas}</p>}</>
                  )}
                </div>
              </div>
            ))}
          </Sec>
          <Sec n={17}>
            <div className="hc-consent3">
              {([['📄', 'Consentimiento informado', 'ConsentimientoInformado'], ...(esMenor ? [['🧒', 'Asentimiento del menor', 'AsentimientoMenor'] as const] : []), ['🔒', 'Aviso de privacidad', 'AvisoPrivacidad'], ['🗝', 'Límites de la confidencialidad explicados', 'LimitesConfidencialidad'], ['🤝', 'Contrato terapéutico', 'ContratoTerapeutico']] as const).map(([i, l, k]) => (
                <div key={l} className={'hc-ccard' + (/firmado|obtenido|^sí$/i.test(h[k] || '') ? ' ok' : '')}><div className="hc-cicon">{i}</div><div className="hc-clbl">{l}</div>
                  <Editable className="hc-cval" valor={h[k]} k={k} mostrar={h[k] || 'Pendiente'} /></div>
              ))}
            </div>
            <p className="mutado no-imprimir" style={{ marginBottom: 0 }}>Para imprimir los formatos: <Link href={'/documentos?p=' + id}>📄 Documentos del paciente</Link></p>
          </Sec>
          <Sec n={18}>
            <div className="hc-admin4">
              <div className="hc-acard"><div className="hc-aval">{p.costo_consulta != null ? pesos(Number(p.costo_consulta)) : '--'}</div><div className="hc-albl">Honorarios</div></div>
              <div className="hc-acard"><div className="hc-aval">{calc.real} sesiones</div><div className="hc-albl">Asistencia{calc.asist != null ? ' · ' + calc.asist + '%' : ''}</div></div>
              <div className="hc-acard"><div className="hc-aval">{calc.canc}</div><div className="hc-albl">Cancelaciones</div></div>
              <div className={'hc-acard' + (calc.adeudo > 0 ? ' red' : '')}><div className="hc-aval">{calc.adeudo > 0 ? pesos(calc.adeudo) : 'Al corriente'}</div><div className="hc-albl">Adeudo</div></div>
            </div>
          </Sec>
        </div>
      </div>
    </Ctx.Provider>
  );
}

/* ───────── Nueva nota de evolución + agendar siguiente cita ───────── */
function NuevaNota({ p, numero, onListo }: { p: Pac; numero: number; onListo: (m: string) => void }) {
  const vacio = { fecha: hoyISO(), numero: String(numero), temas: '', intervencion: '', cambios: '', tareas: '', observaciones: '' };
  const [f, setF] = useState(vacio);
  const [sig, setSig] = useState({ fecha: '', hora: '', duracion: 50, modalidad: 'Presencial' });
  const [libres, setLibres] = useState<string[] | null>(null);
  const [msg, setMsg] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const set = (k: keyof typeof f, x: string) => setF((o) => ({ ...o, [k]: x }));

  useEffect(() => {
    let vigente = true;
    setLibres(null);
    if (sig.fecha) espaciosLibres(sig.fecha, sig.duracion).then((l) => { if (vigente) setLibres(l); });
    return () => { vigente = false; };
  }, [sig.fecha, sig.duracion]);

  async function guardar(conCita: boolean) {
    setMsg('');
    if (![f.temas, f.intervencion, f.cambios, f.tareas, f.observaciones].some((x) => x.trim())) { setMsg('Escriba el contenido de la nota.'); return; }
    if (conCita && (!sig.fecha || !sig.hora)) { setMsg('Elija fecha y hora de la siguiente cita (o use «Solo guardar nota»).'); return; }
    setOcupado(true);
    try {
      const m = await miConsultorio();
      const { data: nota, error } = await crearClienteNavegador().from('notas_sesion').insert({
        consultorio_id: m.consultorio_id, paciente_id: p.id, fecha: f.fecha || hoyISO(), numero: f.numero ? Number(f.numero) : null, tipo: 'EVOLUCION',
        temas: f.temas || null, intervencion: f.intervencion || null, cambios: f.cambios || null, tareas: f.tareas || null, observaciones: f.observaciones || null,
      }).select('*').single();
      if (error) throw error;
      await anotarBitacora('NOTA', 'notas_sesion', p.codigo, 'Sesión ' + f.numero + ' · ' + f.fecha);
      setMsg('Guardando PDF en Drive…');
      const r = await aDriveSiConectado(p.id, () => pdfNota(nota as Nota, p, m.nombre, m.cedula), nombreNota(nota as Nota), 'Nota de sesión');
      const extra = r ? ' · ' + r : '';
      if (conCita) {
        try {
          await agendarCita({ paciente_id: p.id, codigo: p.codigo, fecha: sig.fecha, hora: sig.hora, duracion: sig.duracion, modalidad: sig.modalidad, motivo: 'Sesión de seguimiento' });
          onListo('Nota guardada y cita agendada correctamente' + extra);
        } catch (e) { setMsg('Nota guardada, pero no se pudo agendar la cita: ' + (e as Error).message + extra); setOcupado(false); return; }
      } else onListo('Nota guardada correctamente' + extra);
    } catch (e) {
      const t = (e as Error).message; setMsg(faltaTabla(t) ? AVISO_SQL : 'No se pudo guardar: ' + t);
    }
    setOcupado(false);
  }
  function whatsapp() {
    if (!sig.fecha || !sig.hora) { setMsg('Selecciona fecha y hora para la siguiente cita'); return; }
    const t = telWhatsApp(p.telefono);
    if (!t) { setMsg('El paciente no tiene teléfono registrado'); return; }
    window.open('https://wa.me/' + t + '?text=' + encodeURIComponent(mensajeRecordatorioCita(p.nombre_completo, sig.fecha, sig.hora)), '_blank');
  }

  return (
    <div className="card">
      <div className="card-header"><h3>Nueva Nota de Sesión</h3></div>
      <div className="card-body">
        <div className="rejilla">
          <div><label>Fecha de Sesión</label><input type="date" value={f.fecha} onChange={(e) => set('fecha', e.target.value)} /></div>
          <div><label>Número de Sesión</label><input type="number" min={1} value={f.numero} onChange={(e) => set('numero', e.target.value)} placeholder="Ej: 5" /></div>
          <div className="ancho"><label>Temas Tratados</label><textarea value={f.temas} onChange={(e) => set('temas', e.target.value)} placeholder="Describa los temas abordados en la sesión..." /></div>
          <div className="ancho"><label>Intervención Realizada</label><textarea value={f.intervencion} onChange={(e) => set('intervencion', e.target.value)} placeholder="Describa las intervenciones realizadas..." /></div>
          <div className="ancho"><label>Cambios Observados</label><textarea value={f.cambios} onChange={(e) => set('cambios', e.target.value)} placeholder="Describa los cambios observados en el paciente..." /></div>
          <div className="ancho"><label>Tareas Asignadas</label><textarea value={f.tareas} onChange={(e) => set('tareas', e.target.value)} placeholder="Tareas o ejercicios para casa..." /></div>
          <div className="ancho"><label>Observaciones Adicionales</label><textarea value={f.observaciones} onChange={(e) => set('observaciones', e.target.value)} placeholder="Observaciones adicionales..." /></div>
        </div>
        <hr style={{ margin: '24px 0', border: 'none', borderTop: '1px solid var(--ink-200)' }} />
        <h4 style={{ margin: '0 0 4px', fontFamily: 'var(--font-serif)' }}>Agendar Siguiente Cita</h4>
        <div className="rejilla">
          <div><label>Fecha</label><input type="date" value={sig.fecha} onChange={(e) => setSig({ ...sig, fecha: e.target.value, hora: '' })} /></div>
          <div><label>Hora</label>
            <select value={sig.hora} onChange={(e) => setSig({ ...sig, hora: e.target.value })}>
              <option value="">(Seleccionar)</option>
              {(libres || []).map((x) => <option key={x} value={x}>{hora12(x)}</option>)}
            </select></div>
          <div><label>Duración (min)</label><select value={sig.duracion} onChange={(e) => setSig({ ...sig, duracion: Number(e.target.value), hora: '' })}>{[50, 60, 90].map((n) => <option key={n} value={n}>{n} min</option>)}</select></div>
          <div><label>Modalidad</label><select value={sig.modalidad} onChange={(e) => setSig({ ...sig, modalidad: e.target.value })}>{['Presencial', 'Virtual', 'Hibrida'].map((x) => <option key={x} value={x}>{x === 'Hibrida' ? 'Híbrida' : x}</option>)}</select></div>
        </div>
        {sig.fecha && (libres === null ? <p className="mutado">Buscando espacios…</p> : libres.length === 0 ? <p className="mutado">No hay espacios disponibles para esta fecha</p> : (
          <div className="espacios-grid">
            {libres.map((x) => <div key={x} className={'espacio-slot' + (sig.hora === x ? ' sel' : '')} onClick={() => setSig({ ...sig, hora: x })}>{hora12(x)}</div>)}
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 18 }}>
          <button className="boton chico" disabled={ocupado} onClick={() => guardar(true)}>Guardar Nota y Agendar Cita</button>
          <button className="boton sec chico" disabled={ocupado} onClick={() => guardar(false)}>Solo Guardar Nota</button>
          <button className="boton chico btn-wa" onClick={whatsapp}>📱 WhatsApp</button>
          <span className="error" style={{ margin: 0 }}>{msg}</span>
        </div>
      </div>
    </div>
  );
}

/* ───────── Editor del historial: guarda solo mientras escribe ───────── */
function EditorHC({ id, esMenor, inicial, motivoFicha, onGuardado, onCerrar }: {
  id: string; esMenor: boolean; inicial: H; motivoFicha: string; onGuardado: (h: H, t?: string) => void; onCerrar: () => void;
}) {
  const clave = 'hcx_borrador_' + id;
  const [val, setVal] = useState<H>(() => ({ ...(inicial.MotivoConsulta ? {} : motivoFicha ? { MotivoConsulta: motivoFicha } : {}), ...inicial }));
  const [msg, setMsg] = useState<{ t: string; c?: string }>({ t: 'Se guarda solo mientras escribe · puede salir y volver cuando quiera' });
  const dirty = useRef<H>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enVuelo = useRef(false);
  const valRef = useRef(val);
  valRef.current = val;

  // Borrador local (si se cortó el internet antes de guardar)
  useEffect(() => {
    try {
      const b = JSON.parse(localStorage.getItem(clave) || 'null') as { d: H } | null;
      if (b?.d && Object.keys(b.d).length) {
        dirty.current = { ...b.d };
        setVal((x) => ({ ...x, ...b.d }));
        setMsg({ t: 'Se recuperó lo que no alcanzó a guardarse en este equipo. Guardando…', c: 'var(--warning)' });
        programar(500);
      }
    } catch { /* */ }
    const antes = (e: BeforeUnloadEvent) => { if (Object.keys(dirty.current).length) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', antes);
    return () => { window.removeEventListener('beforeunload', antes); if (Object.keys(dirty.current).length) guardar(true); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function programar(ms: number) { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => guardar(), ms); }

  async function guardar(silencioso = false): Promise<boolean> {
    if (timer.current) clearTimeout(timer.current);
    const envio = { ...dirty.current };
    if (!Object.keys(envio).length) return true;
    if (enVuelo.current) { programar(1200); return false; }
    enVuelo.current = true;
    if (!silencioso) setMsg({ t: 'Guardando…' });
    const { data, error } = await crearClienteNavegador().rpc('hc_guardar', { p_paciente: id, p_cambios: envio });
    enVuelo.current = false;
    if (error) {
      try { localStorage.setItem(clave, JSON.stringify({ t: Date.now(), d: dirty.current })); } catch { /* */ }
      setMsg({ t: faltaTabla(error.message) ? AVISO_SQL : '⚠ Sin conexión: se reintenta en 15 s. Queda copia en este equipo.', c: 'var(--danger)' });
      if (!faltaTabla(error.message)) programar(15000);
      return false;
    }
    Object.keys(envio).forEach((k) => { if (dirty.current[k] === envio[k]) delete dirty.current[k]; });
    try { if (Object.keys(dirty.current).length) localStorage.setItem(clave, JSON.stringify({ t: Date.now(), d: dirty.current })); else localStorage.removeItem(clave); } catch { /* */ }
    const t = typeof data === 'string' ? data : undefined;
    setMsg({ t: '✓ Guardado ' + new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }), c: 'var(--success)' });
    onGuardado({ ...valRef.current }, t);
    if (Object.keys(dirty.current).length) programar(1500);
    return true;
  }

  function cambio(k: string, x: string, inmediato = false) {
    setVal((o) => ({ ...o, [k]: x }));
    dirty.current[k] = x;
    try { localStorage.setItem(clave, JSON.stringify({ t: Date.now(), d: dirty.current })); } catch { /* */ }
    setMsg({ t: 'Cambios sin guardar…', c: 'var(--ink-500)' });
    programar(inmediato ? 300 : 1500);
  }

  const avance = EDITOR_HC.map((s) => { const cs = camposDe(s, esMenor); return { n: s.n, t: s.t, l: cs.filter((c) => lleno(val[c.k])).length, tot: cs.length }; });
  const totL = avance.reduce((a, x) => a + x.l, 0), totT = avance.reduce((a, x) => a + x.tot, 0);
  const pct = totT ? Math.round((100 * totL) / totT) : 0;
  const primeraVacia = avance.find((x) => x.l < x.tot);
  const ir = (n: number, enfocar = false) => {
    const el = document.getElementById('hce-sec-' + n);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (enfocar && el) setTimeout(() => {
      const vacio = Array.from(el.querySelectorAll<HTMLInputElement>('input,textarea,select')).find((c) => !c.value.trim());
      vacio?.focus();
    }, 450);
  };

  return (
    <div className="card">
      <div className="card-header"><h3>Editar Historial Clínico</h3><span style={{ fontSize: 12, color: msg.c || 'var(--ink-400)', fontWeight: 600 }}>{msg.t}</span></div>
      <div className="card-body">
        <div className="hcx-barra">
          <div className="hcx-top">
            <div><b>Historial {pct}% lleno</b> <span className="hcx-mini">({totL} de {totT} campos)</span><div className="hcx-track"><i style={{ width: pct + '%' }} /></div></div>
            {primeraVacia && <button className="boton sec chico" onClick={() => ir(primeraVacia.n, true)}>→ Siguiente sección incompleta</button>}
          </div>
          <div className="hcx-chips">
            {avance.map((x) => (
              <button key={x.n} className={'hcx-chip ' + (x.l === 0 ? '' : x.l === x.tot ? 'ok' : 'mid')} onClick={() => ir(x.n)}>
                {x.n} · {x.t.slice(0, 24)} <b>{x.l}/{x.tot}</b>
              </button>
            ))}
          </div>
        </div>

        {EDITOR_HC.map((s) => {
          const a = avance.find((x) => x.n === s.n)!;
          return (
            <div key={s.n} id={'hce-sec-' + s.n} className="hc-edit-sec" style={s.color ? { borderColor: s.color } : undefined}>
              <h4 className="hc-edit-sec-tit">{s.n}. {s.t} <span className={'hcx-badge ' + (a.l === 0 ? 'mty' : a.l === a.tot ? 'ok' : 'mid')}>{a.l}/{a.tot}</span></h4>
              <div className="rejilla">
                {camposDe(s, esMenor).map((c) => (
                  <div key={c.k} className={c.tipo === 'area' ? 'ancho' : ''}>
                    <label>{c.t}</label>
                    {c.ayuda && <div className="mutado" style={{ fontSize: 12, margin: '-2px 0 4px' }}>{c.ayuda}</div>}
                    {c.ops ? (
                      <select value={val[c.k] || ''} onChange={(e) => cambio(c.k, e.target.value, true)}>
                        <option value="">-- Seleccionar --</option>
                        {c.ops.map((o) => <option key={o}>{o}</option>)}
                        {val[c.k] && !c.ops.includes(val[c.k]) && <option>{val[c.k]}</option>}
                      </select>
                    ) : c.tipo === 'area' ? (
                      <textarea rows={3} value={val[c.k] || ''} placeholder={c.ph} onChange={(e) => cambio(c.k, e.target.value)} />
                    ) : (
                      <input value={val[c.k] || ''} placeholder={c.ph} onChange={(e) => cambio(c.k, e.target.value)} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        <div className="hcx-pie">
          <button className="boton chico" style={{ fontSize: 15, padding: '12px 32px' }} onClick={async () => { if (await guardar()) onCerrar(); }}>Guardar Historial Clínico</button>
          <button className="boton sec chico" onClick={async () => { await guardar(true); onCerrar(); }}>✕ Cerrar</button>
          <span style={{ fontSize: 13, fontWeight: 600, color: msg.c }}>{msg.t}</span>
        </div>
      </div>
    </div>
  );
}

/* ───────── Edición en el lugar: clic en un dato → se corrige ahí mismo ───────── */
type EdCtx = { pct: number[]; guardarHC: (k: string, v: string) => Promise<void>; guardarPac: (k: string, v: string) => Promise<void>; avisar: (t: string) => void };
const Ctx = createContext<EdCtx | null>(null);
const OPS: Record<string, readonly string[]> = Object.fromEntries(EDITOR_HC.flatMap((s) => s.campos.filter((c) => c.ops).map((c) => [c.k, c.ops!])));
const OPS_PAC: Record<string, readonly string[]> = { estado_civil: ESTADO_CIVIL, tipo_familia: TIPOS_FAMILIA };

function Sec({ n, children }: { n: number; children: React.ReactNode }) {
  const c = useContext(Ctx)!;
  return (
    <div className="hc-sec" id={'hc-s' + n}>
      <div className="hc-sec-hdr">
        <div className="hc-secnum">{String(n).padStart(2, '0')}</div>
        <div className="hc-sec-titblk"><div className="hc-sec-tit">{SECCIONES_HC[n - 1][1]}</div><div className="hc-sec-sub">{SECCIONES_HC[n - 1][2]}</div></div>
        <div className="hc-sec-prog no-imprimir"><span>{c.pct[n - 1]}%</span><div className="hc-prog-track"><div className="hc-prog-fill" style={{ width: c.pct[n - 1] + '%' }} /></div></div>
      </div>
      <div className="hc-sec-body">{children}</div>
    </div>
  );
}

function F({ l, x, req, k, pk }: { l: string; x?: string | null; req?: boolean; k?: string; pk?: string }) {
  const c = useContext(Ctx)!;
  return (
    <div>
      <div className="hc-field-lbl">{l}{req && <span className="req"> *</span>}</div>
      {k || pk ? <Editable className="hc-field-val" valor={x} k={k} pk={pk} />
        : <div className="hc-field-val hci-alta" style={{ whiteSpace: 'pre-wrap' }} title="Este dato se cambia en «Ingreso / actualizar»"
            onClick={() => c.avisar('Ese dato se cambia en «Ingreso / actualizar» (ficha completa del paciente)')}>{v(x)}</div>}
    </div>
  );
}

function Editable({ valor, k, pk, className, mostrar }: { valor?: string | null; k?: string; pk?: string; className?: string; mostrar?: string }) {
  const c = useContext(Ctx)!;
  const [editando, setEditando] = useState(false);
  const [txt, setTxt] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [err, setErr] = useState('');
  const ops = k ? OPS[k] : pk ? OPS_PAC[pk] : undefined;
  const actual = lleno(valor) ? String(valor) : '';

  function abrir() { if (editando) return; setTxt(actual); setErr(''); setEditando(true); }
  async function guardar() {
    setOcupado(true); setErr('');
    try {
      const nuevo = txt.trim();
      if (k) await c.guardarHC(k, nuevo); else if (pk) await c.guardarPac(pk, nuevo);
      setEditando(false); c.avisar('Guardado');
    } catch (e) { setErr((e as Error).message); } finally { setOcupado(false); }
  }

  if (!editando) {
    return <div className={(className || '') + ' hci-ed'} style={{ whiteSpace: 'pre-wrap' }} title="Clic para corregir" onClick={abrir}>{mostrar ?? v(valor)}</div>;
  }
  return (
    <div className={(className || '') + ' hci-editando'}>
      {ops ? (
        <select className="hci-ta" value={txt} autoFocus onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setEditando(false); }}>
          <option value="">-- Sin dato --</option>
          {ops.map((o) => <option key={o}>{o}</option>)}
          {txt && !ops.includes(txt) && <option>{txt}</option>}
        </select>
      ) : (
        <>
        {k === 'CodigoCIE11' && <div style={{ marginBottom: 6 }}><Cie11Buscador onElegir={(x) => setTxt(x.code + ' ' + x.title)} /></div>}
        <textarea className="hci-ta" autoFocus rows={Math.min(8, Math.max(2, Math.ceil(txt.length / 70)))} value={txt} onChange={(e) => setTxt(e.target.value)}
          onFocus={(e) => e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length)}
          onKeyDown={(e) => { if (e.key === 'Escape') setEditando(false); if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) guardar(); }} />
        </>
      )}
      <div className="hci-bts">
        <button className="boton chico" disabled={ocupado} onClick={guardar}>{ocupado ? 'Guardando…' : 'Guardar'}</button>
        <button className="boton sec chico" disabled={ocupado} onClick={() => setEditando(false)}>Cancelar</button>
        {!ops && <span className="mutado" style={{ fontSize: 11, alignSelf: 'center' }}>Ctrl + Enter guarda · Esc cancela</span>}
      </div>
      {err && <div className="error" style={{ fontSize: 12, marginTop: 4 }}>{err}</div>}
    </div>
  );
}
