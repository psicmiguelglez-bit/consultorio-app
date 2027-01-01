/* Módulos de la Ruta clínica · copia fiel de TdahUI, TeaUI, DiUI, LenUI y GuiaUI del sistema original (mismo orden) */

/* De MejorasUI: normaliza texto (lo usa la Guía de sesiones) */
function anN(s) { return String(s === undefined || s === null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }

/* ===================== TdahUI.html ===================== */

/* =========================================================
   MÓDULO 2 · TDAH — catálogos (manual técnico de TDAH)
   ========================================================= */
var TD_MOTIVOS = [['', '—'],
  ['1', '1. Problemas académicos o conductuales con inatención, hiperactividad o impulsividad'],
  ['2', '2. Escala de cribado positiva'],
  ['3', '3. Derivación profesional con sospecha fundada'],
  ['4', '4. Ya diagnosticado: pide confirmación o revisión (segunda opinión)'],
  ['5', '5. Adolescente o adulto que se autoidentifica'],
  ['6', '6. Adulto con bajo rendimiento crónico, problemas laborales o accidentes sin explicación']];

var TD_VERIF = [
  ['sueno', 'Sueño', 'Hora de dormir y levantarse, latencia, despertares, ronquido, pantallas en la cama. Si duerme poco, no es evaluable hasta corregirlo o documentarlo.'],
  ['audicion', 'Audición', 'Tamizaje auditivo documentado.'],
  ['vision', 'Visión', 'Revisión visual reciente.'],
  ['medica', 'Situación médica y medicación', 'Convulsiones, tiroides, anemia, dolor crónico, medicamentos que afectan la atención.'],
  ['riesgo', 'Riesgo activo', 'Autolesión, agresión grave, ideación suicida, sustancias: primero se atiende el riesgo.'],
  ['adversidad', 'Adversidad y cambios recientes', 'Separación, duelo, mudanza, cambio de escuela, violencia, migración: no descarta, interpreta.']];
var TD_VERIF_EST = [['', 'Sin verificar'], ['ok', 'Verificado sin problema'], ['problema', 'Hay un problema'], ['pendiente', 'Pedido, pendiente']];

var TD_CONTEXTOS = [['casa', 'Casa'], ['escuela', 'Escuela'], ['trabajo', 'Trabajo'], ['otro', 'Otro contexto']];
var TD_FUENTES = [['P', 'Padres'], ['M', 'Maestro'], ['A', 'Autoinforme'], ['O', 'Observación']];

var TD_POB = [
  ['preescolar', 'Preescolar (4 a 5 años)', 'Umbral completo y más estricto con el deterioro; dos contextos reales; verificar la edad relativa en su grupo; descartar lenguaje y autismo; programar reevaluación.', true],
  ['adolescente', 'Adolescente', 'La hiperactividad se vuelve inquietud interna; pedir escala al tutor y a un maestro de materia exigente; el autoinforme es indispensable; preguntar por sustancias.', false],
  ['nina', 'Niña o mujer', 'Usar normas por sexo; preguntar por el esfuerzo (horas de tarea); buscar el deterioro en autoestima, ansiedad, agotamiento; no descartar por falta de hiperactividad visible.', false],
  ['adulto', 'Adulto (18 o más)', 'ASRS v1.1 como cribado (deja fuera a 1 de cada 3), DIVA-5, observador actual y documentos de la infancia. El criterio B es el cuello de botella.', true],
  ['altoci', 'Alto rendimiento intelectual', 'Comparar contra su propio potencial; buscar deterioro fuera de las calificaciones; no descartar por buen rendimiento.', false],
  ['di', 'Discapacidad intelectual acompañante', 'Obtener edad mental y juzgar los síntomas contra ella; DIVA-5 ID en adultos.', true],
  ['bilingue', 'Bilingüe o contexto fronterizo', 'Perfil lingüístico antes de evaluar; versión publicada en el idioma; el bilingüismo no explica perder objetos, interrumpir ni levantarse; preguntar por cambios de sistema escolar.', false],
  ['segunda', 'Segunda opinión', 'Cuidar el sesgo de confirmación en las dos direcciones.', true]];

/* ---------- SNAP-IV 26 (paráfrasis breve de cada ítem) ---------- */
var TD_SNAP_ITEMS = [
  'No presta atención a los detalles o comete errores por descuido', 'Le cuesta mantener la atención en tareas o juegos', 'Parece no escuchar cuando se le habla directamente',
  'No sigue instrucciones y no termina las tareas', 'Le cuesta organizar tareas y actividades', 'Evita tareas que exigen esfuerzo mental sostenido',
  'Pierde cosas necesarias para sus tareas', 'Se distrae con estímulos externos', 'Es olvidadizo en las actividades diarias',
  'Mueve manos o pies, o se retuerce en el asiento', 'Se levanta cuando debe permanecer sentado', 'Corre o trepa en situaciones inadecuadas',
  'Le cuesta jugar o hacer actividades en silencio', 'Está «en marcha», como si tuviera un motor', 'Habla en exceso',
  'Responde antes de que terminen la pregunta', 'Le cuesta esperar su turno', 'Interrumpe o se entromete',
  'Pierde los estribos', 'Discute con los adultos', 'Desafía o se niega a cumplir las reglas de los adultos', 'Molesta a otros a propósito',
  'Culpa a otros de sus errores o de su mala conducta', 'Se molesta con facilidad', 'Está enojado o resentido', 'Es rencoroso o vengativo'];
var TD_SNAP_OPC = [['0', 'Nada'], ['1', 'Un poco'], ['2', 'Bastante'], ['3', 'Mucho']];
var TD_SNAP_CORTES = { docente: { inat: 2.56, hi: 1.78, comb: 2.00, odd: 1.38 }, padres: { inat: 1.78, hi: 1.44, comb: 1.67, odd: 1.88 } };

/* ---------- ASRS v1.1 (paráfrasis breve) ---------- */
var TD_ASRS_ITEMS = [
  'Dificultad para terminar los detalles finales de un proyecto', 'Dificultad para poner las cosas en orden cuando una tarea exige organización',
  'Problemas para recordar citas u obligaciones', 'Evita o retrasa empezar tareas que requieren mucho pensamiento',
  'Mueve o retuerce manos o pies cuando está sentado mucho tiempo', 'Se siente demasiado activo, como impulsado por un motor',
  'Comete errores por descuido en proyectos aburridos o difíciles', 'Le cuesta mantener la atención en trabajo aburrido o repetitivo',
  'Le cuesta concentrarse en lo que le dicen, aunque le hablen directamente', 'Pierde cosas o le cuesta encontrarlas en casa o en el trabajo',
  'Se distrae con actividad o ruido a su alrededor', 'Se levanta en reuniones u otras situaciones en que debe permanecer sentado',
  'Se siente inquieto', 'Le cuesta relajarse en su tiempo libre', 'Habla demasiado en situaciones sociales',
  'Termina las frases de los demás antes de que acaben', 'Le cuesta esperar su turno', 'Interrumpe a otros cuando están ocupados'];
var TD_ASRS_OPC = [['0', 'Nunca'], ['1', 'Rara vez'], ['2', 'Algunas veces'], ['3', 'Con frecuencia'], ['4', 'Muy frecuentemente']];
var TD_ASRS_SOMBRA2 = [0, 1, 2, 8, 11, 15, 17]; // ítems 1,2,3,9,12,16,18: sombreado desde «Algunas veces»

var TD_OTRAS_INST = ['ADHD Rating Scale-5', 'Conners 4', 'Conners 4 · Índice de TDAH', 'Vanderbilt (NICHQ)', 'BRIEF-2', 'CBCL', 'SDQ', 'Escala de observador (adulto)', 'Otra'];

/* ---------- Entrevista ---------- */
var TD_ENT_INST = [['', '—'], ['diva5', 'DIVA-5 (español)'], ['diva5j', 'DIVA-5 para jóvenes'], ['diva5id', 'DIVA-5 ID'], ['ksads', 'Entrevista semiestructurada tipo K-SADS'], ['formatoM', 'Formato M (entrevista propia anclada al DSM-5-TR)'], ['otra', 'Otra']];

/* ---------- Criterio B ---------- */
var TD_DOC_TIPOS = [['boleta', 'Boleta o reporte escolar de primaria', 3], ['reporte', 'Carta, citatorio o reporte de conducta', 3], ['evaluacion', 'Expediente de evaluación previa', 3], ['video', 'Video o foto familiar', 2], ['informante', 'Progenitor u otro adulto que convivió', 2], ['propio', 'Recuerdo de la propia persona', 1]];

/* ---------- Criterio D (Formato H) ---------- */
var TD_DETERIORO = [['academica', 'Académica o laboral', 'Calificaciones, materias reprobadas, años repetidos, reportes; en adultos, empleos perdidos o entregas tarde'],
  ['social', 'Social con pares', 'Amistades que no duran, conflictos, exclusión, invitaciones que dejaron de llegar'],
  ['familiar', 'Familiar', 'Cuánto tarda la tarea cada noche, cuántos pleitos a la semana'],
  ['autoestima', 'Autoestima y autoconcepto', '«Soy tonto», «soy flojo», «no sirvo»'],
  ['autonomia', 'Autonomía y vida diaria', 'Rutinas, objetos perdidos, dependencia de recordatorios'],
  ['seguridad', 'Seguridad', 'Accidentes, caídas, fracturas, multas, choques'],
  ['economia', 'Economía, vivienda y trámites (adultos)', 'Pagos atrasados, multas, trámites sin hacer']];

/* ---------- Criterio E: diferencial ---------- */
var TD_DIF = [
  ['sueno', 'Privación o trastorno del sueño', 'Línea de tiempo y reversibilidad; si hay ronquido con pausas, derivar antes de concluir', 1],
  ['teap', 'Trastorno específico del aprendizaje', 'Especificidad por materia y tarea (31-45 % coexiste: obliga a buscarlo)', 1],
  ['ansiedad', 'Trastornos de ansiedad', 'Contenido (tiene tema), contexto (empeora con la evaluación) y línea de tiempo', 1],
  ['depresion', 'Depresión', 'Es un episodio con inicio; anhedonia, sueño, apetito, desesperanza', 1],
  ['tnd', 'Negativista desafiante o trastorno de conducta', '¿Puede y no quiere, o quiere y no puede sostenerlo?', 1],
  ['tea', 'Trastorno del espectro autista', 'Dominio B y calidad de la reciprocidad social', 1],
  ['di', 'Discapacidad intelectual o retraso global', 'Comparar los síntomas contra el nivel de desarrollo', 1],
  ['trauma', 'Trauma, adversidad o violencia familiar', 'Hay un antes y un después; varía con figuras o contextos', 1],
  ['sustancias', 'Consumo de sustancias', 'Relación temporal con el consumo (criterio E lo excluye)', 1],
  ['hipoacusia', 'Hipoacusia', 'Responde a unos sonidos y no a otros: se descarta siempre antes', 0],
  ['visual', 'Déficit visual', 'Se cansa al leer o copiar del pizarrón', 0],
  ['medica', 'Tiroides, anemia, dolor crónico', 'Cambio reciente con síntomas físicos: derivación médica', 0],
  ['epilepsia', 'Epilepsia (ausencias)', 'Desconexiones breves con corte brusco: derivación neurológica', 0],
  ['farmacos', 'Efectos de medicamentos', 'Antihistamínicos, anticonvulsivos, corticoides, broncodilatadores', 0],
  ['bipolar', 'Trastorno bipolar (adultos)', 'Episodios, no rasgo continuo', 0],
  ['ambiente', 'Ambiente escolar inadecuado', 'Grupo muy grande, material por debajo o encima de su nivel', 0],
  ['altas', 'Altas capacidades sin apoyo', 'Se aburre porque ya lo sabe', 0]];
var TD_DIF_EST = [['', '—'], ['descartada', 'Considerada y descartada'], ['coexiste', 'Coexiste (comorbilidad)'], ['explica', 'Explica mejor el cuadro'], ['pendiente', 'Pendiente de verificar']];

/* ---------- Formato O: criba de comorbilidad ---------- */
var TD_COMOR = [['sueno', 'Trastorno del sueño'], ['teap', 'Trastorno específico del aprendizaje'], ['ansiedad', 'Trastornos de ansiedad'], ['depresion', 'Depresión o distimia'], ['tnd', 'Oposicionismo desafiante o trastorno de conducta'], ['tea', 'Autismo'], ['di', 'Discapacidad intelectual o límite'], ['lenguaje', 'Lenguaje'], ['tics', 'Tics'], ['trauma', 'Trauma y adversidad'], ['sustancias', 'Consumo de sustancias (adolescentes y adultos)'], ['bipolar', 'Ánimo bipolar (adultos)']];
var TD_COMOR_RES = [['', '—'], ['negativo', 'Negativo'], ['positivo', 'Positivo'], ['dudoso', 'Dudoso']];

/* ---------- Riesgo y derivaciones ---------- */
var TD_SENALES = [['desconexion', 'Episodios de desconexión breves con corte brusco', 'Derivación neurológica (posibles ausencias)'],
  ['perdida', 'Pérdida de habilidades ya adquiridas', 'Derivación neurológica prioritaria'],
  ['apnea', 'Ronquido con pausas o somnolencia diurna marcada', 'Valoración de apnea del sueño ANTES de concluir'],
  ['ideacion', 'Ideación suicida o autolesión', 'Protocolo de riesgo el mismo día'],
  ['sustancias', 'Consumo de sustancias', 'Valoración específica y derivación'],
  ['maltrato', 'Sospecha de maltrato, abuso o negligencia', 'Protocolo de protección'],
  ['accidentes', 'Accidentes repetidos o conductas de riesgo graves', 'Documentar e integrar a las recomendaciones']];
var TD_DERIV = [['audiologia', 'Audiología', 'Siempre, si no hay tamizaje auditivo documentado', 1], ['pediatria', 'Pediatría o medicina general', 'Siempre: salud general, sueño, crecimiento, alimentación', 1],
  ['farmaco', 'Valoración farmacológica (paidopsiquiatría o neuropediatría)', 'Carta con diagnóstico, sustento, descartes, comorbilidad y deterioro; sin recomendar fármaco ni dosis', 0],
  ['neurologia', 'Neurología', 'Según hallazgos', 0], ['psiquiatria', 'Psiquiatría', 'Según hallazgos', 0], ['sueno', 'Clínica del sueño', 'Según hallazgos', 0], ['oftalmologia', 'Oftalmología', 'Según hallazgos', 0], ['nutricion', 'Nutrición', 'Según hallazgos', 0]];

/* ---------- Devolución ---------- */
var TD_PREGUNTAS = [
  ['¿Hay que medicarlo?', 'Esa decisión le toca a un médico, con ustedes. La evidencia dice que los medicamentos para TDAH son el tratamiento más eficaz para los síntomas, reducen accidentes y otros riesgos, y sus efectos adversos suelen ser leves y manejables. Lo no farmacológico es menos eficaz para los síntomas, pero muy útil para lo que queda. Yo les doy un informe para que el médico decida con información.'],
  ['¿Se le va a quitar?', 'No se quita como una gripe, pero cambia. Cerca de un tercio sigue cumpliendo todos los criterios en sus veintes y cerca de dos tercios conserva síntomas que estorban. Qué tanto estorban depende mucho de lo que hagamos.'],
  ['¿Es culpa nuestra? ¿Le faltaron límites?', 'No. Tiene un origen biológico con un componente familiar fuerte. La crianza no lo causa; puede hacerlo más llevadero o más difícil, y en eso les voy a ayudar.'],
  ['¿Entonces es tonto o flojo?', 'Ninguna de las dos. Lo que le cuesta es sostener el esfuerzo en lo que no le interesa, organizarse y frenarse: son cosas distintas de la inteligencia.'],
  ['¿Le decimos a la escuela?', 'Sí, y bien. Les preparo un documento con lo que la escuela necesita saber y ajustes concretos. Ustedes deciden qué se comparte.'],
  ['¿Le decimos a él (o a ella)?', 'Sí, adaptado a su edad. Un niño que sabe por qué le cuesta deja de pensar que es tonto. Si quieren, lo hacemos juntos aquí.'],
  ['¿Y si solo es que la maestra no lo sabe manejar?', 'El salón puede no ayudar, y eso también se trabaja. Pero el diagnóstico no salió de la opinión de la maestra: salió de casa, escuela, su historia y de descartar otras explicaciones. Si solo fuera el salón, no aparecería en los otros lugares.']];

var TD_AJUSTES = [
  ['Se distrae en clase', 'Ubicación y distractores', 'Sentarlo en las dos primeras filas, lejos de la puerta y de la ventana'],
  ['No sigue instrucciones largas', 'Instrucciones de varios pasos', 'Dar las instrucciones de una en una y pedirle que repita la primera antes de dar la segunda'],
  ['No termina el trabajo', 'Tareas extensas', 'Dividir las hojas de trabajo en dos mitades y entregar la segunda cuando termine la primera'],
  ['Es inquieto', 'Tiempo prolongado sentado', 'Permitirle dos encargos de movimiento por clase: repartir material, borrar el pizarrón'],
  ['Pierde el ritmo en exámenes', 'Tiempo fijo y ambiente con distractores', 'Treinta por ciento de tiempo adicional en exámenes, en un lugar con menos distractores'],
  ['Olvida las tareas', 'Organización y memoria de trabajo', 'Revisar con él la agenda antes de salir y confirmar por escrito con la familia una vez a la semana'],
  ['Reacciona mal a los cambios o a la corrección', 'Transiciones y corrección en público', 'Avisar un cambio de actividad con dos minutos de anticipación; corregir en privado, nunca frente al grupo'],
  ['Recibe muchas correcciones al día', 'Clima de corrección constante', 'Aumentar la proporción de retroalimentación positiva frente a las correcciones']];

var TD_EFECTOS = [['apetito', 'Menos apetito'], ['sueno', 'Insomnio'], ['cefalea', 'Dolor de cabeza'], ['abdominal', 'Dolor abdominal'], ['irritabilidad', 'Irritabilidad o efecto rebote'], ['tics', 'Tics'], ['animo', 'Tristeza o aplanamiento'], ['palpitaciones', 'Palpitaciones'], ['otro', 'Otro']];
var TD_TRAT = [['', '—'], ['sin', 'Sin medicamento'], ['con', 'Con medicamento indicado por su médico'], ['ajuste', 'En ajuste por su médico'], ['suspendido', 'Suspendido']];

var TD_CODIGOS = {
  'combinada': { cie10: 'F90.2', cie11: '6A05.2' },
  'predominante con falta de atención': { cie10: 'F90.0', cie11: '6A05.0' },
  'predominante hiperactiva/impulsiva': { cie10: 'F90.1', cie11: '6A05.1' },
  'otro especificado': { cie10: 'F90.8', cie11: '6A05.Y' },
  'no especificado': { cie10: 'F90.9', cie11: '6A05.Z' }
};

var TD_SUBS = [['ruta', '1 · Puertas'], ['escalas', '2 · Escalas'], ['entrevista', '3 · Entrevista'], ['criterios', '4 · Criterios B, C, D'], ['diferencial', '5 · Diferencial'], ['gabinete', '6 · Gabinete'], ['riesgo', '7 · Riesgo y derivación'], ['devolucion', '8 · Devolución y escuela'], ['seguimiento', '9 · Seguimiento']];

/* =========================================================
   MÓDULO 2 · TDAH — interfaz y reglas
   Se monta como pestaña «TDAH» dentro del caso de la ruta.
   ========================================================= */
var TD = { casoId: null, d: {}, sub: 'ruta', sucias: {}, cargando: false, resumen: null };
var TD_SECCIONES = ['ruta', 'escalas', 'entrevista', 'criterios', 'diferencial', 'gabinete', 'riesgo', 'devolucion', 'seguimiento'];

/* ---------- Ruta de datos por «camino» (sección.campo.0.sub) ---------- */
function tdObj(sec) { if (!TD.d[sec] || typeof TD.d[sec] !== 'object') TD.d[sec] = {}; return TD.d[sec]; }
function tdGet(path) {
  var p = String(path).split('.'), o = TD.d;
  for (var i = 0; i < p.length; i++) { if (o === undefined || o === null) return undefined; o = o[p[i]]; }
  return o;
}
function tdSet(path, val) {
  var p = String(path).split('.'), o = TD.d;
  for (var i = 0; i < p.length - 1; i++) {
    var k = p[i], sigNum = /^\d+$/.test(p[i + 1]);
    if (o[k] === undefined || o[k] === null || typeof o[k] !== 'object') o[k] = sigNum ? [] : {};
    o = o[k];
  }
  o[p[p.length - 1]] = val;
  TD.sucias[p[0]] = true;
}
function tdMarcar(sec) { TD.sucias[sec] = true; ruSucio(); }

/* ---------- Constructores de campos ---------- */
function tdIn(path, type, extra) { var v = tdGet(path); return '<input class="ru-in" type="' + (type || 'text') + '"' + (type === 'number' ? ' step="any"' : '') + ' data-t="' + path + '" value="' + ruEsc(v === undefined ? '' : v) + '"' + (extra || '') + '>'; }
function tdTA(path, h, ph) { return '<textarea class="ru-in" style="min-height:' + (h || 60) + 'px" data-t="' + path + '" placeholder="' + ruEsc(ph || '') + '">' + ruEsc(tdGet(path) || '') + '</textarea>'; }
function tdSel(path, opts, rr) { var v = tdGet(path) || ''; return '<select class="ru-in" data-t="' + path + '"' + (rr ? ' data-tr="1"' : '') + '>' + opts.map(function (o) { return '<option value="' + ruEsc(o[0]) + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + ruEsc(o[1]) + '</option>'; }).join('') + '</select>'; }
function tdSN(path, rr) { var v = tdGet(path) || ''; return '<div class="ru-sino">' + [['si', 'Sí'], ['no', 'No'], ['', '—']].map(function (o) { return '<label><input type="radio" name="tdr_' + path + '" data-t="' + path + '" value="' + o[0] + '"' + (rr ? ' data-tr="1"' : '') + (v === o[0] ? ' checked' : '') + '>' + o[1] + '</label>'; }).join('') + '</div>'; }
function tdChecks(path, opts, rr) { var arr = tdGet(path) || []; return '<div class="ru-checks">' + opts.map(function (o) { return '<label><input type="checkbox" data-t="' + path + '" data-tv="' + ruEsc(o[0]) + '"' + (rr ? ' data-tr="1"' : '') + (arr.indexOf(o[0]) !== -1 ? ' checked' : '') + '>' + ruEsc(o[1]) + '</label>'; }).join('') + '</div>'; }
function tdChk(path, label, rr) { return '<label><input type="checkbox" data-t="' + path + '"' + (rr ? ' data-tr="1"' : '') + (tdGet(path) === true ? ' checked' : '') + '>' + ruEsc(label) + '</label>'; }
function tdF(label, html, full) { return '<div class="ru-f' + (full ? ' full' : '') + '"><label>' + ruEsc(label) + '</label>' + html + '</div>'; }
function tdSec(titulo, cuerpo, acciones) { return '<div class="ru-sec"><h4><span>' + titulo + '</span>' + (acciones ? '<span class="ru-actions">' + acciones + '</span>' : '') + '</h4><div class="ru-body">' + cuerpo + '</div></div>'; }
function tdChip(txt, cls) { return '<span class="ru-chip ' + (cls || '') + '">' + ruEsc(txt) + '</span>'; }

function tdOnInput(el) {
  var path = el.getAttribute && el.getAttribute('data-t'); if (!path) return false;
  if (el.type === 'checkbox' && el.hasAttribute('data-tv')) {
    var arr = (tdGet(path) || []).slice(), v = el.getAttribute('data-tv'), i = arr.indexOf(v);
    if (el.checked && i === -1) arr.push(v); if (!el.checked && i !== -1) arr.splice(i, 1);
    tdSet(path, arr);
  } else if (el.type === 'checkbox') tdSet(path, el.checked);
  else if (el.type === 'radio') { if (!el.checked) return true; tdSet(path, el.value); }
  else if (el.type === 'number') tdSet(path, el.value === '' ? '' : Number(el.value));
  else tdSet(path, el.value);
  ruSucio();
  if (el.hasAttribute('data-tr')) tdRepintar();
  return true;
}
function tdEnlazar(root) {
  if (root._tdOn) return; root._tdOn = true;
  var h = function (ev) {
    var el = ev.target;
    if (ev.type === 'input' && (el.type === 'radio' || el.type === 'checkbox' || el.tagName === 'SELECT')) return;
    tdOnInput(el);
  };
  root.addEventListener('input', h); root.addEventListener('change', h);
}
function tdRepintar() { var y = window.scrollY; tdPintar(); window.scrollTo(0, y); }

/* =========================================================
   CÁLCULOS
   ========================================================= */
function tdEdad() { return ruEdad(RU.caso); }
function tdUmbral() { return ruUmbralTDAH(tdEdad()); }
function tdProm(resp, a, b) {
  var s = 0, n = 0;
  for (var i = a; i <= b; i++) { var v = resp && resp[i]; if (v !== '' && v !== undefined && v !== null) { s += Number(v); n++; } }
  return { prom: n ? Math.round(s / n * 100) / 100 : null, n: n, total: b - a + 1 };
}
function tdSnapCalc(ap) {
  var r = ap.resp || [], inat = tdProm(r, 0, 8), hi = tdProm(r, 9, 17), comb = tdProm(r, 0, 17), odd = tdProm(r, 18, 25);
  var c = TD_SNAP_CORTES[ap.tipo === 'docente' ? 'docente' : 'padres'];
  var res = { inat: inat, hi: hi, comb: comb, odd: odd, corte: c, tipoValido: ap.tipo === 'docente' || ap.tipo === 'padres' };
  res.sobre = { inat: inat.prom !== null && inat.prom >= c.inat, hi: hi.prom !== null && hi.prom >= c.hi, comb: comb.prom !== null && comb.prom >= c.comb, odd: odd.prom !== null && odd.prom >= c.odd };
  res.elevada = res.sobre.inat || res.sobre.hi || res.sobre.comb;
  res.incompleta = (inat.n + hi.n) < 15;
  var bus = [];
  if (ap.tipo === 'padres') {
    var mx = Math.max(inat.prom || 0, hi.prom || 0);
    if (mx > 1.8) bus.push('Por encima de 1.8: aumenta la probabilidad de diagnóstico (RV > 3)');
    else if (mx > 1.2) bus.push('Por encima de 1.2: aumenta la probabilidad de preocupación (RV > 10)');
  } else if (ap.tipo === 'docente') {
    if ((hi.prom || 0) > 1.2 || (inat.prom || 0) > 1.8) bus.push('Aumenta solo la probabilidad de preocupación (docente)');
  }
  res.bussing = bus;
  return res;
}
function tdAsrsCalc(ap) {
  var r = ap.resp || [], sombraA = 0, sombraB = 0, sumaA = 0, nA = 0;
  for (var i = 0; i < 18; i++) {
    var v = r[i]; if (v === '' || v === undefined || v === null) continue; v = Number(v);
    var umbral = TD_ASRS_SOMBRA2.indexOf(i) !== -1 ? 2 : 3, sombra = v >= umbral;
    if (i < 6) { sumaA += v; nA++; if (sombra) sombraA++; } else if (sombra) sombraB++;
  }
  return { sombraA: sombraA, sombraB: sombraB, sumaA: sumaA, nA: nA, positivo: sombraA >= 4 };
}
function tdCtxDeInformante(txt) {
  txt = String(txt || '').toLowerCase();
  if (/maestr|docente|escuela|tutor/.test(txt)) return 'escuela';
  if (/trabajo|jefe|compañero de trabajo/.test(txt)) return 'trabajo';
  if (/auto|propia|propio/.test(txt)) return 'propio';
  if (/pareja|conviviente|observador|hermano|amigo/.test(txt)) return 'otro';
  return 'casa';
}
/** Lista unificada de informantes con su contexto y si salió elevado. */
function tdInformantes() {
  var L = [], e = TD.d.escalas || {};
  (e.snap || []).forEach(function (ap, i) {
    var c = tdSnapCalc(ap);
    L.push({ fuente: 'SNAP-IV', nombre: ap.nombre || ('SNAP-IV ' + (i + 1)), rel: ap.tipo === 'docente' ? 'Docente' : 'Padres', ctx: ap.ctx || (ap.tipo === 'docente' ? 'escuela' : 'casa'), elevada: c.elevada, det: 'Inat ' + (c.inat.prom === null ? '—' : c.inat.prom) + ' · HI ' + (c.hi.prom === null ? '—' : c.hi.prom) + ' · Comb ' + (c.comb.prom === null ? '—' : c.comb.prom) + ' · TND ' + (c.odd.prom === null ? '—' : c.odd.prom), c: c, ap: ap });
  });
  (e.asrs || []).forEach(function (ap, i) {
    var c = tdAsrsCalc(ap);
    L.push({ fuente: 'ASRS v1.1', nombre: ap.nombre || 'ASRS', rel: ap.rel || 'Autoinforme', ctx: tdCtxDeInformante(ap.rel || 'auto'), elevada: c.positivo, det: 'Parte A sombreados ' + c.sombraA + '/6 · suma A ' + c.sumaA + '/24 · Parte B sombreados ' + c.sombraB + '/12' });
  });
  (e.otras || []).forEach(function (o) {
    L.push({ fuente: o.inst || 'Escala', nombre: o.nombre || '', rel: o.rel || '', ctx: o.ctx || tdCtxDeInformante(o.rel), elevada: o.elevada === 'si', pendiente: !o.elevada, det: [o.inat ? 'Inat ' + o.inat : '', o.hi ? 'HI ' + o.hi : '', o.comb ? 'Comb ' + o.comb : '', o.odd ? 'TND ' + o.odd : '', o.det ? 'Deterioro: ' + o.det : ''].filter(Boolean).join(' · '), o: o });
  });
  // Escalas ya registradas en la ruta (S1 → Escalas)
  var ed = tdEdad();
  (RU.caso.Escalas || []).forEach(function (x) {
    if (['SNAP-IV', 'CBCL', 'BRIEF-2', 'SDQ'].indexOf(x.Instrumento) === -1) return;
    if (x.Estado !== 'CALIFICADA' && x.Estado !== 'DEVUELTA') return;
    var r = x.Resultado || {};
    L.push({ fuente: x.Instrumento + ' (ruta)', nombre: '', rel: x.Informante, ctx: tdCtxDeInformante(x.Informante), elevada: ruEscalaElevada(x, ed), det: x.Instrumento === 'SNAP-IV' ? ruSnapEval(x, ed).txt + (r.inat !== undefined && r.inat !== '' ? ' · síntomas en grado alto: inat ' + r.inat + '/9, HI ' + (r.hi || 0) + '/9' : '') : '', ruta: true });
  });
  return L;
}
function tdContextos() {
  var ctx = {}, inf = tdInformantes();
  inf.forEach(function (x) { ctx[x.ctx] = ctx[x.ctx] || { n: 0, elev: 0 }; ctx[x.ctx].n++; if (x.elevada) ctx[x.ctx].elev++; });
  var D = TD.d.ruta || {};
  (D.informantes || []).forEach(function (x) { if (x.ctx) { ctx[x.ctx] = ctx[x.ctx] || { n: 0, elev: 0 }; } });
  return ctx;
}
/** ¿Elevadas en dos contextos? casa/otro vs escuela/trabajo */
function tdEscalasDosContextos() {
  var c = tdContextos(), a = (c.casa && c.casa.elev) || (c.otro && c.otro.elev) || (c.propio && tdEdad() >= 18 && c.propio.elev), b = (c.escuela && c.escuela.elev) || (c.trabajo && c.trabajo.elev);
  var n = (a ? 1 : 0) + (b ? 1 : 0);
  if (tdEdad() >= 18) { var prop = c.propio && c.propio.elev, obs = (c.otro && c.otro.elev) || (c.trabajo && c.trabajo.elev); n = (prop ? 1 : 0) + (obs ? 1 : 0); }
  return { dos: n >= 2, uno: n === 1, n: n };
}
function tdDiscrepancia() {
  var inf = tdInformantes().filter(function (x) { return x.ctx !== 'propio' || tdEdad() >= 11; });
  var elev = inf.filter(function (x) { return x.elevada; }).length;
  return inf.length >= 2 && elev > 0 && elev < inf.length;
}

/* --- Entrevista --- */
function tdEntrevista() {
  var E = TD.d.entrevista || {}, s = E.sint || [], u = tdUmbral();
  function cuenta(a, b, campo) { var n = 0; for (var i = a; i <= b; i++) { var x = s[i] || {}; if (x[campo] === 'si' && x.opos !== 'si') n++; } return n; }
  var a1 = cuenta(0, 8, 'actual'), a2 = cuenta(9, 17, 'actual'), i1 = cuenta(0, 8, 'infancia'), i2 = cuenta(9, 17, 'infancia');
  var dosCtx = 0, sinEj = 0, marcados = 0, opos = 0;
  for (var i = 0; i < 18; i++) {
    var x = s[i] || {};
    if (x.actual === 'si') { marcados++; if ((x.ctx || []).length >= 2) dosCtx++; if (!String(x.ej || '').trim()) sinEj++; if (x.opos === 'si') opos++; }
  }
  var pres = '';
  if (a1 >= u && a2 >= u) pres = 'combinada'; else if (a1 >= u) pres = 'predominante con falta de atención'; else if (a2 >= u) pres = 'predominante hiperactiva/impulsiva';
  return { a1: a1, a2: a2, i1: i1, i2: i2, u: u, dosCtx: dosCtx, sinEj: sinEj, marcados: marcados, opos: opos, pres: pres, cumpleA: !!pres };
}

/* --- Criterios B y D --- */
function tdCritB() {
  var docs = ((TD.d.criterios || {}).docs || []).filter(function (x) { return x.muestra === 'si'; });
  var mejor = 0; docs.forEach(function (x) { var t = TD_DOC_TIPOS.filter(function (y) { return y[0] === x.tipo; })[0]; if (t && t[2] > mejor) mejor = t[2]; });
  var E = tdEntrevista();
  var nivel = mejor === 3 ? 'documental' : mejor === 2 ? 'retrospectiva por informante' : mejor === 1 ? 'solo recuerdo propio' : (E.i1 + E.i2 >= 3 ? 'retrospectiva en la entrevista' : 'sin evidencia');
  return { docs: docs, nivel: nivel, fuerte: mejor === 3 };
}
function tdCritD() {
  var D = (TD.d.criterios || {}).det || {}, areas = [], adjetivos = [];
  TD_DETERIORO.forEach(function (a) {
    var x = D[a[0]] || {};
    if (x.hay === 'si') { areas.push(a[1]); if (String(x.cons || '').trim().length < 20) adjetivos.push(a[1]); }
  });
  return { areas: areas, n: areas.length, adjetivos: adjetivos };
}
function tdGravedadSugerida() {
  var E = tdEntrevista(), D = tdCritD(), exceso = Math.max(E.a1, E.a2) - E.u;
  if (!E.cumpleA) return '';
  if (exceso >= 3 || D.n >= 4) return 'grave';
  if (exceso <= 1 && D.n <= 2) return 'leve';
  return 'moderada';
}
function tdDifResumen() {
  var F = (TD.d.diferencial || {}).dif || {}, desc = [], coex = [], explica = [];
  TD_DIF.forEach(function (d) {
    var x = F[d[0]] || {};
    if (x.est === 'descartada' && String(x.razon || '').trim()) desc.push(d[1] + ': ' + x.razon);
    if (x.est === 'coexiste') coex.push(d[1]);
    if (x.est === 'explica') explica.push(d[1]);
  });
  return { desc: desc, coex: coex, explica: explica };
}
function tdComorCribadas() { var C = (TD.d.diferencial || {}).comor || {}; return TD_COMOR.filter(function (c) { return (C[c[0]] || {}).res; }).length; }

/* --- Gabinete --- */
function tdCombinacion() {
  var esc = tdEscalasDosContextos(), G = TD.d.gabinete || {}, E = tdEntrevista();
  var ent = E.cumpleA && G.critB === true && G.critC === true && G.critD === true && G.critE === true;
  var k = esc.dos ? (ent ? 'pos' : 'sin_trastorno') : (ent ? 'sin_dimensional' : 'neg');
  var txt = { pos: 'Convergencia positiva', sin_trastorno: 'Síntomas sin trastorno', sin_dimensional: 'Trastorno sin confirmación dimensional', neg: 'Convergencia negativa' }[k];
  var guia = {
    pos: 'Escenario claro. Revisa de todos modos el criterio E y la comorbilidad antes de escribir.',
    sin_trastorno: 'Escalas altas, entrevista no confirma (falta inicio, deterioro, o se explica mejor por otra cosa). El diagnóstico correcto suele no ser TDAH: el informe dice qué sí es.',
    sin_dimensional: 'La entrevista cumple pero las escalas no salen altas (compensación, niña inatenta, informantes que normalizan). Se puede diagnosticar explicando por qué el juicio clínico pesa más que el corte.',
    neg: 'TDAH improbable. No escribas solo «se descarta»: di qué sí encontraste y qué señales motivarían reevaluar.'
  }[k];
  return { k: k, txt: txt, guia: guia, escalasDos: esc.dos, entrevista: ent };
}
function tdCodigo(pres) { return TD_CODIGOS[pres] || null; }

function tdFidelidad() {
  var R = TD.d.ruta || {}, E = TD.d.escalas || {}, ent = tdEntrevista(), B = tdCritB(), D = tdCritD(), dif = tdDifResumen(), ctx = tdContextos();
  var nCtx = Object.keys(ctx).filter(function (k) { return k !== 'propio' || tdEdad() >= 18; }).length;
  var snapOk = (E.snap || []).every(function (a) { return a.tipo === 'padres' || a.tipo === 'docente'; });
  var normas = (E.otras || []).length ? (E.otras || []).every(function (o) { return o.normas === 'si'; }) : (E.normasOk === true);
  return [
    ['Dos informantes de dos contextos distintos', nCtx >= 2],
    ['Punto de corte correcto para ese informante y esa versión', (E.snap || []).length ? snapOk : (E.cortesOk === true)],
    ['Normas por sexo y edad', normas],
    ['Un ejemplo conductual para cada síntoma marcado', ent.marcados > 0 && ent.sinEj === 0],
    ['Inicio antes de los 12 documentado, con su tipo de evidencia', B.nivel !== 'sin evidencia'],
    ['Deterioro con consecuencias concretas, no adjetivos', D.n > 0 && D.adjetivos.length === 0],
    ['Se preguntó por el sueño', !!(R.verif && R.verif.sueno && R.verif.sueno.est)],
    ['Al menos tres alternativas consideradas y descartadas por escrito', dif.desc.length >= 3],
    ['Criba de comorbilidad hecha', tdComorCribadas() >= 8]
  ];
}
function tdSupervision() {
  var R = TD.d.ruta || {}, pob = R.pob || [], S = [], dif = (TD.d.diferencial || {}).dif || {};
  if (tdDiscrepancia() && !String(((TD.d.escalas || {}).disc || {}).p5 || '').trim()) S.push('Discrepancia entre informantes sin resolver (Formato F)');
  if (tdEdad() >= 18 || ruHas(pob, 'adulto')) S.push('Adulto');
  if (ruHas(pob, 'nina') && tdEntrevista().cumpleA && !tdEscalasDosContextos().dos) S.push('Niña o mujer con historia compatible y escalas por debajo del corte');
  if (ruHas(pob, 'preescolar') || (tdEdad() !== null && tdEdad() < 6)) S.push('Preescolar');
  if ((dif.di || {}).est === 'coexiste' || (dif.tea || {}).est === 'coexiste' || ruHas(pob, 'di')) S.push('Discapacidad intelectual o autismo acompañantes');
  if (ruHas(pob, 'segunda')) S.push('Segunda opinión');
  var no = tdFidelidad().filter(function (f) { return !f[1]; });
  if (no.length && (TD.d.gabinete || {}).conclusion) S.push(no.length + ' pregunta(s) de autocontrol en «no»');
  return S;
}

/* --- Alertas del módulo --- */
function tdAlertas() {
  var A = [], R = TD.d.ruta || {}, V = R.verif || {}, hoy = ruHoy();
  function al(n, t) { A.push({ nivel: n, txt: t }); }
  ['riesgo'].forEach(function (k) { if ((V[k] || {}).est === 'problema') al('rojo', 'Riesgo activo: se atiende primero, la evaluación espera (Formato I).'); });
  if ((V.sueno || {}).est === 'problema') al('amarillo', 'Sueño alterado: no es evaluable para TDAH hasta corregirlo o documentarlo.');
  if (!(V.audicion || {}).est || (V.audicion || {}).est === 'pendiente') al('amarillo', 'Audición sin documentar: pedir tamizaje auditivo.');
  var ctx = tdContextos(), nCtx = Object.keys(ctx).filter(function (k) { return k !== 'propio' || tdEdad() >= 18; }).length;
  if (nCtx < 2) al('amarillo', 'Falta informante de un segundo contexto: sin él no se documenta el criterio C.');
  if (tdEdad() !== null && tdEdad() < 18 && !ctx.escuela) al('amarillo', 'Falta la escala de la escuela: el proceso no avanza hasta que el docente la devuelve.');
  if (tdDiscrepancia() && !String(((TD.d.escalas || {}).disc || {}).p5 || '').trim()) al('info', 'Los informantes no coinciden: llena la hoja de discrepancia (no promedies).');
  (TD.d.escalas && TD.d.escalas.snap || []).forEach(function (a) { if (!a.tipo) al('amarillo', 'Una SNAP-IV no tiene tipo de informante: los cortes cambian (padres ≠ docente).'); });
  var ent = tdEntrevista();
  if (ent.sinEj) al('amarillo', ent.sinEj + ' síntoma(s) marcados sin ejemplo: si no hay ejemplo, no se marca.');
  var dif = tdDifResumen(); if ((TD.d.gabinete || {}).conclusion && dif.desc.length < 3) al('amarillo', 'Menos de tres alternativas descartadas por escrito: no hay diagnóstico diferencial.');
  var D = tdCritD(); if (D.adjetivos.length) al('info', 'Deterioro escrito como adjetivo en: ' + D.adjetivos.join(', ') + '. Una consecuencia, no un adjetivo.');
  if (dif.explica.length) al('amarillo', 'Marcaste que «explica mejor el cuadro»: ' + dif.explica.join(', ') + '. Revisa el criterio E.');
  var S = TD.d.seguimiento || {}, v = (S.visitas || []).slice().sort(function (a, b) { return String(a.fecha).localeCompare(String(b.fecha)); }), u = v[v.length - 1];
  if (u && u.proxima && u.proxima < hoy) al('amarillo', 'Cita de seguimiento vencida (' + u.proxima + ').');
  if (u && (u.efectos || []).length) al('amarillo', 'Efectos reportados en la última visita: informar al médico tratante (los ajustes son decisión médica).');
  if (v.length >= 2) {
    var p = v[v.length - 2], dif2 = function (k) { return (Number(u[k]) || 0) - (Number(p[k]) || 0); };
    if (['p_inat', 'p_hi', 'd_inat', 'd_hi'].some(function (k) { return u[k] !== '' && u[k] !== undefined && p[k] !== '' && p[k] !== undefined && dif2(k) >= 0.5; })) al('amarillo', 'La SNAP-IV subió 0.5 o más respecto a la visita anterior.');
  }
  return A;
}

/* =========================================================
   CARGA Y GUARDADO
   ========================================================= */
function tdCargar(cb) {
  if (TD.casoId === RU.caso.CasoID && !TD.cargando) { cb && cb(); return; }
  TD.cargando = true;
  document.getElementById('ru-tab-body').innerHTML = '<p class="ru-empty">Cargando módulo TDAH…</p>';
  ruApi('mod_get', [RU.caso.CasoID, 'TDAH'], function (res) {
    TD.casoId = RU.caso.CasoID; TD.d = res.datos || {}; TD.sucias = {}; TD.cargando = false;
    tdPrellenar(); cb && cb();
  }, function () { TD.cargando = false; });
}
function tdGuardar(cb, silencioso) {
  var secs = Object.keys(TD.sucias).filter(function (k) { return TD.sucias[k]; });
  if (!secs.length) { RU.dirty = false; ruMarcarGuardado(); cb && cb(); return; }
  RU.busy = true; ruMarcarGuardado('Guardando…');
  var i = 0;
  (function sig() {
    if (i >= secs.length) { RU.busy = false; RU.dirty = false; ruMarcarGuardado(); if (!silencioso) ruToast('Módulo TDAH guardado'); cb && cb(); return; }
    var s = secs[i++];
    ruApi('mod_guardar', [TD.casoId, 'TDAH', s, TD.d[s] || {}], function () { TD.sucias[s] = false; sig(); }, function () { RU.busy = false; ruMarcarGuardado('⚠ No se pudo guardar'); });
  })();
}

/** Prellenado desde la ruta clínica (solo campos vacíos). */
function tdPrellenar() {
  var c = RU.caso, d0 = ruD(c, 'S0'), d1 = ruD(c, 'S1'), d2 = ruD(c, 'S2'), R = tdObj('ruta'), cambio = false;
  R.verif = R.verif || {};
  function pon(k, est, nota) { if (!R.verif[k] || !R.verif[k].est) { R.verif[k] = { est: est, nota: nota }; cambio = true; } }
  var hs = ruNum(d1.s1_horas_sueno), e = tdEdad(), min = (e !== null && e < 13) ? 9 : 8;
  if (hs !== null) pon('sueno', (hs < min || ruSi(d1.s1_ronca)) ? 'problema' : 'ok', 'Duerme ' + hs + ' h' + (ruSi(d1.s1_ronca) ? '; ronca o se despierta cansado' : '') + (ruSi(d1.s1_pantalla_noche) ? '; pantalla nocturna' : '') + ' (Sesión 1)');
  if (d2.s2_oido) pon('audicion', d2.s2_oido === 'normal' ? 'ok' : d2.s2_oido === 'alterado' ? 'problema' : 'pendiente', 'Audiometría: ' + d2.s2_oido + ' (Sesión 2)');
  else if (d0.s0_rf_oido) pon('audicion', d0.s0_rf_oido === '<1' ? 'ok' : 'pendiente', 'Última revisión: ' + d0.s0_rf_oido + ' (triaje)');
  if (d2.s2_vista) pon('vision', d2.s2_vista === 'normal' ? 'ok' : d2.s2_vista === 'alterado' ? 'problema' : 'pendiente', 'Vista: ' + d2.s2_vista + ' (Sesión 2)');
  if (d0.s0_rf_convulsiones || d0.s0_rf_medic) pon('medica', ruSi(d0.s0_rf_convulsiones) ? 'problema' : 'ok', [ruSi(d0.s0_rf_convulsiones) ? 'Convulsiones referidas' : '', d0.s0_rf_medic ? 'Medicamento: ' + d0.s0_rf_medic : ''].filter(Boolean).join('; ') || 'Sin datos médicos relevantes (triaje)');
  if (d0.s0_rf_riesgo || d1.s1_a_ideacion || d0.s0_rf_violencia) pon('riesgo', (ruSi(d0.s0_rf_riesgo) || ruSi(d1.s1_a_ideacion) || ruSi(d0.s0_rf_violencia)) ? 'problema' : 'ok', 'Desde triaje y entrevista');
  if (d1.s1_adversos || d1.s1_fam_cambios || d0.s0_cambio_pais) pon('adversidad', (ruSi(d1.s1_adversos) || ruSi(d1.s1_fam_cambios) || ruSi(d0.s0_cambio_pais)) ? 'problema' : 'ok', [ruSi(d1.s1_adversos) ? 'Eventos adversos' : '', ruSi(d1.s1_fam_cambios) ? 'Cambios o estrés familiar' : '', ruSi(d0.s0_cambio_pais) ? 'Cambio de país o sistema escolar' : ''].filter(Boolean).join('; ') || 'Sin adversidad referida');
  if (!R.pob) {
    var pob = [];
    if (e !== null && e < 6) pob.push('preescolar'); if (e !== null && e >= 12 && e < 18) pob.push('adolescente'); if (e !== null && e >= 18) pob.push('adulto');
    if (/^f|^muj|^niñ/i.test(String(c.Sexo || ''))) pob.push('nina');
    if (d0.s0_lenguas === 'es_en' || d0.s0_lenguas === 'otra' || ruSi(d0.s0_cambio_pais)) pob.push('bilingue');
    var cg = ruCapacidad(c); if (cg.valor !== null && cg.valor >= 120) pob.push('altoci'); if (cg.valor !== null && cg.valor < 70) pob.push('di');
    R.pob = pob; cambio = true;
  }
  if (!R.motivo && (c.Motivo || d0.s0_motivo)) { R.motivoTxt = R.motivoTxt || c.Motivo || d0.s0_motivo; }
  // Diferencial y comorbilidad desde la ruta
  var Df = tdObj('diferencial'); Df.dif = Df.dif || {}; Df.comor = Df.comor || {};
  var est = ruHipotesis(c).estado;
  function sug(k, nota) { if (!Df.dif[k]) { Df.dif[k] = { est: '', como: nota }; cambio = true; } }
  if (R.verif.sueno && R.verif.sueno.nota) sug('sueno', R.verif.sueno.nota);
  if (est.H2) sug('teap', 'Ruta H2 ' + est.H2 + ' (tamizaje académico en S3; ENI-2 en Profundidad A)');
  if (est.H5) sug('ansiedad', 'Ruta H5 ' + est.H5 + ' (escalas y entrevista)');
  if (est.H6) sug('tea', 'Ruta H6 ' + est.H6);
  if (est.H4) sug('di', 'Ruta H4 ' + est.H4 + (ruCapacidad(c).valor !== null ? ' · ' + ruCapacidad(c).etiqueta + ' ' + ruCapacidad(c).valor : ''));
  if (ruSi(d1.s1_adversos)) sug('trauma', 'Eventos adversos referidos en la Sesión 1');
  if (cambio) { TD.sucias.ruta = true; TD.sucias.diferencial = true; }
}

/* =========================================================
   VISTA
   ========================================================= */
function tdPintar() {
  var b = document.getElementById('ru-tab-body'); if (!b) return;
  var est = ruHipotesis(RU.caso).estado.H1, d6 = ruD(RU.caso, 'S6'), al = tdAlertas();
  var h = '<div class="ru-sec"><h4><span>Módulo TDAH · manual técnico de evaluación del TDAH</span><span class="ru-actions">' +
    (ruCfg('MANUAL_TDAH').Url ? '<a class="ru-btn sm" href="' + ruEsc(ruCfg('MANUAL_TDAH').Url) + '" target="_blank" rel="noopener">📘 Abrir manual</a>' : '') +
    '<button class="ru-btn sm" onclick="tdImprimir()">🖨 Imprimir</button><button class="ru-btn sm" onclick="tdGuardar()">💾 Guardar</button></span></h4><div class="ru-body">' +
    '<p class="ru-mini">H1 en la ruta: <b>' + ruEsc(est || 'sin datos') + '</b>' + (d6.ver_H1 ? ' · veredicto en el gabinete: <b>' + ruEsc(d6.ver_H1) + '</b>' : '') + ' · Edad: ' + ruEsc(ruEdadTxt(RU.caso)) + ' · umbral de síntomas: <b>' + tdUmbral() + '</b>. Regla de oro: <b>tres ojos, dos lugares</b> (tres fuentes, dos contextos). Ninguna prueba diagnostica TDAH.</p>' +
    (est === '↓' ? '<div class="ru-al info" style="margin-top:8px">La ruta sugiere que H1 baja. Puedes usar el módulo para documentar la convergencia negativa.</div>' : '') +
    (al.length ? '<div style="margin-top:8px">' + al.map(function (a) { return '<div class="ru-al ' + a.nivel + '">' + ruEsc(a.txt) + '</div>'; }).join('') + '</div>' : '') +
    '</div></div>';
  h += '<div class="ru-tabs" style="top:40px">' + TD_SUBS.map(function (s) { return '<button class="ru-tab' + (TD.sub === s[0] ? ' on' : '') + '" onclick="tdIrSub(\'' + s[0] + '\')">' + ruEsc(s[1]) + '</button>'; }).join('') + '</div>';
  var f = { ruta: tdVRuta, escalas: tdVEscalas, entrevista: tdVEntrevista, criterios: tdVCriterios, diferencial: tdVDiferencial, gabinete: tdVGabinete, riesgo: tdVRiesgo, devolucion: tdVDevolucion, seguimiento: tdVSeguimiento }[TD.sub];
  h += '<div id="td-sub">' + f() + '</div>';
  b.innerHTML = h;
  tdEnlazar(b);
  if (TD.sub === 'seguimiento') setTimeout(tdGrafica, 30);
}
function tdIrSub(s) { TD.sub = s; tdPintar(); var t = document.querySelector('.ru-tabs'); window.scrollTo({ top: 0 }); }

/* ---------- 1 · Puertas ---------- */
function tdVRuta() {
  var R = tdObj('ruta'); R.verif = R.verif || {}; R.informantes = R.informantes || [];
  var h = tdSec('Puerta 1 · ¿Hay motivo suficiente para evaluar TDAH?', '<div class="ru-form">' + tdF('Motivo de entrada (tabla 2.2)', tdSel('ruta.motivo', TD_MOTIVOS), true) + tdF('Motivo en palabras de quien consulta', tdTA('ruta.motivoTxt', 50), true) +
    tdF('Desde cuándo y qué cambió recientemente', tdIn('ruta.desde')) + tdF('Evaluaciones o diagnósticos previos, medicación en curso', tdIn('ruta.previos')) + tdF('Expectativa de la familia o de la persona', tdIn('ruta.expectativa'), true) + '</div>' +
    '<p class="ru-mini" style="margin-top:8px">No entra (o entra con otra prioridad): menores de 4 años; crisis aguda; quien solo quiere una receta o un documento; quien no puede aportar ningún informante de un segundo contexto.</p>');
  h += tdSec('Puerta 2 · ¿Hay algo que atender o descartar antes?', '<table class="ru-tbl"><thead><tr><th style="width:190px">Verificación</th><th style="width:190px">Estado</th><th>Cómo se verificó / nota</th></tr></thead><tbody>' +
    TD_VERIF.map(function (v) { return '<tr><td><b>' + ruEsc(v[1]) + '</b><div class="ru-mini">' + ruEsc(v[2]) + '</div></td><td>' + tdSel('ruta.verif.' + v[0] + '.est', TD_VERIF_EST, true) + '</td><td>' + tdTA('ruta.verif.' + v[0] + '.nota', 44) + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<p class="ru-mini" style="margin-top:6px">Lo que ya estaba en la ruta (triaje, Sesión 1 y Sesión 2) se prellenó; confírmalo.</p>');
  h += tdSec('Puerta 3 · ¿Quiénes son los informantes y de qué contextos?', (R.informantes.length ? '<table class="ru-tbl"><thead><tr><th>Nombre</th><th>Relación</th><th>Contexto</th><th>Instrumento</th><th>Enviada</th><th>Devolver antes de</th><th>Devuelta</th><th></th></tr></thead><tbody>' +
    R.informantes.map(function (x, i) { var p = 'ruta.informantes.' + i + '.'; return '<tr><td>' + tdIn(p + 'nombre') + '</td><td>' + tdIn(p + 'rel') + '</td><td>' + tdSel(p + 'ctx', [['', '—']].concat(TD_CONTEXTOS), true) + '</td><td>' + tdIn(p + 'inst') + '</td><td>' + tdIn(p + 'envio', 'date') + '</td><td>' + tdIn(p + 'limite', 'date') + '</td><td>' + tdIn(p + 'dev', 'date') + '</td><td><button class="ru-btn sm warn" onclick="tdQuitar(\'ruta.informantes\',' + i + ')">✕</button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="ru-mini">Sin informantes registrados.</p>') +
    '<p class="ru-mini" style="margin-top:6px">Mínimo dos: en niños, un cuidador y un docente; en adultos, la propia persona y alguien que la conozca bien hoy (y, si se puede, un progenitor para la infancia). Si la escuela no coopera, busca otra persona del segundo contexto y documenta la limitación.</p>',
    '<button class="ru-btn sm" onclick="tdAgregar(\'ruta.informantes\',{ctx:\'\',envio:ruHoy(),limite:addDias(ruHoy(),14)})">＋ Informante</button><button class="ru-btn sm" onclick="tdTomarInformantes()">⇩ Tomar de las escalas de la ruta</button>');
  h += tdSec('Poblaciones que se salen del molde', tdChecks('ruta.pob', TD_POB.map(function (p) { return [p[0], p[1]]; }), true) +
    (R.pob || []).map(function (k) { var p = TD_POB.filter(function (x) { return x[0] === k; })[0]; return p ? '<div class="ru-al info" style="margin-top:6px"><b>' + ruEsc(p[1]) + ':</b> ' + ruEsc(p[2]) + (p[3] ? ' <b>Va a supervisión.</b>' : '') + '</div>' : ''; }).join('') +
    (ruHas(R.pob, 'preescolar') ? '<div class="ru-form" style="margin-top:8px">' + tdF('Edad relativa: ¿cuántos meses menor que el promedio de su grupo?', tdIn('ruta.edadRelativa', 'number')) + '</div>' : ''));
  var ok = [Number(R.motivo) > 0, ['sueno', 'audicion', 'medica', 'riesgo'].every(function (k) { return (R.verif[k] || {}).est === 'ok'; }), Object.keys(tdContextos()).length >= 2 || R.informantes.filter(function (x) { return x.ctx; }).map(function (x) { return x.ctx; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).length >= 2];
  h += tdSec('Resumen operativo (antes de aplicar la primera escala)', '<div class="ru-kv"><b>' + (ok[0] ? '✅' : '⬜') + '</b><span>Motivo de entrada y edad de 4 años o más</span><b>' + (ok[1] ? '✅' : '⬜') + '</b><span>Sueño preguntado, audición documentada, situación médica conocida, riesgo descartado</span><b>' + (ok[2] ? '✅' : '⬜') + '</b><span>Dos informantes de dos contextos, citados con fecha</span></div><p class="ru-mini" style="margin-top:6px">Dilo en la primera llamada: el proceso no avanza hasta que la escuela devuelve su escala.</p>');
  return h;
}
function tdAgregar(path, obj) { var a = (tdGet(path) || []).slice(); a.push(obj || {}); tdSet(path, a); ruSucio(); tdRepintar(); }
function tdQuitar(path, i) { if (!confirm('¿Quitar esta fila?')) return; var a = (tdGet(path) || []).slice(); a.splice(i, 1); tdSet(path, a); ruSucio(); tdRepintar(); }
function tdTomarInformantes() {
  var R = tdObj('ruta'), n = 0; R.informantes = R.informantes || [];
  (RU.caso.Escalas || []).forEach(function (x) {
    var ya = R.informantes.some(function (y) { return y.rel === x.Informante && y.inst === x.Instrumento; });
    if (!ya) { R.informantes.push({ nombre: '', rel: x.Informante, ctx: tdCtxDeInformante(x.Informante) === 'propio' ? 'otro' : tdCtxDeInformante(x.Informante), inst: x.Instrumento, envio: x.FechaEnvio, limite: x.FechaLimite, dev: x.FechaDevolucion }); n++; }
  });
  TD.sucias.ruta = true; ruSucio(); ruToast(n ? n + ' informante(s) agregados' : 'No había escalas nuevas en la ruta', 'info'); tdRepintar();
}

/* ---------- 2 · Escalas ---------- */
function tdVEscalas() {
  var E = tdObj('escalas'); E.snap = E.snap || []; E.asrs = E.asrs || []; E.otras = E.otras || []; E.disc = E.disc || {};
  var h = tdSec('SNAP-IV (26 ítems) · cuestionario electrónico', (E.snap.length ? '<table class="ru-tbl"><thead><tr><th>Informante</th><th>Tipo (cambia el corte)</th><th>Contexto</th><th>Inatención</th><th>Hiper-impuls.</th><th>Combinado</th><th>Oposicionismo</th><th></th></tr></thead><tbody>' +
    E.snap.map(function (ap, i) {
      var c = tdSnapCalc(ap), p = 'escalas.snap.' + i + '.';
      function celda(k) { var v = c[k].prom; return '<td>' + (v === null ? '—' : '<b>' + v + '</b> <span class="ru-mini">/ ' + c.corte[k] + '</span> ' + (c.sobre[k] ? tdChip('sobre el corte', 'up') : '')) + '<div class="ru-mini">' + c[k].n + '/' + c[k].total + ' ítems</div></td>'; }
      return '<tr><td>' + tdIn(p + 'nombre', 'text', ' placeholder="Nombre"') + '<div class="ru-mini">' + ruEsc(ap.fecha || '') + '</div></td><td>' + tdSel(p + 'tipo', [['', '— elegir —'], ['padres', 'Padres'], ['docente', 'Docente']], true) + '</td><td>' + tdSel(p + 'ctx', TD_CONTEXTOS, true) + '</td>' + celda('inat') + celda('hi') + celda('comb') + celda('odd') +
        '<td><button class="ru-btn sm pri" onclick="tdSnapForm(' + i + ')">Capturar</button> <button class="ru-btn sm warn" onclick="tdQuitar(\'escalas.snap\',' + i + ')">✕</button></td></tr>' +
        (c.bussing.length || c.incompleta ? '<tr><td colspan="8" class="ru-mini">' + (c.incompleta ? '⚠ Faltan respuestas. ' : '') + c.bussing.map(ruEsc).join(' ') + '</td></tr>' : '');
    }).join('') + '</tbody></table>' : '<p class="ru-mini">Sin aplicaciones. Agrega una por informante.</p>') +
    '<p class="ru-mini" style="margin-top:8px">Promedio por ítem (0 a 3). Cortes tentativos del 5 % por informante: docente 2.56 / 1.78 / 2.00 / 1.38; padres 1.78 / 1.44 / 1.67 / 1.88 (inatención / HI / combinado / TND). No mezcles cortes. Indica al informante el periodo: <b>los últimos seis meses</b>. Sirve mejor para graduar la preocupación que para decidir el diagnóstico.</p>',
    '<button class="ru-btn sm" onclick="tdAgregar(\'escalas.snap\',{tipo:\'padres\',ctx:\'casa\',periodo:\'Últimos 6 meses\',fecha:ruHoy(),resp:[]})">＋ SNAP padres</button><button class="ru-btn sm" onclick="tdAgregar(\'escalas.snap\',{tipo:\'docente\',ctx:\'escuela\',periodo:\'Últimos 6 meses\',fecha:ruHoy(),resp:[]})">＋ SNAP docente</button>' + (ruCfg('SNAP').SpreadsheetId ? '<button class="ru-btn sm pri" onclick="tdTraerSNAP()">⇩ Traer SNAP-IV de mi programa</button>' : ''));
  if (tdEdad() === null || tdEdad() >= 16) {
    h += tdSec('ASRS v1.1 (18 o más años) · cuestionario electrónico', (E.asrs.length ? '<table class="ru-tbl"><thead><tr><th>Quién responde</th><th>Parte A</th><th>Parte B</th><th></th></tr></thead><tbody>' + E.asrs.map(function (ap, i) {
      var c = tdAsrsCalc(ap), p = 'escalas.asrs.' + i + '.';
      return '<tr><td>' + tdIn(p + 'rel', 'text', ' placeholder="Autoinforme / pareja"') + '</td><td><b>' + c.sombraA + '/6</b> sombreados ' + (c.positivo ? tdChip('compatible (≥ 4)', 'up') : tdChip('bajo el corte')) + '<div class="ru-mini">Suma 0-24: ' + c.sumaA + ' (' + c.nA + '/6 respondidos)</div></td><td>' + c.sombraB + '/12 sombreados</td><td><button class="ru-btn sm pri" onclick="tdAsrsForm(' + i + ')">Capturar</button> <button class="ru-btn sm warn" onclick="tdQuitar(\'escalas.asrs\',' + i + ')">✕</button></td></tr>';
    }).join('') + '</tbody></table>' : '<p class="ru-mini">Sin aplicaciones.</p>') + '<p class="ru-mini" style="margin-top:6px">Cribado, no diagnóstico. Sensibilidad 68.7 %: deja fuera a uno de cada tres adultos con TDAH; un ASRS negativo con historia compatible no cierra nada. Para el método de suma, confirma el criterio vigente de la OMS/Harvard.</p>',
      '<button class="ru-btn sm" onclick="tdAgregar(\'escalas.asrs\',{rel:\'Autoinforme\',fecha:ruHoy(),resp:[]})">＋ ASRS</button>');
  }
  h += tdSec('Otras escalas (ADHD-RS-5, Conners 4, Vanderbilt…)', (E.otras.length ? '<table class="ru-tbl"><thead><tr><th>Instrumento</th><th>Informante</th><th>Contexto</th><th>Inat.</th><th>HI</th><th>Comb.</th><th>TND</th><th>Deterioro</th><th>¿Elevada?</th><th>Normas sexo/edad</th><th></th></tr></thead><tbody>' +
    E.otras.map(function (o, i) { var p = 'escalas.otras.' + i + '.'; return '<tr><td>' + tdSel(p + 'inst', TD_OTRAS_INST.map(function (x) { return [x, x]; })) + '</td><td>' + tdIn(p + 'rel') + '</td><td>' + tdSel(p + 'ctx', TD_CONTEXTOS, true) + '</td><td>' + tdIn(p + 'inat') + '</td><td>' + tdIn(p + 'hi') + '</td><td>' + tdIn(p + 'comb') + '</td><td>' + tdIn(p + 'odd') + '</td><td>' + tdIn(p + 'det') + '</td><td>' + tdSel(p + 'elevada', RU_SINO, true) + '</td><td>' + tdSel(p + 'normas', RU_SINO, true) + '</td><td><button class="ru-btn sm warn" onclick="tdQuitar(\'escalas.otras\',' + i + ')">✕</button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="ru-mini">Anota percentiles o T. La ADHD-RS-5 tiene versión de casa en español y mide seis dominios de deterioro; el Conners 4 docente no existe en español.</p>'),
    '<button class="ru-btn sm" onclick="tdAgregar(\'escalas.otras\',{inst:\'ADHD Rating Scale-5\',ctx:\'casa\'})">＋ Escala</button>' + (ruCfg('VANDERBILT').SpreadsheetId ? '<button class="ru-btn sm" onclick="tdTraerVanderbilt()">⇩ Traer Vanderbilt de mi programa</button>' : ''));
  var inf = tdInformantes();
  h += tdSec('Concentrado multi-informante (Formato E)', inf.length ? '<table class="ru-tbl"><thead><tr><th>Instrumento</th><th>Informante</th><th>Contexto</th><th>Resultado</th><th>¿Elevada?</th></tr></thead><tbody>' + inf.map(function (x) { return '<tr><td>' + ruEsc(x.fuente) + '</td><td>' + ruEsc([x.nombre, x.rel].filter(Boolean).join(' · ')) + '</td><td>' + ruEsc(x.ctx) + '</td><td class="ru-mini">' + ruEsc(x.det) + '</td><td>' + (x.elevada ? tdChip('Sí', 'up') : tdChip('No')) + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<div class="ru-checks" style="margin-top:8px">' + tdChk('escalas.cortesOk', '¿Se usó el corte correcto para cada informante y versión?') + tdChk('escalas.normasOk', '¿Normas por sexo y edad?') + '</div>' : '<p class="ru-mini">Sin datos todavía.</p>');
  var disc = tdDiscrepancia();
  h += tdSec('Hoja de discrepancia entre informantes (Formato F)' + (disc ? ' ' + tdChip('hay discrepancia', 'eq') : ''), '<p class="ru-mini" style="margin-bottom:8px"><b>No promedies.</b> Explicaciones legítimas: contextos distintos de verdad; referentes distintos (el maestro compara con 30 niños); sesgos por sexo y pobreza; el informante describe su propio malestar. Para el criterio C basta con que varios síntomas estén en dos contextos: no hace falta que ambos superen el corte.</p><div class="ru-form">' +
    tdF('1. ¿Qué comparó cada informante? (referente, periodo, contexto)', tdTA('escalas.disc.p1', 50), true) + tdF('2. Con el informante de puntuación baja: tres situaciones concretas', tdTA('escalas.disc.p2', 50), true) + tdF('3. ¿Hay un tercer informante del mismo contexto? ¿Qué dice?', tdTA('escalas.disc.p3', 40), true) +
    tdF('4. Explicación más probable', tdSel('escalas.disc.p4', [['', '—'], ['contextos', 'Los contextos son distintos de verdad'], ['referentes', 'Referentes distintos'], ['sesgos', 'Sesgos documentados'], ['malestar', 'Malestar del propio informante']])) + tdF('5. Conclusión sobre el criterio C y redacción propuesta', tdTA('escalas.disc.p5', 60), true) + '</div>');
  return h;
}
function tdSnapForm(i) {
  var ap = TD.d.escalas.snap[i], r = (ap.resp || []).slice();
  var grupos = [['Inatención', 0, 8], ['Hiperactividad-impulsividad', 9, 17], ['Oposicionismo desafiante', 18, 25]];
  var html = '<h3>SNAP-IV · ' + ruEsc(ap.nombre || (ap.tipo === 'docente' ? 'Docente' : 'Padres')) + '</h3><p class="ru-mini">Periodo de referencia: <b>' + ruEsc(ap.periodo || 'Últimos 6 meses') + '</b>. Captura lo que marcó el informante o léelo con él.</p>' +
    '<div class="ru-form" style="margin:10px 0">' + '<div class="ru-f"><label>Fecha de llenado</label><input class="ru-in" type="date" id="td-sf-fecha" value="' + ruEsc(ap.fecha || ruHoy()) + '"></div></div>' +
    grupos.map(function (g) {
      var filas = '';
      for (var k = g[1]; k <= g[2]; k++) filas += '<tr><td>' + (k + 1) + '. ' + ruEsc(TD_SNAP_ITEMS[k]) + '</td>' + TD_SNAP_OPC.map(function (o) { return '<td style="text-align:center"><input type="radio" name="tdsn' + k + '" value="' + o[0] + '"' + (String(r[k]) === o[0] ? ' checked' : '') + '></td>'; }).join('') + '</tr>';
      return '<table class="ru-tbl" style="margin-bottom:10px"><thead><tr><th>' + g[0] + '</th>' + TD_SNAP_OPC.map(function (o) { return '<th style="text-align:center">' + o[1] + '</th>'; }).join('') + '</tr></thead><tbody>' + filas + '</tbody></table>';
    }).join('') +
    '<div style="display:flex;justify-content:flex-end;gap:8px"><button class="ru-btn" onclick="ruCerrarModal()">Cancelar</button><button class="ru-btn pri" onclick="tdSnapGuardarForm(' + i + ')">Guardar respuestas</button></div>';
  ruModal(html);
}
function tdSnapGuardarForm(i) {
  var r = []; for (var k = 0; k < 26; k++) { var el = document.querySelector('input[name="tdsn' + k + '"]:checked'); r[k] = el ? Number(el.value) : ''; }
  var ap = TD.d.escalas.snap[i]; ap.resp = r; ap.fecha = (document.getElementById('td-sf-fecha') || {}).value || ap.fecha;
  TD.sucias.escalas = true; ruCerrarModal(); ruSucio(); tdRepintar();
  if (TD._snapDestino) { var cb = TD._snapDestino; TD._snapDestino = null; cb(tdSnapCalc(ap)); }
}
function tdAsrsForm(i) {
  var ap = TD.d.escalas.asrs[i], r = (ap.resp || []).slice();
  var fila = function (k) { var sombra = TD_ASRS_SOMBRA2.indexOf(k) !== -1 ? 2 : 3; return '<tr><td>' + (k + 1) + '. ' + ruEsc(TD_ASRS_ITEMS[k]) + '</td>' + TD_ASRS_OPC.map(function (o) { return '<td style="text-align:center;' + (Number(o[0]) >= sombra ? 'background:var(--ink-100)' : '') + '"><input type="radio" name="tdas' + k + '" value="' + o[0] + '"' + (String(r[k]) === o[0] ? ' checked' : '') + '></td>'; }).join('') + '</tr>'; };
  var head = '<thead><tr><th></th>' + TD_ASRS_OPC.map(function (o) { return '<th style="text-align:center">' + o[1] + '</th>'; }).join('') + '</tr></thead>';
  var a = '', b = ''; for (var k = 0; k < 18; k++) { if (k < 6) a += fila(k); else b += fila(k); }
  ruModal('<h3>ASRS v1.1 · ' + ruEsc(ap.rel || 'Autoinforme') + '</h3><p class="ru-mini">Últimos seis meses. Las casillas sombreadas son las que cuentan.</p><h4 style="margin:10px 0 4px">Parte A (cribado)</h4><table class="ru-tbl">' + head + '<tbody>' + a + '</tbody></table><h4 style="margin:10px 0 4px">Parte B</h4><table class="ru-tbl">' + head + '<tbody>' + b + '</tbody></table>' +
    '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button class="ru-btn" onclick="ruCerrarModal()">Cancelar</button><button class="ru-btn pri" onclick="tdAsrsGuardarForm(' + i + ')">Guardar respuestas</button></div>');
}
function tdAsrsGuardarForm(i) {
  var r = []; for (var k = 0; k < 18; k++) { var el = document.querySelector('input[name="tdas' + k + '"]:checked'); r[k] = el ? Number(el.value) : ''; }
  TD.d.escalas.asrs[i].resp = r; TD.sucias.escalas = true; ruCerrarModal(); ruSucio(); tdRepintar();
}
function tdTraerSNAP() {
  // v8.17: trae las respuestas del programa SNAP-IV (padres y maestro) a esta sección
  ruModal('<h3>Buscando en tu programa SNAP-IV…</h3>');
  ruApi('ruta_buscarEnFuente', ['SNAP', RU.caso.PatientID, RU.caso.NombrePaciente], function (res) {
    var regs = (res.registros || []).filter(function (r) { return r.datos && r.datos.R1 !== undefined; });
    if (!regs.length) { ruModal('<h3>Sin registros</h3><p>No encontré a este paciente en el SNAP-IV (ni por ID ni por nombre). Revisa que se haya guardado con el ID del paciente.</p><div style="text-align:right"><button class="ru-btn" onclick="ruCerrarModal()">Cerrar</button></div>'); return; }
    TD._snapR = regs;
    var ya = ((TD.d.escalas || {}).snap || []).map(function (a) { return a.apl; });
    ruModal('<h3>SNAP-IV: ' + regs.length + ' registro(s)</h3>' + regs.slice().reverse().map(function (r, j) {
      var i = regs.length - 1 - j, d = r.datos, dentro = ya.indexOf(String(d.Aplicacion)) >= 0;
      return '<div class="ru-sec"><h4><span>' + ruEsc(d.Informante || '') + (d.Relacion ? ' (' + ruEsc(d.Relacion) + ')' : '') + ' · ' + ruEsc(d.Fecha_Eval || '') + (r.porNombre ? ' ' + tdChip('por nombre: verifica', 'eq') : '') + '</span>' +
        (dentro ? tdChip('ya agregado', 'ok') : '<button class="ru-btn sm pri" onclick="tdUsarSNAP(' + i + ')">Agregar</button>') + '</h4><div class="ru-body"><p>' + ruEsc(d.Ruta_Lectura || ('Inatención ' + (d.Prom_INA || '—') + ' · HI ' + (d.Prom_HI || '—'))) + '</p></div></div>';
    }).join('') + '<div style="text-align:right"><button class="ru-btn" onclick="ruCerrarModal()">Cerrar</button></div>');
  }, function () { ruCerrarModal(); });
}
function tdUsarSNAP(j) {
  var d = TD._snapR[j].datos, E = tdObj('escalas'); E.snap = E.snap || [];
  var r = []; for (var k = 1; k <= 26; k++) { var v = d['R' + k]; r.push(v === '' || v === null || v === undefined ? '' : Number(v)); }
  var doc = String(d.Forma) === 'D' || /maestr/i.test(String(d.Informante || ''));
  E.snap.push({ tipo: doc ? 'docente' : 'padres', ctx: doc ? 'escuela' : 'casa', periodo: 'Últimos 6 meses', fecha: String(d.Fecha_Eval || ruHoy()), resp: r, nombre: (d.Relacion || d.Informante || 'SNAP-IV') + ' · programa', apl: String(d.Aplicacion || '') });
  TD.sucias.escalas = true; ruCerrarModal(); ruSucio(); tdRepintar(); ruToast('SNAP-IV agregado con sus 26 respuestas', 'info');
}
function tdTraerVanderbilt() {
  ruModal('<h3>Buscando en tu programa Vanderbilt…</h3>');
  ruApi('ruta_buscarEnFuente', ['VANDERBILT', RU.caso.PatientID, RU.caso.NombrePaciente], function (res) {
    var regs = res.registros || [];
    if (!regs.length) { ruModal('<h3>Sin registros</h3><p>No encontré a este paciente en el Vanderbilt (ni por ID ni por nombre).</p><div style="text-align:right"><button class="ru-btn" onclick="ruCerrarModal()">Cerrar</button></div>'); return; }
    TD._vand = regs;
    ruModal('<h3>Vanderbilt: ' + regs.length + ' registro(s)</h3>' + regs.slice().reverse().map(function (r, j) {
      var idx = regs.length - 1 - j;
      return '<div class="ru-sec"><h4><span>Hoja «' + ruEsc(r.hoja) + '», fila ' + r.fila + (r.porNombre ? ' ' + tdChip('por nombre: verifica', 'eq') : '') + '</span><button class="ru-btn sm pri" onclick="tdUsarVanderbilt(' + idx + ')">Agregar</button></h4><div class="ru-body" style="max-height:200px;overflow:auto"><div class="ru-kv">' + Object.keys(r.datos).slice(0, 60).map(function (k) { return '<b>' + ruEsc(k) + '</b><span>' + ruEsc(String(r.datos[k]).substring(0, 140)) + '</span>'; }).join('') + '</div></div></div>';
    }).join('') + '<div style="text-align:right"><button class="ru-btn" onclick="ruCerrarModal()">Cerrar</button></div>');
  }, function () { ruCerrarModal(); });
}
function tdUsarVanderbilt(j) {
  var r = TD._vand[j], d = r.datos, keys = Object.keys(d), E = tdObj('escalas'); E.otras = E.otras || [];
  function busca(re) { var k = keys.filter(function (x) { return re.test(ruNormK(x)); })[0]; return k ? d[k] : ''; }
  var rel = busca(/informante|relacion|quien/), ctx = tdCtxDeInformante(rel || '');
  E.otras.push({ inst: 'Vanderbilt (NICHQ)', rel: rel || '', ctx: ctx === 'propio' ? 'casa' : ctx, inat: busca(/inaten/), hi: busca(/hiperact|impuls/), odd: busca(/oposic|desafi/), det: busca(/desempe|deterioro|rendimiento/), elevada: '', normas: '', nombre: 'Hoja ' + r.hoja + ', fila ' + r.fila });
  TD.sucias.escalas = true; ruCerrarModal(); ruSucio(); tdRepintar(); ruToast('Agregado: revisa los valores y marca si está elevada', 'info');
}

/* ---------- 3 · Entrevista ---------- */
function tdVEntrevista() {
  var E = tdObj('entrevista'); E.sint = E.sint || []; var c = tdEntrevista();
  var diva = /^diva/.test(E.inst || '');
  var h = tdSec('Instrumento y conducción', '<div class="ru-form">' + tdF('Instrumento', tdSel('entrevista.inst', TD_ENT_INST, true)) + tdF('Fecha', tdIn('entrevista.fecha', 'date')) + tdF('Quiénes fueron entrevistados', tdIn('entrevista.quien'), true) + '</div>' +
    (diva ? '<div class="ru-al info" style="margin-top:8px">Frase para el informe: «Se aplicó la DIVA-5 en su versión en español. Se hace constar que esta versión no cuenta con estudio de validación publicado en población hispanohablante; sus resultados se interpretan como información estructurada, no como puntuación normativa».</div>' : '') +
    '<p class="ru-mini" style="margin-top:8px">Cinco reglas: un ejemplo por síntoma (sin ejemplo no se marca) · fija el periodo («en los últimos seis meses») · no sugieras la respuesta · traduce el síntoma a la edad · separa síntoma de deterioro. Califica el mismo día; no adelantes resultados.</p>');
  function tabla(titulo, a, b, lista) {
    var filas = '';
    for (var i = a; i <= b; i++) {
      var p = 'entrevista.sint.' + i + '.', x = E.sint[i] || {};
      var falta = x.actual === 'si' && !String(x.ej || '').trim();
      filas += '<tr' + (x.opos === 'si' ? ' style="opacity:.6"' : '') + '><td style="min-width:200px"><b>' + ruEsc(lista[i - a]) + '</b></td><td>' + tdSN(p + 'actual', true) + '</td><td>' + tdSN(p + 'infancia', true) + '</td><td>' + tdChecks(p + 'ctx', TD_CONTEXTOS.slice(0, 3), true) + '</td><td>' + tdChecks(p + 'fte', TD_FUENTES.map(function (f) { return [f[0], f[0]]; })) + '</td><td>' + tdSN(p + 'opos', true) + '</td><td style="min-width:220px">' + tdTA(p + 'ej', 46, 'Ejemplo concreto, contexto y fecha') + (falta ? '<div class="ru-fal">Sin ejemplo no se marca</div>' : '') + '</td></tr>';
    }
    return '<table class="ru-tbl"><thead><tr><th>' + titulo + '</th><th>Últimos 6 meses</th><th>Infancia (antes de 12)</th><th>Contextos</th><th>Fuente</th><th title="Cláusula de exclusión del criterio A">¿Solo oposición o no entiende?</th><th>Ejemplo</th></tr></thead><tbody>' + filas + '</tbody></table>';
  }
  h += tdSec('A1 · Inatención: ' + c.a1 + ' de 9 (umbral ' + c.u + ') · infancia ' + c.i1, tabla('Síntoma', 0, 8, RU_DSM_TDAH_A1));
  h += tdSec('A2 · Hiperactividad-impulsividad: ' + c.a2 + ' de 9 (umbral ' + c.u + ') · infancia ' + c.i2, tabla('Síntoma', 9, 17, RU_DSM_TDAH_A2) + '<p class="ru-mini" style="margin-top:6px">En adolescentes y adultos se traduce a inquietud interna, verborrea e impulsividad en decisiones.</p>');
  h += tdSec('Lectura del criterio A', '<div class="ru-kv"><b>Presentación (últimos 6 meses)</b><span>' + (c.pres ? tdChip(c.pres, 'up') : 'No alcanza el umbral') + '</span><b>Síntomas con ejemplo en 2 o más contextos</b><span>' + c.dosCtx + ' (apoya el criterio C)</span><b>Marcados sin ejemplo</b><span>' + c.sinEj + '</span><b>Excluidos por oposición o no entender</b><span>' + c.opos + '</span></div>' +
    '<div class="ru-checks" style="margin-top:8px">' + tdChk('entrevista.incongruente', 'Los síntomas son incongruentes con su nivel de desarrollo (con la evaluación cognitiva a la vista)') + '</div>' +
    (ruCapacidad(RU.caso).valor !== null ? '<p class="ru-mini" style="margin-top:4px">Capacidad general en la ruta: ' + ruCapacidad(RU.caso).etiqueta + ' ' + ruCapacidad(RU.caso).valor + '.</p>' : '<p class="ru-mini" style="margin-top:4px">Aún no hay evaluación cognitiva en la ruta (capa B obligatoria).</p>'),
    '<button class="ru-btn sm" onclick="tdImprimirG()">🖨 Formato G</button>');
  return h;
}

/* ---------- 4 · Criterios B, C, D ---------- */
function tdVCriterios() {
  var C = tdObj('criterios'); C.docs = C.docs || []; C.det = C.det || {};
  var B = tdCritB(), ent = tdEntrevista(), D = tdCritD();
  var h = tdSec('Criterio B · inicio antes de los 12 años (evidencia documental, Formato D)', (C.docs.length ? '<table class="ru-tbl"><thead><tr><th>Tipo de evidencia</th><th>Grado o año</th><th>Qué dice (textual)</th><th>¿Muestra síntomas?</th><th></th></tr></thead><tbody>' +
    C.docs.map(function (x, i) { var p = 'criterios.docs.' + i + '.'; return '<tr><td>' + tdSel(p + 'tipo', [['', '—']].concat(TD_DOC_TIPOS.map(function (t) { return [t[0], t[1]]; })), true) + '</td><td>' + tdIn(p + 'grado') + '</td><td>' + tdTA(p + 'dice', 44) + '</td><td>' + tdSel(p + 'muestra', RU_SINO, true) + '</td><td><button class="ru-btn sm warn" onclick="tdQuitar(\'criterios.docs\',' + i + ')">✕</button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="ru-mini">Pide a la familia: «Traigan todas las boletas de primaria que encuentren y cualquier papel que la escuela les haya mandado». Esa sola petición resuelve el criterio B en la mayoría de los casos.</p>') +
    '<div class="ru-kv" style="margin-top:10px"><b>Tipo de evidencia</b><span>' + tdChip(B.nivel, B.fuerte ? 'ok' : B.nivel === 'sin evidencia' ? 'up' : 'eq') + '</span><b>Síntomas referidos en la infancia (entrevista)</b><span>inatención ' + ent.i1 + ' · HI ' + ent.i2 + '</span></div>' +
    '<div class="ru-form" style="margin-top:8px">' + tdF('Edad aproximada de inicio', tdIn('criterios.edadInicio')) + tdF('Redacción para el informe', tdTA('criterios.bTexto', 60, B.fuerte ? 'La evidencia de inicio antes de los 12 años proviene de…' : 'No fue posible obtener documentación contemporánea… La evidencia proviene del reporte retrospectivo de [quién], con las limitaciones que ello implica.'), true) + '</div>' +
    '<p class="ru-mini" style="margin-top:4px">Lo que no se hace: descartar solo porque no hay papeles. La ausencia de documentos es una limitación del informe, no una respuesta negativa.</p>',
    '<button class="ru-btn sm" onclick="tdAgregar(\'criterios.docs\',{tipo:\'boleta\',muestra:\'\'})">＋ Evidencia</button><button class="ru-btn sm" onclick="tdTextoB()">✨ Redactar</button>');
  var esc = tdEscalasDosContextos();
  h += tdSec('Criterio C · dos o más contextos', '<div class="ru-kv"><b>Escalas elevadas por contexto</b><span>' + Object.keys(tdContextos()).map(function (k) { var x = tdContextos()[k]; return k + ': ' + x.elev + '/' + x.n; }).join(' · ') + '</span><b>Síntomas con ejemplos en 2 contextos</b><span>' + ent.dosCtx + '</span><b>Escalas elevadas en 2 contextos</b><span>' + (esc.dos ? tdChip('Sí', 'up') : tdChip('No')) + '</span></div>' +
    '<p class="ru-mini" style="margin-top:6px">Regla del manual: basta con que varios síntomas estén presentes en dos o más contextos; no hace falta que los dos informantes superen el corte. Si hay discrepancia, usa la hoja de la pestaña Escalas.</p>' +
    '<div class="ru-form" style="margin-top:6px">' + tdF('Justificación del criterio C', tdTA('criterios.cTexto', 50), true) + '</div>');
  h += tdSec('Criterio D · deterioro (Formato H) · ' + D.n + ' área(s)', '<table class="ru-tbl"><thead><tr><th style="width:200px">Área</th><th style="width:120px">¿Hay deterioro?</th><th>Consecuencia concreta, con fecha o frecuencia</th><th style="width:160px">Fuente</th></tr></thead><tbody>' +
    TD_DETERIORO.map(function (a) { var p = 'criterios.det.' + a[0] + '.', x = C.det[a[0]] || {}; var adj = x.hay === 'si' && String(x.cons || '').trim().length < 20; return '<tr><td><b>' + ruEsc(a[1]) + '</b><div class="ru-mini">' + ruEsc(a[2]) + '</div></td><td>' + tdSel(p + 'hay', RU_SINO, true) + '</td><td>' + tdTA(p + 'cons', 44) + (adj ? '<div class="ru-fal">Escribe una consecuencia, no un adjetivo</div>' : '') + '</td><td>' + tdIn(p + 'fte') + '</td></tr>'; }).join('') +
    '</tbody></table><p class="ru-mini" style="margin-top:6px">Niñas y alto rendimiento: busca el deterioro en el esfuerzo (horas de tarea), la autoestima y lo que no miden las calificaciones. Si hay accidentes repetidos, escríbelos.</p>', '<button class="ru-btn sm" onclick="tdImprimirH()">🖨 Formato H</button>');
  return h;
}
function tdTextoB() {
  var B = tdCritB(), C = tdObj('criterios');
  if (C.bTexto && !confirm('¿Reemplazar la redacción actual?')) return;
  var docs = B.docs.map(function (x) { var t = TD_DOC_TIPOS.filter(function (y) { return y[0] === x.tipo; })[0]; return (t ? t[1].toLowerCase() : x.tipo) + (x.grado ? ' (' + x.grado + ')' : '') + (x.dice ? ', que dice: «' + x.dice + '»' : ''); });
  C.bTexto = B.fuerte ? 'La evidencia de inicio antes de los 12 años proviene de ' + docs.join('; ') + '.' :
    docs.length ? 'No fue posible obtener documentación escolar contemporánea. La evidencia de inicio temprano proviene de ' + docs.join('; ') + ', con las limitaciones propias del reporte retrospectivo.' :
      'No fue posible obtener documentación contemporánea del periodo anterior a los 12 años. La evidencia de inicio temprano proviene del reporte retrospectivo de [quién], con las limitaciones que ello implica.';
  TD.sucias.criterios = true; ruSucio(); tdRepintar();
}

/* ---------- 5 · Diferencial y comorbilidad ---------- */
function tdVDiferencial() {
  var Df = tdObj('diferencial'); Df.dif = Df.dif || {}; Df.comor = Df.comor || {};
  var r = tdDifResumen();
  var h = tdSec('Criterio E · ¿qué otra cosa produce exactamente este patrón, y por qué la descarto?', '<div class="ru-al info" style="margin-bottom:8px"><b>Cuatro preguntas en voz alta:</b> ¿Duerme? · ¿Oye, ve y está sano? · ¿Hay un antes? · ¿Puede pero no quiere, o quiere pero no puede? Y la quinta: ¿qué más hay?</div>' +
    '<table class="ru-tbl"><thead><tr><th style="width:220px">Alternativa</th><th style="width:190px">Estado</th><th>Cómo se verificó</th><th>Razón (para el informe)</th></tr></thead><tbody>' +
    TD_DIF.map(function (d, i) { var p = 'diferencial.dif.' + d[0] + '.'; return (i === 9 ? '<tr class="grp"><td colspan="4">Otros que conviene tener en mente</td></tr>' : '') + '<tr><td><b>' + ruEsc(d[1]) + '</b><div class="ru-mini">' + ruEsc(d[2]) + '</div></td><td>' + tdSel(p + 'est', TD_DIF_EST, true) + '</td><td>' + tdTA(p + 'como', 40) + '</td><td>' + tdTA(p + 'razon', 40) + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<p class="ru-mini" style="margin-top:6px">Descartadas con razón escrita: <b>' + r.desc.length + '</b> (mínimo tres). Coexisten: ' + (r.coex.join(', ') || '—') + '.</p>');
  h += tdSec('Criba de comorbilidad (Formato O)', '<table class="ru-tbl"><thead><tr><th>Condición</th><th>Con qué se cribó</th><th>Resultado</th><th>¿Deriva o se incluye en el informe?</th></tr></thead><tbody>' +
    TD_COMOR.map(function (c) { var p = 'diferencial.comor.' + c[0] + '.'; return '<tr><td>' + ruEsc(c[1]) + '</td><td>' + tdIn(p + 'con') + '</td><td>' + tdSel(p + 'res', TD_COMOR_RES, true) + '</td><td>' + tdIn(p + 'accion') + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<p class="ru-mini" style="margin-top:6px">Dos tercios tienen al menos un trastorno acompañante. Si no encuentras nada, lo más probable es que no lo hayas buscado. Cribadas: ' + tdComorCribadas() + ' de ' + TD_COMOR.length + '.</p>');
  return h;
}

/* ---------- 6 · Gabinete ---------- */
function tdVGabinete() {
  var G = tdObj('gabinete'), ent = tdEntrevista(), B = tdCritB(), D = tdCritD(), dif = tdDifResumen(), comb = tdCombinacion(), esc = tdEscalasDosContextos();
  var pres = G.presentacion || ent.pres, cod = tdCodigo(pres), grav = tdGravedadSugerida();
  var ctx = tdContextos();
  var pasos = [
    ['Datos completos: dos informantes de dos contextos, entrevista, cognitivo, sueño y audición', Object.keys(ctx).length >= 2 && ent.marcados > 0 && ruCapacidad(RU.caso).valor !== null && ((TD.d.ruta || {}).verif || {}).sueno && (((TD.d.ruta || {}).verif || {}).audicion || {}).est === 'ok'],
    ['Qué dice cada informante por separado', tdInformantes().length >= 2],
    ['Criterio A: A1 ' + ent.a1 + ' / A2 ' + ent.a2 + ' (umbral ' + ent.u + ')', ent.cumpleA],
    ['Criterio B: ' + B.nivel, B.nivel !== 'sin evidencia'],
    ['Criterio C: síntomas en dos o más contextos', ent.dosCtx >= 2 || esc.dos],
    ['Criterio D: deterioro en ' + D.n + ' área(s)', D.n > 0],
    ['Criterio E: ' + dif.desc.length + ' alternativas descartadas por escrito', dif.desc.length >= 3 && !dif.explica.length],
    ['Comorbilidad: ' + (dif.coex.join(', ') || 'ninguna registrada') + ' · criba ' + tdComorCribadas() + '/12', tdComorCribadas() >= 8]];
  var h = tdSec('El algoritmo de decisión en ocho pasos', '<table class="ru-tbl"><tbody>' + pasos.map(function (p, i) { return '<tr><td style="width:30px">' + (p[1] ? '✅' : '⬜') + '</td><td><b>Paso ' + (i + 1) + '.</b> ' + ruEsc(p[0]) + '</td></tr>'; }).join('') + '</tbody></table>');
  h += tdSec('Criterios (decisión clínica)', '<div class="ru-checks">' + tdChk('gabinete.critB', 'B · Varios síntomas antes de los 12', true) + tdChk('gabinete.critC', 'C · En dos o más contextos', true) + tdChk('gabinete.critD', 'D · Interfieren con el funcionamiento', true) + tdChk('gabinete.critE', 'E · No se explican mejor por otra condición', true) + '</div>' +
    '<p class="ru-mini" style="margin-top:6px">El cuello de botella: el criterio B en adolescentes y adultos; el C en niños. La cláusula de exclusión del A se olvida siempre: un adolescente que no hace la tarea porque está enojado no cumple A1 por ese motivo.</p>');
  var cel = function (k, t) { return '<td style="padding:10px;border:2px solid ' + (comb.k === k ? 'var(--mint-600)' : 'var(--border-light)') + ';background:' + (comb.k === k ? 'var(--mint-50)' : '#fff') + '"><b>' + t + '</b></td>'; };
  h += tdSec('Las cuatro combinaciones', '<table class="ru-tbl" style="text-align:center"><thead><tr><th></th><th>Entrevista cumple criterios</th><th>Entrevista no cumple</th></tr></thead><tbody><tr><th>Escalas elevadas en 2 contextos</th>' + cel('pos', 'Convergencia positiva') + cel('sin_trastorno', 'Síntomas sin trastorno') + '</tr><tr><th>Escalas elevadas en 1 contexto o ninguno</th>' + cel('sin_dimensional', 'Trastorno sin confirmación dimensional') + cel('neg', 'Convergencia negativa') + '</tr></tbody></table><div class="ru-al info" style="margin-top:8px"><b>' + ruEsc(comb.txt) + ':</b> ' + ruEsc(comb.guia) + '</div>');
  h += tdSec('Conclusión, presentación y gravedad', '<div class="ru-form">' +
    tdF('Conclusión', tdSel('gabinete.conclusion', [['', '—'], ['tdah', 'Cumple criterios de TDAH'], ['no', 'No hay TDAH (convergencia negativa)'], ['sintomas', 'Síntomas sin trastorno: otra explicación'], ['provisional', 'No se puede concluir: reevaluar']], true)) +
    tdF('Presentación (últimos 6 meses) · sugerida: ' + (ent.pres || '—'), tdSel('gabinete.presentacion', [['', ent.pres ? 'Usar la sugerida' : '—'], ['combinada', 'Combinada'], ['predominante con falta de atención', 'Predominante con falta de atención'], ['predominante hiperactiva/impulsiva', 'Predominante hiperactiva/impulsiva'], ['otro especificado', 'Otro especificado'], ['no especificado', 'No especificado']], true)) +
    tdF('Gravedad actual · sugerida: ' + (grav || '—'), tdSel('gabinete.gravedad', [['', '—'], ['leve', 'Leve'], ['moderada', 'Moderada'], ['grave', 'Grave']])) +
    tdF('Especificador', tdChecks('gabinete.esp', [['remision', 'En remisión parcial']])) + '</div>' +
    (cod ? '<p class="ru-mini" style="margin-top:8px">Códigos: <b>CIE-10-MC ' + cod.cie10 + '</b> (el que usa el DSM-5-TR y el uso administrativo en México) · CIE-11 ' + cod.cie11 + ' (confirma el subcódigo en el navegador vigente de la OMS). La gravedad no sale de la puntuación de una escala. Se dice «presentación», no «subtipo».</p>' : ''));
  h += tdSec('Impresión diagnóstica en cinco partes', '<div class="ru-form">' + tdF('1. Diagnóstico con código, presentación, gravedad actual y especificadores', tdTA('gabinete.i1', 60), true) + tdF('2. En qué se sostiene (fuentes y contextos)', tdTA('gabinete.i2', 110), true) + tdF('3. Qué se consideró y se descartó, con su razón', tdTA('gabinete.i3', 80), true) + tdF('4. Qué quedó incompleto o incierto', tdTA('gabinete.i4', 50), true) + tdF('5. Qué sigue', tdTA('gabinete.i5', 50), true) + '</div>' +
    '<p class="ru-mini" style="margin-top:6px">Nunca: «la prueba confirmó el TDAH», «disfunción ejecutiva compatible con TDAH» como evidencia, «subtipo», un medicamento específico, pronósticos de vida.</p>',
    '<button class="ru-btn sm pri" onclick="tdGenerarImpresion()">✨ Generar borrador</button><button class="ru-btn sm" onclick="tdEnviarS6()">→ Enviar al gabinete (integración)</button><button class="ru-btn sm" onclick="tdEnviarInforme()">→ Insertar en el informe</button>');
  var fid = tdFidelidad(), sup = tdSupervision();
  h += tdSec('Fidelidad: las nueve preguntas de autocontrol', '<table class="ru-tbl"><tbody>' + fid.map(function (f, i) { return '<tr><td style="width:30px">' + (f[1] ? '✅' : '❌') + '</td><td>' + (i + 1) + '. ' + ruEsc(f[0]) + '</td></tr>'; }).join('') + '</tbody></table>' +
    (sup.length ? '<div class="ru-al amarillo" style="margin-top:8px"><b>Este caso va a supervisión:</b> ' + sup.map(ruEsc).join('; ') + '.</div>' : '<p class="ru-mini" style="margin-top:6px">Sin motivos de supervisión obligatoria por ahora.</p>'));
  return h;
}
function tdGenerarImpresion() {
  var G = tdObj('gabinete'), ent = tdEntrevista(), B = tdCritB(), D = tdCritD(), dif = tdDifResumen(), comb = tdCombinacion(), Cr = TD.d.criterios || {};
  if (['i1', 'i2', 'i3', 'i4', 'i5'].some(function (k) { return G[k]; }) && !confirm('¿Reemplazar el texto actual con un borrador nuevo?')) return;
  var pres = G.presentacion || ent.pres, cod = tdCodigo(pres), grav = G.gravedad || tdGravedadSugerida();
  var nombre = ruPrimerNombre();
  if (G.conclusion === 'tdah' && pres) G.i1 = 'Los resultados son compatibles con Trastorno por Déficit de Atención con Hiperactividad, presentación ' + pres + (cod ? ' (CIE-10-MC ' + cod.cie10 + '; CIE-11 ' + cod.cie11 + ')' : '') + (grav ? ', de gravedad actual ' + grav : '') + (ruHas(G.esp, 'remision') ? ', en remisión parcial' : '') + (dif.coex.length ? ', acompañado de: ' + dif.coex.join(', ').toLowerCase() : '') + '.';
  else if (G.conclusion === 'no') G.i1 = 'Los hallazgos no son compatibles con un diagnóstico de TDAH en este momento. Las dificultades que motivaron la consulta se explican por: [qué sí se encontró].';
  else if (G.conclusion === 'sintomas') G.i1 = 'Se documentan síntomas de inatención o hiperactividad que no constituyen un TDAH: ' + (dif.explica.length ? 'el cuadro se explica mejor por ' + dif.explica.join(', ').toLowerCase() : '[qué los explica]') + '.';
  else G.i1 = 'Los hallazgos actuales no permiten confirmar ni descartar el diagnóstico de TDAH.';
  var inf = tdInformantes().filter(function (x) { return !x.ruta || !tdInformantes().some(function (y) { return !y.ruta && y.ctx === x.ctx; }); });
  var partes = inf.map(function (x) { return 'en ' + x.fuente + ' (' + [x.rel, x.ctx].filter(Boolean).join(', ') + ') ' + (x.pendiente ? 'resultado pendiente de interpretar' : x.elevada ? 'los síntomas se ubicaron por encima del punto de corte' : 'no se superó el punto de corte') + (x.det ? ' [' + x.det + ']' : ''); });
  var E = TD.d.entrevista || {}, inst = (TD_ENT_INST.filter(function (o) { return o[0] === E.inst; })[0] || ['', 'la entrevista diagnóstica'])[1];
  G.i2 = (comb.k === 'pos' ? 'El diagnóstico se sostiene en la convergencia de tres fuentes y dos contextos. ' : '') + (partes.length ? 'En las escalas: ' + partes.join('; ') + '. ' : '') +
    (ent.marcados ? inst + ' confirmó ' + ent.a1 + ' síntomas de inatención y ' + ent.a2 + ' de hiperactividad-impulsividad presentes en los últimos seis meses, ' + ent.dosCtx + ' de ellos con ejemplos conductuales en dos contextos. ' : '') +
    (Cr.bTexto ? Cr.bTexto + ' ' : '') + (D.n ? 'Se documentó deterioro en: ' + D.areas.join(', ').toLowerCase() + '. ' : '') +
    (ruCapacidad(RU.caso).valor !== null ? 'La evaluación cognitiva ubica el funcionamiento intelectual en el rango ' + ruRango(ruCapacidad(RU.caso).valor, 'wisc').txt.toLowerCase() + ', por lo que las dificultades atencionales no se explican por una limitación intelectual general (criterio E).' : '');
  if (/^diva/.test(E.inst || '')) G.i2 += ' Se aplicó la DIVA-5 en su versión en español; esta versión no cuenta con estudio de validación publicado en población hispanohablante y sus resultados se interpretan como información estructurada, no como puntuación normativa.';
  G.i3 = dif.desc.length ? 'Se consideraron y se descartaron: ' + dif.desc.join('; ') + '.' : '[Nombrar al menos tres alternativas consideradas, con su razón.]';
  var falta = [];
  if (!tdContextos().escuela && tdEdad() < 18) falta.push('no se obtuvo la escala de la escuela');
  if (!B.fuerte) falta.push('la evidencia de inicio temprano es ' + B.nivel);
  if (tdDiscrepancia()) falta.push('los informantes no coinciden: ' + (((TD.d.escalas || {}).disc || {}).p5 || '[explicar]'));
  G.i4 = falta.length ? 'Limitaciones: ' + falta.join('; ') + '.' : 'Sin limitaciones relevantes.';
  G.i5 = G.conclusion === 'provisional' ? 'Se recomienda reevaluación en [plazo], obteniendo además [lo que falta]. Mientras tanto, se recomiendan apoyos apropiados independientemente del diagnóstico final: instrucciones de un paso, apoyo visual, ubicación en el salón, pausas y refuerzo inmediato.' : 'Ver recomendaciones numeradas; las tres primeras son: [1], [2], [3].';
  TD.sucias.gabinete = true; ruSucio(); tdRepintar(); ruToast('Borrador generado: revísalo antes de usarlo', 'info');
}
/** Pasa el conteo de síntomas, criterios y veredicto a la Integración (S6) de la ruta. */
function tdEnviarS6() {
  var G = TD.d.gabinete || {}, S = (TD.d.entrevista || {}).sint || [], d6 = ruDatos('S6');
  for (var i = 0; i < 18; i++) {
    var x = S[i] || {}, pref = i < 9 ? 'tdah_a1_' + i : 'tdah_a2_' + (i - 9), f = x.fte || [];
    ['P', 'M', 'A', 'O'].forEach(function (s) { d6[pref + '_' + s] = x.actual === 'si' && x.opos !== 'si' && (f.indexOf(s) !== -1 || (!f.length && s === 'O')); });
  }
  d6.tdah_B = G.critB === true; d6.tdah_C = G.critC === true; d6.tdah_D = G.critD === true; d6.tdah_E = G.critE === true;
  if (G.gravedad || tdGravedadSugerida()) d6.tdah_grav = G.gravedad || tdGravedadSugerida();
  d6.ver_H1 = { tdah: 'Confirmada', no: 'Descartada', sintomas: 'Descartada', provisional: 'Provisional' }[G.conclusion] || d6.ver_H1 || '';
  if (G.i2) d6.ap_H1 = String(G.i2).substring(0, 1500);
  if (G.i3) d6.co_H1 = String(G.i3).substring(0, 1500);
  var ses = RU.caso.Sesiones.S6 || { Estado: 'PENDIENTE' };
  ruApi('ruta_guardarSesion', [RU.caso.CasoID, 'S6', d6, ses.Estado === 'PENDIENTE' ? 'EN_CURSO' : ses.Estado, ses.FechaPlan || ''], function () {
    if (ses.Estado === 'PENDIENTE') ses.Estado = 'EN_CURSO'; RU.caso.Sesiones.S6 = Object.assign(ses, { Datos: d6 });
    ruToast('Enviado al gabinete (integración): síntomas, criterios B-E y veredicto de H1');
  });
}
function tdEnviarInforme() {
  var G = TD.d.gabinete || {}; if (!G.i1) { ruToast('Primero genera o escribe la impresión diagnóstica', 'error'); return; }
  var c = RU.caso; c.Diagnostico = c.Diagnostico || {}; c.Diagnostico.informe = c.Diagnostico.informe || {};
  var txt = 'Respecto al TDAH. ' + [G.i1, G.i2, G.i3, G.i4, G.i5].filter(Boolean).join('\n\n');
  var actual = c.Diagnostico.informe['8'] || '';
  if (actual.indexOf('Respecto al TDAH.') !== -1 && !confirm('El apartado 8 ya tiene un bloque de TDAH. ¿Agregar otro al final?')) return;
  c.Diagnostico.informe['8'] = (actual ? actual + '\n\n' : '') + txt;
  ruApi('ruta_actualizarCaso', [c.CasoID, { Diagnostico: c.Diagnostico }], function () { ruToast('Agregado al apartado 8 del informe (pestaña Informes)'); });
}

/* ---------- 7 · Riesgo y derivación ---------- */
function tdVRiesgo() {
  var R = tdObj('riesgo'); R.registros = R.registros || []; R.der = R.der || {};
  var h = tdSec('Las señales que cambian el plan', '<p class="ru-mini" style="margin-bottom:6px">Cuando aparece un riesgo, el riesgo se atiende primero y la evaluación espera.</p><table class="ru-tbl"><thead><tr><th>Señal</th><th>Qué hacer</th><th>¿Presente?</th></tr></thead><tbody>' +
    TD_SENALES.map(function (s) { return '<tr><td>' + ruEsc(s[1]) + '</td><td class="ru-mini">' + ruEsc(s[2]) + '</td><td>' + tdSN('riesgo.sen.' + s[0], true) + '</td></tr>'; }).join('') + '</tbody></table>');
  h += tdSec('Registro de riesgo (Formato I)', R.registros.length ? R.registros.map(function (x, i) {
    var p = 'riesgo.registros.' + i + '.';
    return '<div class="ru-sec"><h4><span>Registro ' + (i + 1) + '</span><button class="ru-btn sm warn" onclick="tdQuitar(\'riesgo.registros\',' + i + ')">✕</button></h4><div class="ru-body"><div class="ru-form">' + tdF('Fecha y hora', tdIn(p + 'fecha', 'datetime-local')) + tdF('Quién la reportó', tdIn(p + 'quien')) + tdF('Señal detectada (textual)', tdTA(p + 'senal', 40), true) + tdF('Valoración inmediata', tdTA(p + 'valoracion', 40), true) + tdF('Acciones tomadas, con hora', tdTA(p + 'acciones', 40), true) + tdF('A quién se avisó', tdIn(p + 'aviso')) + tdF('Derivación: a quién, cómo, cuándo y con qué pregunta', tdIn(p + 'derivacion')) + tdF('Fundamento normativo', tdIn(p + 'norma')) + tdF('Seguimiento acordado y fecha', tdIn(p + 'seguimiento')) + '</div></div></div>';
  }).join('') : '<p class="ru-mini">Sin registros.</p>', '<button class="ru-btn sm" onclick="tdAgregar(\'riesgo.registros\',{})">＋ Registro</button>');
  h += tdSec('Derivaciones médicas que acompañan al diagnóstico', '<table class="ru-tbl"><thead><tr><th>A dónde</th><th>Cuándo</th><th>¿Se deriva?</th><th>Pregunta explícita para el colega</th><th>Fecha</th></tr></thead><tbody>' +
    TD_DERIV.map(function (d) { var p = 'riesgo.der.' + d[0] + '.'; return '<tr><td><b>' + ruEsc(d[1]) + '</b></td><td class="ru-mini">' + ruEsc(d[2]) + '</td><td>' + tdSel(p + 'si', RU_SINO, true) + '</td><td>' + tdIn(p + 'pregunta') + '</td><td>' + tdIn(p + 'fecha', 'date') + '</td></tr>'; }).join('') + '</tbody></table>',
    '<button class="ru-btn sm pri" onclick="tdImprimirCarta()">🖨 Carta para valoración farmacológica</button>');
  return h;
}

/* ---------- 8 · Devolución y escuela ---------- */
function tdVDevolucion() {
  var V = tdObj('devolucion'); V.pr = V.pr || {};
  var e = tdEdad();
  var persona = e === null || e < 12 ? '«Tu cerebro trabaja rapidísimo y le cuesta quedarse quieto en una sola cosa, sobre todo cuando es aburrida. No es que seas flojo ni tonto. Se llama TDAH y hay cosas que sirven mucho».' : e < 18 ? 'Sesión propia, sin los padres si lo prefiere: una explicación honesta y el control sobre a quién se lo cuenta.' : 'Relectura de su biografía y la frase que esperan: «esto no era un defecto de carácter».';
  var h = tdSec('Preparación: tres frases', '<div class="ru-form">' + tdF('El diagnóstico en una línea', tdIn('devolucion.f1'), true) + tdF('Lo que significa en una línea', tdIn('devolucion.f2'), true) + tdF('Lo primero que hay que hacer, en una línea', tdIn('devolucion.f3'), true) + '</div>' +
    '<div class="ru-guion" style="margin-top:10px">«Lo que encontramos es que ' + ruEsc(ruPrimerNombre()) + ' tiene TDAH, trastorno por déficit de atención con hiperactividad. Es un trastorno del neurodesarrollo: su cerebro regula la atención, la actividad y el freno de otra manera. No es flojera, no es falta de límites y no lo causaron ustedes. Y es de las condiciones que mejor responden al tratamiento». Después, silencio.</div>');
  h += tdSec('Guion EPICEE (Formato J)', '<div class="ru-form">' + [['E', 'Entorno'], ['P', 'Percepción: «¿Qué les han dicho? ¿Qué han leído?»'], ['I', 'Invitación: «¿Voy al punto o les explico cómo llegué?»'], ['C', 'Comunicación: la frase diagnóstica textual'], ['Em', 'Empatía: nombrar lo que ves y callar'], ['Es', 'Estrategia: qué sigue, quién, cuándo, primer paso']].map(function (x) { return tdF(x[0] + ' · ' + x[1], tdTA('devolucion.ep_' + x[0], 40), true); }).join('') +
    tdF('Las tres primeras recomendaciones', tdTA('devolucion.tres', 60), true) + tdF('Qué le voy a decir a la persona evaluada', tdTA('devolucion.persona', 50, persona), true) + '</div>');
  h += tdSec('Las siete preguntas que siempre aparecen', TD_PREGUNTAS.map(function (q, i) { return '<div style="margin-bottom:10px"><b>' + (i + 1) + '. «' + ruEsc(q[0]) + '»</b><div class="ru-guion" style="margin:4px 0">' + ruEsc(q[1]) + '</div>' + tdTA('devolucion.pr.' + i, 34, 'Ajuste para este caso (opcional)') + '</div>'; }).join(''));
  h += tdSec('Si el resultado es «no hay TDAH»', '<p class="ru-mini">1. Di qué sí hay (la familia vino porque algo pasa). 2. Valida la preocupación: «Hicieron bien en traerlo». 3. Da un plan igual. Y di en qué condiciones habría que volver a mirar.</p>');
  h += tdSec('Cierre', tdChecks('devolucion.cierre', [['informe', 'Informe impreso'], ['hoja', 'Hoja de un solo lado con lo esencial'], ['cita', 'Cita de seguimiento']]) + '<div class="ru-form" style="margin-top:8px">' + tdF('Fecha de la cita de seguimiento', tdIn('devolucion.citaSeg', 'date')) + '</div>');
  h += tdSec('Documento para la escuela (Formato N)', '<p class="ru-mini" style="margin-bottom:6px">Una o dos páginas, en el idioma de la SEP: barreras para el aprendizaje y la participación, ajustes razonables, USAER. Elige los ajustes y mándalos a la sesión de escuela (S7; ahí se editan e imprimen).</p><table class="ru-tbl"><thead><tr><th></th><th>Lo que se ve</th><th>Ajuste razonable bien escrito</th></tr></thead><tbody>' +
    TD_AJUSTES.map(function (a, i) { return '<tr><td><input type="checkbox" data-t="devolucion.aj" data-tv="' + i + '"' + (ruHas(V.aj, String(i)) ? ' checked' : '') + '></td><td>' + ruEsc(a[0]) + '</td><td>' + ruEsc(a[2]) + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<div class="ru-form" style="margin-top:8px">' + tdF('A quién llamar (nombre y teléfono del centro)', tdIn('devolucion.contacto'), true) + '</div>',
    '<button class="ru-btn sm pri" onclick="tdAjustesS8()">→ Agregar a la sesión de escuela</button><button class="ru-btn sm" onclick="tdImprimirL()">🖨 Autorización (Formato L)</button>');
  return h;
}
function tdAjustesS8() {
  var V = TD.d.devolucion || {}, sel = (V.aj || []).map(Number); if (!sel.length) { ruToast('Marca al menos un ajuste', 'error'); return; }
  var d8 = ruDatos('S8'); d8.ajustes = d8.ajustes || []; var n = 0;
  sel.forEach(function (i) { var a = TD_AJUSTES[i]; if (!d8.ajustes.some(function (x) { return x.ajuste === a[2]; })) { d8.ajustes.push({ ve: a[0], barrera: a[1], ajuste: a[2], quien: 'Maestra de grupo, desde la próxima semana' }); n++; } });
  var ses = RU.caso.Sesiones.S8 || { Estado: 'PENDIENTE' };
  ruApi('ruta_guardarSesion', [RU.caso.CasoID, 'S8', d8, ses.Estado === 'PENDIENTE' ? 'EN_CURSO' : ses.Estado, ses.FechaPlan || ''], function () {
    if (ses.Estado === 'PENDIENTE') ses.Estado = 'EN_CURSO'; RU.caso.Sesiones.S8 = Object.assign(ses, { Datos: d8 }); ruToast(n + ' ajuste(s) agregados a la sesión de escuela');
  });
}

/* ---------- 9 · Seguimiento ---------- */
function tdVSeguimiento() {
  var S = tdObj('seguimiento'); S.visitas = S.visitas || [];
  var v = S.visitas.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) { return String(b.x.fecha).localeCompare(String(a.x.fecha)); });
  var h = tdSec('Plan de seguimiento', '<div class="ru-form">' + tdF('Cada cuánto se revisa', tdSel('seguimiento.frecuencia', [['', '—'], ['4', 'Cada 4 semanas'], ['8', 'Cada 8 semanas'], ['12', 'Cada 3 meses'], ['26', 'Cada 6 meses']])) + tdF('Reevaluación neuropsicológica', tdIn('seguimiento.reeval', 'date')) + tdF('Médico tratante (si hay tratamiento farmacológico)', tdIn('seguimiento.medico')) + tdF('Objetivos acordados con la familia', tdTA('seguimiento.objetivos', 50), true) + '</div>' +
    '<p class="ru-mini" style="margin-top:6px">La presentación cambia con el desarrollo: lo que hoy es combinada puede ser inatenta en tres años, y el plan escolar debe cambiar con ella. Los ajustes de medicamento son decisión médica: aquí se registra y se informa al médico.</p>');
  h += tdSec('Evolución de la SNAP-IV (promedio por ítem)', S.visitas.length >= 1 ? '<div style="height:240px"><canvas id="td-graf"></canvas></div>' : '<p class="ru-mini">Registra visitas con la SNAP-IV para ver la gráfica.</p>');
  h += tdSec('Visitas', v.length ? v.map(function (o) {
    var x = o.x, i = o.i, p = 'seguimiento.visitas.' + i + '.';
    return '<div class="ru-sec"><h4><span>' + ruEsc(x.fecha || 'Sin fecha') + ' · ' + ruEsc(x.tipo || 'control') + ((x.efectos || []).length ? ' ' + tdChip('efectos reportados', 'eq') : '') + '</span><span class="ru-actions"><button class="ru-btn sm" onclick="tdSnapVisita(' + i + ',\'p\')">SNAP padres</button><button class="ru-btn sm" onclick="tdSnapVisita(' + i + ',\'d\')">SNAP docente</button><button class="ru-btn sm warn" onclick="tdQuitar(\'seguimiento.visitas\',' + i + ')">✕</button></span></h4><div class="ru-body"><div class="ru-form" style="grid-template-columns:repeat(4,minmax(0,1fr))">' +
      tdF('Fecha', tdIn(p + 'fecha', 'date')) + tdF('Tipo', tdSel(p + 'tipo', [['control', 'Control'], ['reevaluacion', 'Reevaluación'], ['escuela', 'Contacto con escuela'], ['medico', 'Contacto con médico']])) + tdF('Próxima cita', tdIn(p + 'proxima', 'date')) + tdF('Sueño (horas)', tdIn(p + 'sueno', 'number')) +
      tdF('SNAP padres · Inat', tdIn(p + 'p_inat', 'number')) + tdF('SNAP padres · HI', tdIn(p + 'p_hi', 'number')) + tdF('SNAP docente · Inat', tdIn(p + 'd_inat', 'number')) + tdF('SNAP docente · HI', tdIn(p + 'd_hi', 'number')) +
      tdF('Tratamiento farmacológico', tdSel(p + 'trat', TD_TRAT)) + tdF('Adherencia', tdSel(p + 'adh', [['', '—'], ['buena', 'Buena'], ['irregular', 'Irregular'], ['mala', 'Mala'], ['na', 'No aplica']])) + tdF('Calificaciones o reporte escolar', tdIn(p + 'escuela')) + tdF('Cumplimiento de ajustes escolares', tdSel(p + 'ajustes', [['', '—'], ['si', 'Se aplican'], ['parcial', 'Parcialmente'], ['no', 'No se aplican']])) +
      tdF('Efectos que reporta la familia (se informan al médico)', tdChecks(p + 'efectos', TD_EFECTOS, true), true) + tdF('Avance en objetivos', tdTA(p + 'avance', 44), true) + tdF('Plan hasta la próxima cita', tdTA(p + 'plan', 44), true) + '</div></div></div>';
  }).join('') : '<p class="ru-mini">Sin visitas registradas.</p>',
    '<button class="ru-btn sm pri" onclick="tdNuevaVisita()">＋ Visita</button><button class="ru-btn sm" onclick="tdImprimirSeguimiento()">🖨 Resumen de seguimiento</button>');
  return h;
}
function tdNuevaVisita() {
  var S = tdObj('seguimiento'), sem = Number(S.frecuencia) || 4;
  tdAgregar('seguimiento.visitas', { fecha: ruHoy(), tipo: 'control', proxima: addDias(ruHoy(), sem * 7), efectos: [] });
}
function tdSnapVisita(i, quien) {
  var E = tdObj('escalas'); E.snap = E.snap || [];
  E.snap.push({ tipo: quien === 'p' ? 'padres' : 'docente', ctx: quien === 'p' ? 'casa' : 'escuela', periodo: 'Desde la visita anterior', fecha: TD.d.seguimiento.visitas[i].fecha || ruHoy(), resp: [], nombre: 'Seguimiento ' + (TD.d.seguimiento.visitas[i].fecha || '') });
  var idx = E.snap.length - 1;
  TD._snapDestino = function (c) {
    var v = TD.d.seguimiento.visitas[i];
    v[quien + '_inat'] = c.inat.prom === null ? '' : c.inat.prom; v[quien + '_hi'] = c.hi.prom === null ? '' : c.hi.prom;
    TD.sucias.seguimiento = true; ruSucio(); tdRepintar();
  };
  TD.sucias.escalas = true; tdSnapForm(idx);
}
function tdGrafica() {
  var cv = document.getElementById('td-graf'); if (!cv || typeof Chart === 'undefined') return;
  var v = ((TD.d.seguimiento || {}).visitas || []).slice().sort(function (a, b) { return String(a.fecha).localeCompare(String(b.fecha)); });
  if (TD._chart) { try { TD._chart.destroy(); } catch (e) {} }
  var ctx2d; try { ctx2d = cv.getContext('2d'); } catch (e) { return; } if (!ctx2d) return;
  function serie(k) { return v.map(function (x) { return x[k] === '' || x[k] === undefined ? null : Number(x[k]); }); }
  TD._chart = new Chart(ctx2d, {
    type: 'line',
    data: { labels: v.map(function (x) { return x.fecha; }), datasets: [
      { label: 'Padres · inatención', data: serie('p_inat'), borderColor: '#2e7359', spanGaps: true },
      { label: 'Padres · HI', data: serie('p_hi'), borderColor: '#7fb69e', spanGaps: true, borderDash: [5, 4] },
      { label: 'Docente · inatención', data: serie('d_inat'), borderColor: '#b5651d', spanGaps: true },
      { label: 'Docente · HI', data: serie('d_hi'), borderColor: '#e0a96d', spanGaps: true, borderDash: [5, 4] }] },
    options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 3, title: { display: true, text: 'Promedio por ítem (0-3)' } } }, plugins: { legend: { position: 'bottom' } } }
  });
}

/* =========================================================
   IMPRESIONES
   ========================================================= */
function tdCabecera(t) { return '<h1>' + ruEsc(t) + '</h1><p class="m">' + ruEsc(ruNombre()) + ' · ' + ruEsc(ruEdadTxt(RU.caso)) + ' · ' + ruEsc(ruHoy()) + '</p>'; }
function tdImprimirG() {
  var S = (TD.d.entrevista || {}).sint || [], c = tdEntrevista();
  var filas = RU_DSM_TDAH_A1.concat(RU_DSM_TDAH_A2).map(function (s, i) { var x = S[i] || {}; return [s, x.actual === 'si' ? 'Sí' : x.actual === 'no' ? 'No' : '', x.infancia === 'si' ? 'Sí' : x.infancia === 'no' ? 'No' : '', (x.ctx || []).join(', '), (x.fte || []).join(', '), x.opos === 'si' ? 'Sí' : '', x.ej || '']; });
  ruImprimir('Formato G · ' + ruNombre(), tdCabecera('Registro síntoma por síntoma (Formato G)') + ruTablaHtml(['Síntoma', 'Actual', 'Infancia', 'Contextos', 'Fuente', 'Oposición / no entiende', 'Ejemplo'], filas) + '<p>Inatención: ' + c.a1 + '/9 · Hiperactividad-impulsividad: ' + c.a2 + '/9 · Umbral aplicable: ' + c.u + '</p>');
}
function tdImprimirH() {
  var D = (TD.d.criterios || {}).det || {};
  ruImprimir('Formato H · ' + ruNombre(), tdCabecera('Documentación del deterioro, criterio D (Formato H)') + ruTablaHtml(['Área', '¿Hay deterioro?', 'Consecuencia concreta', 'Fuente'], TD_DETERIORO.map(function (a) { var x = D[a[0]] || {}; return [a[1], x.hay === 'si' ? 'Sí' : x.hay === 'no' ? 'No' : '', x.cons || '', x.fte || '']; })) + '<p class="m">Regla: una consecuencia, no un adjetivo.</p>');
}
function tdImprimirCarta() {
  var G = TD.d.gabinete || {}, dif = tdDifResumen(), D = tdCritD(), R = TD.d.riesgo || {}, pregunta = ((R.der || {}).farmaco || {}).pregunta || 'Se solicita valoración del tratamiento del TDAH.';
  var d6 = ruD(RU.caso, 'S6');
  ruImprimir('Carta de derivación · ' + ruNombre(), tdCabecera('Carta de derivación para valoración farmacológica') +
    '<h2>Pregunta para el colega</h2><p>' + ruEsc(pregunta) + '</p>' +
    '<h2>Diagnóstico</h2><p>' + ruEsc(G.i1 || '[Generar la impresión diagnóstica en Gabinete]') + '</p>' +
    '<h2>En qué se sostiene</h2><p>' + ruEsc(G.i2 || '') + '</p>' +
    '<h2>Qué se descartó</h2><p>' + ruEsc(G.i3 || dif.desc.join('; ')) + '</p>' +
    '<h2>Condiciones acompañantes</h2><p>' + ruEsc(dif.coex.join(', ') || 'Ninguna documentada') + '</p>' +
    '<h2>Deterioro actual</h2><p>' + ruEsc(TD_DETERIORO.filter(function (a) { return (((TD.d.criterios || {}).det || {})[a[0]] || {}).hay === 'si'; }).map(function (a) { return a[1] + ': ' + (((TD.d.criterios || {}).det || {})[a[0]] || {}).cons; }).join('\n') || '—') + '</p>' +
    '<h2>Intervención psicológica y escolar en curso</h2><p>' + ruEsc(d6.rec_clinicas || '[completar]') + '</p>' +
    '<p class="m">Este documento no recomienda fármaco ni dosis: esa decisión corresponde al médico tratante, con la familia.</p><p>' + ruEsc(d6.firma_nombre || '[Nombre]') + ' · Cédula ' + ruEsc(d6.firma_cedula || '[cédula]') + '</p>');
}
function tdImprimirL() {
  ruImprimir('Autorización · ' + ruNombre(), tdCabecera('Autorización para compartir información (Formato L)') + ruTablaHtml(['Campo', ''], [['Nombre de la persona evaluada', ruNombre()], ['Nombre y relación de quien autoriza', ''], ['Documento que se entrega', '☐ Informe completo   ☐ Documento escolar   ☐ Resumen para el médico'], ['¿A quién? Nombre, cargo, institución', ''], ['¿Para qué?', ''], ['Vigencia de la autorización', ''], ['Firma de quien autoriza y fecha', ''], ['Firma del profesional', '']].concat(tdEdad() >= 12 ? [['Asentimiento del adolescente (firma)', '']] : [])));
}
function tdImprimirSeguimiento() {
  var S = TD.d.seguimiento || {}, v = (S.visitas || []).slice().sort(function (a, b) { return String(a.fecha).localeCompare(String(b.fecha)); });
  ruImprimir('Seguimiento TDAH · ' + ruNombre(), tdCabecera('Seguimiento del TDAH') + '<p>Objetivos: ' + ruEsc(S.objetivos || '—') + '</p>' +
    ruTablaHtml(['Fecha', 'Tipo', 'Padres Inat/HI', 'Docente Inat/HI', 'Sueño', 'Tratamiento', 'Efectos reportados', 'Avance', 'Próxima'], v.map(function (x) {
      return [x.fecha, x.tipo, [x.p_inat, x.p_hi].filter(function (z) { return z !== '' && z !== undefined; }).join(' / '), [x.d_inat, x.d_hi].filter(function (z) { return z !== '' && z !== undefined; }).join(' / '), x.sueno || '', (TD_TRAT.filter(function (t) { return t[0] === x.trat; })[0] || ['', ''])[1], (x.efectos || []).map(function (k) { return (TD_EFECTOS.filter(function (e) { return e[0] === k; })[0] || [k, k])[1]; }).join(', '), x.avance || '', x.proxima || ''];
    })) + '<p class="m">Los efectos se informan al médico tratante; los ajustes de medicamento son decisión médica.</p>');
}

/* =========================================================
   INTEGRACIÓN CON LA RUTA (sin modificar RutaUI.html)
   ========================================================= */
(function () {
  if (typeof RU_TABS === 'undefined') return;
  var pos = -1; RU_TABS.forEach(function (t, i) { if (t[0] === 'HIP') pos = i; });
  RU_TABS.splice(pos === -1 ? RU_TABS.length : pos, 0, ['TDAH', '⚡ TDAH']);

  var basePintarTab = ruPintarTab;
  ruPintarTab = function () {
    if (RU.tab !== 'TDAH') return basePintarTab.apply(this, arguments);
    tdCargar(function () { tdPintar(); ruMarcarGuardado(); });
  };
  var baseGuardarActual = ruGuardarActual;
  ruGuardarActual = function (cb, silencioso) {
    if (RU.tab === 'TDAH') return tdGuardar(cb, silencioso);
    return baseGuardarActual.apply(this, arguments);
  };
  var baseAbrir = ruAbrirCaso;
  ruAbrirCaso = function (casoId, tab) {
    if (TD.casoId && TD.casoId !== casoId) { TD.casoId = null; TD.d = {}; TD.sucias = {}; TD.sub = 'ruta'; }
    return baseAbrir.apply(this, arguments);
  };

  // Botón en el menú lateral: lleva al tablero y a la tabla de seguimiento
  window.RU_MODULOS = (window.RU_MODULOS || []).concat(['TDAH ✓']);
  function botonMenu() {
    var ruta = document.querySelector('.nav-btn[data-view="ruta"]');
    if (!ruta || document.querySelector('.nav-btn[data-view="tdah"]')) return;
    ruta.insertAdjacentHTML('afterend', '<button class="nav-btn" data-view="tdah" title="Casos con módulo TDAH y su seguimiento" onclick="tdIrTablero()"><span class="icon">⚡</span> TDAH · seguimiento</button>');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', botonMenu); else botonMenu();

  // Tablero: seguimiento TDAH de todos los casos
  var baseCargar = ruCargarCasos;
  ruCargarCasos = function () {
    TD.resumen = null;
    baseCargar.apply(this, arguments);
    ruApi('mod_resumen', ['TDAH'], function (res) { TD.resumen = res.casos || []; ruPintarTablero(); });
  };
  var baseTablero = ruPintarTablero;
  ruPintarTablero = function () {
    baseTablero.apply(this, arguments);
    var R = TD.resumen; if (!R || !R.length) return;
    var hoy = ruHoy(), filas = R.filter(function (x) { return x.proxima || x.conclusion; }).sort(function (a, b) { return String(a.proxima || '9').localeCompare(String(b.proxima || '9')); });
    if (!filas.length) return;
    var html = '<div class="ru-sec" id="td-tablero"><h4><span>Seguimiento TDAH</span><span class="ru-actions"><button class="ru-btn sm" onclick="ruImprimirTablero(\'td-tablero\',\'Seguimiento TDAH\')">🖨 Imprimir</button></span></h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Paciente</th><th>Conclusión</th><th>Última visita</th><th>Próxima</th><th></th></tr></thead><tbody>' +
      filas.map(function (x) {
        var venc = x.proxima && x.proxima < hoy, pronto = x.proxima && !venc && x.proxima <= addDias(hoy, 7);
        return '<tr style="cursor:pointer" onclick="ruAbrirCaso(\'' + ruEsc(x.CasoID) + '\',\'TDAH\')"><td>' + ruEsc(x.Nombre) + '</td><td>' + ruEsc({ tdah: 'TDAH', no: 'No hay TDAH', sintomas: 'Otra explicación', provisional: 'Provisional' }[x.conclusion] || '—') + (x.presentacion ? ' <span class="ru-mini">' + ruEsc(x.presentacion) + '</span>' : '') + '</td><td>' + ruEsc(x.ultima || '—') + '</td><td>' + (x.proxima ? tdChip(x.proxima, venc ? 'up' : pronto ? 'eq' : 'ok') : '—') + '</td><td>' + (x.efectos ? tdChip('efectos: avisar al médico', 'eq') : '') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
    var cont = document.getElementById('ru-lista-body'); if (!cont) return;
    var k = cont.querySelector('.ru-kpis');
    if (k) k.insertAdjacentHTML('afterend', html); else cont.insertAdjacentHTML('afterbegin', html);
    if (TD.irTablero) { TD.irTablero = false; var t = document.getElementById('td-tablero'); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
  };
})();

function tdIrTablero() {
  TD.irTablero = true;
  goToView('ruta');
  document.querySelectorAll('.nav-btn').forEach(function (b) { b.classList.remove('active'); });
  var b = document.querySelector('.nav-btn[data-view="tdah"]'); if (b) b.classList.add('active');
  setTimeout(function () {
    if (TD.resumen && !TD.resumen.length) ruToast('Aún no hay casos con datos en el módulo TDAH. Ábrelo desde la pestaña ⚡ TDAH dentro de un caso.', 'info');
  }, 2500);
}

function tdImprimir() { var V = { ruta: tdVRuta, escalas: tdVEscalas, entrevista: tdVEntrevista, criterios: tdVCriterios, diferencial: tdVDiferencial, gabinete: tdVGabinete, riesgo: tdVRiesgo, devolucion: tdVDevolucion, seguimiento: tdVSeguimiento }; ruModImprimir('Módulo TDAH', TD_SUBS.map(function (s) { var f = V[s[0]]; return [String(s[1]).replace(/^\d+\s*·?\s*/, ''), f ? f() : '']; })); }


/* ===================== TeaUI.html ===================== */

/* =========================================================
   MÓDULO 3 · TEA — Manual técnico de evaluación diagnóstica del autismo
   con ADOS-2 y ADI-R (regla 3×2: observación directa, historia estructurada
   y un segundo contexto). Pestaña «🧩 TEA» dentro del caso de la Ruta.
   Datos en el módulo TEA (Modulos.gs). Requiere RutaUI.
   ========================================================= */
var TE = { casoId: null, d: {}, sub: 'ruta', sucias: {}, cargando: false };
var TE_SUBS = [['ruta', '1 Puertas'], ['historia', '2 Historia'], ['adir', '3 ADI-R'], ['ados', '4 ADOS-2'], ['comp', '5 Complementaria'], ['gabinete', '6 Gabinete'], ['riesgo', '7 Riesgo'], ['devolucion', '8 Devolución'], ['seguimiento', '9 Seguimiento']];

/* ---------- Contenido del manual ---------- */
var TE_PUERTA2 = [['audicion', 'Audición', 'Un niño que no responde a su nombre puede no oír: audiometría o tamizaje documentado.'], ['vision', 'Visión', 'Agudeza visual muy baja cambia el contacto ocular.'], ['riesgo', 'Riesgo activo', 'Autolesión, agresión grave, ideación, negligencia o maltrato: primero se atiende.'], ['medico', 'Cuadro médico o fármaco reciente', 'Crisis, hospitalización, cambio de medicación: se espera a que se estabilice.']];
var TE_MODULOS = [['', '—'], ['T', 'Módulo T · 12 a 30 meses, sin frases'], ['1', 'Módulo 1 · 31 meses o más, sin frases'], ['2', 'Módulo 2 · frases sin fluidez'], ['3', 'Módulo 3 · niño o adolescente joven fluido'], ['4', 'Módulo 4 · adolescente mayor o adulto fluido']];
var TE_SENALES = [
  ['nombre', 'No responde a su nombre de forma consistente', 'A'], ['senalar', 'No señala para mostrar o compartir (atención conjunta)', 'A'], ['sonrisa', 'Sonrisa social y mirada pobres en el primer año', 'A'],
  ['juego', 'Juego poco simbólico, repetitivo o de alinear', 'B'], ['ecolalia', 'Ecolalia, lenguaje literal o en tercera persona', 'A'], ['pares', 'Poco interés en niños de su edad o amistades difíciles', 'A'],
  ['estereo', 'Movimientos repetitivos (aleteo, balanceo, marcha de puntas)', 'B'], ['rutinas', 'Insistencia en rutinas; crisis ante cambios', 'B'], ['intereses', 'Intereses intensos o poco comunes', 'B'],
  ['sensorial', 'Reacciones sensoriales inusuales (ruidos, texturas, comida)', 'B'], ['camuflaje', 'Camuflaje: se esfuerza en la escuela y explota al llegar a casa', 'A'], ['regresion', 'Pérdida de palabras o habilidades ya adquiridas', 'R']
];
var TE_ADOS_CORTES = { // [autismo, espectro] sobre el total del algoritmo (SA + CRR)
  '1p': [16, 11, 'Módulo 1, pocas o ninguna palabra'], '1a': [12, 8, 'Módulo 1, algunas palabras'], '2m': [10, 7, 'Módulo 2, menor de 5 años'], '2M': [9, 8, 'Módulo 2, 5 años o más'], '3': [9, 7, 'Módulo 3']
};
var TE_DSM = [
  ['A1', 'A1 Reciprocidad socioemocional', 'ADOS-2 (respuesta a la iniciativa, conversación, compartir afecto); ADI-R A; segundo contexto'],
  ['A2', 'A2 Conductas comunicativas no verbales', 'ADOS-2 (mirada integrada, gestos, expresión dirigida); ADI-R A; video doméstico'],
  ['A3', 'A3 Desarrollo y mantenimiento de relaciones', 'ADI-R A (amistades, juego con pares); reporte escolar; Vineland social'],
  ['B1', 'B1 Movimientos, habla o uso de objetos estereotipados', 'ADOS-2 CRR; ADI-R C; observación informal'],
  ['B2', 'B2 Insistencia en la igualdad y rutinas', 'ADI-R C; historia; casa y escuela (el ADOS-2 rara vez lo capta)'],
  ['B3', 'B3 Intereses restringidos', 'ADI-R C; historia; conversación en módulos 3 y 4'],
  ['B4', 'B4 Reactividad sensorial', 'Perfil Sensorial 2; ADI-R; historia'],
  ['C', 'C Inicio en el periodo del desarrollo', 'ADI-R D; historia; boletas antiguas (no exige los 36 meses)'],
  ['D', 'D Deterioro significativo', 'Vineland-3 o ABAS-3; reporte escolar; impacto en la familia'],
  ['E', 'E No se explica mejor por DI o retraso global', 'Comparar la comunicación social con su nivel general de desarrollo (edad mental), no un número']
];
var TE_IMIT = [
  ['di', 'Discapacidad intelectual o retraso global', 'En DI sin autismo la conducta social corresponde a la edad mental: busca al adulto, comparte, señala, juega simbólicamente a su nivel.'],
  ['lenguaje', 'Trastorno del desarrollo del lenguaje', 'Compensa con lo no verbal: señala, trae objetos, mira, usa gestos. Sobra intención comunicativa.'],
  ['pragmatico', 'Trastorno de la comunicación social (pragmático)', 'Sin criterio B (actual ni histórico) no es autismo. Investiga el B de la infancia.'],
  ['tdah', 'TDAH', 'Quiere la interacción y la maneja mal; juego simbólico intacto. Coexiste en 28 %: casi nunca se descarta, se suma.'],
  ['ansiedad', 'Ansiedad social y mutismo selectivo', 'Normal con personas de confianza; sabe qué hacer y teme hacerlo mal; inicio más tardío. Coexiste en ~20 %.'],
  ['trauma', 'Trauma, maltrato o privación temprana', 'Hay un antes y un después; la conducta cambia con las figuras del trauma. En autismo no hay «antes».'],
  ['psicosis', 'Esquizofrenia u otro cuadro psicótico', 'Inicio con deterioro desde un nivel previo y síntomas positivos. Falsos positivos del Módulo 4 (30 %).'],
  ['toc', 'Trastorno obsesivo-compulsivo', 'El ritual es intrusivo y egodistónico; el interés autista suele ser placentero o regulador. Coexiste en ~9 %.']
];
var TE_COMOR = [['tdah', 'TDAH (28 %)'], ['ansiedad', 'Ansiedad (20 %)'], ['sueno', 'Trastornos del sueño (13 %)'], ['depresion', 'Depresión (11 %)'], ['toc', 'TOC (9 %)'], ['conducta', 'Conducta disruptiva (12 %)'], ['di', 'Discapacidad intelectual'], ['lenguaje', 'Trastorno del lenguaje'], ['epilepsia', 'Epilepsia'], ['alimentacion', 'Selectividad alimentaria']];
var TE_RIESGO = [['perdida', 'Pérdida de habilidades ya adquiridas', 'Neurología, prioritaria. No es un hallazgo para el informe final.'], ['crisis', 'Desconexiones, movimientos involuntarios, sospecha de crisis', 'Neurología.'], ['autoles', 'Autolesión, agresión grave o ideación suicida', 'Protocolo de riesgo el mismo día; supervisor.'], ['maltrato', 'Sospecha de maltrato, abuso o negligencia', 'Protocolo de protección; tiene prioridad sobre la evaluación.'], ['dismorf', 'Rasgos dismórficos, perímetro cefálico atípico, antecedentes familiares', 'Genética médica.']];
var TE_DERIV = [['audio', 'Audiología', 'Siempre, si no hay tamizaje documentado'], ['pedia', 'Pediatría o medicina general', 'Siempre: salud, sueño, alimentación, gastrointestinal'], ['neuro', 'Neurología', 'Regresión, sospecha de crisis, alteraciones motoras'], ['gen', 'Genética médica', 'Dismorfias, antecedentes, DI acompañante'], ['oft', 'Oftalmología', 'Sospecha de déficit visual'], ['psiq', 'Paidopsiquiatría o psiquiatría', 'Comorbilidad que requiera valoración farmacológica o duda con cuadro psiquiátrico'], ['otros', 'Gastroenterología, nutrición o sueño', 'Según el caso']];
var TE_FIDEL = ['¿Apliqué el módulo o el algoritmo correcto para esta persona?', '¿Seguí el orden y las instrucciones del protocolo?', '¿Respeté la jerarquía de presiones sin anticiparme?', '¿Usé el material completo y correcto?', '¿Codifiqué el mismo día, con el protocolo delante?', '¿Revisé las conversiones de códigos antes de sumar?', '¿Tengo un ejemplo conductual para cada código por encima de 0?', '¿Anoté lo que pudo afectar la observación ese día?'];
var TE_PREGUNTAS = [
  ['¿Se le va a quitar?', 'El autismo no se quita, acompaña toda la vida. Lo que sí cambia muchísimo es cómo le va: con apoyos adecuados, muchas personas autistas estudian, trabajan, tienen pareja y viven de forma independiente. Lo que hacemos no es quitar el autismo, es quitar los obstáculos.'],
  ['¿Fue culpa nuestra?', 'No. El autismo tiene un origen biológico, ligado al desarrollo del cerebro, que empieza mucho antes de que ustedes pudieran hacer nada. La crianza no lo causa.'],
  ['¿Va a hablar?', 'No puedo prometer eso, y quien se lo prometa no le está diciendo la verdad. Lo que sí sé es qué hacer para darle la mejor oportunidad, y que la comunicación no es solo hablar: vamos a trabajar para que pueda comunicarse, con palabras o con otros medios, desde ya.'],
  ['¿Qué hacemos primero?', 'Dos o tres acciones concretas, con nombre y plazo. No una lista de diez.'],
  ['¿Le decimos a la escuela?', 'Sí, y conviene hacerlo bien. Les preparo un documento con lo que la escuela necesita saber y con ajustes concretos. Ustedes deciden qué se comparte.'],
  ['¿Le decimos a él?', 'Sí, adaptado a su edad y a su manera de entender. Saber por qué le cuestan ciertas cosas suele ser un alivio, no un golpe. Si quieren, lo hacemos juntos aquí.']
];
var TE_AJUSTES = [
  ['Se angustia con los cambios de actividad', 'Transiciones sin aviso', 'Anticipar cada cambio con 5 minutos de aviso y un horario visual en su lugar'],
  ['No entiende instrucciones largas o implícitas', 'Instrucciones orales extensas', 'Instrucción de un paso, explícita, con apoyo visual o escrito'],
  ['Se satura con ruido y movimiento', 'Aula ruidosa', 'Lugar lejos de la puerta; permitir audífonos de cancelación en trabajo individual'],
  ['Se desregula y explota', 'Sin espacio de calma', 'Zona o tarjeta de calma acordada para salir 5 minutos'],
  ['Está solo en el recreo', 'Recreo sin estructura', 'Actividad estructurada o compañero tutor en el recreo'],
  ['Trabajo en equipo difícil', 'Roles sociales implícitos', 'Asignar un rol concreto y escrito en el trabajo en equipo'],
  ['Sus intereses lo absorben', 'Tareas sin conexión con sus intereses', 'Usar su interés como puerta de entrada a la tarea'],
  ['Evaluaciones orales le cuestan', 'Formato de evaluación', 'Evaluar por escrito o con opciones; tiempo extra']
];

/* ---------- Datos por camino ---------- */
function teObj(sec) { if (!TE.d[sec] || typeof TE.d[sec] !== 'object') TE.d[sec] = {}; return TE.d[sec]; }
function teGet(path) { var p = String(path).split('.'), o = TE.d; for (var i = 0; i < p.length; i++) { if (o === undefined || o === null) return undefined; o = o[p[i]]; } return o; }
function teSet(path, val) {
  var p = String(path).split('.'), o = TE.d;
  for (var i = 0; i < p.length - 1; i++) { if (o[p[i]] === undefined || o[p[i]] === null || typeof o[p[i]] !== 'object') o[p[i]] = /^\d+$/.test(p[i + 1]) ? [] : {}; o = o[p[i]]; }
  o[p[p.length - 1]] = val; TE.sucias[p[0]] = true;
}
function teIn(path, type) { var v = teGet(path); return '<input class="ru-in" type="' + (type || 'text') + '"' + (type === 'number' ? ' step="any"' : '') + ' data-e="' + path + '" value="' + ruEsc(v === undefined ? '' : v) + '">'; }
function teTA(path, h, ph) { return '<textarea class="ru-in" style="min-height:' + (h || 60) + 'px" data-e="' + path + '" placeholder="' + ruEsc(ph || '') + '">' + ruEsc(teGet(path) || '') + '</textarea>'; }
function teSel(path, opts, rr) { var v = teGet(path) || ''; return '<select class="ru-in" data-e="' + path + '"' + (rr ? ' data-er="1"' : '') + '>' + opts.map(function (o) { return '<option value="' + ruEsc(o[0]) + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + ruEsc(o[1]) + '</option>'; }).join('') + '</select>'; }
function teChecks(path, opts, rr) { var a = teGet(path) || []; return '<div class="ru-checks">' + opts.map(function (o) { return '<label><input type="checkbox" data-e="' + path + '" data-ev="' + ruEsc(o[0]) + '"' + (rr ? ' data-er="1"' : '') + (ruHas(a, o[0]) ? ' checked' : '') + '>' + ruEsc(o[1]) + '</label>'; }).join('') + '</div>'; }
function teChk(path, label, rr) { return '<label><input type="checkbox" data-e="' + path + '"' + (rr ? ' data-er="1"' : '') + (teGet(path) === true ? ' checked' : '') + '>' + ruEsc(label) + '</label>'; }
function teF(label, html, full) { return '<div class="ru-f' + (full ? ' full' : '') + '"><label>' + ruEsc(label) + '</label>' + html + '</div>'; }
function teSec(t, cuerpo, acc) { return '<div class="ru-sec"><h4><span>' + t + '</span>' + (acc ? '<span class="ru-actions">' + acc + '</span>' : '') + '</h4><div class="ru-body">' + cuerpo + '</div></div>'; }
var TE_EST = [['', '—'], ['ok', 'Verificado'], ['pendiente', 'Pendiente'], ['problema', 'Hay un problema']];
function teEnlazar(root) {
  if (root._teOn) return; root._teOn = true;
  var h = function (ev) {
    var el = ev.target, path = el.getAttribute && el.getAttribute('data-e'); if (!path) return;
    if (ev.type === 'input' && (el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT')) return;
    if (el.type === 'checkbox' && el.hasAttribute('data-ev')) { var a = (teGet(path) || []).slice(), v = el.getAttribute('data-ev'), i = a.indexOf(v); if (el.checked && i === -1) a.push(v); if (!el.checked && i !== -1) a.splice(i, 1); teSet(path, a); }
    else if (el.type === 'checkbox') teSet(path, el.checked);
    else if (el.type === 'number') teSet(path, el.value === '' ? '' : Number(el.value));
    else teSet(path, el.value);
    ruSucio(); if (el.hasAttribute('data-er')) teRepintar();
  };
  root.addEventListener('input', h); root.addEventListener('change', h);
}
function teRepintar() { var y = window.scrollY; tePintar(); window.scrollTo(0, y); }

/* =========================================================
   CÁLCULOS
   ========================================================= */
function teEdad() { return ruEdad(RU.caso); }
function teNum(v) { return ruNum(v); }
function teAdir() {
  var A = teObj('adir'), a = teNum(A.a), b = teNum(A.b), c = teNum(A.c), dd = teNum(A.d), nv = A.verbal === 'no';
  if (A.aplicado !== 'si') return { aplicado: false, txt: A.aplicado === 'no' ? 'No se aplicó' : 'Sin datos' };
  if ([a, b, c, dd].some(function (x) { return x === null; })) return { aplicado: true, completo: false, txt: 'Faltan puntajes' };
  var cb = nv ? 7 : 8, dom = { A: a >= 10, B: b >= cb, C: c >= 3, D: dd >= 1 };
  var cumple = dom.A && dom.B && dom.C && dom.D, soloD = !dom.D && dom.A && dom.B && dom.C;
  return { aplicado: true, completo: true, dom: dom, cumple: cumple, soloD: soloD, corteB: cb, txt: cumple ? 'Cumple los cuatro dominios' : soloD ? 'Falla solo el dominio D (inicio): ahí manda el DSM-5-TR' : 'No cumple' };
}
function teAdos() {
  var O = teObj('ados'), m = O.modulo, sa = teNum(O.sa), crr = teNum(O.crr), tot = sa !== null && crr !== null ? sa + crr : teNum(O.total);
  if (O.aplicado !== 'si') return { aplicado: false, txt: O.aplicado === 'no' ? 'No se aplicó' : 'Sin datos' };
  if (!m || tot === null) return { aplicado: true, completo: false, txt: 'Falta módulo o puntaje' };
  if (m === 'T') { var conPal = O.sub === 'palabras', r = conPal ? [8, 12] : [10, 14]; var cl = tot >= r[1] ? 'moderada a severa' : tot >= r[0] ? 'leve a moderada' : 'escasa o nula';
    return { aplicado: true, completo: true, total: tot, pos: tot >= r[0], txt: 'Módulo T: preocupación ' + cl + ' (total ' + tot + ')' }; }
  if (m === '4') { var p4 = O.m4 === 'autismo' || O.m4 === 'espectro'; return { aplicado: true, completo: true, total: tot, pos: p4, txt: O.m4 ? 'Módulo 4: ' + { autismo: 'autismo', espectro: 'espectro autista', no: 'no espectro' }[O.m4] + ' (según el algoritmo de tu manual)' : 'Módulo 4: elige la clasificación de tu manual' }; }
  var k = m === '1' ? (O.sub === 'palabras' ? '1a' : '1p') : m === '2' ? ((teEdad() || 0) < 5 ? '2m' : '2M') : '3', c = TE_ADOS_CORTES[k];
  var clas = tot >= c[0] ? 'autismo' : tot >= c[1] ? 'espectro autista' : 'no espectro';
  return { aplicado: true, completo: true, total: tot, pos: tot >= c[1], clas: clas, txt: c[2] + ': ' + clas + ' (total ' + tot + '; cortes ' + c[0] + ' y ' + c[1] + ')' + (teNum(O.css) !== null ? ' · CSS ' + O.css : '') };
}
function teCars() {
  var S = teObj('ados'), v = teNum(S.cars), f = S.cars_forma; if (v === null || !f) return null;
  var c = f === 'hf' ? [28, 34] : [30, 37], cl = v >= c[1] ? 'síntomas severos' : v >= c[0] ? 'síntomas leves a moderados' : 'síntomas mínimos o nulos';
  return { pos: v >= c[0], txt: 'CARS-2 ' + (f === 'hf' ? 'HF' : 'ST') + ' ' + v + ': ' + cl };
}
/** Observación directa: ADOS-2 o, si no se aplicó, CARS-2/observación sustituta. */
function teObs() {
  var a = teAdos(); if (a.aplicado && a.completo) return { fuente: 'ADOS-2', pos: a.pos, txt: a.txt };
  var c = teCars(); if (c) return { fuente: 'CARS-2', pos: c.pos, txt: c.txt };
  var s = teObj('ados').sust; if (s) return { fuente: 'Observación estructurada', pos: s === 'pos', txt: 'Observación sustituta: ' + (s === 'pos' ? 'compatible' : 'no compatible') };
  return null;
}
function teHist() {
  var a = teAdir(); if (a.aplicado && a.completo) return { fuente: 'ADI-R', pos: a.cumple || a.soloD, txt: a.txt };
  var s = teObj('adir').sust; if (s) return { fuente: 'Historia estructurada', pos: s === 'pos', txt: 'Historia sustituta: ' + (s === 'pos' ? 'compatible' : 'no compatible') };
  return null;
}
function teSegundo() {
  var c = RU.caso, srs = ruEscalasDe(c, 'SRS-2').concat(ruEscalasDe(c, 'ASRS'));
  var el = srs.filter(function (e) { return (ruNum(e.Resultado && e.Resultado.t) || 0) >= 60; });
  var C = teObj('comp');
  if (C.segundo) return { pos: C.segundo === 'pos', txt: 'Segundo contexto: ' + (C.segundo === 'pos' ? 'compatible' : 'no compatible') + (C.segundo_txt ? ' (' + C.segundo_txt + ')' : '') };
  if (srs.length) return { pos: el.length >= 1, txt: srs.map(function (e) { return e.Instrumento + ' ' + String(e.Informante || '').toLowerCase() + ' T ' + (e.Resultado && e.Resultado.t); }).join('; ') };
  return null;
}
function teCuadrante() {
  var o = teObs(), h = teHist(); if (!o || !h) return null;
  var k = o.pos && h.pos ? 1 : o.pos ? 2 : h.pos ? 3 : 4;
  return { k: k, txt: ['', '1 · Observación sí e historia sí: convergencia positiva', '2 · Solo observación (historia no)', '3 · Solo historia (observación no)', '4 · Ninguna: autismo improbable'][k],
    hacer: ['', 'No es diagnóstico automático: revisa criterio E (edad mental) y diferencial antes de escribir.', 'Informante que minimiza, inicio visible tardío o falso positivo de la observación: segundo informante, dominio D con ejemplos, boletas tempranas, video doméstico.', 'Camuflaje, sesión no representativa o sobrerreporte: observación con pares, video doméstico, repetir otro día con otro evaluador.', 'Escribe qué sí hay y qué señales motivarían reevaluar.'][k] };
}
function teCrit() {
  var G = teObj('gabinete'), c = G.crit || {}, A = ['A1', 'A2', 'A3'].filter(function (k) { return (c[k] || {}).est === 'si'; }).length, B = ['B1', 'B2', 'B3', 'B4'].filter(function (k) { return (c[k] || {}).est === 'si'; }).length;
  var CDE = ['C', 'D', 'E'].every(function (k) { return (c[k] || {}).est === 'si'; });
  return { A: A, B: B, CDE: CDE, cumple: A === 3 && B >= 2 && CDE, pragm: A === 3 && B === 0 };
}
function teCodigo() {
  var G = teObj('gabinete'), di = G.esp_di === 'con', len = G.esp_len, cie11 = '6A02';
  if (G.esp_di && len) cie11 = !di && len === 'sin' ? '6A02.0' : di && len === 'sin' ? '6A02.1' : !di && len === 'con' ? '6A02.2' : di && len === 'con' ? '6A02.3' : di && len === 'ausente' ? '6A02.5' : !di && len === 'ausente' ? '6A02.4' : '6A02';
  return { dsm: '299.00', cie10: 'F84.0', cie11: cie11 };
}
function teDatosCompletos() {
  var c = RU.caso, cg = ruCapacidad(c), C = teObj('comp'), R = teObj('ruta');
  var adap = ruEscalasDe(c, 'Vineland-3').concat(ruEscalasDe(c, 'ABAS-3')).length > 0 || !!C.adaptativa;
  return [['Cognición', cg.valor !== null || !!C.cognicion], ['Lenguaje', !!C.lenguaje], ['Conducta adaptativa', adap], ['Audición documentada', ((R.p2 || {}).audicion || {}).est === 'ok']];
}
function teSupervision() {
  var M = [], e = teEdad(), q = teCuadrante(), R = teObj('ruta'), G = teObj('gabinete');
  if (q && (q.k === 2 || q.k === 3)) M.push('discrepancia entre observación e historia');
  if (e !== null && e >= 18) M.push('persona adulta');
  if (e !== null && e < 2) M.push('menor de 24 meses');
  if (/^f|^muj|^niñ/i.test(String(RU.caso.Sexo || '')) && q && q.k === 3) M.push('niña o mujer con historia compatible y observación negativa');
  if (G.esp_di === 'con' && /grave|profund/i.test(G.di_grav || '')) M.push('discapacidad intelectual grave o profunda');
  if (R.segunda === true) M.push('segunda opinión');
  if (TE_FIDEL.some(function (x, i) { return (G.fid || {})[i] === 'no'; })) M.push('alguna pregunta de fidelidad en «no»');
  if (G.forzando === true) M.push('siento que estoy forzando la conclusión');
  return M;
}

/* =========================================================
   CARGA, GUARDADO Y PRELLENADO
   ========================================================= */
function teCargar(cb) {
  if (TE.casoId === RU.caso.CasoID && !TE.cargando) { cb && cb(); return; }
  TE.cargando = true;
  document.getElementById('ru-tab-body').innerHTML = '<p class="ru-empty">Cargando módulo TEA…</p>';
  ruApi('mod_get', [RU.caso.CasoID, 'TEA'], function (res) { TE.casoId = RU.caso.CasoID; TE.d = res.datos || {}; TE.sucias = {}; TE.cargando = false; tePrellenar(); cb && cb(); }, function () { TE.cargando = false; });
}
/** Resumen que lee el tablero «TEA · casos» (se guarda con el gabinete). */
function teResumen() {
  var o = teObs(), h = teHist(), s = teSegundo(), q = teCuadrante(), cr = teCrit(), G = TE.d.gabinete || {}, falta = [];
  if (!o) falta.push('observación'); if (!h) falta.push('historia'); if (!s) falta.push('segundo contexto');
  teDatosCompletos().forEach(function (x) { if (!x[1]) falta.push(x[0].toLowerCase()); });
  if (!G.conclusion) falta.push('conclusión');
  return { cuadrante: q ? q.k : '', A: cr.A, B: cr.B, falta: falta.slice(0, 6), sup: teSupervision().length };
}
function teGuardar(cb, silencioso) {
  if (TE.casoId && Object.keys(TE.sucias).some(function (k) { return TE.sucias[k]; })) { try { var r = teResumen(), G = teObj('gabinete'); if (JSON.stringify(G._res) !== JSON.stringify(r)) { G._res = r; TE.sucias.gabinete = true; } } catch (e) {} }
  var secs = Object.keys(TE.sucias).filter(function (k) { return TE.sucias[k]; });
  if (!secs.length) { RU.dirty = false; ruMarcarGuardado(); cb && cb(); return; }
  RU.busy = true; ruMarcarGuardado('Guardando…'); var i = 0;
  (function sig() {
    if (i >= secs.length) { RU.busy = false; RU.dirty = false; ruMarcarGuardado(); if (!silencioso) ruToast('Módulo TEA guardado'); cb && cb(); return; }
    var s = secs[i++];
    ruApi('mod_guardar', [TE.casoId, 'TEA', s, TE.d[s] || {}], function () { TE.sucias[s] = false; sig(); }, function () { RU.busy = false; ruMarcarGuardado('⚠ No se pudo guardar'); });
  })();
}
function tePrellenar() {
  var c = RU.caso, d0 = ruD(c, 'S0'), d1 = ruD(c, 'S1'), d2 = ruD(c, 'S2'), R = teObj('ruta'), H = teObj('historia'), C = teObj('comp'), cambio = false;
  R.p2 = R.p2 || {}; H.sen = H.sen || {};
  function p2(k, est, nota) { if (!R.p2[k] || !R.p2[k].est) { R.p2[k] = { est: est, nota: nota }; cambio = true; } }
  if (d2.s2_oido) p2('audicion', d2.s2_oido === 'normal' ? 'ok' : d2.s2_oido === 'alterado' ? 'problema' : 'pendiente', 'Audiometría: ' + d2.s2_oido + ' (S2)');
  else if (d0.s0_rf_oido) p2('audicion', d0.s0_rf_oido === '<1' ? 'ok' : 'pendiente', 'Última revisión: ' + d0.s0_rf_oido + ' (triaje)');
  if (d2.s2_vista) p2('vision', d2.s2_vista === 'normal' ? 'ok' : d2.s2_vista === 'alterado' ? 'problema' : 'pendiente', 'Vista: ' + d2.s2_vista + ' (S2)');
  if (d0.s0_rf_riesgo || d1.s1_a_ideacion || d0.s0_rf_violencia) p2('riesgo', (ruSi(d0.s0_rf_riesgo) || ruSi(d1.s1_a_ideacion) || ruSi(d0.s0_rf_violencia)) ? 'problema' : 'ok', 'Desde triaje y entrevista');
  if (d0.s0_rf_convulsiones || d0.s0_rf_medic) p2('medico', ruSi(d0.s0_rf_convulsiones) ? 'problema' : 'ok', [ruSi(d0.s0_rf_convulsiones) ? 'Convulsiones referidas' : '', d0.s0_rf_medic ? 'Medicamento: ' + d0.s0_rf_medic : ''].filter(Boolean).join('; '));
  function sen(k, si, nota) { if (si && !H.sen[k]) { H.sen[k] = { est: 'si', nota: nota }; cambio = true; } }
  sen('pares', ruSi(d1.s1_social_temprana) || d1.s1_amigos === 'no', 'Ruta S1: ' + (ruSi(d1.s1_social_temprana) ? 'dificultad social desde pequeño' : 'sin amigos'));
  sen('rutinas', ruSi(d1.s1_rigidez), 'Ruta S1: rigidez');
  sen('intereses', ruSi(d1.s1_intereses), 'Ruta S1: intereses restringidos');
  sen('sensorial', ruSi(d1.s1_sensorial), 'Ruta S1: reacciones sensoriales');
  if (!R.modulo) {
    var e = teEdad(), sug = e === null ? '' : e < 2.6 ? 'T' : e >= 16 ? '4' : '3';
    if (sug) { R.moduloSug = sug; }
  }
  var cg = ruCapacidad(c); if (cg.valor !== null && !C.cognicion) { C.cognicion = cg.etiqueta + ' ' + cg.valor + ' (' + ruRango(cg.valor, 'wisc').txt + ')'; cambio = true; }
  var vin = ruEscalasDe(c, 'Vineland-3').concat(ruEscalasDe(c, 'ABAS-3'));
  if (vin.length && !C.adaptativa) { C.adaptativa = vin.map(function (x) { return x.Instrumento + ' ' + String(x.Informante || '').toLowerCase() + ': ' + ((x.Resultado || {}).abc || (x.Resultado || {}).gac || '—'); }).join('; '); cambio = true; }
  var ps = ruEscalasDe(c, 'Perfil Sensorial 2'); if (ps.length && !C.sensorial) { C.sensorial = ps.map(function (x) { var r = x.Resultado || {}; return (r.b4 ? 'B4: ' + r.b4 + '. ' : '') + (r.mucho || 'aplicado'); }).join('; '); cambio = true; }
  if (cambio) { TE.sucias.ruta = true; TE.sucias.historia = true; TE.sucias.comp = true; }
}

/* =========================================================
   VISTAS
   ========================================================= */
function tePintar() {
  var b = document.getElementById('ru-tab-body'); if (!b) return;
  var est = ruHipotesis(RU.caso).estado.H6, d6 = ruD(RU.caso, 'S6'), q = teCuadrante(), o = teObs(), hh = teHist(), s2 = teSegundo();
  var h = '<div class="ru-sec"><h4><span>Módulo TEA · manual técnico de autismo con ADOS-2 y ADI-R</span><span class="ru-actions">' + (ruCfg('MANUAL_TEA').Url ? '<a class="ru-btn sm" href="' + ruEsc(ruCfg('MANUAL_TEA').Url) + '" target="_blank" rel="noopener">📘 Abrir manual</a>' : '') + '<button class="ru-btn sm" onclick="teImprimir()">🖨 Imprimir</button><button class="ru-btn sm" onclick="teGuardar()">💾 Guardar</button></span></h4><div class="ru-body">' +
    '<p class="ru-mini">H6 (autismo) en la Ruta: <b>' + ruEsc(est || 'sin datos') + '</b>' + (d6.ver_H6 ? ' · veredicto en el gabinete: <b>' + ruEsc(d6.ver_H6) + '</b>' : '') + ' · Edad: ' + ruEsc(ruEdadTxt(RU.caso)) + '. Regla 3×2: observación directa, historia estructurada y un segundo contexto.</p>' +
    '<div class="te-32">' + [['Observación directa', o], ['Historia estructurada', hh], ['Segundo contexto', s2]].map(function (x) { return '<div class="te-32c ' + (x[1] ? (x[1].pos ? 'pos' : 'neg') : '') + '"><b>' + x[0] + '</b><span>' + ruEsc(x[1] ? x[1].txt : 'Pendiente') + '</span></div>'; }).join('') + '</div>' +
    (q ? '<div class="ru-al ' + (q.k === 1 ? 'amarillo' : 'info') + '" style="margin-top:8px"><b>Cuadrante ' + ruEsc(q.txt) + '.</b> ' + ruEsc(q.hacer) + '</div>' : '') + '</div></div>';
  h += '<div class="ru-tabs" style="top:40px">' + TE_SUBS.map(function (s) { return '<button class="ru-tab' + (TE.sub === s[0] ? ' on' : '') + '" onclick="teIrSub(\'' + s[0] + '\')">' + ruEsc(s[1]) + '</button>'; }).join('') + '</div>';
  var f = { ruta: teVRuta, historia: teVHistoria, adir: teVAdir, ados: teVAdos, comp: teVComp, gabinete: teVGabinete, riesgo: teVRiesgo, devolucion: teVDevolucion, seguimiento: teVSeguimiento }[TE.sub];
  h += '<div id="te-sub">' + f() + '</div>';
  b.innerHTML = h; teEnlazar(b);
}
function teImprimir() { var V = { ruta: teVRuta, historia: teVHistoria, adir: teVAdir, ados: teVAdos, comp: teVComp, gabinete: teVGabinete, riesgo: teVRiesgo, devolucion: teVDevolucion, seguimiento: teVSeguimiento }; ruModImprimir('Módulo TEA', TE_SUBS.map(function (s) { return [s[1].replace(/^\d+\s*·?\s*/, ''), V[s[0]]()]; })); }
function teIrSub(s) { TE.sub = s; tePintar(); window.scrollTo({ top: 0 }); }

/* 1 · Puertas */
function teVRuta() {
  var R = teObj('ruta');
  var h = teSec('Puerta 1 · ¿Entra al proceso?', '<div class="ru-form">' + teF('Por qué llega', teSel('ruta.entrada', [['', '—'], ['padres', 'Preocupación de los padres'], ['escuela', 'La escuela lo sugiere'], ['medico', 'Derivación médica'], ['tamizaje', 'Tamizaje positivo (M-CHAT-R/F, SRS-2, SCQ)'], ['segunda', 'Segunda opinión'], ['auto', 'Autoidentificación (adolescente o adulto)']])) +
    teF('Población especial', teChecks('ruta.pob', [['menor30', 'Menor de 30 meses'], ['sinleng', 'Lenguaje mínimo o ausente'], ['fluido', 'Fluido con buen rendimiento'], ['adulto', 'Adolescente mayor o adulto'], ['nina', 'Niña o mujer (camuflaje)'], ['di', 'DI acompañante'], ['bilingue', 'Bilingüe o contexto fronterizo'], ['segunda', 'Ya diagnosticado: segunda opinión']]), true) +
    teF('', teChk('ruta.segunda', 'Este caso es una segunda opinión que puede contradecir un diagnóstico previo', true), true) + '</div>');
  h += teSec('Puerta 2 · ¿Qué se descarta o se atiende primero?', '<table class="ru-tbl"><thead><tr><th>Qué</th><th>Por qué</th><th>Estado</th><th>Nota</th></tr></thead><tbody>' + TE_PUERTA2.map(function (x) { return '<tr><td><b>' + ruEsc(x[1]) + '</b></td><td class="ru-mini">' + ruEsc(x[2]) + '</td><td>' + teSel('ruta.p2.' + x[0] + '.est', TE_EST, true) + '</td><td>' + teIn('ruta.p2.' + x[0] + '.nota') + '</td></tr>'; }).join('') + '</tbody></table>' +
    (TE_PUERTA2.some(function (x) { return ((R.p2 || {})[x[0]] || {}).est === 'problema'; }) ? '<div class="ru-al rojo" style="margin-top:8px">Hay algo de la puerta 2 en «problema»: se atiende o se documenta antes de concluir.</div>' : ''));
  h += teSec('Puerta 3 · ¿Qué módulo del ADOS-2?', '<p class="ru-mini">Se elige por lenguaje y edad (el error frecuente es elegir solo por edad). Se confirma al ver al paciente.</p><div class="ru-form">' +
    teF('¿Dice palabras sueltas?', teSel('ruta.q1', RU_SINO)) + teF('¿Junta dos o tres palabras que él arma (no memorizadas)?', teSel('ruta.q2', RU_SINO)) + teF('¿Cuenta algo que pasó ayer y se le entiende?', teSel('ruta.q3', RU_SINO)) +
    teF('Módulo elegido' + (R.moduloSug && !R.modulo ? ' · por edad sugiere ' + R.moduloSug + ' (confírmalo con las preguntas)' : ''), teSel('ruta.modulo', TE_MODULOS, true)) +
    teF('Informante del ADI-R (quien convivió de los 4 a los 5 años)', teIn('ruta.informante'), true) + '</div>');
  return h;
}
/* 2 · Historia */
function teVHistoria() {
  var h = teSec('Señales en la historia del desarrollo', '<p class="ru-mini" style="margin-bottom:6px">A = comunicación social · B = conductas restringidas y repetitivas · R = alarma médica. Lo que dice la Ruta ya viene marcado.</p><table class="ru-tbl"><thead><tr><th></th><th>Señal</th><th>¿Presente?</th><th>Desde cuándo, ejemplo</th></tr></thead><tbody>' +
    TE_SENALES.map(function (s) { return '<tr><td><span class="ru-chip">' + s[2] + '</span></td><td>' + ruEsc(s[1]) + '</td><td>' + teSel('historia.sen.' + s[0] + '.est', RU_SINO, true) + '</td><td>' + teIn('historia.sen.' + s[0] + '.nota') + '</td></tr>'; }).join('') + '</tbody></table>' +
    ((((teObj('historia').sen || {}).regresion) || {}).est === 'si' ? '<div class="ru-al rojo" style="margin-top:8px">Pérdida de habilidades: es alarma médica hasta demostrar lo contrario. Neurología prioritaria (pestaña 7).</div>' : ''));
  h += teSec('Historia detallada', '<div class="ru-form">' + teF('Hitos motores y de lenguaje con fechas', teTA('historia.hitos', 50), true) + teF('Historia social desde el primer año', teTA('historia.social', 60), true) + teF('Juego y conductas restringidas', teTA('historia.rrb', 60), true) + teF('Perfil sensorial', teTA('historia.sens', 40), true) + teF('Contexto familiar, escolar, cultural e idiomas', teTA('historia.contexto', 40), true) + teF('Videos caseros revisados', teTA('historia.videos', 40, 'Qué se vio y a qué edad'), true) + '</div>');
  return h;
}
/* 3 · ADI-R */
function teVAdir() {
  var r = teAdir(), A = teObj('adir');
  var h = teSec('ADI-R · algoritmo diagnóstico', '<p class="ru-mini">Solo con capacitación oficial. Cortes: A ≥ 10, B ≥ 8 (≥ 7 no verbales), C ≥ 3, D ≥ 1. Hacen falta los cuatro dominios. De 12 a 47 meses: algoritmos de Kim y Lord.</p><div class="ru-form">' +
    teF('¿Se aplicó?', teSel('adir.aplicado', [['', '—'], ['si', 'Sí'], ['no', 'No (usar historia sustituta)']], true)) + teF('Fecha', teIn('adir.fecha', 'date')) + teF('Informante', teIn('adir.inf')) +
    (A.aplicado === 'si' ? teF('¿Verbal?', teSel('adir.verbal', [['', '—'], ['si', 'Verbal'], ['no', 'No verbal']], true)) + teF('A · Interacción social recíproca', teIn('adir.a', 'number')) + teF('B · Comunicación', teIn('adir.b', 'number')) + teF('C · Conductas restringidas y repetitivas', teIn('adir.c', 'number')) + teF('D · Anormalidad a los 36 meses o antes', teIn('adir.d', 'number')) : '') + '</div>' +
    (r.completo ? '<div class="ru-chips" style="margin-top:8px">' + ['A', 'B', 'C', 'D'].map(function (k) { return '<span class="ru-chip ' + (r.dom[k] ? 'up' : 'down') + '">' + k + (r.dom[k] ? ' ✓' : ' ✗') + '</span>'; }).join('') + '</div><div class="ru-al ' + (r.cumple ? 'amarillo' : 'info') + '" style="margin-top:6px">' + ruEsc(r.txt) + '</div>' : '') +
    (A.aplicado === 'no' ? '<div class="ru-form" style="margin-top:8px">' + teF('Historia estructurada sustituta (entrevista basada en criterios, MIGDAS-2, 3di, DISCO; SCQ de apoyo)', teIn('adir.sust_inst'), true) + teF('Resultado', teSel('adir.sust', [['', '—'], ['pos', 'Compatible con autismo'], ['neg', 'No compatible']], true)) + '</div>' : '') +
    '<div class="ru-form" style="margin-top:8px">' + teF('Ejemplos conductuales clave', teTA('adir.ejemplos', 70), true) + '</div>');
  return h;
}
/* 4 · ADOS-2 */
function teVAdos() {
  var r = teAdos(), O = teObj('ados'), c = teCars();
  var h = teSec('ADOS-2 · algoritmo', '<p class="ru-mini">Verifica los cortes contra tu manual: el manual del instrumento gobierna la calificación. La CSS (1 a 10) compara gravedad entre evaluaciones; no es el nivel de apoyo del DSM-5-TR.</p><div class="ru-form">' +
    teF('¿Se aplicó?', teSel('ados.aplicado', [['', '—'], ['si', 'Sí'], ['no', 'No (usar observación sustituta)']], true)) + teF('Fecha', teIn('ados.fecha', 'date')) +
    (O.aplicado === 'si' ? teF('Módulo', teSel('ados.modulo', TE_MODULOS, true)) +
      (O.modulo === '1' || O.modulo === 'T' ? teF('Submuestra', teSel('ados.sub', [['', '—'], ['pocas', 'Pocas o ninguna palabra'], ['palabras', 'Algunas palabras (T: 5 o más palabras, 21 a 30 meses)']], true)) : '') +
      (O.modulo === '4' ? teF('Clasificación según el algoritmo de tu manual', teSel('ados.m4', [['', '—'], ['autismo', 'Autismo'], ['espectro', 'Espectro autista'], ['no', 'No espectro']], true)) + teF('Algoritmo del Módulo 4 usado', teSel('ados.m4alg', [['', '—'], ['original', 'Original'], ['revisado', 'Revisado (Hus y Lord, 2014)']])) : '') +
      teF('SA · Afectación social', teIn('ados.sa', 'number')) + teF('CRR · Comportamiento restringido y repetitivo', teIn('ados.crr', 'number')) + teF('CSS (1 a 10)', teIn('ados.css', 'number')) : '') + '</div>' +
    (r.completo ? '<div class="ru-al ' + (r.pos ? 'amarillo' : 'info') + '" style="margin-top:8px">' + ruEsc(r.txt) + '</div>' : '') +
    (O.modulo === '4' ? '<p class="ru-mini" style="margin-top:6px">Módulo 4 en adultos: descarta psicosis antes de interpretarlo (30 % de falsos positivos en adultos con psicosis).</p>' : '') +
    '<div class="ru-form" style="margin-top:8px">' + teF('Conductas observadas (ejemplos por código > 0)', teTA('ados.obs', 80), true) + teF('Lo que pudo afectar la observación ese día', teTA('ados.afecto', 40), true) + '</div>');
  if (O.aplicado === 'no') h += teSec('Observación sustituta (sin ADOS-2)', '<p class="ru-mini">CARS-2 ST: menores de 6 o CI bajo; HF: fluidos de 6 o más con CI > 80. Siempre con observación propia. Otros: BOSA, STAT (2 a 3 años), MIGDAS-2.</p><div class="ru-form">' +
    teF('Forma CARS-2', teSel('ados.cars_forma', [['', '—'], ['st', 'ST (estándar)'], ['hf', 'HF (alto funcionamiento)']], true)) + teF('Puntaje CARS-2', teIn('ados.cars', 'number')) +
    teF('Otra observación estructurada', teIn('ados.sust_inst')) + teF('Resultado de la observación', teSel('ados.sust', [['', '—'], ['pos', 'Compatible con autismo'], ['neg', 'No compatible']], true)) + '</div>' +
    (c ? '<div class="ru-al info" style="margin-top:8px">' + ruEsc(c.txt) + '</div>' : '') + '<p class="ru-mini" style="margin-top:6px">Sin ADOS-2 ni ADI-R: decláralo al principio del informe y sube el estándar de evidencia.</p>');
  return h;
}
/* 5 · Complementaria */
function teVComp() {
  var c = RU.caso, srs = ruEscalasDe(c, 'SRS-2').concat(ruEscalasDe(c, 'ASRS'));
  var h = teSec('Evaluación complementaria (no es opcional)', '<p class="ru-mini">Sin cognición, lenguaje y conducta adaptativa no se puede aplicar el criterio E.</p><div class="ru-chips" style="margin-bottom:8px">' + teDatosCompletos().map(function (x) { return '<span class="ru-chip ' + (x[1] ? 'up' : 'down') + '">' + x[0] + (x[1] ? ' ✓' : ' ✗') + '</span>'; }).join('') + '</div><div class="ru-form">' +
    teF('Cognición (de la Ruta o medida no verbal)', teIn('comp.cognicion'), true) + teF('Lenguaje: nivel estructural y pragmático', teTA('comp.lenguaje', 50), true) + teF('Conducta adaptativa (Vineland-3 o ABAS-3)', teIn('comp.adaptativa'), true) +
    teF('Perfil sensorial', teIn('comp.sensorial'), true) + teF('Comorbilidad y diferencial (SNAP-IV, ansiedad, ánimo)', teTA('comp.comor', 40), true) + '</div>');
  h += teSec('Segundo contexto', (srs.length ? '<p class="ru-mini">En la Ruta: ' + srs.map(function (e) { return ruEsc(e.Instrumento + ' ' + String(e.Informante || '').toLowerCase() + ': T ' + (e.Resultado && e.Resultado.t)); }).join(' · ') + ' (T ≥ 60 elevada)</p>' : '<p class="ru-mini">Aún no hay SRS-2 ni ASRS en la Ruta (pestaña Escalas).</p>') +
    '<div class="ru-form">' + teF('Fuente', teSel('comp.segundo_fte', [['', '—'], ['escuela', 'Escuela (maestra, observación en aula o recreo)'], ['pares', 'Observación con pares'], ['video', 'Video doméstico'], ['otro', 'Otro cuidador']])) + teF('Resultado', teSel('comp.segundo', [['', '— (usar escalas)'], ['pos', 'Compatible'], ['neg', 'No compatible']], true)) + teF('Qué se vio', teTA('comp.segundo_txt', 40), true) + '</div>');
  return h;
}
/* 6 · Gabinete */
function teVGabinete() {
  var G = teObj('gabinete'); G.crit = G.crit || {}; G.dif = G.dif || {}; G.fid = G.fid || {};
  var o = teObs(), hh = teHist(), s2 = teSegundo(), q = teCuadrante(), cr = teCrit(), cod = teCodigo(), dc = teDatosCompletos(), sup = teSupervision();
  var pasos = [
    ['1. ¿Datos completos? (cognición, lenguaje, conducta adaptativa)', dc.slice(0, 3).every(function (x) { return x[1]; })],
    ['2. ¿Audición documentada?', dc[3][1]],
    ['3. Qué dice cada fuente, por separado', !!(o && hh)],
    ['4. ¿Convergen? (cuadrantes)', !!q],
    ['5. DSM-5-TR criterio por criterio', cr.A + cr.B > 0],
    ['6. Al menos dos alternativas consideradas y descartadas', TE_IMIT.filter(function (x) { return (G.dif[x[0]] || {}).est === 'descartado'; }).length >= 2],
    ['7. Comorbilidad revisada', (G.comor || []).length > 0 || G.sincomor === true]
  ];
  var h = teSec('Algoritmo en siete pasos', pasos.map(function (p) { return '<div>' + (p[1] ? '✅' : '⬜') + ' ' + ruEsc(p[0]) + '</div>'; }).join('') +
    '<div class="ru-form" style="margin-top:8px">' + teF('Tres líneas, sin interpretar: qué dijo cada fuente', '<div class="ru-mini">Observación: ' + ruEsc(o ? o.txt : 'pendiente') + '<br>Historia: ' + ruEsc(hh ? hh.txt : 'pendiente') + '<br>Segundo contexto: ' + ruEsc(s2 ? s2.txt : 'pendiente') + '</div>', true) + '</div>' +
    (q ? '<div class="ru-al ' + (q.k === 1 ? 'amarillo' : 'info') + '" style="margin-top:8px"><b>Cuadrante ' + ruEsc(q.txt) + '.</b> ' + ruEsc(q.hacer) + '</div>' : ''));
  h += teSec('Criterio por criterio (DSM-5-TR)', '<table class="ru-tbl"><thead><tr><th>Criterio</th><th>De dónde sale la evidencia</th><th>¿Cumple?</th><th>Evidencia (fuente y ejemplo)</th></tr></thead><tbody>' +
    TE_DSM.map(function (x) { return '<tr><td><b>' + ruEsc(x[1]) + '</b></td><td class="ru-mini">' + ruEsc(x[2]) + '</td><td>' + teSel('gabinete.crit.' + x[0] + '.est', [['', '—'], ['si', 'Sí'], ['no', 'No'], ['duda', 'En duda']], true) + '</td><td>' + teTA('gabinete.crit.' + x[0] + '.ev', 36) + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<div class="ru-al ' + (cr.cumple ? 'amarillo' : 'info') + '" style="margin-top:8px">A: ' + cr.A + ' de 3 · B: ' + cr.B + ' de 4 (se requieren 2) · C, D y E: ' + (cr.CDE ? 'sí' : 'falta') + '. ' + (cr.cumple ? '<b>Cumple criterios de TEA.</b>' : cr.pragm ? 'A completo sin B: evalúa trastorno de la comunicación social (pragmático); investiga el B de la infancia.' : 'No cumple todavía.') + '</div>' +
    '<p class="ru-mini" style="margin-top:6px">B2, B3 y B4 casi no se ven en el ADOS-2: viven en la entrevista y el perfil sensorial. El criterio E exige una comparación con la edad mental, no un número.</p>');
  h += teSec('Especificadores, niveles y códigos', '<div class="ru-form">' +
    teF('Discapacidad intelectual acompañante', teSel('gabinete.esp_di', [['', '—'], ['sin', 'Sin'], ['con', 'Con']], true)) + (G.esp_di === 'con' ? teF('Gravedad de la DI', teSel('gabinete.di_grav', [['', '—'], ['leve', 'Leve'], ['moderada', 'Moderada'], ['grave', 'Grave'], ['profunda', 'Profunda']], true)) : '') +
    teF('Deterioro del lenguaje acompañante', teSel('gabinete.esp_len', [['', '—'], ['sin', 'Sin (deterioro leve o nulo)'], ['con', 'Con lenguaje funcional deteriorado'], ['ausente', 'Ausencia o casi ausencia de lenguaje funcional']], true)) +
    teF('Afección médica, genética o factor ambiental', teIn('gabinete.esp_med')) + teF('Otro trastorno del neurodesarrollo, mental o del comportamiento', teIn('gabinete.esp_otro')) + teF('', teChk('gabinete.catatonia', 'Con catatonía (F06.1 adicional)')) +
    teF('Nivel de apoyo · A (comunicación social)', teSel('gabinete.nsc', [['', '—'], ['1', '1 · Requiere apoyo'], ['2', '2 · Apoyo sustancial'], ['3', '3 · Apoyo muy sustancial']])) + teF('Nivel de apoyo · B (conductas restringidas)', teSel('gabinete.nrr', [['', '—'], ['1', '1 · Requiere apoyo'], ['2', '2 · Apoyo sustancial'], ['3', '3 · Apoyo muy sustancial']])) + '</div>' +
    '<p class="ru-mini" style="margin-top:6px">Dos niveles por separado, con fecha («gravedad actual»); nunca la CSS como nivel. Códigos: <b>DSM-5-TR ' + cod.dsm + ' · CIE-10 ' + cod.cie10 + ' · CIE-11 ' + cod.cie11 + '</b> (confirma el subcódigo en el navegador vigente de la OMS).</p>');
  h += teSec('Diferencial: los ocho imitadores', '<table class="ru-tbl"><thead><tr><th>Imitador</th><th>Qué lo distingue</th><th>Estado</th><th>Cómo se decidió</th></tr></thead><tbody>' +
    TE_IMIT.map(function (x) { return '<tr><td><b>' + ruEsc(x[1]) + '</b></td><td class="ru-mini">' + ruEsc(x[2]) + '</td><td>' + teSel('gabinete.dif.' + x[0] + '.est', [['', '—'], ['descartado', 'Descartado'], ['coexiste', 'Coexiste'], ['explica', 'Lo explica mejor'], ['pendiente', 'Pendiente']], true) + '</td><td>' + teIn('gabinete.dif.' + x[0] + '.como') + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<p class="ru-mini" style="margin-top:6px">Tres preguntas en voz alta: ¿hay un «antes»? (trauma, psicosis, epilepsia, regresión) · ¿falla el instrumento o la intención? (lenguaje y audición si es instrumento) · ¿la conducta corresponde a su edad mental? (DI si sí). Y una cuarta: ¿qué más hay?</p>');
  h += teSec('Comorbilidad', teChecks('gabinete.comor', TE_COMOR, true) + '<div style="margin-top:6px">' + teChk('gabinete.sincomor', 'Revisada: sin comorbilidad por ahora', true) + '</div>');
  h += teSec('Conclusión e impresión diagnóstica', '<div class="ru-form">' + teF('Conclusión', teSel('gabinete.conclusion', [['', '—'], ['tea', 'Cumple criterios de TEA'], ['provisional', 'Provisional (no se puede concluir del todo)'], ['pragmatico', 'Trastorno de la comunicación social (pragmático)'], ['no', 'No hay autismo']], true)) + '</div>' +
    '<div class="ru-form" style="margin-top:8px">' + teF('1. Diagnóstico con códigos, especificadores y niveles', teTA('gabinete.i1', 60), true) + teF('2. En qué se sostiene (tres fuentes)', teTA('gabinete.i2', 80), true) + teF('3. Qué se descartó y cómo', teTA('gabinete.i3', 50), true) + teF('4. Limitaciones', teTA('gabinete.i4', 40), true) + teF('5. Qué sigue', teTA('gabinete.i5', 40), true) + '</div>',
    '<button class="ru-btn sm pri" onclick="teGenerarImpresion()">✨ Generar borrador</button><button class="ru-btn sm" onclick="teEnviarS6()">→ Enviar al gabinete de la Ruta</button><button class="ru-btn sm" onclick="teEnviarInforme()">→ Insertar en el informe</button>');
  h += teSec('Fidelidad: las ocho preguntas de autocontrol', '<table class="ru-tbl"><tbody>' + TE_FIDEL.map(function (f, i) { return '<tr><td>' + (i + 1) + '. ' + ruEsc(f) + '</td><td style="width:130px">' + teSel('gabinete.fid.' + i, RU_SINO, true) + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<div style="margin-top:6px">' + teChk('gabinete.forzando', 'Siento que estoy forzando la conclusión', true) + '</div>' +
    (sup.length ? '<div class="ru-al amarillo" style="margin-top:8px"><b>Este caso va a supervisión:</b> ' + sup.map(ruEsc).join('; ') + '.</div>' : '<p class="ru-mini" style="margin-top:6px">Sin motivos de supervisión obligatoria por ahora.</p>'));
  return h;
}
function teGenerarImpresion() {
  var G = teObj('gabinete'), cr = teCrit(), cod = teCodigo(), o = teObs(), hh = teHist(), s2 = teSegundo(), C = teObj('comp'), R = teObj('ruta');
  if (['i1', 'i2', 'i3', 'i4', 'i5'].some(function (k) { return G[k]; }) && !confirm('¿Reemplazar el texto actual con un borrador nuevo?')) return;
  var esp = [G.esp_di === 'con' ? 'con discapacidad intelectual acompañante' + (G.di_grav ? ' ' + G.di_grav : '') : G.esp_di === 'sin' ? 'sin discapacidad intelectual acompañante' : '[con/sin DI]',
    G.esp_len === 'sin' ? 'sin deterioro del lenguaje acompañante' : G.esp_len === 'con' ? 'con deterioro del lenguaje acompañante' : G.esp_len === 'ausente' ? 'con ausencia de lenguaje funcional' : '[con/sin deterioro del lenguaje]',
    G.esp_med ? 'asociado a ' + G.esp_med : 'no asociado a una afección médica o genética conocida', G.esp_otro ? 'asociado a ' + G.esp_otro : (function () { var co = TE_IMIT.filter(function (x) { return ((G.dif || {})[x[0]] || {}).est === 'coexiste'; }).map(function (x) { return x[1]; }).concat(TE_COMOR.filter(function (x) { return ruHas(G.comor, x[0]); }).map(function (x) { return x[1].replace(/\s*\(.*\)/, ''); })).filter(function (x, i, arr) { return arr.indexOf(x) === i; }); return co.length ? 'asociado a ' + co.join(', ') : 'no asociado a otro trastorno del neurodesarrollo, mental o del comportamiento'; })()];
  var niv = (G.nsc ? 'nivel ' + G.nsc + ' de apoyo en comunicación social' : '[nivel A]') + ' y ' + (G.nrr ? 'nivel ' + G.nrr + ' en conductas restringidas y repetitivas' : '[nivel B]') + ' (gravedad actual, ' + ruHoy() + ')';
  if (G.conclusion === 'tea') G.i1 = 'Cumple criterios de trastorno del espectro autista (DSM-5-TR ' + cod.dsm + '; CIE-10 ' + cod.cie10 + '; CIE-11 ' + cod.cie11 + '), ' + esp.join(', ') + '; ' + niv + (G.catatonia ? '; con catatonía (F06.1)' : '') + '.';
  else if (G.conclusion === 'provisional') G.i1 = 'Los hallazgos son compatibles con trastorno del espectro autista, con carácter provisional. [Qué falta para confirmarlo.]';
  else if (G.conclusion === 'pragmatico') G.i1 = 'Los hallazgos son compatibles con trastorno de la comunicación social (pragmático) (F80.82): hay déficits en la comunicación social sin conductas restringidas y repetitivas actuales ni históricas.';
  else if (G.conclusion === 'no') G.i1 = 'Los hallazgos no son compatibles con un trastorno del espectro autista. Las dificultades que motivaron la consulta se explican por: [qué sí se encontró].';
  else G.i1 = 'Los hallazgos actuales no permiten confirmar ni descartar el diagnóstico de autismo.';
  var crit = TE_DSM.filter(function (x) { return ((G.crit || {})[x[0]] || {}).est === 'si'; }).map(function (x) { var ev = ((G.crit || {})[x[0]] || {}).ev; return x[1].replace(/^\w+\s/, '').toLowerCase() + (ev ? ' (' + ev + ')' : ''); });
  G.i2 = 'Observación directa: ' + (o ? o.txt : '[pendiente]') + '. Historia del desarrollo: ' + (hh ? hh.txt : '[pendiente]') + '. Segundo contexto: ' + (s2 ? s2.txt : '[pendiente]') + '. ' +
    (crit.length ? 'Se documentan: ' + crit.join('; ') + '. ' : '') + (C.cognicion ? 'Cognición: ' + C.cognicion + '. ' : '') + (C.adaptativa ? 'Conducta adaptativa: ' + C.adaptativa + '.' : '');
  var desc = TE_IMIT.filter(function (x) { return (G.dif[x[0]] || {}).est === 'descartado'; }).map(function (x) { return x[1].toLowerCase() + ((G.dif[x[0]] || {}).como ? ' (' + G.dif[x[0]].como + ')' : ''); });
  var coex = TE_IMIT.filter(function (x) { return (G.dif[x[0]] || {}).est === 'coexiste'; }).map(function (x) { return x[1]; });
  G.i3 = (desc.length ? 'Se consideraron y se descartaron: ' + desc.join('; ') + '.' : '[Nombrar al menos dos alternativas consideradas y descartadas.]') + (coex.length ? ' Coexiste: ' + coex.join(', ') + '.' : '');
  var lim = [];
  if (teAdos().aplicado === false && teAdir().aplicado === false) lim.push('no se aplicaron ADOS-2 ni ADI-R; se usaron ' + [teObj('ados').cars ? 'CARS-2' : '', teObj('ados').sust_inst, teObj('adir').sust_inst].filter(Boolean).join(', ') + ', lo que reduce la comparabilidad');
  if (((R.p2 || {}).audicion || {}).est !== 'ok') lim.push('no hay audición documentada');
  if (!s2) lim.push('no se obtuvo información de un segundo contexto');
  G.i4 = lim.length ? 'Limitaciones: ' + lim.join('; ') + '.' : 'Sin limitaciones relevantes.';
  G.i5 = G.conclusion === 'provisional' ? 'Reevaluar en 6 a 12 meses, obteniendo además [lo que falta]. Mientras tanto se inician apoyos, que no dependen del diagnóstico final.' : 'Derivaciones médicas (pestaña 7), intervenciones, ajustes escolares y seguimiento. Los niveles de apoyo se revisan en cada reevaluación.';
  TE.sucias.gabinete = true; ruSucio(); teRepintar(); ruToast('Borrador generado: revísalo antes de usarlo', 'info');
}
function teEnviarS6() {
  var G = teObj('gabinete'), d6 = ruDatos('S6'), c = G.crit || {};
  TE_DSM.forEach(function (x) { d6['tea_' + x[0]] = (c[x[0]] || {}).est === 'si'; });
  if (G.nsc) d6.tea_nsc = G.nsc; if (G.nrr) d6.tea_nrr = G.nrr;
  var esp = []; if (G.esp_di === 'con') esp.push('condi'); if (G.esp_di === 'sin') esp.push('sindi'); if (G.esp_len === 'con' || G.esp_len === 'ausente') esp.push('conleng'); if (G.esp_len === 'sin') esp.push('sinleng'); if (G.esp_med || G.esp_otro) esp.push('asoc');
  d6.tea_esp = esp;
  d6.ver_H6 = { tea: 'Confirmada', no: 'Descartada', pragmatico: 'Descartada', provisional: 'Provisional' }[G.conclusion] || d6.ver_H6 || '';
  if (G.i2) d6.ap_H6 = String(G.i2).substring(0, 1500); if (G.i3) d6.co_H6 = String(G.i3).substring(0, 1500);
  var ses = RU.caso.Sesiones.S6 || { Estado: 'PENDIENTE' };
  ruApi('ruta_guardarSesion', [RU.caso.CasoID, 'S6', d6, ses.Estado === 'PENDIENTE' ? 'EN_CURSO' : ses.Estado, ses.FechaPlan || ''], function () {
    if (ses.Estado === 'PENDIENTE') ses.Estado = 'EN_CURSO'; RU.caso.Sesiones.S6 = Object.assign(ses, { Datos: d6 });
    ruToast('Enviado al gabinete de la Ruta: criterios A-E, niveles, especificadores y veredicto de H6');
  });
}
function teEnviarInforme() {
  var G = TE.d.gabinete || {}; if (!G.i1) { ruToast('Primero genera o escribe la impresión diagnóstica', 'error'); return; }
  var c = RU.caso; c.Diagnostico = c.Diagnostico || {}; c.Diagnostico.informe = c.Diagnostico.informe || {};
  var actual = c.Diagnostico.informe['8'] || '';
  if (actual.indexOf('Respecto al autismo.') !== -1 && !confirm('El apartado 8 ya tiene un bloque de autismo. ¿Agregar otro?')) return;
  c.Diagnostico.informe['8'] = (actual ? actual + '\n\n' : '') + 'Respecto al autismo. ' + [G.i1, G.i2, G.i3, G.i4, G.i5].filter(Boolean).join('\n\n');
  ruApi('ruta_actualizarCaso', [c.CasoID, { Diagnostico: c.Diagnostico }], function () { ruToast('Agregado al apartado 8 del informe'); });
}
/* 7 · Riesgo */
function teVRiesgo() {
  var h = teSec('Las cinco señales que cambian el plan', '<p class="ru-mini" style="margin-bottom:6px">Cuando aparece un riesgo, se atiende primero y la evaluación espera.</p><table class="ru-tbl"><thead><tr><th>Señal</th><th>Qué hacer</th><th>¿Presente?</th></tr></thead><tbody>' +
    TE_RIESGO.map(function (s) { return '<tr><td>' + ruEsc(s[1]) + '</td><td class="ru-mini">' + ruEsc(s[2]) + '</td><td>' + teSel('riesgo.sen.' + s[0], RU_SINO, true) + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<div class="ru-form" style="margin-top:8px">' + teF('Registro (fecha, qué se observó, qué se hizo, a quién se avisó)', teTA('riesgo.registro', 60), true) + '</div>');
  h += teSec('Derivaciones que acompañan al diagnóstico', '<p class="ru-mini" style="margin-bottom:6px">Una derivación útil dice qué se observó y qué se le pregunta al colega.</p><table class="ru-tbl"><thead><tr><th>A dónde</th><th>Cuándo</th><th>¿Se deriva?</th><th>Pregunta explícita para el colega</th></tr></thead><tbody>' +
    TE_DERIV.map(function (d) { return '<tr><td><b>' + ruEsc(d[1]) + '</b></td><td class="ru-mini">' + ruEsc(d[2]) + '</td><td>' + teSel('riesgo.der.' + d[0] + '.si', RU_SINO) + '</td><td>' + teIn('riesgo.der.' + d[0] + '.pregunta') + '</td></tr>'; }).join('') + '</tbody></table>',
    '<button class="ru-btn sm pri" onclick="teImprimirDeriv()">🖨 Cartas de derivación</button>');
  return h;
}
function teImprimirDeriv() {
  var D = (TE.d.riesgo || {}).der || {}, sel = TE_DERIV.filter(function (d) { return (D[d[0]] || {}).si === 'si'; });
  if (!sel.length) { ruToast('Marca al menos una derivación', 'error'); return; }
  var G = TE.d.gabinete || {};
  ruImprimir('Derivaciones · ' + ruNombre(), sel.map(function (d) { return '<h1>Derivación a ' + ruEsc(d[1]) + '</h1><p class="m">' + ruEsc(ruNombre()) + ' · ' + ruEsc(ruEdadTxt(RU.caso)) + ' · ' + ruEsc(ruHoy()) + '</p><p>' + ruEsc(G.i1 || 'En evaluación por posible trastorno del espectro autista.') + '</p><h2>Pregunta</h2><p>' + ruEsc((D[d[0]] || {}).pregunta || '[pregunta explícita]') + '</p><p style="margin-top:40px">______________________<br>Firma y cédula</p><div style="page-break-after:always"></div>'; }).join(''));
}
/* 8 · Devolución */
function teVDevolucion() {
  var V = teObj('devolucion'), G = teObj('gabinete');
  var h = teSec('Preparación y guion EPICEE', '<div class="ru-form">' + teF('El diagnóstico en una línea', teIn('devolucion.f1'), true) + teF('Lo que significa en una línea', teIn('devolucion.f2'), true) + teF('Lo primero que hay que hacer', teIn('devolucion.f3'), true) +
    [['E', 'Entorno privado, sin prisa, ambos padres'], ['P', 'Percepción: «¿Qué han pensado ustedes? ¿Qué les han dicho?»'], ['I', 'Invitación: «¿Voy al punto o les explico cómo llegué?»'], ['C', 'Conocimiento: la frase diagnóstica, sin tecnicismos'], ['Em', 'Emociones: silencio, validar'], ['Es', 'Estrategia: tres acciones con nombre y plazo']].map(function (x) { return teF(x[0] + ' · ' + x[1], teTA('devolucion.ep_' + x[0], 36), true); }).join('') + '</div>' +
    '<div class="ru-guion" style="margin-top:10px">' + (G.conclusion === 'no' ? '«Lo que encontramos no es autismo. Lo que sí encontramos es [qué hay]. Hicieron bien en traerlo; esto es lo que conviene hacer…»' : G.conclusion === 'provisional' ? '«Hay señales que apuntan al autismo, pero todavía no puedo afirmarlo con la seguridad que ustedes merecen. Lo que falta es […]. Mientras tanto, empezamos con estos apoyos, que le sirven de cualquier forma.»' : '«Lo que encontramos es que ' + ruEsc(ruPrimerNombre()) + ' es autista: su cerebro procesa la comunicación social y los cambios de una forma distinta. No es algo que ustedes causaron y no es algo que se quite; lo que hacemos es quitar los obstáculos.»') + '</div>');
  h += teSec('Las seis preguntas que siempre aparecen', TE_PREGUNTAS.map(function (q, i) { return '<div style="margin-bottom:10px"><b>' + (i + 1) + '. «' + ruEsc(q[0]) + '»</b><div class="ru-guion" style="margin:4px 0">' + ruEsc(q[1]) + '</div></div>'; }).join(''));
  h += teSec('Decírselo a la persona evaluada', '<div class="ru-form">' + teF('Qué le voy a decir, adaptado a su edad', teTA('devolucion.persona', 50, 'Tu cerebro funciona de una forma especial: hay cosas que se te dan muy bien y otras, como entender lo que la gente quiere decir sin decirlo, que cuestan más. Eso tiene nombre: autismo.'), true) + '</div>');
  h += teSec('Documento para la escuela', '<p class="ru-mini" style="margin-bottom:6px">Una o dos páginas en el lenguaje de la SEP: qué tiene (una línea, sin puntuaciones), qué hace bien, barreras para el aprendizaje y la participación, ajustes razonables (cinco como máximo) y contacto.</p><table class="ru-tbl"><thead><tr><th></th><th>Lo que se ve</th><th>Ajuste</th></tr></thead><tbody>' +
    TE_AJUSTES.map(function (a, i) { return '<tr><td><input type="checkbox" data-e="devolucion.aj" data-ev="' + i + '"' + (ruHas(V.aj, String(i)) ? ' checked' : '') + '></td><td>' + ruEsc(a[0]) + '</td><td>' + ruEsc(a[2]) + '</td></tr>'; }).join('') + '</tbody></table>',
    '<button class="ru-btn sm pri" onclick="teAjustesS8()">→ Agregar a la sesión de escuela</button>');
  h += teSec('Cierre', teChecks('devolucion.cierre', [['informe', 'Informe entregado'], ['hoja', 'Hoja de un lado con lo esencial'], ['deriv', 'Cartas de derivación'], ['cita', 'Cita de seguimiento']]) + '<div class="ru-form" style="margin-top:8px">' + teF('Fecha de reevaluación', teIn('devolucion.reeval', 'date')) + '</div>');
  return h;
}
function teAjustesS8() {
  var V = TE.d.devolucion || {}, sel = (V.aj || []).map(Number); if (!sel.length) { ruToast('Marca al menos un ajuste', 'error'); return; }
  if (sel.length > 5 && !confirm('El manual recomienda cinco ajustes como máximo. ¿Agregar los ' + sel.length + '?')) return;
  var d8 = ruDatos('S8'); d8.ajustes = d8.ajustes || []; var n = 0;
  sel.forEach(function (i) { var a = TE_AJUSTES[i]; if (!d8.ajustes.some(function (x) { return x.ajuste === a[2]; })) { d8.ajustes.push({ ve: a[0], barrera: a[1], ajuste: a[2], quien: 'Maestra de grupo, desde la próxima semana' }); n++; } });
  var ses = RU.caso.Sesiones.S8 || { Estado: 'PENDIENTE' };
  ruApi('ruta_guardarSesion', [RU.caso.CasoID, 'S8', d8, ses.Estado === 'PENDIENTE' ? 'EN_CURSO' : ses.Estado, ses.FechaPlan || ''], function () { if (ses.Estado === 'PENDIENTE') ses.Estado = 'EN_CURSO'; RU.caso.Sesiones.S8 = Object.assign(ses, { Datos: d8 }); ruToast(n + ' ajuste(s) agregados a la sesión de escuela'); });
}

/* 9 · Seguimiento */
var TE_NIV = [['', '—'], ['1', '1'], ['2', '2'], ['3', '3']];
function teVSeguimiento() {
  var S = teObj('seguimiento'); S.visitas = S.visitas || [];
  var V = S.visitas, ini = V[0] || {}, ult = V[V.length - 1] || {};
  function cmp(k, menorMejor) { var a = ruNum(ini[k]), b = ruNum(ult[k]); if (a === null || b === null || V.length < 2) return '—'; var d = b - a; return (d > 0 ? '+' : '') + d + (d === 0 ? '' : ((menorMejor ? d < 0 : d > 0) ? ' (mejora)' : ' (empeora)')); }
  var h = teSec('Seguimiento: misma medida, mismo informante', '<p class="ru-mini">Se compara con la línea base. La CSS del ADOS-2 compara gravedad entre evaluaciones; los niveles de apoyo son «gravedad actual» y se actualizan con fecha. Reevaluación formal: 12 a 24 meses, o antes si fue provisional o menor de 4 años.</p>' +
    (V.length >= 2 ? '<div class="ru-chips" style="margin-bottom:8px"><span class="ru-chip">SRS-2 T: ' + ruEsc(cmp('srs', true)) + '</span><span class="ru-chip">CSS ADOS-2: ' + ruEsc(cmp('css', true)) + '</span><span class="ru-chip">Vineland ABC: ' + ruEsc(cmp('abc', false)) + '</span></div>' : '') +
    (V.length ? V.map(function (x, i) {
      var p = 'seguimiento.visitas.' + i + '.';
      return '<div class="ru-sec"><h4><span>' + (i === 0 ? 'Línea base' : 'Visita ' + i) + (x.fecha ? ' · ' + ruEsc(x.fecha) : '') + '</span><button class="ru-btn sm warn" onclick="teQuitarVisita(' + i + ')">✕</button></h4><div class="ru-body"><div class="ru-form">' +
        teF('Fecha', teIn(p + 'fecha', 'date')) + teF('SRS-2 T (mismo informante)', teIn(p + 'srs', 'number')) + teF('CSS ADOS-2', teIn(p + 'css', 'number')) + teF('Vineland ABC', teIn(p + 'abc', 'number')) +
        teF('Nivel de apoyo A', teSel(p + 'na', TE_NIV)) + teF('Nivel de apoyo B', teSel(p + 'nb', TE_NIV)) +
        teF('Intervenciones activas (lenguaje, TO, conductual, social, escuela)', teTA(p + 'interv', 40), true) + teF('Avances y dificultades', teTA(p + 'avances', 50), true) + teF('Próxima cita', teIn(p + 'proxima', 'date')) + '</div></div></div>';
    }).join('') : '<p class="ru-mini">Sin visitas. La primera es la línea base: usa los resultados de la evaluación.</p>'),
    '<button class="ru-btn sm pri" onclick="teNuevaVisita()">＋ Visita</button><button class="ru-btn sm" onclick="teImprimirSeguimiento()">🖨 Imprimir</button>');
  return h;
}
function teNuevaVisita() {
  var S = teObj('seguimiento'); S.visitas = S.visitas || [];
  var v = { fecha: ruHoy() };
  if (!S.visitas.length) { var c = RU.caso, srs = ruEscalasDe(c, 'SRS-2')[0], vin = ruEscalasDe(c, 'Vineland-3')[0], G = TE.d.gabinete || {}; if (srs) v.srs = ruNum((srs.Resultado || {}).t); if (vin) v.abc = ruNum((vin.Resultado || {}).abc); if (TE.d.ados && TE.d.ados.css !== undefined) v.css = TE.d.ados.css; v.na = G.nsc || ''; v.nb = G.nrr || ''; }
  else { var u = S.visitas[S.visitas.length - 1]; v.na = u.na; v.nb = u.nb; v.interv = u.interv; }
  S.visitas.push(v); TE.sucias.seguimiento = true; ruSucio(); teRepintar();
}
function teQuitarVisita(i) { if (!confirm('¿Quitar esta visita?')) return; teObj('seguimiento').visitas.splice(i, 1); TE.sucias.seguimiento = true; ruSucio(); teRepintar(); }
function teImprimirSeguimiento() {
  var V = (TE.d.seguimiento || {}).visitas || []; if (!V.length) { ruToast('Sin visitas que imprimir', 'error'); return; }
  ruImprimir('Seguimiento TEA · ' + ruNombre(), '<h1>Seguimiento · autismo</h1><p class="m">' + ruEsc(ruNombre()) + ' · ' + ruEsc(ruEdadTxt(RU.caso)) + '</p>' + ruTablaHtml(['Fecha', 'SRS-2 T', 'CSS', 'Vineland', 'Nivel A', 'Nivel B', 'Intervenciones', 'Avances'], V.map(function (x) { return [x.fecha, x.srs, x.css, x.abc, x.na, x.nb, x.interv, x.avances].map(function (y) { return y === undefined ? '' : String(y); }); })));
}

/* Tablero «TEA · casos» */
var TE_RES = null;
function teIrTablero() {
  TE.irTablero = true; goToView('ruta');
  document.querySelectorAll('.nav-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === 'tea'); });
  setTimeout(function () { if (TE_RES && !TE_RES.length) ruToast('Aún no hay casos con datos en el módulo TEA. Ábrelo desde la pestaña 🧩 TEA dentro de un caso.', 'info'); }, 2500);
}
(function () {
  if (typeof ruCargarCasos !== 'function') return;
  function boton() {
    var ref = document.querySelector('.nav-btn[data-view="tdah"]') || document.querySelector('.nav-btn[data-view="ruta"]');
    if (!ref || document.querySelector('.nav-btn[data-view="tea"]')) return;
    ref.insertAdjacentHTML('afterend', '<button class="nav-btn" data-view="tea" title="Casos con módulo TEA, qué les falta y su seguimiento" onclick="teIrTablero()"><span class="icon">🧩</span> TEA · casos</button>');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boton); else boton();
  var baseCargar = ruCargarCasos;
  ruCargarCasos = function () { TE_RES = null; baseCargar.apply(this, arguments); ruApi('mod_resumen', ['TEA'], function (r) { TE_RES = r.casos || []; ruPintarTablero(); }); };
  var baseTablero = ruPintarTablero;
  ruPintarTablero = function () {
    baseTablero.apply(this, arguments);
    var R = TE_RES; if (!R || !R.length) return;
    var hoy = ruHoy(), CON = { tea: 'TEA', no: 'No hay autismo', pragmatico: 'Pragmático', provisional: 'Provisional' };
    var filas = R.slice().sort(function (a, b) { return String(a.proxima || '9').localeCompare(String(b.proxima || '9')); });
    var html = '<div class="ru-sec" id="te-tablero"><h4><span>TEA · casos</span><span class="ru-actions"><button class="ru-btn sm" onclick="ruImprimirTablero(\'te-tablero\',\'TEA · casos\')">🖨 Imprimir</button></span></h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Paciente</th><th>Conclusión</th><th>Cuadrante</th><th>Le falta</th><th>Última visita</th><th>Próxima</th></tr></thead><tbody>' +
      filas.map(function (x) {
        var r = x.res || {}, venc = x.proxima && x.proxima < hoy;
        return '<tr style="cursor:pointer" onclick="ruAbrirCaso(\'' + ruEsc(x.CasoID) + '\',\'TEA\')"><td>' + ruEsc(x.Nombre) + (r.sup ? ' <span class="ru-chip eq">supervisión</span>' : '') + '</td><td>' + ruEsc(CON[x.conclusion] || 'En evaluación') + '</td><td>' + ruEsc(r.cuadrante || '—') + '</td><td class="ru-mini">' + ruEsc((r.falta || []).join(', ') || '—') + '</td><td>' + ruEsc(x.ultima || '—') + '</td><td' + (venc ? ' style="color:#a33;font-weight:600"' : '') + '>' + ruEsc(x.proxima || '—') + (venc ? ' (vencida)' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
    var cont = document.getElementById('ru-lista-body'); if (!cont) return;
    var ant = document.getElementById('te-tablero'); if (ant) ant.remove();
    var k = document.getElementById('td-tablero') || cont.querySelector('.ru-kpis');
    if (k) k.insertAdjacentHTML('afterend', html); else cont.insertAdjacentHTML('afterbegin', html);
    if (TE.irTablero) { TE.irTablero = false; var t = document.getElementById('te-tablero'); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
  };
})();

/* =========================================================
   INTEGRACIÓN CON LA RUTA
   ========================================================= */
(function () {
  if (typeof RU_TABS === 'undefined') return;
  var pos = -1; RU_TABS.forEach(function (t, i) { if (t[0] === 'TDAH') pos = i + 1; });
  if (pos === -1) RU_TABS.forEach(function (t, i) { if (t[0] === 'HIP') pos = i; });
  RU_TABS.splice(pos === -1 ? RU_TABS.length : pos, 0, ['TEA', '🧩 TEA']);
  var basePintarTab = ruPintarTab;
  ruPintarTab = function () { if (RU.tab !== 'TEA') return basePintarTab.apply(this, arguments); teCargar(function () { tePintar(); ruMarcarGuardado(); }); };
  var baseGuardar = ruGuardarActual;
  ruGuardarActual = function (cb, silencioso) { if (RU.tab === 'TEA') return teGuardar(cb, silencioso); return baseGuardar.apply(this, arguments); };
  var baseAbrir = ruAbrirCaso;
  ruAbrirCaso = function (casoId) { if (TE.casoId && TE.casoId !== casoId) { TE.casoId = null; TE.d = {}; TE.sucias = {}; TE.sub = 'ruta'; } return baseAbrir.apply(this, arguments); };
  window.RU_MODULOS = (window.RU_MODULOS || []).concat(['TEA ✓']);
})();


/* ===================== DiUI.html ===================== */

/* =========================================================
   MÓDULO 4 · DI / FUNCIONAMIENTO INTELECTUAL LÍMITE
   Manual 6-18 v2 (8.5) y DSM-5-TR: capacidad baja Y déficit adaptativo,
   con inicio en el desarrollo. La gravedad se define por la conducta
   adaptativa, no por el CI. Nunca con un solo CI ni sin escala adaptativa.
   ========================================================= */
var DI_VALIDEZ = [['coop', 'Cooperación y esfuerzo adecuados durante la prueba'], ['lengua', 'La prueba se aplicó en la lengua dominante del niño'], ['sensorial', 'Vista y oído revisados'], ['estado', 'Durmió, comió, sin enfermedad ni medicación que afecte'], ['ansiedad', 'Sin ansiedad o cansancio que bajen el rendimiento'], ['escolar', 'Escolaridad suficiente (sin privación educativa marcada)']];
var DI_DOM = [['con', 'Conceptual', 'Lenguaje, lectura, escritura, matemáticas, razonamiento, memoria, resolver problemas'], ['soc', 'Social', 'Conciencia de lo que otros piensan y sienten, comunicación, amistades, juicio social'], ['pra', 'Práctico', 'Cuidado personal, responsabilidades, dinero, tareas escolares, organización, transporte']];
var DI_GRAV = [
  ['leve', 'Leve', 'Dificultad para aprender lo académico; necesita apoyo para alcanzar lo esperado. Inmadurez social; juicio ingenuo. Autónomo en cuidado personal; apoyo en tareas complejas.'],
  ['moderada', 'Moderada', 'Lo académico avanza lento, nivel elemental. Diferencias marcadas en lo social; amistades posibles. Autonomía en cuidado personal tras enseñanza prolongada.'],
  ['grave', 'Grave', 'Comprensión limitada del lenguaje escrito y de números. Lenguaje simple, del aquí y ahora. Necesita apoyo en todas las actividades de la vida diaria.'],
  ['profunda', 'Profunda', 'Lo conceptual se refiere al mundo físico. Comprensión muy limitada de la comunicación simbólica. Depende de otros en todos los aspectos.']
];
var DI_DIF = [
  ['privacion', 'Privación educativa o escolaridad insuficiente', 'Rendimiento bajo por falta de oportunidad: la conducta adaptativa práctica suele ser mejor que lo académico.'],
  ['sensorial', 'Déficit sensorial (vista, oído)', 'Revisión sensorial antes de interpretar.'],
  ['lenguaje', 'Trastorno del lenguaje', 'El ICV baja mucho más que el IRP; la medida no verbal sale mejor.'],
  ['lengua', 'Segunda lengua o idioma no dominante', 'Medida no verbal y entrevista en su lengua.'],
  ['teap', 'Trastorno específico del aprendizaje', 'Capacidad normal con dificultad específica, no global.'],
  ['tdah', 'TDAH', 'Memoria de trabajo y velocidad bajas con razonamiento conservado.'],
  ['tea', 'TEA acompañante', 'Comunicación social por debajo de su edad mental: se suman los dos.'],
  ['dia', 'Día de mal rendimiento', 'Repetir o completar con otra medida antes de concluir.']
];
var DI_AJUSTES = [
  ['No sigue el ritmo del grupo', 'Contenidos del grado sin ajuste', 'Ajuste curricular por objetivos esenciales, acordado con USAER'],
  ['Se pierde con instrucciones largas', 'Instrucciones abstractas', 'Instrucciones de un paso con modelo concreto y apoyo visual'],
  ['Le cuesta lo abstracto', 'Material solo verbal', 'Material concreto y manipulable; ejemplos de la vida diaria'],
  ['Necesita más práctica', 'Poco tiempo de repaso', 'Práctica repetida y espaciada; menos ejercicios, más veces'],
  ['Evaluación igual que el grupo', 'Formato de evaluación', 'Evaluar sus objetivos ajustados, con opciones y apoyo de lectura'],
  ['Depende en la vida diaria', 'Autonomía no trabajada en la escuela', 'Metas de autonomía en la escuela (material, horario, recados)']
];
var DI_PREG = [
  ['¿Se va a curar?', 'No es una enfermedad que se cure; es una forma de desarrollarse. Lo que sí cambia mucho es lo que logra con los apoyos adecuados: aprende, a otro ritmo y con más ayuda.'],
  ['¿Fue culpa nuestra?', 'No. Lo que ustedes hicieron no lo causó. Vamos a pedir estudios médicos para conocer mejor el origen.'],
  ['¿Puede seguir en escuela regular?', 'En muchos casos sí, con ajustes curriculares y el apoyo de USAER. Lo decidimos según lo que necesite en cada área, no según un número.'],
  ['¿Qué hacemos primero?', 'Dos o tres acciones concretas: estudios médicos, ajustes en la escuela y metas de autonomía en casa.']
];

function diAdapt(M) {
  var A = M.obj('adapt'), dom = DI_DOM.map(function (x) { var v = ruNum(A[x[0]]); return { k: x[0], n: x[1], v: v, def: v !== null && v <= 70 }; });
  var comp = ruNum(A.compuesto), hay = comp !== null || dom.some(function (x) { return x.v !== null; });
  return { hay: hay, comp: comp, dom: dom, deficit: (comp !== null && comp <= 70) || dom.some(function (x) { return x.def; }) };
}
function diCap(M) {
  var c = ruCapacidad(RU.caso), V = M.obj('validez'), nv = ruNum(V.noverbal), v = c.valor !== null ? c.valor : nv;
  var zona = v === null ? '' : v <= 75 ? 'di' : v < 85 ? 'lim' : 'prom';
  var valida = DI_VALIDEZ.every(function (x) { return (V.chk || {})[x[0]] === 'si'; }), dudas = DI_VALIDEZ.filter(function (x) { return (V.chk || {})[x[0]] === 'no'; });
  return { valor: v, etiqueta: c.valor !== null ? c.etiqueta : (nv !== null ? 'Medida no verbal' : ''), zona: zona, valida: valida, dudas: dudas, nv: nv };
}
function diConclusionSug(M) {
  var k = diCap(M), a = diAdapt(M), ini = M.obj('causa').inicio === 'si';
  if (k.valor === null || !a.hay) return { k: '', txt: 'Faltan datos: ' + [k.valor === null ? 'capacidad' : '', !a.hay ? 'conducta adaptativa (obligatoria)' : ''].filter(Boolean).join(' y ') };
  if (k.dudas.length) return { k: 'provisional', txt: 'Hay dudas de validez: concluir como provisional o completar con medida no verbal' };
  if (k.zona === 'di' && a.deficit) return { k: ini ? 'di' : 'provisional', txt: ini ? 'Capacidad en zona de DI y déficit adaptativo: discapacidad intelectual' : 'Capacidad y adaptación bajas: falta documentar el inicio en el desarrollo (C)' };
  if (k.zona === 'di' && !a.deficit) return { k: 'no', txt: 'CI bajo con conducta adaptativa adecuada: no es DI (revisa validez y diferencial)' };
  if (k.zona === 'lim' && a.deficit) return { k: 'di', txt: 'Zona 71 a 84 con déficit adaptativo marcado: puede ser DI considerando el error de medida (65 a 75); decide con juicio clínico' };
  if (k.zona === 'lim') return { k: 'limite', txt: 'Funcionamiento intelectual límite (R41.83): no es un trastorno, pero amerita ajustes' };
  return { k: 'no', txt: 'Capacidad 85 o más: no hay DI' };
}

var DI_MOD = ruModulo({
  clave: 'DI', nombre: 'DI / límite', pestana: '📐 DI', despuesDe: 'TEA', etiqueta: 'DI ✓', manual: 'MANUAL_DI',
  tablero: { nombre: 'DI · casos', icono: '📐', conclusiones: { di: 'Discapacidad intelectual', limite: 'Funcionamiento límite', provisional: 'Provisional', no: 'Sin DI' }, detalle: function (x) { return x.grav ? 'Gravedad ' + x.grav : ''; } },
  titulo: 'Módulo DI / funcionamiento intelectual límite · manual 6-18 (8.5) y DSM-5-TR',
  encabezado: function (M) {
    var k = diCap(M), a = diAdapt(M), s = diConclusionSug(M), d6 = ruD(RU.caso, 'S6'), est = ruHipotesis(RU.caso).estado.H4;
    return '<p class="ru-mini">H4 en la Ruta: <b>' + ruEsc(est || 'sin datos') + '</b>' + (d6.ver_H4 ? ' · veredicto en el gabinete: <b>' + ruEsc(d6.ver_H4) + '</b>' : '') + ' · Edad: ' + ruEsc(ruEdadTxt(RU.caso)) + '. Regla: nunca con un solo CI ni sin escala adaptativa.</p>' +
      '<div class="te-32"><div class="te-32c ' + (k.valor === null ? '' : k.zona === 'prom' ? 'neg' : 'pos') + '"><b>Capacidad</b><span>' + ruEsc(k.valor === null ? 'Pendiente (S2)' : k.etiqueta + ' ' + k.valor + ' · ' + { di: 'zona de DI', lim: 'límite', prom: 'promedio o más' }[k.zona]) + '</span></div>' +
      '<div class="te-32c ' + (!a.hay ? '' : a.deficit ? 'pos' : 'neg') + '"><b>Conducta adaptativa</b><span>' + ruEsc(!a.hay ? 'Pendiente (obligatoria)' : a.deficit ? 'Con déficit' : 'Adecuada') + '</span></div>' +
      '<div class="te-32c ' + (M.obj('causa').inicio === 'si' ? 'pos' : '') + '"><b>Inicio en el desarrollo</b><span>' + ruEsc({ si: 'Documentado', no: 'No', '': 'Pendiente' }[M.obj('causa').inicio || '']) + '</span></div></div>' +
      '<div class="ru-al ' + (s.k ? 'amarillo' : 'info') + '" style="margin-top:8px">' + ruEsc(s.txt) + '</div>';
  },
  prellenar: function (M) {
    var c = RU.caso, A = M.obj('adapt'), C = M.obj('causa'), d1 = ruD(c, 'S1'), ch = false;
    var vin = ruEscalasDe(c, 'Vineland-3'), ab = ruEscalasDe(c, 'ABAS-3');
    if (A.compuesto === undefined || A.compuesto === '') { var x = vin[0] || ab[0]; if (x) { A.compuesto = ruNum((x.Resultado || {}).abc || (x.Resultado || {}).gac); A.inst = x.Instrumento; A.inf = x.Informante; ch = true; } }
    if (!C.hitos && (d1.s1_camino || d1.s1_palabras)) { C.hitos = [d1.s1_camino ? 'caminó a los ' + d1.s1_camino + ' meses' : '', d1.s1_palabras ? 'primeras palabras a los ' + d1.s1_palabras + ' meses' : '', d1.s1_frases ? 'frases a los ' + d1.s1_frases + ' meses' : ''].filter(Boolean).join('; '); ch = true; }
    if (ch) { M.sucias.adapt = true; M.sucias.causa = true; }
  },
  subs: [
    ['validez', '1 Validez y capacidad', function (M) {
      var k = diCap(M), d2 = ruD(RU.caso, 'S2');
      var h = M.sec('¿La medida intelectual es válida?', '<p class="ru-mini" style="margin-bottom:6px">Un CI no válido no se interpreta. Si hay un «No», completa con una medida no verbal.</p>' +
        M.tabla(['Condición', '¿Se cumple?'], DI_VALIDEZ.map(function (x) { return [ruEsc(x[1]), M.sel('validez.chk.' + x[0], RU_SINO, true)]; })) +
        (k.dudas.length ? '<div class="ru-al amarillo" style="margin-top:8px">Dudas de validez: ' + ruEsc(k.dudas.map(function (x) { return x[1].toLowerCase(); }).join('; ')) + '.</div>' : ''));
      h += M.sec('Capacidad con intervalo de confianza', '<p class="ru-mini">De la Ruta (S2): ' + ruEsc(k.etiqueta && ruCapacidad(RU.caso).valor !== null ? ruCapacidad(RU.caso).etiqueta + ' ' + ruCapacidad(RU.caso).valor : 'sin dato') + (d2.wisc_ICV ? ' · ICV ' + d2.wisc_ICV + ', IRP ' + d2.wisc_IRP + ', IMT ' + d2.wisc_IMT + ', IVP ' + d2.wisc_IVP : '') + '. El DSM-5-TR no fija un corte rígido: alrededor de 70, con un error de medida de ± 5 (65 a 75).</p><div class="ru-form">' +
        M.f('Intervalo de confianza (inferior)', M.in('validez.ic_inf', 'number')) + M.f('Intervalo de confianza (superior)', M.in('validez.ic_sup', 'number')) +
        M.f('Medida no verbal (Raven, BETA-III…)', M.in('validez.nv_inst')) + M.f('Puntaje no verbal (estándar)', M.in('validez.noverbal', 'number', true)) +
        M.f('Perfil: índices más conservados', M.ta('validez.conservados', 40, 'Ej.: razonamiento perceptual en promedio bajo; apoyar la intervención en lo visual'), true) + '</div>');
      return h;
    }],
    ['adapt', '2 Conducta adaptativa', function (M) {
      var a = diAdapt(M);
      var h = M.sec('Conducta adaptativa (obligatoria)', '<p class="ru-mini">Vineland-3 en entrevista a los padres y ABAS-3 al maestro. Puntuación estándar ≤ 70 (2 DE) en un dominio = déficit. Un CI de 68 con conducta adaptativa promedio no es DI; un CI de 72 con déficit marcado puede serlo.</p><div class="ru-form">' +
        M.f('Instrumento', M.sel('adapt.inst', [['', '—'], ['Vineland-3', 'Vineland-3'], ['ABAS-3', 'ABAS-3'], ['otro', 'Otro']])) + M.f('Informante', M.in('adapt.inf')) + M.f('Compuesto general (ABC o GAC)', M.in('adapt.compuesto', 'number', true)) +
        DI_DOM.map(function (x) { return M.f(x[1] + ' (estándar)', M.in('adapt.' + x[0], 'number', true)); }).join('') + '</div>' +
        (a.hay ? '<div style="margin-top:8px">' + M.chips(a.dom.filter(function (x) { return x.v !== null; }).map(function (x) { return [x.n + ' ' + x.v, !x.def]; })) + '</div><div class="ru-al ' + (a.deficit ? 'amarillo' : 'info') + '" style="margin-top:6px">' + (a.deficit ? 'Hay déficit adaptativo: se cumple el criterio B.' : 'Sin déficit adaptativo: no se cumple el criterio B.') + '</div>' : '') +
        '<div class="ru-form" style="margin-top:8px">' + M.f('Segundo informante (ABAS-3 maestro)', M.in('adapt.inf2')) + M.f('Compuesto del segundo informante', M.in('adapt.compuesto2', 'number')) + M.f('Ejemplos concretos de autonomía según la edad', M.ta('adapt.ejemplos', 60, 'Qué hace solo, qué con ayuda, qué no hace todavía'), true) + '</div>');
      h += M.sec('Qué mira cada dominio', M.tabla(['Dominio', 'Incluye'], DI_DOM.map(function (x) { return ['<b>' + ruEsc(x[1]) + '</b>', ruEsc(x[2])]; })));
      return h;
    }],
    ['causa', '3 Inicio y causa', function (M) {
      return M.sec('Criterio C · inicio en el periodo del desarrollo', '<div class="ru-form">' + M.f('¿Documentado?', M.sel('causa.inicio', RU_SINO, true)) + M.f('Hitos del desarrollo (de la Ruta)', M.ta('causa.hitos', 40), true) + M.f('Evidencia (boletas, reportes, evaluaciones previas)', M.ta('causa.evid', 50), true) + '</div>') +
        M.sec('Causa y derivaciones', '<p class="ru-mini">La causa específica solo se afirma si un estudio médico la documenta. Derivar siempre a neuropediatría y genética si no hay causa conocida.</p><div class="ru-form">' +
          M.f('Causa conocida (con estudio que la documenta)', M.in('causa.etio'), true) + M.f('Neuropediatría', M.sel('causa.der_neuro', RU_SINO)) + M.f('Genética', M.sel('causa.der_gen', RU_SINO)) + M.f('Pediatría (crecimiento, audición, visión)', M.sel('causa.der_ped', RU_SINO)) + M.f('Educación especial / USAER', M.sel('causa.der_usaer', RU_SINO)) + M.f('Pregunta para el médico', M.ta('causa.pregunta', 40), true) + '</div>',
          '<button class="ru-btn sm pri" onclick="diImprimirDeriv()">🖨 Carta de derivación</button>');
    }],
    ['dif', '4 Diferencial', function (M) {
      return M.sec('Lo que baja el rendimiento sin ser DI', M.tabla(['Alternativa', 'Qué la distingue', 'Estado', 'Cómo se decidió'], DI_DIF.map(function (x) { return ['<b>' + ruEsc(x[1]) + '</b>', '<span class="ru-mini">' + ruEsc(x[2]) + '</span>', M.sel('dif.' + x[0] + '.est', [['', '—'], ['descartado', 'Descartado'], ['coexiste', 'Coexiste'], ['explica', 'Lo explica mejor'], ['pendiente', 'Pendiente']], true), M.in('dif.' + x[0] + '.como')]; }))) +
        M.sec('Lectura de Luria', '<p class="ru-mini">En la DI el compromiso de los factores es amplio: se describen los más conservados para apoyar la intervención.</p><div class="ru-form">' + M.f('Factores más conservados y cómo se usan', M.ta('dif.luria', 50), true) + '</div>');
    }],
    ['dx', '5 Diagnóstico', function (M) {
      var G = M.obj('dx'), s = diConclusionSug(M), k = diCap(M), a = diAdapt(M);
      var h = M.sec('Criterios DSM-5-TR', '<div class="ru-chips" style="margin-bottom:8px">' + [['A · déficit intelectual (prueba individual + juicio clínico)', k.zona === 'di' || (k.zona === 'lim' && a.deficit)], ['B · déficit adaptativo en al menos un dominio', a.deficit], ['C · inicio en el desarrollo', M.obj('causa').inicio === 'si']].map(function (x) { return '<span class="ru-chip ' + (x[1] ? 'up' : 'down') + '">' + ruEsc(x[0]) + (x[1] ? ' ✓' : ' ✗') + '</span>'; }).join('') + '</div>' +
        '<div class="ru-al info">Sugerencia: ' + ruEsc(s.txt) + '</div><div class="ru-form" style="margin-top:8px">' +
        M.f('Conclusión', M.sel('dx.conclusion', [['', '—'], ['di', 'Discapacidad intelectual'], ['limite', 'Funcionamiento intelectual límite (R41.83)'], ['provisional', 'Provisional'], ['no', 'No hay DI ni límite']], true)) +
        (G.conclusion === 'di' ? M.f('Dominios con déficit', M.checks('dx.dom', DI_DOM.map(function (x) { return [x[0], x[1]]; }))) + M.f('Gravedad (por conducta adaptativa)', M.sel('dx.grav', [['', '—']].concat(DI_GRAV.map(function (x) { return [x[0], x[1]]; })), true)) : '') + '</div>');
      if (G.conclusion === 'di') h += M.sec('Gravedad: guía rápida (se decide por el funcionamiento adaptativo)', M.tabla(['Gravedad', 'Cómo se ve'], DI_GRAV.map(function (x) { return ['<b>' + x[1] + '</b>', '<span class="ru-mini">' + ruEsc(x[2]) + '</span>']; })));
      h += M.sec('Impresión diagnóstica', '<div class="ru-form">' + M.f('1. Diagnóstico con código y gravedad', M.ta('dx.i1', 50), true) + M.f('2. En qué se sostiene', M.ta('dx.i2', 70), true) + M.f('3. Qué se descartó', M.ta('dx.i3', 40), true) + M.f('4. Limitaciones', M.ta('dx.i4', 30), true) + M.f('5. Qué sigue', M.ta('dx.i5', 30), true) + '</div>',
        '<button class="ru-btn sm pri" onclick="diGenerar()">✨ Generar borrador</button><button class="ru-btn sm" onclick="diEnviarS6()">→ Enviar al gabinete de la Ruta</button><button class="ru-btn sm" onclick="diEnviarInforme()">→ Insertar en el informe</button>');
      return h;
    }],
    ['dev', '6 Devolución y escuela', function (M) {
      var V = M.obj('dev');
      return M.sec('Devolución', '<div class="ru-guion">«Aprende, pero a otro ritmo y con más apoyo. Lo importante ahora es saber qué ayuda necesita en cada área.»</div><div class="ru-form" style="margin-top:8px">' + M.f('Lo que sí puede hacer hoy (empezar por ahí)', M.ta('dev.fortalezas', 40), true) + M.f('Las tres primeras acciones', M.ta('dev.tres', 40), true) + M.f('Metas de autonomía para casa', M.ta('dev.casa', 40), true) + '</div>') +
        M.sec('Preguntas frecuentes', DI_PREG.map(function (q, i) { return '<div style="margin-bottom:8px"><b>' + (i + 1) + '. «' + ruEsc(q[0]) + '»</b><div class="ru-guion" style="margin:4px 0">' + ruEsc(q[1]) + '</div></div>'; }).join('')) +
        M.sec('Ajustes para la escuela', M.tabla(['', 'Lo que se ve', 'Ajuste'], DI_AJUSTES.map(function (a, i) { return ['<input type="checkbox" data-mx="DI|dev.aj" data-mxv="' + i + '"' + (ruHas(V.aj, String(i)) ? ' checked' : '') + '>', ruEsc(a[0]), ruEsc(a[2])]; })) +
          '<div class="ru-form" style="margin-top:8px">' + M.f('Reevaluación', M.sel('dev.reeval', [['', '—'], ['2a3', 'En 2 a 3 años'], ['1', 'En 1 año (provisional o menor de 8)']])) + '</div>',
          '<button class="ru-btn sm pri" onclick="ruModAjustesS8(DI_AJUSTES,(DI_MOD.obj(\'dev\').aj||[]).map(Number))">→ Agregar a la sesión de escuela</button>');
    }]
  ]
});

function diCodigo(grav) { return { leve: ['F70', '6A00.0'], moderada: ['F71', '6A00.1'], grave: ['F72', '6A00.2'], profunda: ['F73', '6A00.3'] }[grav] || ['F70-F73', '6A00']; }
function diGenerar() {
  var M = DI_MOD, G = M.obj('dx'), k = diCap(M), a = diAdapt(M), C = M.obj('causa');
  if (['i1', 'i2', 'i3', 'i4', 'i5'].some(function (x) { return G[x]; }) && !confirm('¿Reemplazar el texto actual con un borrador nuevo?')) return;
  var cod = diCodigo(G.grav), doms = DI_DOM.filter(function (x) { return ruHas(G.dom, x[0]); }).map(function (x) { return x[1].toLowerCase(); });
  G.i1 = { di: 'Cumple criterios de discapacidad intelectual' + (G.grav ? ', gravedad ' + G.grav : '') + ' (CIE-10-MC ' + cod[0] + '; CIE-11 ' + cod[1] + ')' + (doms.length ? ', con déficit adaptativo en el dominio ' + doms.join(', ') : '') + (C.etio ? ', asociada a ' + C.etio : '') + '.',
    limite: 'Funcionamiento intelectual límite (R41.83): no constituye un trastorno, pero es una condición que requiere atención y ajustes escolares.',
    provisional: 'Los hallazgos son compatibles con discapacidad intelectual, con carácter provisional. [Qué falta para confirmarlo.]',
    no: 'Los hallazgos no son compatibles con discapacidad intelectual ni con funcionamiento intelectual límite.' }[G.conclusion] || 'Los hallazgos actuales no permiten concluir sobre la capacidad intelectual.';
  G.i2 = (k.valor !== null ? 'Capacidad intelectual: ' + k.etiqueta + ' ' + k.valor + (M.obj('validez').ic_inf ? ' (IC ' + M.obj('validez').ic_inf + ' a ' + M.obj('validez').ic_sup + ')' : '') + (k.dudas.length ? ', con reservas: ' + k.dudas.map(function (x) { return x[1].toLowerCase(); }).join('; ') : ', medida válida') + '. ' : '') +
    (a.hay ? 'Conducta adaptativa (' + (M.obj('adapt').inst || 'escala') + '): compuesto ' + (a.comp !== null ? a.comp : '—') + '; ' + a.dom.filter(function (x) { return x.v !== null; }).map(function (x) { return x.n.toLowerCase() + ' ' + x.v; }).join(', ') + '. ' : 'Sin escala adaptativa. ') +
    (C.inicio === 'si' ? 'Inicio en el periodo del desarrollo documentado' + (C.evid ? ' (' + C.evid + ')' : '') + '.' : '');
  var desc = DI_DIF.filter(function (x) { return ((M.obj('dif')[x[0]]) || {}).est === 'descartado'; }).map(function (x) { return x[1].toLowerCase() + ((M.obj('dif')[x[0]] || {}).como ? ' (' + M.obj('dif')[x[0]].como + ')' : ''); });
  G.i3 = desc.length ? 'Se descartaron: ' + desc.join('; ') + '.' : '[Nombrar lo que se descartó.]';
  G.i4 = !a.hay ? 'Limitación: sin escala de conducta adaptativa no puede confirmarse el diagnóstico.' : k.dudas.length ? 'Limitación: dudas de validez de la medida intelectual.' : 'Sin limitaciones relevantes.';
  G.i5 = G.conclusion === 'provisional' ? 'Completar lo que falta y reevaluar en 1 año.' : 'Derivación a neuropediatría y genética si no hay causa conocida; ajustes curriculares con USAER; metas de autonomía en casa; reevaluación en 2 a 3 años.';
  M.sucias.dx = true; ruSucio(); M.repintar(); ruToast('Borrador generado: revísalo antes de usarlo', 'info');
}
function diEnviarS6() {
  var M = DI_MOD, G = M.obj('dx'), k = diCap(M), a = diAdapt(M), d6 = ruDatos('S6');
  d6.di_A = G.conclusion === 'di'; d6.di_B = a.deficit; d6.di_C = M.obj('causa').inicio === 'si';
  if (G.conclusion === 'di') { d6.di_dom = (G.dom || []).slice(); d6.di_grav = G.grav || ''; } else { d6.di_A = false; }
  d6.mod_dx = d6.mod_dx || {}; d6.mod_dx.DI = G.conclusion === 'limite' ? ['Funcionamiento intelectual límite (R41.83), condición que requiere atención' + (k.valor !== null ? ' (' + k.etiqueta + ' ' + k.valor + ')' : '') + '.'] : [];
  d6.ver_H4 = { di: 'Confirmada', limite: 'Confirmada', no: 'Descartada', provisional: 'Provisional' }[G.conclusion] || d6.ver_H4 || '';
  if (G.i2) d6.ap_H4 = String(G.i2).substring(0, 1500); if (G.i3) d6.co_H4 = String(G.i3).substring(0, 1500);
  ruModGuardarSesion('S6', d6, function () { ruToast('Enviado al gabinete de la Ruta: criterios, gravedad y veredicto de H4'); });
}
function diEnviarInforme() { var G = DI_MOD.obj('dx'); if (!G.i1) { ruToast('Primero genera o escribe la impresión diagnóstica', 'error'); return; } ruModInforme('la capacidad intelectual', [G.i1, G.i2, G.i3, G.i4, G.i5]); }
function diImprimirDeriv() {
  var C = DI_MOD.obj('causa'), G = DI_MOD.obj('dx'), dest = [['der_neuro', 'Neuropediatría'], ['der_gen', 'Genética'], ['der_ped', 'Pediatría'], ['der_usaer', 'Educación especial / USAER']].filter(function (x) { return C[x[0]] === 'si'; });
  if (!dest.length) { ruToast('Marca al menos una derivación', 'error'); return; }
  ruImprimir('Derivación · ' + ruNombre(), dest.map(function (x) { return '<h1>Derivación a ' + ruEsc(x[1]) + '</h1><p class="m">' + ruEsc(ruNombre()) + ' · ' + ruEsc(ruEdadTxt(RU.caso)) + ' · ' + ruEsc(ruHoy()) + '</p><p>' + ruEsc(G.i1 || 'En evaluación por posible discapacidad intelectual.') + '</p><h2>Pregunta</h2><p>' + ruEsc(C.pregunta || '[pregunta explícita para el colega]') + '</p><p style="margin-top:40px">______________________<br>Firma y cédula</p><div style="page-break-after:always"></div>'; }).join(''));
}


/* ===================== LenUI.html ===================== */

/* =========================================================
   MÓDULO 5 · LENGUAJE Y APRENDIZAJE
   Manual 6-18 v2 (8.2, 8.3, 8.6, 8.7) y DSM-5-TR: trastorno específico del
   aprendizaje (lectura, escritura, matemáticas), trastornos del lenguaje y
   la comunicación, y coordinación. Primero se descarta lo que lo imita;
   después se busca el factor de Luria que explica el error.
   ========================================================= */
var LE_DESC = [['vista', 'Vista revisada'], ['oido', 'Audición revisada (audiometría obligatoria si hay queja de lenguaje)'], ['asist', 'Asistencia regular, sin ausentismo'], ['cambios', 'Sin cambios de escuela que expliquen el rezago'], ['metodo', 'Enseñanza adecuada (método, maestro, pandemia)'], ['ansiedad', 'Sin ansiedad escolar que lo explique'], ['capacidad', 'Capacidad intelectual que no explica la dificultad']];
var LE_L2 = [['antes', 'La dificultad empezó antes del cambio de lengua'], ['ambas', 'Aparece también en la lengua en que aprendió a leer'], ['persiste', 'Persiste tras al menos seis meses de intervención'], ['np', 'Falla en no palabras y conciencia fonológica']];
var LE_AREAS = [['lectura', 'Lectura'], ['escritura', 'Escritura'], ['calculo', 'Matemáticas'], ['lenguaje', 'Lenguaje oral'], ['motor', 'Motor y visoconstrucción']];
var LE_LENG = [['', '—'], ['lenguaje', 'Trastorno del lenguaje (F80.2)'], ['fonologico', 'Trastorno fonológico (F80.0)'], ['fluidez', 'Trastorno de la fluidez de inicio en la infancia (F80.81)'], ['pragmatico', 'Trastorno de la comunicación social (pragmático) (F80.82)'], ['no', 'No hay trastorno del lenguaje']];
var LE_LENG_COD = { lenguaje: ['Trastorno del lenguaje', 'F80.2', '6A01.2'], fonologico: ['Trastorno fonológico', 'F80.0', '6A01.0'], fluidez: ['Trastorno de la fluidez de inicio en la infancia (tartamudeo)', 'F80.81', '6A01.1'], pragmatico: ['Trastorno de la comunicación social (pragmático)', 'F80.82', '6A01.22'] };
var LE_FRASES = {
  lectura: 'Su inteligencia es normal. Su cerebro tarda más en unir letras y sonidos; con método y práctica dirigida mejora.',
  calculo: 'No es que no estudie. Le cuesta formar la idea de cantidad y eso se entrena con material concreto.',
  lenguaje: 'Entiende y piensa mejor de lo que logra decir. Hay que trabajar el lenguaje para que lo demás avance.',
  motor: 'No es descuido. A su cuerpo le cuesta planear y automatizar los movimientos.'
};
var LE_AJUSTES = [
  ['Lee lento y con errores', 'Lectura en voz alta frente al grupo', 'No pedirle leer en voz alta frente al grupo sin preparación previa'],
  ['No termina a tiempo', 'Tiempo fijo', 'Tiempo extra en tareas y exámenes (25 a 50 %)'],
  ['Su escritura no refleja lo que sabe', 'Evaluación solo escrita', 'Evaluación oral o con opciones; no restar por ortografía fuera de esa materia'],
  ['Se pierde en textos largos', 'Instrucciones escritas extensas', 'Instrucciones leídas en voz alta y divididas en pasos'],
  ['Copia del pizarrón con errores', 'Copia extensa', 'Entregar apuntes impresos o fotografía del pizarrón'],
  ['Se pierde en los procedimientos', 'Pasos implícitos en matemáticas', 'Guía visual de los pasos y material concreto; tabla de multiplicar a la vista'],
  ['No entiende consignas orales largas', 'Lenguaje oral complejo', 'Consignas cortas, con apoyo visual, y verificar que entendió'],
  ['Letra ilegible o lenta', 'Exigencia de caligrafía', 'Permitir teclado o letra script; valorar contenido, no caligrafía']
];
var LE_SUBS_ENI = function (area) { return RU_ENI.filter(function (t) { return t[3] === area || (area === 'lectura' && t[2] === 'Metalingüísticas') || (area === 'motor' && t[3] === 'visoespacial'); }); };

function leEni(area) {
  var d4 = ruD(RU.caso, 'S4');
  return LE_SUBS_ENI(area).map(function (t) { var v = ruNum(d4['eni_' + t[0]]); return { k: t[0], n: t[1], v: v, bajo: v !== null && v <= 7, limite: v !== null && v > 7 && v <= 16 }; }).filter(function (x) { return x.v !== null; });
}
function leTabla(M, area) {
  var L = leEni(area);
  return L.length ? M.tabla(['Subprueba ENI-2', 'Percentil', 'Lectura'], L.map(function (x) { return [ruEsc(x.n), String(x.v), x.bajo ? '<b>≤ 7: mayor certeza</b>' : x.limite ? '8 a 16: solo si converge' : 'Esperado']; })) : '<p class="ru-mini">Sin puntajes de la ENI-2 en la Ruta para esta área (Profundidad A, S4).</p>';
}
function leL2(M) { var L = M.obj('desc').l2 || {}; var n = LE_L2.filter(function (x) { return L[x[0]] === 'si'; }).length, r = LE_L2.filter(function (x) { return L[x[0]]; }).length; return { n: n, resp: r }; }
function leAreasBajas() { var out = []; ['lectura', 'escritura', 'calculo', 'lenguaje', 'motor'].forEach(function (a) { var L = leEni(a); if (L.some(function (x) { return x.bajo; })) out.push(a); }); return out; }

var LE_MOD = ruModulo({
  clave: 'LEN', nombre: 'Lenguaje y aprendizaje', pestana: '📖 Lenguaje', despuesDe: 'DI', etiqueta: 'Lenguaje ✓', manual: 'MANUAL_LENGUAJE',
  tablero: { nombre: 'Lenguaje · casos', icono: '📖', conclusiones: { teap: 'Trastorno del aprendizaje', leng: 'Trastorno del lenguaje', ambos: 'Aprendizaje y lenguaje', no: 'Sin trastorno' }, detalle: function (x) { return [x.grav ? 'Gravedad ' + x.grav : '', x.leng && x.leng !== 'no' ? 'Lenguaje: ' + x.leng : ''].filter(Boolean).join(' · '); } },
  titulo: 'Módulo Lenguaje y aprendizaje · manual 6-18 (8.2, 8.3, 8.6, 8.7) y DSM-5-TR',
  encabezado: function (M) {
    var est = ruHipotesis(RU.caso).estado, d6 = ruD(RU.caso, 'S6'), bajas = leAreasBajas(), l2 = leL2(M), d3 = ruD(RU.caso, 'S3'), lu = ruLuria(RU.caso);
    var fact = Object.keys(lu).filter(function (k) { return lu[k].confirmado && /AF|IC|RA|RV|AE|OS/.test(k); });
    return '<p class="ru-mini">H2 (aprendizaje): <b>' + ruEsc(est.H2 || 'sin datos') + '</b> · H8 (lenguaje o motor): <b>' + ruEsc(est.H8 || 'sin datos') + '</b> · H3 (segunda lengua): <b>' + ruEsc(est.H3 || 'sin datos') + '</b>' + (d6.ver_H2 ? ' · veredicto H2: <b>' + ruEsc(d6.ver_H2) + '</b>' : '') + '</p>' +
      '<div class="te-32"><div class="te-32c ' + (d3.s3_ta_lect || d3.s3_ta_calc ? ([d3.s3_ta_lect, d3.s3_ta_escr, d3.s3_ta_calc].indexOf('bajo') !== -1 ? 'pos' : 'neg') : '') + '"><b>Tamizaje académico (S3)</b><span>' + ruEsc(['Lectura ' + (d3.s3_ta_lect || '—'), 'escritura ' + (d3.s3_ta_escr || '—'), 'cálculo ' + (d3.s3_ta_calc || '—')].join(' · ')) + '</span></div>' +
      '<div class="te-32c ' + (bajas.length ? 'pos' : '') + '"><b>ENI-2 en percentil ≤ 7</b><span>' + ruEsc(bajas.length ? bajas.map(function (a) { return (LE_AREAS.filter(function (x) { return x[0] === a; })[0] || [a, a])[1]; }).join(', ') : 'Ninguna o sin datos') + '</span></div>' +
      '<div class="te-32c ' + (fact.length ? 'pos' : '') + '"><b>Factores de Luria confirmados</b><span>' + ruEsc(fact.length ? fact.map(function (k) { return ruFactorCorto(k); }).join(', ') : 'Ninguno todavía') + '</span></div></div>' +
      (l2.resp && l2.n < 3 ? '<div class="ru-al amarillo" style="margin-top:8px">Segunda lengua: solo ' + l2.n + ' de los 4 datos apoyan un trastorno real. Puede explicarlo la lengua de instrucción.</div>' : '');
  },
  prellenar: function (M) {
    var c = RU.caso, d0 = ruD(c, 'S0'), d1 = ruD(c, 'S1'), d2 = ruD(c, 'S2'), D = M.obj('desc'), H = M.obj('hist'), ch = false;
    D.chk = D.chk || {};
    function pon(k, v) { if (!D.chk[k]) { D.chk[k] = v; ch = true; } }
    if (d2.s2_vista) pon('vista', d2.s2_vista === 'normal' ? 'si' : 'no');
    if (d2.s2_oido) pon('oido', d2.s2_oido === 'normal' ? 'si' : 'no');
    var cg = ruCapacidad(c); if (cg.valor !== null) pon('capacidad', cg.valor >= 80 ? 'si' : 'no');
    if (!H.hitos && (d1.s1_palabras || d1.s1_frases)) { H.hitos = [d1.s1_palabras ? 'primeras palabras a los ' + d1.s1_palabras + ' meses' : '', d1.s1_frases ? 'frases a los ' + d1.s1_frases + ' meses' : ''].filter(Boolean).join('; '); ch = true; }
    if (!H.apoyos && d1.s1_apoyo_tipo) { H.apoyos = d1.s1_apoyo_tipo; ch = true; }
    if (!H.familia && d1.s1_fam_notas) { H.familia = d1.s1_fam_notas; ch = true; }
    if (!D.lenguas && (d1.s1_lengua_casa || d0.s0_lenguas)) { D.lenguas = [d1.s1_lengua_casa ? 'En casa: ' + d1.s1_lengua_casa : '', d1.s1_lengua_lectura ? 'aprendió a leer en: ' + d1.s1_lengua_lectura : ''].filter(Boolean).join('; ') || d0.s0_lenguas; ch = true; }
    if (ch) { M.sucias.desc = true; M.sucias.hist = true; }
  },
  subs: [
    ['desc', '1 Descartes', function (M) {
      var D = M.obj('desc'), l2 = leL2(M);
      return M.sec('Lo que imita un trastorno del aprendizaje o del lenguaje', M.tabla(['Condición', '¿Se cumple?', 'Nota'], LE_DESC.map(function (x) { return [ruEsc(x[1]), M.sel('desc.chk.' + x[0], RU_SINO, true), M.in('desc.nota.' + x[0])]; })) +
        (LE_DESC.some(function (x) { return (D.chk || {})[x[0]] === 'no'; }) ? '<div class="ru-al amarillo" style="margin-top:8px">Hay algo en «No»: atiéndelo o documenta por qué no explica la dificultad antes de diagnosticar.</div>' : '')) +
        M.sec('Segunda lengua: los cuatro datos', '<p class="ru-mini">«Un trastorno real aparece en los dos idiomas.» El DSM-5-TR exige descartar la falta de dominio de la lengua de instrucción.</p><div class="ru-form">' + M.f('Lenguas: casa, escuela, en cuál aprendió a leer, años de instrucción en español', M.ta('desc.lenguas', 40), true) + '</div>' +
          M.tabla(['Dato', '¿Se cumple?'], LE_L2.map(function (x) { return [ruEsc(x[1]), M.sel('desc.l2.' + x[0], RU_SINO, true)]; })) +
          (l2.resp ? '<div class="ru-al ' + (l2.n >= 3 ? 'amarillo' : 'info') + '" style="margin-top:8px">' + l2.n + ' de 4 datos a favor de un trastorno real' + (l2.n >= 3 ? '.' : ': con 3 o 4 en contra, no es TEAp; apoyo en la lengua de instrucción y reevaluar.') + '</div>' : ''));
    }],
    ['hist', '2 Historia y apoyos', function (M) {
      return M.sec('Historia del lenguaje, la escuela y los apoyos', '<div class="ru-form">' + M.f('Hitos del lenguaje', M.ta('hist.hitos', 40), true) + M.f('Terapia de lenguaje previa', M.ta('hist.terapia', 40), true) + M.f('Familiares con dificultad para leer, escribir, calcular o hablar', M.ta('hist.familia', 40), true) +
        M.f('Dónde aparece la dificultad', M.checks('hist.areas', LE_AREAS), true) + M.f('Apoyos recibidos', M.ta('hist.apoyos', 40), true) + M.f('Meses de intervención dirigida', M.in('hist.meses', 'number', true)) + M.f('Respuesta a la intervención', M.sel('hist.respuesta', [['', '—'], ['pobre', 'Pobre: persiste'], ['parcial', 'Parcial'], ['buena', 'Buena: se resolvió']], true)) + '</div>' +
        (M.obj('hist').meses !== undefined && M.obj('hist').meses !== '' && Number(M.obj('hist').meses) < 6 ? '<div class="ru-al amarillo" style="margin-top:8px">Menos de seis meses de intervención: escribe «dificultad de lectura en estudio», indica la intervención y reevalúa.</div>' : ''));
    }],
    ['lect', '3 Lectura y escritura', function (M) {
      return M.sec('Lectura', '<p class="ru-mini">El DSM-5-TR orienta a 1.5 DE por debajo (estándar 78, percentil 7) para mayor certeza; acepta un umbral más flexible si la evidencia converge. En español, la lentitud delata más que los errores.</p>' + leTabla(M, 'lectura') +
        '<div class="ru-form" style="margin-top:8px">' + M.f('Palabras por minuto (tamizaje S3)', '<span class="ru-mini">' + ruEsc(ruD(RU.caso, 'S3').s3_ta_ppm || '—') + '</span>') + M.f('Denominación rápida', M.sel('lect.rapida', [['', '—'], ['normal', 'Normal'], ['lenta', 'Lenta']])) + M.f('Áreas de lectura afectadas', M.checks('lect.lect', [['lec_prec', 'Precisión'], ['lec_flu', 'Velocidad o fluidez'], ['lec_comp', 'Comprensión']]), true) + M.f('Tipo de error y ejemplos', M.ta('lect.errores', 50), true) + '</div>') +
        M.sec('Escritura', leTabla(M, 'escritura') + '<div class="ru-form" style="margin-top:8px">' + M.f('Áreas de escritura afectadas', M.checks('lect.esc', [['esc_orto', 'Ortografía'], ['esc_gram', 'Gramática y puntuación'], ['esc_clar', 'Claridad u organización']]), true) + M.f('Cuadernos revisados', M.ta('lect.cuadernos', 40), true) + '</div>');
    }],
    ['mat', '4 Matemáticas', function (M) {
      var d2 = ruD(RU.caso, 'S2');
      return M.sec('Matemáticas', leTabla(M, 'calculo') + '<p class="ru-mini" style="margin-top:6px">WISC: memoria de trabajo ' + ruEsc(d2.wisc_IMT || '—') + '. Perfiles frecuentes: falla del sentido de cantidad, falla espacial (columnas, signos) o falla de memoria de trabajo.</p><div class="ru-form" style="margin-top:8px">' +
        M.f('Áreas afectadas', M.checks('mat.areas', [['mat_sent', 'Sentido numérico'], ['mat_hech', 'Memorización de hechos aritméticos'], ['mat_calc', 'Cálculo correcto o fluido'], ['mat_raz', 'Razonamiento matemático']]), true) +
        M.f('Perfil', M.sel('mat.perfil', [['', '—'], ['cantidad', 'Sentido de cantidad'], ['espacial', 'Espacial'], ['mt', 'Memoria de trabajo'], ['mixto', 'Mixto']])) + M.f('Lo que puede explicarlo (enseñanza, ansiedad, lectura del problema, TDAH)', M.ta('mat.otras', 40), true) + '</div>');
    }],
    ['oral', '5 Lenguaje oral y motor', function (M) {
      var d2 = ruD(RU.caso, 'S2'), icv = ruNum(d2.wisc_ICV), irp = ruNum(d2.wisc_IRP), dif = icv !== null && irp !== null ? irp - icv : null;
      return M.sec('Lenguaje oral', (dif !== null ? '<div class="ru-al ' + (dif >= 15 ? 'amarillo' : 'info') + '">Comprensión verbal ' + icv + ' frente a razonamiento perceptual ' + irp + ' (diferencia ' + dif + ')' + (dif >= 15 ? ': perfil que apoya un problema de lenguaje.' : '.') + '</div>' : '') + leTabla(M, 'lenguaje') +
        '<p class="ru-mini" style="margin-top:6px">El evaluador detecta, documenta el perfil cognitivo y deriva; la evaluación formal del lenguaje la hace el especialista. Pragmático: sin conductas repetitivas (si las hay, revisa la pestaña 🧩 TEA).</p><div class="ru-form" style="margin-top:8px">' +
        M.f('Muestra de habla y narración', M.ta('oral.muestra', 50), true) + M.f('¿Aparece en las dos lenguas? (bilingües)', M.sel('oral.ambas', RU_SINO)) + M.f('Derivado a terapia de lenguaje', M.sel('oral.deriv', RU_SINO)) + M.f('Pregunta para el especialista', M.in('oral.pregunta'), true) + '</div>') +
        M.sec('Coordinación motora', leTabla(M, 'motor') + '<p class="ru-mini" style="margin-top:6px">Se tamiza y describe; el diagnóstico requiere prueba motora estandarizada y exploración médica. Bender en la Ruta: ' + ruEsc(ruD(RU.caso, 'S4').s4_bender || '—') + '.</p><div class="ru-form" style="margin-top:8px">' +
          M.f('Hallazgos (letra, tijeras, botones, deportes, signos blandos)', M.ta('oral.motor', 40), true) + M.f('Derivado a terapia ocupacional o neuropediatría', M.sel('oral.deriv_to', RU_SINO)) + '</div>');
    }],
    ['dx', '6 Diagnóstico', function (M) {
      var G = M.obj('dx'), lu = ruLuria(RU.caso), fact = Object.keys(lu).filter(function (k) { return lu[k].confirmado; }), esp = (M.obj('lect').lect || []).concat(M.obj('lect').esc || [], M.obj('mat').areas || []);
      var h = M.sec('Trastorno específico del aprendizaje (DSM-5-TR)', M.tabla(['Criterio', '¿Cumple?', 'Evidencia'], [['A', 'Dificultad por 6 meses o más pese a intervención dirigida'], ['B', 'Rendimiento claramente por debajo de lo esperado, con prueba estandarizada, e impacto'], ['C', 'Inicio en la edad escolar'], ['D', 'No se explica mejor por DI, sensorial, otro trastorno, falta de dominio de la lengua o enseñanza inadecuada']].map(function (x) {
        return ['<b>' + x[0] + '</b> ' + ruEsc(x[1]), M.sel('dx.teap.' + x[0], RU_SINO, true), M.in('dx.teap_ev.' + x[0])];
      })) + '<div class="ru-form" style="margin-top:8px">' + M.f('Especificadores (de lectura, escritura y matemáticas)', '<span class="ru-mini">' + ruEsc(esp.length ? RU_TEAP_ESP.filter(function (o) { return esp.indexOf(o[0]) !== -1; }).map(function (o) { return o[1]; }).join('; ') : 'Marca las áreas en las pestañas 3 y 4') + '</span>', true) + M.f('Gravedad', M.sel('dx.grav', RU_GRAV)) + '</div>');
      h += M.sec('Lenguaje y coordinación', '<div class="ru-form">' + M.f('Trastorno del lenguaje o de la comunicación', M.sel('dx.leng', LE_LENG, true)) + M.f('Trastorno del desarrollo de la coordinación (F82)', M.sel('dx.coord', [['', '—'], ['si', 'Sí (con prueba motora estandarizada)'], ['sospecha', 'Sospecha: derivado'], ['no', 'No']])) + '</div>');
      h += M.sec('Lectura de Luria', '<p class="ru-mini">Confirmados en la Ruta (dos tareas o más): ' + ruEsc(fact.length ? fact.map(function (k) { return ruFactorCorto(k) + ' (' + RU_FACTOR_ZONA[k] + ')'; }).join('; ') : 'ninguno') + '. Lectura: oído fonemático; ortografía: retención visual; organización de la hoja: análisis espacial; impulsividad: regulación. Matemáticas: análisis espacial, regulación, retención audioverbal.</p><div class="ru-form">' + M.f('Factor primario y efectos secundarios', M.ta('dx.luria', 50, 'Primario: análisis fonemático débil (confunde b/p en síntesis, no palabras y dictado). Secundario: lectura lenta.'), true) + '</div>');
      h += M.sec('Impresión diagnóstica', '<div class="ru-form">' + M.f('1. Diagnóstico con códigos, áreas y gravedad', M.ta('dx.i1', 60), true) + M.f('2. En qué se sostiene', M.ta('dx.i2', 70), true) + M.f('3. Qué se descartó', M.ta('dx.i3', 40), true) + M.f('4. Limitaciones', M.ta('dx.i4', 30), true) + M.f('5. Qué sigue', M.ta('dx.i5', 30), true) + '</div>',
        '<button class="ru-btn sm pri" onclick="leGenerar()">✨ Generar borrador</button><button class="ru-btn sm" onclick="leEnviarS6()">→ Enviar al gabinete de la Ruta</button><button class="ru-btn sm" onclick="leEnviarInforme()">→ Insertar en el informe</button>');
      return h;
    }],
    ['dev', '7 Devolución y escuela', function (M) {
      var V = M.obj('dev'), G = M.obj('dx'), frases = [];
      if (['A', 'B', 'C', 'D'].every(function (k) { return ((G.teap || {})[k]) === 'si'; })) { if ((M.obj('lect').lect || []).length || (M.obj('lect').esc || []).length) frases.push(LE_FRASES.lectura); if ((M.obj('mat').areas || []).length) frases.push(LE_FRASES.calculo); }
      if (G.leng && G.leng !== 'no') frases.push(LE_FRASES.lenguaje); if (G.coord === 'si' || G.coord === 'sospecha') frases.push(LE_FRASES.motor);
      return M.sec('Frases para los padres', (frases.length ? frases : [LE_FRASES.lectura, LE_FRASES.calculo, LE_FRASES.lenguaje, LE_FRASES.motor]).map(function (f) { return '<div class="ru-guion" style="margin-bottom:6px">«' + ruEsc(f) + '»</div>'; }).join('') +
        '<div class="ru-form" style="margin-top:8px">' + M.f('Intervención específica (fonológica, lenguaje, matemática, motora): quién, cuántas veces por semana', M.ta('dev.interv', 50), true) + M.f('Reevaluación', M.sel('dev.reeval', [['', '—'], ['6m', 'En 6 meses (respuesta a la intervención)'], ['12a24', 'En 12 a 24 meses']])) + '</div>') +
        M.sec('Ajustes para la escuela', M.tabla(['', 'Lo que se ve', 'Ajuste'], LE_AJUSTES.map(function (a, i) { return ['<input type="checkbox" data-mx="LEN|dev.aj" data-mxv="' + i + '"' + (ruHas(V.aj, String(i)) ? ' checked' : '') + '>', ruEsc(a[0]), ruEsc(a[2])]; })),
          '<button class="ru-btn sm pri" onclick="ruModAjustesS8(LE_AJUSTES,(LE_MOD.obj(\'dev\').aj||[]).map(Number))">→ Agregar a la sesión de escuela</button>');
    }]
  ]
});

(function () { var g = LE_MOD.guardar; LE_MOD.guardar = function (cb, s) { try { var M = LE_MOD, G = M.obj('dx'), t = leTeapCumple(M), l = G.leng && G.leng !== 'no', c = t && l ? 'ambos' : t ? 'teap' : l ? 'leng' : (G.leng === 'no' || (G.teap || {}).B === 'no' ? 'no' : ''); if (G.conclusion !== c) { G.conclusion = c; M.sucias.dx = true; } } catch (e) {} return g(cb, s); }; })();
function leTeapCumple(M) { var T = M.obj('dx').teap || {}; return ['A', 'B', 'C', 'D'].every(function (k) { return T[k] === 'si'; }); }
function leEspSel(M) { return (M.obj('lect').lect || []).concat(M.obj('lect').esc || [], M.obj('mat').areas || []); }
function leLineas(M) {
  var G = M.obj('dx'), out = [], esp = leEspSel(M);
  if (leTeapCumple(M)) {
    [['lec_', 'en la lectura', 'F81.0', '6A03.0'], ['esc_', 'en la expresión escrita', 'F81.81', '6A03.1'], ['mat_', 'en matemáticas', 'F81.2', '6A03.2']].forEach(function (z) {
      var e = RU_TEAP_ESP.filter(function (o) { return o[0].indexOf(z[0]) === 0 && esp.indexOf(o[0]) !== -1; });
      if (e.length) out.push('Trastorno específico del aprendizaje con dificultad ' + z[1] + ' (' + e.map(function (o) { return o[1].split(': ')[1]; }).join('; ') + ')' + (G.grav ? ', gravedad ' + G.grav : '') + ' (CIE-10-MC ' + z[2] + '; CIE-11 ' + z[3] + ').');
    });
  }
  var L = LE_LENG_COD[G.leng]; if (L) out.push(L[0] + ' (CIE-10-MC ' + L[1] + '; CIE-11 ' + L[2] + ').');
  if (G.coord === 'si') out.push('Trastorno del desarrollo de la coordinación (CIE-10-MC F82; CIE-11 6A04).');
  return out;
}
function leGenerar() {
  var M = LE_MOD, G = M.obj('dx'), D = M.obj('desc'), H = M.obj('hist'), l2 = leL2(M);
  if (['i1', 'i2', 'i3', 'i4', 'i5'].some(function (x) { return G[x]; }) && !confirm('¿Reemplazar el texto actual con un borrador nuevo?')) return;
  var lin = leLineas(M);
  G.i1 = lin.length ? (G.teap && ['A', 'B', 'C', 'D'].every(function (k) { return G.teap[k] === 'si'; }) ? 'Cumple criterios de: ' : 'Los hallazgos son compatibles con: ') + lin.join(' ') : (Number(H.meses) < 6 ? 'Dificultad de lectura en estudio: aún no hay seis meses de intervención dirigida; se inicia la intervención y se reevalúa.' : 'No se cumplen criterios de un trastorno específico del aprendizaje ni del lenguaje en este momento.');
  var bajas = ['lectura', 'escritura', 'calculo', 'lenguaje'].map(function (a) { var L = leEni(a).filter(function (x) { return x.bajo || x.limite; }); return L.length ? L.map(function (x) { return x.n.toLowerCase() + ' percentil ' + x.v; }).join(', ') : ''; }).filter(Boolean);
  G.i2 = (bajas.length ? 'En la ENI-2: ' + bajas.join('; ') + '. ' : '') + (ruCapacidad(RU.caso).valor !== null ? 'La capacidad intelectual (' + ruCapacidad(RU.caso).etiqueta + ' ' + ruCapacidad(RU.caso).valor + ') no explica la dificultad. ' : '') +
    (H.meses ? 'Persiste tras ' + H.meses + ' meses de intervención' + (H.respuesta ? ' (respuesta ' + H.respuesta + ')' : '') + '. ' : '') + (G.luria ? 'Análisis sindrómico: ' + G.luria : '');
  var desc = LE_DESC.filter(function (x) { return (D.chk || {})[x[0]] === 'si'; }).map(function (x) { return x[1].toLowerCase(); });
  G.i3 = (desc.length ? 'Se descartó: ' + desc.join('; ') + '.' : '[Nombrar lo que se descartó.]') + (l2.resp ? ' Segunda lengua: ' + l2.n + ' de 4 datos a favor de un trastorno real.' : '');
  var lim = []; if (Number(H.meses) < 6) lim.push('menos de seis meses de intervención'); if (l2.resp && l2.n < 3) lim.push('la segunda lengua puede explicar parte de la dificultad'); if (G.leng && G.leng !== 'no') lim.push('la evaluación formal del lenguaje corresponde al especialista');
  G.i4 = lim.length ? 'Limitaciones: ' + lim.join('; ') + '.' : 'Sin limitaciones relevantes.';
  G.i5 = 'Intervención específica' + (M.obj('dev').interv ? ': ' + M.obj('dev').interv : '') + '; ajustes escolares; reevaluar ' + (M.obj('dev').reeval === '6m' || Number(H.meses) < 6 ? 'en 6 meses para medir la respuesta a la intervención.' : 'en 12 a 24 meses.');
  M.sucias.dx = true; ruSucio(); M.repintar(); ruToast('Borrador generado: revísalo antes de usarlo', 'info');
}
function leEnviarS6() {
  var M = LE_MOD, G = M.obj('dx'), T = G.teap || {}, E = G.teap_ev || {}, d6 = ruDatos('S6');
  ['A', 'B', 'C', 'D'].forEach(function (k) { d6['teap_' + k] = T[k] === 'si'; if (E[k]) d6['teap_' + k + '_ev'] = E[k]; });
  d6.teap_esp = leEspSel(M); if (G.grav) d6.teap_grav = G.grav;
  var otras = []; var L = LE_LENG_COD[G.leng]; if (L) otras.push(L[0] + ' (' + L[1] + ').'); if (G.coord === 'si') otras.push('Trastorno del desarrollo de la coordinación (F82).');
  d6.mod_dx = d6.mod_dx || {}; d6.mod_dx.LEN = otras;
  d6.ver_H2 = leTeapCumple(M) ? 'Confirmada' : (T.A || T.B ? 'Descartada' : d6.ver_H2 || '');
  if (G.leng || G.coord) d6.ver_H8 = (L || G.coord === 'si') ? 'Confirmada' : 'Descartada';
  if (G.i2) d6.ap_H2 = String(G.i2).substring(0, 1500); if (G.i3) d6.co_H2 = String(G.i3).substring(0, 1500);
  ruModGuardarSesion('S6', d6, function () { ruToast('Enviado al gabinete de la Ruta: criterios de aprendizaje, especificadores, lenguaje y coordinación'); });
}
function leEnviarInforme() { var G = LE_MOD.obj('dx'); if (!G.i1) { ruToast('Primero genera o escribe la impresión diagnóstica', 'error'); return; } ruModInforme('el aprendizaje y el lenguaje', [G.i1, G.i2, G.i3, G.i4, G.i5]); }


/* ===================== GuiaUI.html ===================== */

/* =========================================================
   GUÍA DE SESIONES · contenido de los protocolos
   Fuente: Manual Técnico de Evaluación Neuropsicológica del
   Neurodesarrollo 6-18 (T-E-I-N-A-P-I-D-E), manual de TDAH
   (módulo 2) y DSM-5-TR. TEA, DI y Lenguaje se armaron con las
   ramas A, B y H2/H8 del manual 6-18: ajústalos a tus manuales.

   Cada decisión: { id, q, multi?, auto?(caso)->{v, txt}, o:[[valor, etiqueta, consejo, acción]] }
   Acción: 'P:TDAH' abre otro protocolo · 'S:S6' salta a otra sesión
           'R:S5' abre esa pestaña de la Ruta · 'T:escalas' abre esa sección de la pestaña TDAH
   ========================================================= */

function guCap(caso) { try { return ruCapacidad(caso); } catch (e) { return { valor: null }; } }
function guHip(caso) { try { return ruHipotesis(caso).estado; } catch (e) { return {}; } }
function guRamas(caso) { try { return ruRamas(caso).filter(function (r) { return r.abre; }); } catch (e) { return []; } }
function guEdad(caso) { try { return ruEdad(caso); } catch (e) { return null; } }

/* Hipótesis de la ruta → protocolo de la guía */
var GU_HIP_PROT = { H1: 'TDAH', H2: 'LEN', H8: 'LEN', H4: 'DI', H6: 'TEA' };

var GU_PROT = {

  /* ======================= GENERAL 6-18 (manual v2, en el orden de la Ruta) ======================= */
  GEN: {
    nombre: 'General 6-18', icono: '🧭', edad: '6 a 18 años', enRuta: 1,
    desc: 'Manual 6-18 v2. Se piensa con la escalera: 0 lo que imita o agrava, 1 inteligencia y conducta adaptativa, 2 comunicación social y flexibilidad, 3 lenguaje, 4 atención y autorregulación, 5 habilidades instrumentales y motoras; el carril emocional se revisa en todas las sesiones. Batería base para todos; profundidad solo si un tamizaje sale positivo. Si no sabes por dónde empezar, usa «Por motivo 6-18».',
    ses: [
      { k: 'S0', corto: 'Llamada', titulo: 'Sesión 0 · Llamada', con: 'Quien llama', dur: '10 a 15 min', ruta: 'S0',
        obj: 'Triaje, riesgo y documentos: saber si hay algo urgente antes y que la familia llegue a S1 con lo necesario.',
        aplicar: ['Motivo en palabras de quien llama: elige la puerta de entrada', 'Edad, escuela, grado y turno', 'Banderas rojas: pérdida de habilidades, convulsiones, golpe en la cabeza, ideación de muerte, violencia, sustancias', '¿Cuándo le revisaron la vista y el oído?', 'Sueño: horas, ronquido, pantallas en la cama'],
        mandar: ['Enlace de la anamnesis infantil', 'Batería mínima, tanda 1: CBCL a padres y SDQ al docente; SNAP-IV a padres y docente si el motivo es atención o conducta', 'Pedir boletas, cuadernos, reportes y evaluaciones previas'],
        ojo: ['No dar opinión diagnóstica por teléfono', 'Una alarma detiene la ruta: se atiende antes de evaluar'],
        dec: [{ id: 'g0_rf', q: '¿Hubo bandera roja?', o: [
          ['no', 'No', 'Agendar S1 con los padres y enviar la anamnesis.', 'S:S1'],
          ['medica', 'Sí, médica (convulsiones, pérdida, golpe, sueño)', 'Derivación médica por escrito antes de concluir nada (peldaño 0).', ''],
          ['riesgo', 'Sí, de riesgo (ideación, violencia, abuso)', 'Protocolo de riesgo el mismo día y supervisor. La evaluación espera.', '']] }] },

      { k: 'S1', corto: 'Entrevista', titulo: 'Sesión 1 · Entrevista con padres', con: 'Padres o tutores (adolescente a solas desde 12 años)', dur: '90 min', ruta: 'S1',
        obj: 'Encuadre, consentimiento, anamnesis y hoja de hipótesis por peldaño (15 minutos después de la sesión).',
        aplicar: ['Encuadre: consentimiento, aviso de privacidad, autorización para la escuela', 'Revisar la anamnesis de la familia («Revisar y traer»)', 'Versiones del motivo: madre, padre, maestra', 'Historia: embarazo, desarrollo, lenguas, escolaridad, atención, social, emoción, sueño, familia, fortalezas', 'Preguntas de riesgo según la edad; a solas con el adolescente', 'Hoja de hipótesis: cada peldaño con a favor, en contra o falta dato'],
        mandar: ['Solo la prueba de la hipótesis que se abra (tanda 2): SRS-2 si TEA, Vineland-3 si DI, CMAS-R o CDI si emocional'],
        ojo: ['El tamizaje abre ramas, no diagnostica', 'Empieza siempre en el peldaño 0, sea cual sea el motivo'],
        dec: [{ id: 'g1_hip', q: 'Hipótesis más fuertes tras S1', multi: 1,
          auto: function (c) { var e = guHip(c), v = []; Object.keys(GU_HIP_PROT).forEach(function (h) { if (e[h] === '↑') v.push(GU_HIP_PROT[h]); }); if (e.H5 === '↑') v.push('EMO'); if (e.H0 === '↑') v.push('MED'); return v.length ? { v: v.filter(function (x, i) { return v.indexOf(x) === i; }), txt: 'La Ruta marca ↑ en: ' + Object.keys(e).filter(function (h) { return e[h] === '↑'; }).join(', ') } : null; },
          o: [['TDAH', 'TDAH', 'SNAP-IV de padres y maestro (regla 3×2) y abre la pestaña TDAH en paralelo; S2 y S3 se hacen igual.', 'P:TDAH'],
            ['LEN', 'Aprendizaje o lenguaje', 'Pide cuadernos y boletas; el tamizaje académico de S3 decide la Profundidad A.', 'P:LEN'],
            ['TEA', 'Autismo', 'SRS-2 a padres y maestro; protocolo TEA.', 'P:TEA'],
            ['DI', 'DI o capacidad límite', 'Vineland-3 desde ya: sin escala adaptativa no hay diagnóstico.', 'P:DI'],
            ['EMO', 'Emocional o trauma', 'Carril emocional: el CBCL ya lo explora; agregue una sola escala (CDI si hay ánimo bajo, CMAS-R si hay ansiedad); riesgo el mismo día si lo hay.', 'S:S5'],
            ['MED', 'Causa médica', 'Derivación antes de concluir.', '']] }] },

      { k: 'ESC', corto: 'Escalas', titulo: 'Escalas', con: 'Padres, docente, adolescente', dur: '1 a 2 semanas', ruta: 'ESC',
        obj: 'Que las escalas regresen calificadas antes de S3.',
        aplicar: ['Registrar cada escala enviada (informante y fecha)', 'Recordatorio a la escuela', 'Calificar cada escala al recibirla'],
        mandar: ['Recordatorio al docente'],
        ojo: ['Un tamizaje positivo nunca es un diagnóstico: abre la profundidad'],
        dec: [{ id: 'ge_res', q: '¿Qué escalas salieron elevadas?', multi: 1, o: [
          ['snap', 'SNAP-IV: 6 o más síntomas (5 desde los 17) en un informante', 'Peldaño 4: pestaña TDAH, escalas.', 'P:TDAH'],
          ['srs', 'SRS-2 o ASRS: T 60 o más en dos informantes', 'Peldaño 2: Profundidad B, rama A (protocolo TEA).', 'P:TEA'],
          ['brief', 'BRIEF-2 (solo si se agregó): T 65 o más en un índice', 'Función ejecutiva; en adolescentes con NEUROPSI normal, rama E.', ''],
          ['cbcl', 'CBCL en rango clínico o SDQ del docente anormal', 'Carril emocional (rama C): ¿primario o secundario?', 'S:S5'],
          ['vine', 'Vineland-3 bajo', 'Peldaño 1: protocolo DI.', 'P:DI'],
          ['nada', 'Ninguna elevada', 'Directo a la batería base sin profundidad.', 'S:S2']] }] },

      { k: 'S2', corto: 'Capacidad', titulo: 'Sesión 2 · Primer contacto y capacidad general', con: 'Menor', dur: '60 min (90 si va el WISC)', ruta: 'S2',
        obj: 'Asentimiento, entrevista, examen mental y estimación de la capacidad con el Raven: el peldaño 1. El CI es complementario (consenso del Colegio Mexicano de Neuropsicología); la evidencia principal es NEUROPSI y ENI-2.',
        aplicar: ['Estado del día: lentes, durmió, desayunó, medicación', 'Asentimiento del menor', 'Entrevista y examen mental', 'Raven: Coloreado de 5 a 11 años, Estándar desde los 12 (15 a 20 min)', 'WISC-IV solo si el Raven sale en percentil 25 o menos, si hay sospecha de discapacidad intelectual o si la escuela pide el CI; WAIS-IV o BETA-III a los 17 y 18', 'Observación de conducta', 'Segunda revisión de la calificación'],
        mandar: [],
        ojo: ['Diferencia de 23 puntos o más entre índices: se reporta el ICG', 'Con peldaño 1 positivo, lo demás se compara con la edad mental'],
        dec: [{ id: 'g2_cap', q: 'Capacidad general (Raven; CIT o ICG si se aplicó el WISC)',
          auto: function (c) { var k = guCap(c); if (k.valor === null) { var pc = ruNum(ruD(c, 'S2').raven_pc); if (pc === null) return null; return { v: pc > 25 ? 'prom' : pc >= 10 ? 'bajo' : 'menor75', txt: 'En la Ruta: Raven percentil ' + pc + (pc <= 25 ? ' → aplicar WISC-IV' : '') }; } return { v: k.valor >= 85 ? 'prom' : k.valor >= 75 ? 'bajo' : 'menor75', txt: 'En la Ruta: ' + k.etiqueta + ' ' + k.valor + (k.interpretable === false ? ' (CIT no interpretable)' : '') }; },
          o: [['prom', '85 o más (Raven arriba del percentil 25)', 'Peldaño 1 negativo. Sigue S3.', 'S:S3'],
            ['bajo', '75 a 84', 'Probable límite: si hay rendimiento global bajo o dudas de autonomía, Vineland-3. La dificultad académica se juzga contra esta capacidad.', 'S:S3'],
            ['menor75', 'Menor de 75', 'Peldaño 1 positivo: validez de la prueba y conducta adaptativa (protocolo DI). Todo lo demás se compara con la edad mental.', 'P:DI']] }] },

      { k: 'S3', corto: 'NEUROPSI', titulo: 'Sesión 3 · NEUROPSI Atención y Memoria y tamizaje académico', con: 'Menor', dur: '90 min', ruta: 'S3',
        obj: 'Atención, memoria y funciones ejecutivas en tareas cara a cara, y un tamizaje académico de 20 minutos que decide la Profundidad A.',
        aplicar: ['NEUROPSI Atención y Memoria completa, en el orden del protocolo', 'Pausa breve a la mitad; anotar caída del rendimiento', 'Errores cualitativos (mantiene la regla, inhibe, persevera)', 'Tamizaje académico: lectura en voz alta de un minuto, dictado y copia, operaciones de su grado', 'Leer las escalas devueltas junto con los resultados'],
        mandar: [],
        ojo: ['NEUROPSI no diagnostica TDAH', 'Si la inatención aparece también en tareas sin lectura, hay dos problemas'],
        dec: [{ id: 'g3_afe', q: 'Atención y funciones ejecutivas (NEUROPSI)',
          auto: function (c) { var v = ruNum(ruD(c, 'S3').np_AFE); if (v === null) return null; return { v: v >= 85 ? 'normal' : v >= 70 ? 'leve' : 'grave', txt: 'En la Ruta: índice ' + v }; },
          o: [['normal', 'Normal (85 o más)', 'Con escalas de TDAH altas: rama D (aula) o, en adolescentes, rama E.', ''],
            ['leve', 'Alteración leve a moderada (70 a 84)', 'Con escalas elevadas, el TDAH sube; comprueba que no lo explique la lectura.', ''],
            ['grave', 'Alteración severa (menor de 70)', 'Revisa validez y capacidad: con capacidad baja, piensa en DI antes que en TDAH.', '']] },
          { id: 'g3_ta', q: '¿Se abre la Profundidad A?',
            auto: function (c) { try { var a = ruAbreS4(c); if (!a.tamizaje && !a.abre) return null; return { v: a.abre ? 'si' : 'no', txt: a.abre ? 'La Ruta sugiere abrirla: ' + a.razones.join('; ') : 'Tamizaje adecuado y sin hipótesis de lenguaje' }; } catch (e) { return null; } },
            o: [['si', 'Sí: tamizaje bajo o hipótesis de aprendizaje, lenguaje o motora', 'ENI-2 por dominios en la Profundidad A.', 'S:S4'], ['no', 'No', 'Se omite la Profundidad A; ¿queda otra rama? Profundidad B o gabinete.', 'S:S5']] }] },

      { k: 'S4', corto: 'Profundidad A', titulo: 'Sesión 4 · Profundidad A (condicional)', con: 'Menor', dur: '90 min', ruta: 'S4',
        obj: 'Pruebas de la rama abierta. En la Ruta: académico y lenguaje con la ENI-2 (Test Barcelona desde los 17), solo los dominios que separan las hipótesis.',
        aplicar: ['ENI-2: metalingüísticas, lectura (no palabras, velocidad, comprensión), escritura, cálculo o lenguaje, según la hipótesis', 'Denominación rápida si hay queja lectora', 'Bender-Koppitz (5 a 11 años)', 'Segunda lengua: los cuatro datos que la separan del TEAp', 'Cuadernos y reportes escolares'],
        mandar: [],
        ojo: ['Un error se vuelve factor de Luria solo si aparece en dos tareas distintas', 'Aprendizaje: respuesta a seis meses de apoyo'],
        dec: [{ id: 'g4_aca', q: '¿Qué mostró?', multi: 1, o: [
            ['lect', 'Lectura o escritura en percentil 10 o menos, persistente', 'Peldaño 5: protocolo Lenguaje y aprendizaje.', 'P:LEN'],
            ['oral', 'Lenguaje oral bajo', 'Peldaño 3: protocolo Lenguaje y aprendizaje.', 'P:LEN'],
            ['calc', 'Cálculo bajo', 'Aprendizaje en matemáticas.', 'P:LEN'],
            ['motor', 'Bender o motricidad bajos', 'Rama F: terapia ocupacional.', 'S:S5'],
            ['normal', 'Sin dificultad', 'El aprendizaje baja.', '']] },
          { id: 'g4_sup', q: 'Punto de control: ¿queda otra rama abierta?',
            auto: function (c) { var r = guRamas(c); return { v: r.length ? 'si' : 'no', txt: r.length ? 'La Ruta abre: ' + r.map(function (x) { return x.k + ' (' + x.nombre + ')'; }).join(', ') : 'La Ruta no abre ninguna rama' }; },
            o: [['si', 'Sí', 'Profundidad B.', 'S:S5'], ['no', 'No', 'Directo al gabinete.', 'S:GAB']] }] },

      { k: 'S5', corto: 'Profundidad B', titulo: 'Sesión 5 · Profundidad B (opcional)', con: 'Menor, padres o escuela', dur: '60 a 150 min', ruta: 'S5',
        obj: 'Segunda rama, entrevistas estandarizadas e informantes. Solo los datos que desempatan.',
        aplicar: ['Rama A (autismo): ADI-R y ADOS-2 con capacitación oficial; I.D.E.A.; Vineland-3', 'Rama B (DI): validez y Vineland-3 a padres (ABAS-3 al maestro solo si hace falta un segundo informante)', 'Rama C (emoción): entrevista a solas, escalas, protocolo de riesgo', 'Rama D: observación en el aula', 'Rama E: BANFE-3 o funciones ejecutivas de ENI-2', 'Rama F: terapia ocupacional'],
        mandar: ['Autorización de la escuela si se observa en el aula'],
        ojo: ['Si la inatención empezó antes que la tristeza y aparece en calma, es primaria del neurodesarrollo'],
        dec: [{ id: 'g5_rama', q: 'Rama(s) que se abren', multi: 1,
          auto: function (c) { var r = guRamas(c); return r.length ? { v: r.map(function (x) { return x.k; }), txt: 'La Ruta abre: ' + r.map(function (x) { return x.k + ' · ' + x.razones.join('; '); }).join(' | ') } : null; },
          o: [['A', 'A · Autismo', 'Protocolo TEA.', 'P:TEA'], ['B', 'B · Discapacidad intelectual', 'Protocolo DI.', 'P:DI'], ['C', 'C · Emoción, trauma y riesgo', 'Decide si es primario o secundario.', ''], ['D', 'D · Observación en el aula', 'Cuando padres y maestra no coinciden.', ''], ['E', 'E · Funciones ejecutivas (adolescentes)', '', ''], ['F', 'F · Coordinación motora', 'Terapia ocupacional.', '']] }] },

      { k: 'GAB', corto: 'Gabinete', titulo: 'Gabinete · Integración y diagnóstico en tres niveles', con: 'Evaluador y supervisor', dur: '3 a 4 h', ruta: 'S6',
        obj: 'Calificación, integración e informe: funcional, sindrómico (Luria) y nosológico (DSM-5-TR).',
        aplicar: ['Matriz: cada peldaño con a favor, en contra o falta dato', 'Con peldaño 1 positivo, todo contra la edad mental', 'Por cada problema: si lo quito, ¿desaparece el otro?', 'Dos diagnósticos solo con evidencia propia de cada uno', 'Factores de Luria confirmados en dos tareas', 'Listas DSM-5-TR con evidencia por fuente', 'Firma del supervisor'],
        mandar: [],
        ojo: ['Cada trastorno tiene su cláusula de exclusión: E en TEA y TDAH, D en lenguaje, aprendizaje y coordinación; la DI no tiene, pero sin escala adaptativa no hay diagnóstico', 'TDAH y aprendizaje juntos solo si la inatención aparece fuera de la tarea académica afectada', 'Si la evidencia es incompleta: provisional con fecha de revaloración'],
        dec: [{ id: 'g6_conc', q: 'Conclusión', o: [['dx', 'Diagnóstico firme', 'Prepara la devolución.', 'S:S6'], ['prov', 'Provisional', 'Apoyos ya y fecha de revaloración.', 'S:S6'], ['no', 'No cumple criterios en este momento', 'Explica qué sí se encontró y qué vigilar.', 'S:S6']] }] },

      { k: 'S6', corto: 'Devolución', titulo: 'Sesión 6 · Devolución a padres y al menor', con: 'Padres; el menor al final', dur: '60 a 75 min', ruta: 'S7',
        obj: 'Resultados, plan y entrega del informe con el método EPICEE.',
        aplicar: ['EPICEE', 'Frases modelo según el resultado', 'Preguntas frecuentes de los padres', 'Devolución al menor según su edad', 'Entregar el informe firmado; acuse'],
        mandar: ['Informe neuropsicológico', 'Cartas de derivación'],
        ojo: ['Empezar por las fortalezas', 'Qué no decir: etiquetas, pronósticos cerrados, tecnicismos'], dec: [] },

      { k: 'S7', corto: 'Escuela', titulo: 'Sesión 7 · Escuela (opcional)', con: 'Docente, con permiso', dur: '30 a 45 min', ruta: 'S8',
        obj: 'Entrega del informe escolar y acuerdos.',
        aplicar: ['Autorización escrita de los padres', 'Informe escolar en el lenguaje de la SEP: barreras y ajustes razonables', '3 a 5 ajustes concretos', 'Fecha de revisión conjunta'],
        mandar: ['Informe escolar (nunca el completo)'],
        ojo: ['Ajustes medibles: «dividir la hoja en dos mitades», no «darle más atención»'], dec: [] }
    ]
  },

  /* ======================= TDAH (Manual técnico de TDAH) ======================= */
  TDAH: {
    nombre: 'TDAH', icono: '⚡', edad: '4 años en adelante', enRuta: 1,
    desc: 'Manual técnico de TDAH. Regla de oro 3×2: tres fuentes de información, dos contextos. No hay una prueba de TDAH: el diagnóstico se sostiene en la historia, la entrevista estructurada con ejemplos y los informantes. Duración: llamada, 1 a 2 semanas de escalas, 3 a 4 sesiones, gabinete y devolución. Cada paso abre su sección en la pestaña ⚡ TDAH del caso.',
    ses: [
      { k: 'T0', corto: 'Llamada', titulo: 'Sesión 0 · Llamada de encuadre', tdah: 'ruta', con: 'Quien llama', dur: '20 a 30 min',
        obj: 'Decidir si el caso entra, quiénes serán los informantes y qué escalas salen hoy mismo. No es administrativa.',
        aplicar: ['Quién llama y qué relación tiene con el paciente', 'Qué le preocupa, textual y entre comillas', 'Edad y grado (o situación laboral en adultos)', 'Desde cuándo: «¿cuándo fue la primera vez que alguien le dijo que esto pasaba?»', 'Dónde pasa: escuela, casa, abuelos, deporte', 'Qué le está costando: calificaciones, amigos, castigos, accidentes', 'Sueño: hora de dormir y de levantarse, ronquido, pantallas', 'Tamizaje auditivo: si se hizo, cuándo y qué dijo', 'Diagnósticos, evaluaciones y tratamientos previos, medicación actual y pasada', 'Riesgo: autolesión, agresión grave, consumo, ideas de hacerse daño', 'Segundo informante: nombre y forma de contacto', 'Puerta de entrada (1 a 6) y población especial'],
        mandar: ['Escalas a padres y escuela hoy mismo', 'Decir el calendario y el costo total, y que el proceso no avanza hasta que la escuela devuelve su escala'],
        ojo: ['Sueño, audición, situación médica y riesgo se resuelven antes de aplicar la primera escala'],
        dec: [{ id: 't0_prev', q: 'Sueño, audición, situación médica y riesgo', o: [['ok', 'Todo verificado', 'Envía escalas y agenda la historia clínica.', 'S:ESC'], ['problema', 'Hay algo pendiente', 'Resuélvelo o documéntalo antes de la primera escala (un niño que duerme poco no es evaluable).', 'T:ruta'], ['riesgo', 'Hay riesgo activo', 'Primero se atiende el riesgo (protocolo de riesgo).', 'T:riesgo']] }] },
      { k: 'ESC', corto: 'Escalas', titulo: 'Envío y recepción de escalas', tdah: 'escalas', con: 'Padres, escuela, autoinforme', dur: '1 a 2 semanas',
        obj: 'Tener la mirada dimensional de dos contextos antes de la entrevista.',
        aplicar: ['SNAP-IV de padres (Conners o Vanderbilt solo si padres y docente no coinciden)', 'SNAP-IV del docente (en secundaria, tutor y un maestro de materia exigente)', 'Autoinforme desde los 8 años; indispensable en adolescentes', 'Adultos: ASRS v1.1 y observador actual', 'Calificar cada escala con los cortes de su informante'],
        mandar: ['Recordatorio a la escuela a la semana'],
        ojo: ['Si los informantes no coinciden: no se promedia', 'Busca un tercer informante y pide ejemplos de los ítems donde más difieren', 'La discrepancia se escribe en el informe con su interpretación'],
        dec: [{ id: 'te_inf', q: 'Informantes',
          auto: function (c) { try { var s = ruEscalasDe(c, 'SNAP-IV'); var p = s.some(function (x) { return /padre|madre/i.test(x.Informante); }), m = s.some(function (x) { return /maestr|docent/i.test(x.Informante); }); return { v: p && m ? 'dos' : (p || m) ? 'uno' : '', txt: 'SNAP-IV en la Ruta: ' + (p ? 'padres ✓ ' : 'padres ✗ ') + (m ? 'maestro ✓' : 'maestro ✗') }; } catch (e) { return null; } },
          o: [['dos', 'Dos contextos devueltos', 'Sigue con la historia clínica.', 'S:T1'], ['uno', 'Solo un contexto', 'El criterio C es el cuello de botella en niños: consigue el segundo antes de seguir.', 'T:escalas'], ['dif', 'No coinciden entre sí', 'No promedies: tercer informante y ejemplos por ítem.', 'T:escalas']] }] },
      { k: 'T1', corto: 'Historia', titulo: 'Sesión 1 · Historia clínica y consentimiento', tdah: 'ruta', con: 'Padres (y el paciente si es adolescente)', dur: '90 min',
        obj: 'Historia del desarrollo y del problema, con documentos de la infancia para el criterio B.',
        aplicar: ['Consentimiento informado y aviso de privacidad', 'Embarazo, desarrollo, historia escolar año por año', 'Historia familiar de TDAH (es altamente familiar)', 'Adversidad, cambios recientes y contexto bilingüe', 'Revisión de boletas y reportes de primaria'],
        mandar: ['Pedir boletas, cartas o citatorios de primaria que falten'],
        ojo: ['Sin documentos ni informante de la infancia, la limitación se declara en el informe'], dec: [] },
      { k: 'T2', corto: 'Entrevista', titulo: 'Sesión 2 · Entrevista diagnóstica estructurada', tdah: 'entrevista', con: 'Padres; el paciente si es adolescente o adulto', dur: '90 a 120 min',
        obj: 'Es el centro del proceso: los 18 síntomas, con ejemplo, en el presente y en la infancia.',
        aplicar: ['DIVA-5 (o versión jóvenes o ID) o entrevista tipo K-SADS', 'Un ejemplo por síntoma: si no hay ejemplo, no se marca', 'Fijar el periodo: «en los últimos seis meses» y «cuando iba en primaria»', 'No sugerir la respuesta', 'Traducir el síntoma a la edad', 'Separar síntoma («¿pasa?») de deterioro («¿qué le cuesta?»)', 'Preguntar la cláusula de exclusión del criterio A: ¿no lo hace por oposición o por no entender?'],
        mandar: [],
        ojo: ['La cláusula de exclusión del criterio A se olvida siempre'],
        dec: [{ id: 't2_umb', q: 'Umbral (6 por dimensión; 5 desde los 17)', o: [['ambas', 'Inatención e hiperactividad-impulsividad', 'Presentación combinada probable.', 'S:T3'], ['inat', 'Solo inatención', 'Presentación con predominio de falta de atención probable.', 'S:T3'], ['hi', 'Solo hiperactividad-impulsividad', 'Presentación hiperactiva-impulsiva probable.', 'S:T3'], ['no', 'No llega al umbral', 'Revisa en el gabinete qué combinación resulta.', 'S:GAB']] }] },
      { k: 'T3', corto: 'Neuropsicológica', titulo: 'Sesión 3 · Evaluación cognitiva y neuropsicológica', tdah: 'gabinete', con: 'Paciente', dur: '2 a 4 h, divisibles',
        obj: 'No diagnostica TDAH. Aporta el criterio E, el nivel de desarrollo contra el que se juzgan los síntomas, el perfil para intervenir y lo que no se había visto.',
        aplicar: ['Inteligencia (WISC-IV, BETA-III o WAIS)', 'NEUROPSI Atención y Memoria o batería de funciones ejecutivas', 'Lectura, escritura y cálculo: buscar un TEAp acompañante', 'Observación de conducta durante la prueba'],
        mandar: [],
        ojo: ['Pruebas normales no descartan TDAH', 'Frase: «las pruebas describen cómo funciona, no deciden si tiene TDAH»'], dec: [] },
      { k: 'GAB', corto: 'Gabinete', titulo: 'Gabinete: el algoritmo en ocho pasos', tdah: 'criterios', con: 'Evaluador (y supervisor)', dur: '4 a 6 h',
        obj: 'Pasar de los datos al diagnóstico criterio por criterio.',
        aplicar: ['1. ¿Datos completos? Dos informantes, entrevista, evaluación cognitiva, sueño y audición', '2. Qué dice cada informante, por separado (tres líneas)', '3. Criterio A: cuántos síntomas y de cuáles', '4. Criterio B: evidencia de inicio antes de los 12 años', '5. Criterio C: dos o más contextos', '6. Criterio D: deterioro documentado y en qué áreas', '7. Criterio E: al menos tres alternativas consideradas y descartadas', '8. Comorbilidad (dos tercios tienen al menos una)'],
        mandar: [],
        ojo: ['La presentación se decide por los últimos seis meses'],
        dec: [{ id: 'tg_comb', q: 'Combinación de resultados', o: [
          ['conv', 'Escalas altas en 2 contextos + entrevista cumple', 'Convergencia positiva. Revisa criterio E y comorbilidad antes de escribir.', 'T:diferencial'],
          ['sint', 'Escalas altas + entrevista no cumple', 'Síntomas sin trastorno: el diagnóstico suele no ser TDAH; el informe dice qué sí es.', 'T:diferencial'],
          ['sinconf', 'Entrevista cumple + escalas no altas', 'Trastorno sin confirmación dimensional (compensa, niña inatenta, familia que normaliza). Se puede diagnosticar explicando por qué pesa el juicio clínico.', 'T:criterios'],
          ['neg', 'Ni escalas ni entrevista', 'Convergencia negativa: escribe qué sí encontraste y qué señales motivarían reevaluar.', 'T:devolucion']] }] },
      { k: 'T4', corto: 'Devolución', titulo: 'Sesión 4 · Devolución', tdah: 'devolucion', con: 'Padres; después el paciente', dur: '60 min',
        obj: 'Explicar el diagnóstico, responder las preguntas difíciles y entregar el plan.',
        aplicar: ['Impresión diagnóstica: código, presentación, gravedad y especificadores; en qué se sostiene; qué se descartó; qué quedó incierto; qué sigue', 'Preguntas frecuentes: medicación, si se quita, culpa, escuela', 'Documento para la escuela con ajustes concretos', 'Cartas de derivación (pediatría siempre; valoración farmacológica sin recomendar fármaco ni dosis)'],
        mandar: ['Informe', 'Documento escolar'], ojo: [], dec: [] },
      { k: 'SEG', corto: 'Seguimiento', titulo: 'Seguimiento', tdah: 'seguimiento', con: 'Padres y paciente', dur: 'Cada 4 a 12 semanas',
        obj: 'Medir la respuesta a los apoyos (y al tratamiento médico, si lo hay) con las mismas escalas.',
        aplicar: ['Repetir SNAP-IV de padres y maestro', 'Registrar efectos reportados', 'Programar la próxima cita'],
        mandar: ['SNAP-IV de seguimiento'], ojo: [], dec: [] }
    ]
  },

  /* ======================= TEA (Manual técnico de autismo con ADOS-2 y ADI-R) ======================= */
  TEA: {
    nombre: 'TEA', icono: '🧩', edad: '12 meses en adelante', enRuta: 1,
    desc: 'Manual técnico de autismo con ADOS-2 y ADI-R. Regla 3×2: observación directa, historia estructurada y un segundo contexto. 4 a 6 sesiones presenciales, más llamada y gabinete. ADOS-2 y ADI-R solo con capacitación oficial; si no se tienen, la pestaña «Sin ADOS» dice cómo cubrir sus dos funciones.',
    ses: [
      { k: 'A0', tea: 'ruta', corto: 'Llamada', titulo: 'Sesión 0 · Llamada de encuadre', con: 'Quien llama', dur: '20 a 30 min',
        obj: 'Decidir si entra (puerta 1), qué se atiende antes (puerta 2) y qué módulo del ADOS-2 corresponde (puerta 3).',
        aplicar: ['Qué le preocupa y quién lo sugirió', 'Edad, escolaridad y situación médica y medicamentos', 'Puerta 2: audición, visión, riesgo activo, cuadro médico o fármaco reciente', 'Módulo: ¿dice palabras sueltas?', '¿Junta dos o tres palabras que él arma (no memorizadas)?', '¿Puede contar algo que pasó ayer y que usted entienda?', 'Quién será el informante del ADI-R (quien convivió de 4 a 5 años)', 'Calendario y costo total'],
        mandar: ['SRS-2 a padres y escuela', 'Videos caseros de los primeros años', 'Estudios de audición'],
        ojo: ['El módulo se elige por lenguaje y edad; el error frecuente es elegir solo por edad', 'Un niño que no responde a su nombre puede no oír'],
        dec: [{ id: 'a0_mod', q: 'Módulo del ADOS-2 probable', o: [['T', 'T · 12 a 30 meses, sin frases', 'Requiere edad no verbal de 12 meses y marcha independiente.', 'S:A1'], ['1', '1 · 31 meses o más, sin frases', '', 'S:A1'], ['2', '2 · Frases sin fluidez', '', 'S:A1'], ['3', '3 · Niño o adolescente joven fluido', '', 'S:A1'], ['4', '4 · Adolescente mayor o adulto fluido', 'Verifica qué algoritmo del Módulo 4 tiene tu manual.', 'S:A1']] }] },
      { k: 'A1', tea: 'historia', corto: 'Historia', titulo: 'Sesión 1 · Historia clínica y consentimiento', con: 'Padres', dur: '90 min',
        obj: 'Historia del desarrollo con las preguntas que el criterio A, B y C exigen.',
        aplicar: ['Embarazo, parto y primeros días', 'Hitos motores y de lenguaje con fechas', 'Lenguaje: ecolalia, tercera persona, uso funcional', 'Historia social desde el primer año: sonrisa social, respuesta al nombre, señalar para mostrar', 'Conductas restringidas y repetitivas, apegos a objetos', 'Perfil sensorial', 'Pérdidas y regresiones: qué, a qué edad', 'Contexto familiar, escolar, cultural e idiomas'],
        mandar: ['Solicitud a la escuela (segundo contexto)'],
        ojo: ['Una pérdida de habilidades es alarma médica hasta demostrar lo contrario'], dec: [] },
      { k: 'A2', tea: 'adir', corto: 'ADI-R', titulo: 'Sesión 2 · ADI-R', con: 'Informante principal', dur: '2 a 3 h, divisible',
        obj: 'Historia del desarrollo estructurada y codificada.',
        aplicar: ['Aplicar con capacitación oficial', 'Codificar con ejemplos concretos', 'Algoritmo diagnóstico (y el de conducta actual)', 'De 12 a 47 meses: algoritmos de Kim y Lord'],
        mandar: [],
        ojo: ['Para cumplir hacen falta los cuatro dominios, no tres de cuatro', 'El dominio D (anormalidad a los 36 meses o antes) hunde casos de inicio visible tardío: ahí manda el DSM-5-TR'],
        dec: [{ id: 'a2_adir', q: 'ADI-R: cortes A ≥10, B ≥8 (≥7 no verbales), C ≥3, D ≥1', o: [['cumple', 'Cumple los cuatro dominios', '', 'S:A3'], ['no', 'No cumple', 'Revisa si falló solo el dominio D.', 'S:A3'], ['na', 'No se aplicó', 'Usa la historia estructurada sustituta (pestaña «Sin ADOS»).', 'S:SIN']] }] },
      { k: 'A3', tea: 'ados', corto: 'ADOS-2', titulo: 'Sesión 3 · ADOS-2', con: 'Paciente', dur: '60 a 90 min con preparación y cierre',
        obj: 'Observación directa estandarizada.',
        aplicar: ['Confirmar el módulo al ver al paciente (si no corresponde, se cambia)', 'Aplicar las actividades del módulo', 'Codificar en cuanto termine', 'Algoritmo y puntuación comparativa (CSS 1 a 10)'],
        mandar: [],
        ojo: ['Verifica los cortes contra tu manual: Módulo 3 autismo ≥9, espectro 7 a 8', 'Falsos positivos en psicosis, ansiedad social grave o trauma', 'El ADOS-2 no ve el camuflaje ni la historia'],
        dec: [{ id: 'a3_ados', q: 'ADOS-2', o: [['pos', 'Autismo o espectro autista', '', 'S:A4'], ['neg', 'No espectro', '', 'S:A4'], ['na', 'No se aplicó', 'Usa la observación sustituta (pestaña «Sin ADOS»).', 'S:SIN']] }] },
      { k: 'A4', tea: 'comp', corto: 'Complementaria', titulo: 'Sesión 4 · Evaluación complementaria (no es opcional)', con: 'Paciente, padres, escuela', dur: '1 a 3 sesiones',
        obj: 'Sin cognición, lenguaje y conducta adaptativa no se puede aplicar el criterio E.',
        aplicar: ['Cognición: WISC-IV, WPPSI-IV o medida no verbal', 'Lenguaje: nivel estructural y pragmático', 'Conducta adaptativa: Vineland-3', 'Perfil Sensorial 2 solo si hay reacciones sensoriales', 'Comorbilidad y diferencial por hipótesis (SNAP-IV, ansiedad, ánimo)', 'Segundo contexto: escuela o pares'],
        mandar: ['Vineland-3 a padres (el SDQ del docente ya va en la batería mínima)'], ojo: [], dec: [] },
      { k: 'GAB', tea: 'gabinete', corto: 'Gabinete', titulo: 'Gabinete: cuadrantes y algoritmo en siete pasos', con: 'Evaluador (y supervisor)', dur: '4 a 8 h',
        obj: 'Cruzar observación e historia y decidir criterio por criterio.',
        aplicar: ['1. ¿Datos completos? (cognición, lenguaje, conducta adaptativa)', '2. ¿Audición documentada?', '3. Qué dice cada fuente, por separado (ADOS-2, ADI-R, segundo contexto)', '4. ¿Convergen? (cuadrantes)', '5. DSM-5-TR criterio por criterio: A (3 de 3) y B (2 de 4)', '6. Al menos dos alternativas consideradas y descartadas', '7. Comorbilidad', 'Especificadores: con o sin déficit intelectual, con o sin deterioro del lenguaje, afección asociada, nivel de apoyo'],
        mandar: [],
        ojo: ['Imitadores: DI, trastorno del lenguaje, comunicación social pragmática, TDAH, ansiedad social y mutismo selectivo, trauma y privación, psicosis, TOC'],
        dec: [{ id: 'ag_cuad', q: 'Cuadrante',
          auto: function (c) { if (typeof TE !== 'undefined' && c && TE.casoId === c.CasoID) { var q = dxConCaso(c, teCuadrante); if (q) return { v: 'c' + q.k, txt: 'Según la pestaña 🧩 TEA' }; } var d = guDecs('TEA'), a = d.a3_ados, b = d.a2_adir; if (!a || !b || a === 'na' || b === 'na') return null; return { v: a === 'pos' ? (b === 'cumple' ? 'c1' : 'c2') : (b === 'cumple' ? 'c3' : 'c4'), txt: 'Según lo marcado en S2 y S3' }; },
          o: [['c1', '1 · ADOS-2 sí y ADI-R sí', 'Convergencia positiva. Aun así revisa criterio E y diferencial.', 'S:A5'],
            ['c2', '2 · Solo observación (ADI-R no)', 'Informante que minimiza, inicio tardío o falso positivo del ADOS-2: segundo informante, dominio D con ejemplos, boletas tempranas.', 'S:A5'],
            ['c3', '3 · Solo historia (ADOS-2 no)', 'Camuflaje, sesión no representativa o sobrerreporte: observación con pares, video doméstico, repetir otro día.', 'S:A5'],
            ['c4', '4 · Ninguno', 'Autismo improbable: escribe qué sí hay y qué señales motivarían reevaluar.', 'S:A5']] }] },
      { k: 'A5', tea: 'devolucion', corto: 'Devolución', titulo: 'Sesión 5 · Devolución, informe y escuela', con: 'Padres; después el paciente; escuela', dur: '60 min',
        obj: 'Decir el diagnóstico con EPICEE, responder las seis preguntas de siempre y dejar un plan.',
        aplicar: ['EPICEE', 'Cómo se dice el diagnóstico (o «no hay autismo», o «no se puede concluir»)', 'Derivaciones médicas con la pregunta explícita para cada colega', 'Recomendaciones: intervenciones, escuela, familia, seguimiento', 'Documento para la escuela con ajustes concretos'],
        mandar: ['Informe', 'Documento escolar'], ojo: [], dec: [] },
      { k: 'SIN', tea: 'ados', corto: 'Sin ADOS', titulo: 'Si no se tienen ADOS-2 ni ADI-R: reemplazos', con: 'Evaluador', dur: '—',
        obj: 'Cubrir con otras herramientas las dos funciones: observación directa estandarizada e historia del desarrollo estructurada. Recuperar la disciplina del protocolo por otros medios.',
        aplicar: ['Observación: CARS-2 (ST menores de 6 o CI bajo; HF fluidos de 6 o más con CI > 80) con observación propia', 'Otros: BOSA, STAT (2 a 3 años), MIGDAS-2, protocolo de observación estructurada propio', 'Historia: entrevista estructurada basada en criterios, MIGDAS-2, 3di, DISCO; SCQ como apoyo', 'Dimensión: SRS-2, ASRS, GARS-3', 'Adultos: RAADS-R, AQ, CARS2-HF'],
        mandar: ['CARS2-QPC a padres', 'SCQ solo si la SRS-2 sale dudosa'],
        ojo: ['Sin instrumentos estandarizados pierdes comparabilidad y defensa ante una segunda opinión: escríbelo como limitación'], dec: [] }
    ]
  },

  /* ======================= DI / LÍMITE ======================= */
  DI: {
    tabRuta: 'DI', enRuta: 1, nombre: 'DI / límite', icono: '📐', edad: '6 a 18 años',
    desc: 'Rama B del manual 6-18 y DSM-5-TR: el diagnóstico exige capacidad baja Y déficit adaptativo, con inicio en el desarrollo. La gravedad se define por el funcionamiento adaptativo, no por el CI.',
    ses: [
      { k: 'B1', mx: 'validez', titulo: 'Validez de la medida intelectual', con: 'Evaluador', dur: 'Tras S2',
        obj: 'Asegurar que el CI bajo no se debe a cooperación, lengua, sensorial o ansiedad.',
        aplicar: ['Cooperación y esfuerzo durante la prueba', 'Lengua de la prueba frente a la lengua del niño', 'Vista y oído revisados', 'Si hay duda: medida no verbal (Raven, BETA-III)'],
        mandar: [],
        ojo: ['Un CI no válido no se interpreta'],
        dec: [{ id: 'b1_val', q: '¿La medida es válida?', o: [['si', 'Sí', 'Sigue con la capacidad y su intervalo.', 'S:B2'], ['duda', 'Hay duda', 'Aplica una medida no verbal antes de seguir.', '']] }] },
      { k: 'B2', mx: 'validez', titulo: 'Capacidad con intervalo de confianza', con: 'Evaluador', dur: 'Tras S2',
        obj: 'Ubicar la capacidad considerando el error de medida (zona de 65 a 75).',
        aplicar: ['CIT con intervalo de confianza; ICG si el CIT no es interpretable', 'Comparar con la medida no verbal si se aplicó'],
        mandar: ['Vineland-3 a padres'],
        ojo: ['El DSM-5-TR no fija un corte de CI rígido: considera el error de medida'],
        dec: [{ id: 'b2_ci', q: 'Capacidad',
          auto: function (c) { var k = guCap(c); if (k.valor === null) return null; return { v: k.valor <= 75 ? 'di' : k.valor < 85 ? 'lim' : 'prom', txt: 'En la Ruta: ' + k.etiqueta + ' ' + k.valor }; },
          o: [['di', 'Hasta 75 (zona de DI)', 'La conducta adaptativa decide.', 'S:B3'], ['lim', '76 a 84 (límite)', 'Probable funcionamiento intelectual límite; aun así mide la conducta adaptativa.', 'S:B3'], ['prom', '85 o más', 'No hay DI. Vuelve al protocolo general.', 'P:GEN']] }] },
      { k: 'B3', mx: 'adapt', titulo: 'Conducta adaptativa (obligatoria)', con: 'Padres y maestro', dur: '45 a 60 min',
        obj: 'Medir el funcionamiento conceptual, social y práctico en la vida diaria.',
        aplicar: ['Vineland-3 en entrevista a los padres', 'ABAS-3 al maestro solo si hace falta un segundo informante', 'Ejemplos concretos de autonomía según la edad'],
        mandar: [],
        ojo: ['Un CI de 68 con conducta adaptativa promedio no es DI; un CI de 72 con déficit adaptativo marcado puede serlo'],
        dec: [{ id: 'b3_ad', q: 'Conducta adaptativa', o: [['def', 'Déficit en al menos un dominio', 'Con capacidad baja e inicio en el desarrollo: DI. Define la gravedad.', 'S:B4'], ['ok', 'Adecuada', 'No es DI. Si la capacidad es 70 a 84: funcionamiento intelectual límite.', 'S:B5']] }] },
      { k: 'B4', mx: 'causa', titulo: 'Inicio, gravedad y causa', con: 'Evaluador', dur: 'Integración',
        obj: 'Confirmar el inicio en el desarrollo, graduar la gravedad y buscar la causa.',
        aplicar: ['Historia de inicio en el periodo del desarrollo', 'Gravedad (leve, moderada, grave, profunda) por dominio adaptativo', 'Derivación a genética si no hay causa conocida', 'Pediatría: crecimiento, audición, visión'],
        mandar: ['Carta a genética o pediatría'], ojo: [], dec: [] },
      { k: 'B5', mx: 'dif', titulo: 'Diferencial y especificadores', con: 'Evaluador', dur: 'Integración',
        obj: 'Separar la DI de lo que baja el rendimiento sin ser DI.',
        aplicar: ['TEAp (capacidad normal con dificultad específica)', 'Trastorno del lenguaje (el ICV baja más)', 'TDAH (memoria de trabajo y velocidad bajas)', 'Privación ambiental o escolaridad insuficiente, segunda lengua', 'TEA acompañante'],
        mandar: [], ojo: ['El funcionamiento intelectual límite (CI de 71 a 84 sin déficit adaptativo marcado) no es un trastorno: se registra como condición que requiere atención (R41.83) y sí amerita ajustes escolares', 'Nunca se diagnostica con un solo CI ni sin escala adaptativa'], dec: [] },
      { k: 'B6', mx: 'dev', titulo: 'Devolución y escuela', con: 'Padres y escuela', dur: 'S7 y S8',
        obj: 'Explicar qué puede hacer hoy, qué apoyos necesita y cómo se mide el avance.',
        aplicar: ['Explicar sin etiquetas que limiten', 'Ajustes curriculares y USAER', 'Metas de autonomía para casa', 'Reevaluación en 2 a 3 años'],
        mandar: ['Informe escolar con ajustes'], ojo: [], dec: [] }
    ]
  },

  /* ======================= LENGUAJE / APRENDIZAJE ======================= */
  LEN: {
    tabRuta: 'LEN', enRuta: 1, nombre: 'Lenguaje y aprendizaje', icono: '📖', edad: '6 a 18 años',
    desc: 'Hipótesis H2 (trastorno específico del aprendizaje) y H8 (lenguaje) del manual 6-18. Primero se descarta lo sensorial, la falta de oportunidad y la segunda lengua; después se busca el factor de Luria que explica el error.',
    ses: [
      { k: 'L1', mx: 'desc', titulo: 'Descartar lo que lo imita', con: 'Padres', dur: 'S0 y S1',
        obj: 'Que la dificultad no se explique por vista, oído, asistencia irregular, enseñanza insuficiente o segunda lengua.',
        aplicar: ['Vista y oído revisados', 'Asistencia y cambios de escuela', 'Lenguas de la casa y de la escuela; en qué lengua aprendió a leer', 'Apoyos recibidos y por cuánto tiempo'],
        mandar: ['Cuadernos, boletas y reportes de años anteriores'],
        ojo: ['El DSM-5-TR pide al menos 6 meses de intervención dirigida antes de diagnosticar TEAp'], dec: [] },
      { k: 'L2', mx: 'hist', titulo: 'Historia del lenguaje y familiar', con: 'Padres', dur: 'En S1',
        obj: 'Ubicar el inicio de la dificultad y el componente familiar.',
        aplicar: ['Hitos: primeras palabras, frases, inteligibilidad', 'Terapia de lenguaje previa', 'Familiares con dificultad para leer o con trastorno del lenguaje', 'Dónde aparece: lectura, escritura, cálculo, lenguaje oral'], mandar: [], ojo: [], dec: [] },
      { k: 'L3', mx: 'desc', titulo: 'Capacidad y perfil de índices', con: 'Paciente', dur: 'S2',
        obj: 'Comprobar que la capacidad no explica la dificultad y ver si el lenguaje baja el ICV.',
        aplicar: ['Raven primero (no depende del lenguaje)', 'WISC-IV solo si el Raven sale en percentil 25 o menos: ICV frente a IRP', 'ICG si hay mucha dispersión'], mandar: [], ojo: [], dec: [] },
      { k: 'L4', mx: 'lect', titulo: 'ENI-2 por dominios', con: 'Paciente', dur: 'S4',
        obj: 'Medir la lectoescritura, el cálculo o el lenguaje oral y su velocidad.',
        aplicar: ['Metalingüísticas (conciencia fonológica)', 'Lectura: sílabas, palabras, NO PALABRAS, oraciones, comprensión, velocidad', 'Escritura: copia, dictado, recuperación escrita', 'Cálculo: conteo, mental, escrito, problemas', 'Lenguaje: repetición, expresión, comprensión', 'Segunda lengua: los cuatro datos'], mandar: [],
        ojo: ['Las no palabras separan la decodificación de la adivinación'],
        dec: [{ id: 'l4_dom', q: 'Dominio afectado', multi: 1, o: [
          ['lect', 'Lectura (percentil 10 o menos)', 'TEAp con dificultad en la lectura: precisión, velocidad o comprensión.', 'S:L5'],
          ['escr', 'Expresión escrita', 'TEAp con dificultad en la expresión escrita.', 'S:L5'],
          ['mat', 'Matemáticas', 'TEAp con dificultad matemática.', 'S:L5'],
          ['oral', 'Lenguaje oral (comprensión o expresión)', 'Trastorno del lenguaje: deriva a terapia de lenguaje.', 'S:L5'],
          ['h3', 'Lo explica la segunda lengua (3 o 4 datos en contra del TEAp)', 'No es TEAp: apoyo en la lengua de instrucción y reevaluar.', '']] }] },
      { k: 'L5', mx: 'dx', titulo: 'Factores de Luria y persistencia', con: 'Evaluador', dur: 'Integración',
        obj: 'Explicar el porqué del error y comprobar que persiste pese al apoyo.',
        aplicar: ['Factor confirmado en dos tareas distintas (por ejemplo, oído fonemático: sustituciones sordo-sonoro en síntesis, no palabras y dictado)', 'Persistencia tras 6 meses de apoyo', 'Rendimiento claramente por debajo de lo esperado para la edad'],
        mandar: [], ojo: [],
        dec: [{ id: 'l5_dx', q: 'Conclusión', o: [['teap', 'Trastorno específico del aprendizaje', 'Especifica el área y la gravedad (leve, moderada, grave).', 'S:L6'], ['leng', 'Trastorno del lenguaje', 'Deriva a terapia de lenguaje y vigila la lectoescritura.', 'S:L6'], ['no', 'No cumple todavía', 'Inicia apoyos y reevalúa en 6 meses (respuesta a la intervención).', 'S:L6']] }] },
      { k: 'L6', mx: 'dev', titulo: 'Devolución y escuela', con: 'Padres y escuela', dur: 'S7 y S8',
        obj: 'Explicar el perfil y dar ajustes que no dependan solo de leer.',
        aplicar: ['Explicar el factor afectado con palabras sencillas', 'Intervención específica (fonológica, de lenguaje o matemática)', 'Ajustes: evaluación oral, más tiempo, no leer en voz alta frente al grupo'],
        mandar: ['Informe escolar con ajustes'], ojo: [], dec: [] }
    ]
  }
};

/* ======================= PUERTAS POR MOTIVO ======================= */
function guPuerta(n, corto, dice, hip, tam, prof, prot) {
  return { k: 'P' + n, corto: corto, titulo: 'Puerta ' + n + ' · ' + dice, con: 'Según el motivo', dur: 'Se suma a la batería base',
    obj: 'Hipótesis en el orden de la escalera (siempre se empieza en el peldaño 0). El tamizaje se añade a la batería base; la profundidad solo si el tamizaje sale positivo. Si el motivo cabe en dos puertas, se aplican los tamizajes de ambas.',
    aplicar: hip, mandar: tam, ojo: [],
    dec: [{ id: 'pu' + n, q: '¿El tamizaje de esta puerta salió positivo?', o: [
      ['si', 'Sí', 'Profundidad: ' + prof, prot ? 'P:' + prot : ''],
      ['no', 'No', 'Sin sesiones de profundidad: directo al gabinete con la batería base.', '']] }] };
}
GU_PROT.PUE = {
  nombre: 'Por motivo 6-18', icono: '🚪', edad: '6 a 18 años',
  desc: 'Las once puertas del manual 6-18 (v2 general). El motivo de consulta elige la puerta. Todas pasan por los mismos filtros: peldaño 0, batería base, tamizaje específico y, solo si el tamizaje es positivo, profundidad. Batería base para todos: entrevista y anamnesis, CBCL o SDQ, solicitud al docente con SDQ (y SNAP-IV si es atención o conducta), examen mental, WISC (WAIS-IV a los 17 y 18), NEUROPSI Atención y Memoria, tamizaje académico de 20 min y preguntas de riesgo.',
  ses: [
    guPuerta(1, 'Atención', '«No pone atención, no se está quieto, todo se le olvida»', ['0 · Sueño, audición, ansiedad, violencia, rezago', '1 · Capacidad baja', '2 · TEA', '3 · No comprende instrucciones', '4 · TDAH', '5 · Aprendizaje'], ['SNAP-IV de padres y docente', 'Preguntar por el sueño en la entrevista'], 'BANFE-3 o funciones ejecutivas de ENI-2; lista DSM con padres; segunda medida de atención sostenida.', 'TDAH'),
    guPuerta(2, 'Lectura', '«No aprende a leer, lee lento, mala ortografía»', ['0 · Visión, audición, ausentismo, cambios de escuela, idioma', '1 · Capacidad', '3 · Lenguaje oral', '4 · Atención', '5 · Aprendizaje en lectura o escritura'], ['Lectura en voz alta de un minuto', 'Dictado y copia', 'Revisión de cuadernos'], 'ENI-2 lectura, escritura y habilidades metalingüísticas; denominación rápida; respuesta a seis meses de apoyo.', 'LEN'),
    guPuerta(3, 'Matemáticas', '«No puede con las matemáticas»', ['0 · Enseñanza, ansiedad ante los números', '1 · Capacidad', '4 · Memoria de trabajo', '5 · Aprendizaje en matemáticas; falla espacial'], ['Operaciones y problemas de su grado', 'Aritmética del WISC'], 'ENI-2 aritmética, habilidades espaciales y conceptuales.', 'LEN'),
    guPuerta(4, 'Lenguaje', '«No habla bien, no se le entiende, no entiende lo que le dicen»', ['0 · Audición (audiometría obligatoria), bilingüismo', '1 · Capacidad', '2 · TEA', '3 · Trastorno del lenguaje, fonológico o tartamudeo'], ['Comparar índice verbal con perceptual', 'Muestra de habla de tres minutos'], 'ENI-2 lenguaje y metalingüísticas; inteligencia no verbal; derivación a terapia de lenguaje para evaluación formal.', 'LEN'),
    guPuerta(5, 'Social', '«No tiene amigos, es raro, muy rígido, intereses extraños»', ['0 · Audición, acoso escolar, ansiedad social, trauma', '1 · Capacidad', '2 · TEA', '3 · Pragmática', '4 · Rechazo por impulsividad'], ['SRS-2 de padres y docente'], 'ADI-R y ADOS-2 con evaluador entrenado; Vineland-3; observación social estructurada.', 'TEA'),
    guPuerta(6, 'Atraso global', '«Va atrasado en todo, no madura»', ['0 · Audición, visión, privación, enfermedad, escolaridad', '1 · Discapacidad intelectual o funcionamiento limítrofe', '2 · TEA', '3 · Lenguaje'], ['WISC completo', 'Preguntas de autonomía en casa'], 'Vineland-3 o ABAS-3 (obligatorio); medida no verbal; derivación médica y genética.', 'DI'),
    guPuerta(7, 'Motor', '«Es torpe, mala letra, se cae, no puede con deportes»', ['0 · Visión, enfermedad neurológica', '1 · Capacidad', '4 · TDAH', '5 · Coordinación, disgrafía'], ['Copia de figura', 'Muestra de escritura', 'Signos neurológicos blandos', 'Cuestionario motor a padres'], 'ENI-2 habilidades construccionales y gráficas; derivación para prueba motora estandarizada.', ''),
    guPuerta(8, 'Tics', '«Hace tics, ruidos o movimientos repetidos»', ['0 · Medicamentos, afección neurológica', '2 · Estereotipias de TEA', '5 · Tics o estereotipias', 'Comorbilidad: TDAH, obsesiones'], ['Registro de tics: tipo, frecuencia, inicio, duración'], 'Derivación a neuropediatría; tamizaje de TDAH y de obsesiones y compulsiones.', ''),
    guPuerta(9, 'Cambio brusco', '«Iba bien y bajó de repente, cambió»', ['No es neurodesarrollo hasta demostrar inicio temprano', '0 · Depresión, ansiedad, acoso, violencia, consumo, sueño, enfermedad'], ['Entrevista a solas', 'Escalas de ánimo y ansiedad', 'CRAFFT desde los 12 años', 'Preguntas de riesgo'], 'Valoración clínica emocional; derivación médica si hay pérdida de habilidades; batería cognitiva al estabilizar.', ''),
    guPuerta(10, 'Conducta', '«Berrinches, desafía, agresivo, explota»', ['0 · Crianza, violencia, sueño', '1 · Capacidad', '2 · Rigidez de TEA', '3 · No logra expresarse', '4 · TDAH', 'Fuera de la escalera: negativista desafiante, ánimo'], ['CBCL', 'SNAP-IV con ítems de oposición'], 'según el peldaño que resulte positivo.', ''),
    guPuerta(11, 'Capacidad alta', '«Es muy inteligente pero se aburre y no entrega»', ['0 · Ansiedad, perfeccionismo', 'Capacidad alta; doble excepcionalidad'], ['WISC completo con análisis por índices'], 'SNAP-IV si hay quejas de atención; SRS-2 si hay señales sociales; rendimiento académico real frente a la capacidad.', '')
  ]
};

/* ======================= 0 A 6 AÑOS ======================= */
GU_PROT.N06 = {
  nombre: '0-6 años', icono: '🍼', edad: '0 a 6 años 11 meses',
  desc: 'Manual técnico 0-6 (sin escuela rusa). Escalera: 0 lo que imita (audición, visión, prematurez, salud, sueño, estimulación, pantallas, idioma), 1 desarrollo global, 2 comunicación social, 3 lenguaje y habla, 4 atención y regulación, 5 motor y preacadémico; el carril del vínculo y el entorno se revisa en todas las sesiones. Si no tiene la edad para afirmarlo, se escribe «riesgo de».',
  ses: [
    { k: 'C0', corto: 'Llamada', titulo: 'Sesión 0 · Llamada', con: 'Quien llama', dur: '10 a 15 min',
      obj: 'Triaje, alarmas, etapa de edad y documentos.',
      aplicar: ['Motivo textual y puerta de entrada', 'Edad (y edad corregida si fue prematuro)', 'Alarmas: pérdida de habilidades, convulsiones, asimetría o tono anormal, no fija la mirada, no reacciona a sonidos', 'Audición y visión', 'Riesgo: maltrato, negligencia, salud mental del cuidador'],
      mandar: ['Cartilla de salud, estudios médicos, videos caseros', 'Tamizaje según etapa (ASQ-3 o EDI; M-CHAT-R/F de 16 a 30 meses)'],
      ojo: ['Pérdida de habilidades: neuropediatría urgente antes de cualquier otra cosa'],
      dec: [{ id: 'c0_eta', q: 'Etapa del niño',
        auto: function (c) { var e = guEdad(c); if (e === null) return null; return { v: e < 1 ? 'lac' : e < 3 ? 'pp' : e < 5 ? 'pre' : e < 7 ? 'tra' : '', txt: 'Edad: ' + ruEdadTxt(c) }; },
        o: [['lac', 'Lactante (0 a 12 meses)', 'Se describe el desarrollo y el riesgo; no se diagnostica un trastorno.', 'S:LAC'], ['pp', 'Primeros pasos (12 a 36 meses)', 'Se mide desarrollo, no inteligencia.', 'S:PP'], ['pre', 'Preescolar (3 a 5 años)', 'Dos contextos: casa y preescolar.', 'S:PRE'], ['tra', 'Transición (5 a 6 años 11 meses)', 'Inteligencia fiable y precursores de aprendizaje.', 'S:TRA']] }] },
    { k: 'C1', corto: 'Entrevista', titulo: 'Sesión 1 · Entrevista con padres', con: 'Padres o tutores, sin el niño', dur: '90 min',
      obj: 'Encuadre, consentimiento, anamnesis, videos y hoja de hipótesis (15 minutos después de la sesión).',
      aplicar: ['Consentimiento', 'Anamnesis completa (embarazo, prematurez, hitos con fechas)', 'Comparar los hitos con la tabla de referencia', 'Revisar videos caseros', 'Preguntas que no pueden faltar: pérdidas, señalar, responder al nombre, juego, sueño, pantallas, idiomas', 'Hoja de hipótesis por peldaño'],
      mandar: ['Batería base de la etapa a padres', 'Solicitud a la educadora (desde preescolar)'], ojo: [], dec: [] },
    { k: 'LAC', corto: 'Lactante', titulo: 'Sesiones 2 y 3 · Lactante (0 a 12 meses)', con: 'Bebé con su cuidador', dur: '45 min cada una',
      obj: 'Describir el desarrollo, medir el riesgo y mover rápido a los servicios correctos.',
      aplicar: ['Estado de alerta, mirada, sonrisa, respuesta a la voz', 'Escala de desarrollo (Bayley): cognitiva y motora', 'Escala de desarrollo: lenguaje', 'Observación de la interacción: cómo lo calman, turnos', 'Cuestionarios al cuidador; primeras orientaciones'],
      mandar: [], ojo: ['Edad corregida si fue prematuro'],
      dec: [{ id: 'lac_r', q: 'Resultado', o: [['acorde', 'Todos los dominios acordes', 'Seguimiento con tamizaje cada 3 meses si hay factores de riesgo.', 'S:GAB'], ['lim', 'Un dominio limítrofe', 'Estimulación en casa; repetir en 3 meses.', 'S:GAB'], ['ret', 'Retraso significativo en uno o más', 'Estimulación temprana esa semana; neuropediatría; audiología si no hay estudio; segunda medición en 3 meses.', 'S:GAB'], ['alarma', 'Asimetría, tono anormal, no fija la mirada, no reacciona a sonidos', 'Derivación médica prioritaria.', ''], ['vinc', 'Cuidador con ánimo bajo o interacción pobre', 'Carril del vínculo: apoyo al cuidador; aviso al supervisor.', '']] }] },
    { k: 'PP', corto: '12-36 meses', titulo: 'Sesiones 2 y 3 · Primeros pasos (12 a 36 meses)', con: 'Niño con su cuidador', dur: '60 min cada una',
      obj: 'Detectar lo antes posible retraso global, autismo y problemas de lenguaje.',
      aplicar: ['Juego libre con el cuidador y con el evaluador', 'Escala de desarrollo: cognitiva y motora', 'Escala de desarrollo: lenguaje comprensivo y expresivo', 'Situaciones que invitan a comunicarse: burbujas, frasco cerrado, llamarlo por su nombre, señalar lejos, globo, muñeco con taza, imitar, fingir lastimarse', 'Lista de palabras y gestos; Vineland-3 si hay retraso'],
      mandar: ['M-CHAT-R/F (16 a 30 meses)'], ojo: [],
      dec: [{ id: 'pp_r', q: 'Se abre la rama…', multi: 1, o: [['glob', 'Dos o más dominios con retraso', 'Retraso global: Vineland-3, neuropediatría, genética, estimulación; segunda medición.', 'S:PROF'], ['len', 'Lenguaje muy por debajo de lo cognitivo y motor', 'Lenguaje: audiología y terapia de lenguaje.', 'S:PROF'], ['tea', 'No señala, no comparte, no responde al nombre, juego repetitivo o M-CHAT-R/F positivo', 'TEA.', 'P:TEA'], ['mot', 'Motor muy por debajo de lo demás', 'Motor: neuropediatría.', 'S:PROF'], ['perd', 'Pérdida de habilidades', 'Protocolo de riesgo: neuropediatría urgente.', ''], ['habl', 'Todo acorde con expresivo algo bajo, buena comprensión, gestos y juego', 'Hablador tardío: orientación a padres y revaloración en 3 a 6 meses.', 'S:GAB']] }] },
    { k: 'PRE', corto: '3-5 años', titulo: 'Sesiones 2 y 3 · Preescolar (3 a 5 años)', con: 'Niño (cuidador si lo necesita)', dur: '75 min cada una',
      obj: 'Separar desarrollo global, relación social, lenguaje y regulación, con dos contextos: casa y preescolar.',
      aplicar: ['Entrada con juego; separación del cuidador si la tolera', 'WPPSI-IV en dos bloques con movimiento entre ellos', 'Dibujo libre y copia de círculo, cruz y cuadrado', 'Lenguaje: órdenes, vocabulario, frases, relato con lámina', 'Juego simbólico y de turnos', 'Tareas de atención y espera: seguir una regla, esperar turno, cambiar de juego'],
      mandar: ['CBCL 1½ a 5 años', 'Solicitud a la educadora'], ojo: [],
      dec: [{ id: 'pre_r', q: 'Se abre la rama…', multi: 1, o: [['glob', 'CI total de 75 o menos', 'Desarrollo global: Vineland-3; medida no verbal si hay duda por lenguaje o idioma.', 'S:PROF'], ['len', 'Comprensión verbal muy por debajo de lo visoespacial', 'Lenguaje: prueba completa y audiología.', 'S:PROF'], ['habla', 'Habla poco clara con lenguaje y capacidad normales', 'Habla: terapia de lenguaje (trastorno fonológico).', 'S:PROF'], ['tea', 'Poca reciprocidad, juego repetitivo, intereses fijos, SRS-2 elevado', 'TEA.', 'P:TEA'], ['reg', 'Actividad e impulsividad muy por encima de sus pares en dos contextos', 'Regulación: observación en preescolar y orientación a padres; TDAH solo desde los 4 años y con revaloración.', 'P:TDAH'], ['mut', 'No habla en sesión ni en la escuela, pero sí en casa', 'Emocional: mutismo selectivo.', 'S:PROF'], ['nada', 'Todo acorde y escalas negativas', 'Sin rama; orientación y seguimiento.', 'S:GAB']] }] },
    { k: 'TRA', corto: '5-6 años', titulo: 'Sesiones 2 y 3 · Transición a primaria (5 a 6 años 11 meses)', con: 'Niño', dur: '75 a 90 min cada una',
      obj: 'Medir inteligencia con fiabilidad, valorar atención y funciones ejecutivas y anticipar dificultades de aprendizaje.',
      aplicar: ['WPPSI-IV (o WISC desde los 6)', 'ENI-2 por dominios: atención y lenguaje', 'Tamizaje preacadémico: letras, rimas, conteo, copia', 'Escala de TDAH y de funciones ejecutivas a padres y educadora'],
      mandar: ['CBCL', 'Escalas a la educadora'],
      ojo: ['Trastorno específico del aprendizaje firme no: requiere enseñanza formal y seis meses de apoyo; se escribe «riesgo de»'], dec: [] },
    { k: 'PROF', corto: 'Profundidad', titulo: 'Sesiones 4 y 5 · Profundidad A y B', con: 'Niño, padres o educadora', dur: '60 a 90 min',
      obj: 'Pruebas de la rama abierta y, si hace falta, entrevistas estandarizadas y observación en guardería o preescolar.',
      aplicar: ['Pruebas de la rama abierta', 'Entrevistas estandarizadas (Vineland-3, ADI-R)', 'Observación en guardería o preescolar', 'Cerrar la rama'], mandar: [], ojo: [], dec: [] },
    { k: 'GAB', corto: 'Gabinete', titulo: 'Gabinete', con: 'Evaluador y supervisor', dur: '3 a 4 h',
      obj: 'Calificación, integración e informe, respetando lo que se puede concluir a cada edad.',
      aplicar: ['Matriz de integración por peldaño', 'Listas DSM-5-TR con evidencia', 'Revisar qué se puede afirmar a esta edad y qué solo como riesgo', 'Informe según Ardila y Ostrosky'],
      mandar: [],
      ojo: ['Retraso global del desarrollo: solo en menores de 5 años', 'Trastorno del lenguaje más estable desde los 4; coordinación no antes de los 5', 'TDAH: desde los 4 con cautela y revaloración'],
      dec: [{ id: 'g06_edad', q: '¿Qué se puede concluir a esta edad?',
        auto: function (c) { var e = guEdad(c); if (e === null) return null; return { v: e < 1 ? 'a' : e < 2 ? 'b' : e < 3 ? 'c' : e < 4 ? 'd' : e < 5 ? 'e' : 'f', txt: 'Edad: ' + ruEdadTxt(c) }; },
        o: [['a', '0 a 12 meses', 'Perfil de desarrollo y riesgo. No se diagnostica TEA, TDAH, DI ni trastorno del lenguaje.', ''], ['b', '12 a 24 meses', 'Retraso global; retraso del lenguaje descrito. TEA solo probable, a confirmar.', ''], ['c', '24 a 36 meses', 'TEA con observación estructurada y equipo con experiencia; retraso global. Lenguaje solo como riesgo.', ''], ['d', '3 a 4 años', 'TEA, retraso global, trastorno fonológico, mutismo selectivo. Lenguaje y regulación como provisional. No TDAH ni DI definitiva.', ''], ['e', '4 a 5 años', 'Lo anterior más trastorno del lenguaje y tartamudeo; TDAH con cautela y revaloración.', ''], ['f', '5 a 6 años 11 meses', 'Lo anterior más DI, TDAH, coordinación y tics. Aprendizaje solo como riesgo.', '']] }] },
    { k: 'DEV', corto: 'Devolución', titulo: 'Sesiones 6 y 7 · Devolución y preescolar', con: 'Padres; educadora con permiso', dur: '60 a 75 min y 30 a 45 min',
      obj: 'Resultados, plan para casa y derivaciones; informe breve y acuerdos con la educadora.',
      aplicar: ['EPICEE', 'Frases modelo según el resultado', 'Plan para casa', 'Derivaciones (neuropediatría, audiología, lenguaje, terapia ocupacional)', 'Acuerdos con la educadora (opcional)'],
      mandar: ['Informe firmado', 'Informe breve para la educadora'], ojo: ['Fecha de revaloración siempre'], dec: [] }
  ]
};

/* Puertas 0-6 */
GU_PROT.P06 = {
  nombre: 'Por motivo 0-6', icono: '🚪', edad: '0 a 6 años',
  desc: 'Las once puertas del manual 0-6. Batería base por etapa: lactante (anamnesis, ASQ-3 o EDI, Bayley, edad corregida); 12 a 36 meses (más M-CHAT-R/F de 16 a 30 meses y lista de palabras y gestos); preescolar (CBCL, educadora, WPPSI-IV, tamizaje de lenguaje); transición (más escalas de TDAH y funciones ejecutivas, ENI-2, preacadémico).',
  ses: [
    guPuerta(1, 'No habla', '«No habla, habla poco o no se le entiende»', ['0 · Audición (estudio obligatorio), dos idiomas, pantallas, poca conversación', '1 · Retraso global', '2 · TEA', '3 · Hablador tardío, trastorno del lenguaje, fonológico'], ['Inventarios MacArthur-Bates (8 a 30 meses)', 'Lista de palabras, gestos y órdenes que entiende', 'Muestra de habla'], 'prueba de lenguaje (PLS-5 o CELF Preescolar); medida no verbal; audiología; terapia de lenguaje.', 'N06'),
    guPuerta(2, 'Social', '«No voltea cuando lo llaman, no mira, no señala, juega solo, aletea»', ['0 · Audición, visión, privación grave', '1 · Retraso global', '2 · TEA', '3 · Lenguaje'], ['M-CHAT-R/F (16 a 30 meses)', 'SRS-2 preescolar o SCQ desde los 4', 'Videos de casa', 'Perfil Sensorial 2'], 'ADOS-2 y ADI-R con evaluador entrenado; CARS-2; Vineland-3; escala de desarrollo o inteligencia.', 'TEA'),
    guPuerta(3, 'Atraso global', '«Va atrasado en todo»', ['0 · Prematurez sin corregir, enfermedad, nutrición, audición, visión, privación', '1 · Retraso global; DI desde los 5', 'Problema motor de origen neurológico'], ['ASQ-3 o EDI', 'Tabla de hitos', 'Observación de postura y movimiento'], 'Bayley o WPPSI-IV; Vineland-3; neuropediatría y genética; segunda medición en 3 a 6 meses.', 'N06'),
    guPuerta(4, 'Conducta', '«No se está quieto, no obedece, berrinches intensos, pega»', ['0 · Sueño, audición, crianza, violencia, pantallas', '2 · Rigidez de TEA', '3 · No entiende o no logra pedir', '4 · TDAH desde los 4 años', 'Fuera de la escalera: conducta propia de la edad'], ['CBCL y versión para educadora', 'BRIEF-P', 'Escala de TDAH desde los 4', 'Tamizaje de sueño'], 'observación en guardería o preescolar; lista DSM con padres; atención de ENI-2 desde los 5; orientación a padres como primera medida.', 'TDAH'),
    guPuerta(5, 'Pérdida', '«Perdió palabras o habilidades que ya tenía»', ['Alarma médica hasta demostrar lo contrario: epilepsia, enfermedad metabólica o genética, audición', '2 · Regresión en TEA'], ['Línea de tiempo con videos: qué perdió y cuándo'], 'neuropediatría urgente; ruta de TEA en paralelo si el médico lo autoriza.', ''),
    guPuerta(6, 'Motor', '«Es torpe, se cae mucho, no agarra el lápiz»', ['0 · Visión, enfermedad neurológica o muscular', '1 · Retraso global', '5 · Coordinación'], ['Hitos motores', 'Copia de círculo, cruz y cuadrado', 'Cuestionario motor a padres'], 'escala motora de Bayley; construccionales de ENI-2 desde los 5; neuropediatría; terapia ocupacional o física.', ''),
    guPuerta(7, 'Prematuro', '«Fue prematuro o tiene un diagnóstico médico y queremos saber cómo va»', ['Seguimiento de riesgo: se describe, no se etiqueta'], ['ASQ-3 o EDI con edad corregida'], 'escala de desarrollo cada 6 a 12 meses; Vineland-3; coordinación con el médico tratante.', ''),
    guPuerta(8, 'Kínder', '«En el kínder dicen que no aprende, no sigue instrucciones, no reconoce letras»', ['0 · Audición, visión, asistencia, idioma, ser el menor del grupo', '1 · Capacidad', '3 · Lenguaje', '4 · Atención', '5 · Riesgo de dificultad de aprendizaje'], ['Tamizaje preacadémico: letras, rimas, conteo, copia'], 'WPPSI-IV o WISC; lenguaje y habilidades metalingüísticas de ENI-2; revaloración a los 7 años.', ''),
    guPuerta(9, 'Sensorial', '«No come, no duerme, no tolera ruidos, ropa o texturas»', ['0 · Causa médica (reflujo, alergia, apnea), rutinas', '2 · TEA', 'Carril: ansiedad, vínculo'], ['Perfil Sensorial 2', 'Tamizaje de sueño', 'Registro de comidas y sueño de una semana'], 'pediatría; terapia ocupacional; ruta de TEA si hay otros signos.', ''),
    guPuerta(10, 'Separación', '«No se separa de mamá; en la escuela no habla y en casa sí; muy miedoso»', ['Carril: ansiedad de separación, mutismo selectivo, experiencias adversas', '0 · Periodo silencioso del niño que aprende un segundo idioma', '2 · TEA', '3 · Lenguaje'], ['CBCL', 'Cuestionario de mutismo selectivo', 'Videos hablando en casa'], 'entrevista clínica; observación en la escuela; lenguaje valorado con videos; derivación clínica.', ''),
    guPuerta(11, 'Adelantado', '«Es muy adelantado, lee solo, se aburre»', ['Capacidad alta', 'Lectura precoz con comprensión baja: revisar TEA'], ['WPPSI-IV completo'], 'SRS-2; lenguaje comprensivo; Vineland-3.', '')
  ]
};
/* ---------- Protocolos de consulta (sin pestaña en la Ruta): ansiedad, depresión, conducta, trauma, TOC y tics · 6 a 18 años · DSM-5-TR ---------- */
GU_PROT.ANS = {
  nombre: 'Ansiedad', icono: '😰', edad: '6 a 18 años',
  desc: 'Trastornos de ansiedad del DSM-5-TR: generalizada, separación, social, fobia específica, pánico y mutismo selectivo. La ansiedad se confirma con entrevista y dos informantes; antes se descarta lo médico, el trauma y lo que la imita (TDAH, TEA, depresión).',
  ses: [
    { k: 'A0', corto: 'Llamada', titulo: 'Sesión 0 · Llamada de encuadre', con: 'Quien llama', dur: '15 a 20 min',
      obj: 'Saber qué miedo o preocupación trae el caso, desde cuándo y si hay riesgo hoy.',
      aplicar: ['Qué le preocupa, textual y entre comillas', 'Desde cuándo y qué lo detona (separarse, escuela, gente, un objeto, crisis sin aviso)', 'Qué deja de hacer por el miedo (escuela, dormir solo, fiestas)', 'Preguntar por ideas de muerte, autolesión y hechos violentos o abuso', 'Medicamentos, cafeína, bebidas energéticas, asma, tiroides, palpitaciones'],
      mandar: ['SCARED a padres y al niño (8 años en adelante); CMAS-R si es menor de 8'],
      ojo: ['Si hay riesgo suicida o violencia actual, se atiende primero (protocolo de riesgo) y la evaluación espera'],
      dec: [{ id: 'a0_r', q: 'Riesgo y causas médicas', o: [['ok', 'Sin riesgo ni causa médica evidente', 'Manda escalas y agenda la entrevista.', 'S:A1'], ['med', 'Síntomas físicos o medicamentos que pueden causarla', 'Pide valoración pediátrica (tiroides, asma, cafeína, medicamentos) antes de confirmar.', ''], ['riesgo', 'Hay riesgo o violencia', 'Protocolo de riesgo hoy; si hay hechos traumáticos, ve también el protocolo de trauma.', 'P:TRA']] }] },
    { k: 'A1', corto: 'Escalas', titulo: 'Escalas de dos informantes', con: 'Padres, niño y escuela', dur: '1 semana',
      obj: 'Tener la medida de la ansiedad desde casa, el niño y la escuela antes de la entrevista.',
      aplicar: ['SCARED de padres y del niño: total 25 o más sugiere ansiedad; ver qué subescalas pasan su corte', 'CMASR-2 como autoinforme (6 a 19 años) si está disponible', 'SDQ o CBCL para ver lo que acompaña (ánimo, conducta, atención)', 'En adolescentes: preguntar por consumo de alcohol, cannabis o vapeo'],
      mandar: ['SDQ o una escala breve al maestro: ¿se nota en la escuela?'],
      ojo: ['El niño suele reportar más ansiedad que los padres: no se promedia, se pregunta por ejemplos', 'Una escala alta no es un diagnóstico: orienta la entrevista'],
      dec: [{ id: 'a1_e', q: '¿Cómo salieron las escalas?', o: [['alta', 'Por encima del corte en al menos un informante', 'Confirma con entrevista estructurada.', 'S:A2'], ['baja', 'Por debajo del corte en todos', 'Si el motivo persiste, entrevista de todos modos; si no, busca otra explicación del motivo.', 'P:PUE']] }] },
    { k: 'A2', corto: 'Entrevista', titulo: 'Sesión 1 · Entrevista con padres y con el niño por separado', con: 'Padres, luego el niño a solas', dur: '90 min',
      obj: 'Revisar los criterios del DSM-5-TR de cada trastorno de ansiedad con ejemplos concretos.',
      aplicar: ['Generalizada: preocupación excesiva casi todos los días por 6 meses, difícil de controlar, con al menos 1 síntoma en niños (inquietud, fatiga, concentración, irritabilidad, tensión, sueño)', 'Separación: miedo excesivo a separarse por al menos 4 semanas (en adultos, 6 meses)', 'Social: miedo a ser juzgado, también con otros niños, por 6 meses', 'Fobia específica: miedo inmediato y desproporcionado a un objeto o situación, por 6 meses', 'Pánico: crisis inesperadas repetidas y preocupación por tener otra', 'Mutismo selectivo: no habla en lugares específicos por al menos 1 mes (no el primer mes de escuela)', 'Inicio, curso, qué lo empeora y qué hace la familia para calmarlo (acomodación)'],
      mandar: [],
      ojo: ['La acomodación familiar (hablar por él, dormir con él, evitar lo que teme) mantiene la ansiedad: anótala, guía el tratamiento', 'Pregunta al niño a solas por acoso escolar, violencia y abuso'],
      dec: [{ id: 'a2_c', q: '¿Cumple criterios?', o: [['si', 'Cumple uno o más trastornos', 'Revisa diagnósticos diferenciales antes de cerrar.', 'S:A3'], ['sub', 'Síntomas sin todos los criterios', 'Ansiedad subclínica: orientación y seguimiento; revisa diferenciales.', 'S:A3'], ['no', 'No cumple', 'Vuelve al motivo de consulta.', 'P:PUE']] }] },
    { k: 'A3', corto: 'Diferenciales', titulo: 'Diagnóstico diferencial y comorbilidad', con: 'Evaluador', dur: '30 min',
      obj: 'Asegurar que la ansiedad no se explica mejor por otra condición y registrar lo que la acompaña.',
      aplicar: ['Trauma: ¿los miedos empezaron tras un hecho? Ve el protocolo de trauma', 'TEA: la ansiedad social por no entender lo social, rigidez e intereses restringidos', 'TDAH: la inquietud y la distracción empiezan antes y no dependen de preocupaciones', 'Depresión: ánimo bajo, anhedonia; la comorbilidad es frecuente', 'TOC: rituales y pensamientos intrusivos no son preocupaciones', 'Médico: tiroides, asma y sus medicamentos, cafeína, consumo'],
      mandar: [],
      ojo: ['En 6 a 12 años, la ansiedad puede verse como inatención: no confirmes TDAH sin descartarla'],
      dec: [{ id: 'a3_d', q: '¿Hay otra condición que la explique mejor o la acompañe?', multi: 1, o: [['nada', 'No, es ansiedad primaria', 'Cierra con gravedad y plan.', 'S:A4'], ['tra', 'Trauma', 'Sigue el protocolo de trauma.', 'P:TRA'], ['tea', 'TEA', 'Valora TEA.', 'P:TEA'], ['tdah', 'TDAH', 'Valora TDAH con dos contextos.', 'P:TDAH'], ['dep', 'Depresión', 'Valora depresión.', 'P:DEP'], ['toc', 'TOC', 'Valora TOC.', 'P:TOC']] }] },
    { k: 'A4', corto: 'Cierre', titulo: 'Gabinete y devolución', con: 'Evaluador; luego padres y niño', dur: '60 min',
      obj: 'Formular el diagnóstico, su gravedad por el impacto en la vida diaria y el plan.',
      aplicar: ['Diagnóstico(s) DSM-5-TR con código y especificadores', 'Impacto: escuela, amigos, familia, sueño', 'Plan de primera línea: terapia cognitivo-conductual con exposición gradual y trabajo con padres sobre la acomodación', 'Si es moderada a grave o no mejora en 8 a 12 semanas: referir a paidopsiquiatría', 'Devolución al niño en palabras de su edad: el miedo es una alarma que suena de más'],
      mandar: ['Informe y, con permiso, recomendaciones para la escuela (entrada gradual, no evitar la participación)'],
      ojo: ['Repite el SCARED a las 8 a 12 semanas para medir el cambio'],
      dec: [] }
  ]
};
GU_PROT.DEP = {
  nombre: 'Depresión', icono: '🌧️', edad: '6 a 18 años',
  desc: 'Trastorno depresivo mayor, distimia (persistente) y desregulación disruptiva del estado de ánimo (DMDD) del DSM-5-TR. En niños el ánimo puede ser irritable en lugar de triste. El riesgo suicida se evalúa en la primera sesión y nunca se deja para después.',
  ses: [
    { k: 'D0', corto: 'Riesgo', titulo: 'Sesión 0 · Llamada y riesgo', con: 'Quien llama', dur: '15 a 20 min',
      obj: 'Detectar riesgo suicida o autolesión antes de cualquier otra cosa.',
      aplicar: ['Qué cambió, desde cuándo y qué tanto (escuela, amigos, sueño, comida)', 'Preguntar directo: ideas de muerte, de hacerse daño, autolesión, intentos previos', 'Acceso a medicamentos, armas o sustancias en casa', 'Consumo de alcohol o drogas', 'Hechos recientes: pérdidas, acoso, ruptura, violencia, abuso'],
      mandar: ['CDI (7 a 17 años) o PHQ-9 para adolescentes'],
      ojo: ['Preguntar por suicidio no lo provoca', 'Si hay ideación con plan o intento reciente: atención el mismo día (urgencias o paidopsiquiatría), plan de seguridad y retiro de medios'],
      dec: [{ id: 'd0_r', q: 'Riesgo suicida', o: [['no', 'Sin ideación', 'Escalas y entrevista.', 'S:D1'], ['idea', 'Ideas de muerte sin plan', 'Aplica la escala C-SSRS, plan de seguridad por escrito y cita en días.', 'S:D1'], ['alto', 'Plan, intento o autolesión reciente', 'Hoy mismo: urgencias o paidopsiquiatría, avisar a los padres y retirar medios. La evaluación espera.', '']] }] },
    { k: 'D1', corto: 'Escalas', titulo: 'Escalas e informantes', con: 'Padres, adolescente, escuela', dur: '1 semana',
      obj: 'Medir la intensidad del ánimo bajo desde el propio niño o adolescente y los padres.',
      aplicar: ['CDI o PHQ-9 adolescente: el autoinforme pesa más que el de los padres en ánimo', 'SCARED: la ansiedad acompaña a la depresión con frecuencia', 'SDQ o CBCL para el panorama', 'Si hay irritabilidad y explosiones: preguntar desde qué edad y cuántas por semana'],
      mandar: ['Pregunta al maestro por cambios en rendimiento, aislamiento y llanto'],
      ojo: ['Los padres suelen no ver la tristeza; el niño no siempre ve la irritabilidad: pregunta a los dos'],
      dec: [] },
    { k: 'D2', corto: 'Entrevista', titulo: 'Sesión 1 · Entrevista por separado', con: 'Padres, luego el niño o adolescente a solas', dur: '90 min',
      obj: 'Revisar criterios con fechas y ejemplos.',
      aplicar: ['Depresión mayor: 5 de 9 síntomas casi todos los días por 2 semanas, uno de ellos ánimo triste o irritable o pérdida de interés', 'Los 9 síntomas: ánimo, interés, peso o apetito, sueño, inquietud o lentitud, fatiga, culpa o inutilidad, concentración, ideas de muerte', 'Persistente (distimia): ánimo bajo o irritable la mayor parte del día por al menos 1 año en niños y adolescentes', 'DMDD: explosiones graves 3 o más por semana y mal humor entre ellas, por 12 meses, en dos lugares, inicio antes de los 10 años (diagnóstico entre 6 y 18)', 'Antecedente de manía o hipomanía: días con poca necesidad de sueño y euforia o irritabilidad extrema', 'Historia familiar de depresión, bipolaridad y suicidio'],
      mandar: [],
      ojo: ['Si hubo episodios de manía o hipomanía no es depresión unipolar: referir a paidopsiquiatría', 'Duelo reciente: distingue la tristeza esperable de un episodio depresivo'],
      dec: [{ id: 'd2_c', q: '¿Qué cumple?', o: [['tdm', 'Depresión mayor', 'Gravedad y diferenciales.', 'S:D3'], ['dist', 'Depresivo persistente', 'Gravedad y diferenciales.', 'S:D3'], ['dmdd', 'Desregulación disruptiva', 'Diferencia con TND y bipolaridad.', 'S:D3'], ['no', 'No cumple', 'Vuelve al motivo de consulta.', 'P:PUE']] }] },
    { k: 'D3', corto: 'Diferenciales', titulo: 'Diferencial, causa médica y comorbilidad', con: 'Evaluador', dur: '30 min',
      obj: 'Descartar causas médicas y condiciones que lo explican mejor.',
      aplicar: ['Médico: tiroides, anemia, enfermedades crónicas y medicamentos (pide valoración pediátrica)', 'Consumo de sustancias', 'Trauma y violencia actual', 'Ansiedad, TDAH y aprendizaje: el fracaso escolar repetido baja el ánimo', 'Bipolaridad'],
      mandar: ['Valoración pediátrica con laboratorio si hay síntomas físicos'],
      ojo: ['La irritabilidad con explosiones sin tristeza puede ser TND o DMDD: revisa el protocolo de conducta'],
      dec: [{ id: 'd3_d', q: '¿Qué más hay?', multi: 1, o: [['nada', 'Depresión primaria', 'Cierre y plan.', 'S:D4'], ['ans', 'Ansiedad', 'Valora ansiedad.', 'P:ANS'], ['tra', 'Trauma', 'Sigue el protocolo de trauma.', 'P:TRA'], ['con', 'Conducta o explosiones', 'Valora TND o DMDD.', 'P:CON']] }] },
    { k: 'D4', corto: 'Cierre', titulo: 'Gabinete, gravedad y devolución', con: 'Evaluador; luego padres y adolescente', dur: '60 min',
      obj: 'Diagnóstico con gravedad (leve, moderada, grave) y plan de seguridad.',
      aplicar: ['Diagnóstico DSM-5-TR con especificadores (gravedad, con ansiedad, con rasgos mixtos)', 'Leve: psicoterapia (cognitivo-conductual o interpersonal) y seguimiento cercano', 'Moderada o grave, riesgo o sin mejoría en 6 a 8 semanas: referir a paidopsiquiatría', 'Plan de seguridad por escrito si hubo ideación', 'Recomendaciones para la escuela'],
      mandar: ['Informe; con permiso, aviso a la escuela'],
      ojo: ['Repite el CDI o PHQ-9 cada 4 semanas para medir el cambio', 'Pregunta por suicidio en cada cita mientras haya síntomas'],
      dec: [] }
  ]
};
GU_PROT.CON = {
  nombre: 'Conducta (TND / TC)', icono: '💥', edad: '6 a 18 años',
  desc: 'Trastorno negativista desafiante (TND) y trastorno de conducta (TC) del DSM-5-TR. Primero se descarta lo que causa la conducta (crianza, violencia, sueño, TDAH, lenguaje, capacidad, ánimo); después se confirma con dos contextos.',
  ses: [
    { k: 'C0', corto: 'Llamada', titulo: 'Sesión 0 · Llamada de encuadre', con: 'Quien llama', dur: '15 a 20 min',
      obj: 'Saber qué conductas, con quién, dónde y si hay riesgo para él o para otros.',
      aplicar: ['Qué hace, textual: berrinches, desafío, mentiras, robos, agresión, destrucción, crueldad', 'Con quién pasa (solo con mamá, con todos los adultos, con otros niños) y dónde (casa, escuela)', 'Desde cuándo; cambios en la familia', 'Violencia en casa, castigos físicos, separación de los padres', 'Riesgo: armas, fugas, conductas sexuales, consumo, autolesión'],
      mandar: ['SNAP-IV a padres y maestro (incluye las 8 preguntas de TND)', 'SDQ o CBCL a padres'],
      ojo: ['Si hay violencia hacia el niño, abuso o riesgo grave: protección primero (protocolo de trauma y aviso a la autoridad que corresponda)'],
      dec: [{ id: 'c0_r', q: 'Riesgo', o: [['ok', 'Sin riesgo inmediato', 'Escalas y entrevista.', 'S:C1'], ['vio', 'Hay violencia o abuso', 'Protección y protocolo de trauma.', 'P:TRA']] }] },
    { k: 'C1', corto: 'Escalas', titulo: 'Escalas de casa y escuela', con: 'Padres y maestro', dur: '1 a 2 semanas',
      obj: 'Ver si la conducta aparece en más de un contexto y qué la acompaña.',
      aplicar: ['SNAP-IV: escala TND de padres y maestro', 'Vanderbilt: oposicionismo y trastorno de conducta (6 a 12 años)', 'CBCL o SDQ: agresión, reglas, ánimo, ansiedad', 'Rasgos de dureza o falta de culpa: preguntar o usar el inventario ICU'],
      mandar: ['Recordatorio a la escuela a la semana'],
      ojo: ['El TND solo en casa y con un solo adulto suele hablar más de la relación y la crianza que de un trastorno'],
      dec: [] },
    { k: 'C2', corto: 'Entrevista', titulo: 'Sesión 1 · Entrevista y análisis funcional', con: 'Padres; luego el niño a solas', dur: '90 min',
      obj: 'Revisar criterios y entender qué detona y qué mantiene la conducta.',
      aplicar: ['TND: 4 de 8 síntomas por 6 meses con al menos una persona que no sea hermano (enojo, discute, desafía, molesta a propósito, culpa a otros, rencor)', 'TC: 3 de 15 conductas en 12 meses, al menos 1 en los últimos 6 (agresión, destrucción, engaño o robo, violación grave de reglas)', 'Edad de inicio del TC: antes o después de los 10 años', 'Especificador «con emociones prosociales limitadas»: falta de culpa, de empatía, indiferencia al rendimiento, afecto superficial', 'Análisis funcional: antes, conducta, después (qué gana o evita)', 'Estilo de crianza: reglas, consecuencias, castigo físico, atención positiva'],
      mandar: [],
      ojo: ['Pregunta al niño a solas por acoso, violencia y abuso'],
      dec: [{ id: 'c2_c', q: '¿Qué cumple?', o: [['tnd', 'TND', 'Diferenciales.', 'S:C3'], ['tc', 'TC', 'Diferenciales y riesgo.', 'S:C3'], ['crianza', 'Conducta ligada a la crianza o la relación', 'Orientación a padres; diferenciales de todos modos.', 'S:C3'], ['no', 'No cumple', 'Vuelve al motivo de consulta.', 'P:PUE']] }] },
    { k: 'C3', corto: 'Diferenciales', titulo: 'Diagnóstico diferencial y comorbilidad', con: 'Evaluador', dur: '30 min',
      obj: 'Encontrar lo que causa o acompaña la conducta.',
      aplicar: ['TDAH: acompaña al TND en muchos casos; valóralo con dos contextos', 'Lenguaje: el niño que no logra expresarse explota', 'Capacidad baja: las exigencias superan lo que puede', 'TEA: la rigidez y los cambios detonan las crisis', 'Ánimo: irritabilidad de depresión o DMDD', 'Trauma: la conducta puede ser hipervigilancia o reactividad', 'Sueño y consumo en adolescentes'],
      mandar: ['Pruebas según lo que sospeches: capacidad, lenguaje, TDAH'],
      ojo: ['No confirmes TND o TC sin revisar TDAH, lenguaje y trauma: cambian por completo el tratamiento'],
      dec: [{ id: 'c3_d', q: '¿Qué más hay?', multi: 1, o: [['nada', 'Conducta primaria', 'Cierre y plan.', 'S:C4'], ['tdah', 'TDAH', 'Valora TDAH.', 'P:TDAH'], ['tra', 'Trauma', 'Sigue el protocolo de trauma.', 'P:TRA'], ['dep', 'Ánimo o DMDD', 'Valora depresión.', 'P:DEP'], ['len', 'Lenguaje', 'Valora lenguaje.', 'P:LEN'], ['tea', 'TEA', 'Valora TEA.', 'P:TEA']] }] },
    { k: 'C4', corto: 'Cierre', titulo: 'Gabinete y devolución', con: 'Evaluador; luego padres', dur: '60 min',
      obj: 'Diagnóstico con gravedad, especificadores y un plan centrado en los padres.',
      aplicar: ['Diagnóstico DSM-5-TR con gravedad (leve: un contexto; moderado: dos; grave: tres o más)', 'Primera línea: entrenamiento a padres (consecuencias consistentes, atención positiva, tiempo fuera)', 'TC o emociones prosociales limitadas: intervención más intensiva y coordinación con la escuela', 'Tratar la comorbilidad (TDAH, ánimo, lenguaje)'],
      mandar: ['Informe y plan conductual para la escuela, con permiso'],
      ojo: ['Repite el SNAP-IV TND a las 8 a 12 semanas'],
      dec: [] }
  ]
};
GU_PROT.TRA = {
  nombre: 'Trauma y estrés', icono: '🛡️', edad: '6 a 18 años',
  desc: 'Trastorno de estrés postraumático (TEPT), estrés agudo y trastorno de adaptación del DSM-5-TR. Primero la seguridad: si la violencia o el abuso siguen, se protege antes de evaluar. El trauma puede parecer TDAH, conducta o ansiedad.',
  ses: [
    { k: 'R0', corto: 'Seguridad', titulo: 'Sesión 0 · Seguridad primero', con: 'Quien llama; luego a solas', dur: '20 a 30 min',
      obj: 'Saber si el niño está a salvo hoy y quién lo protege.',
      aplicar: ['Qué pasó, cuándo y si sigue pasando (violencia en casa, abuso, acoso, accidente, pérdida, desastre)', '¿El agresor convive con el niño o tiene acceso a él?', 'Quién es el adulto protector', 'Ideas de muerte, autolesión y consumo'],
      mandar: [],
      ojo: ['No hagas una entrevista detallada del abuso: si hay sospecha, la entrevista forense la hacen las autoridades', 'Si hay abuso o violencia actual, sigue su protocolo institucional y da aviso a la autoridad que corresponda (en México, la Procuraduría de Protección de Niñas, Niños y Adolescentes)'],
      dec: [{ id: 'r0_s', q: '¿Está a salvo?', o: [['si', 'Sí, el hecho terminó y hay un adulto protector', 'Escalas y entrevista.', 'S:R1'], ['no', 'No o hay duda', 'Protección y aviso antes de evaluar; la evaluación espera.', '']] }] },
    { k: 'R1', corto: 'Escalas', titulo: 'Tamizaje de trauma y de lo que lo acompaña', con: 'Niño o adolescente y padres', dur: '1 semana',
      obj: 'Medir los síntomas postraumáticos y lo que suele acompañarlos.',
      aplicar: ['CATS (tamizaje de trauma para niños y adolescentes) o CPSS-5, autoinforme y padres', 'SCARED y CDI o PHQ-9: ansiedad y ánimo', 'SNAP-IV si el motivo era atención o conducta', 'Lista de hechos vividos: no solo el más reciente'],
      mandar: [],
      ojo: ['Un niño con inquietud, desatención y explosiones que empezaron tras un hecho no es TDAH hasta revisar el trauma'],
      dec: [] },
    { k: 'R2', corto: 'Entrevista', titulo: 'Sesión 1 · Entrevista con cuidado', con: 'Padres; luego el niño a solas', dur: '90 min',
      obj: 'Revisar criterios sin volver a lastimar.',
      aplicar: ['TEPT (más de 6 años): exposición a muerte, lesión grave o violencia sexual, vivida, presenciada o sabida de alguien cercano', 'Al menos 1 síntoma de intrusión (recuerdos, pesadillas, juego repetitivo, reacción a recordatorios)', 'Al menos 1 de evitación', 'Al menos 2 de cambios negativos en pensamiento o ánimo', 'Al menos 2 de alerta (irritabilidad, sobresalto, sueño, concentración, conductas de riesgo)', 'Duración: más de 1 mes; de 3 días a 1 mes es estrés agudo', 'Trastorno de adaptación: síntomas tras un cambio estresante, en los 3 meses siguientes'],
      mandar: [],
      ojo: ['Deja que el niño cuente solo lo que quiera; no insistas en detalles', 'En menores de 6 años el DSM-5-TR tiene criterios propios de TEPT'],
      dec: [{ id: 'r2_c', q: '¿Qué cumple?', o: [['tept', 'TEPT', 'Comorbilidad y cierre.', 'S:R3'], ['agudo', 'Estrés agudo', 'Seguimiento al mes.', 'S:R3'], ['adap', 'Trastorno de adaptación', 'Comorbilidad y cierre.', 'S:R3'], ['no', 'Síntomas sin criterios', 'Orientación y seguimiento.', 'S:R3']] }] },
    { k: 'R3', corto: 'Comorbilidad', titulo: 'Comorbilidad y diagnósticos que confunde', con: 'Evaluador', dur: '30 min',
      obj: 'Separar lo que es trauma de lo que existía antes.',
      aplicar: ['TDAH: ¿la desatención existía antes del hecho? Pide boletas y relatos de años previos', 'Ansiedad y depresión: frecuentes después del trauma', 'Conducta: la reactividad puede ser hipervigilancia', 'Consumo en adolescentes', 'Disociación: «se queda ido», no recuerda'],
      mandar: [],
      ojo: ['El diagnóstico de TDAH en un niño que vive violencia se pospone hasta que esté a salvo y se trate el trauma'],
      dec: [{ id: 'r3_d', q: '¿Qué más hay?', multi: 1, o: [['nada', 'Trauma solamente', 'Cierre.', 'S:R4'], ['tdah', 'TDAH previo al hecho', 'Valora TDAH con historia de antes.', 'P:TDAH'], ['ans', 'Ansiedad', 'Valora ansiedad.', 'P:ANS'], ['dep', 'Depresión', 'Valora depresión.', 'P:DEP']] }] },
    { k: 'R4', corto: 'Cierre', titulo: 'Gabinete y devolución', con: 'Evaluador; luego adulto protector y niño', dur: '60 min',
      obj: 'Diagnóstico, plan de seguridad y tratamiento centrado en el trauma.',
      aplicar: ['Diagnóstico DSM-5-TR con especificadores (disociativo, de expresión retardada)', 'Primera línea: terapia cognitivo-conductual centrada en el trauma con el adulto protector', 'Coordinación con la escuela y, si aplica, con las autoridades', 'Referir a paidopsiquiatría si hay riesgo, disociación grave o sin mejoría'],
      mandar: ['Informe con cuidado de la confidencialidad'],
      ojo: ['Repite el CATS a las 8 a 12 semanas'],
      dec: [] }
  ]
};
GU_PROT.TOC = {
  nombre: 'TOC', icono: '🔁', edad: '6 a 18 años',
  desc: 'Trastorno obsesivo-compulsivo del DSM-5-TR: obsesiones, compulsiones o ambas, que toman más de 1 hora al día o causan malestar. Se mide con la CY-BOCS y se distingue de los rituales del TEA, de los tics y de la ansiedad generalizada.',
  ses: [
    { k: 'O0', corto: 'Llamada', titulo: 'Sesión 0 · Llamada de encuadre', con: 'Quien llama', dur: '15 min',
      obj: 'Saber qué rituales o pensamientos hay, desde cuándo y cómo empezaron.',
      aplicar: ['Qué hace: lavarse, revisar, ordenar, contar, repetir, preguntar lo mismo, confesar', 'Qué teme si no lo hace', 'Cuánto tiempo al día le quita', '¿Empezó de golpe, en días, tras una infección de garganta? (pide valoración pediátrica)', 'Tics, en él o en la familia'],
      mandar: ['SCARED a padres y al niño'],
      ojo: ['Un inicio brusco con cambios de conducta, orina o escritura tras una infección pide pediatra o neurología (PANS/PANDAS) antes de seguir'],
      dec: [{ id: 'o0_i', q: '¿Cómo empezó?', o: [['grad', 'Poco a poco', 'Entrevista con la CY-BOCS.', 'S:O1'], ['brusco', 'De golpe, en días', 'Valoración pediátrica o neurológica primero.', '']] }] },
    { k: 'O1', corto: 'CY-BOCS', titulo: 'Sesión 1 · Entrevista y CY-BOCS', con: 'Padres y niño juntos y por separado', dur: '90 min',
      obj: 'Confirmar obsesiones y compulsiones y medir su gravedad.',
      aplicar: ['Lista de síntomas de la CY-BOCS: qué obsesiones y compulsiones tiene', 'Gravedad CY-BOCS (0 a 40): tiempo, interferencia, malestar, resistencia y control; 16 o más suele ser clínicamente significativo', 'Criterio DSM-5-TR: más de 1 hora al día o malestar o deterioro importante', 'Grado de introspección: bueno, pobre o ausente', 'Acomodación familiar: qué hacen los padres para que no se angustie'],
      mandar: [],
      ojo: ['Los niños esconden los rituales por vergüenza: pregunta con naturalidad y con ejemplos'],
      dec: [{ id: 'o1_c', q: '¿Cumple criterios?', o: [['si', 'Sí', 'Diferenciales.', 'S:O2'], ['no', 'No', 'Revisa ansiedad o TEA según lo que encontraste.', 'S:O2']] }] },
    { k: 'O2', corto: 'Diferenciales', titulo: 'Diagnóstico diferencial y comorbilidad', con: 'Evaluador', dur: '30 min',
      obj: 'Distinguir el TOC de lo que se le parece.',
      aplicar: ['TEA: los rituales del TEA dan gusto o calma y no se viven como intrusos', 'Tics: el tic es rápido y sin pensamiento previo; los tics «complejos» y el TOC suelen coexistir', 'Ansiedad generalizada: preocupaciones de la vida diaria, no intrusiones absurdas', 'Alimentación y dismorfia corporal', 'Depresión: frecuente en TOC moderado o grave'],
      mandar: [],
      ojo: ['TOC con tics: especificador «relacionado con tics»'],
      dec: [{ id: 'o2_d', q: '¿Qué más hay?', multi: 1, o: [['nada', 'TOC solamente', 'Cierre.', 'S:O3'], ['tic', 'Tics', 'Valora tics.', 'P:TIC'], ['tea', 'TEA', 'Valora TEA.', 'P:TEA'], ['dep', 'Depresión', 'Valora depresión.', 'P:DEP'], ['ans', 'Ansiedad', 'Valora ansiedad.', 'P:ANS']] }] },
    { k: 'O3', corto: 'Cierre', titulo: 'Gabinete y devolución', con: 'Evaluador; luego padres y niño', dur: '60 min',
      obj: 'Diagnóstico con introspección, gravedad y plan.',
      aplicar: ['Diagnóstico DSM-5-TR con especificadores', 'Primera línea: terapia cognitivo-conductual con exposición y prevención de respuesta, con los padres', 'Moderado a grave o sin mejoría: referir a paidopsiquiatría', 'Explicar al niño: el TOC es un «bravucón» en la cabeza al que se le puede ganar'],
      mandar: ['Informe y recomendaciones para la escuela'],
      ojo: ['Repite la CY-BOCS cada 8 semanas'],
      dec: [] }
  ]
};
GU_PROT.TIC = {
  nombre: 'Tics', icono: '〰️', edad: '6 a 18 años',
  desc: 'Trastorno de Tourette, de tics motores o vocales persistentes y de tics provisional del DSM-5-TR. Se miden con la YGTSS. Casi siempre conviene buscar TDAH y TOC, que los acompañan con frecuencia.',
  ses: [
    { k: 'T0', corto: 'Llamada', titulo: 'Sesión 0 · Llamada de encuadre', con: 'Quien llama', dur: '15 min',
      obj: 'Saber qué tics hay, desde cuándo y si hay señales médicas.',
      aplicar: ['Qué movimientos o ruidos: parpadeo, muecas, hombros, carraspeo, sonidos, palabras', 'Desde cuándo y si cambian de tipo con el tiempo', '¿Los puede aguantar un rato? ¿Siente una urgencia antes?', 'Medicamentos (estimulantes y otros)', 'Señales médicas: movimientos que no se detienen en sueño, debilidad, regresión, inicio tras infección'],
      mandar: ['SNAP-IV a padres y maestro'],
      ojo: ['Movimientos atípicos, regresión o síntomas neurológicos: referir a neurología pediátrica antes de seguir'],
      dec: [{ id: 't0_m', q: '¿Señales médicas?', o: [['no', 'No', 'Entrevista y YGTSS.', 'S:T1'], ['si', 'Sí', 'Neurología pediátrica primero.', '']] }] },
    { k: 'T1', corto: 'YGTSS', titulo: 'Sesión 1 · Entrevista y YGTSS', con: 'Padres y niño', dur: '60 a 90 min',
      obj: 'Confirmar el tipo de tics, su duración y su gravedad.',
      aplicar: ['YGTSS: número, frecuencia, intensidad, complejidad e interferencia de tics motores y vocales, más el deterioro', 'Tourette: varios tics motores y al menos uno vocal, no necesariamente a la vez, por más de 1 año desde el primer tic, con inicio antes de los 18', 'Persistente: solo motores o solo vocales por más de 1 año', 'Provisional: menos de 1 año', 'Observación directa en la consulta (los tics bajan cuando el niño está concentrado)'],
      mandar: ['Video casero de los tics si en consulta no aparecen'],
      ojo: ['Los tics suben y bajan con el estrés y el cansancio: una semana buena no lo descarta'],
      dec: [{ id: 't1_c', q: '¿Qué cumple?', o: [['tou', 'Tourette', 'Comorbilidad.', 'S:T2'], ['per', 'Persistente', 'Comorbilidad.', 'S:T2'], ['prov', 'Provisional', 'Comorbilidad y seguimiento al año.', 'S:T2']] }] },
    { k: 'T2', corto: 'Comorbilidad', titulo: 'Diferenciales y comorbilidad', con: 'Evaluador', dur: '30 min',
      obj: 'Buscar lo que suele acompañar a los tics y separar lo que se les parece.',
      aplicar: ['TDAH: el más frecuente; suele causar más deterioro que los tics', 'TOC: preguntar por rituales y pensamientos intrusivos', 'Estereotipias del TEA: rítmicas, desde pequeños y sin urgencia previa', 'Ansiedad y problemas de aprendizaje'],
      mandar: [],
      ojo: ['Los estimulantes para TDAH no están contraindicados en tics: la decisión es del médico'],
      dec: [{ id: 't2_d', q: '¿Qué más hay?', multi: 1, o: [['nada', 'Solo tics', 'Cierre.', 'S:T3'], ['tdah', 'TDAH', 'Valora TDAH.', 'P:TDAH'], ['toc', 'TOC', 'Valora TOC.', 'P:TOC'], ['tea', 'Estereotipias de TEA', 'Valora TEA.', 'P:TEA']] }] },
    { k: 'T3', corto: 'Cierre', titulo: 'Gabinete y devolución', con: 'Evaluador; luego padres, niño y escuela', dur: '60 min',
      obj: 'Diagnóstico, educación a la familia y la escuela, y plan.',
      aplicar: ['Diagnóstico DSM-5-TR', 'Educación: los tics no son a propósito; regañar los aumenta', 'Tics con deterioro: intervención conductual integral para tics (CBIT)', 'Tics graves, dolorosos o con mucha burla: neurología o paidopsiquiatría', 'Tratar primero lo que más afecta (a menudo el TDAH)'],
      mandar: ['Carta a la escuela: no llamar la atención sobre los tics, permitir salir un momento'],
      ojo: ['Repite la YGTSS a los 3 meses; muchos tics bajan en la adolescencia'],
      dec: [] }
  ]
};
var GU_ORDEN = ['GEN', 'PUE', 'TDAH', 'TEA', 'DI', 'LEN', 'ANS', 'DEP', 'CON', 'TRA', 'TOC', 'TIC', 'N06', 'P06'];

/* =========================================================
   GUÍA DE SESIONES
   Regla: la Ruta es donde se registra; la Guía es donde se consulta.
   · Protocolos con pestaña en la Ruta (General 6-18 y TDAH): sin checklist;
     el avance se lee de la Ruta y el contenido aparece también dentro de
     cada pestaña de la Ruta («📚 Protocolo de esta sesión»).
   · Protocolos sin pestaña (Puertas, TEA, DI, Lenguaje, 0-6): checklist
     guardado por paciente (módulo GUIA) o en el navegador (consulta).
   Requiere RutaUI (motor y ruApi) y guia_def.js
   ========================================================= */
var GU = { prot: 'GEN', ses: 0, casoId: '', caso: null, d: {}, casos: null, timer: null, sucio: false, libre: {} };

function guEsc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function guEnRuta(p) { return !!(GU_PROT[p] && GU_PROT[p].enRuta); }
function guDatos(p) { p = p || GU.prot; if (!GU.d[p]) GU.d[p] = { chk: {}, dec: {}, notas: {} }; var x = GU.d[p]; x.chk = x.chk || {}; x.dec = x.dec || {}; x.notas = x.notas || {}; return x; }
function guDecs(p) { if (guEnRuta(p)) { GU.libre[p] = GU.libre[p] || {}; return GU.libre[p]; } return guDatos(p).dec; }
function guLocal(guardar) {
  try {
    if (guardar) localStorage.setItem('gu_consulta', JSON.stringify(GU.d));
    else GU.d = JSON.parse(localStorage.getItem('gu_consulta') || '{}') || {};
  } catch (e) { if (!guardar) GU.d = {}; }
}

/* ---------- Entrada a la vista ---------- */
function guEntrar(casoId) {
  if (casoId !== undefined) GU.casoId = casoId;
  else if (!GU.casoId && typeof RU !== 'undefined' && RU.caso) GU.casoId = RU.caso.CasoID;
  if (!document.getElementById('gu-body')) return;
  if (GU.casos === null) { GU.casos = []; ruApi('ruta_listCasos', [false], function (r) { GU.casos = r.casos || []; guPintarSelector(); }); }
  guCargarCaso();
}
function guPintarSelector() {
  var s = document.getElementById('gu-caso'); if (!s) return;
  var lista = (GU.casos || []).slice().sort(function (a, b) { return String(a.NombrePaciente || '').localeCompare(String(b.NombrePaciente || '')); });
  if (GU.casoId && !lista.some(function (c) { return c.CasoID === GU.casoId; }) && GU.caso) lista.unshift(GU.caso);
  s.innerHTML = '<option value="">Sin paciente · solo consulta</option>' + lista.map(function (c) { return '<option value="' + guEsc(c.CasoID) + '"' + (c.CasoID === GU.casoId ? ' selected' : '') + '>' + guEsc(c.NombrePaciente || c.PatientID) + ' · ' + guEsc(c.CasoID) + '</option>'; }).join('');
}
function guElegirCaso(id) { guGuardarYa(); GU.casoId = id; GU.caso = null; GU.d = {}; GU.libre = {}; guCargarCaso(); }
function guCargarCaso() {
  var b = document.getElementById('gu-body'); if (!b) return;
  if (!GU.casoId) { GU.caso = null; guLocal(false); guPintarSelector(); guPintar(); return; }
  b.innerHTML = '<p class="ru-empty">Cargando el caso…</p>';
  var id = GU.casoId, pend = 2, fin = function () { if (--pend === 0 && GU.casoId === id) { guPintarSelector(); guPintar(); } };
  ruApi('ruta_getCaso', [id], function (r) { GU.caso = r.caso; fin(); }, function () { GU.casoId = ''; fin(); });
  ruApi('mod_get', [id, 'GUIA'], function (r) { GU.d = r.datos || {}; fin(); }, fin);
}

/* ---------- Guardado (solo protocolos sin pestaña en la Ruta) ---------- */
function guMarcar() {
  GU.sucio = true; clearTimeout(GU.timer);
  var e = document.getElementById('gu-estado'); if (e) e.textContent = 'Sin guardar…';
  GU.timer = setTimeout(guGuardarYa, 900);
}
function guGuardarYa() {
  clearTimeout(GU.timer); if (!GU.sucio) return; GU.sucio = false;
  var e = document.getElementById('gu-estado');
  if (!GU.casoId) { guLocal(true); if (e) e.textContent = 'Guardado en este navegador (consulta)'; return; }
  var p = GU.prot; if (guEnRuta(p)) return;
  ruApi('mod_guardar', [GU.casoId, 'GUIA', p, guDatos(p)], function () { var x = document.getElementById('gu-estado'); if (x) x.textContent = 'Guardado en el caso ✓'; }, function () { GU.sucio = true; });
}

/* ---------- Estado de cada sesión ---------- */
function guEstadoRuta(s, caso) {
  if (!caso || !s.ruta) return '';
  if (s.ruta === 'ESC') { var E = caso.Escalas || []; return !E.length ? '' : E.every(function (x) { return x.Estado === 'CALIFICADA' || x.Estado === 'NO_APLICA'; }) ? 'COMPLETA' : 'EN_CURSO'; }
  var st = ruSesEstado(caso, s.ruta); return st === 'PENDIENTE' ? '' : st;
}
function guEstado(p, i) {
  var s = GU_PROT[p].ses[i];
  if (guEnRuta(p)) return guEstadoRuta(s, GU.caso);
  var c = guDatos(p).chk[s.k] || {}, n = s.aplicar.length, h = 0;
  for (var j = 0; j < n; j++) if (c['a' + j]) h++;
  return n && h === n ? 'COMPLETA' : Object.keys(c).some(function (k) { return c[k]; }) ? 'EN_CURSO' : '';
}
function guAvance(p) {
  var S = GU_PROT[p].ses, h = 0; S.forEach(function (s, i) { var e = guEstado(p, i); if (e === 'COMPLETA' || e === 'OMITIDA') h++; });
  return { h: h, n: S.length };
}
function guAuto(d, caso) {
  if (!caso || typeof d.auto !== 'function') return null;
  try { return d.auto(caso); } catch (e) { return null; }
}
function guVacio(v) { return v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length); }
function guValor(d, p, caso) {
  var v = guDecs(p)[d.id];
  if (!guVacio(v)) return { v: v, auto: false };
  var a = guAuto(d, caso); if (a && !guVacio(a.v)) return { v: a.v, auto: true };
  return { v: d.multi ? [] : '', auto: false };
}

/* ---------- Puerta sugerida por el motivo del caso ---------- */
var GU_PUERTAS_RE = [[1, /atenc|distra|quiet|inquiet|olvid|hiperact|concentr|tdah/], [2, /\blee|leer|lectur|ortograf|escrib|dislex/], [3, /matemat|calcul|numer|sumar|restar/], [4, /habla|lenguaje|pronunc|no se le entiende|tartam/], [5, /amigo|raro|rigid|social|autis|interes/], [6, /atrasad|madur|lento en todo|retraso/], [7, /torpe|letra|se cae|motric|coordin/], [8, /\btic|movimientos repet|ruidos/], [9, /bajo de repente|cambio|triste|deprim|ansied/], [10, /berrinch|desaf|agresiv|explot|pega|conducta/], [11, /inteligente|se aburre|superdot|altas capac/]];
function guPuertasCaso(c) {
  if (!c) return [];
  var t = anN([c.Motivo, ruD(c, 'S0').s0_motivo, ruD(c, 'S1').s1_mot_madre, ruD(c, 'S1').s1_mot_padre, ruD(c, 'S1').s1_mot_maestra].filter(Boolean).join(' '));
  return GU_PUERTAS_RE.filter(function (x) { return x[1].test(t); }).map(function (x) { return x[0]; });
}

/* =========================================================
   Contenido de una sesión (compartido por la Guía y la Ruta)
   ctx: { modo: 'guia' | 'ruta', p: protocolo, caso }
   ========================================================= */
function guContenido(s, ctx) {
  var p = ctx.p, conChk = ctx.modo === 'guia' && !guEnRuta(p), D = guDatos(p), chk = D.chk[s.k] || {};
  var h = '<p class="gu-obj">' + guEsc(s.obj) + '</p>';
  h += guLista('Qué se aplica o se hace', 'a', s.aplicar, chk, s.k, conChk);
  if (s.mandar && s.mandar.length) h += guLista('Qué se manda o se pide', 'm', s.mandar, chk, s.k, conChk);
  if (s.ojo && s.ojo.length) h += '<div class="gu-ojo"><b>Ojo</b><ul>' + s.ojo.map(function (o) { return '<li>' + guEsc(o) + '</li>'; }).join('') + '</ul></div>';
  (s.dec || []).forEach(function (d) { h += guDecision(d, ctx); });
  return h;
}
function guLista(titulo, pref, items, chk, k, conChk) {
  if (!conChk) return '<div class="gu-h">' + titulo + '</div><ul class="gu-ul">' + items.map(function (t) { return '<li>' + guEsc(t) + '</li>'; }).join('') + '</ul>';
  var hechos = items.filter(function (x, j) { return chk[pref + j]; }).length;
  return '<div class="gu-h">' + titulo + ' <span class="ru-mini">' + hechos + '/' + items.length + '</span></div>' + items.map(function (t, j) {
    return '<label class="gu-ck"><input type="checkbox"' + (chk[pref + j] ? ' checked' : '') + ' onchange="guCheck(\'' + k + '\',\'' + pref + j + '\',this.checked)"> <span>' + guEsc(t) + '</span></label>';
  }).join('');
}
function guDecision(d, ctx) {
  var val = guValor(d, ctx.p, ctx.caso), a = guAuto(d, ctx.caso), m = ctx.modo;
  var h = '<div class="gu-dec"><div class="gu-h" style="margin-top:0">🔀 ' + guEsc(d.q) + '</div>';
  if (a && a.txt) h += '<div class="ru-mini" style="margin-bottom:6px">📊 ' + guEsc(a.txt) + (val.auto ? ' · <i>propuesto por la Ruta</i>' : (a.v === '' ? ' · <i>fuera del rango de este protocolo</i>' : '')) + '</div>';
  var elegidas = d.multi ? (Array.isArray(val.v) ? val.v : [val.v]) : [val.v];
  h += '<div class="gu-opts">' + d.o.map(function (o) {
    var on = elegidas.indexOf(o[0]) !== -1;
    return '<button class="gu-opt' + (on ? ' on' : '') + (on && val.auto ? ' auto' : '') + '" onclick="guDecidir(\'' + ctx.p + '\',\'' + d.id + '\',\'' + o[0] + '\',' + (d.multi ? 1 : 0) + ',\'' + m + '\')">' + (d.multi ? (on ? '☑ ' : '☐ ') : '') + guEsc(o[1]) + '</button>';
  }).join('') + '</div>';
  d.o.filter(function (o) { return elegidas.indexOf(o[0]) !== -1 && (o[2] || o[3]); }).forEach(function (o) {
    h += '<div class="gu-sig"><span>➜ ' + guEsc(o[2] || '') + '</span>' + guBotonAccion(o[3], ctx) + '</div>';
  });
  return h + '</div>';
}
function guDestino(p, k) { return GU_PROT[p].ses.filter(function (s) { return s.k === k; })[0]; }
function guBotonAccion(a, ctx) {
  if (!a) return '';
  var t = a.split(':'), k = t[0], v = t[1], txt = '', hayCaso = ctx.modo === 'ruta' || !!GU.caso;
  if (k === 'P') { if (v === ctx.p) return ''; txt = (ctx.modo === 'ruta' && (v === 'TDAH' || v === 'TEA' || GU_PROT[v].tabRuta)) ? 'Abrir la pestaña ' + GU_PROT[v].icono + ' ' + GU_PROT[v].nombre : 'Ver el protocolo ' + GU_PROT[v].icono + ' ' + GU_PROT[v].nombre; }
  else if (k === 'S') {
    var s = guDestino(ctx.p, v); if (!s) return '';
    if (ctx.modo === 'ruta') { if (!s.ruta && !s.tdah && !s.tea && !s.mx) return ''; txt = 'Ir a ' + (s.ruta ? guNombreTab(s.ruta) : (s.tdah ? 'TDAH · ' : s.tea ? 'TEA · ' : GU_PROT[ctx.p].nombre + ' · ') + (s.corto || s.k)); }
    else txt = 'Ir a ' + v + ' ' + (s.corto || '');
  }
  else if (k === 'R') { if (!hayCaso) return ''; txt = 'Abrir ' + guNombreTab(v) + ' en la Ruta'; }
  else if (k === 'T') { if (!hayCaso) return ''; txt = 'Abrir en la pestaña ⚡ TDAH'; }
  return '<button class="ru-btn sm pri" onclick="guAccion(\'' + guEsc(a) + '\',\'' + ctx.p + '\',\'' + ctx.modo + '\')">' + guEsc(txt) + '</button>';
}
function guNombreTab(k) { var t = (typeof RU_TABS !== 'undefined' ? RU_TABS : []).filter(function (x) { return x[0] === k; })[0]; return t ? t[1] : k; }

/* ---------- Pintado de la vista Guía ---------- */
function guPintar() {
  var b = document.getElementById('gu-body'); if (!b) return;
  var P = GU_PROT[GU.prot]; if (GU.ses >= P.ses.length) GU.ses = 0;
  var h = guBanner();
  h += '<div class="gu-prots">' + GU_ORDEN.map(function (k) {
    var a = guAvance(k), on = k === GU.prot;
    return '<button class="gu-prot' + (on ? ' on' : '') + '" onclick="guIrProt(\'' + k + '\')"><span>' + GU_PROT[k].icono + '</span> ' + guEsc(GU_PROT[k].nombre) + (a.h ? ' <span class="gu-cnt">' + a.h + '/' + a.n + '</span>' : '') + '</button>';
  }).join('') + '</div>';
  h += '<p class="ru-mini" style="margin:6px 2px 10px">' + guEsc(P.desc) + ' <b>Edad:</b> ' + guEsc(P.edad) + '.</p>';
  if (P.enRuta && { TDAH: 1, TEA: 1, DI: 1, LEN: 1 }[GU.prot]) h += '<div style="margin:0 2px 8px"><button class="ru-btn sm" onclick="guVerCasos(\'' + GU.prot + '\')">📋 Ver los casos de ' + guEsc(P.nombre) + ' en seguimiento</button></div>';
  if (P.enRuta) h += '<div class="ru-al info">Este protocolo se registra en la ' + (GU.prot === 'TDAH' ? 'pestaña ⚡ TDAH de la Ruta' : GU.prot === 'TEA' ? 'pestaña 🧩 TEA de la Ruta' : P.tabRuta ? 'pestaña ' + P.icono + ' ' + P.nombre + ' de la Ruta' : 'Ruta') + '. Aquí solo se consulta' + (GU.caso ? '; el avance que ves es el de su Ruta.' : '.') + ' También lo tienes dentro de cada pestaña, en «📚 Protocolo de esta sesión».</div>';
  h += '<div class="ru-tabs">' + P.ses.map(function (s, i) {
    var e = guEstado(GU.prot, i);
    return '<button class="ru-tab' + (i === GU.ses ? ' on' : '') + '" onclick="guIrSes(' + i + ')">' + (e ? '<span class="ru-dot ' + e + '"></span>' : '') + guEsc(s.k) + ' ' + guEsc(s.corto || guCorto(s.titulo)) + '</button>';
  }).join('') + '</div>';
  h += guPanel(P.ses[GU.ses]);
  b.innerHTML = h;
  var est = document.getElementById('gu-estado');
  if (est && !GU.sucio) est.textContent = P.enRuta ? 'Consulta: se registra en la Ruta' : (GU.caso ? 'Checklist guardado en el caso' : 'Consulta: lo que marques se guarda en este navegador');
}
function guCorto(t) { var w = t.split(/[ ,]/).filter(Boolean); return w.slice(0, w[0].length < 4 ? 2 : 1).join(' '); }

function guBanner() {
  if (!GU.caso) return '<div class="ru-al info">Modo consulta. Elige un paciente arriba para ver qué dice su Ruta y guardar los checklists de TEA, DI, Lenguaje, 0-6 y Puertas en su caso.</div>';
  var e = guHip(GU.caso), fuertes = Object.keys(e).filter(function (k) { return e[k] === '↑'; }), dudosas = Object.keys(e).filter(function (k) { return e[k] === '='; });
  var prots = []; fuertes.forEach(function (k) { var p = GU_HIP_PROT[k]; if (p && prots.indexOf(p) === -1) prots.push(p); });
  guRamas(GU.caso).forEach(function (r) { var p = { A: 'TEA', B: 'DI' }[r.k]; if (p && prots.indexOf(p) === -1) prots.push(p); });
  var edad = guEdad(GU.caso), sig = ruSiguiente(GU.caso);
  var h = '<div class="ru-card" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start"><div><b>' + guEsc(GU.caso.NombrePaciente || '') + '</b> <span class="ru-mini">' + (edad !== null ? guEsc(ruEdadTxt(GU.caso)) + ' · ' : '') + guEsc(GU.caso.CasoID) + '</span>' +
    '<div class="ru-chips">' + (fuertes.length || dudosas.length ? fuertes.map(function (k) { return '<span class="ru-chip up">' + guEsc(RU_HIP[k].corto) + ' ↑</span>'; }).join('') + dudosas.map(function (k) { return '<span class="ru-chip eq">' + guEsc(RU_HIP[k].corto) + ' =</span>'; }).join('') : '<span class="ru-chip">La Ruta aún no tiene hipótesis con datos</span>') + '</div>' +
    '<div class="ru-mini" style="margin-top:6px">Siguiente en su Ruta: <b>' + guEsc(sig.txt) + '</b></div></div>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="ru-btn sm" onclick="guIrRuta(' + (sig.k && sig.k !== 'FIN' ? '\'' + sig.k + '\'' : '') + ')">Abrir su Ruta</button></div></div>';
  var pu = guPuertasCaso(GU.caso); if (pu.length) h += '<div class="ru-al info" style="margin:10px 0 0">Por su motivo de consulta, puerta(s): ' + pu.map(function (n) { return '<button class="ru-btn sm" style="margin-left:4px" onclick="guIrPuerta(' + n + ')">🚪 ' + n + ' · ' + guEsc(GU_PROT.PUE.ses[n - 1].corto) + '</button>'; }).join('') + '</div>';
  if (prots.length) h += '<div class="ru-al amarillo" style="margin:10px 0 0">Según su Ruta, la(s) hipótesis más fuerte(s) llevan a: ' + prots.map(function (p) { return '<button class="ru-btn sm' + (p === GU.prot ? '' : ' pri') + '" style="margin-left:4px" onclick="guIrProt(\'' + p + '\')">' + GU_PROT[p].icono + ' ' + guEsc(GU_PROT[p].nombre) + '</button>'; }).join('') + '</div>';
  return h + '</div>';
}

function guPanel(s) {
  var idx = GU.ses, P = GU_PROT[GU.prot], D = guDatos();
  var h = '<div class="ru-card gu-panel"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><div class="gu-tit">' + guEsc(s.k) + ' · ' + guEsc(s.titulo) + '</div><div class="ru-mini">Con: ' + guEsc(s.con) + ' · Duración: ' + guEsc(s.dur) + '</div></div><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:flex-start">' + guBotonRuta(s) + '</div></div>';
  h += guContenido(s, { modo: 'guia', p: GU.prot, caso: GU.caso });
  if (!P.enRuta) h += '<div class="gu-h">Notas de esta sesión</div><textarea class="ru-in" rows="2" style="width:100%" placeholder="Lo que quieras recordar de esta sesión" oninput="guDatos().notas[\'' + s.k + '\']=this.value;guMarcar()">' + guEsc(D.notas[s.k] || '') + '</textarea>';
  h += '<div style="display:flex;justify-content:space-between;margin-top:12px">' + (idx > 0 ? '<button class="ru-btn" onclick="guIrSes(' + (idx - 1) + ')">← ' + guEsc(P.ses[idx - 1].k) + '</button>' : '<span></span>') + (idx < P.ses.length - 1 ? '<button class="ru-btn pri" onclick="guIrSes(' + (idx + 1) + ')">' + guEsc(P.ses[idx + 1].k) + ' →</button>' : '') + '</div>';
  return h + '</div>';
}
function guBotonRuta(s) {
  if (!GU.caso) return '';
  if (s.ruta) return '<button class="ru-btn sm pri" onclick="guIrRuta(\'' + s.ruta + '\')">Registrar en la Ruta: ' + guEsc(guNombreTab(s.ruta)) + '</button>';
  if (s.tdah) return '<button class="ru-btn sm pri" onclick="guIrTdah(\'' + s.tdah + '\')">Registrar en la pestaña ⚡ TDAH</button>';
  if (s.mx && GU_PROT[GU.prot].tabRuta) return '<button class="ru-btn sm pri" onclick="guIrMx(\'' + GU_PROT[GU.prot].tabRuta + '\',\'' + s.mx + '\')">Registrar en la pestaña ' + GU_PROT[GU.prot].icono + ' ' + guEsc(GU_PROT[GU.prot].nombre) + '</button>';
  if (s.tea) return '<button class="ru-btn sm pri" onclick="guIrTea(\'' + s.tea + '\')">Registrar en la pestaña 🧩 TEA</button>';
  return '';
}

/* ---------- Acciones ---------- */
function guCheck(k, item, v) { var D = guDatos(); D.chk[k] = D.chk[k] || {}; D.chk[k][item] = v; guMarcar(); guPintar(); }
function guDecidir(p, id, v, multi, modo) {
  var d = null; GU_PROT[p].ses.forEach(function (s) { (s.dec || []).forEach(function (x) { if (x.id === id) d = x; }); });
  var caso = modo === 'ruta' ? RU.caso : GU.caso, act = guValor(d, p, caso), D = guDecs(p);
  if (multi) {
    var arr = Array.isArray(act.v) ? act.v.slice() : [];
    var i = arr.indexOf(v); if (i === -1) arr.push(v); else arr.splice(i, 1);
    D[id] = arr;
  } else D[id] = (act.v === v && !act.auto) ? '' : v;
  if (!guEnRuta(p)) guMarcar();
  if (modo === 'ruta') guPanelRutaPintar(true); else guPintar();
}
/** Del protocolo a su tablero de casos (TDAH, TEA, DI, Lenguaje), dentro de la Ruta */
function guVerCasos(p) { guGuardarYa(); if (p === 'TDAH') return tdIrTablero(); if (p === 'TEA') return teIrTablero(); if (typeof RU_MODS !== 'undefined' && RU_MODS[p] && RU_MODS[p].irTablero) return RU_MODS[p].irTablero(); goToView('ruta'); }
function guIrProt(p) { guGuardarYa(); GU.prot = p; GU.ses = 0; guPintar(); window.scrollTo({ top: 0 }); }
function guIrPuerta(n) { guGuardarYa(); GU.prot = 'PUE'; GU.ses = n - 1; guPintar(); }
function guIrSes(i) { GU.ses = i; guPintar(); var t = document.querySelector('#gu-body .ru-tabs'); if (t) t.scrollIntoView({ block: 'start' }); }
function guAccion(a, p, modo) {
  var t = a.split(':'), k = t[0], v = t[1];
  p = p || GU.prot;
  if (modo === 'ruta') {
    if (k === 'P') { if (v === 'TDAH' || v === 'TEA') return ruIrTab(v); if (GU_PROT[v] && GU_PROT[v].tabRuta) return ruIrTab(GU_PROT[v].tabRuta); return guAbrirGuia(v, 0); }
    if (k === 'S') { var s = guDestino(p, v); if (!s) return; if (s.ruta) return ruIrTab(s.ruta); if (s.tdah) return guTdahSub(s.tdah); if (s.tea) return guTeaSub(s.tea); if (s.mx && GU_PROT[p].tabRuta) return guMxSub(GU_PROT[p].tabRuta, s.mx); return; }
    if (k === 'R') return ruIrTab(v);
    if (k === 'T') return guTdahSub(v);
    return;
  }
  if (k === 'P') return guIrProt(v);
  if (k === 'S') { var i = GU_PROT[GU.prot].ses.map(function (s) { return s.k; }).indexOf(v); if (i !== -1) guIrSes(i); return; }
  if (k === 'R') return guIrRuta(v);
  if (k === 'T') return guIrTdah(v);
}
function guIrRuta(tab) {
  if (!GU.casoId) return;
  guGuardarYa();
  goToView('ruta');
  document.querySelectorAll('.nav-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === 'ruta'); });
  ruAbrirCaso(GU.casoId, tab || undefined);
}
function guIrMx(tab, sub) { guIrRuta(tab); var id = GU.casoId, n = 0, iv = setInterval(function () { n++; var M = RU_MODS[tab]; if (M && RU.caso && RU.caso.CasoID === id && RU.tab === tab && M.casoId === id) { clearInterval(iv); M.irSub(sub); } if (n > 40) clearInterval(iv); }, 300); }
function guMxSub(tab, sub) { var M = RU_MODS[tab]; if (RU.tab === tab && M) return M.irSub(sub); ruIrTab(tab); var id = RU.caso && RU.caso.CasoID, n = 0, iv = setInterval(function () { n++; if (M && RU.tab === tab && M.casoId === id) { clearInterval(iv); M.irSub(sub); } if (n > 40) clearInterval(iv); }, 300); }
function guIrTea(sub) { guIrRuta('TEA'); guEsperarTea(GU.casoId, sub); }
function guTeaSub(sub) { if (RU.tab === 'TEA' && typeof teIrSub === 'function') return teIrSub(sub); ruIrTab('TEA'); guEsperarTea(RU.caso && RU.caso.CasoID, sub); }
function guEsperarTea(id, sub) { var n = 0, iv = setInterval(function () { n++; if (typeof TE !== 'undefined' && RU.caso && RU.caso.CasoID === id && RU.tab === 'TEA' && TE.casoId === id) { clearInterval(iv); teIrSub(sub); } if (n > 40) clearInterval(iv); }, 300); }
function guIrTdah(sub) { guIrRuta('TDAH'); guEsperarTdah(GU.casoId, sub); }
function guTdahSub(sub) { if (RU.tab === 'TDAH' && typeof tdIrSub === 'function') return tdIrSub(sub); ruIrTab('TDAH'); guEsperarTdah(RU.caso && RU.caso.CasoID, sub); }
function guEsperarTdah(id, sub) {
  var n = 0, iv = setInterval(function () {
    n++;
    if (typeof TD !== 'undefined' && RU.caso && RU.caso.CasoID === id && RU.tab === 'TDAH' && TD.casoId === id && typeof tdIrSub === 'function') { clearInterval(iv); tdIrSub(sub); }
    if (n > 40) clearInterval(iv);
  }, 300);
}
function guAbrirGuia(p, ses) {
  var id = RU.caso && RU.caso.CasoID;
  GU.prot = p; GU.ses = ses || 0;
  if (id && id !== GU.casoId) { GU.casoId = id; GU.caso = null; GU.d = {}; GU.libre = {}; }
  goToView('guia');
  document.querySelectorAll('.nav-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === 'guia'); });
}
function guDesdeRuta() {
  var p = 'GEN', i = 0;
  if (RU.tab === 'TDAH') { p = 'TDAH'; var sub = typeof TD !== 'undefined' ? TD.sub : ''; GU_PROT.TDAH.ses.forEach(function (s, j) { if (s.tdah === sub && !i) i = j; }); }
  else if (typeof RU_MODS !== 'undefined' && RU_MODS[RU.tab] && guProtDeTab(RU.tab)) { p = guProtDeTab(RU.tab); var ms = RU_MODS[RU.tab].sub; GU_PROT[p].ses.forEach(function (s, j) { if (s.mx === ms && !i) i = j; }); }
  else if (RU.tab === 'TEA') { p = 'TEA'; var st = typeof TE !== 'undefined' ? TE.sub : ''; GU_PROT.TEA.ses.forEach(function (s, j) { if (s.tea === st && !i) i = j; }); }
  else GU_PROT.GEN.ses.forEach(function (s, j) { if (s.ruta === RU.tab) i = j; });
  guAbrirGuia(p, i);
}

/* =========================================================
   Panel «📚 Protocolo de esta sesión» dentro de la Ruta
   ========================================================= */
var GU_PANEL_ABIERTO = (function () { try { return localStorage.getItem('gu_panel') === '1'; } catch (e) { return false; } })();
function guPanelRutaSes() {
  if (typeof RU === 'undefined' || !RU.caso) return null;
  if (RU.tab === 'TDAH') { var sub = typeof TD !== 'undefined' ? TD.sub : ''; return { p: 'TDAH', ses: GU_PROT.TDAH.ses.filter(function (s) { return s.tdah === sub; }) }; }
  if (typeof RU_MODS !== 'undefined' && RU_MODS[RU.tab]) { var pm = guProtDeTab(RU.tab); if (pm) { var mm = RU_MODS[RU.tab]; return { p: pm, ses: GU_PROT[pm].ses.filter(function (s) { return s.mx === mm.sub; }).slice(0, 1) }; } }
  if (RU.tab === 'TEA') { var st = typeof TE !== 'undefined' ? TE.sub : ''; return { p: 'TEA', ses: GU_PROT.TEA.ses.filter(function (s) { return s.tea === st; }).slice(0, 1) }; }
  var s = GU_PROT.GEN.ses.filter(function (x) { return x.ruta === RU.tab; });
  return s.length ? { p: 'GEN', ses: s } : null;
}
function guProtDeTab(tab) { var r = ''; Object.keys(GU_PROT).forEach(function (k) { if (GU_PROT[k].tabRuta === tab) r = k; }); return r; }
function guPanelRutaHTML() {
  var r = guPanelRutaSes(); if (!r || !r.ses.length) return '';
  var cuerpo = r.ses.map(function (s) {
    return (r.ses.length > 1 ? '<div class="gu-tit" style="font-size:14px;margin-top:10px">' + guEsc(s.titulo) + '</div>' : '') + '<div class="ru-mini">Con: ' + guEsc(s.con) + ' · Duración: ' + guEsc(s.dur) + '</div>' + guContenido(s, { modo: 'ruta', p: r.p, caso: RU.caso });
  }).join('');
  var extra = '';
  if (RU.tab === 'S4') { try { var a4 = ruAbreS4(RU.caso); extra = '<div class="ru-al ' + (a4.abre ? 'amarillo' : 'info') + '" style="margin:0 0 8px">' + (a4.abre ? '<b>Profundidad A sugerida:</b> ' + guEsc(a4.razones.join('; ')) : (a4.tamizaje ? 'El tamizaje académico salió adecuado y no hay hipótesis de lenguaje: puedes omitir esta sesión.' : 'Registra primero el tamizaje académico en la S3.')) + '</div>'; } catch (e) {} }
  return extra + '<details class="gu-ruta" id="gu-ruta-panel"' + (GU_PANEL_ABIERTO ? ' open' : '') + ' ontoggle="guPanelToggle(this.open)"><summary>📚 Protocolo de esta sesión <span class="ru-mini">· ' + guEsc(r.ses[0].obj).substring(0, 110) + (r.ses[0].obj.length > 110 ? '…' : '') + '</span><button class="ru-btn sm" style="float:right" onclick="event.preventDefault();guDesdeRuta()">Abrir en la Guía</button></summary><div class="gu-ruta-body">' + cuerpo + '</div></details>';
}
function guPanelToggle(o) { GU_PANEL_ABIERTO = !!o; try { localStorage.setItem('gu_panel', o ? '1' : '0'); } catch (e) {} }
function guPanelRutaPintar(rehacer) {
  var b = document.getElementById('ru-tab-body'); if (!b) return;
  var ya = document.getElementById('gu-ruta-wrap');
  if (ya && !rehacer) return;
  var html = guPanelRutaHTML();
  if (ya) { ya.innerHTML = html; return; }
  if (!html) return;
  var w = document.createElement('div'); w.id = 'gu-ruta-wrap'; w.innerHTML = html;
  var ref = RU.tab === 'TDAH' ? document.getElementById('td-sub') : RU.tab === 'TEA' ? document.getElementById('te-sub') : (typeof RU_MODS !== 'undefined' && RU_MODS[RU.tab]) ? document.getElementById('mx-sub') : b.firstChild;
  if (ref && ref.parentNode) ref.parentNode.insertBefore(w, ref); else b.insertBefore(w, b.firstChild);
}

/* ---------- Montaje: vista, menú, botón y panel dentro de la Ruta ---------- */
(function () {
  function montar() {
    var main = document.querySelector('.main-content');
    if (main && !document.getElementById('view-guia')) {
      var sec = document.createElement('section'); sec.id = 'view-guia'; sec.className = 'view';
      sec.innerHTML = '<div class="ru-head"><div><h2 style="font-family:var(--font-serif);font-size:28px">Guía de sesiones</h2><div class="ru-sub">Qué se hace en cada sesión, qué se manda y qué sigue según el resultado · <span id="gu-estado"></span></div></div>' +
        '<div class="ru-actions"><select class="ru-in" id="gu-caso" style="width:320px" onchange="guElegirCaso(this.value)"><option value="">Sin paciente · solo consulta</option></select></div></div><div id="gu-body"></div>';
      main.appendChild(sec);
    }
    if (!document.querySelector('.nav-btn[data-view="guia"]')) {
      var ref = document.querySelector('.nav-btn[data-view="tdah"]') || document.querySelector('.nav-btn[data-view="ruta"]');
      if (ref) ref.insertAdjacentHTML('afterend', '<button class="nav-btn" data-view="guia" title="Protocolos sesión por sesión y puertas por motivo de consulta" onclick="goToView(\'guia\')"><span class="icon">📚</span> Guía de sesiones</button>');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  var orig = window.goToView;
  if (typeof orig === 'function') window.goToView = function (v) {
    if (v !== 'guia') guGuardarYa();
    orig.apply(this, arguments);
    if (v === 'guia') guEntrar();
  };
  if (typeof ruPintarCaso === 'function') {
    var base = ruPintarCaso;
    ruPintarCaso = function () {
      var r = base.apply(this, arguments);
      try {
        var pac = document.querySelector('#ru-caso .ru-pac button');
        if (pac && !document.getElementById('gu-btn-caso')) pac.insertAdjacentHTML('afterend', ' <button class="ru-btn sm" id="gu-btn-caso" onclick="guDesdeRuta()">📚 Guía de sesiones</button>');
      } catch (e) {}
      return r;
    };
  }
  if (typeof ruPintarTab === 'function') {
    var baseTab = ruPintarTab;
    ruPintarTab = function () { var r = baseTab.apply(this, arguments); try { guPanelRutaPintar(); } catch (e) {} return r; };
  }
  if (typeof tePintar === 'function') {
    var baseTe = tePintar;
    tePintar = function () { var r = baseTe.apply(this, arguments); try { guPanelRutaPintar(); } catch (e) {} return r; };
  }
  if (typeof tdPintar === 'function') {
    var baseTd = tdPintar;
    tdPintar = function () { var r = baseTd.apply(this, arguments); try { guPanelRutaPintar(); } catch (e) {} return r; };
  }
  window.RU_MODULOS = (window.RU_MODULOS || []).concat(['Guía ✓']);
})();

/* =========================================================
   DIAGNÓSTICO NEUROPSICOLÓGICO
   Ardila y Ostrosky (diez apartados; diagnóstico sintomático, sindromático,
   etiológico y topográfico) + Manual 6-18 v2 (tres niveles: funcional,
   sindrómico de Luria, nosológico DSM-5-TR; diagnóstico en cuatro líneas).
   Cada campo se llena desde la Ruta y se puede editar a mano.
   Se guarda en el módulo DXNP del caso. Requiere RutaUI.
   ========================================================= */
var DX = { casoId: '', caso: null, d: {}, auto: {}, sucias: {}, timer: null, casos: null, tdah: null };

/* Campos: [clave, sección, etiqueta, ayuda, filas] */
var DX_SECS = [
  ['id', 'Datos de identificación y motivo'],
  ['hist', 'Registros, historia y observación'],
  ['res', 'Pruebas y resultados'],
  ['dx', 'Diagnóstico neuropsicológico'],
  ['rec', 'Recomendaciones y firmas']
];
var DX_CAMPOS = [
  ['ident', 'id', '1. Datos de identificación', 'Nombre, fecha de nacimiento, edad exacta, grado y escuela (o escolaridad en años en adultos), lateralidad, lenguas y lengua en que se evaluó, fechas de evaluación, quién refiere, evaluador.', 4],
  ['motivo', 'id', '2. Motivo de consulta', 'Frase textual de padres, escuela o nota de remisión (copiar exacto) y quién refiere. Sin diagnóstico. En peritajes: si la persona sabe quién la refirió y los límites de la confidencialidad.', 3],
  ['conciencia', 'id', 'Versión del paciente', 'Qué piensa el propio paciente de su problema. Permite comparar con lo que dice quien refiere (conciencia del problema).', 2],
  ['pregunta', 'id', 'Pregunta que la evaluación debe responder', 'Ej.: ¿La inatención se explica por TDAH, por la dificultad lectora o por ambos? Si la petición es vaga («valorar organicidad»), aclararla antes.', 2],
  ['registros', 'hist', '3. Revisión de registros', 'Boletas, reportes escolares, informes previos, estudios médicos, audiometría y vista. Decir de quién viene cada dato y qué NO se tuvo a la vista.', 3],
  ['historia', 'hist', '4. Historia y antecedentes', 'Embarazo y nacimiento, desarrollo, salud, sueño, escuela e idioma, social, emocional, familia. Sin datos íntimos que no aporten.', 5],
  ['previas', 'hist', 'Evaluaciones previas', 'Fecha, pruebas y hallazgos principales de evaluaciones anteriores, para comparar con la ejecución actual.', 2],
  ['observacion', 'hist', '5. Observación comportamental', 'Aspecto, cooperación, atención, lenguaje, interacción, motor, reacción al error. Conductas observadas, no adjetivos.', 4],
  ['validez', 'hist', 'Validez de los resultados', 'Válidos y representativos, o con reservas (cansancio, sueño, medicación, cooperación, idioma).', 2],
  ['pruebas', 'res', '6. Pruebas administradas', 'Nombre completo, edición y normas; escalas con su informante.', 3],
  ['resultados', 'res', '7. Resultados por dominio', 'Por dominio y de lo básico a lo complejo: alerta y orientación, atención, memoria, lenguaje, visoespacial, funciones ejecutivas, lectura-escritura-cálculo, conducta y emoción. Hablar de procesos, no de pruebas («dificultad moderada en la flexibilidad cognitiva», no «falló el Stroop»); graduar (leve, moderado, severo) y citar la puntuación estandarizada; incluir el análisis de errores.', 7],
  ['fortalezas', 'res', 'Fortalezas', 'Funciones conservadas en las que se apoyará la intervención.', 2],
  ['funcional', 'dx', 'Nivel 1 · Funcional (diagnóstico sintomático, Ardila)', '¿Qué puede y qué no puede hacer? Fortalezas y debilidades principales por dominio.', 4],
  ['sindromico', 'dx', 'Nivel 2 · Sindrómico (Luria; diagnóstico sindromático, Ardila)', '¿Qué mecanismo falla? Factor primario confirmado en dos tareas o más y sus efectos secundarios.', 4],
  ['nosologico', 'dx', 'Nivel 3 · Nosológico (DSM-5-TR)', 'Nombre, código, especificadores y gravedad; diagnósticos adicionales. «Cumple criterios de…» o «es compatible con…».', 4],
  ['codigos', 'dx', 'Códigos', 'CIE-10-MC (uso administrativo en México) y CIE-11. Verificar contra el DSM-5-TR y el navegador vigente de la OMS.', 2],
  ['descartados', 'dx', 'Lo que se descartó y cómo', 'Al menos dos alternativas consideradas, cada una con su razón.', 3],
  ['etiotopo', 'dx', 'Nivel 4 · Etiológico y topográfico (Ardila)', '«Cuadro del neurodesarrollo; sistemas funcionales implicados: […]; sin evidencia de lesión focal», salvo estudio médico que diga otra cosa.', 3],
  ['resumen', 'dx', '8. Resumen e impresión diagnóstica', 'Integración en un párrafo, citando la evidencia de cada conclusión (psicométrica y funcional).', 5],
  ['respuesta', 'dx', 'Respuesta a la pregunta de la evaluación', 'Responder de forma clara y directa la pregunta del apartado 2. Es lo que más se lee del informe.', 3],
  ['recomendaciones', 'rec', '9. Recomendaciones', 'Separadas por destinatario (familia, escuela, clínico, médico) y concretas: quién, qué y cuándo. Incluir estudios adicionales si hacen falta.', 6],
  ['revaloracion', 'rec', 'Revaloración', '12 a 24 meses, o antes (6 a 12) si quedó provisional.', 1],
  ['firmas', 'rec', '10. Firmas', 'Evaluador, cédula, supervisor y fecha.', 2]
];
var DX_CERTEZA = [['', '—'], ['cumple', 'Cumple criterios'], ['compatible', 'Es compatible con'], ['provisional', 'Provisional'], ['no', 'No cumple criterios en este momento']];
var DX_CIE11 = { 'F90.0': '6A05.0', 'F90.1': '6A05.1', 'F90.2': '6A05.2', 'F90.8': '6A05.Y', 'F90.9': '6A05.Z', 'F84.0': '6A02', 'F81.0': '6A03.0', 'F81.81': '6A03.1', 'F81.2': '6A03.2', 'F70': '6A00.0', 'F71': '6A00.1', 'F72': '6A00.2', 'F73': '6A00.3', 'F80.2': '6A01.2', 'F80.0': '6A01.0', 'F82': '6A04', 'F95.2': '8A05.00', 'F80.82': '6A01.22', 'R41.83': 'MB21.Y (verificar)' };

/* ---------- Cálculo automático (usa el motor de la Ruta) ---------- */
function dxConCaso(caso, fn) {
  var prev = RU.caso; RU.caso = caso;
  try { return fn(); } catch (e) { if (window.console) console.warn('dx', e); return null; } finally { RU.caso = prev; }
}
function dxInformeRuta(caso) {
  // Reutiliza el generador de informe de la Ruta sin tocar su pantalla ni guardar
  var copia = JSON.parse(JSON.stringify(caso)); copia.Diagnostico = {};
  var sCf = window.confirm, sG = ruGuardarInforme, sT = ruToast, sSec = RU_INF_SEC, sDirty = RU.dirty, out = {};
  try {
    window.confirm = function () { return true; }; ruGuardarInforme = function () {}; ruToast = function () {}; RU_INF_SEC = [];
    dxConCaso(copia, function () { ruGenerarInforme(); });
    out = (copia.Diagnostico && copia.Diagnostico.informe) || {};
  } finally { window.confirm = sCf; ruGuardarInforme = sG; ruToast = sT; RU_INF_SEC = sSec; RU.dirty = sDirty; }
  return out;
}
function dxMin(t) { t = String(t || ''); return /^[A-ZÁÉÍÓÚ]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
function dxLimpia(t) { return String(t || '').replace(/^\s*[.;]\s*$/, '').trim(); }
function dxCalcular(caso) {
  if (!caso) return {};
  var I = dxInformeRuta(caso), A = {};
  ['ident', 'motivo', 'registros', 'historia', 'observacion', 'pruebas', 'resultados', 'recomendaciones', 'firmas'].forEach(function (k, i) {
    var n = ['1', '2', '3', '4', '5', '6', '7', '9', '10'][i]; A[k] = dxLimpia(I[n]);
  });
  dxConCaso(caso, function () {
    var d6 = ruD(caso, 'S6'), d0 = ruD(caso, 'S0'), est = ruHipotesis(caso).estado;
    // Validez: separada del texto de observación
    if (/Los resultados se consideran/.test(A.observacion)) { A.observacion = A.observacion.replace(/\s*Los resultados se consideran \[[^\]]*\]\.?/, '').trim(); }
    A.validez = d6.validez || 'Los resultados se consideran válidos y representativos del funcionamiento habitual de ' + ruPrimerNombre() + '. [Ajustar si hubo cansancio, sueño insuficiente, medicación o baja cooperación.]';
    // Pregunta de la evaluación
    var sub = Object.keys(est).filter(function (h) { return est[h] === '↑' || est[h] === '='; }).map(function (h) { return dxMin(RU_HIP[h].nombre); });
    A.pregunta = sub.length ? '¿Las dificultades que motivan la consulta se explican por ' + sub.join(', por ') + ', por varias de ellas o por otra condición?' : '¿Qué explica las dificultades que motivan la consulta?';
    // Tres niveles
    A.funcional = d6.f_funcional || ruFuncionalTexto(caso);
    var L = ruLuria(caso), conf = Object.keys(L).filter(function (k) { return L[k].confirmado; });
    var sec = Object.keys(RU_HIP).filter(function (h) { return d6['ver_' + h] === 'Secundaria'; });
    A.sindromico = d6.f_sindromico || (conf.length ? 'Desde el enfoque de A. R. Luria, el perfil se explica por ' + (conf.length === 1 ? 'un factor primario' : conf.length + ' factores') + ': ' +
      conf.map(function (k) { return 'factor de ' + ruFactorCorto(k) + ' (' + RU_FACTOR_ZONA[k] + '), confirmado en ' + Object.keys(L[k].tareas).join(', '); }).join('; ') + '.' +
      (sec.length ? ' Efectos secundarios: ' + sec.map(function (h) { return RU_HIP[h].nombre.toLowerCase(); }).join(', ') + '.' : '') :
      'Sin factor confirmado en dos o más tareas: el análisis sindrómico queda abierto. [Revisar el análisis de errores.]');
    var nos = d6.f_nosologico || ruNosologico(d6);
    if (DX.tdah && DX.tdah.i1 && !/déficit de atención/i.test(nos)) nos = 'Módulo TDAH: ' + DX.tdah.i1 + '\n' + nos;
    if (DX.tea && DX.tea.i1 && !/espectro autista/i.test(nos)) nos = 'Módulo TEA: ' + DX.tea.i1 + '\n' + nos;
    if (DX.di && DX.di.i1 && !/intelectual/i.test(nos)) nos = 'Módulo DI: ' + DX.di.i1 + '\n' + nos;
    if (DX.len && DX.len.i1 && !/aprendizaje|lenguaje/i.test(nos)) nos = 'Módulo Lenguaje: ' + DX.len.i1 + '\n' + nos;
    A.nosologico = nos;
    var cods = (nos.match(/F\d{2}(?:\.\d{1,2})?|R41\.83/g) || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
    A.codigos = cods.length ? cods.map(function (c) { return 'CIE-10-MC ' + c + (DX_CIE11[c] ? ' · CIE-11 ' + DX_CIE11[c] : ''); }).join('\n') : 'Sin código: no se cumplen criterios de un trastorno en este momento.';
    var desc = Object.keys(RU_HIP).filter(function (h) { return d6['ver_' + h] === 'Descartada'; });
    if (!desc.length) desc = Object.keys(est).filter(function (h) { return est[h] === '↓'; });
    A.descartados = desc.length ? desc.map(function (h) { return RU_HIP[h].nombre + ': ' + (d6['co_' + h] || '[razón por la que se descartó]'); }).join('\n') : '[Nombrar al menos dos alternativas consideradas y por qué se descartaron.]';
    var zonas = conf.map(function (k) { return ruFactorCorto(k) + ' (' + RU_FACTOR_ZONA[k] + ')'; });
    var medico = [d0.s0_rf_convulsiones === 'si' ? 'antecedente de convulsiones' : '', d0.s0_rf_golpe === 'si' ? 'traumatismo craneoencefálico referido' : ''].filter(Boolean);
    A.etiotopo = 'Cuadro del neurodesarrollo' + (zonas.length ? '; sistemas funcionales implicados: ' + zonas.join('; ') : '') + '; sin evidencia de lesión focal' + (medico.length ? ' en la evaluación neuropsicológica (' + medico.join(', ') + ': se deriva para estudio médico)' : '') + '. La causa específica solo se afirma si un estudio médico la documenta.';
    var cer = DX.d.certeza;
    A.revaloracion = (cer === 'provisional' || d6.provisional) ? 'Reevaluación en 6 a 12 meses, por tratarse de un diagnóstico provisional.' : 'Reevaluación sugerida en 12 a 24 meses, o antes si cambian las condiciones.';
    A.resumen = ruNombre() + ', ' + ruEdadTxt(caso) + (caso.Grado ? ', ' + caso.Grado : '') + ', acudió a evaluación porque «' + String(d0.s0_motivo || caso.Motivo || '[motivo]').replace(/[.\s]+$/, '') + '». ' +
      'En el nivel funcional: ' + A.funcional.charAt(0).toLowerCase() + A.funcional.slice(1) + ' ' +
      (conf.length ? 'El análisis sindrómico identifica ' + zonas.length + ' factor(es) débil(es): ' + conf.map(ruFactorCorto).join(', ') + '. ' : '') +
      'En el nivel nosológico: ' + String(nos).split('\n')[0].replace(/^\d\.\s*/, '') + (desc.length ? ' Se descartó: ' + desc.map(function (h) { return dxMin(RU_HIP[h].nombre); }).join(', ') + '.' : '');
  });
  Object.keys(A).forEach(function (k) { if (A[k] === null || A[k] === undefined) A[k] = ''; A[k] = String(A[k]).replace(/\[completar en Integración[^\]]*\]/g, '[completar en el Gabinete]'); });
  return A;
}

/* ---------- Carga, guardado ---------- */
function dxEntrar(id) {
  if (id !== undefined) DX.casoId = id;
  else if (!DX.casoId && typeof RU !== 'undefined' && RU.caso) DX.casoId = RU.caso.CasoID;
  if (DX.casos === null) { DX.casos = []; ruApi('ruta_listCasos', [false], function (r) { DX.casos = r.casos || []; dxSelector(); }); }
  dxCargar();
}
function dxSelector() {
  var s = document.getElementById('dx-caso'); if (!s) return;
  var L = (DX.casos || []).slice().sort(function (a, b) { return String(a.NombrePaciente || '').localeCompare(String(b.NombrePaciente || '')); });
  if (DX.caso && !L.some(function (c) { return c.CasoID === DX.casoId; })) L.unshift(DX.caso);
  s.innerHTML = '<option value="">Elige un paciente</option>' + L.map(function (c) { return '<option value="' + ruEsc(c.CasoID) + '"' + (c.CasoID === DX.casoId ? ' selected' : '') + '>' + ruEsc(c.NombrePaciente || c.PatientID) + ' · ' + ruEsc(c.CasoID) + '</option>'; }).join('');
}
function dxElegir(id) { dxGuardarYa(); DX.casoId = id; DX.caso = null; DX.d = {}; dxCargar(); }
function dxCargar() {
  var b = document.getElementById('dx-body'); if (!b) return;
  if (!DX.casoId) { DX.caso = null; dxSelector(); b.innerHTML = '<div class="ru-al info">Elige un paciente arriba. Los campos se llenan con lo que ya está en su Ruta y puedes editarlos todos a mano.</div>'; return; }
  b.innerHTML = '<p class="ru-empty">Cargando el caso…</p>';
  var id = DX.casoId, pend = 6, fin = function () {
    if (--pend || DX.casoId !== id) return;
    DX.auto = dxCalcular(DX.caso);
    var n = 0; DX_CAMPOS.forEach(function (f) { if (!String(DX.d[f[0]] || '').trim() && DX.auto[f[0]]) { DX.d[f[0]] = DX.auto[f[0]]; DX.sucias[f[1]] = true; n++; } });
    dxSelector(); dxPintar();
    if (n) { dxMarcar(); ruToast(n + ' campo(s) llenados desde la Ruta: revísalos', 'info'); }
  };
  ruApi('ruta_getCaso', [id], function (r) { DX.caso = r.caso; fin(); }, function () { DX.casoId = ''; fin(); });
  ruApi('mod_get', [id, 'DXNP'], function (r) { var x = r.datos || {}; DX.d = {}; Object.keys(x).forEach(function (s) { Object.assign(DX.d, x[s] || {}); }); DX.sucias = {}; fin(); }, fin);
  ruApi('mod_get', [id, 'DI'], function (r) { DX.di = (r.datos || {}).dx || null; fin(); }, function () { DX.di = null; fin(); });
  ruApi('mod_get', [id, 'LEN'], function (r) { DX.len = (r.datos || {}).dx || null; fin(); }, function () { DX.len = null; fin(); });
  ruApi('mod_get', [id, 'TEA'], function (r) { DX.tea = (r.datos || {}).gabinete || null; fin(); }, function () { DX.tea = null; fin(); });
  ruApi('mod_get', [id, 'TDAH'], function (r) { DX.tdah = (r.datos || {}).gabinete || null; fin(); }, function () { DX.tdah = null; fin(); });
}
function dxMarcar() {
  clearTimeout(DX.timer); var e = document.getElementById('dx-estado'); if (e) e.textContent = 'Sin guardar…';
  DX.timer = setTimeout(dxGuardarYa, 1200);
}
function dxGuardarYa(cb) {
  clearTimeout(DX.timer);
  var secs = Object.keys(DX.sucias).filter(function (s) { return DX.sucias[s]; });
  if (!DX.casoId || !secs.length) { cb && cb(); return; }
  var i = 0;
  (function sig() {
    if (i >= secs.length) { var e = document.getElementById('dx-estado'); if (e) e.textContent = 'Guardado ✓'; cb && cb(); return; }
    var s = secs[i++], datos = {};
    DX_CAMPOS.forEach(function (f) { if (f[1] === s) datos[f[0]] = DX.d[f[0]] || ''; });
    if (s === 'dx') datos.certeza = DX.d.certeza || '';
    ruApi('mod_guardar', [DX.casoId, 'DXNP', s, datos], function () { DX.sucias[s] = false; sig(); }, function () { var e = document.getElementById('dx-estado'); if (e) e.textContent = '⚠ No se pudo guardar'; });
  })();
}
function dxCampo(k, v) {
  DX.d[k] = v; var f = DX_CAMPOS.filter(function (x) { return x[0] === k; })[0]; DX.sucias[f ? f[1] : 'dx'] = true;
  var m = document.getElementById('dx-m-' + k); if (m) m.style.display = (DX.auto[k] && v !== DX.auto[k]) ? 'inline' : 'none';
  dxMarcar(); dxChecklist();
}
function dxRegenerar(k) {
  DX.auto = dxCalcular(DX.caso);
  if (!DX.auto[k]) { ruToast('La Ruta todavía no tiene datos para este campo', 'error'); return; }
  if (String(DX.d[k] || '').trim() && DX.d[k] !== DX.auto[k] && !confirm('¿Reemplazar lo que escribiste con lo que dice la Ruta?')) return;
  var t = document.getElementById('dx-f-' + k); if (t) t.value = DX.auto[k];
  dxCampo(k, DX.auto[k]);
}
function dxLlenarVacios() {
  DX.auto = dxCalcular(DX.caso); var n = 0;
  DX_CAMPOS.forEach(function (f) { if (!String(DX.d[f[0]] || '').trim() && DX.auto[f[0]]) { DX.d[f[0]] = DX.auto[f[0]]; DX.sucias[f[1]] = true; n++; } });
  dxPintar(); if (n) dxMarcar();
  ruToast(n ? n + ' campo(s) vacíos llenados desde la Ruta' : 'No había campos vacíos con datos nuevos en la Ruta', 'info');
}
function dxCerteza(v) {
  DX.d.certeza = v; DX.sucias.dx = true;
  var pref = { cumple: 'Cumple criterios de ', compatible: 'Es compatible con ', provisional: 'Diagnóstico provisional: ', no: 'No cumple criterios de un trastorno del neurodesarrollo en este momento. ' }[v];
  dxMarcar(); dxChecklist();
  if (pref && v !== 'no') ruToast('Recuerda iniciar el nivel nosológico con: «' + pref.trim() + '»', 'info');
}

/* ---------- Vista ---------- */
function dxPintar() {
  var b = document.getElementById('dx-body'); if (!b || !DX.caso) return;
  var c = DX.caso, h = '<div class="ru-card" style="margin-bottom:12px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><div><b>' + ruEsc(c.NombrePaciente || '') + '</b> <span class="ru-mini">' + ruEsc(dxConCaso(c, function () { return ruEdadTxt(c); }) || '') + ' · ' + ruEsc(c.CasoID) + '</span>' +
    '<div class="ru-mini" style="margin-top:4px">Los campos se llenan con lo que hay en la Ruta. Todo se puede editar; ↻ vuelve a traer el dato de la Ruta.</div></div>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="ru-btn sm" onclick="dxLlenarVacios()">↻ Llenar vacíos desde la Ruta</button><button class="ru-btn sm" onclick="dxIrRuta()">Abrir su Ruta</button><button class="ru-btn sm" onclick="dxAlInforme()">→ Pasar al informe de la Ruta</button><button class="ru-btn sm pri" onclick="dxImprimir()">🖨 Imprimir / PDF</button></div></div>';
  h += '<div id="dx-check"></div>';
  DX_SECS.forEach(function (s) {
    h += '<div class="ru-sec"><h4><span>' + ruEsc(s[1]) + '</span></h4><div class="ru-body">';
    if (s[0] === 'res') h += dxTablaDominios();
    if (s[0] === 'dx') h += '<div class="dx-cuatro">El diagnóstico se escribe en cuatro líneas, en este orden: <b>qué hace</b> (funcional), <b>por qué falla</b> (sindrómico), <b>cómo se llama</b> (nosológico) y <b>dónde y por qué</b> (etiológico y topográfico).</div>' +
      '<div class="ru-f" style="max-width:320px;margin-bottom:8px"><label>Grado de certeza</label><select class="ru-in" onchange="dxCerteza(this.value)">' + DX_CERTEZA.map(function (o) { return '<option value="' + o[0] + '"' + (DX.d.certeza === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
    DX_CAMPOS.filter(function (f) { return f[1] === s[0]; }).forEach(function (f) {
      var v = DX.d[f[0]] || '', mod = DX.auto[f[0]] && v !== DX.auto[f[0]];
      h += '<div class="dx-campo"><div class="dx-lab"><b>' + ruEsc(f[2]) + '</b> <span class="dx-man" id="dx-m-' + f[0] + '" style="display:' + (mod ? 'inline' : 'none') + '">editado a mano</span>' +
        (DX.auto[f[0]] ? '<button class="ru-btn sm" title="Volver a traer desde la Ruta" onclick="dxRegenerar(\'' + f[0] + '\')">↻</button>' : '') + '</div>' +
        '<div class="ru-mini">' + ruEsc(f[3]) + '</div><textarea class="ru-in" id="dx-f-' + f[0] + '" rows="' + f[4] + '" oninput="dxCampo(\'' + f[0] + '\',this.value)">' + ruEsc(v) + '</textarea></div>';
    });
    h += '</div></div>';
  });
  b.innerHTML = h; dxChecklist();
}
function dxTablaDominios() {
  var dm = dxConCaso(DX.caso, function () { return ruDominios(DX.caso); }); if (!dm || !dm.orden.length) return '<p class="ru-mini">Aún no hay puntajes en la Ruta (S2, S3 o Profundidad A).</p>';
  var cg = dxConCaso(DX.caso, function () { return ruCapacidad(DX.caso); });
  return '<p class="ru-mini" style="margin-bottom:6px">Criterio de Ardila y Ostrosky: dentro de 1 DE normal · de 1 a 2 DE por debajo limítrofe · más de 2 DE anormal.</p><table class="ru-tbl"><thead><tr><th>Dominio</th><th>Conservado</th><th>Limítrofe</th><th>Anormal</th></tr></thead><tbody>' +
    (cg && cg.valor !== null ? '<tr><td><b>Capacidad general</b></td><td colspan="3">' + ruEsc(cg.etiqueta + ' ' + cg.valor + ' · ' + ruRango(cg.valor, 'wisc').txt) + '</td></tr>' : '') +
    dm.orden.map(function (k) {
      var x = dm.D[k], f = function (n) { return x.alt.filter(function (a) { return a.nivel === n; }).map(function (a) { return a.n + (a.dato ? ' <span class="ru-mini">(' + ruEsc(a.dato) + ')</span>' : ''); }).join('<br>'); };
      return '<tr><td><b>' + ruEsc(k) + '</b></td><td>' + ruEsc(x.cons.join(', ')) + '</td><td>' + f('leve') + '</td><td>' + f('alterado') + '</td></tr>';
    }).join('') + '</tbody></table>';
}
function dxChecklist() {
  var el = document.getElementById('dx-check'); if (!el) return;
  var d = DX.d, t = function (k) { return String(d[k] || ''); }, pend = function (k) { return !t(k).trim() || /\[[^\]]*(completar|nombrar|razón|ajustar|cédula|nombre del evaluador)[^\]]*\]/i.test(t(k)); };
  var R = [
    ['Los cuatro niveles del diagnóstico están escritos', !pend('funcional') && !pend('sindromico') && !pend('nosologico') && !pend('etiotopo')],
    ['Grado de certeza elegido («cumple criterios», «compatible», provisional)', !!d.certeza],
    ['No dice «padece» ni «sufre»', !/padece|sufre/i.test(t('nosologico') + t('resumen'))],
    ['Cada diagnóstico cita su evidencia en el resumen', t('resumen').length > 200],
    ['Dice qué se descartó y por qué (al menos dos)', !pend('descartados') && t('descartados').split('\n').filter(Boolean).length >= 2],
    ['El etiológico no afirma lesión ni causa sin estudio médico', !/lesión (en|del|de la)|daño cerebral|disfunción cerebral/i.test(t('etiotopo'))],
    ['Pruebas con edición y normas', !/\[edición\]/.test(t('pruebas')) && !!t('pruebas').trim()],
    ['Responde la pregunta de la evaluación', !pend('respuesta')],
    ['Gradúa la gravedad con puntaje (leve, moderado, severo)', /leve|moderad|sever|limítrofe|lim[ií]trofe/i.test(t('resultados')) && /\d/.test(t('resultados'))],
    ['Anota la lengua en que se evaluó', /español|inglés|ingles|bilingüe|bilingue/i.test(t('ident'))],
    ['Usa solo categorías diagnósticas reconocidas (DSM-5-TR o CIE)', !/trauma complejo|disfunci[oó]n cerebral m[ií]nima|inmadurez neurol[oó]gica|organicidad|trastorno de procesamiento sensorial/i.test(t('nosologico') + t('resumen'))],
    ['Fecha de revaloración', !!t('revaloracion').trim()],
    ['Firmas completas', !pend('firmas')]
  ];
  var ok = R.filter(function (r) { return r[1]; }).length;
  el.innerHTML = '<details class="dx-chk"' + (ok < R.length ? ' open' : '') + '><summary>Revisión antes de entregar: <b>' + ok + ' de ' + R.length + '</b></summary><div>' + R.map(function (r) { return '<div>' + (r[1] ? '✅' : '⬜') + ' ' + ruEsc(r[0]) + '</div>'; }).join('') + '</div></details>';
}

/* ---------- Salidas ---------- */
function dxTexto(k) { return ruEsc(DX.d[k] || '').replace(/\n/g, '<br>'); }
function dxImprimir() {
  var c = DX.caso; if (!c) return;
  var cer = (DX_CERTEZA.filter(function (o) { return o[0] === DX.d.certeza; })[0] || ['', ''])[1];
  var cuerpo = '<h1>Informe neuropsicológico</h1><p class="m">' + ruEsc(c.NombrePaciente || '') + ' · ' + ruEsc(c.CasoID) + '</p>' +
    [['1. Datos de identificación', 'ident'], ['2. Motivo de consulta', 'motivo']].map(dxBloque).join('') + (DX.d.conciencia ? '<p><i>Versión del paciente:</i> ' + dxTexto('conciencia') + '</p>' : '') + (DX.d.pregunta ? '<p><i>Pregunta de la evaluación:</i> ' + dxTexto('pregunta') + '</p>' : '') +
    [['3. Revisión de registros', 'registros'], ['4. Historia y antecedentes', 'historia']].map(dxBloque).join('') + (DX.d.previas ? '<p><i>Evaluaciones previas:</i> ' + dxTexto('previas') + '</p>' : '') +
    [['5. Observación comportamental', 'observacion']].map(dxBloque).join('') + (DX.d.validez ? '<p>' + dxTexto('validez') + '</p>' : '') +
    [['6. Pruebas administradas', 'pruebas'], ['7. Resultados', 'resultados']].map(dxBloque).join('') + dxTablaDominios() + (DX.d.fortalezas ? '<p><i>Fortalezas:</i> ' + dxTexto('fortalezas') + '</p>' : '') +
    '<h2>8. Resumen e impresión diagnóstica</h2><p>' + dxTexto('resumen') + '</p>' + (DX.d.respuesta ? '<p><b>Respuesta a la pregunta de la evaluación.</b> ' + dxTexto('respuesta') + '</p>' : '') +
    '<h3>Diagnóstico funcional</h3><p>' + dxTexto('funcional') + '</p><h3>Diagnóstico sindrómico</h3><p>' + dxTexto('sindromico') + '</p>' +
    '<h3>Diagnóstico nosológico (DSM-5-TR)' + (cer && DX.d.certeza !== 'no' ? ' · ' + ruEsc(cer) : '') + '</h3><p>' + dxTexto('nosologico') + '</p><p>' + dxTexto('codigos') + '</p>' +
    (DX.d.descartados ? '<p><i>Se descartó:</i><br>' + dxTexto('descartados') + '</p>' : '') +
    '<h3>Diagnóstico etiológico y topográfico</h3><p>' + dxTexto('etiotopo') + '</p>' +
    '<h2>9. Recomendaciones</h2><p>' + dxTexto('recomendaciones') + '</p><p>' + dxTexto('revaloracion') + '</p>' +
    '<h2>10. Firmas</h2><p>' + dxTexto('firmas') + '</p>';
  dxConCaso(c, function () { ruImprimir('Informe neuropsicológico · ' + (c.NombrePaciente || ''), cuerpo); });
}
function dxBloque(x) { return '<h2>' + ruEsc(x[0]) + '</h2><p>' + dxTexto(x[1]) + '</p>'; }
function dxAlInforme() {
  var c = DX.caso; if (!c) return;
  var inf = (c.Diagnostico && c.Diagnostico.informe) || {};
  if (Object.keys(inf).some(function (k) { return inf[k]; }) && !confirm('El informe de la Ruta (pestaña Informes) ya tiene texto. ¿Reemplazarlo con lo de esta pantalla?')) return;
  var d = DX.d, cer = (DX_CERTEZA.filter(function (o) { return o[0] === d.certeza; })[0] || ['', ''])[1];
  var S = {
    '1': d.ident || '', '2': [d.motivo, d.conciencia ? 'Versión del paciente: ' + d.conciencia : '', d.pregunta ? 'Pregunta de la evaluación: ' + d.pregunta : ''].filter(Boolean).join('\n'), '3': d.registros || '', '4': [d.historia, d.previas ? 'Evaluaciones previas: ' + d.previas : ''].filter(Boolean).join('\n'),
    '5': [d.observacion, d.validez].filter(Boolean).join(' '), '6': d.pruebas || '', '7': [d.resultados, d.fortalezas ? 'Fortalezas: ' + d.fortalezas : ''].filter(Boolean).join('\n\n'),
    '8': [d.resumen, d.respuesta ? 'Respuesta a la pregunta de la evaluación. ' + d.respuesta : '', 'Nivel funcional. ' + (d.funcional || ''), 'Nivel sindrómico. ' + (d.sindromico || ''), 'Nivel nosológico (DSM-5-TR)' + (cer && d.certeza !== 'no' ? ', ' + cer.toLowerCase() : '') + '. ' + (d.nosologico || '') + (d.codigos ? '\n' + d.codigos : ''), d.descartados ? 'Se descartó: ' + d.descartados : '', 'Nivel etiológico y topográfico. ' + (d.etiotopo || '')].filter(Boolean).join('\n\n'),
    '9': [d.recomendaciones, d.revaloracion].filter(Boolean).join('\n\n'), '10': d.firmas || ''
  };
  c.Diagnostico = c.Diagnostico || {}; c.Diagnostico.informe = S;
  dxGuardarYa(function () {
    ruApi('ruta_actualizarCaso', [c.CasoID, { Diagnostico: c.Diagnostico }], function () {
      if (RU.caso && RU.caso.CasoID === c.CasoID) RU.caso.Diagnostico = c.Diagnostico;
      ruToast('Pasado a la pestaña Informes de la Ruta (ahí puedes crear el Google Doc)');
    });
  });
}
function dxIrRuta() {
  if (!DX.casoId) return; dxGuardarYa();
  goToView('ruta'); document.querySelectorAll('.nav-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === 'ruta'); });
  ruAbrirCaso(DX.casoId, 'S6');
}
function dxDesdeRuta() {
  var id = RU.caso && RU.caso.CasoID; if (!id) return;
  if (id !== DX.casoId) { DX.casoId = id; DX.caso = null; DX.d = {}; }
  goToView('dxnp'); document.querySelectorAll('.nav-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === 'dxnp'); });
}

/* ---------- Un solo editor de informe ----------
   La pestaña «Informes» de la Ruta conserva los otros documentos (escuela,
   familia, otra institución, puntajes) y el Google Doc; el texto del informe
   se escribe en «Diagnóstico neuropsicológico». */
(function () {
  if (typeof ruVistaInformes !== 'function') return;
  var base = ruVistaInformes;
  ruVistaInformes = function () {
    var h = base.apply(this, arguments), i = h.indexOf('<div class="ru-sec"><h4>Otros documentos');
    var inf = (RU.caso.Diagnostico && RU.caso.Diagnostico.informe) || {}, tiene = Object.keys(inf).some(function (k) { return inf[k]; });
    var aviso = '<div class="ru-al amarillo" style="margin-bottom:12px">✍️ El informe se escribe en <b>🩺 Diagnóstico neuropsicológico</b>: ahí están los diez apartados y los cuatro niveles, llenados desde la Ruta. Desde ahí usa «Pasar al informe de la Ruta» para crear el Google Doc. <button class="ru-btn sm pri" onclick="dxDesdeRuta()">Abrir el Diagnóstico neuropsicológico</button></div>';
    if (i === -1) return aviso + h;
    return aviso + h.substring(i) + '<details style="margin-top:10px"><summary class="ru-mini" style="cursor:pointer">' + (tiene ? 'Ver el texto que se pasó al informe (y el editor anterior)' : 'Editor anterior del informe') + '</summary>' + h.substring(0, i) + '</details>';
  };
})();

/* ---------- Montaje ---------- */
(function () {
  function montar() {
    var main = document.querySelector('.main-content');
    if (main && !document.getElementById('view-dxnp')) {
      var sec = document.createElement('section'); sec.id = 'view-dxnp'; sec.className = 'view';
      sec.innerHTML = '<div class="ru-head"><div><h2 style="font-family:var(--font-serif);font-size:28px">Diagnóstico neuropsicológico</h2><div class="ru-sub">Ardila y Ostrosky + manual 6-18: qué hace, por qué falla, cómo se llama · <span id="dx-estado"></span></div></div>' +
        '<div class="ru-actions"><select class="ru-in" id="dx-caso" style="width:320px" onchange="dxElegir(this.value)"><option value="">Elige un paciente</option></select></div></div><div id="dx-body"></div>';
      main.appendChild(sec);
    }
    if (!document.querySelector('.nav-btn[data-view="dxnp"]')) {
      var ref = document.querySelector('.nav-btn[data-view="guia"]') || document.querySelector('.nav-btn[data-view="ruta"]');
      if (ref) ref.insertAdjacentHTML('afterend', '<button class="nav-btn" data-view="dxnp" title="Diagnóstico en cuatro niveles e informe de diez apartados" onclick="goToView(\'dxnp\')"><span class="icon">🩺</span> Diagnóstico neuropsicológico</button>');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  var orig = window.goToView;
  if (typeof orig === 'function') window.goToView = function (v) {
    if (v !== 'dxnp') dxGuardarYa();
    orig.apply(this, arguments);
    if (v === 'dxnp') dxEntrar();
  };
  if (typeof ruPintarCaso === 'function') {
    var base = ruPintarCaso;
    ruPintarCaso = function () {
      var r = base.apply(this, arguments);
      try { var g = document.getElementById('gu-btn-caso') || document.querySelector('#ru-caso .ru-pac button'); if (g && !document.getElementById('dx-btn-caso')) g.insertAdjacentHTML('afterend', ' <button class="ru-btn sm" id="dx-btn-caso" onclick="dxDesdeRuta()">🩺 Diagnóstico</button>'); } catch (e) {}
      return r;
    };
  }
  window.RU_MODULOS = (window.RU_MODULOS || []).concat(['Diagnóstico ✓']);
})();

