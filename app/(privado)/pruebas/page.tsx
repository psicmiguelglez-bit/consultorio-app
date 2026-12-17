'use client';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { anotarBitacora } from '@/lib/consultorio';
import { leerDisponibles } from '@/lib/disponibles';
import PruebasEnLinea from '@/components/PruebasEnLinea';
import PdfTodasLasPruebas from '@/components/PdfTodasLasPruebas';
import { AFECTACIONES, adivinarAfectaciones, planEscalonado, alertasRiesgo, elevada, devuelta, type Afectacion, type EscalaRuta, type Sugerencia, type Informante } from '@/lib/escalonado';

type Pac = { id: string; codigo: string; nombre_completo: string; fecha_nacimiento: string | null; datos: Record<string, unknown> | null };
type Caso = { id: string; codigo: string; consultorio_id: string; estado: string; motivo: string | null };
type Esc = EscalaRuta & { id: string; orden: number };

const COLUMNAS: [Informante, string, string][] = [['Autoinforme', '🧒 Paciente', 'Lo contesta el propio paciente'], ['Padres', '👪 Padres', 'Lo contestan en casa'], ['Maestro', '🏫 Maestro', 'Lo contesta la escuela'], ['Aplicación directa', '🧑‍⚕️ En consulta', 'Lo aplica usted']];
const ESTADO: Record<string, string> = { PENDIENTE: 'Por entregar', ENVIADA: 'Entregada', DEVUELTA: 'Contestada', CALIFICADA: 'Calificada', OMITIDA: 'Omitida', NO_APLICA: 'No aplica' };
const NIVEL: Record<number, string> = { 1: 'Nivel 1 · tamizaje', 2: 'Nivel 2 · salió alto', 3: 'Nivel 3 · en consulta' };

function edadDe(f: string | null) {
  if (!f) return null;
  const n = new Date(f + 'T12:00:00'), h = new Date();
  if (isNaN(n.getTime())) return null;
  return Math.round(((h.getTime() - n.getTime()) / (365.25 * 864e5)) * 10) / 10;
}
const edadTxt = (e: number | null) => (e === null ? 'edad sin registrar' : `${Math.floor(e)} años ${Math.round((e - Math.floor(e)) * 12)} meses`);

export default function PruebasPaciente() {
  return <Suspense fallback={<p className="mutado">Cargando…</p>}><Inner /></Suspense>;
}

function Inner() {
  const sp = useSearchParams();
  const router = useRouter();
  const codigo = sp.get('paciente') || '';
  return (
    <>
      <div className="page-header">
        <div>
          <h2>✏️ Pruebas del paciente</h2>
          <p>Pocas pruebas primero; las siguientes solo si las primeras salen altas · por paciente, padres y maestro</p>
        </div>
        {codigo && <button className="boton sec chico" onClick={() => router.push('/pruebas')}>← Otro paciente</button>}
      </div>
      {codigo ? <Plan codigo={codigo} /> : <Buscar elegir={(c) => router.push('/pruebas?paciente=' + encodeURIComponent(c))} />}
    </>
  );
}

function Buscar({ elegir }: { elegir: (codigo: string) => void }) {
  const [q, setQ] = useState('');
  const [pacs, setPacs] = useState<Pac[] | null>(null);
  useEffect(() => {
    crearClienteNavegador().from('pacientes').select('id, codigo, nombre_completo, fecha_nacimiento, datos').eq('estatus', 'ACTIVO').order('nombre_completo')
      .then(({ data }) => setPacs((data as Pac[]) || []));
  }, []);
  const t = q.trim().toLowerCase();
  const lista = (pacs || []).filter((p) => !t || p.nombre_completo.toLowerCase().includes(t) || p.codigo.toLowerCase().includes(t)).slice(0, 30);
  return (
    <div className="card"><div className="card-body">
      <input autoFocus placeholder="🔍 Nombre o ID del paciente" value={q} onChange={(e) => setQ(e.target.value)} />
      <div style={{ marginTop: 10 }}>
        {pacs === null && <p className="mutado">Cargando pacientes…</p>}
        {lista.map((p) => (
          <button key={p.id} className="linea-pac" onClick={() => elegir(p.codigo)}>
            <b>{p.nombre_completo}</b> <span className="mutado">· {p.codigo} · {edadTxt(edadDe(p.fecha_nacimiento))}</span>
          </button>
        ))}
        {pacs && !lista.length && <p className="mutado">Sin resultados</p>}
      </div>
    </div></div>
  );
}

