'use client';
// 📑 Un solo PDF con TODAS las pruebas y cuestionarios del paciente, con los resultados completos
// tal como los guardó cada programa (todas sus columnas), más los cuestionarios en línea de la plataforma.
// Lee las hojas por el Puente de resultados (solo el Centro); no cambia nada.
import { useState } from 'react';
import { FUNCIONES } from '@/lib/rutaPuente';
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio } from '@/lib/consultorio';

type Reg = { hoja: string; fila: number; porNombre?: boolean; datos: Record<string, unknown> };
type Fuente = { Clave: string; Nombre: string };
type Envio = { Prueba: string; Informante: string; Fecha: string; Resumen: Record<string, unknown> };
const llamar = (fn: string, ...a: unknown[]) => (FUNCIONES[fn] as unknown as (...x: unknown[]) => Promise<Record<string, unknown>>)(...a);

const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ITEM = /^(p|i|r|it|item|ítem|preg|pregunta|reactivo|q|resp|respuesta)[\s_.#-]*\d+[a-z]?$|^\d+[a-z]?$/i;
const OCULTA = /^(bt|brujula|brújula|pin|token|clave|pin_?psicologo)$/i;
const FECHA = /fecha|marca temporal|timestamp|actualizado|registro/i;

function valor(v: unknown) {
  const s = String(v ?? '').trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (m) return m[3] + '/' + m[2] + '/' + m[1] + (m[4] && m[4] + m[5] !== '0000' ? ' ' + m[4] + ':' + m[5] : '');
  return s;
}
function fechaDe(d: Record<string, unknown>) {
  const k = Object.keys(d).find((x) => FECHA.test(x) && !/nacim/i.test(x) && String(d[x] || '').trim());
  return k ? String(d[k]) : '';
}
function tabla(pares: [string, string][], cols = 2) {
  if (!pares.length) return '';
  const filas: string[] = [];
  for (let i = 0; i < pares.length; i += cols) {
    filas.push('<tr>' + Array.from({ length: cols }, (_, j) => {
      const p = pares[i + j];
      return p ? `<td class="k">${esc(p[0])}</td><td>${esc(p[1])}</td>` : '<td class="k"></td><td></td>';
    }).join('') + '</tr>');
  }
  return `<table>${filas.join('')}</table>`;
}

export function armarPdf(nombre: string, codigo: string, res: { f: Fuente; regs: Reg[]; err?: string }[], envios: Envio[], items: boolean) {
  const con = res.filter((r) => r.regs.length), fallas = res.filter((r) => !r.regs.length && r.err);
  const hoy = new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });
  let h = `<h1>Resultados completos de pruebas y cuestionarios</h1>
    <p class="m"><b>${esc(nombre)}</b> · ID ${esc(codigo)} · Generado el ${esc(hoy)}</p>
    <h2>Índice</h2>`;
  const idx: [string, string][] = [];
  con.forEach((r) => {
    const fs = r.regs.map((x) => valor(fechaDe(x.datos)).slice(0, 10)).filter(Boolean);
    idx.push([r.f.Nombre, r.regs.length + ' registro(s)' + (fs.length ? ' · ' + fs.join(', ') : '')]);
  });
  envios.forEach((e) => idx.push([String(e.Prueba || '').replace(/^Brújula · /, '') + ' (en línea)', (e.Informante || '') + ' · ' + (e.Fecha || '')]));
  h += idx.length ? tabla(idx, 1) : '<p>No se encontró ninguna prueba ni cuestionario de este paciente.</p>';
  if (fallas.length) h += `<p class="m">No se pudieron leer: ${esc(fallas.map((x) => x.f.Nombre + ' (' + x.err + ')').join(' · '))}</p>`;

  con.forEach((r) => {
    h += `<div class="prog"><h2>${esc(r.f.Nombre)}</h2>`;
    r.regs.forEach((x, n) => {
      const d = x.datos || {}, ks = Object.keys(d).filter((k) => !OCULTA.test(k.trim()) && String(d[k] ?? '').trim() !== '');
      const lect = ks.find((k) => /^ruta_?lectura$/i.test(k)), alert = ks.find((k) => /^ruta_?alertas$/i.test(k));
      const res2 = ks.filter((k) => k !== lect && k !== alert && !ITEM.test(k.trim()));
      const its = ks.filter((k) => ITEM.test(k.trim()));
      h += `<h3>${r.regs.length > 1 ? 'Registro ' + (n + 1) + ' · ' : ''}${esc(valor(fechaDe(d)) || 'sin fecha')} · hoja «${esc(x.hoja)}», fila ${x.fila}${x.porNombre ? ' · <i>encontrado por nombre: verifique que sea la misma persona</i>' : ''}</h3>`;
      if (lect) h += `<p class="lect">${esc(d[lect])}</p>`;
      if (alert && !/^ninguna/i.test(String(d[alert]))) h += `<p class="alert"><b>Alertas:</b> ${esc(d[alert])}</p>`;
      h += tabla(res2.map((k) => [k, valor(d[k])] as [string, string]), 2);
      if (items && its.length) h += '<p class="m" style="margin-top:6px">Respuestas ítem por ítem</p>' + tabla(its.map((k) => [k, valor(d[k])] as [string, string]), 6);
    });
    h += '</div>';
  });

  if (envios.length) {
    h += '<div class="prog"><h2>Cuestionarios contestados en línea (plataforma)</h2>';
    envios.forEach((e) => {
      const rs = e.Resumen || {}, al = Array.isArray(rs.alertas) ? (rs.alertas as string[]).join(' · ') : String(rs.alertas || '');
      h += `<h3>${esc(String(e.Prueba || '').replace(/^Brújula · /, ''))} · ${esc(e.Informante || '')} · ${esc(e.Fecha || '')}</h3>`;
      if (rs.lectura) h += `<p class="lect">${esc(rs.lectura)}</p>`;
      if (al) h += `<p class="alert"><b>Alertas:</b> ${esc(al)}</p>`;
      const tb = Array.isArray(rs.tabla) ? (rs.tabla as { n: string; v: unknown; alto?: boolean }[]).map((t) => [t.n, String(t.v) + (t.alto ? ' ⚠' : '')] as [string, string]) : [];
      const otros = Object.keys(rs).filter((k) => !['lectura', 'alertas', 'tabla', 'capturado'].includes(k) && typeof rs[k] !== 'object').map((k) => [k, valor(rs[k])] as [string, string]);
      h += tabla(tb.concat(otros), 2);
      if (rs.capturado) h += `<p class="m">${esc(rs.capturado)}</p>`;
    });
    h += '</div>';
  }
  h += '<p class="m pie">Información clínica confidencial (NOM-004-SSA3-2012). Documento de trabajo para el psicólogo: reúne los resultados tal como los guardó cada programa; la interpretación corresponde al profesional.</p>';
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Pruebas · ${esc(nombre)}</title><style>
    body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:18mm 14mm;font-size:11px}
    h1{font-size:17px;margin:0 0 4px} h2{font-size:13.5px;border-bottom:1.5px solid #111;padding-bottom:2px;margin:16px 0 6px}
    h3{font-size:11.5px;margin:12px 0 4px;background:#eee;padding:3px 5px} .m{color:#444;font-size:10.5px}
    table{border-collapse:collapse;width:100%;margin:2px 0 6px} td{border:1px solid #999;padding:2px 5px;vertical-align:top}
    td.k{background:#f5f5f5;width:22%;font-weight:600} .lect{margin:4px 0;padding:5px 7px;border-left:3px solid #111;background:#fafafa}
    .alert{margin:4px 0;color:#8a1c1c} h2,h3{break-after:avoid} table{break-inside:auto} tr{break-inside:avoid} .pie{margin-top:18px;border-top:1px solid #999;padding-top:6px}
    .bar{position:sticky;top:0;background:#fff;padding:8px 0;border-bottom:1px solid #ccc;margin-bottom:10px}
    .bar button{padding:8px 16px;font-size:13px;cursor:pointer} @media print{.bar{display:none}body{margin:10mm}}
  </style></head><body><div class="bar"><button onclick="window.print()">🖨️ Imprimir / guardar PDF</button></div>${h}</body></html>`;
}


export default function PdfTodasLasPruebas({ codigo, nombre }: { codigo: string; nombre: string }) {
  const [items, setItems] = useState(false);
  const [msg, setMsg] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function generar() {
    // la ventana se abre en el clic (si se abre después, el navegador la bloquea)
    const w = window.open('', '_blank');
    if (!w) { setMsg('El navegador bloqueó la ventana: permita las ventanas emergentes de este sitio.'); return; }
    w.document.write('<p style="font-family:Arial;margin:40px">Reuniendo todas las pruebas de ' + esc(nombre) + '… (puede tardar unos segundos por programa)</p>');
    setOcupado(true); setMsg('');
    try {
      // cómo quedó escrito este paciente en las hojas (lo guarda el Escaneo general)
      let alias: { f: string; id: string; n: string }[] = [];
      try {
        const m = await miConsultorio();
        const { data } = await crearClienteNavegador().from('ajustes').select('valor').eq('consultorio_id', m.consultorio_id).eq('clave', 'alias_resultados').maybeSingle();
        alias = ((data?.valor as { mapa?: Record<string, typeof alias> })?.mapa || {})[codigo] || [];
      } catch { /* sin alias */ }
      const fu = await llamar('ruta_fuentesConectadas');
      const fuentes = ((fu.fuentes as Fuente[]) || []).sort((a, b) => a.Nombre.localeCompare(b.Nombre, 'es'));
      const res: { f: Fuente; regs: Reg[]; err?: string }[] = [];
      let hechas = 0;
      const una = async (f: Fuente) => {
        const regs: Reg[] = [], vistos = new Set<string>();
        let err = '';
        const Q: [string, string][] = [['', ''], ...alias.filter((a) => a.f === f.Clave).map((a) => [a.id || '', a.n || ''] as [string, string])];
        for (const [aid, an] of Q) {
          try {
            const r = await llamar('ruta_buscarEnFuente', f.Clave, codigo, nombre, aid, an);
            ((r.registros as Reg[]) || []).forEach((x) => { const k = x.hoja + '#' + x.fila; if (!vistos.has(k)) { vistos.add(k); regs.push(x); } });
          } catch (e) { err = err || (e as Error).message; }
        }
        res.push({ f, regs, err: regs.length ? '' : err });
        hechas++;
        try { w.document.body.innerHTML = '<p style="font-family:Arial;margin:40px">Reuniendo las pruebas de ' + esc(nombre) + '… ' + hechas + ' de ' + fuentes.length + ' programas</p>'; } catch { /* ventana cerrada */ }
      };
      for (let i = 0; i < fuentes.length; i += 3) await Promise.all(fuentes.slice(i, i + 3).map(una));
      let envios: Envio[] = [];
      try { envios = ((await llamar('ruta_enviosContestados', codigo)).envios as Envio[]) || []; } catch { /* sin envíos */ }
      if (w.closed) return;
      w.document.open(); w.document.write(armarPdf(nombre, codigo, res.sort((a, b) => a.f.Nombre.localeCompare(b.f.Nombre, 'es')), envios, items)); w.document.close();
    } catch (e) {
      try { w.document.body.innerHTML = '<p style="font-family:Arial;margin:40px;color:#900">No se pudo: ' + esc((e as Error).message) + '</p>'; } catch { /* */ }
    } finally { setOcupado(false); }
  }

  return (
    <div className="card" style={{ marginBottom: 12 }}><div className="card-body" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <button className="boton" disabled={ocupado} onClick={generar} title="Junta en un solo documento todas las pruebas y cuestionarios del paciente, con todos sus resultados">
        {ocupado ? '⏳ Reuniendo pruebas…' : '📑 PDF con todas sus pruebas'}
      </button>
      <label style={{ fontSize: 13, display: 'flex', gap: 6, alignItems: 'center' }}>
        <input type="checkbox" checked={items} onChange={(e) => setItems(e.target.checked)} /> Incluir respuestas ítem por ítem
      </label>
      <span className="mutado" style={{ fontSize: 12.5 }}>Todos sus programas de pruebas y los cuestionarios en línea, con resultados completos, en un documento.</span>
      {msg && <span className="error">{msg}</span>}
    </div></div>
  );
}
