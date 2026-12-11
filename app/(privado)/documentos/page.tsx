'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { sinAcentos, edadDe } from '@/lib/opciones';
import { docsHTML, dtHTML, dpHTML } from '@/lib/documentos-legado';
import { datosDocumento, imprimirHTML, type PacienteDoc } from '@/lib/documentos';
import { avisoMPHTML, registroViolenciaHTML } from '@/lib/nom046';
import { autorizacionEscuelaHTML } from '@/lib/autorizacionEscuela';
import { useCons } from '@/components/ConsDatos';

const SEL = 'id, codigo, nombre_completo, fecha_nacimiento, fecha_ingreso, tipo_paciente, tipo_servicio, datos';

export default function Documentos() {
  return <Suspense fallback={<p className="mutado">Cargando…</p>}><Pantalla /></Suspense>;
}

function Pantalla() {
  const params = useSearchParams();
  const [pacs, setPacs] = useState<PacienteDoc[]>([]);
  const [q, setQ] = useState('');
  const [p, setP] = useState<PacienteDoc | null>(null);
  const [psi, setPsi] = useState('');
  const [pareja2, setPareja2] = useState('');
  const [aviso, setAviso] = useState('');
  const cdat = useCons();

  useEffect(() => {
    miConsultorio().then((m) => setPsi(m.nombre)).catch(() => {});
    crearClienteNavegador().from('pacientes').select(SEL).order('nombre_completo').then(({ data }) => {
      const L = (data as PacienteDoc[]) || [];
      setPacs(L);
      const pre = params.get('p');
      if (pre) { const x = L.find((y) => y.id === pre); if (x) elegir(x); }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function elegir(x: PacienteDoc) {
    setP(x); setQ('');
    const d = x.datos || {};
    const otro = [d.esposa_nombre, d.esposo_nombre].find((n) => n && sinAcentos(n) !== sinAcentos(x.nombre_completo)) || '';
    setPareja2(otro);
  }
  const lista = useMemo(() => {
    const pal = sinAcentos(q).split(/\s+/).filter(Boolean);
    return pal.length ? pacs.filter((x) => pal.every((w) => sinAcentos(x.nombre_completo + ' ' + x.codigo).includes(w))).slice(0, 8) : [];
  }, [q, pacs]);

  const edad = p ? edadDe(p.fecha_nacimiento) : null;
  const sugerido = !p ? '' : p.tipo_paciente === 'Pareja' || p.tipo_servicio === 'Terapia de pareja' ? 'pareja' : edad != null && edad < 18 ? 'menor' : edad != null ? 'adulto' : '';

  function imprimir(cual: string) {
    if (!p) return;
    const d = datosDocumento(p, psi);
    setAviso('');
    if (cual.startsWith('menor') && edad != null && edad >= 18 && !window.confirm(`Según su fecha de nacimiento tiene ${edad} años. ¿Imprimir de todos modos los documentos para niñas, niños y adolescentes?`)) return;
    if (cual === 'adulto' && edad != null && edad < 18 && !window.confirm(`Según su fecha de nacimiento tiene ${edad} años (no es mayor de edad). ¿Imprimir de todos modos los documentos para adulto?`)) return;
    let html = '';
    if (cual === 'escuela-autoriza') {
      imprimirHTML(autorizacionEscuelaHTML(p, psi));
      anotarBitacora('DOCUMENTO', 'pacientes', p.codigo, 'Autorización para compartir con la escuela');
      return;
    }
    if (cual === 'nom046-aviso' || cual === 'nom046-registro') {
      imprimirHTML(cual === 'nom046-aviso' ? avisoMPHTML(p, psi) : registroViolenciaHTML(p, psi));
      anotarBitacora('NOM046', 'pacientes', p.codigo, cual === 'nom046-aviso' ? 'Imprimió aviso al Ministerio Público' : 'Imprimió registro de atención por violencia');
      return;
    }
    if (cual === 'menor-eval') html = docsHTML(d, '');
    else if (cual === 'menor-constancia') html = docsHTML(d, 'constancia');
    else if (cual === 'menor-psico') html = dtHTML(d, 'menor');
    else if (cual === 'adulto') html = dtHTML(d, 'adulto');
    else if (cual === 'pareja') {
      const n1 = (p.datos?.esposo_nombre || '').trim(), n2 = (p.datos?.esposa_nombre || '').trim();
      const d1 = n1 && n2 ? { ...d, nombre: n1 } : d;
      html = dpHTML(d1, { nombre: n1 && n2 ? n2 : pareja2 });
    }
    if (!html) return;
    imprimirHTML(html);
    anotarBitacora('DOCUMENTO', 'pacientes', p.codigo, cual);
    if (!d.tutor && cual.startsWith('menor')) setAviso('El paciente no tiene madre, padre ni tutor en su ficha: esa línea saldrá en blanco para llenarla a mano.');
  }

  const Boton = ({ cual, t, d, s }: { cual: string; t: string; d: string; s: string }) => (
    <button className={'doc-btn' + (sugerido === s ? ' sug' : '')} onClick={() => imprimir(cual)} disabled={!p}>
      <b>{t}</b><span>{d}</span>
    </button>
  );

  return (
    <>
      <div className="fila-titulo"><div><h1>Documentos</h1><div className="mutado">Consentimientos y avisos con los datos del paciente ya puestos · blanco y negro, hoja carta</div></div></div>
      <div className="seccion">
        <label>Paciente</label>
        {p ? (
          <div className="elegido"><b>{p.nombre_completo}</b><span className="mutado">{p.codigo} · {p.tipo_paciente || '—'}{edad != null ? ` · ${edad} años` : ''}</span><button className="chip" onClick={() => setP(null)}>Cambiar</button></div>
        ) : (
          <>
            <input autoFocus placeholder="Escriba el nombre o el ID…" value={q} onChange={(e) => setQ(e.target.value)} />
            {lista.length > 0 && <div className="sugerencias">{lista.map((x) => <button key={x.id} onClick={() => elegir(x)}>{x.nombre_completo} <span className="mutado">· {x.codigo}</span></button>)}</div>}
          </>
        )}
        {aviso && <p className="aviso" style={{ marginTop: 10 }}>{aviso}</p>}
      </div>

      <div className="doc-grupos" style={{ opacity: p ? 1 : 0.55 }}>
        <div className="seccion">
          <h2>🧒 Niñas, niños y adolescentes</h2>
          <Boton s="menor" cual="menor-eval" t="Evaluación neuropsicológica" d="Consentimiento informado, aviso de privacidad, autorización para la escuela y constancia de inicio" />
          <Boton s="menor" cual="menor-constancia" t="Constancia de inicio (escuela)" d="Solo la carta para la escuela" />
          <Boton s="menor" cual="menor-psico" t="Psicoterapia (niña, niño o adolescente)" d="Consentimiento, aviso de privacidad y acuerdos" />
          {cdat.centro && <Boton s="menor" cual="escuela-autoriza" t="Autorización para compartir con la escuela" d="Portal de escuelas: qué ve orientación y los maestros, y qué no; se puede retirar" />}
        </div>
        <div className="seccion">
          <h2>🧑 Adultos</h2>
          <Boton s="adulto" cual="adulto" t="Psicoterapia (adulto)" d="Consentimiento, aviso de privacidad y acuerdos" />
        </div>
        <div className="seccion">
          <h2>⚠️ Violencia familiar o sexual (NOM-046)</h2>
          <Boton s="nom046" cual="nom046-aviso" t="Aviso al Ministerio Público" d="Apéndice 1 de la NOM-046 y constancia de que se informó a la persona usuaria" />
          <Boton s="nom046" cual="nom046-registro" t="Registro de atención por violencia" d="Variables del Apéndice 2: persona afectada, evento, probable agresor y atención" />
        </div>
        <div className="seccion">
          <h2>💑 Parejas</h2>
          <Boton s="pareja" cual="pareja" t="Terapia de pareja" d="Aviso de privacidad y consentimiento, firmas de ambos" />
          {p && !(p.datos?.esposo_nombre && p.datos?.esposa_nombre) && (
            <><label>Nombre del integrante 2</label><input value={pareja2} onChange={(e) => setPareja2(e.target.value)} placeholder="Opcional; si se deja vacío sale la línea en blanco" /></>
          )}
        </div>
      </div>
      {!p && <p className="mutado">Elija primero al paciente. El tipo de documento que le corresponde se resalta en amarillo.</p>}
    </>
  );
}