function Plan({ codigo }: { codigo: string }) {
  const [pac, setPac] = useState<Pac | null>(null);
  const [caso, setCaso] = useState<Caso | null | undefined>(undefined);
  const [esc, setEsc] = useState<Esc[]>([]);
  const [afect, setAfect] = useState<Set<Afectacion> | null>(null);
  const [disp, setDisp] = useState<Set<string> | null>(null);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState('');
  const [aviso, setAviso] = useState('');

  const cargar = useCallback(async () => {
    const sb = crearClienteNavegador();
    const { data: p, error } = await sb.from('pacientes').select('id, codigo, nombre_completo, fecha_nacimiento, datos').eq('codigo', codigo).maybeSingle();
    if (error || !p) { setError(error?.message || 'No se encontró el paciente ' + codigo); return; }
    setPac(p as Pac);
    const { data: cs } = await sb.from('ruta_casos').select('id, codigo, consultorio_id, estado, motivo').eq('paciente_id', p.id).order('fecha_apertura', { ascending: false });
    const c = ((cs as Caso[]) || []).find((x) => x.estado !== 'CERRADO') || null;
    setCaso(c);
    let guardadas: Afectacion[] | null = null;
    if (c) {
      const [{ data: es }, { data: md }] = await Promise.all([
        sb.from('ruta_escalas').select('*').eq('caso_id', c.id).order('orden'),
        sb.from('ruta_modulos').select('datos').eq('caso_id', c.id).eq('modulo', 'PRUEBAS').eq('seccion', 'config').maybeSingle(),
      ]);
      setEsc(((es as Record<string, unknown>[]) || []).map((x) => ({
        id: String(x.id), orden: Number(x.orden) || 0, Instrumento: String(x.instrumento || ''), Informante: String(x.informante || ''), Estado: String(x.estado || 'PENDIENTE'),
        Resultado: (x.resultado as Record<string, unknown>) || {}, Paquete: String(x.paquete || ''), Tanda: x.tanda, Elevada: x.elevada,
      } as Esc)));
      const a = (md?.datos as { afectaciones?: Afectacion[] } | undefined)?.afectaciones;
      if (Array.isArray(a)) guardadas = a;
    } else setEsc([]);
    setAfect((ant) => ant ?? new Set(guardadas ?? adivinarAfectaciones(String(c?.motivo || (p.datos as Record<string, unknown> | null)?.motivo_consulta || ''))));
  }, [codigo]);
  useEffect(() => { cargar(); leerDisponibles().then(setDisp); }, [cargar]);

  const edad = edadDe(pac?.fecha_nacimiento || null);
  const plan = useMemo(() => (afect && disp ? planEscalonado(edad, afect, esc, disp) : null), [edad, afect, esc, disp]);
  const riesgo = useMemo(() => alertasRiesgo(esc), [esc]);

  async function alternarAfect(a: Afectacion) {
    if (!afect) return;
    const n = new Set(afect); if (n.has(a)) n.delete(a); else n.add(a);
    setAfect(n);
    if (caso) await crearClienteNavegador().from('ruta_modulos').upsert({ caso_id: caso.id, consultorio_id: caso.consultorio_id, modulo: 'PRUEBAS', seccion: 'config', datos: { afectaciones: [...n] }, actualizado: new Date().toISOString() });
  }

  async function agregar(lista: Sugerencia[]) {
    if (!caso || !lista.length) return;
    setOcupado(lista.length === 1 ? lista[0].instrumento + lista[0].informante : 'todo');
    const base = esc.reduce((m, x) => Math.max(m, x.orden), -1) + 1;
    const filas = lista.map((s, i) => ({
      caso_id: caso.id, consultorio_id: caso.consultorio_id, escala_id: Math.random().toString(16).slice(2, 10),
      instrumento: s.instrumento, informante: s.informante, paquete: 'escalonado', estado: 'PENDIENTE', resultado: {},
      tanda: s.informante === 'Aplicación directa' ? '0' : s.nivel === 1 ? '1' : '2', notas: (s.sustituyeA ? `En lugar de ${s.sustituyeA}. ` : '') + s.porque, orden: base + i,
    }));
    const { error } = await crearClienteNavegador().from('ruta_escalas').insert(filas);
    setOcupado('');
    if (error) { setAviso('No se pudo agregar: ' + error.message); return; }
    await anotarBitacora('PRUEBAS', 'ruta_escalas', caso.codigo, lista.map((s) => s.instrumento + ' (' + s.informante + ')').join(', '));
    setAviso(`✅ Agregada${lista.length > 1 ? 's' : ''} a la Ruta: ${lista.map((s) => s.instrumento).join(', ')}. Para entregarlas y capturar resultados, ábralas en la Ruta (Escalas).`);
    cargar();
  }

  if (error) return <p className="error">{error}</p>;
  if (!pac || !plan || caso === undefined) return <p className="mutado">Cargando…</p>;

  const porAgregar = (n: number) => plan.sugeridas.filter((s) => s.nivel === n && !s.enRuta && !s.soloSesion && s.instrumento !== 'M-CHAT-R/F' && s.instrumento !== 'ASRS-V1.1' && s.instrumento !== 'AQ' && s.instrumento !== 'CATS' && s.instrumento !== 'Hábitos de sueño');
  const n1 = porAgregar(1), n2 = porAgregar(2);
  const pendientesDe = (inf: string) => esc.filter((x) => x.Informante === inf && (x.Estado === 'PENDIENTE' || x.Estado === 'ENVIADA')).length;
  const enlaceRuta = caso ? `/ruta?caso=${encodeURIComponent(caso.codigo)}&tab=ESC` : `/ruta?paciente=${encodeURIComponent(pac.codigo)}`;

  return (
    <>
      <div className="card" style={{ marginBottom: 14 }}><div className="card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)' }}>{pac.nombre_completo}</h3>
            <div className="mutado" style={{ fontSize: 13 }}>{pac.codigo} · {edadTxt(edad)}{caso ? ' · caso ' + caso.codigo : ''}</div>
            {!!(caso?.motivo || pac.datos?.motivo_consulta) && <div style={{ fontSize: 13, marginTop: 6 }}><b>Motivo:</b> {String(caso?.motivo || pac.datos?.motivo_consulta)}</div>}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link className="boton sec chico" href={enlaceRuta}>🧭 {caso ? 'Capturar resultados en la Ruta' : 'Abrir caso en la Ruta'}</Link>
            <Link className="boton sec chico" href="/biblioteca">📚 Biblioteca</Link>
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>¿Qué le preocupa al paciente o a la familia? <span className="mutado" style={{ fontWeight: 400 }}>(se adivina del motivo; corríjalo con un clic)</span></div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {AFECTACIONES.map(([k, t, i]) => <button key={k} className={'chip' + (afect?.has(k) ? ' on' : '')} onClick={() => alternarAfect(k)}>{i} {t}</button>)}
          </div>
        </div>
      </div></div>

      <PdfTodasLasPruebas codigo={pac.codigo} nombre={pac.nombre_completo} />
      <PruebasEnLinea codigo={pac.codigo} />

      {riesgo.map((r) => <div key={r} className="error" style={{ marginBottom: 10, fontWeight: 600 }}>🚨 {r}</div>)}
      {!caso && <div className="bib-aviso" style={{ marginBottom: 12 }}>Este paciente aún no tiene caso abierto en la Ruta clínica. Puede ver el plan, pero para agregar pruebas primero abra el caso con «🧭 Abrir caso en la Ruta».</div>}
      {aviso && <div className={aviso.startsWith('✅') ? 'ok-msg' : 'error'} style={{ marginBottom: 12 }}>{aviso}</div>}

      {caso && (n1.length > 0 || n2.length > 0) && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          {n1.length > 0 && <button className="boton" disabled={!!ocupado} onClick={() => agregar(n1)}>➕ Agregar el Nivel 1 a la Ruta ({n1.length})</button>}
          {n2.length > 0 && <button className="boton sec" disabled={!!ocupado} onClick={() => agregar(n2)}>➕ Agregar lo que salió alto · Nivel 2 ({n2.length})</button>}
        </div>
      )}

      <div className="esc-columnas">
        {COLUMNAS.map(([inf, titulo, sub]) => {
          const L = plan.sugeridas.filter((s) => s.informante === inf).sort((a, b) => a.nivel - b.nivel);
          const pend = pendientesDe(inf);
          return (
            <div key={inf} className="esc-col">
              <div className="esc-col-cab"><b>{titulo}</b><span className="mutado">{sub}</span></div>
              {pend > 3 && inf !== 'Aplicación directa' && <div className="bib-aviso" style={{ margin: '0 0 8px' }}>⚠️ Ya tiene {pend} pendientes: espere a que regresen antes de mandar más.</div>}
              {!L.length && <p className="mutado" style={{ fontSize: 13 }}>{inf === 'Autoinforme' && edad !== null && edad < 7 ? 'Menor de 7 años: no contesta cuestionarios.' : 'Nada por ahora.'}</p>}
              {L.map((s) => <Tarjeta key={s.instrumento + s.informante} s={s} edad={edad} puede={!!caso} ocupado={ocupado === s.instrumento + s.informante} agregar={() => agregar([s])} />)}
            </div>
          );
        })}
      </div>

      {plan.otras.length > 0 && (
        <details style={{ marginTop: 16 }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Otras escalas que ya están en la Ruta ({plan.otras.length})</summary>
          <div className="card" style={{ marginTop: 8 }}><div className="card-body">
            {plan.otras.map((x, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, padding: '4px 0', fontSize: 13 }}>
                <b style={{ minWidth: 130 }}>{x.Instrumento}</b><span style={{ minWidth: 120 }}>{x.Informante}</span><span>{ESTADO[x.Estado] || x.Estado}</span>
                {devuelta(x) && <span>{elevada(x, edad) ? '🔴 alto' : '🟢 normal'}</span>}
              </div>
            ))}
          </div></div>
        </details>
      )}
      <p className="mutado" style={{ fontSize: 12, marginTop: 16 }}>
        Los puntos de corte son los mismos de la Ruta clínica. El plan es una propuesta: usted decide qué se aplica. Si el consultorio no tiene una prueba, se propone un sustituto
        (márquelas en Biblioteca → Pruebas).
      </p>
    </>
  );
}

