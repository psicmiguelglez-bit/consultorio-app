'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { fechaCorta, sinAcentos, hoyISO, tipoDe } from '@/lib/opciones';
import { es116 } from '@/lib/expediente';
import PestanasPacientes from '@/components/PestanasPacientes';
import { abrirCarpeta, mensajeDrive, hojaPacientes } from '@/lib/drive';
import { cons, logoImg, lineaDir } from '@/lib/marca';
import { useCons } from '@/components/ConsDatos';
import PacientePrueba from '@/components/PacientePrueba';

type Fila = {
  id: string; codigo: string; nombre_completo: string; tipo_paciente: string | null; tipo_servicio?: string | null; fecha_nacimiento?: string | null; fuente: string | null;
  telefono: string | null; estatus: string; fecha_ingreso: string | null; datos: Record<string, string> | null;
};
type L116 = { id: string; nombre: string; gg: string; ingreso: string | null; sesiones: number; sinMarcar: number; proxima: string; estatus: string };

const DESTINO: Record<string, { t: string; ruta: (id: string) => string }> = {
  citas: { t: 'Citas del paciente', ruta: (id) => '/pacientes/' + id },
  resumen: { t: 'Resumen de citas', ruta: (id) => '/pacientes/' + id + '/resumen' },
  medicamentos: { t: 'Medicamentos', ruta: (id) => '/pacientes/' + id + '/medicamentos' },
  escuela: { t: 'Escuela', ruta: (id) => '/pacientes/' + id + '/escuela' },
  historial: { t: 'Historial clínico', ruta: (id) => '/pacientes/' + id + '/historial' },
};

