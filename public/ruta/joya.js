/* =====================================================================
   Diagnóstico neuropsicológico · TABLERO
   Una sola pantalla que junta toda la evidencia del caso para decidir:
   perfil cognitivo, mapa funcional de Luria, convergencia de hipótesis,
   escalas por informante, criterios DSM-5-TR y propuesta diagnóstica.
   Además: explicación sencilla para la familia (blanco y negro).
   Usa el motor de la Ruta (ruHipotesis, ruLuria, ruDominios, ruCapacidad, ruDsmTdah…).
   ===================================================================== */
var JY = { tab: 'tablero' };

(function () {
  var orig = dxPintar;
  dxPintar = function () { orig.apply(this, arguments); jyMontar(); };
})();

function jyE(s) { return ruEsc(s); }

function jyMontar() {
  var b = document.getElementById('dx-body'); if (!b || !DX.caso) return;
  var red = document.createElement('div'); red.id = 'jy-red';
  while (b.firstChild) red.appendChild(b.firstChild);
  var tabs = document.createElement('div'); tabs.className = 'jy-tabs';
  tabs.innerHTML = '<button data-t="tablero">🧭 Tablero diagnóstico</button><button data-t="red">✍️ Redacción del informe</button>' +
    '<span style="flex:1"></span><button class="jy-acc" onclick="jyFamilia()">👪 Explicación para la familia</button><button class="jy-acc" onclick="jyImprimirTablero()">🖨 Imprimir tablero</button>';
  var tab = document.createElement('div'); tab.id = 'jy-tablero';
  b.appendChild(tabs); b.appendChild(tab); b.appendChild(red);
  tabs.querySelectorAll('button[data-t]').forEach(function (x) { x.onclick = function () { JY.tab = x.getAttribute('data-t'); jyMostrar(); }; });
  tab.innerHTML = jyTableroHTML(false);
  jyMostrar();
}
function jyMostrar() {
  var t = document.getElementById('jy-tablero'), r = document.getElementById('jy-red'); if (!t || !r) return;
  t.style.display = JY.tab === 'tablero' ? '' : 'none'; r.style.display = JY.tab === 'red' ? '' : 'none';
  document.querySelectorAll('.jy-tabs button[data-t]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-t') === JY.tab); });
}
function jyIrRedaccion(campo) {
  JY.tab = 'red'; jyMostrar();
  if (campo) setTimeout(function () { var el = document.getElementById('dx-f-' + campo); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus(); } }, 60);
}

/* ---------------- Datos del caso ---------------- */
function jyDatos() {
  var c = DX.caso;
  return dxConCaso(c, function () {
    var e = ruEdad(c), d0 = ruD(c, 'S0'), d1 = ruD(c, 'S1'), d2 = ruD(c, 'S2'), d3 = ruD(c, 'S3'), d4 = ruD(c, 'S4'), d6 = ruD(c, 'S6');
    var hip = ruHipotesis(c), L = ruLuria(c), dom = ruDominios(c), cap = ruCapacidad(c), tdah = ruDsmTdah(c);
    var esc = (c.Escalas || []);
    return { c: c, e: e, d0: d0, d1: d1, d2: d2, d3: d3, d4: d4, d6: d6, hip: hip, L: L, dom: dom, cap: cap, tdah: tdah, esc: esc };
  }) || {};
}

/* ---------------- Tablero ---------------- */
function jyTableroHTML(imprimir) {
  var D = jyDatos(); if (!D.c) return '<p class="ru-empty">Sin datos del caso.</p>';
  var h = '';
  h += jyEncabezado(D);
  h += '<div class="jy-grid">' +
    '<div class="jy-card"><h4>Perfil cognitivo</h4>' + jyPerfil(D) + '</div>' +
    '<div class="jy-card"><h4>Mapa funcional (Luria)</h4>' + jyCerebro(D) + '</div>' +
    '</div>';
  h += '<div class="jy-card"><h4>Funciones por dominio <span class="jy-sub">criterio de Ardila y Ostrosky</span></h4>' + jyDominios(D) + '</div>';
  h += '<div class="jy-grid">' +
    '<div class="jy-card"><h4>Convergencia de hipótesis <span class="jy-sub">de la entrevista a las pruebas</span></h4>' + jyHipotesis(D) + '</div>' +
    '<div class="jy-card"><h4>Escalas por informante</h4>' + jyEscalas(D) + '</div>' +
    '</div>';
  h += '<div class="jy-card"><h4>Criterios DSM-5-TR <span class="jy-sub">se marcan en el Gabinete (S6) de la Ruta</span></h4>' + jyCriterios(D, imprimir) + '</div>';
  h += '<div class="jy-card jy-final"><h4>Propuesta diagnóstica</h4>' + jyPropuesta(D, imprimir) + '</div>';
  return h;
}