function Tarjeta({ s, edad, puede, ocupado, agregar }: { s: Sugerencia; edad: number | null; puede: boolean; ocupado: boolean; agregar: () => void }) {
  const x = s.enRuta;
  const resultado = x && devuelta(x) ? (elevada(x, edad) ? 'alto' : 'normal') : '';
  return (
    <div className={'esc-tarjeta nivel' + s.nivel + (resultado === 'alto' ? ' alto' : '')}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, alignItems: 'baseline' }}>
        <b>{s.catalogo ? <Link href={'/biblioteca?prueba=' + s.catalogo.id}>{s.instrumento}</Link> : s.instrumento}</b>
        <span className="esc-nivel">{NIVEL[s.nivel]}</span>
      </div>
      {s.sustituyeA && <div className="esc-sus">En lugar de {s.sustituyeA} (el consultorio no la tiene)</div>}
      <div className="esc-porque">{s.porque}</div>
      {s.catalogo && <div className="mutado" style={{ fontSize: 11.5 }}>⏱️ {s.catalogo.tiempo}</div>}
      <div style={{ marginTop: 6 }}>
        {x ? <span className={'esc-estado ' + (resultado || 'pend')}>{ESTADO[x.Estado] || x.Estado}{resultado === 'alto' ? ' · 🔴 salió alto' : resultado === 'normal' ? ' · 🟢 normal' : ''}</span>
          : s.soloSesion ? <span className="mutado" style={{ fontSize: 12 }}>Se aplica en las sesiones de la Ruta</span>
            : s.instrumento === 'M-CHAT-R/F' || s.instrumento === 'ASRS-V1.1' ? <span className="mutado" style={{ fontSize: 12 }}>Aplíquela en papel (aún no está en la Ruta)</span>
              : puede ? <button className="boton chico" disabled={ocupado} onClick={agregar}>{ocupado ? '…' : '➕ Agregar a la Ruta'}</button> : null}
      </div>
    </div>
  );
}