export default function Pacientes() {
  const K = useCons();
  const router = useRouter();
  const [filas, setFilas] = useState<Fila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [est, setEst] = useState('ACTIVO');
  const [ir, setIr] = useState('');
  // Lista Secundaria 116
  const [soloActivos, setSoloActivos] = useState(true);
  const [l116, setL116] = useState<L116[] | null>(null);
  const [cargando116, setCargando116] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setIr(p.get('ir') || '');
    crearClienteNavegador()
      .from('pacientes')
      .select('id, codigo, nombre_completo, tipo_paciente, tipo_servicio, fecha_nacimiento, fuente, telefono, estatus, fecha_ingreso, datos')
      .order('nombre_completo')
      .then(({ data, error }) => {
        if (error) setError(error.message);
        setFilas((data as Fila[]) || []);
        setCargando(false);
        if (p.get('lista') === '116') setAuto116(true);
      });
  }, []);
  const [auto116, setAuto116] = useState(false);
  // Hoja de Google con los datos de ingreso
  const [enviando, setEnviando] = useState(false);
  const [avisoHoja, setAvisoHoja] = useState('');
  async function enviarHoja() {
    setEnviando(true); setAvisoHoja('');
    try {
      const r = await hojaPacientes();
      setAvisoHoja(`✅ ${r.nueva ? 'Hoja creada' : 'Hoja actualizada'} en su Drive (carpeta de expedientes): ${r.total} pacientes.`);
    } catch (e) {
      setAvisoHoja('No se pudo enviar a Google Sheets: ' + mensajeDrive(e));
    } finally { setEnviando(false); }
  }
  useEffect(() => {
    if (!auto116 || cargando) return;
    setAuto116(false);
    cargarLista116().then(() => document.getElementById('lista116')?.scrollIntoView({ behavior: 'smooth' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto116, cargando]);

  const cuenta = useMemo(() => {
    const c: Record<string, number> = { TODOS: filas.length };
    filas.forEach((f) => { c[f.estatus] = (c[f.estatus] || 0) + 1; });
    return c;
  }, [filas]);

  const visibles = useMemo(() => {
    const pal = sinAcentos(q).split(/\s+/).filter(Boolean);
    return filas.filter((f) => {
      if (est !== 'TODOS' && f.estatus !== est) return false;
      const t = sinAcentos(f.nombre_completo + ' ' + f.codigo + ' ' + (f.telefono || ''));
      return pal.every((w) => t.includes(w));
    });
  }, [filas, q, est]);

  const destino = DESTINO[ir];
  const abrir = (id: string) => router.push(destino ? destino.ruta(id) : '/pacientes/' + id);
  const contacto = (f: Fila) => !!(f.datos?.emergencia_tel || f.datos?.emergencia_nombre);

  async function cargarLista116() {
    setCargando116(true);
    const hoy = hoyISO();
    const base = filas.filter((f) => es116(f.datos?.escuela, f.fuente) && (!soloActivos || f.estatus === 'ACTIVO'));
    const ids = base.map((f) => f.id);
    const ses: Record<string, { r: number; s: number; p: string }> = {};
    if (ids.length) {
      const { data } = await crearClienteNavegador().from('citas').select('paciente_id, fecha, estatus').in('paciente_id', ids);
      ((data as { paciente_id: string; fecha: string; estatus: string }[]) || []).forEach((c) => {
        const o = (ses[c.paciente_id] ||= { r: 0, s: 0, p: '' });
        if (c.estatus === 'REALIZADA') o.r++;
        else if (c.estatus === 'PROGRAMADA') {
          if (c.fecha < hoy) o.s++;
          else if (!o.p || c.fecha < o.p) o.p = c.fecha;
        }
      });
    }
    const lista = base.map((f) => {
      const s = ses[f.id] || { r: 0, s: 0, p: '' };
      const gg = [f.datos?.grado, f.datos?.grupo].filter(Boolean).join(' ');
      return { id: f.id, nombre: f.nombre_completo, gg, ingreso: f.fecha_ingreso, sesiones: s.r, sinMarcar: s.s, proxima: s.p, estatus: f.estatus };
    }).sort((a, b) => (a.ingreso || '9999').localeCompare(b.ingreso || '9999') || a.nombre.localeCompare(b.nombre, 'es'));
    setL116(lista);
    setCargando116(false);
  }

  function imprimirLista116() {
    if (!l116?.length) return;
    const w = window.open('', '_blank');
    if (!w) { alert('El navegador bloqueó la ventana: permítala para imprimir.'); return; }
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
    const filasH = l116.map((p, i) => `<tr><td class="c">${i + 1}</td><td>${esc(p.nombre)}</td><td>${esc(p.gg)}</td><td class="c">${fechaCorta(p.ingreso)}</td><td class="c">${p.sesiones}</td></tr>`).join('');
    w.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Pacientes Secundaria 116</title><style>
@page{size:letter;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;font-size:10.5pt;color:#000;margin:0}
.enc{position:relative;min-height:48px;text-align:center;border-bottom:2px solid #000;padding-bottom:5px;margin-bottom:10px}.enc .logo{position:absolute;left:0;top:0;height:46px;filter:grayscale(1)}.cen{font-weight:bold;font-size:11pt;letter-spacing:.4px}.dir{font-size:8pt}
h1{font-size:12.5pt;margin:6px 0 2px}.sub{font-size:9pt}table{width:100%;border-collapse:collapse;margin-top:8px}th,td{border:1px solid #000;padding:4px 6px}th{background:#eee;font-size:9.5pt}
td.c{text-align:center}.nota{font-size:8.5pt;margin-top:8px}.firma{width:260px;margin:46px auto 0;text-align:center;border-top:1px solid #000;padding-top:3px;font-size:9pt}
tr{page-break-inside:avoid}thead{display:table-header-group}</style></head><body>
<div class="enc">${logoImg()}<div class="cen">${esc(cons().nombre.toUpperCase())}</div><div class="dir">${esc(lineaDir())}</div>
<h1>Relación de alumnos atendidos · Secundaria 116 «Siglo XXI»</h1><div class="sub">Para: Orientación educativa &nbsp;·&nbsp; Fecha: ${fechaCorta(hoyISO())}</div></div>
<table><thead><tr><th style="width:28px">#</th><th>Nombre del alumno</th><th style="width:110px">Grado y grupo</th><th style="width:95px">Fecha de ingreso</th><th style="width:80px">Sesiones realizadas</th></tr></thead><tbody>${filasH}</tbody></table>
<div class="nota">Total de alumnos: ${l116.length}. Información confidencial, para uso exclusivo de Orientación educativa.</div>
<div class="firma">Psicólogo(a) responsable<br><small>Nombre y firma</small></div></body></html>`);
    w.document.close();
    setTimeout(() => { try { w.focus(); w.print(); } catch { /* */ } }, 500);
  }

  const aviso116 = l116?.some((p) => p.sinMarcar > 0);

  return (
    <>
      <PestanasPacientes activa="buscar" />
      <div className="page-header">
        <div>
          <h2>Buscar Paciente</h2>
          <p>{destino ? <>Elija al paciente para abrir <b>{destino.t}</b></> : 'Encuentra pacientes por nombre, teléfono o ID'}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="boton sec chico" onClick={enviarHoja} disabled={enviando} title="Crea o actualiza en su Google Drive la hoja «Pacientes del consultorio» con los datos de ingreso">
            {enviando ? '⏳ Enviando…' : '📊 Enviar a Google Sheets'}
          </button>
          <Link href="/pacientes/nuevo" className="boton chico">➕ Nuevo ingreso</Link>
        </div>
      </div>
      {avisoHoja && <div className={avisoHoja.startsWith('✅') ? 'ok-msg' : 'error'} style={{ marginBottom: 12 }}>{avisoHoja}</div>}

      <div className="card">
        <div className="card-body">
          <div className="search-box">
            <input placeholder="Buscar por nombre, teléfono, ID…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
          </div>
          <div className="buscador" style={{ marginTop: -8 }}>
            {['ACTIVO', 'ALTA', 'INACTIVO', 'BAJA', 'TODOS'].map((k) => (
              <button key={k} className={'chip' + (est === k ? ' on' : '')} onClick={() => setEst(k)}>
                {k === 'TODOS' ? 'Todos' : k.charAt(0) + k.slice(1).toLowerCase()} ({cuenta[k] || 0})
              </button>
            ))}
          </div>
        </div>
        {error && <p className="error" style={{ padding: '0 20px' }}>{error}</p>}
        {cargando ? (
          <p className="mutado" style={{ padding: '0 20px 16px' }}>Cargando…</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>ID</th><th>Nombre</th><th>Teléfono</th><th>Estatus</th><th>Contacto Emerg.</th><th>Acciones</th></tr></thead>
              <tbody>
                {visibles.length === 0 ? (
                  <tr><td colSpan={6} className="mutado" style={{ textAlign: 'center', padding: 24 }}>{filas.length ? 'Sin resultados' : 'Aún no hay pacientes. Use «Nuevo ingreso».'}</td></tr>
                ) : visibles.map((f) => (
                  <tr key={f.id} className="clic" onClick={() => abrir(f.id)}>
                    <td className="mutado" style={{ whiteSpace: 'nowrap' }}>{f.codigo}</td>
                    <td><b>{f.nombre_completo}</b>{tipoDe(f) ? <div className="mutado">{tipoDe(f) === 'Menor' ? 'Niña, niño o adolescente' : tipoDe(f)}</div> : null}</td>
                    <td>{f.telefono || '—'}</td>
                    <td><span className={'status-badge ' + f.estatus}>{f.estatus}</span></td>
                    <td>{contacto(f) ? <span className="status-badge REALIZADA">✓</span> : <span className="status-badge CANCELADA">✗</span>}</td>
                    <td style={{ whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                      <Link className="table-btn" href={'/pacientes/' + f.id}>Ver</Link>{' '}
                      <button className="table-btn" title="Carpeta en mi Google Drive" onClick={() => abrirCarpeta(f.id).catch((e) => alert(mensajeDrive(e)))}>📁</button>{' '}
                      <Link className="table-btn" href={'/pacientes/' + f.id + '/resumen'} title="Resumen de citas">🗓️</Link>{' '}
                      <Link className="table-btn" href={'/pacientes/' + f.id + '/historial'} title="Historial clínico">🏥</Link>{' '}
                      <Link className="table-btn" href={'/pacientes/' + f.id + '/datos'} title="Ficha completa (datos de ingreso)">✏️</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mutado" style={{ padding: '8px 20px 14px', margin: 0 }}>{visibles.length} de {filas.length} pacientes</p>
      </div>

      <PacientePrueba alCambiar={() => window.location.reload()} />

      {K.centro && (<>
      {/* Lista para la orientadora de la Secundaria 116 «Siglo XXI» */}
      <div className="card" id="lista116" style={{ marginTop: 16 }}>
        <div className="card-body">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <button className="boton chico" onClick={cargarLista116} disabled={cargando || cargando116}>🏫 Lista de pacientes Sec. 116 «Siglo XXI»</button>
            <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 5, margin: 0, fontWeight: 400 }}>
              <input type="checkbox" style={{ width: 'auto' }} checked={soloActivos} onChange={(e) => setSoloActivos(e.target.checked)} /> Solo pacientes activos
            </label>
            {l116 && l116.length > 0 && <button className="boton sec chico" onClick={imprimirLista116}>🖨 Imprimir lista para la orientadora</button>}
          </div>
          {cargando116 && <p className="mutado">Cargando…</p>}
          {l116 && !cargando116 && (l116.length === 0 ? (
            <p className="mutado">No hay pacientes con escuela «116» o «Siglo XXI» en sus datos escolares.</p>
          ) : (
            <>
              <p style={{ fontSize: 13, margin: '10px 0 6px' }}>
                {l116.length} paciente(s). Las sesiones son las citas marcadas como <b>Realizada</b> en la agenda.
                {aviso116 && <span style={{ color: '#935116' }}> ⚠ Hay citas pasadas sin marcar (columna «Sin marcar»): márquelas para que el conteo salga completo.</span>}
              </p>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead><tr><th>#</th><th>Nombre</th><th>Grado y grupo</th><th>Fecha de ingreso</th><th>Sesiones</th><th>Sin marcar</th><th>Próxima cita</th><th>Estatus</th></tr></thead>
                  <tbody>
                    {l116.map((p, i) => (
                      <tr key={p.id}>
                        <td>{i + 1}</td><td><Link href={'/pacientes/' + p.id}>{p.nombre}</Link></td><td>{p.gg}</td><td>{fechaCorta(p.ingreso)}</td>
                        <td style={{ textAlign: 'center' }}><b>{p.sesiones}</b></td>
                        <td style={{ textAlign: 'center', color: '#935116' }}>{p.sinMarcar || ''}</td>
                        <td>{p.proxima ? fechaCorta(p.proxima) : ''}</td><td>{p.estatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ))}
        </div>
      </div>
      </>)}
    </>
  );
}