function jyEncabezado(D) {
  var c = D.c, e = D.e;
  var tiene = function (o, pref) { return Object.keys(o || {}).some(function (k) { return k.indexOf(pref) === 0 && o[k] !== '' && o[k] !== null && o[k] !== undefined && !(Array.isArray(o[k]) && !o[k].length); }); };
  var dev = D.esc.filter(function (x) { return x.Estado === 'DEVUELTA' || x.Estado === 'CALIFICADA'; }).length;
  var est = D.hip.estado || {};
  var necesitaENI = est.H2 === '↑' || est.H2 === '=' || est.H8 === '↑';
  var necesitaVin = est.H4 === '↑' || (D.cap.valor !== null && D.cap.valor < 80);
  var vin = D.esc.some(function (x) { return (x.Instrumento === 'Vineland-3' || x.Instrumento === 'ABAS-3') && (x.Estado === 'DEVUELTA' || x.Estado === 'CALIFICADA'); });
  var P = [
    ['Entrevista (S1)', ruSesEstado(c, 'S1') === 'COMPLETA' || tiene(D.d1, 's1_')],
    ['Escalas de vuelta (' + dev + ' de ' + D.esc.length + ')', D.esc.length > 0 && dev >= Math.max(1, Math.ceil(D.esc.length * 0.7))],
    ['Capacidad intelectual', D.cap.valor !== null],
    ['Atención y memoria (NEUROPSI)', tiene(D.d3, 'np_')],
  ];
  if (necesitaENI) P.push(['Aprendizaje y lenguaje (ENI-2)', tiene(D.d4, 'eni_')]);
  if (necesitaVin) P.push(['Conducta adaptativa (Vineland / ABAS)', vin]);
  P.push(['Gabinete: veredicto por hipótesis (S6)', Object.keys(RU_HIP).some(function (h) { return !!D.d6['ver_' + h]; })]);
  var ok = P.filter(function (p) { return p[1]; }).length, pct = Math.round(ok / P.length * 100);
  var riesgo = ruSi(D.d0.s0_rf_riesgo) || ruSi(D.d1.s1_a_ideacion);
  return '<div class="jy-card jy-cab"><div class="jy-cab-izq"><div class="jy-nombre">' + jyE(c.NombrePaciente || '') + '</div>' +
    '<div class="ru-mini">' + jyE(ruEdadTxt(c)) + (c.Grado ? ' · ' + jyE(c.Grado) : '') + ' · ' + jyE(c.CasoID) + '</div>' +
    '<div class="jy-motivo">«' + jyE(String(D.d0.s0_motivo || c.Motivo || 'motivo sin registrar').replace(/[.\s]+$/, '')) + '»</div>' +
    (riesgo ? '<div class="jy-riesgo">🚨 Riesgo referido (ideación o autolesión): atender antes de concluir la evaluación.</div>' : '') + '</div>' +
    '<div class="jy-cab-der"><div class="jy-anillo" style="--p:' + pct + '"><span>' + ok + '/' + P.length + '</span></div><div><b>Evidencia reunida</b>' +
    P.map(function (p) { return '<div class="jy-ev ' + (p[1] ? 'si' : 'no') + '">' + (p[1] ? '✓' : '○') + ' ' + jyE(p[0]) + '</div>'; }).join('') + '</div></div></div>';
}

/* Perfil del WISC (o BETA) en la curva: bandas de normalidad */
function jyPerfil(D) {
  var d2 = D.d2, I = [['ICV', 'Comprensión verbal'], ['IRP', 'Razonamiento perceptual'], ['IMT', 'Memoria de trabajo'], ['IVP', 'Velocidad de procesamiento'], ['CIT', 'CI total'], ['ICG', 'Capacidad general']]
    .map(function (x) { return { k: x[0], n: x[1], v: ruNum(d2['wisc_' + x[0]]) }; }).filter(function (x) { return x.v !== null; });
  if (!I.length && ruNum(d2.beta_ci) !== null) I = [{ k: 'BETA', n: 'BETA-III (no verbal)', v: ruNum(d2.beta_ci) }];
  if (!I.length) return '<p class="ru-mini">Aún no hay índices de inteligencia (Sesión 2 de la Ruta).</p>';
  var W = 480, fila = 30, top = 22, H = top + I.length * fila + 26, x0 = 178, x1 = W - 16, min = 40, max = 160;
  var X = function (v) { return x0 + (Math.max(min, Math.min(max, v)) - min) / (max - min) * (x1 - x0); };
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="jy-svg" role="img" aria-label="Perfil de inteligencia">';
  [[min, 70, 'jy-b-mal', 'Extr. bajo'], [70, 80, 'jy-b-lim', 'Limítrofe'], [80, 90, 'jy-b-ok', 'Prom. bajo'], [90, 110, 'jy-b-ok', 'Promedio'], [110, max, 'jy-b-alto', 'Alto']].forEach(function (b) {
    s += '<rect class="' + b[2] + '" x="' + X(b[0]) + '" y="' + (top - 6) + '" width="' + (X(b[1]) - X(b[0])) + '" height="' + (I.length * fila + 4) + '"/>' +
      '<text class="jy-t-banda" x="' + ((X(b[0]) + X(b[1])) / 2) + '" y="' + (top - 9) + '" text-anchor="middle">' + b[3] + '</text>';
  });
  [55, 70, 85, 100, 115, 130, 145].forEach(function (v) { s += '<line class="jy-eje" x1="' + X(v) + '" x2="' + X(v) + '" y1="' + (top - 6) + '" y2="' + (top + I.length * fila - 2) + '"/><text class="jy-t-eje" x="' + X(v) + '" y="' + (H - 6) + '" text-anchor="middle">' + v + '</text>'; });
  var prev = null;
  I.forEach(function (x, i) {
    var y = top + i * fila + fila / 2 - 2, cx = X(x.v), comp = x.k === 'CIT' || x.k === 'ICG' || x.k === 'BETA';
    s += '<text class="jy-t-lab" x="' + (x0 - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + jyE(x.n) + '</text>';
    if (prev && !comp && !prev.comp) s += '<line class="jy-linea" x1="' + prev.x + '" y1="' + prev.y + '" x2="' + cx + '" y2="' + y + '"/>';
    s += comp ? '<rect class="jy-pt comp" x="' + (cx - 6) + '" y="' + (y - 6) + '" width="12" height="12"><title>' + x.k + ' ' + x.v + '</title></rect>'
      : '<circle class="jy-pt" cx="' + cx + '" cy="' + y + '" r="6"><title>' + x.k + ' ' + x.v + '</title></circle>';
    s += '<text class="jy-t-val" x="' + (cx + 10) + '" y="' + (y + 4) + '">' + x.v + '</text>';
    prev = { x: cx, y: y, comp: comp };
  });
  s += '</svg>';
  var nota = D.cap.dif !== null && D.cap.dif !== undefined ? '<p class="ru-mini">Diferencia entre índices: ' + D.cap.dif + ' puntos' + (D.cap.interpretable ? ' · el CI total es interpretable.' : ' · <b>23 o más: el CI total no es interpretable; se usa el ICG.</b>') + '</p>' : '';
  return s + nota;
}

/* Cerebro esquemático, vista lateral izquierda: zonas de los factores de Luria */
var JY_ZONAS = {
  RC: { x: 82, y: 120, rx: 52, ry: 44, n: 'Prefrontal' },
  OS: { x: 160, y: 74, rx: 34, ry: 30, n: 'Premotora' },
  IC: { x: 232, y: 66, rx: 32, ry: 28, n: 'Parietal postcentral' },
  AE: { x: 300, y: 104, rx: 36, ry: 32, n: 'Parieto-temporo-occipital' },
  RV: { x: 352, y: 156, rx: 30, ry: 30, n: 'Occipitotemporal' },
  AF: { x: 205, y: 160, rx: 40, ry: 20, n: 'Temporal izquierda' },
  RA: { x: 230, y: 198, rx: 38, ry: 18, n: 'Temporal medial' },
  AN: { x: 268, y: 248, rx: 22, ry: 24, n: 'Subcortical (Bloque I)' }
};
function jyCerebro(D) {
  var L = D.L || {}, n = function (k) { return (L[k] && L[k].n) || 0; };
  var total = Object.keys(L).reduce(function (s, k) { return s + n(k); }, 0);
  var s = '<svg viewBox="0 0 420 300" class="jy-svg jy-cerebro" role="img" aria-label="Mapa funcional de Luria">' +
    '<path class="jy-cortex" d="M40,150 C30,90 70,40 140,30 C200,20 260,22 310,40 C370,60 400,110 392,160 C386,200 360,222 320,226 C300,228 290,240 270,236 C240,230 215,236 190,232 C150,228 120,226 95,214 C60,198 44,182 40,150 Z"/>' +
    '<path class="jy-tronco" d="M262,226 C262,250 258,272 250,292 L282,292 C280,272 286,248 292,224 Z"/>' +
    '<path class="jy-cerebelo" d="M300,226 C320,228 350,224 362,240 C368,256 346,270 318,266 C300,262 290,248 300,226 Z"/>' +
    '<path class="jy-surco" d="M196,28 C200,70 206,100 214,130"/><path class="jy-surco" d="M110,190 C160,150 230,140 290,150"/>';
  Object.keys(JY_ZONAS).forEach(function (k) {
    var z = JY_ZONAS[k], c = n(k), cls = c >= 2 ? 'conf' : c === 1 ? 'ind' : 'nada';
    var err = (L[k] && L[k].errores || []).join('\n');
    s += '<g class="jy-zona ' + cls + '"><ellipse cx="' + z.x + '" cy="' + z.y + '" rx="' + z.rx + '" ry="' + z.ry + '"><title>' + jyE(RU_FACTORES[k] + ' · ' + z.n + (err ? '\n' + err : '\nSin errores registrados')) + '</title></ellipse>' +
      '<text x="' + z.x + '" y="' + (z.y + 4) + '" text-anchor="middle">' + k + (c ? ' ' + c : '') + '</text></g>';
  });
  s += '<text class="jy-t-eje" x="40" y="22">frente ←</text><text class="jy-t-eje" x="392" y="22" text-anchor="end">→ nuca</text></svg>';
  var lista = Object.keys(RU_FACTORES).filter(function (k) { return n(k) > 0; }).sort(function (a, b) { return n(b) - n(a); });
  var leyenda = '<div class="jy-ley"><span><i class="jy-sw conf"></i>Factor confirmado (2 tareas o más)</span><span><i class="jy-sw ind"></i>Indicio (1 tarea)</span><span><i class="jy-sw nada"></i>Sin errores</span></div>';
  var detalle = lista.length ? '<div class="jy-fact">' + lista.map(function (k) {
    return '<div><b>' + k + ' · ' + jyE(ruFactorCorto(k)) + '</b> <span class="ru-mini">(' + jyE(RU_FACTOR_ZONA[k]) + ')</span>' + (L[k].confirmado ? ' <span class="jy-pill conf">confirmado</span>' : ' <span class="jy-pill">indicio</span>') +
      '<div class="ru-mini">' + Object.keys(L[k].tareas).map(jyE).join(' · ') + '</div></div>';
  }).join('') + '</div>' : '<p class="ru-mini">' + (total ? '' : 'Aún no hay errores cualitativos marcados en WISC, NEUROPSI o ENI-2. Marcarlos en la Ruta enciende este mapa.') + '</p>';
  var ga = n('GA') ? '<p class="ru-mini"><b>GA · procesamiento global/analítico</b> (no tiene una sola zona): ' + Object.keys(L.GA.tareas).map(jyE).join(' · ') + '</p>' : '';
  return s + leyenda + detalle + ga;
}

function jyDominios(D) {
  var dm = D.dom; if (!dm || !dm.orden.length) return '<p class="ru-mini">Aún no hay puntajes por dominio (S2, S3 o Profundidad A).</p>';
  return '<div class="jy-dom">' + dm.orden.map(function (k) {
    var x = dm.D[k], ok = x.cons.length, lev = x.alt.filter(function (a) { return a.nivel === 'leve'; }), mal = x.alt.filter(function (a) { return a.nivel === 'alterado'; }), t = ok + lev.length + mal.length || 1;
    var tip = function (arr) { return arr.map(function (a) { return a.n + (a.dato ? ' (' + a.dato + ')' : ''); }).join(', '); };
    return '<div class="jy-dom-f"><div class="jy-dom-n">' + jyE(k) + '</div><div class="jy-barra">' +
      (ok ? '<span class="ok" style="flex:' + ok + '" title="Conservado: ' + jyE(x.cons.join(', ')) + '">' + ok + '</span>' : '') +
      (lev.length ? '<span class="lev" style="flex:' + lev.length + '" title="Limítrofe: ' + jyE(tip(lev)) + '">' + lev.length + '</span>' : '') +
      (mal.length ? '<span class="mal" style="flex:' + mal.length + '" title="Alterado: ' + jyE(tip(mal)) + '">' + mal.length + '</span>' : '') +
      '</div><div class="jy-dom-d ru-mini">' + (mal.length ? '<b>Alterado:</b> ' + jyE(tip(mal)) + '. ' : '') + (lev.length ? '<b>Limítrofe:</b> ' + jyE(tip(lev)) + '.' : '') + (!mal.length && !lev.length ? 'Todo conservado.' : '') + '</div></div>';
  }).join('') + '</div><div class="jy-ley"><span><i class="jy-sw ok"></i>Conservado</span><span><i class="jy-sw lev"></i>Limítrofe (1 a 2 DE)</span><span><i class="jy-sw mal"></i>Alterado (más de 2 DE)</span></div>';
}

function jyHipotesis(D) {
  var g = D.hip.grid || {}, cols = D.hip.cols || [], est = D.hip.estado || {};
  var nomCol = { S1: 'Entrevista', ESC: 'Escalas', S2: 'Intelig.', S3: 'NEUROPSI', S4: 'Prof. A', S5: 'Prof. B' };
  var flecha = function (d) { return d === '↑' ? '<span class="jy-up">▲</span>' : d === '↓' ? '<span class="jy-dn">▼</span>' : d === '=' ? '<span class="jy-eq">◆</span>' : '<span class="jy-nd">·</span>'; };
  var h = '<table class="jy-tbl"><thead><tr><th>Hipótesis</th>' + cols.map(function (c) { return '<th>' + (nomCol[c] || c) + '</th>'; }).join('') + '<th>Hoy</th><th>Veredicto</th></tr></thead><tbody>';
  Object.keys(RU_HIP).forEach(function (k) {
    var v = D.d6['ver_' + k] || '';
    h += '<tr class="' + (v === 'Descartada' ? 'jy-desc' : '') + '"><td><b>' + k + '</b> ' + jyE(RU_HIP[k].corto) + '</td>' +
      cols.map(function (c) { var x = g[k] && g[k][c]; return '<td title="' + jyE(x ? x.txt.join('\n') : '') + '">' + flecha(x && x.dir) + '</td>'; }).join('') +
      '<td>' + flecha(est[k]) + '</td><td>' + (v ? '<span class="jy-pill ' + (v === 'Confirmada' ? 'conf' : '') + '">' + jyE(v) + '</span>' : '<span class="ru-mini">—</span>') + '</td></tr>';
  });
  return h + '</tbody></table><div class="jy-ley"><span><span class="jy-up">▲</span> la apoya</span><span><span class="jy-dn">▼</span> la debilita</span><span><span class="jy-eq">◆</span> datos mixtos</span><span class="ru-mini">Pase el cursor para ver la evidencia.</span></div>';
}

function jyEscalas(D) {
  var esc = D.esc; if (!esc.length) return '<p class="ru-mini">El caso aún no tiene escalas. Use «Pruebas del paciente» para elegirlas por niveles.</p>';
  var infs = ['Padres', 'Maestro', 'Autoinforme', 'Aplicación directa'].filter(function (i) { return esc.some(function (x) { return x.Informante === i; }); });
  var inst = []; esc.forEach(function (x) { if (inst.indexOf(x.Instrumento) < 0) inst.push(x.Instrumento); });
  var h = '<table class="jy-tbl"><thead><tr><th>Escala</th>' + infs.map(function (i) { return '<th>' + jyE(i === 'Aplicación directa' ? 'Directa' : i) + '</th>'; }).join('') + '</tr></thead><tbody>';
  inst.forEach(function (n) {
    h += '<tr><td><b>' + jyE(n) + '</b></td>' + infs.map(function (i) {
      var x = esc.filter(function (y) { return y.Instrumento === n && y.Informante === i; })[0];
      if (!x) return '<td></td>';
      if (x.Estado === 'DEVUELTA' || x.Estado === 'CALIFICADA') { var alto = dxConCaso(D.c, function () { return ruEscalaElevada(x, D.e); }); return '<td>' + (alto ? '<span class="jy-alto">● alto</span>' : '<span class="jy-normal">○ normal</span>') + '</td>'; }
      return '<td><span class="ru-mini">' + (x.Estado === 'OMITIDA' || x.Estado === 'NO_APLICA' ? 'no aplica' : 'pendiente') + '</span></td>';
    }).join('') + '</tr>';
  });
  return h + '</tbody></table>';
}

function jyCriterios(D, imprimir) {
  var d = D.d6, t = D.tdah, B = function (v) { return v === true || v === 'si'; };
  var caja = function (ok, txt) { return '<div class="jy-cr ' + (ok === null ? 'nd' : ok ? 'si' : 'no') + '">' + (ok === null ? '○' : ok ? '✓' : '✗') + ' ' + txt + '</div>'; };
  var estado = function (cumple, algo) { return cumple ? '<span class="jy-pill conf">Cumple</span>' : algo ? '<span class="jy-pill">Incompleto</span>' : '<span class="jy-pill nd">Sin marcar</span>'; };
  var cuadros = function (n, u) { var s = ''; for (var i = 0; i < 9; i++) s += '<i class="jy-q' + (i < n ? ' on' : '') + (i === u - 1 ? ' u' : '') + '"></i>'; return s; };
  var cards = [];
  // TDAH
  var algoT = t.a1.n || t.a2.n || ['tdah_B', 'tdah_C', 'tdah_D', 'tdah_E'].some(function (k) { return d[k] !== undefined && d[k] !== ''; });
  cards.push('<div class="jy-crit"><div class="jy-crit-cab"><b>TDAH</b>' + estado(t.cumple, algoT) + '</div>' +
    '<div class="jy-crit-f">A1 Inatención <span class="jy-qs">' + cuadros(t.a1.n, t.u) + '</span> <b>' + t.a1.n + '/9</b></div>' +
    '<div class="jy-crit-f">A2 Hiperactividad <span class="jy-qs">' + cuadros(t.a2.n, t.u) + '</span> <b>' + t.a2.n + '/9</b></div>' +
    '<div class="ru-mini">Umbral para su edad: ' + t.u + ' síntomas.</div>' +
    caja(B(d.tdah_B) || null, 'B. Antes de los 12 años') + caja(B(d.tdah_C) || null, 'C. En dos o más ambientes') + caja(B(d.tdah_D) || null, 'D. Afecta su funcionamiento') + caja(B(d.tdah_E) || null, 'E. No se explica mejor por otro trastorno') +
    (t.presentacion ? '<div class="jy-crit-res">Presentación ' + jyE(t.presentacion) + ' (' + t.codigo + ')</div>' : '') + '</div>');
  // TEA
  var A = ['A1', 'A2', 'A3'].filter(function (k) { return d['tea_' + k] === true; }).length, Bn = ['B1', 'B2', 'B3', 'B4'].filter(function (k) { return d['tea_' + k] === true; }).length;
  var teaOk = A === 3 && Bn >= 2 && d.tea_C === true && d.tea_D === true && d.tea_E === true;
  cards.push('<div class="jy-crit"><div class="jy-crit-cab"><b>Espectro autista</b>' + estado(teaOk, A || Bn) + '</div>' +
    caja(A === 3 ? true : A ? false : null, 'A. Comunicación social: ' + A + ' de 3 (se necesitan los 3)') +
    caja(Bn >= 2 ? true : Bn ? false : null, 'B. Conductas restringidas: ' + Bn + ' de 4 (se necesitan 2)') +
    caja(d.tea_C === true || null, 'C. Desde el desarrollo temprano') + caja(d.tea_D === true || null, 'D. Deterioro significativo') + caja(d.tea_E === true || null, 'E. No se explica por DI') +
    (teaOk && (d.tea_nsc || d.tea_nrr) ? '<div class="jy-crit-res">Nivel ' + jyE(d.tea_nsc || '—') + ' social · nivel ' + jyE(d.tea_nrr || '—') + ' conductas</div>' : '') + '</div>');
  // DI
  var cap = D.cap.valor, vin = D.esc.filter(function (x) { return x.Instrumento === 'Vineland-3' && (x.Estado === 'DEVUELTA' || x.Estado === 'CALIFICADA'); })[0], abc = vin ? ruNum(vin.Resultado.abc) : null;
  var diOk = d.di_A === true && d.di_B === true && d.di_C === true;
  cards.push('<div class="jy-crit"><div class="jy-crit-cab"><b>Discapacidad intelectual</b>' + estado(diOk, d.di_A || d.di_B || d.di_C) + '</div>' +
    caja(d.di_A === true || null, 'A. Déficit intelectual' + (cap !== null ? ' · ' + D.cap.etiqueta + ' ' + cap : '')) +
    caja(d.di_B === true || null, 'B. Déficit adaptativo' + (abc !== null ? ' · Vineland ABC ' + abc : '')) + caja(d.di_C === true || null, 'C. Inicio en el desarrollo') +
    (cap !== null && cap <= 75 && abc === null ? '<div class="jy-aviso">CI en rango bajo: falta la conducta adaptativa para decidir.</div>' : '') +
    (diOk ? '<div class="jy-crit-res">Gravedad ' + jyE(d.di_grav || 'sin marcar') + '</div>' : '') + '</div>');
  // TEAp
  var tp = ['A', 'B', 'C', 'D'].filter(function (k) { return d['teap_' + k] === true; }).length, tpOk = tp === 4;
  var esp = (typeof RU_TEAP_ESP !== 'undefined' ? RU_TEAP_ESP : []).filter(function (o) { return ruHas(d.teap_esp, o[0]); }).map(function (o) { return o[1].split(': ')[1] || o[1]; });
  cards.push('<div class="jy-crit"><div class="jy-crit-cab"><b>Trastorno específico del aprendizaje</b>' + estado(tpOk, tp) + '</div>' +
    caja(d.teap_A === true || null, 'A. Dificultad persistente pese a apoyo (6 meses)') + caja(d.teap_B === true || null, 'B. Por debajo de lo esperado para su edad') +
    caja(d.teap_C === true || null, 'C. Empezó en la edad escolar') + caja(d.teap_D === true || null, 'D. No se explica por DI, sensorial o enseñanza') +
    (esp.length ? '<div class="jy-crit-res">' + jyE(esp.join('; ')) + '</div>' : tpOk ? '<div class="jy-aviso">Falta marcar con qué dificultad (lectura, escritura o matemáticas): sin eso no aparece en el diagnóstico.</div>' : '') + '</div>');
  var mods = [['TDAH', DX.tdah], ['TEA', DX.tea], ['DI', DX.di], ['Lenguaje', DX.len]].filter(function (m) { return m[1] && m[1].i1; });
  return '<div class="jy-crits">' + cards.join('') + '</div>' +
    (mods.length ? '<div class="jy-mods"><b>Lo que concluyeron los módulos:</b>' + mods.map(function (m) { return '<div><b>' + m[0] + ':</b> ' + jyE(m[1].i1) + '</div>'; }).join('') + '</div>' : '') +
    (imprimir ? '' : '<div style="margin-top:8px"><button class="ru-btn sm" onclick="dxIrRuta()">Marcar criterios en el Gabinete (S6) →</button></div>');
}

function jyPropuesta(D, imprimir) {
  var nos = String(DX.d.nosologico || '').trim() || dxConCaso(D.c, function () { return ruNosologico(D.d6); }) || '';
  var cods = (nos.match(/F\d{2}(?:\.\d{1,2})?|R41\.83/g) || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
  var cer = (DX_CERTEZA.filter(function (o) { return o[0] === DX.d.certeza; })[0] || ['', ''])[1];
  var desc = Object.keys(RU_HIP).filter(function (h) { return D.d6['ver_' + h] === 'Descartada'; });
  var sec = Object.keys(RU_HIP).filter(function (h) { return D.d6['ver_' + h] === 'Secundaria'; });
  var conf = Object.keys(D.L || {}).filter(function (k) { return D.L[k].confirmado; });
  var lineas = [
    ['Qué hace (funcional)', DX.d.funcional || dxConCaso(D.c, function () { return ruFuncionalTexto(D.c); }), 'funcional'],
    ['Por qué falla (sindrómico)', DX.d.sindromico || (conf.length ? 'Factor(es) de ' + conf.map(ruFactorCorto).join(', ') + '.' : 'Sin factor confirmado todavía.'), 'sindromico'],
    ['Cómo se llama (DSM-5-TR)' + (cer && DX.d.certeza !== 'no' ? ' · ' + cer : ''), nos, 'nosologico'],
    ['Dónde y por qué (etiológico y topográfico)', DX.d.etiotopo || '', 'etiotopo']
  ];
  return '<div class="jy-cuatro">' + lineas.map(function (l, i) {
    return '<div class="jy-linea"><div class="jy-num">' + (i + 1) + '</div><div><div class="jy-lt">' + jyE(l[0]) + (imprimir ? '' : ' <a href="#" onclick="jyIrRedaccion(\'' + l[2] + '\');return false" class="ru-mini">editar</a>') + '</div><div>' + jyE(l[1] || '—').replace(/\n/g, '<br>') + '</div></div></div>';
  }).join('') + '</div>' +
    '<div class="jy-pie">' + (cods.length ? '<div><b>Códigos:</b> ' + cods.map(function (c) { return 'CIE-10-MC ' + c + (DX_CIE11[c] ? ' · CIE-11 ' + DX_CIE11[c] : ''); }).join(' | ') + '</div>' : '') +
    (desc.length ? '<div><b>Se descartó:</b> ' + desc.map(function (h) { return jyE(RU_HIP[h].nombre) + (D.d6['co_' + h] ? ' (' + jyE(D.d6['co_' + h]) + ')' : ''); }).join('; ') + '</div>' : '<div class="jy-aviso">Falta registrar qué se descartó (al menos dos alternativas) en el Gabinete.</div>') +
    (sec.length ? '<div><b>Factores secundarios:</b> ' + sec.map(function (h) { return jyE(RU_HIP[h].nombre); }).join(', ') + '</div>' : '') + '</div>' +
    (imprimir ? '' : '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px"><button class="ru-btn sm pri" onclick="jyIrRedaccion(\'resumen\')">✍️ Redactar el informe</button><button class="ru-btn sm" onclick="dxImprimir()">🖨 Informe completo</button><button class="ru-btn sm" onclick="jyFamilia()">👪 Explicación para la familia</button></div>');
}

/* ---------------- Impresiones ---------------- */
function jyImprimirTablero() {
  var c = DX.caso; if (!c) return;
  var w = window.open('', '_blank'); if (!w) { ruToast('Permite las ventanas emergentes para imprimir', 'error'); return; }
  var css = Array.prototype.map.call(document.querySelectorAll('link[href*="/ruta/"]'), function (l) { return '<link rel="stylesheet" href="' + l.href + '">'; }).join('');
  w.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Tablero diagnóstico · ' + jyE(c.NombrePaciente || '') + '</title>' + css +
    '<style>body{font-family:Arial,sans-serif;margin:18px;color:#111}.jy-card{break-inside:avoid}@page{size:letter;margin:12mm}</style></head><body class="jy-print"><h2 style="margin:0 0 8px">Tablero diagnóstico</h2>' +
    jyTableroHTML(true) + '<p style="font-size:11px;color:#555">Documento de trabajo del evaluador · ' + jyE(ruHoy()) + '</p></body></html>');
  w.document.close(); setTimeout(function () { try { w.print(); } catch (e) {} }, 500);
}

var JY_LLANO = [
  [/déficit de atención/i, 'una dificultad, presente desde pequeño, para mantener la atención y/o controlar el movimiento y los impulsos. Se nota tanto en casa como en la escuela y no depende de la voluntad ni de la crianza.'],
  [/aprendizaje con dificultad en la lectura/i, 'una dificultad específica para aprender a leer con fluidez y comprender lo que lee, que no se debe a falta de inteligencia ni de enseñanza.'],
  [/aprendizaje con dificultad en la expresión escrita/i, 'una dificultad específica para escribir (ortografía, orden de las ideas o letra), que no se debe a falta de inteligencia ni de enseñanza.'],
  [/aprendizaje con dificultad en matemáticas/i, 'una dificultad específica para el cálculo y el razonamiento con números, que no se debe a falta de inteligencia ni de enseñanza.'],
  [/espectro autista/i, 'una forma distinta de comunicarse, relacionarse y vivir las rutinas y los sentidos. Con los apoyos adecuados puede aprender y desarrollarse mucho.'],
  [/discapacidad intelectual/i, 'un ritmo de aprendizaje más lento que el de su edad en varias áreas, que necesita apoyos en la escuela y en la vida diaria.'],
  [/lenguaje/i, 'una dificultad para comprender o expresarse con palabras de acuerdo con su edad.']
];
function jyLlano(dom) {
  var m = { 'Comprensión verbal': 'entender y explicar con palabras', 'Razonamiento perceptual': 'razonar con imágenes y resolver problemas nuevos', 'Memoria de trabajo': 'retener información mientras la usa',
    'Velocidad de procesamiento': 'trabajar con rapidez', 'Atención': 'mantener la atención', 'Funciones ejecutivas': 'organizarse, planear y frenar impulsos', 'Memoria': 'aprender y recordar',
    'Lenguaje': 'el lenguaje', 'Lectura': 'la lectura', 'Escritura': 'la escritura', 'Aritmética': 'el cálculo', 'Visoespacial': 'ubicarse en el espacio y copiar figuras', 'Motor': 'la coordinación de movimientos' };
  return m[dom] || dom.toLowerCase();
}
function jyFamilia() {
  var c = DX.caso; if (!c) return;
  var D = jyDatos(), nom = String(c.NombrePaciente || 'su hijo(a)').split(' ')[0], sx = String(c.Sexo || '').toLowerCase(), lo = /^f|muj|fem|niña/.test(sx) ? 'la' : /^m|masc|hom|niño/.test(sx) ? 'lo' : 'lo(a)';
  var fuertes = [], cuesta = [];
  (D.dom.orden || []).forEach(function (k) { var x = D.dom.D[k]; if (!x.alt.length) fuertes.push(jyLlano(k)); else if (x.alt.some(function (a) { return a.nivel === 'alterado'; })) cuesta.push(jyLlano(k)); else cuesta.push(jyLlano(k) + ' (un poco)'); });
  var nos = String(DX.d.nosologico || '').trim() || dxConCaso(c, function () { return ruNosologico(D.d6); }) || '';
  var dx = [];
  nos.split('\n').forEach(function (l) { JY_LLANO.forEach(function (p) { if (p[0].test(l) && !/no se cumplen|descartad/i.test(l) && dx.indexOf(p[1]) < 0) dx.push(p[1]); }); });
  var recs = String(DX.d.recomendaciones || '').split('\n').map(function (x) { return x.replace(/^[-•\d.\s]+/, '').trim(); }).filter(function (x) { return x && !/^\[/.test(x); }).slice(0, 8);
  var p = function (t) { return '<p>' + t + '</p>'; };
  var cuerpo = '<h1>Resumen de la evaluación</h1><p class="m">' + jyE(c.NombrePaciente || '') + ' · ' + jyE(ruHoy()) + '</p>' +
    '<h2>¿Por qué vinieron?</h2>' + p('Ustedes nos dijeron: «' + jyE(String(D.d0.s0_motivo || c.Motivo || '').replace(/[.\s]+$/, '')) + '».') +
    '<h2>Lo que le sale bien a ' + jyE(nom) + '</h2>' + p(fuertes.length ? jyE(nom) + ' muestra buenas capacidades para ' + jyE(fuertes.join(', ')) + '. Estas fortalezas son la base para apoyar' + lo + '.' : 'Durante la evaluación mostró disposición para trabajar. Sus fortalezas se comentan en la entrevista de devolución.') +
    '<h2>Lo que hoy le cuesta más</h2>' + p(cuesta.length ? 'Encontramos más dificultad en ' + jyE(cuesta.join(', ')) + '.' : 'No encontramos dificultades importantes en las pruebas aplicadas.') +
    '<h2>¿Qué significa?</h2>' + (dx.length ? dx.map(function (t) { return p('Los resultados muestran ' + jyE(t)); }).join('') : p('Con los datos actuales no se identifica un trastorno del neurodesarrollo. Las dificultades se explican en la entrevista de devolución.')) +
    (DX.d.certeza === 'provisional' ? p('Este resultado es provisional: volveremos a revisarlo en 6 a 12 meses para confirmarlo.') : '') +
    '<h2>Lo que sigue</h2>' + (recs.length ? '<ul>' + recs.map(function (r) { return '<li>' + jyE(r) + '</li>'; }).join('') + '</ul>' : p('Las recomendaciones para casa y escuela se entregan en el informe completo.')) +
    p('Este resumen no sustituye al informe completo. Cualquier duda, con gusto la platicamos.') +
    '<div style="margin-top:46px;width:280px;border-top:1px solid #000;padding-top:4px;font-size:12px">Firma del evaluador</div>';
  var w = window.open('', '_blank'); if (!w) { ruToast('Permite las ventanas emergentes para imprimir', 'error'); return; }
  w.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Resumen para la familia · ' + jyE(c.NombrePaciente || '') + '</title><style>' +
    'body{font-family:Arial,Helvetica,sans-serif;color:#000;max-width:720px;margin:28px auto;padding:0 24px;font-size:14px;line-height:1.55}h1{font-size:20px;margin:0}h2{font-size:15px;margin:18px 0 4px}.m{color:#333;margin:2px 0 14px;font-size:12px}ul{margin:4px 0 0 18px}@page{size:letter;margin:18mm}</style></head><body>' +
    cuerpo + '</body></html>');
  w.document.close(); setTimeout(function () { try { w.print(); } catch (e) {} }, 400);
}

/* Sin casos abiertos: decirlo claro y ofrecer abrir uno */
(function () {
  var orig = dxSelector;
  dxSelector = function () {
    orig.apply(this, arguments);
    var s = document.getElementById('dx-caso'), b = document.getElementById('dx-body');
    if (!s || DX.casos === null || DX.casos.length || DX.caso) return;
    s.innerHTML = '<option value="">No hay casos abiertos en la Ruta</option>';
    if (b && !DX.casoId) b.innerHTML = '<div class="ru-al info"><b>Todavía no hay pacientes con caso abierto en la Ruta clínica.</b><br>' +
      'El diagnóstico se arma con lo que se captura en la Ruta (entrevista, escalas, WISC, NEUROPSI, Gabinete). Abra primero el caso del paciente:' +
      '<div style="margin-top:10px"><button class="ru-btn sm pri" onclick="goToView(\'ruta\');setTimeout(function(){ruNuevoCaso()},300)">🧭 Abrir un caso nuevo en la Ruta</button></div></div>';
  };
})();
