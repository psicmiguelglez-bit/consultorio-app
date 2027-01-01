/* Ruta clínica 6 a 18 años · copia fiel de RutaUI.html del sistema original */

/* =========================================================
   PROTOCOLO ND618 · Manual técnico 6 a 18 años
   Definición declarativa de sesiones, campos y catálogos.
   ========================================================= */
var RU_SINO = [['', '—'], ['si', 'Sí'], ['no', 'No']];

function ruF(id, label, type, extra) {
  var o = { id: id, label: label, type: type || 'text' };
  if (extra) for (var k in extra) o[k] = extra[k];
  return o;
}
function ruSN(id, label, extra) { return ruF(id, label, 'sino', extra); }

var RU_HIP = {
  H0: { nombre: 'Causa médica (visión, audición, sueño, otra)', corto: 'Médica' },
  H1: { nombre: 'TDAH', corto: 'TDAH' },
  H2: { nombre: 'Trastorno específico del aprendizaje', corto: 'TEAp' },
  H3: { nombre: 'Segunda lengua o enseñanza insuficiente', corto: '2.ª lengua' },
  H4: { nombre: 'Capacidad intelectual límite o DI', corto: 'DI / límite' },
  H5: { nombre: 'Ansiedad, depresión o trauma', corto: 'Emocional' },
  H6: { nombre: 'Trastorno del espectro autista', corto: 'TEA' },
  H7: { nombre: 'Ambiente (sueño, pantallas, familia)', corto: 'Ambiente' },
  H8: { nombre: 'Trastorno del lenguaje o de la coordinación', corto: 'Lenguaje / motor' }
};

var RU_FACTORES = {
  RC: 'Regulación y control (programación y control)',
  OS: 'Organización secuencial de movimientos (cinético)',
  IC: 'Integración cinestésica',
  AF: 'Análisis fonemático (oído fonemático)',
  RA: 'Retención audioverbal',
  RV: 'Retención visual',
  AE: 'Análisis y síntesis espaciales',
  AN: 'Activación y neurodinámica',
  GA: 'Procesamiento global / analítico'
};
var RU_FACTOR_ZONA = {
  RC: 'regiones prefrontales, Bloque III', OS: 'premotora', IC: 'parietal postcentral',
  AF: 'temporal izquierda', RA: 'temporal medial izquierda', RV: 'occipitotemporal',
  AE: 'parietotemporooccipital', AN: 'estructuras subcorticales, Bloque I', GA: 'hemisferio derecho / izquierdo'
};

/* ---------- Escalas de tamizaje (sección 3.2) ---------- */
var RU_ESCALAS = {
  'Vanderbilt': { fuente: 'VANDERBILT', campos: [['ina', 'Inatención: síntomas en 2-3 (de 9; corte 6)', 'number'], ['hip', 'Hiperactividad-impulsividad (de 9; corte 6)', 'number'], ['odd', 'Oposicional (de 8; corte 4)', 'number'], ['tc', 'Conducta (de 14; corte 3)', 'number'], ['ad', 'Ansiedad-depresión (de 7; corte 3)', 'number'], ['rend', 'Ítems de rendimiento con problema (4-5)', 'text'], ['cribado', 'Cribado TDAH', 'text'], ['presentacion', 'Presentación', 'text']], que: 'Cribado de TDAH y comorbilidades (padres o maestro)', edad: [6, 12] },
  'SNAP-IV':   { fuente: 'SNAP', campos: [['p_inat', 'Promedio por ítem · inatención (0-3)', 'number'], ['p_hi', 'Promedio por ítem · hiperactividad-impulsividad (0-3)', 'number'], ['inat', 'Síntomas de inatención en grado alto (de 9) · dato para el criterio A', 'number'], ['hi', 'Síntomas de hiperactividad-impulsividad (de 9) · dato para el criterio A', 'number']], que: 'Elevada si el promedio por ítem pasa el corte de Swanson (padres: inatención 1.78, hiperactividad 1.44 · maestro: 2.56 y 1.78)', edad: [5, 18] },
  'BRIEF-2':   { fuente: 'BRIEF2', campos: [['tmax', 'T más alta de los índices', 'number'], ['indices', 'Índices con T ≥ 65', 'text'], ['forma', 'Forma (familia o escuela)', 'text'], ['alertas', 'Avisos', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Funciones ejecutivas en la vida diaria', edad: [5, 18] },
  'CBCL':      { fuente: 'CBCL', campos: [['t_aten', 'T Problemas de atención', 'number'], ['t_ansdep', 'T Ansiedad-depresión', 'number'], ['t_social', 'T Problemas sociales', 'number'], ['t_int', 'T Internalizante', 'number'], ['t_ext', 'T Externalizante', 'number'], ['t_ret', 'T Retraimiento', 'number'], ['t_pens', 'T Alteraciones del pensamiento', 'number'], ['t_agr', 'T Conducta agresiva', 'number'], ['alertas', 'Ítems de riesgo marcados', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Mapa amplio emocional y conductual', edad: [4, 18] },
  'SDQ':       { fuente: 'SDQ', campos: [['hiper', 'Hiperactividad-inatención', 'cat'], ['emo', 'Síntomas emocionales', 'cat'], ['cond', 'Problemas de conducta', 'cat'], ['pares', 'Problemas con pares', 'cat'], ['total', 'Total de dificultades', 'cat'], ['prosocial', 'Conducta prosocial', 'cat'], ['impacto', 'Impacto', 'cat'], ['alertas', 'Alertas', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Tamizaje rápido de cinco áreas (padres, maestro o autoinforme)', edad: [4, 17] },
  'DSM-5 Nivel 1': { fuente: 'DSM1', campos: [['dominios', 'Dominios en umbral para indagar', 'text'], ['riesgo', '¿Ideación o intento suicida (Sí o No sé)?', 'sino'], ['alertas', 'Alertas (riesgo, psicosis, manía, sustancias)', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Barrido de síntomas de 12 dominios en las últimas 2 semanas (padres 6-17, autoinforme 11-17)', edad: [6, 17] },
  'SRS-2':     { fuente: 'SRS2', campos: [['t', 'T total', 'number'], ['alertas', 'Alertas (discrepancia entre informantes, acoso escolar)', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Respuesta social; abre rama TEA con T ≥ 60 en dos informantes', edad: [2.5, 18] },
  'SCQ':       { fuente: 'SCQ', campos: [['total', 'Total SCQ (corte 15)', 'number'], ['alertas', 'Alertas (autolesión, sin lenguaje, menor de 4)', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Tamizaje de autismo por historia del desarrollo (padres, desde 4 años)', edad: [4, 18] },
  'M-CHAT-R/F': { fuente: '', campos: [['total', 'Total M-CHAT-R (0 a 20; 3 o más: entrevista de seguimiento)', 'number'], ['seguimiento', 'Resultado de la entrevista de seguimiento (F): positivo si 2 o más', 'number'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Tamizaje de autismo de 16 a 30 meses (padres; gratuito)', edad: [1.33, 2.5] },
  'ASRS':      { fuente: '', campos: [['t', 'T total', 'number']], que: 'Segunda escala de autismo si la SRS-2 es dudosa', edad: [2, 18] },
  'I.D.E.A.':  { fuente: '', campos: [['nivel', 'Perfil / niveles en 12 dimensiones', 'text']], que: 'Describir el perfil TEA y orientar la intervención', edad: [2, 18] },
  'Perfil Sensorial 2': { fuente: 'PS2', campos: [['mucho', 'Cuadrantes/secciones elevados («más» o «mucho más que los demás»)', 'text'], ['b4', 'TEA · criterio B4 (reactividad sensorial)', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Patrones sensoriales que imitan TDAH o ansiedad', edad: [3, 14.9] },
  'Vineland-3': { fuente: 'VINELAND', campos: [['abc', 'Compuesto de conducta adaptativa (ABC)', 'number'], ['dom70', 'Dominios en 70 o menos (COM, DLS, SOC)', 'text'], ['alertas', 'Alertas (ítems críticos, CI pendiente)', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Conducta adaptativa (obligatoria si se piensa en DI)', edad: [0, 90] },
  'ABAS-3':    { fuente: '', campos: [['gac', 'Compuesto general (GAC)', 'number']], que: 'Conducta adaptativa (maestro)', edad: [0, 89] },
  'LSB-50':    { fuente: 'LSB50', campos: [['clinico', '¿Rango clínico?', 'sino'], ['texto', 'Escalas elevadas', 'text']], que: 'Síntomas psicopatológicos (confirmar edad mínima en el manual)', edad: [14, 18] },
  'CDI':       { fuente: 'CDI', campos: [['pd', 'Total (0-54; corte 19)', 'number'], ['pc', 'Percentil del total', 'number'], ['nivel', 'Nivel (sin síntomas, leve, severa)', 'text'], ['riesgo', 'Ítem 9: ideas de muerte', 'sino'], ['clinico', '¿Rango clínico?', 'sino'], ['alertas', 'Alertas (ítem 9, reactivos críticos)', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Síntomas depresivos del niño (CDI, prueba del centro, 7 a 15 con baremo)', edad: [7, 17] },
  'BANPE':     { fuente: 'BANPE', campos: [['bajas', 'Áreas en 84 o menos (normalizada)', 'text'], ['sev', '¿Alguna área en 69 o menos (severa)?', 'sino'], ['control', 'Funciones de control bajas (inhibición, atención, memoria de trabajo, flexibilidad, planeación)', 'sino'], ['lenmot', 'Lenguaje o coordinación motora bajos', 'sino'], ['global', 'Bajo en la mayoría de las áreas', 'sino'], ['alertas', 'Alertas', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Batería neuropsicológica para preescolares (aplicación directa, 3 a 5 años 11 meses)', edad: [3, 5.99] },   // v8.21
  'BANFE-2':   { fuente: 'BANFE2', campos: [['om', 'Orbitomedial (normalizada)', 'number'], ['pa', 'Prefrontal anterior (normalizada)', 'number'], ['dl', 'Dorsolateral MT + FE (normalizada)', 'number'], ['tot', 'Total funciones ejecutivas (normalizada)', 'number'], ['bajos', 'Totales en 84 o menos', 'text'], ['alertas', 'Alertas', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Funciones ejecutivas por sistema frontal (aplicación directa, 6 a 80 años)', edad: [6, 80] },   // v8.22
  'Conners':   { fuente: 'CONNERS', campos: [['forma', 'Forma (abreviada o larga)', 'text'], ['total', 'Total', 'number'], ['sospecha', 'Abreviada: por encima del corte', 'sino'], ['ina', 'Larga: síntomas de inatención (de 9)', 'number'], ['hi', 'Larga: síntomas de hiperactividad-impulsividad (de 9)', 'number'], ['tnd', 'Larga padres: síntomas oposicionistas (de 8)', 'number'], ['alertas', 'Avisos', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Conners abreviado: padres 48 (3-17), maestros 39 (4-12) o breve 9; T 70 o más significativo (conocida por familias y escuelas)', edad: [3, 17] },   // v8.27 · v8.29 Conners abreviado
  'SCARED':    { fuente: 'SCARED', campos: [['total', 'Total (0-82; corte 25, más de 30 más específico)', 'number'], ['panico', 'Pánico / somático (corte 7)', 'number'], ['gad', 'Ansiedad generalizada (corte 9)', 'number'], ['separacion', 'Separación (corte 5)', 'number'], ['social', 'Social (corte 8)', 'number'], ['escolar', 'Evitación escolar (corte 3)', 'number'], ['alertas', 'Alertas', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Ansiedad por subtipos, padres y niño (8 a 18 años)', edad: [8, 18] },   // v8.26
  'Stroop':    { fuente: 'STROOP', campos: [['tP', 'T palabra', 'number'], ['tC', 'T color', 'number'], ['tPC', 'T color-palabra', 'number'], ['tINT', 'T interferencia', 'number'], ['alertas', 'Alertas (repetir)', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Control inhibitorio y velocidad (aplicación directa, 7 a 80 años)', edad: [7, 80] },   // v8.26
  'CMAS-R':    { fuente: 'CMASR', campos: [['t', 'Ansiedad total (T)', 'number'], ['clinico', '¿Rango clínico?', 'sino'], ['alertas', 'Alertas (validez, golpiza/acoso, sueño)', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Ansiedad en niños y adolescentes de 6 a 19 (CMASR-2, prueba del centro)', edad: [6, 19] },
  'AMAS-A':    { fuente: 'AMASA', campos: [['t', 'Ansiedad total (T)', 'number'], ['clinico', '¿Rango clínico?', 'sino'], ['alertas', 'Alertas (validez, extrema, síntomas físicos)', 'text'], ['lectura', 'Lectura para la ruta', 'text']], que: 'Ansiedad en adultos de 19 a 59 (prueba del centro)', edad: [19, 59] }
};

/* ---------- Catálogos de pruebas ---------- */
var RU_WISC_IND = [['ICV', 'Comprensión verbal'], ['IRP', 'Razonamiento perceptual'], ['IMT', 'Memoria de trabajo'], ['IVP', 'Velocidad de procesamiento'], ['CIT', 'CI total'], ['ICG', 'Índice de capacidad general']];
var RU_WISC_SUB = [['SE', 'Semejanzas', 'ICV'], ['VB', 'Vocabulario', 'ICV'], ['CO', 'Comprensión', 'ICV'], ['DC', 'Diseño con cubos', 'IRP'], ['CD', 'Conceptos con dibujos', 'IRP'], ['MT', 'Matrices', 'IRP'], ['RD', 'Retención de dígitos', 'IMT'], ['LN', 'Letras y números', 'IMT'], ['CL', 'Claves', 'IVP'], ['BS', 'Búsqueda de símbolos', 'IVP']];
var RU_WISC_ERR = [
  ['w_concretas', 'Respuestas concretas / pobreza léxica / búsqueda de palabras', 'ICV', ''],
  ['w_cubos_partes', 'Cubos: estrategia por partes, sin la forma global', 'IRP', 'GA'],
  ['w_orientacion', 'Cubos: errores de orientación o rotación', 'IRP', 'AE'],
  ['w_dig_inv', 'Dígitos: repite en orden directo al invertir', 'IMT', 'RC'],
  ['w_dig_final', 'Dígitos: pierde el final de la serie / invierte el orden', 'IMT', 'RA'],
  ['w_impuls', 'Claves/Búsqueda: responde antes de verificar (impulsividad)', 'IVP', 'RC'],
  ['w_salto', 'Claves: salta renglón o fila', 'IVP', 'RC'],
  ['w_caida', 'Claves: buen inicio y caída del ritmo en la 2.ª mitad', 'IVP', 'AN']
];

var RU_NEUROPSI = [
  ['dig_prog', 'Dígitos en progresión', 'Atención', [['pierde_final', 'Pierde el final', 'RA'], ['invierte', 'Invierte el orden', 'RA']]],
  ['cub_prog', 'Cubos en progresión', 'Atención', [['pierde_final', 'Pierde el final', 'RV']]],
  ['det_visual', 'Detección visual', 'Atención', [['omisiones', 'Omisiones', 'AN'], ['comisiones', 'Comisiones (impulsividad)', 'RC'], ['caida', 'Más errores en la 2.ª mitad', 'AN']]],
  ['det_digitos', 'Detección de dígitos', 'Atención', [['omisiones', 'Omisiones', 'AN'], ['comisiones', 'Comisiones', 'RC'], ['caida', 'Caída al final', 'AN']]],
  ['series', 'Series sucesivas', 'Atención', [['pierde_hilo', 'Pierde el hilo / necesita reinicio', 'RC']]],
  ['dig_reg', 'Dígitos en regresión', 'Memoria de trabajo', [['repite_directo', 'Repite en orden directo', 'RC']]],
  ['cub_reg', 'Cubos en regresión', 'Memoria de trabajo', [['repite_directo', 'Repite en orden directo', 'RC']]],
  ['categorias', 'Formación de categorías', 'Funciones ejecutivas', [['concreto', 'Clasifica por rasgos concretos', 'RC'], ['persevera', 'Se queda en un criterio (perseveración)', 'RC']]],
  ['flu_sem', 'Fluidez semántica', 'Funciones ejecutivas', [['repite', 'Repeticiones', 'RC'], ['intrusion', 'Palabras de otra categoría', 'RC']]],
  ['flu_fon', 'Fluidez fonológica', 'Funciones ejecutivas', [['baja_vs_sem', 'Mucho más baja que la semántica', 'AF'], ['repite', 'Repeticiones', 'RC'], ['otra_letra', 'Palabras que no empiezan con la letra', 'RC']]],
  ['flu_nv', 'Fluidez no verbal', 'Funciones ejecutivas', [['repite', 'Repite diseños', 'RC']]],
  ['motoras', 'Funciones motoras (secuencias, alternos, reacciones opuestas)', 'Funciones ejecutivas', [['simplifica', 'Simplifica o rompe la secuencia', 'OS'], ['persevera', 'Se queda en un movimiento', 'OS'], ['imita', 'Imita en vez de hacer lo opuesto', 'RC'], ['autoinst', 'Necesita hablar en voz alta para guiarse', 'RC']]],
  ['stroop', 'Prueba tipo Stroop', 'Funciones ejecutivas', [['lee', 'Lee la palabra en vez del color', 'RC'], ['lento', 'Lentitud marcada', 'AN']]],
  ['curva', 'Curva de memoria (codificación)', 'Memoria', [['plana', 'Curva plana', 'RA'], ['intrusiones', 'Intrusiones', 'RC'], ['solo_final', 'Recuerda solo el final', 'RA']]],
  ['pares', 'Pares asociados (codificación)', 'Memoria', []],
  ['mem_logica', 'Memoria lógica (historias)', 'Memoria', [['pierde', 'Pierde la secuencia de la historia', 'RA']]],
  ['figura', 'Copia de la figura', 'Memoria', [['detalle', 'Empieza por un detalle, pierde la estructura', 'GA'], ['rota', 'Rota u omite elementos', 'AE']]],
  ['caras', 'Caras (codificación)', 'Memoria', [['confunde', 'Olvida o confunde nombres y caras', 'RV']]],
  ['evoc_esp', 'Evocación espontánea de palabras', 'Evocación', [['mejora_claves', 'Mejora mucho con claves y reconocimiento (recuperación)', 'RC']]],
  ['evoc_claves', 'Evocación por claves', 'Evocación', []],
  ['evoc_rec', 'Reconocimiento', 'Evocación', []],
  ['evoc_pares', 'Evocación de pares', 'Evocación', []],
  ['evoc_hist', 'Evocación de historias', 'Evocación', []],
  ['evoc_fig', 'Evocación de la figura', 'Evocación', [['olvida', 'Olvida la forma', 'RV']]],
  ['evoc_caras', 'Evocación de caras', 'Evocación', []]
];

var RU_ENI = [
  ['sint_fon', 'Síntesis de fonemas', 'Metalingüísticas', 'lectura'],
  ['conteo_son', 'Conteo de sonidos', 'Metalingüísticas', 'lectura'],
  ['comp_oral', 'Comprensión oral de un texto', 'Lenguaje', 'lenguaje'],
  ['rep_np', 'Repetición de no palabras', 'Lenguaje', 'lenguaje'],
  ['expresion', 'Expresión (denominación, narración)', 'Lenguaje', 'lenguaje'],
  ['prec_silabas', 'Precisión de sílabas', 'Lectura', 'lectura'],
  ['prec_palabras', 'Precisión de palabras', 'Lectura', 'lectura'],
  ['prec_np', 'Precisión de no palabras', 'Lectura', 'lectura'],
  ['prec_oraciones', 'Precisión de oraciones', 'Lectura', 'lectura'],
  ['vel_lectura', 'Velocidad lectora', 'Lectura', 'lectura'],
  ['comp_lectora', 'Comprensión lectora', 'Lectura', 'lectura'],
  ['dict_palabras', 'Dictado de palabras', 'Escritura', 'escritura'],
  ['dict_np', 'Dictado de no palabras', 'Escritura', 'escritura'],
  ['copia', 'Copia', 'Escritura', 'escritura'],
  ['composicion', 'Composición', 'Escritura', 'escritura'],
  ['conteo', 'Conteo y numeración', 'Aritmética', 'calculo'],
  ['calc_mental', 'Cálculo mental', 'Aritmética', 'calculo'],
  ['calc_escrito', 'Cálculo escrito', 'Aritmética', 'calculo'],
  ['problemas', 'Problemas aritméticos', 'Aritmética', 'calculo'],
  ['espaciales', 'Habilidades espaciales (orientación, rotación)', 'Visoespacial', 'visoespacial'],
  ['construccion', 'Habilidades construccionales', 'Visoespacial', 'visoespacial'],
  ['motrices', 'Habilidades motrices', 'Motor', 'motor']
];
var RU_ENI_ERR = [
  ['e_sordo', 'Sustitución de sonidos parecidos sordo/sonoro (pelo→belo, dado→tado)', 'AF'],
  ['e_artic', 'Sustitución por articulación parecida (l/r, n/d)', 'IC'],
  ['e_trabadas', 'Omisión de letras en sílabas trabadas (plato→pato)', 'AF'],
  ['e_orden', 'Cambio de orden de letras o sílabas (sal→las)', 'OS'],
  ['e_espejo', 'Letras en espejo o rotadas (b-d, p-q)', 'AE'],
  ['e_salto', 'Salta renglón, adivina el final de la palabra, no relee', 'RC'],
  ['e_lento', 'Lentitud con buena precisión; letra que se achica', 'AN']
];
var RU_ENI_TAREAS = [['meta', 'Metalingüísticas'], ['lect', 'Lectura'], ['dict', 'Dictado'], ['copia', 'Copia'], ['comp', 'Composición'], ['calc', 'Cálculo'], ['motor', 'Motor / Bender']];

/* ---------- Criterios DSM-5-TR (Anexo 6) ---------- */
var RU_DSM_TDAH_A1 = ['a. No presta atención a detalles; errores por descuido', 'b. Dificultad para mantener la atención', 'c. Parece no escuchar cuando se le habla', 'd. No sigue instrucciones ni termina tareas', 'e. Dificultad para organizar tareas', 'f. Evita tareas de esfuerzo mental sostenido', 'g. Pierde cosas necesarias', 'h. Se distrae fácilmente', 'i. Olvida actividades cotidianas'];
var RU_DSM_TDAH_A2 = ['a. Juguetea o se retuerce en el asiento', 'b. Se levanta cuando debe permanecer sentado', 'c. Corre o trepa en situaciones inapropiadas (adolescentes: inquietud)', 'd. Dificultad para jugar en silencio', 'e. «Está en marcha», como impulsado por un motor', 'f. Habla en exceso', 'g. Responde antes de que termine la pregunta', 'h. Dificultad para esperar su turno', 'i. Interrumpe o se inmiscuye'];
var RU_DSM_TEA = [['A1', 'A1 Reciprocidad socioemocional'], ['A2', 'A2 Comunicación no verbal'], ['A3', 'A3 Desarrollo y mantenimiento de relaciones'], ['B1', 'B1 Estereotipias o habla repetitiva'], ['B2', 'B2 Insistencia en la igualdad'], ['B3', 'B3 Intereses restringidos'], ['B4', 'B4 Respuesta sensorial inusual'], ['C', 'C Inicio en el desarrollo temprano'], ['D', 'D Deterioro clínicamente significativo'], ['E', 'E No se explica mejor por DI']];

/* ---------- Ajustes razonables sugeridos (12.3) ---------- */
var RU_AJUSTES = {
  H1: [
    ['No termina los trabajos largos', 'Tareas extensas sin pausas', 'Dividir en partes con casilla para marcar; menos cantidad con la misma exigencia', 'Maestra, en cada trabajo individual'],
    ['Contesta sin leer la consigna', 'Consignas escritas y largas', 'Leer la consigna en voz alta; pedir que la repita con sus palabras', 'Maestra, en exámenes y trabajos'],
    ['Pierde el ritmo en exámenes', 'Tiempo fijo', 'Tiempo adicional (hasta 50 %) y examen en partes', 'Maestra, en exámenes'],
    ['Se distrae con facilidad', 'Ubicación en el aula', 'Sentarlo cerca de la maestra, lejos de ventanas y puertas; señal privada para reorientarlo', 'Maestra, desde mañana']
  ],
  H2: [
    ['Lee lento y con errores', 'Evaluación de contenidos a través de la lectura', 'Evaluar otras materias de forma oral o con lectura en voz alta del examen; no pedir lectura en voz alta frente al grupo sin preparación', 'Maestra y USAER, todo el ciclo'],
    ['Ortografía muy baja', 'Calificación de ortografía en todas las materias', 'Calificar ortografía solo en Español; en otras materias, el contenido', 'Maestra, todo el ciclo']
  ],
  H6: [
    ['Se desorganiza con los cambios', 'Cambios de rutina sin aviso', 'Anticipar cambios con agenda visual; avisar transiciones', 'Maestra, diario'],
    ['Dificultad en trabajos en equipo', 'Interacción social no estructurada', 'Roles definidos en equipo; compañero guía', 'Maestra, en trabajos grupales']
  ],
  H4: [
    ['No logra la tarea del grupo', 'Contenidos con alta abstracción', 'Ajustar el nivel de complejidad con apoyos concretos y visuales; misma meta, más pasos', 'Maestra y USAER, todo el ciclo']
  ]
};

/* =========================================================
   SESIONES del manual 6-18 · cuestionarios electrónicos
   show: 'ado' (≥12 años) · 'm17' (≥17) · 'n17' (<17) · 'n12' (<12)
   ========================================================= */
var RU_VIG = [['', '—'], ['<1', 'Hace menos de un año'], ['>1', 'Hace más de un año'], ['nunca', 'Nunca']];
var RU_TAM = [['', '—'], ['adecuado', 'Adecuado para su grado'], ['dudoso', 'Dudoso'], ['bajo', 'Por debajo de su grado']];
var RU_RES = [['', 'Pendiente'], ['normal', 'Normal'], ['alterado', 'Alterado']];

var RU_SES = [
  {
    key: 'S0', titulo: 'Sesión 0 · Triaje telefónico', corto: 'Triaje', con: 'Quien llama', dur: '10 a 15 min',
    objetivo: '¿Hay urgencia? ¿Qué se pide antes de la primera cita? ¿Qué deben traer?',
    guion: [
      '«Habla [nombre] del centro. Le haré unas preguntas para preparar bien la primera cita. Son unos diez minutos».',
      '«¿Qué es lo que más le preocupa?» (se anota textual).',
      'Datos: fecha de nacimiento, grado, escuela, con quién vive, quién pidió la evaluación, lengua(s) en que ha estudiado.',
      '«¿Quién más ha notado algo y qué dice?» (abre el mapa de hipótesis).',
      'Preguntas de seguridad (banderas rojas).',
      'Qué traer y explicación del proceso.',
      '«La primera cita es solo con ustedes [adolescente: y luego un rato con él o ella]. No le diremos un diagnóstico por teléfono: para eso es la evaluación».'
    ],
    bloques: [
      { t: 'Motivo y datos', campos: [
        ruF('s0_motivo', '¿Qué es lo que más le preocupa? (textual)', 'textarea', { full: 1 }),
        ruF('s0_quien_pide', '¿Quién pidió la evaluación?', 'select', { opts: [['', '—'], ['padres', 'Los padres'], ['escuela', 'La escuela'], ['medico', 'Médico / pediatra'], ['otro', 'Otro']] }),
        ruF('s0_vive_con', '¿Con quién vive?'),
        ruF('s0_lenguas', 'Lengua(s) en que ha estudiado', 'select', { opts: [['', '—'], ['es', 'Solo español'], ['es_en', 'Español e inglés'], ['otra', 'Otra combinación']] }),
        ruSN('s0_cambio_pais', '¿Ha cambiado de país o de sistema escolar?', { det: '¿De qué país o sistema, cuándo y en qué grado?' }),
        ruF('s0_otros', '¿Quién más ha notado algo y qué dice?', 'textarea', { full: 1 })
      ] },
      { t: 'Banderas rojas (se preguntan siempre)', campos: [
        ruSN('s0_rf_perdida', '¿Ha perdido habilidades que ya tenía?', {alerta: 'Neurología pediátrica URGENTE', det: '¿Qué habilidades perdió y desde cuándo?' }),
        ruSN('s0_rf_convulsiones', '¿Convulsiones, ausencias, desmayos?', {alerta: 'Neurología pediátrica', det: '¿Cómo son, cuándo fue la última, lo vio un médico?' }),
        ruSN('s0_rf_golpe', '¿Golpe reciente en la cabeza, cefalea con vómito, cambio brusco?', {alerta: 'Urgencias o pediatra', det: '¿Cuándo y qué pasó?' }),
        ruF('s0_rf_vista', '¿Cuándo le revisaron la vista?', 'select', { opts: RU_VIG }),
        ruF('s0_rf_oido', '¿Cuándo le revisaron el oído?', 'select', { opts: RU_VIG }),
        ruSN('s0_rf_sueno', '¿Ronca, duerme poco o se despierta cansado?', {alerta: 'Pediatra (sueño)', det: '¿Qué pasa en la noche?' }),
        ruF('s0_rf_medic', '¿Toma algún medicamento? ¿Cuál y a qué hora?'),
        ruSN('s0_rf_riesgo', 'Adolescente: ¿ha hablado de hacerse daño o de no querer vivir?', {show: 'ado', alerta: 'Protocolo de riesgo hoy mismo; la evaluación espera', det: '¿Qué dijo y cuándo?' }),
        ruSN('s0_rf_sust', 'Adolescente: ¿consume alcohol u otras sustancias?', {show: 'ado', alerta: 'Protocolo de riesgo; valorar antes de evaluar', det: '¿Qué consume y con qué frecuencia?' }),
        ruSN('s0_rf_violencia', '¿Alguien le hace daño o hay violencia en casa?', {alerta: 'Protocolo de protección', det: '¿Quién, qué tipo de violencia y desde cuándo?' })
      ] },
      { t: 'Qué deben traer a la Sesión 1', campos: [
        ruF('s0_docs', 'Se les pidió', 'checks', { full: 1, opts: [['acta', 'Acta de nacimiento o CURP'], ['boletas', 'Boletas de los últimos dos ciclos'], ['boletas_otra', 'Boletas de la otra escuela (si cambió)'], ['informes', 'Informes previos'], ['vista_oido', 'Estudios de vista y oído'], ['cuadernos', 'Cuadernos recientes'], ['medic', 'Lista de medicamentos'], ['autoriz', 'Autorización para hablar con la escuela']] }),
        ruF('s0_cita1', 'Fecha de la Sesión 1', 'date')
      ] }
    ],
    control: { k: 'S0', txt: 'Si hubo bandera roja: derivación médica y urgencia resueltas', items: ['Derivación médica indicada por escrito', 'Urgencia atendida o descartada'] }
  },
  {
    key: 'S1', titulo: 'Sesión 1 · Entrevista inicial y construcción de hipótesis', corto: 'Entrevista', con: 'Padres (adolescente a solas desde 12 años)', dur: '90 min',
    objetivo: 'Historia clínica completa (E-D-L-E-A-S-E-S-F-F), lista de hipótesis y plan de pruebas. Se entregan las escalas.',
    material: ['Consentimiento informado (Anexo 7)', 'Aviso de privacidad', 'Autorización para la escuela', 'Formato de historia clínica (este cuestionario)', 'Sobres de escalas: padres, maestro, adolescente, con fecha de devolución'],
    procedimiento: [['0 a 10', 'Encuadre, consentimiento, límites de la confidencialidad'], ['10 a 25', 'Motivo: cada padre da su versión; desde cuándo, dónde, qué se ha intentado, qué esperan'], ['25 a 60', 'Historia clínica por apartados'], ['60 a 65', 'Revisión de boletas, cuadernos e informes'], ['65 a 90', 'Niños: se entregan escalas y Cierre 1 · Adolescentes: entrevista a solas, luego Cierre 1']],
    bloques: [
      { t: 'Encuadre', campos: [ruF('s1_encuadre', 'Firmado / explicado', 'checks', { full: 1, opts: [['consent', 'Consentimiento informado'], ['privacidad', 'Aviso de privacidad'], ['escuela', 'Autorización para la escuela'], ['asent', 'Asentimiento del niño o adolescente'], ['confid', 'Límites de la confidencialidad explicados']] })] },
      { t: 'Motivo de consulta (cada versión es una hipótesis)', campos: [
        ruF('s1_mot_madre', 'Versión de la madre', 'textarea', { de: 's0_motivo' }), ruF('s1_mot_padre', 'Versión del padre', 'textarea'),
        ruF('s1_mot_maestra', 'Versión de la maestra (referida)', 'textarea'), ruF('s1_mot_otro', 'Otra versión', 'textarea', { de: 's0_otros' }),
        ruF('s1_desde', '¿Desde cuándo?'), ruF('s1_donde', '¿Dónde se presenta?', 'checks', { opts: [['casa', 'Casa'], ['escuela', 'Escuela'], ['otros', 'Otros lugares']] }),
        ruF('s1_intentado', '¿Qué se ha intentado?', 'textarea'), ruF('s1_espera', '¿Qué esperan de la evaluación?', 'textarea')
      ] },
      { t: 'E · Embarazo y parto', campos: [
        ruF('s1_semanas', 'Semanas de gestación', 'number'), ruF('s1_peso', 'Peso al nacer (g)', 'number'),
        ruSN('s1_complic', 'Complicaciones', { det: '¿Cuáles complicaciones?' }), ruSN('s1_sust_emb', 'Alcohol, tabaco u otras sustancias', { det: '¿Qué sustancia y en qué etapa del embarazo?' }), ruSN('s1_hosp', 'Hospitalización neonatal', { det: '¿Por qué y cuántos días?' }),
        ruF('s1_emb_notas', 'Notas', 'text')
      ] },
      { t: 'D · Desarrollo temprano', campos: [
        ruF('s1_camino', 'Caminó (meses)', 'number'), ruF('s1_palabras', 'Primeras palabras (meses)', 'number'), ruF('s1_frases', 'Frases (meses)', 'number'),
        ruF('s1_inteligible', 'Edad en que ya se le entendía al hablar (años)', 'number'), ruF('s1_esfinteres', 'Control de esfínteres (edad)'),
        ruSN('s1_motor_fino', 'Dificultad con lápiz, botones, recortar', { det: '¿En qué tareas?' }), ruSN('s1_torpeza', 'Torpeza motora que interfiere con la escritura o la vida diaria', { det: 'Ejemplos: se cae, choca, no anda en bici…' })
      ] },
      { t: 'L · Lenguas', campos: [
        ruF('s1_lengua_casa', 'Lengua(s) en casa', 'text', { de: ['s0_lenguas', 's0_cambio_pais'] }),
        ruF('s1_lengua_lectura', '¿En qué lengua aprendió a leer?', 'select', { opts: [['', '—'], ['es', 'Español'], ['en', 'Inglés'], ['otra', 'Otra']] }),
        ruF('s1_anos_otro', 'Años escolarizado en otra lengua o sistema', 'number'),
        ruF('s1_lee_l1', '¿Cómo lee en la lengua en que aprendió?', 'select', { opts: [['', '—'], ['bien', 'Bien'], ['dificultad', 'Con dificultad'], ['no', 'No lee']] }),
        ruF('s1_lee_es', '¿Cómo lee en español?', 'select', { opts: [['', '—'], ['bien', 'Bien'], ['dificultad', 'Con dificultad'], ['no', 'No lee']] }),
        ruF('s1_dif_antes', '¿La dificultad empezó antes del cambio de lengua o escuela?', 'select', { opts: [['', '—'], ['si', 'Sí, antes'], ['no', 'No, después'], ['na', 'No aplica']] })
      ] },
      { t: 'E · Escolaridad', campos: [
        ruF('s1_queja_acad', 'Áreas con dificultad', 'checks', { full: 1, opts: [['lectura', 'Lectura'], ['escritura', 'Escritura / ortografía'], ['calculo', 'Cálculo'], ['lenguaje', 'Lenguaje oral'], ['global', 'Rendimiento global bajo']] }),
        ruSN('s1_repite', '¿Ha repetido algún grado?', { det: '¿Qué grado y por qué?' }), ruSN('s1_apoyo', '¿Ha recibido apoyo (USAER, regularización, terapia)?', { det: false }),
        ruF('s1_apoyo_tipo', 'Tipo de apoyo'), ruF('s1_apoyo_meses', 'Meses de apoyo', 'number'),
        ruF('s1_apoyo_mejoria', 'Respuesta al apoyo', 'select', { opts: [['', '—'], ['buena', 'Buena'], ['parcial', 'Parcial'], ['escasa', 'Escasa'], ['nula', 'Nula']] }),
        ruF('s1_boletas', 'Qué dicen las boletas desde 1.º', 'textarea', { full: 1 })
      ] },
      { t: 'A · Atención y conducta', campos: [
        ruSN('s1_inat_casa', 'Inatención en casa'), ruSN('s1_inat_escuela', 'Inatención en la escuela'),
        ruSN('s1_hiper_casa', 'Hiperactividad-impulsividad en casa'), ruSN('s1_hiper_escuela', 'Hiperactividad-impulsividad en la escuela'),
        ruSN('s1_antes12', 'Varios síntomas antes de los 12 años', { det: '¿Qué se notaba y a qué edad?' }), ruSN('s1_solo_lectura', '¿Los síntomas aparecen solo al leer o solo en la escuela?', { det: 'Describa en qué situaciones' }),
        ruSN('s1_cambio_brusco', 'Cambio brusco de conducta reciente', { det: '¿Qué cambió y cuándo empezó?' }),
        ruF('s1_aten_ej', 'Ejemplos concretos y situaciones en que mejora', 'textarea', { full: 1 })
      ] },
      { t: 'S · Relación social', campos: [
        ruSN('s1_amigos', 'Tiene amigos y juega con ellos'), ruSN('s1_bromas', 'Entiende bromas y dobles sentidos'),
        ruSN('s1_intereses', 'Intereses intensos o restringidos', { det: '¿Cuáles intereses? ¿Cuánto tiempo les dedica?' }), ruSN('s1_rigidez', 'Rigidez, insiste en rutinas', { det: '¿Qué rutinas o rituales? ¿Qué pasa si se cambian?' }),
        ruSN('s1_social_temprana', 'Dificultad social desde pequeño', { det: 'Ejemplos de pequeño' }), ruSN('s1_sensorial', 'Reacciones sensoriales exageradas o búsqueda sensorial', { det: '¿Ante qué ruidos, texturas, olores, luces o comidas?' }),
        ruSN('s1_camuflaje', 'Niña/adolescente: agotamiento al llegar a casa, imita a compañeros, amistad única que la guía', { det: 'Describa lo que observan' })
      ] },
      { t: 'E · Emoción', campos: [
        ruSN('s1_preocupa', 'Miedos o preocupación excesiva', { det: '¿Qué le preocupa o le da miedo?' }), ruSN('s1_tristeza', 'Tristeza frecuente', { det: '¿Desde cuándo y cómo se nota?' }), ruSN('s1_irrit', 'Irritabilidad', { det: '¿Ante qué situaciones?' }),
        ruSN('s1_autoestima', 'Autoestima baja («soy tonto»)', { det: '¿Qué dice de sí mismo?' }), ruSN('s1_adversos', 'Eventos adversos o traumáticos', {det: '¿Qué evento, a qué edad, quién estuvo involucrado? ¿Recibió atención?', de: 's0_rf_violencia' }),
        ruF('s1_emo_inicio', 'Lo emocional empezó…', 'select', { opts: [['', '—'], ['antes', 'Antes que la dificultad escolar'], ['despues', 'Después de la dificultad escolar'], ['evento', 'Tras un evento concreto'], ['na', 'No aplica']] })
      ] },
      { t: 'S · Sueño, salud y pantallas', campos: [
        ruF('s1_horas_sueno', 'Horas de sueño', 'number'), ruSN('s1_ronca', 'Ronca o se despierta cansado', {det: 'Describa cómo duerme', de: 's0_rf_sueno', pre: 1 }),
        ruF('s1_pantalla', 'Horas de pantalla al día', 'number'), ruSN('s1_pantalla_noche', 'Pantalla después de las 20:00', { det: '¿Hasta qué hora y qué ve?' }),
        ruSN('s1_convulsiones', 'Convulsiones, golpes en la cabeza', {det: '¿Qué pasó y cuándo?', de: ['s0_rf_convulsiones', 's0_rf_golpe'], pre: 1 }), ruF('s1_medic', 'Medicamentos (dosis y hora)', 'text', { de: 's0_rf_medic', pre: 1 })
      ] },
      { t: 'F · Familia', campos: [
        ruF('s1_fam', 'Familiares con…', 'checks', { full: 1, opts: [['lectura', 'Dificultad para leer'], ['tdah', 'TDAH / atención'], ['tea', 'Autismo'], ['epilepsia', 'Epilepsia'], ['di', 'Discapacidad intelectual'], ['emocional', 'Ansiedad o depresión']] }),
        ruSN('s1_fam_cambios', 'Cambios recientes o estrés familiar', { det: '¿Qué cambió? (separación, mudanza, duelo, nacimiento…)' }), ruF('s1_fam_notas', 'Parentesco y detalle', 'textarea', { de: 's0_vive_con' })
      ] },
      { t: 'F · Fortalezas y autonomía', campos: [
        ruF('s1_fortalezas', 'Qué hace bien, qué le gusta, qué le funciona', 'textarea', { full: 1 }),
        ruSN('s1_autonomia', 'Dudas sobre su autonomía (vestirse, comer, moverse solo, dinero, según la edad)', { det: '¿En qué actividades necesita ayuda?' })
      ] },
      { t: 'Entrevista a solas con el adolescente', show: 'ado', campos: [
        ruF('s1_a_problema', '¿Por qué cree que está aquí? ¿Qué le cuesta más?', 'textarea', { full: 1 }),
        ruSN('s1_a_animo', 'Triste o sin ganas la mayor parte de los días', { det: '¿Desde cuándo? ¿Qué le pasa?' }), ruSN('s1_a_ansiedad', 'Se preocupa mucho', { det: '¿Qué le preocupa?' }),
        ruSN('s1_a_ideacion', 'Ha pensado en hacerse daño o en no querer vivir', {alerta: 'Protocolo de riesgo el mismo día', det: '¿Qué ha pensado, cuándo, tiene un plan?', de: 's0_rf_riesgo' }),
        ruSN('s1_a_sust', 'Alcohol, vape u otras sustancias', {det: '¿Qué, con qué frecuencia, desde cuándo?', de: 's0_rf_sust' }), ruSN('s1_a_acoso', 'Acoso escolar o en redes', { det: '¿Quién, dónde, desde cuándo?' }),
        ruF('s1_a_metas', '¿Qué le gustaría que saliera de la evaluación?', 'textarea')
      ] }
    ],
    cierre: '«Gracias por todo lo que nos contaron. [Nombre] tiene cosas muy buenas: [fortalezas]. También hay cosas que queremos entender mejor: [áreas]. Pueden estar relacionadas o ser distintas, por eso las vamos a medir por separado. Todavía no tenemos un diagnóstico. Les entrego unos cuestionarios para ustedes y otros para la maestra; tráiganlos antes de la tercera cita. [Si aplica: Les pido una revisión de la vista y del oído antes de las pruebas]».',
    control: { k: 'S1', txt: 'Antes de la Sesión 2', items: ['Historia revisada', 'Lista de hipótesis aprobada', 'Plan de pruebas aprobado', 'Sin riesgos abiertos'] }
  },
  {
    key: 'ESC', titulo: 'Escalas · entre la Sesión 1 y la Sesión 3', corto: 'Escalas', con: 'Padres, maestros, adolescente', dur: '1 semana',
    objetivo: 'Puntajes de tamizaje en dos contextos. Las escalas se califican la víspera de la Sesión 3. Un tamizaje positivo nunca es un diagnóstico: abre la rama de profundidad.',
    bloques: []
  },
  {
    key: 'S2', titulo: 'Sesión 2 · Entrevista con el paciente, examen mental y capacidad general', corto: 'Capacidad', con: 'Paciente', dur: '60 min (90 a 100 si va el WISC)',
    objetivo: 'Estimar la capacidad general con el Raven (Coloreado de 5 a 11 años, Estándar desde los 12). El WISC-IV solo si el Raven sale en percentil 25 o menos, si hay sospecha de discapacidad intelectual o si la escuela pide el CI: el CI es complementario, la evidencia principal es NEUROPSI y ENI-2 (consenso del Colegio Mexicano de Neuropsicología). Entrevista con el niño y examen mental.',
    material: ['Cuadernillo y hoja de respuestas del Raven', 'WISC-IV solo si hace falta (BETA-III desde los 17 años)', 'Cronómetro', 'Hoja de examen mental (Anexo 3)', 'Hoja de observación de conducta', 'Lápices sin goma, agua'],
    procedimiento: [['0 a 5', 'Bienvenida con los padres; se despiden'], ['5 a 20', 'Entrevista con el niño y examen mental'], ['20 a 40', 'Raven'], ['40 a 50', 'Juego breve y despedida'], ['50 a 60', 'Cierre 2 con los padres'], ['Si va el WISC', 'WISC-IV, 10 subpruebas principales, con dos pausas (60 a 70 min más, mismo día o aparte)']],
    bloques: [
      { t: 'Antes de empezar', campos: [
        ruF('s2_pre', 'Verificado', 'checks', { full: 1, opts: [['lentes', 'Trae lentes si los usa'], ['durmio', 'Durmió bien'], ['desayuno', 'Desayunó']] }),
        ruF('s2_medic', 'Medicamento para la atención: dosis y hora (cambia la interpretación)'),
        ruF('s2_vista', 'Resultado de la revisión de la vista', 'select', { opts: RU_RES }),
        ruF('s2_oido', 'Resultado de la audiometría', 'select', { opts: RU_RES }),
        ruF('s2_pide_ci', 'CI solicitado', 'checks', { full: 1, opts: [['si', 'La escuela o una institución pide el CI (entonces va el WISC)']] })
      ] },
      { t: 'Entrevista con el niño', campos: [ruF('s2_entrevista', '¿Qué le gusta y qué no de la escuela? ¿Qué le cuesta más? ¿Cómo se siente al leer en voz alta? ¿Amigos? ¿Qué le preocupa?', 'textarea', { full: 1 })] },
      { t: 'Examen mental breve (Anexo 3)', campos: [
        ruF('em_aspecto', 'Aspecto y arreglo'), ruF('em_contacto', 'Contacto y relación con el evaluador'), ruF('em_motora', 'Actividad motora'),
        ruF('em_lenguaje', 'Lenguaje (fluidez, articulación, comprensión, prosodia)'), ruF('em_animo', 'Ánimo y afecto'), ruF('em_pensamiento', 'Pensamiento (curso y contenido)'),
        ruF('em_orientacion', 'Orientación'), ruF('em_atencion', 'Atención durante la entrevista'), ruF('em_juicio', 'Juicio y conciencia del problema'),
        ruF('em_riesgo', 'Riesgo (adolescentes)', 'text', { show: 'ado' })
      ] },
      { t: 'Observación de conducta durante la prueba', campos: [ruF('s2_conducta', 'Cómo trabaja, cómo termina (cansado, aliviado, frustrado), validez de los resultados', 'textarea', { full: 1 })] }
    ],
    cierre: '«Hoy [nombre] trabajó muy bien. [Lo que sale bien: razona y resuelve problemas como la mayoría de su edad]. Lo que le cuesta es [lo que salió bajo]. La próxima vez medimos la atención y la memoria con más detalle».',
    control: { k: 'S2', txt: 'Antes de la Sesión 3', items: ['Raven calificado (y WISC-IV si hizo falta, con segunda revisión)', 'Escalas devueltas y calificadas'] }
  },
  {
    key: 'S3', titulo: 'Sesión 3 · NEUROPSI Atención y Memoria y tamizaje académico', corto: 'NEUROPSI', con: 'Paciente', dur: '90 min',
    objetivo: 'Perfil de atención, funciones ejecutivas y memoria comparado con edad y escolaridad (se registra el puntaje y el tipo de error, dato de Luria), más un tamizaje académico de 20 minutos. Si el tamizaje sale bajo, se abre la Profundidad A con la ENI-2.',
    material: ['Protocolo de NEUROPSI A y M (edición del centro)', 'Láminas, tablero de cubos, cronómetro', 'Lápices de colores para la copia de la figura (cambiar cada 30 s)', 'Escalas devueltas y ya calificadas'],
    procedimiento: [['Preparación (2 min)', 'Edad exacta y años de escolaridad para la tabla normativa'], ['Aplicación (50 a 60 min)', 'Todas las tareas en el orden del protocolo: no se reordena ni se omite (intervalos de memoria)'], ['Pausa', 'Breve, fuera de los intervalos de evocación; anotar si cambia el rendimiento'], ['Registro cualitativo', 'Tipo de error en cada tarea'], ['Calificación (20 min, el mismo día)', 'Natural → normalizado → suma por dominio → índices; segunda revisión']],
    bloques: [
      { t: 'Datos normativos y conducta', campos: [
        ruF('s3_escolaridad', 'Años de escolaridad usados en la tabla', 'number'), ruF('s3_edicion', 'Edición de NEUROPSI usada'),
        ruSN('s3_fatiga', 'Inquietud o fatiga creciente (p. ej. desde el minuto 25)'), ruSN('s3_pausa', 'Mejora con la pausa o con instrucciones cortas'),
        ruF('s3_conducta', 'Observación de conducta', 'textarea', { full: 1 })
      ] },
      { t: 'Tamizaje académico (20 min)', campos: [
        ruF('s3_ta_lect', 'Lectura en voz alta de un minuto', 'select', { opts: RU_TAM }), ruF('s3_ta_ppm', 'Palabras por minuto', 'number'),
        ruF('s3_ta_escr', 'Dictado y copia', 'select', { opts: RU_TAM }), ruF('s3_ta_calc', 'Operaciones y problemas de su grado', 'select', { opts: RU_TAM }),
        ruF('s3_ta_obs', 'Errores observados (sustituciones, omisiones, inversiones, conteo con los dedos…) y revisión de cuadernos', 'textarea', { full: 1 })
      ] }
    ],
    cierre: '«Hoy medimos con detalle la atención y la memoria, y vimos cómo lee, escribe y calcula. [Hallazgo principal en palabras sencillas]».',
    control: { k: 'S3', txt: 'Antes de decidir la profundidad', items: ['Calificación de NEUROPSI revisada dos veces', 'Escalas devueltas y leídas', '¿Tamizaje académico bajo o hipótesis de lenguaje? → Profundidad A', '¿Otra rama abierta? → Profundidad B'] }
  },
  {
    key: 'S4', titulo: 'Sesión 4 · Profundidad A (condicional): lenguaje, lectura, escritura, cálculo y visoconstrucción (ENI-2)', corto: 'Profundidad A', con: 'Paciente', dur: '90 min',
    objetivo: 'Solo si el tamizaje académico de la S3 salió bajo o dudoso, o queda abierta una hipótesis de aprendizaje, lenguaje o motora. Perfil académico y de lenguaje y factores de Luria en la lectoescritura; solo los dominios que separan las hipótesis abiertas. Si no hace falta, se omite.',
    material: ['Cuadernillos y láminas de la ENI-2 (Test Barcelona desde los 17)', 'Grabadora para la lectura en voz alta (con permiso)', 'Cronómetro', 'Protocolo del Bender-Koppitz', 'Cuadernos escolares del paciente'],
    procedimiento: [['0 a 10', 'Calentamiento con sus cuadernos: calidad de letra y errores reales'], ['10 a 25', 'Metalingüísticas y lenguaje'], ['25 a 50', 'Lectura en voz alta (grabada) y comprensión'], ['50 a 55', 'Pausa'], ['55 a 75', 'Escritura: dictado, copia, composición'], ['75 a 85', 'Aritmética y Bender-Koppitz'], ['85 a 90', 'Cierre 4']],
    bloques: [
      { t: 'Segunda lengua: los cuatro datos que la separan del TEAp', campos: [
        ruSN('s4_h3_antes', '1. La dificultad empezó antes del cambio de lengua'),
        ruSN('s4_h3_ambas', '2. Aparece también en la lengua en que aprendió a leer'),
        ruSN('s4_h3_persiste', '3. Persiste tras al menos 6 meses de intervención'),
        ruSN('s4_h3_fonol', '4. Falla en no palabras y conciencia fonológica')
      ] },
      { t: 'Bender-Koppitz y lectura', campos: [
        ruF('s4_bender', 'Bender-Koppitz', 'select', { opts: [['', '—'], ['esperado', 'Dentro de lo esperado para la edad'], ['bajo', 'Por debajo de lo esperado'], ['na', 'No aplicado']] }),
        ruF('s4_bender_obs', 'Edad de maduración / errores (rotaciones, integración, perseveración)'),
        ruF('s4_ppm', 'Velocidad lectora (palabras por minuto)', 'number'),
        ruF('s4_registros', 'Registros escolares nuevos (reportes de otra escuela, intervención previa)', 'textarea', { full: 1 })
      ] }
    ],
    cierre: '«[Nombre] entiende [fortaleza]. Lo que le cuesta es [hallazgo]. No es flojera: hay una forma distinta de procesar [área]. Ya tenemos casi toda la información; ahora la reviso para la integración».',
    control: { k: 'S4', txt: 'Antes de decidir la Profundidad B', items: ['¿Queda alguna hipótesis abierta?', 'Rama(s) de profundización decidida(s)'] }
  },
  {
    key: 'S5', titulo: 'Sesión 5 · Profundidad B (opcional): ramas, entrevistas estandarizadas e informantes', corto: 'Profundidad B', con: 'Paciente, padres o escuela', dur: '60 a 150 min',
    objetivo: 'Solo si queda una rama abierta (autismo, discapacidad intelectual, emoción, aula, funciones ejecutivas, motor). Si ninguna se abre, se omite y se pasa al gabinete.',
    bloques: []
  },
  {
    key: 'S6', titulo: 'Gabinete · Integración, DSM-5-TR y diagnóstico en tres niveles', corto: 'Gabinete', con: 'Evaluador (y supervisor)', dur: '3 a 4 h',
    objetivo: 'R-H-C-C-S-F-D: Resumen, Hipótesis, Convergencia (3×2), Criterios, Síndrome, Formulación, Devolución.',
    bloques: []
  },
  {
    key: 'S7', titulo: 'Sesión 6 · Devolución a los padres y al paciente', corto: 'Devolución', con: 'Ambos padres; después el paciente', dur: '60 a 75 min',
    objetivo: 'Comunicar qué tiene, qué no tiene y qué sigue, con el método EPICEE, y acordar el plan por escrito.',
    material: ['Formulación firmada', 'Informe neuropsicológico impreso', 'Resumen de una página para la familia', 'Tres mensajes ensayados: qué tiene, qué no tiene, qué sigue'],
    bloques: [
      { t: 'EPICEE (SPIKES adaptado)', campos: [ruF('s7_epicee', 'Pasos cumplidos', 'checks', { full: 1, opts: [['E', 'Entorno: privado, sin interrupciones, pañuelos, sillas al mismo nivel'], ['P', 'Percepción: «¿Qué han pensado en estas semanas?»'], ['I', 'Invitación: «¿Prefieren ir primero a la conclusión o que les cuente cómo llegamos?»'], ['C', 'Conocimiento: frases cortas, sin jerga, con aviso previo'], ['Em', 'Emociones: nombrar y validar antes de seguir (silencio de 10 s)'], ['Es', 'Estrategia: plan concreto, por escrito, y próxima cita']] })] },
      { t: 'Los tres mensajes', campos: [
        ruF('s7_tiene', 'Qué tiene (en palabras sencillas)', 'textarea', { full: 1 }),
        ruF('s7_notiene', 'Qué no tiene', 'textarea', { full: 1 }),
        ruF('s7_plan', 'Qué sigue (plan acordado)', 'textarea', { full: 1 })
      ] },
      { t: 'Reacciones y acuerdos', campos: [
        ruF('s7_reacciones', 'Reacciones de la familia y respuesta dada', 'textarea', { full: 1 }),
        ruF('s7_comparte', 'Qué autorizan compartir con la escuela', 'select', { opts: [['', '—'], ['todo', 'Diagnóstico y ajustes'], ['ajustes', 'Solo los ajustes, sin diagnóstico'], ['nada', 'Nada por ahora']] }),
        ruSN('s7_nino', 'Se explicó al niño o adolescente según su edad'),
        ruF('s7_reeval', 'Fecha de reevaluación', 'date')
      ] }
    ],
    control: { k: 'S5', txt: 'Antes de entregar', items: ['Informe neuropsicológico revisado', 'Informe escolar revisado'] }
  },
  {
    key: 'S8', titulo: 'Sesión 7 · La escuela (opcional)', corto: 'Escuela', con: 'Maestros (con autorización)', dur: '30 a 45 min',
    objetivo: 'Llevar el informe escolar (nunca el completo) en el lenguaje de la SEP: barreras para el aprendizaje y la participación → ajustes razonables.',
    bloques: [
      { t: 'Condiciones', campos: [
        ruF('s8_cond', 'Verificado', 'checks', { full: 1, opts: [['autoriz', 'Autorización escrita de los padres'], ['asent', 'Asentimiento del adolescente'], ['informe', 'Se lleva solo el informe escolar']] }),
        ruF('s8_asistentes', 'Asistentes (maestro de grupo, USAER…)'), ruF('s8_fecha_rev', 'Fecha de revisión conjunta', 'date'),
        ruF('s8_esperado', 'Qué esperamos ver y en cuánto tiempo', 'textarea', { full: 1 })
      ] }
    ],
    cierre: '«Usted tenía razón con [lo que observó la maestra]. Además encontramos [hallazgo] que hace que todo le cueste el doble. Estos ajustes le pueden ayudar mucho».',
    control: null
  }
];

var RU_SES_MAP = {};
RU_SES.forEach(function (s) { RU_SES_MAP[s.key] = s; });

/* =========================================================
   MOTOR CLÍNICO · reglas del manual 6-18
   Funciones puras: reciben el caso y devuelven sugerencias.
   Nada aquí decide un diagnóstico: todo sale marcado como
   «sugerido» para que el psicólogo lo confirme.
   ========================================================= */

function ruD(caso, k) { return (caso && caso.Sesiones && caso.Sesiones[k] && caso.Sesiones[k].Datos) || {}; }
function ruNum(v) { if (v === '' || v === null || v === undefined) return null; var n = Number(String(v).replace(',', '.')); return isNaN(n) ? null : n; }
function ruSi(v) { return v === 'si'; }
function ruNo(v) { return v === 'no'; }
function ruHas(arr, x) { return Array.isArray(arr) && arr.indexOf(x) !== -1; }

function ruEdad(caso, ref) {
  var f = caso && caso.FechaNacimiento;
  if (!f) return (caso && caso.Edad && caso.Edad.anos != null) ? caso.Edad.anos : null;
  var d = new Date(String(f).substring(0, 10) + 'T12:00:00');
  if (isNaN(d.getTime())) return null;
  var r = ref ? new Date(ref + 'T12:00:00') : new Date();
  var m = (r.getFullYear() - d.getFullYear()) * 12 + (r.getMonth() - d.getMonth()) - (r.getDate() < d.getDate() ? 1 : 0);
  return Math.round(m / 12 * 100) / 100;
}
function ruEdadTxt(caso) {
  var e = ruEdad(caso); if (e === null) return 'edad sin registrar';
  var a = Math.floor(e), m = Math.round((e - a) * 12); if (m === 12) { a++; m = 0; }
  return a + ' años ' + m + ' meses';
}
function ruFranja(e) {
  if (e === null) return { k: '?', txt: 'Sin fecha de nacimiento' };
  if (e < 6) return { k: 'pre', txt: 'Menor de 6 años: fuera del rango del manual' };
  if (e < 9) return { k: '6-8', txt: '6 a 8 años (primaria baja)', cuidar: 'La lectoescritura apenas se consolida: el TEAp se diagnostica con cautela. Pausas cada 20 minutos.', riesgos: 'sueño, maltrato, pantallas' };
  if (e < 13) return { k: '9-12', txt: '9 a 12 años (primaria alta)', cuidar: 'Edad típica de la consulta por TDAH y dislexia.', riesgos: 'acoso escolar, ansiedad' };
  if (e < 16) return { k: '13-15', txt: '13 a 15 años (secundaria)', cuidar: 'Entrevista confidencial con el adolescente; ansiedad y depresión imitan TDAH.', riesgos: 'autolesión, ideación suicida, sustancias, acoso, redes' };
  if (e < 19) return { k: '16-18', txt: '16 a 18 años (preparatoria)', cuidar: 'Desde los 17, el TDAH requiere 5 síntomas; DIVA-5 desde los 18; transición a servicios de adultos.', riesgos: 'lo anterior, más conducción y vida sexual de riesgo' };
  return { k: 'adulto', txt: 'Mayor de 18: usar protocolo de adultos' };
}
function ruUmbralTDAH(e) { return (e !== null && e >= 17) ? 5 : 6; }

/* ---------- Rangos (Anexo 4 y criterio de Ardila y Ostrosky) ---------- */
function ruRango(v, tipo) {
  var n = ruNum(v); if (n === null) return { txt: '', cls: '' };
  switch (tipo) {
    case 'wisc':   // v8.32 · clasificación propia de las escalas Wechsler (WISC-IV) y del BETA-III
      if (n >= 130) return { txt: 'Muy superior', cls: 'ok' };
      if (n >= 120) return { txt: 'Superior', cls: 'ok' };
      if (n >= 110) return { txt: 'Promedio alto', cls: 'ok' };
      if (n >= 90) return { txt: 'Promedio', cls: 'ok' };
      if (n >= 80) return { txt: 'Promedio bajo', cls: 'ok' };
      if (n >= 70) return { txt: 'Limítrofe', cls: 'warn' };
      return { txt: 'Extremadamente bajo', cls: 'bad' };
    case 'estandar':
      if (n >= 116) return { txt: 'Alto', cls: 'ok' };
      if (n >= 85) return { txt: 'Normal', cls: 'ok' };
      if (n >= 70) return { txt: 'Limítrofe o leve', cls: 'warn' };
      return { txt: 'Alterado', cls: 'bad' };
    case 'escalar':
      if (n >= 14) return { txt: 'Alto', cls: 'ok' };
      if (n >= 7) return { txt: 'Normal', cls: 'ok' };
      if (n >= 4) return { txt: 'Limítrofe o leve', cls: 'warn' };
      return { txt: 'Alterado', cls: 'bad' };
    case 'T':
      if (n >= 70) return { txt: 'Clínico', cls: 'bad' };
      if (n >= 65) return { txt: 'Elevado (limítrofe)', cls: 'warn' };
      if (n >= 60) return { txt: 'Normal alto', cls: 'soft' };
      return { txt: 'Normal', cls: 'ok' };
    case 'percentil':
      if (n >= 85) return { txt: 'Alto', cls: 'ok' };
      if (n >= 16) return { txt: 'Normal', cls: 'ok' };
      if (n >= 3) return { txt: 'Limítrofe o leve', cls: 'warn' };
      return { txt: 'Alterado', cls: 'bad' };
  }
  return { txt: '', cls: '' };
}

/* ---------- Escalas ---------- */
/* v8.34 · SNAP-IV: elevada por el promedio por ítem con los cortes de Swanson (los mismos del módulo TDAH).
   Si solo hay conteo de síntomas (capturas anteriores), se usa el conteo como respaldo. */
var RU_SNAP_CORTES = { docente: { inat: 2.56, hi: 1.78 }, padres: { inat: 1.78, hi: 1.44 } };
function ruSnapEval(x, edad) {
  var r = (x && x.Resultado) || {}, c = RU_SNAP_CORTES[/maestr|docen|profe|escuela/i.test((x && x.Informante) || '') ? 'docente' : 'padres'];
  var pi = ruNum(r.p_inat), ph = ruNum(r.p_hi);
  if (pi !== null || ph !== null) return { inat: pi !== null && pi >= c.inat, hi: ph !== null && ph >= c.hi, modo: 'promedio', txt: 'promedio inat ' + (pi === null ? '—' : pi) + ' / HI ' + (ph === null ? '—' : ph) + ' (corte ' + c.inat + ' / ' + c.hi + ')' };
  var u = ruUmbralTDAH(edad);
  return { inat: (ruNum(r.inat) || 0) >= u, hi: (ruNum(r.hi) || 0) >= u, modo: 'conteo', txt: (r.inat || 0) + '/' + (r.hi || 0) + ' síntomas (umbral ' + u + ')' };
}
function ruEscalaElevada(e, edad) {
  var r = e.Resultado || {}, u = ruUmbralTDAH(edad);
  switch (e.Instrumento) {
    case 'SNAP-IV': var sv = ruSnapEval(e, edad); return sv.inat || sv.hi;
    case 'Vanderbilt': return /positivo/i.test(r.cribado || '') || (ruNum(r.ina) || 0) >= 6 || (ruNum(r.hip) || 0) >= 6;
    case 'BRIEF-2': return (ruNum(r.tmax) || 0) >= 65;
    case 'CBCL': return ['t_aten', 't_ansdep', 't_social', 't_ret', 't_pens', 't_agr'].some(function (k) { return (ruNum(r[k]) || 0) >= 67; }) || ['t_int', 't_ext'].some(function (k) { return (ruNum(r[k]) || 0) >= 60; }) || !!r.alertas;
    case 'SDQ': return ['hiper', 'emo', 'cond', 'pares', 'total'].some(function (k) { return r[k] === 'anormal'; });
    case 'DSM-5 Nivel 1': return !!String(r.dominios || '').trim() || ruSi(r.riesgo);
    case 'SRS-2': case 'ASRS': return (ruNum(r.t) || 0) >= 60;
    case 'SCQ': return (ruNum(r.total) || 0) >= 15;
    case 'M-CHAT-R/F': return (ruNum(r.total) || 0) >= 8 || (ruNum(r.seguimiento) || 0) >= 2;
    case 'Vineland-3': return (r.abc !== undefined && r.abc !== '' && (ruNum(r.abc) || 999) <= 70) || !!String(r.dom70 || '').trim();
    case 'ABAS-3': return r.gac !== undefined && r.gac !== '' && (ruNum(r.gac) || 999) <= 70;
    case 'CMAS-R': return ruSi(r.clinico) || (ruNum(r.t) || 0) >= 61;   // CMASR-2: 61-70 moderadamente problemático, 71+ extremadamente
    case 'AMAS-A': return ruSi(r.clinico) || (ruNum(r.t) || 0) >= 65;   // manual: 65-74 clínicamente significativa
    case 'CDI': return ruSi(r.clinico) || ruSi(r.riesgo) || (ruNum(r.pc) || 0) >= 90 || (ruNum(r.pd) || 0) >= 19 || /leve|severa/i.test(r.nivel || '');   // v8.20
    case 'BANPE': return ruSi(r.sev) || ruSi(r.control) || ruSi(r.lenmot) || ruSi(r.global) || !!String(r.bajas || '').trim();   // v8.21
    case 'BANFE-2': return ['om', 'pa', 'dl', 'tot'].some(function (k) { var v = ruNum(r[k]); return v !== null && v <= 84; }) || !!String(r.bajos || '').trim();   // v8.22
    case 'Conners': return ruSi(r.sospecha) || (ruNum(r.ina) || 0) >= 6 || (ruNum(r.hi) || 0) >= 6 || (ruNum(r.tnd) || 0) >= 4;   // v8.27
    case 'SCARED': return (ruNum(r.total) || 0) >= 25 || (ruNum(r.panico) || 0) >= 7 || (ruNum(r.gad) || 0) >= 9 || (ruNum(r.separacion) || 0) >= 5 || (ruNum(r.social) || 0) >= 8 || (ruNum(r.escolar) || 0) >= 3;   // v8.26
    case 'Stroop': return ['tP', 'tC', 'tPC', 'tINT'].some(function (k) { var v = ruNum(r[k]); return v !== null && v < 35; });   // v8.26
    case 'LSB-50': return ruSi(r.clinico);
    case 'Perfil Sensorial 2': return /mucho m/i.test(r.mucho || '');
  }
  return e.Elevada === 'SI';
}
/* v8.23 · Tandas de entrega: 1 = deciden las hipótesis (hoy), 2 = resto del paquete base (una semana después),
   3 = por sospecha (se decide al terminar WISC y NEUROPSI), 0 = aplicación directa en sesión */
var RU_TANDAS = [[1, 'Tanda 1 · deciden las hipótesis principales', 'Entregar hoy'], [2, 'Tanda 2 · resto del paquete base', 'Una semana después'],
  [3, 'Tanda 3 · solo si hay sospecha', 'Se decide al terminar WISC y NEUROPSI'], [0, 'En sesión · aplicación directa', 'La aplicas tú']];
function ruTandaDe(inst, inf, paq) {
  if (inf === 'Aplicación directa') return 0;
  // v8.38 batería mínima: tanda 1 = núcleo (CBCL, SDQ maestro) + SNAP-IV; tanda 2 = la prueba de cada hipótesis; tanda 3 = agregadas a mano
  if (paq === 'base' || inst === 'SNAP-IV' || (inst === 'Conners' && paq === 'hipótesis')) return 1;
  if (paq === 'hipótesis') return 2;
  return 3;
}
function ruTandaEsc(x) { return x.Tanda === '' || x.Tanda === undefined || x.Tanda === null || isNaN(Number(x.Tanda)) ? ruTandaDe(x.Instrumento, x.Informante, x.Paquete) : Number(x.Tanda); }
function ruEscalasDe(caso, inst) {
  return (caso.Escalas || []).filter(function (e) { return e.Instrumento === inst && (e.Estado === 'DEVUELTA' || e.Estado === 'CALIFICADA'); });
}

/* v8.38 · BATERÍA MÍNIMA (dic 2026): cada escala entra solo si responde una pregunta que cambia la decisión.
   Núcleo: un cuestionario amplio de casa (CBCL) y uno de la escuela (SDQ maestro) + WISC/WAIS + NEUROPSI (aplicación directa).
   Por hipótesis se agrega UNA prueba específica. Todo lo demás es opcional con «＋ Otra escala» y hay que escribir para qué. */
var RU_TOPE_ESCALAS = 7;
function ruEscalasSugeridas(caso) {
  var e = ruEdad(caso), hip = ruHipotesis(caso).estado, menor = e === null || e < 18;
  var L = [];
  function add(inst, inf, paq, porque) { L.push({ Instrumento: inst, Informante: inf, Paquete: paq, porque: porque, Tanda: ruTandaDe(inst, inf, paq) }); }
  // Núcleo (niños y adolescentes): casa + escuela
  if (menor && (e === null || e >= 4)) add('CBCL', 'Padres', 'base', 'Núcleo: panorama amplio de casa (comorbilidad y diagnóstico diferencial)');
  if (menor && (e === null || e >= 4)) add('SDQ', 'Maestro', 'base', 'Núcleo: la mirada de la escuela (segundo contexto)');
  if (e !== null && e < 2.5 && hip.H6 !== '↓') add('M-CHAT-R/F', 'Padres', 'base', 'Menor de 30 meses: tamizaje de autismo (la SRS-2 empieza a los 2½ años)');
  if (e !== null && e >= 3 && e < 6) add('BANPE', 'Aplicación directa', 'base', 'Batería neuropsicológica para preescolares (3 a 5 años 11 meses)');
  // Una prueba específica por hipótesis
  if (menor && (e === null || e >= 6) && hip.H1 !== '↓') { add('SNAP-IV', 'Padres', 'hipótesis', 'TDAH: síntomas del criterio A en casa'); add('SNAP-IV', 'Maestro', 'hipótesis', 'TDAH: síntomas en la escuela (criterio C, dos contextos)'); }
  if (e !== null && e >= 3 && e < 6 && hip.H1 !== '↓') add('Conners', 'Padres', 'hipótesis', 'Atención o conducta en preescolar (el SNAP-IV es desde los 6)');
  if (hip.H6 === '↑') { add('SRS-2', 'Padres', 'hipótesis', 'TEA: dificultad social, intereses o rigidez (H6)'); if (menor) add('SRS-2', 'Maestro', 'hipótesis', 'TEA: segundo informante'); }
  if (hip.H4 === '↑') add('Vineland-3', 'Padres', 'hipótesis', 'Discapacidad intelectual: conducta adaptativa (H4)');
  if (hip.H5 === '↑') {
    var cb = ruEscalasDe(caso, 'CBCL').map(function (x) { return x.Resultado || {}; })[0] || {};
    var dep = (ruNum(cb.t_ansdep) || 0) >= 65 || (ruNum(cb.t_ret) || 0) >= 65;
    if (!menor) add('AMAS-A', 'Autoinforme', 'hipótesis', 'Emocional: ansiedad en adultos');
    else if (dep && e !== null && e >= 7) add('CDI', 'Autoinforme', 'hipótesis', 'Emocional: el CBCL marca ánimo bajo o retraimiento');
    else if (e === null || e >= 6) add('CMAS-R', 'Autoinforme', 'hipótesis', 'Emocional: ansiedad contada por el propio niño o adolescente');
  }
  return L;
}
// Escalas pendientes (sin entregar) que ya no están en la batería mínima
function ruPendientesFuera(c) {
  var sug = ruEscalasSugeridas(c);
  return (c.Escalas || []).filter(function (x) { return x.Estado === 'PENDIENTE' && x.Paquete !== 'manual' && !sug.some(function (s) { return s.Instrumento === x.Instrumento && s.Informante === x.Informante; }); });
}
function ruLimpiarPendientes() {
  var c = RU.caso, X = ruPendientesFuera(c);
  if (!X.length) return;
  if (!confirm('Se marcarán «No aplica» ' + X.length + ' escala(s) que todavía no se entregan y que ya no pide la batería mínima:\n\n' + X.map(function (x) { return '• ' + x.Instrumento + ' (' + x.Informante + ')'; }).join('\n') + '\n\nLas que ya se entregaron o contestaron no se tocan.')) return;
  X.forEach(function (x) { x.Estado = 'NO_APLICA'; x.Notas = (x.Notas ? x.Notas + ' · ' : '') + 'Fuera de la batería mínima (' + ruHoy() + ')'; });
  RU.dirty = true; ruGuardarEscalas(function () { ruPintarCaso(); }); ruToast(X.length + ' escala(s) marcadas «No aplica»', 'success');
}
function ruContadorEscalas(c) {
  var n = {}; (c.Escalas || []).forEach(function (x) { if (x.Estado !== 'NO_APLICA') n[x.Instrumento] = 1; });
  var k = Object.keys(n).length, sobra = k > RU_TOPE_ESCALAS, fuera = ruPendientesFuera(c).length;
  return '<div class="ru-card" style="margin-bottom:10px;border-left:5px solid ' + (sobra ? '#d64545' : '#2e9e5b') + ';border-radius:0">' +
    '<b>' + k + ' instrumento(s) de cuestionario en este caso</b> <span class="ru-mini">· recomendado: hasta ' + RU_TOPE_ESCALAS + ', además de WISC/WAIS y NEUROPSI</span>' +
    (sobra ? '<div class="ru-mini" style="margin-top:4px">Son más de los necesarios. Cada escala debe responder una pregunta que cambie la decisión; las demás, márquelas «No aplica».</div>' : '') +
    (fuera ? '<div style="margin-top:6px"><button class="ru-btn sm" onclick="ruLimpiarPendientes()">🧹 Quitar ' + fuera + ' pendiente(s) que ya no pide la batería mínima</button></div>' : '') + '</div>';
}
/* ---------- Hipótesis: ficha del Anexo 2 ---------- */
function ruHipotesis(caso) {
  var e = ruEdad(caso), u = ruUmbralTDAH(e);
  var d0 = ruD(caso, 'S0'), d1 = ruD(caso, 'S1'), d2 = ruD(caso, 'S2'), d3 = ruD(caso, 'S3'), d4 = ruD(caso, 'S4');
  var G = {}; Object.keys(RU_HIP).forEach(function (h) { G[h] = {}; });
  function mark(h, col, dir, txt) {
    var c = G[h][col] || { dir: '', txt: [] };
    var a = c.dir;
    if (!a || a === dir) c.dir = dir;
    else if (a === '=') c.dir = dir === '=' ? a : (dir === '↑' ? '↑' : a);
    else if (dir === '=') c.dir = a;
    else c.dir = '=';            // ↑ contra ↓: datos que se contradicen
    c.txt.push((dir || '') + ' ' + txt); G[h][col] = c;
  }

  /* ---- S0 + S1 (columna S1) ---- */
  var medFlags = [];
  if (ruSi(d0.s0_rf_perdida)) medFlags.push('pérdida de habilidades');
  if (ruSi(d0.s0_rf_convulsiones) || ruSi(d1.s1_convulsiones)) medFlags.push('convulsiones o golpes');
  if (ruSi(d0.s0_rf_golpe)) medFlags.push('golpe reciente');
  if (d0.s0_rf_vista && d0.s0_rf_vista !== '<1') medFlags.push('vista sin revisión reciente');
  if (d0.s0_rf_oido && d0.s0_rf_oido !== '<1') medFlags.push('oído sin revisión reciente');
  if (ruSi(d0.s0_rf_sueno) || ruSi(d1.s1_ronca)) medFlags.push('sueño / ronquido');
  if (medFlags.length) mark('H0', 'S1', '↑', 'Pendiente: ' + medFlags.join(', '));
  else if (d0.s0_rf_vista || d1.s1_horas_sueno) mark('H0', 'S1', '↓', 'Sin banderas médicas en triaje e historia');

  var inatAmb = ruSi(d1.s1_inat_casa) && ruSi(d1.s1_inat_escuela);
  var hiAmb = ruSi(d1.s1_hiper_casa) && ruSi(d1.s1_hiper_escuela);
  if (inatAmb || hiAmb) mark('H1', 'S1', '↑', (inatAmb ? 'Inatención' : 'Hiperactividad') + ' en casa y escuela' + (ruSi(d1.s1_antes12) ? ', desde antes de los 12' : ''));
  if (ruHas(d1.s1_fam, 'tdah')) mark('H1', 'S1', '↑', 'Antecedente familiar de TDAH');
  if (ruSi(d1.s1_solo_lectura)) mark('H1', 'S1', '↓', 'Síntomas solo al leer o solo en la escuela');
  if (d1.s1_inat_casa && !inatAmb && !hiAmb && !ruHas(d1.s1_fam, 'tdah')) mark('H1', 'S1', '↓', 'Síntomas en un solo contexto');

  var acad = ['lectura', 'escritura', 'calculo'].filter(function (k) { return ruHas(d1.s1_queja_acad, k); });
  if (acad.length) mark('H2', 'S1', '↑', 'Queja en ' + acad.join(', '));
  var pal = ruNum(d1.s1_palabras), fra = ruNum(d1.s1_frases), intel = ruNum(d1.s1_inteligible);
  if ((pal !== null && pal >= 18) || (fra !== null && fra >= 30) || (intel !== null && intel >= 4)) mark('H2', 'S1', '↑', 'Antecedente de retraso temprano del lenguaje');
  if (ruHas(d1.s1_fam, 'lectura')) mark('H2', 'S1', '↑', 'Familiar con dificultad para leer');
  var meses = ruNum(d1.s1_apoyo_meses);
  if (ruSi(d1.s1_apoyo) && meses !== null && meses >= 6 && (d1.s1_apoyo_mejoria === 'escasa' || d1.s1_apoyo_mejoria === 'nula')) mark('H2', 'S1', '↑', 'Persiste pese a ' + meses + ' meses de apoyo');
  if (ruSi(d1.s1_apoyo) && d1.s1_apoyo_mejoria === 'buena') mark('H2', 'S1', '↓', 'Mejora rápida con enseñanza');

  var bil = d0.s0_lenguas === 'es_en' || d0.s0_lenguas === 'otra' || ruSi(d0.s0_cambio_pais) || (d1.s1_lengua_lectura && d1.s1_lengua_lectura !== 'es') || (ruNum(d1.s1_anos_otro) || 0) > 0;
  if (bil) {
    if (d1.s1_dif_antes === 'si' || d1.s1_lee_l1 === 'dificultad' || d1.s1_lee_l1 === 'no') mark('H3', 'S1', '=', 'Bilingüe, pero la dificultad empezó antes o aparece también en la lengua en que aprendió');
    else mark('H3', 'S1', '↑', 'Escolarización en otra lengua o cambio de sistema');
  } else if (d0.s0_lenguas === 'es' || d1.s1_lengua_lectura === 'es') mark('H3', 'S1', '↓', 'Siempre escolarizado en español');

  var cam = ruNum(d1.s1_camino);
  if (ruSi(d1.s1_autonomia) || ruHas(d1.s1_queja_acad, 'global') || ruSi(d1.s1_repite) || (cam !== null && cam > 18)) mark('H4', 'S1', '↑', [ruSi(d1.s1_autonomia) ? 'dudas de autonomía' : '', ruHas(d1.s1_queja_acad, 'global') ? 'rendimiento global bajo' : '', ruSi(d1.s1_repite) ? 'repitió grado' : '', (cam !== null && cam > 18) ? 'marcha tardía' : ''].filter(Boolean).join(', '));
  else if (d1.s1_autonomia) mark('H4', 'S1', '↓', 'Autonomía y rendimiento global adecuados');

  var emo = ['s1_preocupa', 's1_tristeza', 's1_irrit', 's1_adversos', 's1_a_animo', 's1_a_ansiedad'].filter(function (k) { return ruSi(d1[k]); });
  if (ruSi(d1.s1_a_ideacion) || ruSi(d0.s0_rf_riesgo)) mark('H5', 'S1', '↑', 'RIESGO: ideación de muerte o autolesión');
  if (emo.length) mark('H5', 'S1', (d1.s1_emo_inicio === 'despues') ? '=' : '↑', (d1.s1_emo_inicio === 'despues' ? 'Probablemente secundaria a la dificultad escolar' : 'Síntomas emocionales referidos'));
  else if (ruSi(d1.s1_autoestima)) mark('H5', 'S1', '=', 'Autoestima baja, probablemente secundaria');
  else if (d1.s1_preocupa) mark('H5', 'S1', '↓', 'Estado de ánimo estable');

  var soc = [];
  if (ruSi(d1.s1_social_temprana)) soc.push('dificultad social temprana');
  if (ruSi(d1.s1_intereses) && ruSi(d1.s1_rigidez)) soc.push('intereses restringidos y rigidez');
  if (ruNo(d1.s1_amigos) && ruNo(d1.s1_bromas)) soc.push('sin amigos ni comprensión de bromas');
  if (ruSi(d1.s1_camuflaje)) soc.push('señales de camuflaje social');
  if (soc.length) mark('H6', 'S1', '↑', soc.join(', '));
  else if (ruSi(d1.s1_amigos) && ruSi(d1.s1_bromas)) mark('H6', 'S1', '↓', 'Relación social adecuada');

  var hs = ruNum(d1.s1_horas_sueno), pant = ruNum(d1.s1_pantalla), minS = (e !== null && e < 13) ? 9 : 8;
  var amb = [];
  if (hs !== null && hs < minS) amb.push('duerme ' + hs + ' h');
  if (ruSi(d1.s1_pantalla_noche)) amb.push('pantalla nocturna');
  if (pant !== null && pant > 3) amb.push(pant + ' h de pantalla');
  if (ruSi(d1.s1_fam_cambios)) amb.push('cambios o estrés familiar');
  if (amb.length) mark('H7', 'S1', '↑', amb.join(', '));
  else if (hs !== null) mark('H7', 'S1', '↓', 'Sueño y ambiente adecuados');

  var h8 = [];
  if (ruHas(d1.s1_queja_acad, 'lenguaje')) h8.push('queja de lenguaje oral');
  if (intel !== null && intel >= 5) h8.push('habla poco inteligible hasta los ' + intel + ' años');
  if (ruSi(d1.s1_torpeza) || ruSi(d1.s1_motor_fino)) h8.push('torpeza motora');
  if (h8.length) mark('H8', 'S1', '↑', h8.join(', '));

  /* ---- Escalas ---- */
  var snap = ruEscalasDe(caso, 'SNAP-IV');
  if (snap.length) {
    var ev = snap.map(function (x) { return { x: x, r: ruSnapEval(x, e) }; });
    var pos = ev.filter(function (o) { return o.r.inat || o.r.hi; });
    var det = pos.map(function (o) { return o.x.Informante + ': ' + o.r.txt; }).join('; ');
    if (pos.length >= 2) mark('H1', 'ESC', '↑', 'SNAP-IV elevada en dos informantes (' + det + ')');
    else if (pos.length === 1) mark('H1', 'ESC', '=', 'SNAP-IV elevada en un solo informante (' + det + ')');
    else mark('H1', 'ESC', '↓', 'SNAP-IV bajo el corte');
    if (ev.some(function (o) { return o.r.modo === 'conteo'; })) mark('H1', 'ESC', '=', 'Hay SNAP-IV capturada solo con conteo de síntomas: capture el promedio por ítem');
  }
  var brief = ruEscalasDe(caso, 'BRIEF-2').filter(function (x) { return (ruNum(x.Resultado.tmax) || 0) >= 65; });
  if (brief.length >= 2) mark('H1', 'ESC', '↑', 'BRIEF-2 elevado en dos contextos');
  var cbcl = ruEscalasDe(caso, 'CBCL');
  cbcl.forEach(function (x) {
    if ((ruNum(x.Resultado.t_ansdep) || 0) > 70 || (ruNum(x.Resultado.t_int) || 0) >= 64) mark('H5', 'ESC', '↑', 'CBCL emocional en rango clínico');
    else if ((ruNum(x.Resultado.t_ansdep) || 0) >= 67 || (ruNum(x.Resultado.t_int) || 0) >= 60) mark('H5', 'ESC', '=', 'CBCL emocional en rango límite');
    if ((ruNum(x.Resultado.t_aten) || 0) > 70) mark('H1', 'ESC', '↑', 'CBCL atención en rango clínico (falta segundo contexto)');
    else if ((ruNum(x.Resultado.t_aten) || 0) >= 67) mark('H1', 'ESC', '=', 'CBCL atención en rango límite');
    var nTea = ['t_ret', 't_social', 't_pens'].filter(function (k) { return (ruNum(x.Resultado[k]) || 0) >= 67; }).length;
    if (nTea >= 2) mark('H6', 'ESC', '=', 'CBCL: retraimiento, problemas sociales o pensamiento elevados (tamizaje, no diagnostica TEA)');
  });
  ruEscalasDe(caso, 'DSM-5 Nivel 1').forEach(function (x) {
    var dm = String(x.Resultado.dominios || '');
    if (ruSi(x.Resultado.riesgo)) mark('H5', 'ESC', '↑', 'DSM-5 nivel 1: ideación o intento suicida (' + x.Informante + ')');
    else if (/depresi|ansiedad/i.test(dm)) mark('H5', 'ESC', '=', 'DSM-5 nivel 1: depresión o ansiedad en umbral para indagar (' + x.Informante + ')');
  });
  ruEscalasDe(caso, 'CDI').forEach(function (x) {   // v8.20
    var r = x.Resultado || {}, pc = ruNum(r.pc);
    if (ruSi(r.riesgo)) mark('H5', 'ESC', '↑', 'CDI: ítem 9 positivo (ideas de muerte)');
    if (/severa/i.test(r.nivel || '') || (pc !== null && pc >= 96)) mark('H5', 'ESC', '↑', 'CDI: sintomatología depresiva severa');
    else if (/leve/i.test(r.nivel || '') || (pc !== null && pc >= 90) || (ruNum(r.pd) || 0) >= 19) mark('H5', 'ESC', '=', 'CDI: sintomatología depresiva leve o total en el corte de 19');
  });
  (function () {   // v8.27 · Conners: dos contextos elevados suben H1; uno solo lo deja en «=»
    var C = ruEscalasDe(caso, 'Conners').filter(function (x) { return ruEscalaElevada(x, null); });
    var casa = C.some(function (x) { return !/maestr/i.test(x.Informante || ''); }), esc = C.some(function (x) { return /maestr/i.test(x.Informante || ''); });
    if (casa && esc) mark('H1', 'ESC', '↑', 'Conners elevada en casa y en la escuela');
    else if (C.length) mark('H1', 'ESC', '=', 'Conners elevada en un solo contexto (' + C[0].Informante + ')');
  })();
  ruEscalasDe(caso, 'SCARED').forEach(function (x) {   // v8.26
    var r = x.Resultado || {}, t = ruNum(r.total) || 0;
    if (t > 30) mark('H5', 'ESC', '↑', 'SCARED (' + x.Informante + '): total ' + t + ', por encima de 30');
    else if (t >= 25 || ruEscalaElevada(x, null)) mark('H5', 'ESC', '=', 'SCARED (' + x.Informante + '): total ' + t + (t >= 25 ? ' (corte 25)' : ' con una subescala en el corte'));
  });
  (function () {   // v8.31: padres contra niño en el SCARED
    var S = ruEscalasDe(caso, 'SCARED'), pa = S.filter(function (x) { return !/auto/i.test(x.Informante || ''); })[0], au = S.filter(function (x) { return /auto/i.test(x.Informante || ''); })[0];
    if (!pa || !au) return;
    var tp = ruNum((pa.Resultado || {}).total), ta = ruNum((au.Resultado || {}).total); if (tp === null || ta === null) return;
    if (ta >= 25 && tp < 25) mark('H5', 'ESC', '↑', 'SCARED: el niño reporta ansiedad (' + ta + ') que los padres no perciben (' + tp + '): psicoeducación a los padres');
    else if (tp >= 25 && ta < 25) mark('H5', 'ESC', '=', 'SCARED: los padres reportan ansiedad (' + tp + ') que el niño no reconoce (' + ta + '): explorar minimización o sobrepercepción de los padres');
  })();
  ruEscalasDe(caso, 'Stroop').forEach(function (x) {   // v8.26
    var r = x.Resultado || {}, ti = ruNum(r.tINT), tpc = ruNum(r.tPC);
    if ((ti !== null && ti < 35) || (tpc !== null && tpc < 35)) mark('H1', 'ESC', '=', 'Stroop: control inhibitorio bajo (apoya, no confirma TDAH)');
  });
  ruEscalasDe(caso, 'BANFE-2').forEach(function (x) {   // v8.22
    var r = x.Resultado || {}, dl = ruNum(r.dl), om = ruNum(r.om);
    if (dl !== null && dl <= 84) mark('H1', 'ESC', '=', 'BANFE-2: dorsolateral ' + dl + ' (memoria de trabajo y planeación; apoya, no confirma TDAH)');
    if (om !== null && om <= 84) mark('H1', 'ESC', '=', 'BANFE-2: orbitomedial ' + om + ' (control inhibitorio y regulación)');
  });
  ruEscalasDe(caso, 'BANPE').forEach(function (x) {   // v8.21
    var r = x.Resultado || {};
    if (ruSi(r.global)) mark('H4', 'ESC', '↑', 'BANPE baja en la mayoría de las áreas: valorar capacidad (WPPSI-IV) y conducta adaptativa antes que TDAH');
    if (ruSi(r.control)) mark('H1', 'ESC', '=', 'BANPE: funciones de control bajas (en preescolar apoya la sospecha, no confirma TDAH)');
    if (ruSi(r.lenmot)) mark('H8', 'ESC', '↑', 'BANPE: lenguaje o coordinación motora por debajo de lo esperado');
  });
  ruEscalasDe(caso, 'SDQ').forEach(function (x) {
    if (x.Resultado.emo === 'anormal') mark('H5', 'ESC', '↑', 'SDQ emocional anormal (' + x.Informante + ')');
    else if (x.Resultado.emo === 'limitrofe') mark('H5', 'ESC', '=', 'SDQ emocional limítrofe (' + x.Informante + ')');
  });
  var srs = ruEscalasDe(caso, 'SRS-2').concat(ruEscalasDe(caso, 'ASRS'));
  if (srs.length) {
    var srsPos = srs.filter(function (x) { return (ruNum(x.Resultado.t) || 0) >= 60; });
    if (srsPos.length >= 2) mark('H6', 'ESC', '↑', 'SRS-2/ASRS T ≥ 60 en dos informantes');
    else if (srsPos.length === 1) mark('H6', 'ESC', '=', 'SRS-2/ASRS elevada en un informante');
    else mark('H6', 'ESC', '↓', 'SRS-2/ASRS en rango normal');
  }
  ruEscalasDe(caso, 'SCQ').forEach(function (x) {   // v8.12
    var t = ruNum(x.Resultado.total); if (t === null) return;
    if (t >= 15) mark('H6', 'ESC', '↑', 'SCQ ' + t + ' (tamizaje positivo, corte 15)');
    else mark('H6', 'ESC', '↓', 'SCQ ' + t + ' (por debajo del corte)');
  });
  ruEscalasDe(caso, 'Vineland-3').concat(ruEscalasDe(caso, 'ABAS-3')).forEach(function (x) {
    var v = ruNum(x.Resultado.abc !== undefined ? x.Resultado.abc : x.Resultado.gac);
    if (v === null) return;
    var d70 = String(x.Resultado.dom70 || '').trim();
    if (v > 70 && d70) { mark('H4', 'ESC', '↑', x.Instrumento + ' ' + v + ', pero con dominio(s) en 70 o menos (' + d70 + '): criterio B del DSM-5-TR'); return; }
    if (v <= 70) mark('H4', 'ESC', '↑', x.Instrumento + ' ' + v + ': déficit adaptativo');
    else if (v >= 85) mark('H4', 'ESC', '↓', x.Instrumento + ' ' + v + ': conducta adaptativa adecuada');
    else mark('H4', 'ESC', '=', x.Instrumento + ' ' + v + ': promedio bajo');
  });

  /* ---- S2: médico + inteligencia ---- */
  if (d2.s2_vista || d2.s2_oido) {
    if (d2.s2_vista === 'alterado' || d2.s2_oido === 'alterado') mark('H0', 'S2', '↑', 'Vista u oído alterados: tratar antes de interpretar');
    else if (d2.s2_vista === 'normal' && d2.s2_oido === 'normal') mark('H0', 'S2', '↓', 'Vista y oído normales');
  }
  var cg = ruCapacidad(caso);
  if (cg.valor === null) { var rv = ruRavenH4(ruNum(d2.raven_pc)); if (rv) mark('H4', 'S2', rv[0], rv[1]); }
  if (cg.valor !== null) {
    if (cg.valor >= 85) mark('H4', 'S2', '↓', cg.etiqueta + ' ' + cg.valor + ': descarta DI');
    else if (cg.valor >= 75) mark('H4', 'S2', '=', cg.etiqueta + ' ' + cg.valor + ': rango limítrofe');
    else mark('H4', 'S2', '↑', cg.etiqueta + ' ' + cg.valor + ': abrir rama B (conducta adaptativa obligatoria)');
    var imt = ruNum(d2.wisc_IMT), ivp = ruNum(d2.wisc_IVP);
    if (imt !== null && ivp !== null && imt < 90 && ivp < 90 && cg.valor >= 90) mark('H1', 'S2', '=', 'Memoria de trabajo y velocidad más bajas que el razonamiento (frecuente en TDAH y dislexia; no distingue)');
  }

  /* ---- S3: NEUROPSI ---- */
  var afe = ruNum(d3.np_AFE);
  var atn = ['det_visual', 'det_digitos', 'series'].map(function (k) { return ruNum(d3['np_' + k]); }).filter(function (x) { return x !== null; });
  var atnBaja = atn.filter(function (x) { return x <= 6; }).length;
  if ((afe !== null && afe < 85) || atnBaja >= 2) mark('H1', 'S3', '↑', 'Fallas atencionales en tareas sin lectura' + (afe !== null ? ' (Atención y FE ' + afe + ')' : ''));
  else if (afe !== null && afe >= 85) mark('H1', 'S3', '=', 'NEUROPSI normal: no descarta TDAH (puede fallar solo en la vida diaria)');
  if (ruHas(d3.npe_flu_fon, 'baja_vs_sem')) mark('H2', 'S3', '↑', 'Fluidez fonológica baja con semántica normal');

  /* ---- S3: tamizaje académico (manual v2) ---- */
  var ta = [d3.s3_ta_lect, d3.s3_ta_escr];
  if (ta.indexOf('bajo') !== -1) mark('H2', 'S3', '↑', 'Tamizaje académico: lectura o escritura por debajo de su grado');
  else if (ta.indexOf('dudoso') !== -1) mark('H2', 'S3', '=', 'Tamizaje académico dudoso en lectoescritura');
  if (d3.s3_ta_calc === 'bajo') mark('H2', 'S3', '↑', 'Tamizaje académico: cálculo por debajo de su grado');
  if (d3.s3_ta_lect === 'adecuado' && d3.s3_ta_escr === 'adecuado' && (!d3.s3_ta_calc || d3.s3_ta_calc === 'adecuado')) mark('H2', 'S3', '↓', 'Tamizaje académico adecuado');

  /* ---- S4: ENI-2 ---- */
  var lect = ['prec_palabras', 'prec_np', 'vel_lectura', 'sint_fon', 'dict_np'].map(function (k) { return ruNum(d4['eni_' + k]); }).filter(function (x) { return x !== null; });
  if (lect.length) {
    var bajos = lect.filter(function (x) { return x <= 9; }).length;
    if (bajos >= 2) mark('H2', 'S4', '↑', bajos + ' medidas de lectoescritura en percentil ≤ 9');
    else if (lect.every(function (x) { return x >= 25; })) mark('H2', 'S4', '↓', 'Lectura adecuada');
    else mark('H2', 'S4', '=', 'Lectoescritura en límite');
  }
  var h3c = ['s4_h3_antes', 's4_h3_ambas', 's4_h3_persiste', 's4_h3_fonol'].filter(function (k) { return ruSi(d4[k]); }).length;
  if (bil && h3c >= 3) { mark('H3', 'S4', '↓', h3c + ' de 4 datos contra la explicación por segunda lengua'); mark('H2', 'S4', '↑', 'La dificultad no se explica por la lengua'); }
  else if (bil && ['s4_h3_antes', 's4_h3_ambas', 's4_h3_persiste', 's4_h3_fonol'].filter(function (k) { return ruNo(d4[k]); }).length >= 3) mark('H3', 'S4', '↑', 'Los datos apoyan efecto de la segunda lengua');
  var oral = ruNum(d4.eni_comp_oral), rep = ruNum(d4.eni_rep_np), expr = ruNum(d4.eni_expresion);
  if ([oral, rep, expr].some(function (x) { return x !== null && x <= 9; })) mark('H8', 'S4', '↑', 'Lenguaje oral bajo en ENI-2');
  else if (oral !== null && oral >= 25) mark('H8', 'S4', '↓', 'Comprensión oral normal');
  if (d4.s4_bender === 'bajo' || (ruNum(d4.eni_motrices) !== null && ruNum(d4.eni_motrices) <= 9)) mark('H8', 'S4', '↑', 'Bender o habilidades motrices bajas');

  /* ---- S5: observación en el aula (v8.33) ---- */
  var d5 = ruD(caso, 'S5'), oa = ruNum(d5.d_alumno), op = ruNum(d5.d_pares);
  if (oa !== null && op !== null) {
    if (op - oa >= 20) mark('H1', 'S5', '↑', 'Observación en el aula: en la tarea ' + oa + '% contra ' + op + '% de sus compañeros');
    else if (op - oa < 10) mark('H1', 'S5', '=', 'Observación en el aula: trabaja como sus compañeros (' + oa + '% contra ' + op + '%); una observación breve no descarta');
  }

  /* ---- Estado resumido (última columna con dato) ---- */
  var cols = ['S1', 'ESC', 'S2', 'S3', 'S4', 'S5'];
  var estado = {};
  Object.keys(G).forEach(function (h) {
    var last = '';
    cols.forEach(function (c) { if (G[h][c] && G[h][c].dir) last = G[h][c].dir; });
    estado[h] = last;
  });
  return { grid: G, cols: cols, estado: estado };
}

/* ---------- Capacidad general (WISC-IV o BETA-III) ---------- */
function ruCapacidad(caso) {
  var d2 = ruD(caso, 'S2');
  var idx = ['ICV', 'IRP', 'IMT', 'IVP'].map(function (k) { return ruNum(d2['wisc_' + k]); });
  var full = idx.every(function (x) { return x !== null; });
  var dif = full ? Math.max.apply(null, idx) - Math.min.apply(null, idx) : null;
  var cit = ruNum(d2.wisc_CIT), icg = ruNum(d2.wisc_ICG), beta = ruNum(d2.beta_ci);
  var interpretable = dif === null ? true : dif < 23;
  if (cit !== null || icg !== null) {
    if (!interpretable && icg !== null) return { valor: icg, etiqueta: 'ICG', dif: dif, interpretable: false };
    if (cit !== null) return { valor: cit, etiqueta: 'CIT', dif: dif, interpretable: interpretable, icg: icg };
    return { valor: icg, etiqueta: 'ICG', dif: dif, interpretable: interpretable };
  }
  if (beta !== null) return { valor: beta, etiqueta: 'BETA-III', dif: null, interpretable: true };
  return { valor: null, etiqueta: '', dif: dif, interpretable: interpretable };
}

/* v8.39 · Raven primero, WISC solo si hace falta (consenso del Colegio Mexicano de Neuropsicología 2015:
   el CI es complementario; la evidencia principal son pruebas con normas mexicanas, NEUROPSI y ENI-2) */
function ruRavenNombre(e) { return e !== null && e >= 12 ? 'Raven Estándar (12 años en adelante)' : 'Raven Coloreado (5 a 11 años)'; }
function ruNecesitaWISC(caso) {
  var e = ruEdad(caso), d2 = ruD(caso, 'S2'), hip = ruHipotesis(caso).estado, R = [];
  var pc = ruNum(d2.raven_pc);
  if (pc !== null && pc <= 25) R.push('Raven en percentil ' + pc + ' (25 o menos)');
  if (hip.H4 === '↑') R.push('Sospecha de discapacidad intelectual o capacidad límite (H4)');
  if (ruHas(d2.s2_pide_ci, 'si')) R.push('La escuela o una institución pide el CI');
  return { si: R.length > 0, razones: R, raven: pc, conRaven: pc !== null, edadWisc: e === null || (e >= 6 && e < 17) };
}
function ruRavenH4(pc) {
  if (pc === null) return null;
  if (pc > 25) return ['↓', 'Raven percentil ' + pc + ': razonamiento no verbal adecuado; sin señal de DI'];
  if (pc >= 10) return ['=', 'Raven percentil ' + pc + ': promedio bajo; confirmar con WISC'];
  return ['↑', 'Raven percentil ' + pc + ': bajo; aplicar WISC y conducta adaptativa'];
}

/* ---------- Plan de pruebas según edad e hipótesis ---------- */
function ruPlanPruebas(caso) {
  var e = ruEdad(caso), hip = ruHipotesis(caso).estado, d1 = ruD(caso, 'S1');
  var plan = { S2: [], S3: [], S4: [], S4dom: [], avisos: [] };
  if (e !== null && e >= 17) {
    plan.S2.push('BETA-III (no verbal)'); plan.S2.push('Raven o subpruebas verbales si el lenguaje es relevante');
    plan.avisos.push('Desde los 17 años el WISC-IV ya no cubre: BETA-III (o WAIS-IV cuando se adquiera).');
  } else {
    var nw = ruNecesitaWISC(caso);
    plan.S2.push(ruRavenNombre(e) + ': estimación de la capacidad general (15 a 20 min)');
    plan.S2.push(nw.si ? 'WISC-IV: 10 subpruebas principales, porque: ' + nw.razones.join('; ') : 'WISC-IV solo si el Raven sale en percentil 25 o menos, si hay sospecha de DI o si la escuela pide el CI');
  }
  plan.S3.push('NEUROPSI Atención y Memoria completa, en el orden del protocolo');
  if (e !== null && e >= 12 && hip.H1 !== '↓') plan.S3.push('Si BRIEF-2 alto y NEUROPSI normal: rama E (BANFE-2 o subpruebas ejecutivas)');
  if (e !== null && e >= 17) { plan.S4.push('Test Barcelona (lenguaje y académico; la ENI-2 llega hasta 16)'); }
  else plan.S4.push('ENI-2: solo dominios que separan hipótesis');
  if (e !== null && e <= 11) plan.S4.push('Bender-Koppitz (5 a 11 años)');
  var dom = {};
  var q = d1.s1_queja_acad || [];
  if (hip.H2 === '↑' || hip.H2 === '=' || ruHas(q, 'lectura') || hip.H3 === '↑') { dom.lectura = 'Metalingüísticas, lectura (sílabas, palabras, NO PALABRAS, oraciones, comprensión, velocidad) y escritura'; }
  if (ruHas(q, 'escritura')) dom.escritura = 'Escritura completa y habilidades motrices';
  if (ruHas(q, 'calculo')) dom.calculo = 'Aritmética (conteo, cálculo mental y escrito, problemas)';
  if (hip.H8 === '↑' || ruHas(q, 'lenguaje')) dom.lenguaje = 'Lenguaje (repetición, expresión, comprensión)';
  if (ruSi(d1.s1_torpeza) || ruSi(d1.s1_motor_fino)) dom.visoespacial = 'Construccionales, espaciales y perceptuales; Bender';
  plan.S4dom = Object.keys(dom).map(function (k) { return { k: k, txt: dom[k] }; });
  if (!plan.S4dom.length) plan.S4dom.push({ k: 'lectura', txt: 'Sin queja académica clara: tamizaje breve de lectura, escritura y cálculo' });
  if (e !== null && e >= 18) plan.avisos.push('Desde los 18: DIVA-5 para TDAH.');
  return plan;
}

/* ---------- Profundidad A (S4): ¿se abre? ---------- */
function ruAbreS4(caso) {
  var d3 = ruD(caso, 'S3'), d1 = ruD(caso, 'S1'), est = ruHipotesis(caso).estado, R = [];
  ['s3_ta_lect', 's3_ta_escr', 's3_ta_calc'].forEach(function (k, i) { if (d3[k] === 'bajo' || d3[k] === 'dudoso') R.push(['Lectura', 'Dictado y copia', 'Cálculo'][i] + ' ' + d3[k] + ' en el tamizaje'); });
  var qa = (d1.s1_queja_acad || []).filter(function (x) { return ['lectura', 'escritura', 'calculo'].indexOf(x) !== -1; });
  if (qa.length) R.push('Queja de aprendizaje en la entrevista (' + qa.map(function (x) { return x === 'calculo' ? 'cálculo' : x; }).join(', ') + ')');
  if (est.H2 === '↑') R.push('Hipótesis de aprendizaje (H2) ↑');
  if (est.H3 === '↑' || est.H3 === '=') R.push('Segunda lengua por separar (H3)');
  if (est.H8 === '↑' || est.H8 === '=') R.push('Hipótesis de lenguaje o motora (H8)');
  if (ruSi(d1.s1_torpeza) || ruSi(d1.s1_motor_fino)) R.push('Dificultad motora referida');
  var tamHecho = d3.s3_ta_lect || d3.s3_ta_escr || d3.s3_ta_calc;
  return { abre: R.length > 0, razones: R, tamizaje: !!tamHecho };
}

/* ---------- Profundidad B (S5): ramas ---------- */
function ruRamas(caso) {
  var e = ruEdad(caso), d1 = ruD(caso, 'S1'), d3 = ruD(caso, 'S3'), d0 = ruD(caso, 'S0');
  var hip = ruHipotesis(caso), u = ruUmbralTDAH(e);
  var R = [];
  function rama(k, nombre, razones) { R.push({ k: k, nombre: nombre, abre: razones.length > 0, razones: razones }); }

  var a = [];
  var srsPos = ruEscalasDe(caso, 'SRS-2').concat(ruEscalasDe(caso, 'ASRS')).filter(function (x) { return (ruNum(x.Resultado.t) || 0) >= 60; });
  if (srsPos.length >= 2) a.push('SRS-2/ASRS en rango clínico en dos informantes');
  if (ruEscalasDe(caso, 'SCQ').some(function (x) { return (ruNum(x.Resultado.total) || 0) >= 15; })) a.push('SCQ positivo (15 o más)');
  if (ruEscalasDe(caso, 'M-CHAT-R/F').some(function (x) { return (ruNum(x.Resultado.total) || 0) >= 8 || (ruNum(x.Resultado.seguimiento) || 0) >= 2; })) a.push('M-CHAT-R/F positivo');
  if (ruSi(d1.s1_social_temprana)) a.push('Historia de dificultad social temprana');
  if (ruSi(d1.s1_intereses) && ruSi(d1.s1_rigidez)) a.push('Intereses restringidos y rigidez');
  rama('A', 'Autismo', a);

  var b = [], cg = ruCapacidad(caso);
  if (cg.valor !== null && cg.valor < 75) b.push(cg.etiqueta + ' ' + cg.valor + ' (< 75)');
  if (ruSi(d1.s1_autonomia)) b.push('Dudas de autonomía');
  if (ruHas(d1.s1_queja_acad, 'global')) b.push('Rendimiento global bajo');
  if (cg.valor !== null && cg.valor >= 85) b = [];
  rama('B', 'Discapacidad intelectual', b);

  var c = [];
  if (ruSi(d1.s1_a_ideacion) || ruSi(d0.s0_rf_riesgo)) c.push('Ideación de muerte o autolesión');
  if (ruSi(d1.s1_adversos)) c.push('Eventos traumáticos');
  if (ruSi(d1.s1_cambio_brusco)) c.push('Cambio brusco de conducta');
  ruEscalasDe(caso, 'CBCL').forEach(function (x) { if ((ruNum(x.Resultado.t_ansdep) || 0) > 70 || (ruNum(x.Resultado.t_int) || 0) >= 64) c.push('CBCL emocional clínico'); if (x.Resultado.alertas) c.push('CBCL ítems de riesgo: ' + x.Resultado.alertas); });
  ruEscalasDe(caso, 'SDQ').forEach(function (x) { if (x.Resultado.emo === 'anormal') c.push('SDQ emocional anormal (' + x.Informante + ')'); });
  ruEscalasDe(caso, 'DSM-5 Nivel 1').forEach(function (x) { if (ruSi(x.Resultado.riesgo)) c.push('DSM-5 nivel 1: ideación o intento suicida (' + x.Informante + ')'); if (/psicosis|man[ií]a|sustancias/i.test(String(x.Resultado.alertas || ''))) c.push('DSM-5 nivel 1: ' + String(x.Resultado.alertas).replace(/RIESGO SUICIDA: [^|]*\|?\s*/, '').trim()); });
  ruEscalasDe(caso, 'CDI').forEach(function (x) { if (ruSi((x.Resultado || {}).riesgo)) c.push('CDI: ítem 9 positivo (ideas de muerte)'); });   // v8.20
  ['LSB-50', 'CDI', 'CMAS-R', 'AMAS-A', 'SCARED'].forEach(function (i) { ruEscalasDe(caso, i).forEach(function (x) { if (ruEscalaElevada(x, e)) c.push(i + ' en rango clínico'); }); });
  rama('C', 'Emoción, trauma y riesgo', c);

  var dd = [];
  var snapP = ruEscalasDe(caso, 'SNAP-IV').filter(function (x) { return /padre|madre/i.test(x.Informante); })[0];
  var snapM = ruEscalasDe(caso, 'SNAP-IV').filter(function (x) { return /maestr/i.test(x.Informante); })[0];
  if (snapP && snapM) {
    var sP = ruSnapEval(snapP, e), sM = ruSnapEval(snapM, e), p = sP.inat || sP.hi, m = sM.inat || sM.hi;
    if (p !== m) dd.push('Padres y maestro no coinciden en el SNAP-IV');
  }
  var afe = ruNum(d3.np_AFE);
  var briefAlto = ruEscalasDe(caso, 'BRIEF-2').some(function (x) { return (ruNum(x.Resultado.tmax) || 0) >= 65; });
  if (hip.grid.H1.ESC && hip.grid.H1.ESC.dir === '↑' && afe !== null && afe >= 100) dd.push('Escalas altas con NEUROPSI claramente normal');
  rama('D', 'Observación en el aula', dd);

  var ee = [];
  if (e !== null && e >= 12 && briefAlto && afe !== null && afe >= 85) ee.push('Adolescente con BRIEF-2 alto y NEUROPSI normal');
  rama('E', 'Funciones ejecutivas en profundidad (adolescentes)', ee);

  var f = [];
  if (ruSi(d1.s1_torpeza)) f.push('Torpeza motora que interfiere con la escritura o la vida diaria');
  if (ruD(caso, 'S4').s4_bender === 'bajo') f.push('Bender por debajo de lo esperado');
  rama('F', 'Coordinación motora (derivar a terapia ocupacional)', f);

  // v8.33 · Rama G: TDAH (la entrevista diagnóstica está en el módulo TDAH)
  var gT = [], eH1 = hip.estado.H1, celdas = hip.grid.H1 || {};
  if (eH1 === '↑' || eH1 === '=') {
    gT.push('Hipótesis TDAH ' + (eH1 === '↑' ? 'a favor' : 'dudosa'));
    ['S1', 'ESC', 'S2', 'S3'].forEach(function (k) { if (celdas[k] && celdas[k].dir && celdas[k].dir !== '↓') gT.push(celdas[k].txt.join('; ').replace(/^[↑↓=]\s*/, '')); });
  }
  rama('G', 'TDAH · entrevista diagnóstica y criterios', gT);
  return R;
}

var RU_RAMAS_PASOS = {
  A: ['ADOS-2 módulo 3 (lenguaje fluido) o 4 (adolescentes) — solo con capacitación oficial', 'ADI-R con los padres (90 a 150 min) — solo con capacitación oficial', 'I.D.E.A. para describir el perfil en 12 dimensiones', 'Vineland-3 si no se aplicó', 'Lista de criterios DSM-5-TR con evidencia por fuente (Integración)', 'En niñas y adolescentes con buen lenguaje: buscar camuflaje (agotamiento, imitación, amistad única)'],
  B: ['Confirmar que la prueba intelectual fue válida (cooperación, lengua, sensorial); si hay duda, medida no verbal (Raven, BETA-III)', 'Vineland-3 en entrevista a padres y ABAS-3 al maestro: la conducta adaptativa es obligatoria', 'Historia de inicio en el periodo del desarrollo', 'Gravedad según funcionamiento adaptativo (conceptual, social, práctico), no según el CI', 'Derivación a genética si no hay causa conocida'],
  C: ['Entrevista a solas con el paciente: ánimo, ansiedad, eventos adversos', 'Escalas: CBCL y SDQ ya aplicadas; LSB-50 en adolescentes mayores', 'Si hay ideación, autolesión o abuso: protocolo de riesgo el mismo día y derivación a psiquiatría infantil', 'Decidir si lo emocional es primario (explica la inatención) o secundario (consecuencia del fracaso escolar)'],
  D: ['Con autorización de la escuela y de los padres: visita de 30 a 45 min, o el formato de 15 min que llena el orientador o maestro en el portal de escuelas', 'A la misma hora de la queja', 'Registrar cada 30 s si está en la tarea o fuera, y comparar con dos compañeros al azar', 'Anotar qué consignas entiende y qué ajustes ya funcionan'],
  E: ['BANFE-2 (6 a 80 años) o subpruebas ejecutivas de la ENI-2', '¿Qué sistema frontal falla? Orbitomedial / dorsolateral / prefrontal anterior'],
  F: ['Derivar a terapia ocupacional', 'Registrar el impacto en escritura y vida diaria'],
  G: ['Entrevista diagnóstica con los padres: los 18 síntomas (A1 y A2) uno por uno, con ejemplos y frecuencia', 'Adolescente: la misma entrevista a solas (desde 12 años)', 'Criterio B: varios síntomas antes de los 12 años (boletas, cuadernos, recuerdos concretos)', 'Criterio C: dos contextos (casa y escuela) con escalas de dos informantes u observación en el aula', 'Criterio D: impacto en el funcionamiento (calificaciones, amistades, familia)', 'Criterio E y diferencial: descartar sueño, ansiedad, depresión, trauma, aprendizaje, DI, TEA, pantallas', 'Presentación (combinada, inatenta, hiperactiva) y gravedad (leve, moderada, grave)']
};

/* ---------- Análisis sindrómico (Luria, Anexo 5) ---------- */
function ruLuria(caso) {
  var d2 = ruD(caso, 'S2'), d3 = ruD(caso, 'S3'), d4 = ruD(caso, 'S4');
  var F = {};
  Object.keys(RU_FACTORES).forEach(function (k) { F[k] = { tareas: {}, errores: [] }; });
  function add(f, tarea, err) { if (!f || !F[f]) return; F[f].tareas[tarea] = true; F[f].errores.push(tarea + ': ' + err); }
  RU_WISC_ERR.forEach(function (w) { if (ruHas(d2.werr, w[0]) && w[3]) add(w[3], 'WISC ' + w[2], w[1]); });
  RU_NEUROPSI.forEach(function (t) {
    (t[3] || []).forEach(function (er) { if (ruHas(d3['npe_' + t[0]], er[0])) add(er[2], 'NEUROPSI ' + t[1], er[1]); });
  });
  RU_ENI_ERR.forEach(function (er) {
    (d4['enierr_' + er[0]] || []).forEach(function (tk) {
      var nom = (RU_ENI_TAREAS.filter(function (x) { return x[0] === tk; })[0] || [tk, tk])[1];
      add(er[2], 'ENI-2 ' + nom, er[1]);
    });
  });
  Object.keys(F).forEach(function (k) {
    F[k].n = Object.keys(F[k].tareas).length;
    F[k].confirmado = F[k].n >= 2;
  });
  return F;
}

/* ---------- DSM: conteo TDAH ---------- */
function ruDsmTdah(caso) {
  var d = ruD(caso, 'S6'), e = ruEdad(caso), u = ruUmbralTDAH(e);
  function cuenta(pref) {
    var n = 0, det = [];
    for (var i = 0; i < 9; i++) {
      var src = ['P', 'M', 'A', 'O'].filter(function (s) { return ruSi(d[pref + i + '_' + s]) || d[pref + i + '_' + s] === true; });
      if (src.length) { n++; det.push(src); } else det.push([]);
    }
    return { n: n, det: det };
  }
  var a1 = cuenta('tdah_a1_'), a2 = cuenta('tdah_a2_');
  var bcde = ['tdah_B', 'tdah_C', 'tdah_D', 'tdah_E'].every(function (k) { return d[k] === true || d[k] === 'si'; });
  var pres = '';
  var codigo = '';
  if (a1.n >= u && a2.n >= u) { pres = 'combinada'; codigo = 'F90.2'; }
  else if (a1.n >= u) { pres = 'predominante con falta de atención'; codigo = 'F90.0'; }
  else if (a2.n >= u) { pres = 'predominante hiperactiva/impulsiva'; codigo = 'F90.1'; }
  return { a1: a1, a2: a2, u: u, bcde: bcde, presentacion: pres, codigo: codigo, cumple: !!pres && bcde };
}

/* ---------- Alertas y siguiente paso ---------- */
function ruSesEstado(caso, k) { return (caso.Sesiones && caso.Sesiones[k] && caso.Sesiones[k].Estado) || 'PENDIENTE'; }

function ruAlertas(caso, hoy) {
  hoy = hoy || new Date().toISOString().substring(0, 10);
  var A = [], d0 = ruD(caso, 'S0'), d1 = ruD(caso, 'S1'), d2 = ruD(caso, 'S2');
  function al(nivel, txt) { A.push({ nivel: nivel, txt: txt }); }
  if (ruSi(d0.s0_rf_riesgo) || ruSi(d1.s1_a_ideacion)) al('rojo', 'Riesgo referido (ideación o autolesión): protocolo de riesgo y derivación. La evaluación del neurodesarrollo espera.');
  if (ruSi(d0.s0_rf_violencia)) al('rojo', 'Violencia o maltrato referido: protocolo de protección.');
  if (ruSi(d0.s0_rf_perdida)) al('rojo', 'Pérdida de habilidades: neurología pediátrica urgente.');
  if (ruSi(d0.s0_rf_convulsiones)) al('amarillo', 'Convulsiones o ausencias: derivar a neurología pediátrica.');
  if (ruSi(d0.s0_rf_golpe)) al('rojo', 'Golpe reciente con síntomas: urgencias o pediatra.');
  if (ruSi(d0.s0_rf_sust) || ruSi(d1.s1_a_sust)) al('amarillo', 'Consumo de sustancias referido: valorar antes de las pruebas.');
  var vistaPend = (d0.s0_rf_vista && d0.s0_rf_vista !== '<1') && d2.s2_vista !== 'normal';
  var oidoPend = (d0.s0_rf_oido && d0.s0_rf_oido !== '<1') && d2.s2_oido !== 'normal';
  if ((vistaPend || oidoPend) && ruSesEstado(caso, 'S2') !== 'COMPLETA') al('amarillo', 'Pedir ' + [vistaPend ? 'revisión de la vista' : '', oidoPend ? 'audiometría' : ''].filter(Boolean).join(' y ') + ' antes de las pruebas (H0 abierta).');
  if (d2.s2_vista === 'alterado' || d2.s2_oido === 'alterado') al('rojo', 'Vista u oído alterados: corregir antes de interpretar resultados.');
  if (ruSesEstado(caso, 'S1') === 'COMPLETA' && !ruHas(d1.s1_encuadre, 'consent')) al('rojo', 'Falta registrar el consentimiento informado.');

  var esc = caso.Escalas || [];
  if (ruSesEstado(caso, 'S1') === 'COMPLETA' && !esc.length) al('amarillo', 'No se han registrado las escalas entregadas en la Sesión 1.');
  var pend = esc.filter(function (x) { return x.Estado === 'ENVIADA' || (x.Estado === 'PENDIENTE' && ruTandaEsc(x) !== 3 && ruTandaEsc(x) !== 0); });   // v8.23: la tanda 3 aún no se decide
  var venc = esc.filter(function (x) { return x.Estado === 'ENVIADA' && x.FechaLimite && x.FechaLimite < hoy; });
  var toca = esc.filter(function (x) { return x.Estado === 'PENDIENTE' && x.FechaPlan && x.FechaPlan <= hoy; });
  if (toca.length) al('amarillo', 'Toca entregar: ' + toca.map(function (x) { return x.Instrumento + ' (' + x.Informante + ')'; }).join(', ') + '. Usa «Entregar» en la pestaña de escalas.');
  var mix = esc.filter(function (x) { return x.Informante === 'Madre' || x.Informante === 'Padre'; }).map(function (x) { return x.Informante; });
  if (mix.indexOf('Madre') !== -1 && mix.indexOf('Padre') !== -1) al('info', 'Contestan la madre y el padre por separado: lo ideal es que todos los cuestionarios de padres los conteste la misma persona.');
  if (venc.length) al('amarillo', venc.length + ' escala(s) vencida(s) sin devolver: ' + venc.map(function (x) { return x.Instrumento + ' (' + x.Informante + ')'; }).join(', ') + '.');
  var s3plan = caso.Sesiones && caso.Sesiones.S3 && caso.Sesiones.S3.FechaPlan;
  if (pend.length && s3plan && s3plan <= addDias(hoy, 2) && ruSesEstado(caso, 'S3') !== 'COMPLETA') al('amarillo', 'La Sesión 3 es pronto y faltan ' + pend.length + ' escala(s): califícalas la víspera.');
  var devSinCal = esc.filter(function (x) { return x.Estado === 'DEVUELTA'; });
  if (devSinCal.length) al('info', devSinCal.length + ' escala(s) devuelta(s) sin calificar.');

  var cg = ruCapacidad(caso);
  var nwA = ruNecesitaWISC(caso);
  if (nwA.si && cg.valor === null && nwA.edadWisc) al('amarillo', 'Falta el WISC-IV: ' + nwA.razones.join('; ') + '.');
  if (cg.dif !== null && cg.dif >= 23) al('info', 'Diferencia de ' + cg.dif + ' puntos entre índices del WISC-IV: el CIT resume mal; reportar índices e ICG.');
  if (ruSesEstado(caso, 'S3') === 'COMPLETA' && ruSesEstado(caso, 'S4') === 'PENDIENTE') {
    var a4 = ruAbreS4(caso);
    al('amarillo', !a4.tamizaje ? 'Falta registrar el tamizaje académico de la S3 para decidir la Profundidad A.' : a4.abre ? 'Abrir la Profundidad A (ENI-2): ' + a4.razones.join('; ') + '.' : 'Tamizaje académico adecuado y sin hipótesis de lenguaje: marcar la Profundidad A como omitida.');
  }
  var s4ok = ['COMPLETA', 'OMITIDA'].indexOf(ruSesEstado(caso, 'S4')) !== -1;
  if (s4ok && ruSesEstado(caso, 'S5') === 'PENDIENTE' && ruSesEstado(caso, 'S6') === 'PENDIENTE') {
    var ab = ruRamas(caso).filter(function (r) { return r.abre; });
    al('amarillo', ab.length ? 'Decidir la Profundidad B: se sugieren las ramas ' + ab.map(function (r) { return r.k; }).join(', ') + '.' : 'Punto de control: ninguna rama abierta → marcar la Profundidad B como omitida y pasar al gabinete.');
  }
  var d6 = ruD(caso, 'S6');
  if (ruSesEstado(caso, 'S6') !== 'PENDIENTE' && !d6.firma) al('amarillo', 'Formulación sin firmar: sin firma no hay devolución.');
  if (caso.FechaReevaluacion && caso.FechaReevaluacion <= hoy) al('info', 'Toca la reevaluación (' + caso.FechaReevaluacion + ').');
  var e = ruEdad(caso);
  if (e !== null && (e < 6 || e >= 19)) al('amarillo', 'Edad fuera del rango del manual 6-18.');
  return A;
}
function addDias(iso, n) { var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().substring(0, 10); }

function ruSiguiente(caso) {
  var orden = ['S0', 'S1', 'ESC', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'];
  for (var i = 0; i < orden.length; i++) {
    var k = orden[i], st = ruSesEstado(caso, k);
    if (k === 'ESC') {
      var esc = caso.Escalas || [];
      var pend = esc.filter(function (x) { return x.Estado !== 'CALIFICADA' && x.Estado !== 'NO_APLICA'; });
      if (ruSesEstado(caso, 'S1') !== 'COMPLETA') continue;
      if (!esc.length) return { k: 'ESC', txt: 'Registrar las escalas entregadas y su fecha de devolución' };
      if (pend.length && ruSesEstado(caso, 'S3') !== 'COMPLETA') {
        if (ruSesEstado(caso, 'S2') === 'COMPLETA') return { k: 'ESC', txt: 'Calificar ' + pend.length + ' escala(s) antes de la Sesión 3' };
        continue;
      }
      continue;
    }
    if (k === 'S4') {
      if (st === 'COMPLETA' || st === 'OMITIDA') continue;
      if (st === 'PENDIENTE' && ruSesEstado(caso, 'S3') === 'COMPLETA') { var a4 = ruAbreS4(caso); return { k: 'S4', txt: a4.abre ? 'Abrir la Profundidad A (ENI-2): ' + a4.razones[0] : 'Decidir la Profundidad A: si el tamizaje académico fue adecuado, se omite' }; }
    }
    if (k === 'S5') {
      if (st === 'COMPLETA' || st === 'OMITIDA') continue;
      if (['COMPLETA', 'OMITIDA'].indexOf(ruSesEstado(caso, 'S4')) !== -1) return { k: 'S5', txt: 'Decidir si se abre la Profundidad B (punto de control)' };
    }
    if (st !== 'COMPLETA' && st !== 'OMITIDA') {
      var s = RU_SES_MAP[k];
      return { k: k, txt: (st === 'EN_CURSO' ? 'Terminar: ' : 'Siguiente: ') + s.titulo };
    }
  }
  return { k: 'FIN', txt: 'Ruta completa. Agendar reevaluación.' };
}

function ruProgreso(caso) {
  var orden = ['S0', 'S1', 'ESC', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'];
  var done = orden.filter(function (k) {
    if (k === 'ESC') return (caso.Escalas || []).length && (caso.Escalas || []).every(function (x) { return x.Estado === 'CALIFICADA' || x.Estado === 'NO_APLICA'; });
    var st = ruSesEstado(caso, k); return st === 'COMPLETA' || st === 'OMITIDA';
  }).length;
  return Math.round(done / orden.length * 100);
}

if (typeof module !== 'undefined' && typeof window === 'undefined') module.exports = { ruHipotesis: ruHipotesis, ruRamas: ruRamas, ruPlanPruebas: ruPlanPruebas, ruLuria: ruLuria, ruAlertas: ruAlertas, ruSiguiente: ruSiguiente, ruEscalasSugeridas: ruEscalasSugeridas, ruCapacidad: ruCapacidad, ruNecesitaWISC: ruNecesitaWISC, ruAbreS4: ruAbreS4, ruDsmTdah: ruDsmTdah, ruRango: ruRango, ruProgreso: ruProgreso, ruEdad: ruEdad };

/* =========================================================
   RUTA CLÍNICA · interfaz (parte 1: núcleo, tablero, caso, formularios)
   ========================================================= */
var RU = { cfg: [], casos: [], caso: null, tab: 'RES', dirty: false, verCerrados: false, hoy: '', timer: null, sideTimer: null, busy: false };

function ruEsc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ruToast(m, t) { if (typeof showToast === 'function') showToast(m, t || 'success'); else console.log(m); }
function ruHoy() { return RU.hoy || new Date().toISOString().substring(0, 10); }
function ruNombre() { return (RU.caso && RU.caso.NombrePaciente) || 'el paciente'; }
function ruPrimerNombre() { return String(ruNombre()).split(' ')[0]; }

/** Llamada al backend con manejo de errores. args: lista; cb(res) solo si ok. */
function ruApi(fn, args, cb, fail) {
  if (typeof google === 'undefined' || !google.script) { ruToast('Sin conexión con Apps Script', 'error'); return; }
  var r = google.script.run.withSuccessHandler(function (res) {
    if (res && res.ok === false) { ruToast(res.error || (res.errores || []).join('. ') || 'Error', 'error'); if (fail) fail(res); return; }
    cb && cb(res);
  }).withFailureHandler(function (err) { ruToast('Error: ' + (err && err.message ? err.message : err), 'error'); if (fail) fail(err); });
  r[fn].apply(r, [currentToken].concat(args || []));
}

/* ---------- Entrada a la vista ---------- */
function ruEntrar() {
  ruMostrar('lista');
  ruApi('ruta_init', [], function (res) {
    RU.cfg = res.config || []; RU.hoy = res.hoy;
    document.getElementById('ru-version').textContent = 'Módulo 1 · ' + res.version;
    ruCargarCasos();
  });
}
function ruMostrar(cual) {
  ['lista', 'caso', 'config'].forEach(function (k) { var el = document.getElementById('ru-' + k); if (el) el.style.display = (k === cual) ? '' : 'none'; });
  if (cual !== 'caso') ruDetenerAutoguardado();
}
function ruCfg(clave) { return RU.cfg.filter(function (c) { return c.Clave === clave; })[0] || {}; }

/* =========================================================
   TABLERO
   ========================================================= */
function ruCargarCasos() {
  var cont = document.getElementById('ru-lista-body');
  cont.innerHTML = '<p class="ru-empty">Cargando casos…</p>';
  ruApi('ruta_listCasos', [RU.verCerrados], function (res) { RU.casos = res.casos || []; RU.hoy = res.hoy || RU.hoy; ruPintarTablero(); });
}

function ruPintarTablero() {
  var cont = document.getElementById('ru-lista-body');
  var q = (document.getElementById('ru-filtro').value || '').toLowerCase();
  var casos = RU.casos.filter(function (c) { return !q || (c.NombrePaciente + ' ' + c.PatientID).toLowerCase().indexOf(q) !== -1; });
  var abiertos = RU.casos.filter(function (c) { return c.Estado !== 'CERRADO'; });
  var nRojas = 0, nEsc = 0, nInt = 0;
  abiertos.forEach(function (c) {
    nRojas += ruAlertas(c, ruHoy()).filter(function (a) { return a.nivel === 'rojo'; }).length;
    nEsc += (c.Escalas || []).filter(function (e) { return e.Estado === 'ENVIADA' || e.Estado === 'PENDIENTE' || e.Estado === 'DEVUELTA'; }).length;
    if (['S5', 'S6', 'S7', 'S8'].indexOf(ruSiguiente(c).k) !== -1) nInt++;
  });
  var html = '<div class="ru-kpis">' +
    '<div class="ru-kpi"><b>' + abiertos.length + '</b><span>Casos abiertos</span></div>' +
    '<div class="ru-kpi"><b style="color:' + (nRojas ? 'var(--danger)' : 'inherit') + '">' + nRojas + '</b><span>Alertas rojas</span></div>' +
    '<div class="ru-kpi"><b>' + nEsc + '</b><span>Escalas por devolver o calificar</span></div>' +
    '<div class="ru-kpi"><b>' + nInt + '</b><span>En integración / devolución</span></div></div>';

  // Alertas de todos los casos
  var todas = [];
  abiertos.forEach(function (c) { ruAlertas(c, ruHoy()).forEach(function (a) { if (a.nivel !== 'info') todas.push({ c: c, a: a }); }); });
  if (todas.length) {
    todas.sort(function (x, y) { return (x.a.nivel === 'rojo' ? 0 : 1) - (y.a.nivel === 'rojo' ? 0 : 1); });
    html += '<div class="ru-sec"><h4>Pendientes que no se te pueden pasar <span class="ru-mini">' + todas.length + '</span></h4><div class="ru-body">' +
      todas.slice(0, 12).map(function (t) { return '<div class="ru-al ' + t.a.nivel + '" style="cursor:pointer" onclick="ruAbrirCaso(\'' + ruEsc(t.c.CasoID) + '\')"><b>' + ruEsc(t.c.NombrePaciente) + ':</b> ' + ruEsc(t.a.txt) + '</div>'; }).join('') +
      (todas.length > 12 ? '<p class="ru-mini">… y ' + (todas.length - 12) + ' más dentro de cada caso.</p>' : '') + '</div></div>';
  }

  if (!casos.length) {
    html += '<div class="ru-card ru-empty">' + (RU.casos.length ? 'Ningún caso coincide con la búsqueda.' : 'Aún no hay casos en la ruta. Pulsa <b>Nuevo caso</b> y elige un paciente ya registrado en Ingreso.') + '</div>';
  } else {
    html += '<div class="ru-grid-cards">' + casos.map(ruTarjetaCaso).join('') + '</div>';
  }
  cont.innerHTML = html;
}

function ruTarjetaCaso(c) {
  var sig = ruSiguiente(c), al = ruAlertas(c, ruHoy()), prog = ruProgreso(c), h = ruHipotesis(c).estado;
  var chips = Object.keys(h).filter(function (k) { return h[k] === '↑' || h[k] === '='; }).map(function (k) {
    return '<span class="ru-chip ' + (h[k] === '↑' ? 'up' : 'eq') + '">' + k + ' ' + RU_HIP[k].corto + ' ' + h[k] + '</span>';
  }).join('');
  var nR = al.filter(function (a) { return a.nivel === 'rojo'; }).length, nA = al.filter(function (a) { return a.nivel === 'amarillo'; }).length;
  return '<div class="ru-card click" onclick="ruAbrirCaso(\'' + ruEsc(c.CasoID) + '\')">' +
    '<div style="display:flex;justify-content:space-between;gap:8px"><div><h4>' + ruEsc(c.NombrePaciente || c.PatientID) + '</h4>' +
    '<div class="ru-meta">' + ruEsc(ruEdadTxt(c)) + ' · ' + ruEsc(c.Grado || 'grado sin registrar') + ' · ' + ruEsc(c.CasoID) + '</div></div>' +
    '<div>' + (nR ? '<span class="ru-chip up">● ' + nR + '</span> ' : '') + (nA ? '<span class="ru-chip eq">● ' + nA + '</span>' : '') + (c.Estado === 'CERRADO' ? '<span class="ru-chip">Cerrado</span>' : '') + '</div></div>' +
    '<div class="ru-prog"><i style="width:' + prog + '%"></i></div>' +
    '<div class="ru-next">→ ' + ruEsc(sig.txt) + '</div>' +
    (chips ? '<div class="ru-chips">' + chips + '</div>' : '') + '</div>';
}

/* ---------- Nuevo caso ---------- */
function ruNuevoCaso() {
  var m = ruModal('<h3>Abrir caso en la ruta 6 a 18 años</h3>' +
    '<p class="ru-mini" style="margin-bottom:10px">Busca a un paciente que ya esté registrado. Si es nuevo, primero regístralo en <a href="#" onclick="ruCerrarModal();goToView(\'alta\');return false;">Ingreso</a>.</p>' +
    '<input class="ru-in" id="ru-np-q" placeholder="Nombre, ID o teléfono" oninput="ruBuscarPacienteDeb()">' +
    '<div id="ru-np-res" style="margin:10px 0;max-height:280px;overflow:auto"></div>' +
    '<div class="ru-f"><label>Motivo de consulta (breve)</label><input class="ru-in" id="ru-np-mot" placeholder="Ej. la maestra sospecha TDAH; lee lento"></div>' +
    '<input type="hidden" id="ru-np-id"><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px"><button class="ru-btn" onclick="ruCerrarModal()">Cancelar</button><button class="ru-btn pri" id="ru-np-ok" disabled onclick="ruConfirmarNuevo()">Abrir caso</button></div>');
  setTimeout(function () { var i = document.getElementById('ru-np-q'); if (i) i.focus(); }, 50);
}
var _ruBusqT = null;
function ruBuscarPacienteDeb() { clearTimeout(_ruBusqT); _ruBusqT = setTimeout(ruBuscarPaciente, 300); }
function ruBuscarPaciente() {
  var q = document.getElementById('ru-np-q').value.trim(); var box = document.getElementById('ru-np-res');
  if (q.length < 2) { box.innerHTML = ''; return; }
  box.innerHTML = '<p class="ru-mini">Buscando…</p>';
  google.script.run.withSuccessHandler(function (lista) {
    if (!Array.isArray(lista) || !lista.length) { box.innerHTML = '<p class="ru-mini">Sin resultados.</p>'; return; }
    var cuenta = {};
    lista.forEach(function (p) { cuenta[p.PatientID] = (cuenta[p.PatientID] || 0) + 1; });
    var nrm = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); };
    box.innerHTML = lista.slice(0, 30).map(function (p) {
      var casos = RU.casos.filter(function (c) { return c.PatientID === p.PatientID && c.Estado !== 'CERRADO'; });
      var ajeno = casos.filter(function (c) { return c.NombrePaciente && nrm(c.NombrePaciente) !== nrm(p.NombreCompleto); })[0];
      var dup = cuenta[p.PatientID] > 1 || ajeno;
      var aviso = dup ? '<span class="ru-mini" style="color:var(--danger);font-weight:600">⚠ ID repetido' + (ajeno ? ' con ' + ruEsc(ajeno.NombrePaciente) : '') + '</span>'
        : (casos.length ? 'ya tiene caso' : ruEsc(p.EstatusPaciente || ''));
      var clic = dup ? 'ruAvisoIdRepetido(\'' + ruEsc(p.PatientID) + '\')' : 'ruElegirPaciente(this,\'' + ruEsc(p.PatientID) + '\')';
      return '<div class="ru-tl" onclick="' + clic + '"><span>👤</span><span><b>' + ruEsc(p.NombreCompleto) + '</b> <span class="ru-mini">' + ruEsc(p.PatientID) + (p.FechaNacimiento ? ' · nac. ' + ruEsc(String(p.FechaNacimiento).substring(0, 10)) : ' · sin fecha de nacimiento') + '</span></span><span class="ru-mini">' + aviso + '</span></div>';
    }).join('');
  }).searchPatients(currentToken, q);
}
function ruAvisoIdRepetido(id) {
  document.getElementById('ru-np-id').value = ''; document.getElementById('ru-np-ok').disabled = true;
  alert('El ID ' + id + ' está ligado a dos personas distintas (en el expediente y en un caso de la ruta, o dos veces en el expediente).\n\nAntes de abrir el caso hay que separarlas. Revisa el archivo Reparar_IDs.gs en Apps Script.');
}
function ruElegirPaciente(el, id) {
  document.querySelectorAll('#ru-np-res .ru-tl').forEach(function (x) { x.style.background = ''; });
  el.style.background = 'var(--mint-50)';
  document.getElementById('ru-np-id').value = id; document.getElementById('ru-np-ok').disabled = false;
}
function ruConfirmarNuevo() {
  var id = document.getElementById('ru-np-id').value, mot = document.getElementById('ru-np-mot').value;
  document.getElementById('ru-np-ok').disabled = true;
  ruApi('ruta_abrirCaso', [id, mot], function (res) {
    ruCerrarModal(); ruToast(res.existente ? 'El paciente ya tenía un caso abierto' : 'Caso abierto: ' + res.casoId);
    ruAbrirCaso(res.casoId);
  }, function () { document.getElementById('ru-np-ok').disabled = false; });
}

/* ---------- Modal genérico ---------- */
function ruModal(html) {
  ruCerrarModal();
  var bg = document.createElement('div'); bg.className = 'ru-modal-bg'; bg.id = 'ru-modal-bg';
  bg.innerHTML = '<div class="ru-modal">' + html + '</div>';
  bg.addEventListener('click', function (e) { if (e.target === bg) ruCerrarModal(); });
  document.body.appendChild(bg); return bg;
}
function ruCerrarModal() { var m = document.getElementById('ru-modal-bg'); if (m) m.remove(); }

/* =========================================================
   CASO
   ========================================================= */
var RU_TABS = [['RES', 'Resumen'], ['S0', 'S0 Triaje'], ['S1', 'S1 Entrevista'], ['ESC', 'Escalas'], ['S2', 'S2 Inteligencia'], ['S3', 'S3 NEUROPSI'], ['S4', 'S4 Prof. A'], ['S5', 'S5 Prof. B'], ['S6', 'Gabinete'], ['S7', 'S6 Devolución'], ['S8', 'S7 Escuela'], ['PUN', 'Puntajes'], ['HIP', 'Hipótesis y manuales'], ['INF', 'Informes'], ['RSL', '📂 Resultados'], ['PRU', '📚 Pruebas']];

/* v8.35 · LAS PESTAÑAS SE ABREN EN ORDEN: cada una aparece al completar la anterior (menos abrumador).
   Los casos que ya tienen datos en una pestaña la conservan abierta. El administrador puede desbloquear todo. */
var RU_ABRE = { S1: ['S0'], ESC: ['S1'], S2: ['S1'], RSL: ['S1'], S3: ['S2'], PUN: ['S2'], S4: ['S3'], HIP: ['S3'], S5: ['S4'], S6: ['S5'], INF: ['S6'], S7: ['S6'], S8: ['S7'] };
var RU_TAB_NOM = {}; RU_TABS.forEach(function (t) { RU_TAB_NOM[t[0]] = t[1]; });
function ruSesHecha(c, k) { var st = ruSesEstado(c, k); return st === 'COMPLETA' || st === 'OMITIDA'; }
function ruTabConDatos(c, k) {
  if (k === 'ESC') return (c.Escalas || []).some(function (x) { return x.Estado && x.Estado !== 'PENDIENTE'; });
  var s = c.Sesiones && c.Sesiones[k];
  if (!s) return false;
  if (s.Estado && s.Estado !== 'PENDIENTE') return true;
  var d = s.Datos || {};
  return Object.keys(d).some(function (x) { var v = d[x]; return v !== '' && v !== null && v !== undefined && !(Array.isArray(v) && !v.length); });
}
function ruDesbloqueado(c) { try { return localStorage.getItem('ru_desbloq_' + c.CasoID) === '1'; } catch (e) { return false; } }
function ruTabAbierta(c, k) {
  if (!c || ruDesbloqueado(c)) return true;
  var req = RU_ABRE[k];
  if (!req) return true;                          // Resumen, Triaje y el catálogo de pruebas siempre
  if (ruTabConDatos(c, k)) return true;           // ya trabajada: nunca se esconde
  return req.every(function (r) { return ruSesHecha(c, r); });
}
function ruAlternarDesbloqueo() {
  var c = RU.caso; if (!c) return;
  var on = ruDesbloqueado(c);
  if (!on && !confirm('¿Desbloquear todas las pestañas de este caso? Úselo cuando el caso no siga el orden (por ejemplo, ya trae el WISC aplicado).')) return;
  try { localStorage.setItem('ru_desbloq_' + c.CasoID, on ? '0' : '1'); } catch (e) { }
  ruToast(on ? 'Pestañas en orden otra vez' : 'Todas las pestañas desbloqueadas en este caso', 'info'); ruPintarCaso();
}
// Tandas: la 2 aparece cuando regresa la 1; la 3 al terminar NEUROPSI (Sesión 3) o si ya se mandó algo de ella
function ruTandaVisible(c, t) {
  if (t === 0 || t === 1 || ruDesbloqueado(c)) return true;
  var L = c.Escalas || [], vuelta = function (x) { return x.Estado === 'DEVUELTA' || x.Estado === 'CALIFICADA' || x.Estado === 'NO_APLICA'; };
  if (L.some(function (x) { return ruTandaEsc(x) === t && x.Estado && x.Estado !== 'PENDIENTE'; })) return true;
  if (t === 2) return L.filter(function (x) { return ruTandaEsc(x) === 1; }).every(vuelta);
  return ruSesHecha(c, 'S3');
}
function ruTandaCandado(c, t) {
  var L = c.Escalas || [], X = L.filter(function (x) { return ruTandaEsc(x) === t; });
  if (!X.length) return '';
  if (t === 2) { var f = L.filter(function (x) { return ruTandaEsc(x) === 1 && ['DEVUELTA', 'CALIFICADA', 'NO_APLICA'].indexOf(x.Estado) === -1; }).length; return '🔒 Se abre cuando regrese la Tanda 1 (faltan ' + f + ').'; }
  return '🔒 Se abre al completar la Sesión 3 (NEUROPSI), solo si hay una sospecha que la justifique.';
}

function ruAbrirCaso(casoId, tab) {
  ruGuardarSiSucio(function () {
    ruMostrar('caso');
    document.getElementById('ru-caso').innerHTML = '<p class="ru-empty">Cargando expediente…</p>';
    ruApi('ruta_getCaso', [casoId], function (res) {
      RU.caso = res.caso; RU.hoy = res.hoy || RU.hoy; RU.dirty = false;
      RU.tab = tab || ruSiguiente(RU.caso).k; if (RU.tab === 'FIN') RU.tab = 'RES';
      if (!ruTabAbierta(RU.caso, RU.tab)) RU.tab = 'RES';
      ruPintarCaso(); ruIniciarAutoguardado();
      setTimeout(function () { ruAutoCargar(true); }, 1200);   // v8.32: resultados nuevos de los programas, «por confirmar»
      if (RU.caso.FechaAnterior !== undefined) ruToast('Fecha de nacimiento actualizada desde el Ingreso: ' + RU.caso.FechaNacimiento + (RU.caso.FechaAnterior ? ' (antes ' + RU.caso.FechaAnterior + ')' : '') + '. Revisa las escalas que dependen de la edad.', 'info');   // v8.24
    });
  });
}

function ruPintarCaso() {
  var c = RU.caso, fr = ruFranja(ruEdad(c));
  var prog = ruProgreso(c);
  var html = '<div class="ru-pac"><div><button class="ru-btn sm" onclick="ruVolver()">← Casos</button>' +
    '<h3 style="margin-top:8px">' + ruEsc(c.NombrePaciente || c.PatientID) + '</h3>' +
    '<div class="ru-meta">' + ruEsc(ruEdadTxt(c)) + ' · ' + ruEsc(fr.txt) + ' · ' + ruEsc(c.Escuela || '') + ' ' + ruEsc(c.Grado || '') + ' · ' + ruEsc(c.PatientID) + ' · ' + ruEsc(c.CasoID) + '</div></div>' +
    '<div style="min-width:240px;text-align:right"><div class="ru-mini">Avance de la ruta: ' + prog + '%</div><div class="ru-prog"><i style="width:' + prog + '%"></i></div>' +
    '<div class="ru-next">→ ' + ruEsc(ruSiguiente(c).txt) + '</div><div class="ru-save" id="ru-save"></div></div></div>';
  if (!ruTabAbierta(c, RU.tab)) RU.tab = 'RES';
  var proxCerr = null;
  html += '<div class="ru-tabs">' + RU_TABS.map(function (t) {
    if (!ruTabAbierta(c, t[0])) {
      // solo se asoma la siguiente pestaña cerrada, con candado
      if (proxCerr || t[0] === 'PRU') return '';
      proxCerr = t[0];
      return '<button class="ru-tab" style="opacity:.55;cursor:default" title="Se abre al completar ' + ruEsc((RU_ABRE[t[0]] || []).map(function (r) { return RU_TAB_NOM[r] || r; }).join(' y ')) + '" onclick="ruToast(this.title,\'info\')">🔒 ' + t[1] + '</button>';
    }
    var st = c.Sesiones && c.Sesiones[t[0]] ? c.Sesiones[t[0]].Estado : '';
    if (t[0] === 'ESC') st = (c.Escalas || []).length ? ((c.Escalas || []).every(function (e) { return e.Estado === 'CALIFICADA' || e.Estado === 'NO_APLICA'; }) ? 'COMPLETA' : 'EN_CURSO') : 'PENDIENTE';
    return '<button class="ru-tab' + (RU.tab === t[0] ? ' on' : '') + '" onclick="ruIrTab(\'' + t[0] + '\')">' + (st ? '<span class="ru-dot ' + st + '"></span>' : '') + t[1] + '</button>';
  }).join('') + (window.RU_ES_ADMIN ? '<button class="ru-tab" style="margin-left:auto" title="Solo administrador: abrir todas las pestañas de este caso" onclick="ruAlternarDesbloqueo()">' + (ruDesbloqueado(c) ? '🔓 En orden' : '🔓 Desbloquear') + '</button>' : '') + '</div><div id="ru-tab-body"></div>';
  document.getElementById('ru-caso').innerHTML = html;
  ruPintarTab();
}

function ruIrTab(t) { if (RU.caso && !ruTabAbierta(RU.caso, t)) { ruToast('Esa pestaña se abre al completar la anterior', 'info'); return; } ruGuardarSiSucio(function () { RU.tab = t; ruPintarCaso(); window.scrollTo({ top: 0 }); }); }
function ruVolver() { ruGuardarSiSucio(function () { RU.caso = null; ruMostrar('lista'); ruCargarCasos(); }); }

function ruPintarTab() {
  var b = document.getElementById('ru-tab-body'), t = RU.tab;
  if (t === 'RES') b.innerHTML = ruVistaResumen();
  else if (t === 'PUN') b.innerHTML = ruVistaPuntajes();
  else if (t === 'HIP') b.innerHTML = ruVistaHipotesis();
  else if (t === 'INF') b.innerHTML = ruVistaInformes();
  else if (t === 'PRU') b.innerHTML = ruVistaPruebas();
  else if (t === 'RSL') { b.innerHTML = ruVistaResultados(); ruCargarResultados(false); }
  else b.innerHTML = ruVistaSesion(t);
  ruEnlazar(b);
  ruMarcarGuardado();
}

/* ---------- Datos de la sesión abierta ---------- */
function ruDatos(k) {
  k = k || RU.tab;
  if (!RU.caso.Sesiones[k]) RU.caso.Sesiones[k] = { Estado: 'PENDIENTE', Datos: {} };
  if (!RU.caso.Sesiones[k].Datos || typeof RU.caso.Sesiones[k].Datos !== 'object') RU.caso.Sesiones[k].Datos = {};
  return RU.caso.Sesiones[k].Datos;
}
function ruCtx() { var e = ruEdad(RU.caso); return { edad: e, ado: e !== null && e >= 12, m17: e !== null && e >= 17 }; }
function ruVisible(show, ctx) {
  if (!show) return true;
  if (show === 'ado') return ctx.ado; if (show === 'm17') return ctx.m17; if (show === 'n17') return !ctx.m17; if (show === 'n12') return !ctx.ado;
  return true;
}

/* ---------- Constructor de formularios ---------- */
function ruCampo(f, d, ctx) {
  if (!ruVisible(f.show, ctx)) return '';
  var tri = ruTriaje(f, d);
  var v = d[f.id], id = 'rf_' + f.id, inner = '';
  switch (f.type) {
    case 'textarea': inner = '<textarea id="' + id + '" data-f="' + f.id + '">' + ruEsc(v) + '</textarea>'; break;
    case 'number': inner = '<input type="number" step="any" id="' + id + '" data-f="' + f.id + '" value="' + ruEsc(v) + '">'; break;
    case 'date': inner = '<input type="date" id="' + id + '" data-f="' + f.id + '" value="' + ruEsc(v) + '">'; break;
    case 'select': inner = '<select id="' + id + '" data-f="' + f.id + '">' + f.opts.map(function (o) { return '<option value="' + ruEsc(o[0]) + '"' + (String(v || '') === o[0] ? ' selected' : '') + '>' + ruEsc(o[1]) + '</option>'; }).join('') + '</select>'; break;
    case 'sino':
      inner = '<div class="ru-sino">' + [['si', 'Sí'], ['no', 'No'], ['', '—']].map(function (o) {
        return '<label><input type="radio" name="' + id + '" data-f="' + f.id + '" value="' + o[0] + '"' + ((v || '') === o[0] && (o[0] || v === '' || v === undefined) ? ' checked' : '') + '>' + o[1] + '</label>';
      }).join('') + '</div>';
      if (f.alerta) inner += '<span class="ru-fal" id="ral_' + f.id + '">' + (v === 'si' ? '⚠ ' + ruEsc(f.alerta) : '') + '</span>';
      if (f.det !== false) inner += '<div class="ru-det" id="rdet_' + f.id + '"' + (v === 'si' ? '' : ' style="display:none"') + '><input type="text" data-f="' + f.id + '_det" value="' + ruEsc(d[f.id + '_det']) + '" placeholder="' + ruEsc(f.det || 'Describa: ¿cuáles?, ¿desde cuándo?, ejemplos') + '"></div>';
      break;
    case 'checks':
      var arr = Array.isArray(v) ? v : [];
      inner = '<div class="ru-checks">' + f.opts.map(function (o) { return '<label><input type="checkbox" data-f="' + f.id + '" data-v="' + ruEsc(o[0]) + '"' + (arr.indexOf(o[0]) !== -1 ? ' checked' : '') + '>' + ruEsc(o[1]) + '</label>'; }).join('') + '</div>';
      break;
    default: inner = '<input type="text" id="' + id + '" data-f="' + f.id + '" value="' + ruEsc(v) + '">';
  }
  return '<div class="ru-f' + (f.full || f.type === 'checks' ? ' full' : '') + '"><label for="' + id + '">' + ruEsc(f.label) + '</label>' + tri + inner + '</div>';
}

/* Lo que ya se contestó en el triaje (S0) se muestra en la Sesión 1; con pre:1 se copia si el campo está vacío */
function ruLegible(id, v) {
  if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return '';
  var def = ruBuscarCampo(id);
  if (def && def.type === 'sino') return v === 'si' ? 'Sí' : v === 'no' ? 'No' : '';
  if (def && (def.type === 'select' || def.type === 'checks')) {
    var lab = function (x) { var o = (def.opts || []).filter(function (o) { return o[0] === x; })[0]; return o ? o[1] : x; };
    return Array.isArray(v) ? v.map(lab).join(', ') : lab(v);
  }
  return String(v);
}
function ruTriaje(f, d) {
  if (!f.de || !RU.caso) return '';
  var d0 = ruD(RU.caso, 'S0'), de = [].concat(f.de);
  var partes = de.map(function (k) {
    var t = ruLegible(k, d0[k]); if (!t) return '';
    var def = ruBuscarCampo(k), et = de.length > 1 && def ? def.label.replace(/^Adolescente: /, '').replace(/\?$/, '?') + ' ' : '';
    return et + (t.length > 120 ? '«' + t.slice(0, 120) + '…»' : t) + (d0[k + '_det'] ? ' (' + d0[k + '_det'] + ')' : '');
  }).filter(Boolean);
  if (!partes.length) return '';
  var copiado = false;
  if (f.pre && (d[f.id] === undefined || d[f.id] === '')) {
    if (f.type === 'sino') {
      var vals = de.map(function (k) { return d0[k]; }).filter(Boolean);
      if (vals.length) {
        d[f.id] = vals.indexOf('si') !== -1 ? 'si' : (vals.length === de.length ? 'no' : '');
        var det = de.map(function (k) { return d0[k + '_det']; }).filter(Boolean).join('; ');
        if (det && !d[f.id + '_det']) d[f.id + '_det'] = det;
        copiado = !!d[f.id];
      }
    } else { d[f.id] = de.map(function (k) { return d0[k]; }).filter(Boolean).join('; '); copiado = !!d[f.id]; }
    if (copiado) { d._deTriaje = d._deTriaje || {}; d._deTriaje[f.id] = true; }
  }
  var marca = d._deTriaje && d._deTriaje[f.id];
  return '<div class="ru-tri">📞 En el triaje: ' + ruEsc(partes.join(' · ')) + (marca ? ' <b>· ya se copió, solo confírmelo</b>' : '') + '</div>';
}
function ruBloques(bloques, d, ctx) {
  return (bloques || []).filter(function (b) { return ruVisible(b.show, ctx); }).map(function (b) {
    return '<div class="ru-sec"><h4>' + ruEsc(b.t) + '</h4><div class="ru-body"><div class="ru-form">' + b.campos.map(function (f) { return ruCampo(f, d, ctx); }).join('') + '</div></div></div>';
  }).join('');
}

/* ---------- Enlace de eventos (delegación) ---------- */
function ruEnlazar(root) {
  if (root._ruOn) return; root._ruOn = true;
  var h = function (ev) { ruOnInput(ev.target, ev.type); };
  root.addEventListener('input', h); root.addEventListener('change', h);
}
function ruOnInput(el, tipo) {
  var f = el.getAttribute && el.getAttribute('data-f');
  if (f) {
    var ses = el.getAttribute('data-ses') || RU.tab;
    var d = ruDatos(ses);
    if (el.type === 'checkbox' && el.hasAttribute('data-v')) {
      var arr = Array.isArray(d[f]) ? d[f].slice() : [], val = el.getAttribute('data-v');
      var i = arr.indexOf(val); if (el.checked && i === -1) arr.push(val); if (!el.checked && i !== -1) arr.splice(i, 1);
      d[f] = arr;
    } else if (el.type === 'checkbox') d[f] = el.checked;
    else if (el.type === 'radio') { if (el.checked) d[f] = el.value; }
    else d[f] = el.value;
    var rg = el.getAttribute('data-rango');
    if (rg) { var span = document.getElementById('rg_' + f); if (span) { var r = ruRango(el.value, rg); span.className = 'ru-rg ' + r.cls; span.textContent = r.txt; } }
    if (el.type === 'radio') { var dt = document.getElementById('rdet_' + f); if (dt) { dt.style.display = d[f] === 'si' ? '' : 'none'; if (d[f] === 'si') { var inp = dt.querySelector('input'); if (inp && tipo === 'change') inp.focus(); } } }
    if (d._deTriaje && d._deTriaje[f]) delete d._deTriaje[f];
    var al = document.getElementById('ral_' + f);
    if (al) { var def = ruBuscarCampo(f); al.textContent = (d[f] === 'si' && def && def.alerta) ? '⚠ ' + def.alerta : ''; }
    ruSucio();
    if (el.hasAttribute('data-rerender')) { var y = window.scrollY; ruPintarTab(); window.scrollTo(0, y); }
    return;
  }
  var aj = el.getAttribute && el.getAttribute('data-aj');
  if (aj !== null && aj !== undefined) { var dd = ruDatos('S8'); dd.ajustes = dd.ajustes || []; if (dd.ajustes[aj]) { dd.ajustes[aj][el.getAttribute('data-ak')] = el.value; ruSucio(); } return; }
  var inf = el.getAttribute && el.getAttribute('data-inf');
  if (inf !== null && inf !== undefined) { RU.caso.Diagnostico = RU.caso.Diagnostico || {}; RU.caso.Diagnostico.informe = RU.caso.Diagnostico.informe || {}; RU.caso.Diagnostico.informe[inf] = el.value; RU.infDirty = true; ruSucio(); return; }
  var ei = el.getAttribute && el.getAttribute('data-e');
  if (ei !== null && ei !== undefined && el.getAttribute) { ruOnEscala(el); }
}
function ruBuscarCampo(id) {
  for (var i = 0; i < RU_SES.length; i++) for (var j = 0; j < (RU_SES[i].bloques || []).length; j++) {
    var c = RU_SES[i].bloques[j].campos.filter(function (x) { return x.id === id; })[0]; if (c) return c;
  }
  return null;
}

/* ---------- Guardado ---------- */
function ruSucio() { RU.dirty = true; ruMarcarGuardado(); clearTimeout(RU.sideTimer); RU.sideTimer = setTimeout(ruRefrescarLateral, 500); }
function ruMarcarGuardado(txt) {
  var s = document.getElementById('ru-save'); if (!s) return;
  s.className = 'ru-save' + (RU.dirty ? ' dirty' : '');
  s.textContent = txt || (RU.dirty ? '● Cambios sin guardar (se guardan solos)' : '✓ Guardado');
}
function ruIniciarAutoguardado() { ruDetenerAutoguardado(); RU.timer = setInterval(function () { if (RU.dirty && !RU.busy) ruGuardarActual(null, true); }, 25000); }
function ruDetenerAutoguardado() { if (RU.timer) clearInterval(RU.timer); RU.timer = null; }
function ruGuardarSiSucio(cb) { if (RU.dirty && RU.caso) ruGuardarActual(cb, true); else { RU.dirty = false; cb && cb(); } }
function ruGuardarActual(cb, silencioso) {
  if (RU.tab === 'ESC') return ruGuardarEscalas(cb, silencioso);
  if (RU.tab === 'INF') return ruGuardarInforme(cb, silencioso);
  if (RU_SES_MAP[RU.tab]) return ruGuardarSesion(null, cb, silencioso);
  RU.dirty = false; cb && cb();
}

/** Guarda la sesión abierta. estado opcional (COMPLETA, OMITIDA…). */
function ruGuardarSesion(estado, cb, silencioso) {
  var k = RU.tab; if (!RU_SES_MAP[k] || k === 'ESC') { RU.dirty = false; cb && cb(); return; }
  var ses = RU.caso.Sesiones[k] || { Estado: 'PENDIENTE' };
  var nuevo = estado || (ses.Estado === 'PENDIENTE' ? 'EN_CURSO' : ses.Estado);
  var fp = document.getElementById('ru-fplan'); var fechaPlan = fp ? fp.value : (ses.FechaPlan || '');
  RU.busy = true; ruMarcarGuardado('Guardando…');
  ruApi('ruta_guardarSesion', [RU.caso.CasoID, k, ruDatos(k), nuevo, fechaPlan], function () {
    var antes = ses.Estado; ses.Estado = nuevo; ses.FechaPlan = fechaPlan; RU.caso.Sesiones[k] = ses;
    RU.busy = false; RU.dirty = false; ruMarcarGuardado();
    ruTrasGuardar(k, nuevo, antes);
    if (!silencioso) ruToast(estado === 'COMPLETA' ? 'Sesión completada' : 'Guardado');
    cb && cb();
  }, function () { RU.busy = false; ruMarcarGuardado('⚠ No se pudo guardar'); });
}

/** Efectos al guardar: puntajes al Anexo 4, eventos de hipótesis, etapa, reevaluación. */
function ruTrasGuardar(k, estado, antes) {
  var c = RU.caso, d = ruDatos(k);
  if (k === 'S2') ruEnviarPuntajes('S2', ruPuntajesS2(d));
  if (k === 'S3') ruEnviarPuntajes('S3', ruPuntajesS3(d));
  if (k === 'S4') ruEnviarPuntajes('S4', ruPuntajesS4(d));
  var patch = { Etapa: ruSiguiente(c).k };
  if (k === 'S7' && d.s7_reeval) { patch.FechaReevaluacion = d.s7_reeval; c.FechaReevaluacion = d.s7_reeval; }
  if (k === 'S6') {
    var hip = {}; Object.keys(RU_HIP).forEach(function (h) { hip[h] = { estado: d['ver_' + h] || '', nota: '' }; });
    patch.Hipotesis = hip; c.Hipotesis = hip;
    patch.Diagnostico = Object.assign({}, c.Diagnostico || {}, { funcional: d.f_funcional || '', sindromico: d.f_sindromico || '', nosologico: d.f_nosologico || '', firmado: !!d.firma });
    c.Diagnostico = patch.Diagnostico;
  }
  ruApi('ruta_actualizarCaso', [c.CasoID, patch], function () {});
  if (estado === 'COMPLETA' && antes !== 'COMPLETA') {
    var col = k === 'S0' ? 'S1' : k;
    var g = ruHipotesis(c).grid, ev = [];
    Object.keys(g).forEach(function (h) { if (g[h][col] && g[h][col].dir) ev.push({ Sesion: k, Tipo: 'HIPOTESIS', Hipotesis: h, Direccion: g[h][col].dir, Dato: g[h][col].txt.join(' · ') }); });
    if (ev.length) ruApi('ruta_registrarEventos', [c.CasoID, ev], function () {});
    ruPintarCaso();
  }
}
function ruEnviarPuntajes(ses, porPrueba) {
  Object.keys(porPrueba).forEach(function (prueba) {
    RU.caso.Puntajes = (RU.caso.Puntajes || []).filter(function (p) { return !(p.Sesion === ses && p.Prueba === prueba); }).concat(porPrueba[prueba].map(function (p) { return Object.assign({ Sesion: ses, Prueba: prueba }, p); }));
    ruApi('ruta_guardarPuntajes', [RU.caso.CasoID, ses, prueba, porPrueba[prueba]], function () {});
  });
}

function ruCompletar() {
  var k = RU.tab, s = RU_SES_MAP[k], d = ruDatos(k);
  var faltan = [];
  if (s.control && s.control.items) {
    var ctl = d.ctl || [];
    if (ctl.length < s.control.items.length) faltan.push('el punto de control ' + s.control.k);
  }
  if (k === 'S1' && !ruHas(d.s1_encuadre, 'consent')) faltan.push('el consentimiento informado');
  if (k === 'S6' && !d.firma) faltan.push('la firma de la formulación');
  if (faltan.length && !confirm('Falta ' + faltan.join(' y ') + '. ¿Marcar la sesión como completa de todos modos?')) return;
  ruGuardarSesion('COMPLETA');
}
function ruReabrirSesion() { ruGuardarSesion('EN_CURSO'); setTimeout(ruPintarCaso, 600); }

/* ---------- v8.35 · Resumen de la sesión: se guarda y se integra (Evaluación integrada e informe) ---------- */
function ruVistaResumenSesion(k, d) {
  var f = d.resumen_fecha ? ' · guardado el ' + ruEsc(d.resumen_fecha) : '';
  return '<div class="ru-sec"><h4><span>Resumen de la sesión' + '<span class="ru-mini">' + f + '</span></span><span class="ru-actions">' +
    '<button class="ru-btn sm" onclick="ruResumenBorrador()" title="Arma un borrador con lo capturado en esta sesión; usted lo corrige">✨ Borrador automático</button>' +
    '<button class="ru-btn sm pri" onclick="ruGuardarResumen()">💾 Guardar resumen</button></span></h4><div class="ru-body">' +
    '<p class="ru-mini" style="margin-bottom:6px">Lo esencial de hoy en sus palabras: qué se hizo, qué se observó y qué sigue. Se guarda en el caso y aparece en la Evaluación integrada (Gabinete) y en el informe.</p>' +
    '<textarea class="ru-in" id="ru-resumen" data-f="resumen" rows="6" placeholder="Ej.: Se aplicó WISC-IV completo. Colaboró bien la primera hora; después se distrajo y pidió pausas…">' + ruEsc(d.resumen || '') + '</textarea></div></div>';
}
function ruResumenBorrador() {
  var k = RU.tab, s = RU_SES_MAP[k], d = ruDatos(k), c = RU.caso, P = [];
  var col = k === 'S0' ? 'S1' : k, g = ruHipotesis(c).grid;
  var txt = function (v) { return Array.isArray(v) ? v.join(', ') : String(v == null ? '' : v); };
  var campos = [];
  (s.bloques || []).forEach(function (b) { (b.campos || []).forEach(function (f) { if (['textarea', 'text', 'select', 'number'].indexOf(f.type) !== -1) campos.push(f); }); });
  campos.forEach(function (f) {
    var v = txt(d[f.id]).trim(); if (!v || f.id === 'resumen') return;
    if (f.type === 'select' && f.opts) { var o = f.opts.filter(function (x) { return String(x[0]) === v; })[0]; if (o) v = o[1]; }
    P.push(f.label.replace(/[¿?]/g, '').replace(/:\s*$/, '') + ': ' + v);
  });
  var pts = (c.Puntajes || []).filter(function (p) { return p.Sesion === k; });
  if (pts.length) P.push('Puntajes: ' + pts.slice(0, 12).map(function (p) { return (p.Indice || p.Prueba) + ' ' + (p.Valor != null ? p.Valor : ''); }).join('; ') + '.');
  var mov = Object.keys(g).filter(function (h) { return g[h][col] && g[h][col].dir; }).map(function (h) { return h + ' ' + g[h][col].dir; });
  if (mov.length) P.push('Hipótesis: ' + mov.join(', ') + '.');
  P.push('Siguiente paso: ' + ruSiguiente(c).txt + '.');
  var el = document.getElementById('ru-resumen'), nuevo = P.join('\n').substring(0, 3000);
  if (el && el.value.trim() && !confirm('Ya hay un resumen escrito. ¿Agregar el borrador debajo?')) return;
  d.resumen = el && el.value.trim() ? el.value.trim() + '\n\n' + nuevo : nuevo;
  if (el) el.value = d.resumen;
  RU.dirty = true; ruMarcarGuardado();
}
function ruGuardarResumen() {
  var d = ruDatos(), el = document.getElementById('ru-resumen');
  if (el) d.resumen = el.value;
  if (!String(d.resumen || '').trim()) { ruToast('Escriba el resumen o use «Borrador automático»', 'info'); return; }
  d.resumen_fecha = ruHoy();
  ruGuardarSesion(null, function () { ruToast('Resumen guardado: ya aparece en la Evaluación integrada', 'ok'); });
}
function ruResumenesSesiones(c) {
  return RU_SES.filter(function (s) { var x = c.Sesiones && c.Sesiones[s.key]; return x && x.Datos && String(x.Datos.resumen || '').trim(); })
    .map(function (s) { var x = c.Sesiones[s.key].Datos; return { k: s.key, t: (RU_TAB_NOM[s.key] || s.key), fecha: x.resumen_fecha || '', txt: String(x.resumen).trim() }; });
}

/* ---------- Nota SOAP al historial (Anexo 8) ---------- */
function ruNotaSOAP() {
  var k = RU.tab, s = RU_SES_MAP[k], d = ruDatos(k), c = RU.caso;
  var col = k === 'S0' ? 'S1' : k, g = ruHipotesis(c).grid;
  var mov = Object.keys(g).filter(function (h) { return g[h][col] && g[h][col].dir; }).map(function (h) { return h + ' ' + g[h][col].dir + ' (' + g[h][col].txt.join('; ') + ')'; });
  var aplicado = { S2: [ruD(c, 'S2').raven_pc ? 'Raven' : '', ruCapacidad(c).valor !== null ? 'WISC-IV / BETA-III' : ''].filter(Boolean).join(' y '), S3: 'NEUROPSI Atención y Memoria', S4: 'ENI-2 (dominios seleccionados); Bender-Koppitz' }[k] || '';
  var payload = {
    PatientID: c.PatientID, FechaSesion: ruHoy(), NumeroSesion: k,
    SOAP_Subjetivo: [d.s0_motivo, d.s1_mot_madre, d.s1_mot_padre, d.s2_entrevista].filter(Boolean).join(' / ').substring(0, 1500) || ('Asisten: ' + s.con),
    SOAP_Objetivo: ([d.s2_conducta, d.s3_conducta, d.em_animo ? 'Ánimo: ' + d.em_animo : '', d.s2_medic ? 'Medicamento: ' + d.s2_medic : ''].filter(Boolean).join(' / ') || 'Ver ruta clínica').substring(0, 1500),
    SOAP_Analisis: mov.join(' | ').substring(0, 1500) || 'Sin movimientos de hipótesis en esta sesión',
    SOAP_Plan: ruSiguiente(c).txt,
    PruebasAplicadas: aplicado, PlantillaUsada: 'Ruta ND618 · ' + s.titulo,
    Observaciones: 'Generada desde la ruta clínica (' + c.CasoID + ')'
  };
  if (!confirm('Se agregará una nota SOAP de esta sesión al historial del paciente. ¿Continuar?')) return;
  ruApi('addSessionNote', [payload], function (r) { ruToast('Nota agregada al historial: ' + (r.sessionId || '')); });
}

/* =========================================================
   VISTA DE SESIÓN
   ========================================================= */
function ruVistaSesion(k) {
  var s = RU_SES_MAP[k], c = RU.caso, d = ruDatos(k), ctx = ruCtx(), ses = c.Sesiones[k] || {};
  var est = ses.Estado || 'PENDIENTE';
  var head = '<div class="ru-sec"><h4><span>' + ruEsc(s.titulo) + '</span><span class="ru-chip ' + (est === 'COMPLETA' ? 'ok' : est === 'EN_CURSO' ? 'eq' : '') + '">' + est.replace('_', ' ') + '</span></h4><div class="ru-body">' +
    '<div class="ru-kv"><b>Con quién</b><span>' + ruEsc(s.con) + '</span><b>Duración</b><span>' + ruEsc(s.dur) + '</span><b>Objetivo</b><span>' + ruEsc(s.objetivo) + '</span></div>' +
    (k !== 'ESC' ? '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px">' +
      '<label class="ru-mini">Fecha programada <input type="date" class="ru-in" style="width:auto;display:inline-block" id="ru-fplan" value="' + ruEsc(ses.FechaPlan || '') + '" onchange="ruSucio()"></label>' +
      '<button class="ru-btn" onclick="ruGuardarSesion()">💾 Guardar</button>' +
      (est === 'COMPLETA' ? '<button class="ru-btn" onclick="ruReabrirSesion()">↺ Reabrir</button>' : '<button class="ru-btn pri" onclick="ruCompletar()">✓ Marcar sesión completa</button>') +
      (k === 'S5' && est !== 'OMITIDA' ? '<button class="ru-btn" onclick="ruGuardarSesion(\'OMITIDA\');setTimeout(ruPintarCaso,700)">Omitir (ninguna rama abierta)</button>' : '') +
      (k === 'S4' && est !== 'OMITIDA' && est !== 'COMPLETA' ? '<button class="ru-btn" onclick="ruGuardarSesion(\'OMITIDA\');setTimeout(ruPintarCaso,700)">Omitir (tamizaje académico adecuado)</button>' : '') +
      '<button class="ru-btn" onclick="ruNotaSOAP()" title="Agrega una nota SOAP (Anexo 8) al historial del paciente">📝 Nota al historial</button>' +
      '<button class="ru-btn" onclick="ruImprimirSesion()">🖨 Imprimir hoja</button>' +
      '<button class="ru-btn" onclick="goToView(\'agendar\')">📅 Agendar</button></div>' : '') +
    '</div></div>';

  var main = head;
  if (s.guion) main += '<div class="ru-sec"><h4>Guion</h4><div class="ru-body"><ol class="ru-steps">' + s.guion.map(function (g) { return '<li>' + ruEsc(g) + '</li>'; }).join('') + '</ol></div></div>';
  if (s.material || s.procedimiento) {
    main += '<div class="ru-sec"><h4>Preparación y procedimiento</h4><div class="ru-body">';
    if (s.material) main += '<p class="ru-mini" style="margin-bottom:6px">Lista de la sesión (se prepara la víspera):</p><div class="ru-checks" style="margin-bottom:12px">' + s.material.map(function (m, i) { return '<label><input type="checkbox" data-f="mat" data-v="' + i + '"' + (ruHas(d.mat, String(i)) ? ' checked' : '') + '>' + ruEsc(m) + '</label>'; }).join('') + '</div>';
    if (s.procedimiento) main += '<table class="ru-tbl"><thead><tr><th style="width:130px">Minutos</th><th>Qué se hace</th></tr></thead><tbody>' + s.procedimiento.map(function (p) { return '<tr><td>' + ruEsc(p[0]) + '</td><td>' + ruEsc(p[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
    main += '</div></div>';
  }
  // Componentes específicos antes / después de los bloques
  if (k === 'S1') main += ruBloques(s.bloques, d, ctx) + ruPanelPlanS1();
  else if (k === 'ESC') main += ruVistaEscalas();
  else if (k === 'S2') main += ruBloques(s.bloques, d, ctx) + ruVistaS2(d, ctx);
  else if (k === 'S3') main += ruVistaS3(d) + ruBloques(s.bloques, d, ctx) + ruInterpretacion('S3', d);
  else if (k === 'S4') main += ruVistaS4(d, ctx) + ruBloques(s.bloques, d, ctx) + ruInterpretacion('S4', d);
  else if (k === 'S5') main += ruVistaS5(d);
  else if (k === 'S6') main += ruVistaS6(d);
  else if (k === 'S8') main += ruBloques(s.bloques, d, ctx) + ruVistaS8(d);
  else main += ruBloques(s.bloques, d, ctx);

  if (['S2', 'S3', 'S4', 'S5'].indexOf(k) !== -1) main += ruVistaCondiciones(d);
  if (k === 'S7') main += ruGuionNino();
  if (s.cierre) main += '<div class="ru-sec"><h4>Cierre con los padres (5 a 10 min)</h4><div class="ru-body"><div class="ru-guion">' + ruEsc(s.cierre.replace(/\[Nombre\]|\[nombre\]/g, ruPrimerNombre())) + '</div>' +
    '<div class="ru-f full" style="margin-top:10px"><label>Lo que se dijo en el cierre (tres renglones)</label><textarea data-f="cierre_dado">' + ruEsc(d.cierre_dado) + '</textarea></div></div></div>';
  if (s.control) main += '<div class="ru-sec"><h4>Punto de control ' + ruEsc(s.control.k) + ' · ' + ruEsc(s.control.txt) + '</h4><div class="ru-body"><div class="ru-checks">' +
    s.control.items.map(function (it, i) { return '<label><input type="checkbox" data-f="ctl" data-v="' + i + '"' + (ruHas(d.ctl, String(i)) ? ' checked' : '') + '>' + ruEsc(it) + '</label>'; }).join('') +
    '</div><div class="ru-f full" style="margin-top:10px"><label>Pendientes para la siguiente sesión</label><textarea data-f="pendientes">' + ruEsc(d.pendientes) + '</textarea></div></div></div>';

  if (k !== 'ESC') main += ruVistaResumenSesion(k, d);   // v8.35
  return '<div class="ru-layout"><div>' + main + '</div><div class="ru-side" id="ru-side">' + ruLateral(k) + '</div></div>';
}

/* ---------- Panel lateral en vivo ---------- */
function ruRefrescarLateral() { var s = document.getElementById('ru-side'); if (s && RU.caso) s.innerHTML = ruLateral(RU.tab); }
function ruLateral(k) {
  var c = RU.caso, al = ruAlertas(c, ruHoy()), hip = ruHipotesis(c);
  var col = k === 'S0' ? 'S1' : k;
  var h = '<div class="ru-card"><h5>Alertas</h5>' + (al.length ? al.map(function (a) { return '<div class="ru-al ' + a.nivel + '">' + ruEsc(a.txt) + '</div>'; }).join('') : '<p class="ru-mini">Sin alertas.</p>') + '</div>';
  h += '<div class="ru-card"><h5>Hipótesis (sugerido por los datos)</h5><table class="ru-tbl ru-hgrid"><tbody>' + Object.keys(RU_HIP).map(function (x) {
    var cel = hip.grid[x][col], e = hip.estado[x];
    return '<tr><td><b>' + x + '</b> <span class="ru-mini">' + RU_HIP[x].corto + '</span></td><td>' + ruFlecha(cel ? cel.dir : '', cel ? cel.txt.join('\n') : 'Sin datos en esta sesión') + '</td><td>' + ruFlecha(e, 'Estado acumulado') + '</td></tr>';
  }).join('') + '</tbody></table><p class="ru-mini" style="margin-top:6px">1.ª columna: esta sesión · 2.ª: acumulado. Pasa el cursor para ver el dato.</p></div>';
  if (['S1', 'S2', 'S3', 'S4'].indexOf(k) !== -1) {
    var p = ruPlanPruebas(c);
    h += '<div class="ru-card"><h5>Plan de pruebas</h5><div class="ru-mini"><b>S2:</b> ' + p.S2.map(ruEsc).join('; ') + '<br><b>S3:</b> ' + p.S3.map(ruEsc).join('; ') + '<br><b>S4:</b> ' + p.S4.map(ruEsc).join('; ') + '<br><b>Dominios ENI-2:</b> ' + p.S4dom.map(function (x) { return ruEsc(x.txt); }).join('; ') + (p.avisos.length ? '<br><b>Ojo:</b> ' + p.avisos.map(ruEsc).join(' ') : '') + '</div></div>';
  }
  var fr = ruFranja(ruEdad(c));
  if (fr.cuidar) h += '<div class="ru-card"><h5>Qué cuidar a esta edad</h5><p class="ru-mini">' + ruEsc(fr.cuidar) + '<br><b>Riesgos que se preguntan siempre:</b> ' + ruEsc(fr.riesgos) + '</p></div>';
  return h;
}
function ruFlecha(dir, tip) {
  if (!dir) return '<span class="ru-mini">·</span>';
  var cls = dir === '↑' ? 'up' : dir === '=' ? 'eq' : 'down';
  return '<span class="ru-arrow ' + cls + '" title="' + ruEsc(tip || '') + '">' + dir + '</span>';
}

/* ---------- S1: plan derivado de la historia ---------- */
function ruPanelPlanS1() {
  var c = RU.caso, sug = ruEscalasSugeridas(c), p = ruPlanPruebas(c);
  return '<div class="ru-sec"><h4>Resultado de la Sesión 1: escalas a entregar y plan de pruebas <button class="ru-btn sm" onclick="ruRefrescarPlanS1()">↻ Recalcular</button></h4><div class="ru-body" id="ru-plan-s1">' + ruPlanS1Html(sug, p) + '</div></div>';
}
function ruPlanS1Html(sug, p) {
  return '<p class="ru-mini" style="margin-bottom:6px">Método de cuatro pasos: queja → función → causas posibles (siempre una médica, una emocional y una ambiental) → prueba que SEPARA las hipótesis.</p>' +
    '<table class="ru-tbl"><thead><tr><th>Escala</th><th>Quién</th><th>Paquete</th><th>Por qué</th></tr></thead><tbody>' + sug.map(function (x) { return '<tr><td>' + ruEsc(x.Instrumento) + ruInfoBtn(x.Instrumento) + '</td><td>' + ruEsc(x.Informante) + '</td><td>' + ruEsc(x.Paquete) + '</td><td class="ru-mini">' + ruEsc(x.porque) + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<div style="margin-top:10px"><button class="ru-btn pri sm" onclick="ruGenerarPaquete()">Registrar estas escalas como entregadas hoy</button></div>' +
    '<p class="ru-mini" style="margin-top:10px"><b>Plan:</b> S2 ' + p.S2.map(ruEsc).join('; ') + ' · S3 ' + p.S3.map(ruEsc).join('; ') + ' · S4 ' + p.S4.map(ruEsc).join('; ') + '</p>';
}
function ruRefrescarPlanS1() { var b = document.getElementById('ru-plan-s1'); if (b) b.innerHTML = ruPlanS1Html(ruEscalasSugeridas(RU.caso), ruPlanPruebas(RU.caso)); ruRefrescarLateral(); }

function ruGuionNino() {
  var e = ruEdad(RU.caso), t;
  if (e !== null && e < 10) t = '«Tu cerebro es muy bueno para [fortaleza]. A veces [dificultad], y [área] le cuesta más que a otros niños. No es porque no seas listo. Vas a tener ayuda para que sea más fácil».';
  else if (e !== null && e < 14) t = 'Se usa el nombre («se llama dislexia», «se llama TDAH»), se da un ejemplo de su vida y se nombra una fortaleza.';
  else t = 'Se explica como a un adulto; se pregunta qué quiere que se comparta con la escuela; se habla de estrategias de estudio, derechos (ajustes en exámenes) y futuro (preparatoria, universidad, empleo).';
  return '<div class="ru-sec"><h4>Cómo se le explica a ' + ruEsc(ruPrimerNombre()) + '</h4><div class="ru-body"><div class="ru-guion">' + ruEsc(t) + '</div>' +
    '<table class="ru-tbl" style="margin-top:10px"><thead><tr><th>Reacción frecuente</th><th>Respuesta</th></tr></thead><tbody>' +
    [['«Entonces no va a poder estudiar»', '«Puede estudiar lo que quiera. Va a necesitar estrategias y algunos ajustes»'], ['«Yo era igual y salí adelante»', '«Qué bueno. Con ayuda temprana le costará menos de lo que a usted le costó»'], ['«No quiero que lo mediquen»', '«Esa decisión es suya y del médico. Hay tratamiento sin medicamento, y lo empezamos ya»'], ['«No quiero que la escuela sepa»', '«Usted decide qué se comparte. Podemos mandar solo los ajustes, sin el diagnóstico»']].map(function (r) { return '<tr><td>' + ruEsc(r[0]) + '</td><td>' + ruEsc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
}

window.addEventListener('beforeunload', function (e) { if (RU.dirty) { e.preventDefault(); e.returnValue = ''; } });

/* =========================================================
   RUTA CLÍNICA · interfaz (parte 2: escalas, pruebas, ramas)
   ========================================================= */

/* =================== ESCALAS =================== */
var RU_ESTADOS_ESC = [['PENDIENTE', 'Por entregar'], ['ENVIADA', 'Entregada'], ['DEVUELTA', 'Devuelta'], ['CALIFICADA', 'Calificada'], ['NO_APLICA', 'No aplica']];
var RU_INFORMANTES = ['Padres', 'Madre', 'Padre', 'Maestro', 'Autoinforme', 'Aplicación directa', 'Otro'];

function ruVistaEscalas() {
  var c = RU.caso, L = c.Escalas || [], e = ruEdad(c);
  ruPelCargar();   // v8.30: links de pruebas en línea
  var h = '<div class="ru-sec"><h4><span>Escalas del caso</span><span class="ru-actions">' +
    '<button class="ru-btn sm" onclick="ruAutoCargar(false)" title="Busca en sus programas de pruebas los resultados de este paciente y los coloca aquí, marcados por confirmar">🔄 Traer resultados nuevos</button>' +
    '<button class="ru-btn sm" onclick="ruImprimirResultados()" title="Todos los resultados del paciente en un solo documento para revisarlos o guardarlos en PDF">📄 PDF de resultados</button>' +
    '<button class="ru-btn sm" onclick="ruGenerarPaquete()">＋ Paquete sugerido</button>' +
    '<button class="ru-btn sm" onclick="ruAgregarEscala()">＋ Otra escala</button>' +
    '<button class="ru-btn sm pri" onclick="ruGuardarEscalas()">💾 Guardar escalas</button></span></h4><div class="ru-body">' +
    '<p class="ru-mini"><b>Batería mínima:</b> CBCL (casa) y SDQ (escuela), más una prueba específica por hipótesis (SNAP-IV si se sospecha TDAH, SRS-2 si TEA, Vineland-3 si DI, CMAS-R o CDI si emocional). Cualquier otra se agrega con «＋ Otra escala» y diciendo para qué. Se entregan por tandas para que nadie conteste todo de golpe: la tanda 1 en la Sesión 1, la tanda 2 una semana después y la tanda 3 solo si al terminar WISC y NEUROPSI hay una sospecha que la justifique. ' +
    'Si la escala existe en tus programas de Drive, usa <b>⇩ Traer de mi programa</b> (busca por el ID del paciente <b>' + ruEsc(c.PatientID) + '</b> o por su nombre).</p></div></div>';
  if (L.length) h += ruContadorEscalas(c);   // v8.38
  if (L.length) h += ruPanorama(c);   // v8.36
  if (L.length) h += ruPanelTandas(c);   // v8.23
  if (!L.length) return h + '<div class="ru-card ru-empty">No hay escalas registradas. Pulsa <b>Paquete sugerido</b> (se arma con la historia de la Sesión 1).</div>';
  var ocultas = L.filter(function (x) { return !ruTandaVisible(c, ruTandaEsc(x)); }).length;
  if (ocultas) h += '<div class="ru-card ru-mini" style="margin-bottom:8px">🔒 ' + ocultas + ' escala(s) de las siguientes tandas se mostrarán cuando les toque (Tanda 2: al regresar la Tanda 1; Tanda 3: al completar la Sesión 3).</div>';
  h += L.map(function (x, i) {
    if (!ruTandaVisible(c, ruTandaEsc(x))) return '';
    var def = RU_ESCALAS[x.Instrumento] || { campos: [], fuente: '' };
    var src = def.fuente ? ruCfg(def.fuente) : {};
    var elev = ruEscalaElevada(x, e);
    var cal = x.Estado === 'CALIFICADA' || x.Estado === 'DEVUELTA';
    var venc = (x.Estado === 'ENVIADA' || x.Estado === 'PENDIENTE') && x.FechaLimite && x.FechaLimite < ruHoy();
    return '<div class="ru-sec"><h4><span>' + ruEsc(x.Instrumento) + ruInfoBtn(x.Instrumento) + ' · <span class="ru-mini">' + ruEsc(x.Informante) + ' · ' + ruEsc(x.Paquete || '') + '</span></span><span>' +
      (x.PorConfirmar ? '<span class="ru-chip eq" title="' + ruEsc(x.ImportInfo || '') + '">🟡 Por confirmar</span> ' : '') + (venc ? '<span class="ru-chip up">Vencida</span> ' : '') + (cal ? (elev ? '<span class="ru-chip up">Elevada</span>' : '<span class="ru-chip ok">No elevada</span>') : '') + '</span></h4><div class="ru-body">' +
      ruVisualEscala(x, e) +
      '<details' + (cal ? '' : ' open') + '><summary class="ru-mini" style="cursor:pointer;margin:6px 0">✏️ ' + (cal ? 'Ver o corregir los números y el envío' : 'Datos de envío y captura') + '</summary>' +
      '<div class="ru-form" style="grid-template-columns:repeat(6,minmax(0,1fr))">' +
      '<div class="ru-f"><label>Tanda</label><select class="ru-in" data-e="' + i + '" data-ek="Tanda">' + RU_TANDAS.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === ruTandaEsc(x) ? ' selected' : '') + '>' + (t[0] ? 'Tanda ' + t[0] : 'En sesión') + '</option>'; }).join('') + '</select></div>' +
      '<div class="ru-f"><label>Informante</label><select class="ru-in" data-e="' + i + '" data-ek="Informante">' + RU_INFORMANTES.map(function (o) { return '<option' + (o === x.Informante ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>' +
      '<div class="ru-f"><label>Estado</label><select class="ru-in" data-e="' + i + '" data-ek="Estado">' + RU_ESTADOS_ESC.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === x.Estado ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="ru-f"><label>Entregada</label><input type="date" class="ru-in" data-e="' + i + '" data-ek="FechaEnvio" value="' + ruEsc(x.FechaEnvio) + '"></div>' +
      '<div class="ru-f"><label>Devolver antes de</label><input type="date" class="ru-in" data-e="' + i + '" data-ek="FechaLimite" value="' + ruEsc(x.FechaLimite) + '"></div>' +
      '<div class="ru-f"><label>Devuelta</label><input type="date" class="ru-in" data-e="' + i + '" data-ek="FechaDevolucion" value="' + ruEsc(x.FechaDevolucion) + '"></div></div>' +
      '<div class="ru-form" style="margin-top:10px">' + def.campos.map(function (cp) {
        var v = (x.Resultado || {})[cp[0]];
        var inp;
        if (cp[2] === 'cat') inp = '<select class="ru-in" data-e="' + i + '" data-er="' + cp[0] + '">' + [['', '—'], ['normal', 'Normal'], ['limitrofe', 'Limítrofe'], ['anormal', 'Anormal']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (v || '') ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
        else if (cp[2] === 'sino') inp = '<select class="ru-in" data-e="' + i + '" data-er="' + cp[0] + '">' + RU_SINO.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (v || '') ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
        else inp = '<input class="ru-in" type="' + (cp[2] === 'number' ? 'number' : 'text') + '" data-e="' + i + '" data-er="' + cp[0] + '" value="' + ruEsc(v) + '">';
        return '<div class="ru-f"><label>' + ruEsc(cp[1]) + '</label>' + inp + '</div>';
      }).join('') +
      '<div class="ru-f full"><label>Notas / lectura de la escala</label><textarea class="ru-in" data-e="' + i + '" data-ek="Notas" style="min-height:50px">' + ruEsc(x.Notas) + '</textarea></div></div></details>' +
      '<div class="ru-actions" style="margin-top:10px">' +
      (x.PorConfirmar ? '<button class="ru-btn sm pri" onclick="ruConfirmarImport(' + i + ')">✓ Confirmar resultado</button><button class="ru-btn sm warn" onclick="ruDescartarImport(' + i + ')">✗ Descartar</button>' : '') +
      (src.SpreadsheetId ? '<button class="ru-btn sm" onclick="ruImportarEscala(' + i + ')">⇩ Traer de mi programa (' + ruEsc(src.Nombre || def.fuente) + ')</button>' : '') +
      (ruPelCandidatos(x).length ? '<button class="ru-btn sm pri" onclick="ruPelAbrir([' + i + '])">📲 Link en línea</button>' + ruPelChip(x) : '') +
      (src.Url && src.SpreadsheetId && x.Estado !== 'NO_APLICA' ? '<button class="ru-btn sm pri" onclick="ruEnSesion(' + i + ')" title="El informante lo contesta ahora (en esta computadora, una tableta o su celular) y al guardar los resultados entran solos aquí">📝 Contestar ahora en sesión</button>' : '') +
      (src.Url ? '<button class="ru-btn sm" onclick="ruCopiarEnlace(' + i + ')">🔗 Copiar enlace para el informante</button>' : '') +
      '<span class="ru-mini">' + ruEsc(def.que || '') + '</span>' +
      '<button class="ru-btn sm warn" style="margin-left:auto" onclick="ruQuitarEscala(' + i + ')">Quitar</button></div></div></div>';
  }).join('');
  return h;
}

/* =========================================================
   v8.36 · ESCALAS VISUALES: panorama por áreas + barras con zonas y lectura en lenguaje claro
   ========================================================= */
var RU_VC = { ok: '#2e9e5b', lim: '#e0a020', alto: '#d64545', gris: '#9aa3ad' };
function ruPhi(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
// Métrica de cada campo: escala, zonas y cómo se dice en voz alta
function ruMetrica(inst, k, x, edad) {
  var T = function (lim, cli, extra) { return { tipo: 'T', min: 30, max: 100, z: [[0, lim, 'ok', 'Esperado para su edad'], [lim, cli, 'lim', extra || 'Zona limítrofe'], [cli, 101, 'alto', 'Rango clínico']] }; };
  var C = function (max, corte, lim) { return { tipo: 'conteo', min: 0, max: max, corte: corte, z: [[0, lim || corte, 'ok', 'Por debajo del corte'], [lim || corte, corte, 'lim', 'Cerca del corte', 'o'], [corte, max + 1, 'alto', 'En o por arriba del corte']] }; };
  var SS = { tipo: 'SS', min: 40, max: 145, bajo: true, z: [[0, 70.5, 'alto', 'Muy bajo'], [70.5, 84.5, 'lim', 'Por debajo del promedio'], [84.5, 115.5, 'ok', 'Promedio'], [115.5, 200, 'ok', 'Por arriba del promedio']] };
  switch (inst) {
    case 'CBCL': return /t_(int|ext)/.test(k) ? T(60, 64) : T(65, 70);
    case 'BRIEF-2': if (k === 'tmax') return { tipo: 'T', min: 30, max: 100, z: [[0, 60, 'ok', 'Dentro de lo esperado'], [60, 65, 'lim', 'Levemente elevado'], [65, 70, 'alto', 'Potencialmente clínico'], [70, 101, 'alto', 'Clínicamente elevado']] }; break;
    case 'SRS-2': case 'ASRS': if (k === 't') return { tipo: 'T', min: 30, max: 100, z: [[0, 60, 'ok', 'Dentro de lo esperado'], [60, 66, 'lim', 'Leve'], [66, 76, 'alto', 'Moderado'], [76, 101, 'alto', 'Severo']] }; break;
    case 'CMAS-R': if (k === 't') return { tipo: 'T', min: 30, max: 100, z: [[0, 61, 'ok', 'Sin problema'], [61, 71, 'lim', 'Moderadamente problemático'], [71, 101, 'alto', 'Extremadamente problemático']] }; break;
    case 'AMAS-A': if (k === 't') return T(65, 75, 'Clínicamente significativa'); break;
    case 'Stroop': return { tipo: 'T', min: 20, max: 80, bajo: true, z: [[0, 35, 'alto', 'Bajo'], [35, 40, 'lim', 'Límite bajo', 'o'], [40, 101, 'ok', 'Esperado']] };
    case 'Vanderbilt': return ({ ina: C(9, 6, 4), hip: C(9, 6, 4), odd: C(8, 4, 3), tc: C(14, 3, 2), ad: C(7, 3, 2) })[k];
    case 'Conners': return ({ ina: C(9, 6, 4), hi: C(9, 6, 4), tnd: C(8, 4, 3) })[k];
    case 'SNAP-IV':
      var ct = RU_SNAP_CORTES[/maestr|docen|profe|escuela/i.test(x.Informante || '') ? 'docente' : 'padres'];
      if (k === 'p_inat' || k === 'p_hi') { var cc = k === 'p_inat' ? ct.inat : ct.hi; return { tipo: 'prom', min: 0, max: 3, corte: cc, z: [[0, cc * 0.8, 'ok', 'Por debajo del corte'], [cc * 0.8, cc, 'lim', 'Cerca del corte', 'o'], [cc, 4, 'alto', 'En o por arriba del corte']] }; }
      if (k === 'inat' || k === 'hi') { var u = ruUmbralTDAH(edad); return C(9, u, u - 2); }
      break;
    case 'SCQ': if (k === 'total') return C(39, 15, 12); break;
    case 'M-CHAT-R/F': if (k === 'total') return C(20, 8, 3); if (k === 'seguimiento') return C(20, 2, 2); break;
    case 'SCARED': return ({ total: C(82, 25, 20), panico: C(26, 7, 5), gad: C(18, 9, 7), separacion: C(16, 5, 4), social: C(14, 8, 6), escolar: C(8, 3, 2) })[k];
    case 'CDI': if (k === 'pd') return C(54, 19, 15); if (k === 'pc') return { tipo: 'pc', min: 0, max: 100, z: [[0, 85, 'ok', 'Esperado'], [85, 90, 'lim', 'Algo elevado', 'o'], [90, 101, 'alto', 'Elevado']] }; break;
    case 'Vineland-3': if (k === 'abc') return SS; break;
    case 'ABAS-3': if (k === 'gac') return SS; break;
    case 'BANFE-2': if (['om', 'pa', 'dl', 'tot'].indexOf(k) !== -1) return { tipo: 'SS', min: 40, max: 145, bajo: true, z: [[0, 70, 'alto', 'Alteración severa'], [70, 85, 'lim', 'Alteración leve a moderada'], [85, 116, 'ok', 'Normal'], [116, 200, 'ok', 'Normal alto']] }; break;
  }
  return null;
}
function ruQuien(x) {
  var i = String(x.Informante || ''), n = ruPrimerNombre() || 'el paciente';
  if (/maestr|docen|profe/i.test(i)) return 'su maestro(a)';
  if (/auto/i.test(i)) return n + ' (de sí mismo)';
  if (/directa/i.test(i)) return 'la prueba aplicada por usted';
  if (/madre|mam/i.test(i)) return 'su mamá'; if (/padre|pap/i.test(i)) return 'su papá';
  return 'sus papás';
}
function ruCampoCorto(t) { var r = String(t).replace(/:.*$/, '').replace(/^T\s+/, '').replace(/\s*\((?:de|0-|corte|T|normaliz)[^)]*\)/gi, '').replace(/\s*·.*$/, '').replace(/^Larga( padres)?:\s*/i, '').replace(/^síntomas de /i, '').trim(); return r.charAt(0).toUpperCase() + r.slice(1); }
function ruLecturaCampo(m, v) {
  var zona = m.z.filter(function (z) { return v >= z[0] && v < z[1]; })[0] || m.z[m.z.length - 1];
  var frase = '';
  if (zona[2] === 'ok' && !(m.tipo === 'SS' && v > 115)) frase = m.tipo === 'conteo' ? v + ' de ' + m.max + ' · el corte es ' + m.corte : m.tipo === 'prom' ? 'Promedio ' + v + ' por pregunta · el corte es ' + (Math.round(m.corte * 100) / 100) : 'Como la mayoría de los niños de su edad';
  else if (m.tipo === 'T' && !m.bajo) { var pc = Math.round(ruPhi((v - 50) / 10) * 100); if (v >= 55) frase = 'Más alto que ' + Math.min(pc, 99) + ' de cada 100 de su edad'; else frase = 'Como la mayoría de su edad'; }
  else if (m.tipo === 'T' && m.bajo) { var pb = Math.round(ruPhi((v - 50) / 10) * 100); frase = v < 45 ? 'Solo ' + Math.max(pb, 1) + ' de cada 100 de su edad rinden así de bajo' : 'Como la mayoría de su edad'; }
  else if (m.tipo === 'SS') { var ps = Math.round(ruPhi((v - 100) / 15) * 100); frase = v < 85 ? 'Solo ' + Math.max(ps, 1) + ' de cada 100 de su edad quedan así de bajo' : v > 115 ? 'Por arriba de ' + Math.min(ps, 99) + ' de cada 100 de su edad' : 'En el promedio de su edad'; }
  else if (m.tipo === 'conteo') frase = v + ' de ' + m.max + ' · el corte es ' + m.corte;
  else if (m.tipo === 'prom') frase = 'Promedio ' + v + ' por pregunta · el corte es ' + (Math.round(m.corte * 100) / 100);
  else if (m.tipo === 'pc') frase = 'Más alto que ' + Math.min(Math.round(v), 99) + ' de cada 100 de su edad';
  return { zona: zona, frase: frase };
}
function ruBarra(m, v) {
  var W = function (a) { return Math.max(0, Math.min(100, (a - m.min) / (m.max - m.min) * 100)); };
  var segs = m.z.map(function (z) { var a = W(Math.max(z[0], m.min)), b = W(Math.min(z[1], m.max)); return b > a ? '<i style="position:absolute;top:0;bottom:0;left:' + a + '%;width:' + (b - a) + '%;background:' + RU_VC[z[2]] + ';opacity:.28"></i>' : ''; }).join('');
  var pos = W(v);
  return '<div style="position:relative;height:12px;border-radius:6px;overflow:hidden;background:rgba(127,127,127,.12)">' + segs + '</div>' +
    '<div style="position:relative;height:0"><span style="position:absolute;left:calc(' + pos + '% - 8px);top:-16px;width:16px;height:16px;border-radius:50%;border:3px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.4);background:' + RU_VC[(m.z.filter(function (z) { return v >= z[0] && v < z[1]; })[0] || m.z[m.z.length - 1])[2]] + '"></span></div>';
}
function ruVisualEscala(x, edad) {
  var def = RU_ESCALAS[x.Instrumento] || { campos: [] }, r = x.Resultado || {}, filas = [], extras = [];
  def.campos.forEach(function (cp) {
    var v = r[cp[0]]; if (v === undefined || v === null || v === '') return;
    if (cp[2] === 'number') {
      var n = ruNum(v), m = n === null ? null : ruMetrica(x.Instrumento, cp[0], x, edad);
      if (m) { var L = ruLecturaCampo(m, n); filas.push('<div style="display:grid;grid-template-columns:minmax(120px,1.1fr) 2fr minmax(140px,1.2fr);gap:10px;align-items:center;margin:10px 0">' +
        '<div><b>' + ruEsc(ruCampoCorto(cp[1])) + '</b><div class="ru-mini">' + ruEsc(n) + (m.tipo === 'T' ? ' (T)' : m.tipo === 'SS' ? ' (estándar)' : m.tipo === 'pc' ? ' (percentil)' : '') + '</div></div>' +
        '<div style="padding-top:4px">' + ruBarra(m, n) + '</div>' +
        '<div><span style="color:' + RU_VC[L.zona[2]] + ';font-weight:600">' + ruEsc(L.zona[3]) + '</span> ' + (L.zona[4] === 'o' ? '<span class="ru-mini" title="Esta zona amarilla es un aviso de la plataforma: el manual no la define como categoría clínica">🧭 orientativa</span>' : '<span class="ru-mini" title="Corte publicado en el manual de la prueba">📘 manual</span>') + '<div class="ru-mini">' + ruEsc(L.frase) + '</div></div></div>'); }
      else extras.push('<b>' + ruEsc(ruCampoCorto(cp[1])) + ':</b> ' + ruEsc(v));
    } else if (cp[2] === 'cat') {
      var cz = { normal: ['ok', 'Normal'], limitrofe: ['lim', 'Limítrofe'], anormal: ['alto', 'Anormal'] }[v] || ['gris', v];
      filas.push('<div style="display:grid;grid-template-columns:minmax(120px,1.1fr) 2fr minmax(140px,1.2fr);gap:10px;align-items:center;margin:8px 0"><div><b>' + ruEsc(cp[1]) + '</b></div>' +
        '<div style="display:flex;gap:4px">' + ['ok', 'lim', 'alto'].map(function (z) { return '<i style="flex:1;height:12px;border-radius:6px;background:' + RU_VC[z] + ';opacity:' + (z === cz[0] ? 1 : .18) + '"></i>'; }).join('') + '</div>' +
        '<div style="color:' + RU_VC[cz[0]] + ';font-weight:600">' + ruEsc(cz[1]) + '</div></div>');
    } else if (cp[2] === 'sino') { if (ruSi(v)) extras.push('<span style="color:' + RU_VC.alto + '">●</span> <b>' + ruEsc(cp[1].replace(/[¿?]/g, '')) + ':</b> sí'); }
    else if (String(v).trim()) extras.push('<b>' + ruEsc(ruCampoCorto(cp[1])) + ':</b> ' + ruEsc(v));
  });
  if (!filas.length && !extras.length) return '';
  var elev = ruEscalaElevada(x, edad);
  // v8.37: si la escala tiene puntajes numéricos pero no llegó ninguno (p. ej. BRIEF-2 sin las T de TEAcorrige), no se dice «dentro de lo esperado»
  var sinPuntaje = !elev && def.campos.some(function (cp) { return cp[2] === 'number'; }) && !def.campos.some(function (cp) { return cp[2] === 'number' && ruNum(r[cp[0]]) !== null; });
  var cab = '<div style="display:flex;gap:10px;align-items:center;margin-bottom:4px"><span style="font-size:22px">' + (elev ? '🔴' : sinPuntaje ? '⏳' : '🟢') + '</span><div><b>' +
    (elev ? 'Lo que reporta ' + ruEsc(ruQuien(x)) + ' sale por arriba de lo esperado' : sinPuntaje ? 'Ya contestó ' + ruEsc(ruQuien(x)) + ', pero faltan los puntajes para interpretarla' + (x.Instrumento === 'BRIEF-2' ? ': capture las T de TEAcorrige en el programa del BRIEF-2 (o la T más alta aquí abajo)' : '') : 'Lo que reporta ' + ruEsc(ruQuien(x)) + ' está dentro de lo esperado') + '</b>' +
    '<div class="ru-mini">' + ruEsc((RU_ESCALAS[x.Instrumento] || {}).que || '') + '</div></div></div>';
  var ley = filas.length ? '<div class="ru-mini" style="display:flex;gap:14px;margin-top:6px"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + RU_VC.ok + '"></i> esperado</span><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + RU_VC.lim + '"></i> en el límite</span><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + RU_VC.alto + '"></i> preocupa</span><span>● = donde cae ' + ruEsc(ruPrimerNombre() || 'el paciente') + '</span><span>📘 corte del manual · 🧭 aviso orientativo (no es categoría del manual)</span></div>' : '';
  return '<div style="padding:4px 2px 10px">' + cab + filas.join('') + ley + (extras.length ? '<div class="ru-mini" style="margin-top:8px;line-height:1.6">' + extras.join('<br>') + '</div>' : '') + '</div>';
}
function ruPanorama(c) {
  var I = ruIntegracion(c), n = ruPrimerNombre() || 'el paciente';
  if (!I.conv.length) return '';
  var CTX = [['casa', '🏠', 'Casa'], ['esc', '🏫', 'Escuela'], ['pac', '🧒', n], ['dir', '🎯', 'Prueba directa']];
  var col = { up: RU_VC.alto, eq: RU_VC.lim, ok: RU_VC.ok };
  var frase = function (d) {
    var v = d.veredicto;
    if (/^Coinciden/.test(v)) return 'Casa y escuela ven lo mismo: es la señal más fuerte. Vale la pena seguir esta pista.';
    if (/^Solo en casa/.test(v)) return 'Se ve en casa pero no en la escuela. Pregunte qué cambia entre los dos lugares.';
    if (/^Solo en la escuela/.test(v)) return 'Se ve en la escuela pero no en casa. Piense en exigencia académica o el grupo.';
    if (/falta la versión de la escuela/.test(v)) return 'En casa sale alto; falta la mirada de la escuela para confirmarlo.';
    if (/falta la versión de casa/.test(v)) return 'En la escuela sale alto; falta la mirada de casa para confirmarlo.';
    if (/Solo lo reporta el paciente/.test(v)) return n + ' lo vive por dentro aunque los adultos no lo noten. Escúchelo con calma.';
    if (/prueba directa/.test(v)) return 'La prueba lo muestra aunque los informantes no lo reporten.';
    if (/^Sin elevación/.test(v)) return 'Nadie lo reporta como problema. Es un área de fortaleza o sin preocupación.';
    return v;
  };
  var tarjetas = I.conv.map(function (d) {
    var puntos = CTX.map(function (k) {
      var L = d[k[0]]; if (!L.length) return '<div class="ru-mini" style="opacity:.55">' + k[1] + ' ' + ruEsc(k[2]) + ': <i>sin dato</i></div>';
      var alto = L.some(function (z) { return z.alto; });
      return '<div class="ru-mini">' + k[1] + ' ' + ruEsc(k[2]) + ': <b style="color:' + (alto ? RU_VC.alto : RU_VC.ok) + '">' + (alto ? 'alto' : 'esperado') + '</b> <span style="opacity:.7">(' + ruEsc(L.map(function (z) { return z.n; }).join(', ')) + ')</span></div>';
    }).join('');
    return '<div class="ru-card" style="border-left:6px solid ' + (col[d.nivel] || RU_VC.gris) + ';margin:0"><div style="font-weight:700;margin-bottom:4px">' + ruEsc(d.t) + '</div>' + puntos +
      '<div style="margin-top:6px">' + ruEsc(frase(d)) + '</div></div>';
  }).join('');
  var altos = I.conv.filter(function (d) { return d.nivel === 'up'; }).length, dud = I.conv.filter(function (d) { return d.nivel === 'eq'; }).length, bien = I.conv.filter(function (d) { return d.nivel === 'ok'; }).length;
  var cont = function (num, txt, co) { return '<div style="flex:1;min-width:120px;text-align:center;padding:10px;border-radius:10px;background:' + co + '22"><div style="font-size:26px;font-weight:700;color:' + co + '">' + num + '</div><div class="ru-mini">' + txt + '</div></div>'; };
  return '<div class="ru-sec"><h4><span>¿Qué nos dicen los cuestionarios de ' + ruEsc(n) + '?</span></h4><div class="ru-body">' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">' + cont(altos, 'áreas que preocupan', RU_VC.alto) + cont(dud, 'áreas por aclarar', RU_VC.lim) + cont(bien, 'áreas sin preocupación', RU_VC.ok) + '</div>' +
    '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px">' + tarjetas + '</div>' +
    '<p class="ru-mini" style="margin-top:10px">Cómo leerlo: una sola escala alta no es un diagnóstico; lo que pesa es que <b>dos personas en dos lugares</b> vean lo mismo. Las escalas orientan la evaluación; las pruebas directas y la entrevista la confirman.</p></div></div>';
}

function ruOnEscala(el) {
  var i = Number(el.getAttribute('data-e')), x = RU.caso.Escalas[i]; if (!x) return;
  var k = el.getAttribute('data-ek'), r = el.getAttribute('data-er');
  if (k) {
    x[k] = el.value;
    if (k === 'FechaEnvio' && el.value && !x.FechaLimite) { x.FechaLimite = addDias(el.value, 7); }
    if (k === 'Estado' && el.value === 'DEVUELTA' && !x.FechaDevolucion) x.FechaDevolucion = ruHoy();
    if (k === 'Estado' && el.value === 'ENVIADA' && !x.FechaEnvio) { x.FechaEnvio = ruHoy(); x.FechaLimite = x.FechaLimite || addDias(ruHoy(), 7); }
    if (k === 'Tanda') x.Tanda = Number(el.value);
  }
  if (r) {
    x.Resultado = x.Resultado || {}; x.Resultado[r] = el.value;
    if (el.value !== '' && (x.Estado === 'DEVUELTA' || x.Estado === 'ENVIADA' || x.Estado === 'PENDIENTE')) {
      x.Estado = 'CALIFICADA'; if (!x.FechaDevolucion) x.FechaDevolucion = ruHoy();
      var selE = document.querySelector('[data-e="' + i + '"][data-ek="Estado"]'); if (selE) selE.value = 'CALIFICADA';
    }
  }
  ruSucio();
  if ((el.tagName === 'SELECT' && !r) || k === 'FechaEnvio') { clearTimeout(RU._escT); RU._escT = setTimeout(function () { var y = window.scrollY; ruPintarTab(); window.scrollTo(0, y); }, 900); }
}
/* v8.23 · Panel de tandas: qué se entregó, qué toca y qué falta antes de interpretar */
function ruPanelTandas(c) {
  var L = c.Escalas || [], hoy = ruHoy(), vuelta = function (x) { return x.Estado === 'DEVUELTA' || x.Estado === 'CALIFICADA'; };
  var est = function (x) { return x.Estado === 'NO_APLICA' ? 'no aplica' : vuelta(x) ? (x.Estado === 'CALIFICADA' ? (x.PorConfirmar ? 'contestada · por confirmar' : 'calificada') : 'devuelta') : x.Estado === 'ENVIADA' ? (x.FechaLimite && x.FechaLimite < hoy ? 'vencida' : 'entregada') : (x.FechaPlan ? 'por entregar ' + x.FechaPlan : 'por entregar'); };
  var chip = function (x) {
    var s = est(x), i = L.indexOf(x), v = ruPelEnvio(x), link = ruPelCandidatos(x).length && x.Estado !== 'NO_APLICA';
    if (v && v.estado !== 'CANCELADO' && !vuelta(x)) s += ' · ' + (RU_PEL_EST[v.estado] || v.estado);
    return '<span class="ru-chip ' + (/devuelta|calificada|por confirmar/.test(s) ? 'ok' : /vencida/.test(s) ? 'up' : '') + '" style="margin:2px' + (link ? ';cursor:pointer;text-decoration:underline dotted' : '') + '"' +
      (link ? ' title="Mandar o abrir el link de esta escala" onclick="ruPelAbrir([' + i + '])"' : '') + '>' + (link ? '📲 ' : '') + ruEsc(x.Instrumento) + ' · ' + ruEsc(x.Informante) + ' · ' + ruEsc(s) + '</span>';
  };
  var filas = RU_TANDAS.map(function (t) {
    var X = L.filter(function (x) { return ruTandaEsc(x) === t[0]; }); if (!X.length) return '';
    if (!ruTandaVisible(c, t[0])) return '<tr><td style="vertical-align:top;width:30%"><b>' + ruEsc(t[1]) + '</b><br><span class="ru-mini">' + X.length + ' escala(s)</span></td><td class="ru-mini">' + ruEsc(ruTandaCandado(c, t[0])) + '</td></tr>';
    var porEntregar = X.filter(function (x) { return x.Estado === 'PENDIENTE'; }).length;
    var listos = X.filter(vuelta).length, activos = X.filter(function (x) { return x.Estado !== 'NO_APLICA'; }).length;
    return '<tr><td style="vertical-align:top;width:30%"><b>' + ruEsc(t[1]) + '</b><br><span class="ru-mini">' + ruEsc(t[2]) + ' · ' + listos + ' de ' + activos + ' de vuelta</span>' +
      (porEntregar && t[0] !== 0 ? '<br><button class="ru-btn sm" style="margin-top:4px" onclick="ruEntregarTanda(' + t[0] + ')">📤 Entregar ' + (t[0] === 3 ? 'las elegidas' : 'ahora') + ' (' + porEntregar + ')</button>' : '') +
      (t[0] !== 0 && X.some(function (x) { return ruPelCandidatos(x).length && x.Estado !== 'NO_APLICA' && !vuelta(x); }) ? '<br><button class="ru-btn sm pri" style="margin-top:4px" onclick="ruPelAbrir([' + X.map(function (x) { return L.indexOf(x); }).join(',') + '], ' + t[0] + ')">📲 Links en línea</button>' : '') +
      '</td><td>' + X.map(chip).join(' ') + '</td></tr>';
  }).join('');
  var faltan = L.filter(function (x) { var t = ruTandaEsc(x); return (t === 1 || t === 2) && ruTandaVisible(c, t) && x.Estado !== 'NO_APLICA' && !vuelta(x); });
  var envs = L.filter(function (x) { return x.FechaEnvio; }).map(function (x) { return x.FechaEnvio; }).sort();
  var fin = L.filter(function (x) { return x.FechaDevolucion; }).map(function (x) { return x.FechaDevolucion; }).sort();
  var ventana = envs.length ? ruDiasEntre(envs[0], faltan.length ? hoy : (fin[fin.length - 1] || hoy)) : 0;
  var avisos = [];
  avisos.push(faltan.length ? '<b>Antes de terminar WISC y NEUROPSI faltan ' + faltan.length + ':</b> ' + faltan.map(function (x) { return ruEsc(x.Instrumento) + ' (' + ruEsc(x.Informante) + ')'; }).join(', ') + '.' : '<b>Tandas 1 y 2 completas:</b> ya puedes interpretar junto con WISC y NEUROPSI y decidir si hace falta algo de la tanda 3.');
  if (ventana > 21) avisos.push('Ya van ' + ventana + ' días desde la primera entrega: los cuestionarios preguntan por un periodo; si se estiran más de tres semanas ya no describen el mismo momento del niño.');
  avisos.push('Que todos los cuestionarios de padres los conteste la misma persona, y que terminen antes de compartirles impresiones. Al interpretar, da peso a lo que coincide en dos instrumentos o dos contextos; una sola escala alta no abre una hipótesis.');
  if (RU_PEL && !RU_PEL.cargando && !RU_PEL.falta && RU_PEL.enlaces) avisos.unshift(RU_PEL.enlaces.length ? '<b>📲 Links en línea:</b> toque una escala marcada con 📲, o «Links en línea» de la tanda, para mandarla por WhatsApp a papás o maestro, copiar el mensaje o llenarla aquí. Al contestarla se marca sola como devuelta.' : '<b>📲 Links en línea:</b> aún no hay links de pruebas; agréguelos en «Pruebas del paciente → ⚙️ Mis links de pruebas».');
  return '<div class="ru-sec"><h4><span>Orden de entrega</span></h4><div class="ru-body"><table class="ru-tandas">' + filas + '</table>' +
    '<p class="ru-mini" style="margin-top:8px">' + avisos.join('<br>') + '</p></div></div>';
}
function ruDiasEntre(a, b) { var d1 = new Date(a + 'T12:00:00'), d2 = new Date(b + 'T12:00:00'); return Math.round((d2 - d1) / 86400000); }
function ruEntregarTanda(t) {
  var hoy = ruHoy(), X = (RU.caso.Escalas || []).filter(function (x) { return ruTandaEsc(x) === t && x.Estado === 'PENDIENTE'; });
  if (!X.length) return;
  if (t === 3 && !confirm('La tanda 3 es solo por sospecha. ¿Entregar ahora las ' + X.length + ' escala(s)? (Si alguna no hace falta, márcala «No aplica» antes.)')) return;
  X.forEach(function (x) { x.Estado = 'ENVIADA'; x.FechaEnvio = hoy; x.FechaLimite = addDias(hoy, 7); x.FechaPlan = ''; });
  RU.dirty = true; ruGuardarEscalas(function () { ruPintarCaso(); });
  ruToast(X.length + ' escala(s) entregada(s)', 'success');
}
function ruGenerarPaquete() {
  var c = RU.caso; c.Escalas = c.Escalas || [];
  var hoy = ruHoy(), n = 0;
  ruEscalasSugeridas(c).forEach(function (s) {
    var ya = c.Escalas.some(function (x) { return x.Instrumento === s.Instrumento && x.Informante === s.Informante; });
    if (ya) return;
    // v8.23: solo la tanda 1 se entrega hoy; la 2 queda programada a una semana; la 3 espera a WISC y NEUROPSI
    var t = s.Tanda, x = { Instrumento: s.Instrumento, Informante: s.Informante, Paquete: s.Paquete, Tanda: t, Resultado: {}, Notas: s.porque, FechaEnvio: '', FechaLimite: '', FechaPlan: '' };
    if (t === 1) { x.Estado = 'ENVIADA'; x.FechaEnvio = hoy; x.FechaLimite = addDias(hoy, 7); }
    else if (t === 2) { x.Estado = 'PENDIENTE'; x.FechaPlan = addDias(hoy, 7); }
    else x.Estado = 'PENDIENTE';
    c.Escalas.push(x); n++;
  });
  ruToast(n ? n + ' escala(s) agregada(s)' : 'El paquete ya estaba registrado', n ? 'success' : 'info');
  if (n) { RU.tab = 'ESC'; RU.dirty = true; ruGuardarEscalas(function () { ruPintarCaso(); }); }
}
function ruAgregarEscala() {
  ruModal('<h3>Agregar escala</h3><div class="ru-form"><div class="ru-f"><label>Instrumento</label><select class="ru-in" id="ru-ae-i" onchange="var f=ruFichaDe(this.value);document.getElementById(\'ru-ae-d\').textContent=f?f.corto+\' · \'+f.edad:\'\'">' + Object.keys(RU_ESCALAS).map(function (k) { return '<option>' + ruEsc(k) + '</option>'; }).join('') + '</select></div>' +
    '<div class="ru-f"><label>Informante</label><select class="ru-in" id="ru-ae-f">' + RU_INFORMANTES.map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select></div></div>' +
    '<div class="ru-f" style="margin-top:8px"><label>¿Para qué la agrega? <span style="color:#d64545">*</span></label><input class="ru-in" id="ru-ae-p" placeholder="Qué pregunta responde que las demás no (ej.: descartar TEA porque la SRS-2 salió dudosa)"></div>' +
    '<p class="ru-mini" id="ru-ae-d" style="margin-top:8px">' + ruEsc((ruFichaDe(Object.keys(RU_ESCALAS)[0]) || {}).corto || '') + '</p>' +
    '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px"><button class="ru-btn" onclick="ruCerrarModal()">Cancelar</button><button class="ru-btn pri" onclick="ruConfirmarEscala()">Agregar</button></div>');
}
function ruConfirmarEscala() {
  var c = RU.caso, hoy = ruHoy(); c.Escalas = c.Escalas || [];
  var instA = document.getElementById('ru-ae-i').value, infA = document.getElementById('ru-ae-f').value;
  var para = (document.getElementById('ru-ae-p').value || '').trim();
  if (para.length < 8) { ruToast('Escriba para qué agrega esta escala (qué decisión le ayuda a tomar)', 'info'); document.getElementById('ru-ae-p').focus(); return; }
  c.Escalas.push({ Instrumento: instA, Informante: infA, Paquete: 'manual', Tanda: infA === 'Aplicación directa' ? 0 : 3, Estado: 'ENVIADA', FechaEnvio: hoy, FechaLimite: addDias(hoy, 7), Resultado: {}, Notas: 'Para qué: ' + para });
  ruCerrarModal(); RU.dirty = true; ruGuardarEscalas(function () { ruPintarCaso(); });
}
function ruQuitarEscala(i) { if (!confirm('¿Quitar esta escala del caso?')) return; RU.caso.Escalas.splice(i, 1); RU.dirty = true; ruGuardarEscalas(function () { ruPintarCaso(); }); }
function ruGuardarEscalas(cb, silencioso) {
  var e = ruEdad(RU.caso);
  (RU.caso.Escalas || []).forEach(function (x) { x.Elevada = (x.Estado === 'CALIFICADA' || x.Estado === 'DEVUELTA') ? (ruEscalaElevada(x, e) ? 'SI' : 'NO') : ''; });
  RU.busy = true; ruMarcarGuardado('Guardando…');
  ruApi('ruta_guardarEscalas', [RU.caso.CasoID, RU.caso.Escalas || []], function () {
    RU.busy = false; RU.dirty = false; ruMarcarGuardado(); if (!silencioso && !cb) ruToast('Escalas guardadas'); cb && cb();
  }, function () { RU.busy = false; ruMarcarGuardado('⚠ No se pudo guardar'); });
}
function ruEnlaceDe(i) {
  var x = RU.caso.Escalas[i], def = RU_ESCALAS[x.Instrumento] || {}, src = ruCfg(def.fuente);
  var txt = src.Url + '\nID del paciente: ' + RU.caso.PatientID + '\nPaciente: ' + RU.caso.NombrePaciente;
  if (def.fuente === 'PS2' && src.Url) {
    // El Perfil Sensorial acepta el ID y el nombre en el enlace y los deja bloqueados
    var doc = /maestr|docen|profe/i.test(x.Informante || '');
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=' + (doc ? 'docentes&forma=escolar&inf=Docente' : 'padres&forma=nino') + '&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'AMASA' && src.Url) {
    // v8.10: AMAS-A en modo paciente (contesta y solo ve «Gracias»)
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=paciente&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'SDQ' && src.Url) {
    // v8.14: SDQ con la forma del informante (padres, maestro o adolescente); quien contesta solo ve «Gracias»
    var mS = /maestr|docen|profe/i.test(x.Informante || '') ? 'docente' : /auto/i.test(x.Informante || '') ? 'paciente' : 'padres';
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=' + mS + '&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'SNAP' && src.Url) {
    // v8.17: SNAP-IV · padres o maestro; quien contesta solo ve «Gracias»
    var mS = /maestr|docente|escuela|educador/i.test(x.Informante || '') ? 'docente' : 'padres';
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=' + mS + '&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'DSM1' && src.Url) {
    // v8.16: DSM-5-TR nivel 1 · padres o autoinforme del adolescente; quien contesta solo ve «Gracias»
    var mD = /auto|adolesc|paciente/i.test(x.Informante || '') ? 'paciente' : 'padres';
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=' + mD + '&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'SCQ' && src.Url) {
    // v8.12: SCQ en modo padres (contestan y solo ven «Gracias»)
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=padres&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'CDI' && src.Url) {
    // v8.20: CDI versión 2 · el niño contesta y solo ve «Gracias»
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=paciente&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'BRIEF2' && src.Url) {
    // v8.28: BRIEF-2 · Familia o Escuela según el informante; quien contesta solo ve «Gracias»
    if (/auto/i.test(x.Informante || '')) { ruToast('El programa no trae la forma de autoinforme: aplícala en papel y captura las T a mano'); return; }
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=paciente&forma=' + (/maestr|docen|profe|escuela/i.test(x.Informante || '') ? 'escuela' : 'familia') + '&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'CONNERS' && src.Url) {
    // v8.27: Conners · forma según el informante (abreviada salvo que el resultado diga «larga»)
    var mae = /maestr/i.test(x.Informante || ''), lar = /larga/i.test((x.Resultado || {}).forma || '');
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=paciente&forma=' + (lar ? 'larga_' : 'abrev_') + (mae ? 'maestro' : 'padres') + '&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'SCARED' && src.Url) {
    // v8.26: SCARED · padres o niño según el informante; contestan y solo ven «Gracias»
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=paciente&inf=' + (/auto/i.test(x.Informante || '') ? 'nino' : 'padres') + '&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if ((def.fuente === 'BANFE2' || def.fuente === 'BANPE' || def.fuente === 'STROOP') && src.Url) {
    // v8.21: BANPE · solo para el psicólogo; abre con el ID y trae fecha de nacimiento y sexo del Ingreso
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'CMASR' && src.Url) {
    // v8.11: CMASR-2 en modo niño (contesta y solo ve «Gracias»)
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=paciente&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'SRS2' && src.Url) {
    // v8.9: la SRS-2 abre con el ID y el nombre puestos; quien contesta no ve resultados
    var docS = /maestr|docen|profe/i.test(x.Informante || '');
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=' + (docS ? 'docente' : 'padres') + '&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  if (def.fuente === 'VINELAND' && src.Url) {
    // v8.8: el Vineland-3 abre con el ID y el nombre bloqueados; sin firma solo puede empezar un cuestionario nuevo
    var docV = /maestr|docen|profe/i.test(x.Informante || '');
    txt = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'modo=' + (docV ? 'docente' : 'padres') + '&id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '');
  }
  return txt;
}
function ruCopiarEnlace(i) {
  var txt = ruEnlaceDe(i); if (!txt) return;
  if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { ruToast('Enlace copiado (incluye el ID del paciente)'); });
  else prompt('Copia el enlace:', txt);
}

/* --- Traer resultados de los programas de Drive --- */
function ruImportarEscala(i) {
  var x = RU.caso.Escalas[i], def = RU_ESCALAS[x.Instrumento] || {};
  ruModal('<h3>Buscando ' + ruEsc(x.Instrumento) + ' de ' + ruEsc(RU.caso.NombrePaciente) + '…</h3><p class="ru-mini">Leyendo tu hoja de cálculo.</p>');
  ruApi('ruta_buscarEnFuente', [def.fuente, RU.caso.PatientID, RU.caso.NombrePaciente], function (res) {
    var regs = res.registros || []; RU._imp = { i: i, regs: regs };
    if (!regs.length) { ruModal('<h3>Sin registros</h3><p>No encontré a este paciente en <b>' + ruEsc(res.nombre) + '</b> (ni por ID ' + ruEsc(RU.caso.PatientID) + ' ni por nombre). Revisa que el informante haya escrito el ID del paciente.</p><div style="text-align:right;margin-top:12px"><button class="ru-btn" onclick="ruCerrarModal()">Cerrar</button></div>'); return; }
    ruModal('<h3>' + ruEsc(res.nombre) + ': ' + regs.length + ' registro(s)</h3>' + regs.slice().reverse().map(function (r, j) {
      var idx = regs.length - 1 - j, keys = Object.keys(r.datos);
      return '<div class="ru-sec"><h4><span>Hoja «' + ruEsc(r.hoja) + '», fila ' + r.fila + (r.porNombre ? ' · <span class="ru-chip eq">coincide por nombre: verifícalo</span>' : '') + '</span><button class="ru-btn sm pri" onclick="ruAplicarImport(' + idx + ')">Usar este</button></h4>' +
        '<div class="ru-body" style="max-height:220px;overflow:auto"><div class="ru-kv">' + keys.slice(0, 80).map(function (k) { return '<b>' + ruEsc(k) + '</b><span>' + ruEsc(String(r.datos[k]).substring(0, 160)) + '</span>'; }).join('') + '</div></div></div>';
    }).join('') + '<div style="text-align:right"><button class="ru-btn" onclick="ruCerrarModal()">Cancelar</button></div>');
  }, function () { ruCerrarModal(); });
}
function ruNormK(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
function ruNumTxt(v) { var m = String(v).match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : null; }
function ruMapearImport(inst, datos) {
  var R = {}, keys = Object.keys(datos), fecha = '';
  keys.forEach(function (k) { if (!fecha && /fecha/i.test(k) && /\d{4}-\d{2}-\d{2}/.test(String(datos[k]))) fecha = String(datos[k]).match(/\d{4}-\d{2}-\d{2}/)[0]; });
  function buscar(re) { var k = keys.filter(function (x) { return re.test(ruNormK(x)); })[0]; return k ? datos[k] : null; }
  if (inst === 'SRS-2') {
    var t = buscar(/^total t$/); if (t !== null) R.t = ruNumTxt(t);
    var sal = buscar(/^ruta alertas$/), slec = buscar(/^ruta lectura$/);
    if (sal !== null && String(sal).trim()) R.alertas = String(sal).substring(0, 400);
    if (slec !== null) R.lectura = String(slec).substring(0, 600);
  }
  if (inst === 'Vineland-3') {
    var a = buscar(/^abc estandar$/); if (a !== null) R.abc = ruNumTxt(a);
    // v8.8: columnas legibles del Vineland-3 (versión nov 2026)
    var d70 = buscar(/^ruta dominios 70$/), val = buscar(/^ruta alertas$/), vlec = buscar(/^ruta lectura$/);
    if (d70 !== null && String(d70).trim()) R.dom70 = String(d70);
    if (val !== null && String(val).trim()) R.alertas = String(val).substring(0, 400);
    if (vlec !== null) R.lectura = String(vlec).substring(0, 600);
  }
  if (inst === 'BRIEF-2') {
    var ts = keys.filter(function (k) { return /^t /i.test(k) && ruNumTxt(datos[k]) !== null; });
    if (ts.length) { R.tmax = Math.max.apply(null, ts.map(function (k) { return ruNumTxt(datos[k]); })); R.indices = ts.filter(function (k) { return ruNumTxt(datos[k]) >= 65; }).map(function (k) { return k.replace(/^T /, '').replace(/\(.*\)/, '').trim(); }).join(', '); }
    // v8.28: programa BRIEF-2 nuevo (Forma, T <escala>, Ruta_*)
    var bal = buscar(/^ruta alertas$/), blec = buscar(/^ruta lectura$/), bfo = buscar(/^forma$/);
    if (bfo !== null) R.forma = String(bfo);
    if (bal !== null && String(bal).trim()) R.alertas = String(bal).substring(0, 400);
    if (blec !== null) R.lectura = String(blec).substring(0, 600);
  }
  if (inst === 'Perfil Sensorial 2') {
    // v8.3: el Perfil Sensorial (versión nov 2026) ya trae columnas legibles para la ruta
    var el = buscar(/^ruta elevados$/), b4 = buscar(/^ruta b4$/), lec = buscar(/^ruta lectura$/);
    if (el !== null) { R.mucho = String(el); if (b4 !== null) R.b4 = String(b4); if (lec !== null) R.lectura = String(lec).substring(0, 600); }
    else {
      var m = keys.filter(function (k) { return /^cat_/i.test(k) && /mucho m/i.test(String(datos[k])); }).map(function (k) { return k.replace(/^cat_/i, ''); });
      if (m.length) R.mucho = m.join(', ');
    }
  }
  if (inst === 'Vanderbilt') {
    // v8.34: programa Vanderbilt (columnas «INA (ítems 2-3)», «HIP …», «ODD …», «TC …», «AD …», «Cribado TDAH», «Presentación»)
    var VM = { ina: 'ina', hip: 'hip', odd: 'odd', tc: 'tc', ad: 'ad' };
    keys.forEach(function (k) { var mm = ruNormK(k).match(/^(ina|hip|odd|tc|ad) items 2 3$/), v = ruNumTxt(datos[k]); if (mm && v !== null) R[VM[mm[1]]] = v; });
    var vcr = buscar(/^cribado tdah$/), vpr = buscar(/^presentacion$/), vre = buscar(/^problemas rendimiento$/);
    if (vcr !== null) R.cribado = String(vcr); if (vpr !== null && String(vpr).trim()) R.presentacion = String(vpr); if (vre !== null && String(vre).trim()) R.rend = String(vre);
  }
  if (inst === 'CBCL') {
    keys.forEach(function (k) {
      var n = ruNormK(k), v = ruNumTxt(datos[k]); if (v === null || !/(^| )t( |$)|^t |_t$| t$/.test(n)) return;
      if (/atenc/.test(n)) R.t_aten = v; else if (/ansied|depres/.test(n)) R.t_ansdep = v; else if (/social/.test(n)) R.t_social = v; else if (/internal/.test(n)) R.t_int = v; else if (/external/.test(n)) R.t_ext = v;
      else if (/retraim/.test(n)) R.t_ret = v; else if (/pensam/.test(n)) R.t_pens = v; else if (/agresiv/.test(n)) R.t_agr = v;
    });
    // v8.34: el programa CBCL guarda las T como T_I … T_VIII, T_INT, T_EXT, T_TOT (síndromes de Achenbach 4-18)
    var ROM = { i: 't_ret', iii: 't_ansdep', iv: 't_social', v: 't_pens', vi: 't_aten', viii: 't_agr', int: 't_int', ext: 't_ext' };
    keys.forEach(function (k) {
      var mm = String(k).trim().match(/^t[\s_]+(i|ii|iii|iv|v|vi|vii|viii|int|ext|tot)$/i), v = ruNumTxt(datos[k]);
      if (mm && v !== null && ROM[mm[1].toLowerCase()] && R[ROM[mm[1].toLowerCase()]] === undefined) R[ROM[mm[1].toLowerCase()]] = v;
    });
    // v8.4: columnas legibles del CBCL (versión nov 2026)
    var cal = buscar(/^ruta alertas$/), clec = buscar(/^ruta lectura$/);
    if (cal !== null && !/^ninguna$/i.test(String(cal).trim())) R.alertas = String(cal);
    if (clec !== null) R.lectura = String(clec).substring(0, 600);
  }
  if (inst === 'AMAS-A' && buscar(/^t tot$/) !== null) {
    // v8.10: programa AMAS-A (columnas T_TOT, Cat_TOT y Ruta_*)
    R.t = ruNumTxt(buscar(/^t tot$/));
    var ct = String(buscar(/^cat tot$/) || '');
    R.clinico = /clinica|extrema/i.test(ruNormK(ct)) ? 'si' : 'no';
    var aal = buscar(/^ruta alertas$/), alec = buscar(/^ruta lectura$/);
    if (aal !== null && String(aal).trim()) R.alertas = String(aal).substring(0, 400);
    if (alec !== null) R.lectura = String(alec).substring(0, 600);
  } else if (inst === 'SDQ' && buscar(/^cat tot$/) !== null) {
    // v8.14: programa SDQ (bandas originales normal/limitrofe/anormal y Ruta_*)
    [['hiper', /^cat hip$/], ['emo', /^cat emo$/], ['cond', /^cat con$/], ['pares', /^cat par$/], ['total', /^cat tot$/], ['prosocial', /^cat pro$/], ['impacto', /^cat imp$/]].forEach(function (p) {
      var v = buscar(p[1]); if (v !== null && String(v).trim()) R[p[0]] = String(v).trim();
    });
    var dal = buscar(/^ruta alertas$/), dlec = buscar(/^ruta lectura$/);
    if (dal !== null && String(dal).trim()) R.alertas = String(dal).substring(0, 400);
    if (dlec !== null) R.lectura = String(dlec).substring(0, 600);
  } else if (inst === 'SNAP-IV' && buscar(/^sint ina$/) !== null) {
    // v8.17: programa SNAP-IV (Sint_INA / Sint_HI = síntomas en «bastante» o «mucho»)
    var si = parseInt(buscar(/^sint ina$/), 10), sh = parseInt(buscar(/^sint hi$/), 10);
    if (!isNaN(si)) R.inat = si; if (!isNaN(sh)) R.hi = sh;
    var pia = parseFloat(String(buscar(/^prom ina$/) || '').replace(',', '.')), pha = parseFloat(String(buscar(/^prom hi$/) || '').replace(',', '.'));   // v8.34
    if (!isNaN(pia)) R.p_inat = pia; if (!isNaN(pha)) R.p_hi = pha;
  } else if (inst === 'DSM-5 Nivel 1' && buscar(/^dominios elevados$/) !== null) {
    // v8.16: programa DSM-5-TR nivel 1 (Dominios_Elevados, Alerta_Riesgo y Ruta_*)
    R.dominios = String(buscar(/^dominios elevados$/) || '').substring(0, 400);
    R.riesgo = String(buscar(/^alerta riesgo$/) || '').trim() ? 'si' : 'no';
    var nal = buscar(/^ruta alertas$/), nlec = buscar(/^ruta lectura$/);
    if (nal !== null && String(nal).trim()) R.alertas = String(nal).substring(0, 400);
    if (nlec !== null) R.lectura = String(nlec).substring(0, 600);
  } else if (inst === 'SCQ' && buscar(/^total$/) !== null) {
    // v8.12: programa SCQ (Total, Positivo y Ruta_*)
    R.total = ruNumTxt(buscar(/^total$/));
    var qal = buscar(/^ruta alertas$/), qlec = buscar(/^ruta lectura$/);
    if (qal !== null && String(qal).trim()) R.alertas = String(qal).substring(0, 400);
    if (qlec !== null) R.lectura = String(qlec).substring(0, 600);
  } else if (inst === 'CMAS-R' && buscar(/^t tot$/) !== null) {
    // v8.11: programa CMASR-2 (columnas T_TOT, Cat_TOT, Validez y Ruta_*)
    R.t = ruNumTxt(String(buscar(/^t tot$/)).replace(/[≥≤]/g, ''));
    var cc = String(buscar(/^cat tot$/) || '');
    R.clinico = /problemat/i.test(ruNormK(cc)) ? 'si' : 'no';
    var cal2 = buscar(/^ruta alertas$/), clec2 = buscar(/^ruta lectura$/);
    if (cal2 !== null && String(cal2).trim()) R.alertas = String(cal2).substring(0, 400);
    if (clec2 !== null) R.lectura = String(clec2).substring(0, 600);
  } else if (inst === 'CDI' && buscar(/^pd total$/) !== null && buscar(/^nivel total$/) !== null) {
    // v8.20: programa CDI versión 2 (PD_Total, PC_Total, Nivel_Total, Alerta_Riesgo, Elevada y Ruta_*)
    R.pd = ruNumTxt(buscar(/^pd total$/));
    var dpc = buscar(/^pc total$/); if (dpc !== null && String(dpc).trim() !== '') R.pc = ruNumTxt(dpc);
    R.nivel = String(buscar(/^nivel total$/) || '');
    R.riesgo = String(buscar(/^alerta riesgo$/) || '').trim() ? 'si' : 'no';
    R.clinico = /^s/i.test(String(buscar(/^elevada$/) || '')) ? 'si' : 'no';
    var dal2 = buscar(/^ruta alertas$/), dlec2 = buscar(/^ruta lectura$/);
    if (dal2 !== null && String(dal2).trim()) R.alertas = String(dal2).substring(0, 400);
    if (dlec2 !== null) R.lectura = String(dlec2).substring(0, 600);
  } else if (inst === 'BANFE-2' && buscar(/^norm tot$/) !== null) {
    // v8.22: programa BANFE-2 (Norm_OM, Norm_PA, Norm_DL, Norm_TOT, Totales_Bajos y Ruta_*)
    [['om', 'om'], ['pa', 'pa'], ['dl', 'dl'], ['tot', 'tot']].forEach(function (p) { var v = buscar(new RegExp('^norm ' + p[0] + '$')); if (v !== null && String(v).trim() !== '') R[p[1]] = ruNumTxt(v); });
    R.bajos = String(buscar(/^totales bajos$/) || '').substring(0, 400);
    var fal = buscar(/^ruta alertas$/), flec = buscar(/^ruta lectura$/);
    if (fal !== null && String(fal).trim()) R.alertas = String(fal).substring(0, 400);
    if (flec !== null) R.lectura = String(flec).substring(0, 600);
  } else if (inst === 'BANPE' && buscar(/^norm inhibicion$/) !== null) {
    // v8.21: programa BANPE (Norm_<área>, Clase_<área>, Areas_Bajas y Ruta_*)
    var nb = function (a) { var v = buscar(new RegExp('^norm ' + a + '$')); return v === null || String(v).trim() === '' ? null : ruNumTxt(v); };
    var bajo = function (a) { var v = nb(a); return v !== null && v <= 84; };
    var arsB = ['orientacion', 'atencion', 'memoria', 'comprension', 'expresion', 'articulacion', 'motora', 'academicas', 'inhibicion', 'mtrabajo', 'flexibilidad', 'planeacion', 'abstraccion', 'teoria mente', 'riesgo', 'emociones'];
    var calB = arsB.filter(function (a) { return nb(a) !== null; }), bajB = calB.filter(bajo);
    R.bajas = String(buscar(/^areas bajas$/) || '').substring(0, 400);
    R.sev = calB.some(function (a) { return nb(a) <= 69; }) ? 'si' : 'no';
    R.control = ['inhibicion', 'atencion', 'mtrabajo', 'flexibilidad', 'planeacion'].some(bajo) ? 'si' : 'no';
    R.lenmot = ['comprension', 'expresion', 'articulacion', 'motora'].some(bajo) ? 'si' : 'no';
    R.global = calB.length >= 12 && bajB.length >= 8 ? 'si' : 'no';
    var bal = buscar(/^ruta alertas$/), blec = buscar(/^ruta lectura$/);
    if (bal !== null && String(bal).trim()) R.alertas = String(bal).substring(0, 400);
    if (blec !== null) R.lectura = String(blec).substring(0, 600);
  } else if (inst === 'Conners' && buscar(/^forma$/) !== null) {
    // v8.27: programa Conners (Forma, Total, Sospecha, Sintomas_*, Ruta_*)
    R.forma = String(buscar(/^forma$/) || ''); R.total = ruNumTxt(buscar(/^total$/));
    R.sospecha = /^s[ií]/i.test(String(buscar(/^sospecha$/) || '')) && !/larga/.test(R.forma) ? 'si' : 'no';
    [['sintomas inatencion', 'ina'], ['sintomas hiperactividad', 'hi'], ['sintomas oposicionista', 'tnd']].forEach(function (p) { var v = buscar(new RegExp('^' + p[0] + '$')); if (v !== null && String(v).trim() !== '') R[p[1]] = ruNumTxt(v); });
    var cal = buscar(/^ruta alertas$/), clec = buscar(/^ruta lectura$/);
    if (cal !== null && String(cal).trim()) R.alertas = String(cal).substring(0, 400);
    if (clec !== null) R.lectura = String(clec).substring(0, 600);
  } else if (inst === 'SCARED' && buscar(/^pd panico$/) !== null) {
    // v8.26: programa SCARED (Total, PD_<subescala>, Ruta_*)
    R.total = ruNumTxt(buscar(/^total$/));
    [['panico', 'panico'], ['gad', 'gad'], ['separacion', 'separacion'], ['social', 'social'], ['escolar', 'escolar']].forEach(function (p) { var v = buscar(new RegExp('^pd ' + p[0] + '$')); if (v !== null) R[p[1]] = ruNumTxt(v); });
    var sal = buscar(/^ruta alertas$/), slec = buscar(/^ruta lectura$/);
    if (sal !== null && String(sal).trim()) R.alertas = String(sal).substring(0, 400);
    if (slec !== null) R.lectura = String(slec).substring(0, 600);
  } else if (inst === 'Stroop' && buscar(/^t int$/) !== null) {
    // v8.26: programa Stroop (T_P, T_C, T_PC, T_INT, Ruta_*)
    [['p', 'tP'], ['c', 'tC'], ['pc', 'tPC'], ['int', 'tINT']].forEach(function (p) { var v = buscar(new RegExp('^t ' + p[0] + '$')); if (v !== null) R[p[1]] = ruNumTxt(v); });
    var tal = buscar(/^ruta alertas$/), tlec = buscar(/^ruta lectura$/);
    if (tal !== null && String(tal).trim()) R.alertas = String(tal).substring(0, 400);
    if (tlec !== null) R.lectura = String(tlec).substring(0, 600);
  } else if (['LSB-50', 'CDI', 'CMAS-R', 'AMAS-A'].indexOf(inst) !== -1) {
    var tot = buscar(/total/); if (tot !== null) { if (inst === 'CDI') R.pd = ruNumTxt(tot); else R.t = ruNumTxt(tot); }
    if (keys.some(function (k) { return /clinic/i.test(ruNormK(datos[k])); })) R.clinico = 'si';
  }
  var resumen = keys.filter(function (k) { return !/fecha|marca|nombre|id|informante|sexo|edad|curso|grado|escuela|relaci|evaluador|actualizado|estado$/i.test(k); })
    .slice(0, 14).map(function (k) { return k + ': ' + String(datos[k]).substring(0, 80); }).join(' · ');
  return { res: R, fecha: fecha, resumen: resumen };
}
function ruAplicarImport(j) {
  var imp = RU._imp, x = RU.caso.Escalas[imp.i], r = imp.regs[j];
  var m = ruMapearImport(x.Instrumento, r.datos);
  x.Resultado = Object.assign({}, x.Resultado || {}, m.res);
  x.Notas = ('Importado de tu programa (hoja ' + r.hoja + ', fila ' + r.fila + '). ' + m.resumen).substring(0, 1500);
  x.FechaDevolucion = x.FechaDevolucion || m.fecha || ruHoy();
  x.Estado = Object.keys(m.res).length ? 'CALIFICADA' : 'DEVUELTA';
  x.PorConfirmar = false; x.ImportId = r.hoja + '#' + r.fila;
  ruCerrarModal(); RU.dirty = true;
  ruGuardarEscalas(function () { ruPintarCaso(); ruToast(Object.keys(m.res).length ? 'Resultados traídos y calificados' : 'Registro traído: completa los puntajes que no pude leer', Object.keys(m.res).length ? 'success' : 'info'); });
}

/* =================== S2 · INTELIGENCIA =================== */
function ruCeldaNum(f, d, tipo, extra) {
  var r = ruRango(d[f], tipo);
  return '<td><input class="ru-in num" type="number" step="any" data-f="' + f + '" data-rango="' + tipo + '" value="' + ruEsc(d[f]) + '"' + (extra || '') + '></td><td><span id="rg_' + f + '" class="ru-rg ' + r.cls + '">' + ruEsc(r.txt) + '</span></td>';
}
function ruCeldaTxt(f, d) { return '<td><input class="ru-in" type="text" data-f="' + f + '" value="' + ruEsc(d[f]) + '"></td>'; }

function ruVistaS2(d, ctx) {
  var h = '';
  if (ctx.m17) {
    h += '<div class="ru-sec"><h4>Inteligencia desde los 17 años: BETA-III (y Raven)</h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Prueba</th><th>Puntaje</th><th>Rango</th><th>Observación</th></tr></thead><tbody>' +
      '<tr><td>BETA-III · CI</td>' + ruCeldaNum('beta_ci', d, 'wisc') + ruCeldaTxt('beta_obs', d) + '</tr>' +
      '<tr><td>Raven · percentil</td>' + ruCeldaNum('raven_pc', d, 'percentil') + ruCeldaTxt('raven_obs', d) + '</tr></tbody></table>' +
      '<p class="ru-mini" style="margin-top:6px">Si el lenguaje es relevante, completa con la valoración de lenguaje de la Profundidad A. Cuando adquieras el WAIS-IV, sustituye a BETA-III.</p></div></div>';
  } else {
    var nw = ruNecesitaWISC(RU.caso);
    h += '<div class="ru-sec"><h4>' + ruEsc(ruRavenNombre(ctx.edad)) + ' · primero</h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Prueba</th><th>Puntaje</th><th>Rango</th><th>Observación</th></tr></thead><tbody><tr><td>Raven · percentil</td>' + ruCeldaNum('raven_pc', d, 'percentil') + ruCeldaTxt('raven_obs', d) + '</tr></tbody></table>' +
      '<div class="ru-mini" style="margin-top:8px;padding:8px 10px;border-left:4px solid ' + (nw.si ? '#d9822b' : nw.conRaven ? '#2e9e5b' : '#8a94a6') + ';background:#f7f8fa">' +
      (nw.si ? '<b>Aplicar el WISC-IV:</b> ' + nw.razones.map(ruEsc).join('; ') + '.' : nw.conRaven ? '<b>No hace falta el WISC-IV.</b> El Raven basta como estimación; la evidencia principal la dan NEUROPSI y ENI-2.' : 'Capture el percentil del Raven. El WISC-IV se aplica solo si sale en 25 o menos, si hay sospecha de discapacidad intelectual o si la escuela pide el CI.') + '</div></div></div>';
    var wc = ruCfg('WISC');
    h += '<div class="ru-sec"><h4><span>WISC-IV · solo si hace falta · tu programa' + ruInfoBtn('WISC-IV') + '</span><span class="ru-actions">' + (wc.Url ? '<a class="ru-btn sm" target="_blank" rel="noopener" href="' + ruEsc(wc.Url + (wc.Url.indexOf('?') < 0 ? '?' : '&') + 'id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '')) + '">Abrir el WISC con este paciente</a>' : '') +
      (wc.SpreadsheetId ? '<button class="ru-btn sm pri" onclick="ruTraerWISC()">⇩ Traer WISC de mi programa</button>' : '<button class="ru-btn sm" onclick="ruAbrirConfig()">Conectar el WISC (fila WISC)</button>') + '</span></h4>' +
      '<div class="ru-body"><p class="ru-mini">El programa del WISC guarda con el ID del paciente en la hoja WISC_Resultados. Al traerlo se llenan los índices y las escalares; el CIT solo se llena si es interpretable y la aplicación fue válida.</p></div></div>';
    h += '<div class="ru-sec"><h4>WISC-IV · índices</h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Índice</th><th>Puntaje</th><th>Rango</th><th>Observación</th></tr></thead><tbody>' +
      RU_WISC_IND.map(function (x) { return '<tr><td><b>' + x[0] + '</b> ' + ruEsc(x[1]) + '</td>' + ruCeldaNum('wisc_' + x[0], d, 'wisc') + ruCeldaTxt('wisco_' + x[0], d) + '</tr>'; }).join('') +
      '</tbody></table><p class="ru-mini" style="margin-top:6px">Cinco pasos: CIT e intervalo → ¿es interpretable? (diferencia entre índices ≥ 23 → reportar índices e ICG) → fortalezas y debilidades → errores (Luria) → una frase sobre qué hipótesis sube y cuál baja.</p></div></div>';
    h += '<div class="ru-sec"><h4>WISC-IV · subpruebas principales (escalares, media 10)</h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Subprueba</th><th>Índice</th><th>Escalar</th><th>Rango</th><th>Observación (cómo se equivocó)</th></tr></thead><tbody>' +
      RU_WISC_SUB.map(function (x) { return '<tr><td>' + ruEsc(x[1]) + '</td><td class="ru-mini">' + x[2] + '</td>' + ruCeldaNum('ws_' + x[0], d, 'escalar') + ruCeldaTxt('wso_' + x[0], d) + '</tr>'; }).join('') +
      '</tbody></table></div></div>';
  }
  h += '<div class="ru-sec"><h4>Análisis cualitativo de errores (columna de Luria)</h4><div class="ru-body"><div class="ru-errs">' +
    RU_WISC_ERR.map(function (w) { return '<label><input type="checkbox" data-f="werr" data-v="' + w[0] + '"' + (ruHas(d.werr, w[0]) ? ' checked' : '') + '>' + ruEsc(w[1]) + (w[3] ? ' <span class="ru-mini">→ ' + w[3] + '</span>' : '') + '</label>'; }).join('') + '</div></div></div>';
  return h + ruInterpretacion('S2', d);
}
function ruPuntajesS2(d) {
  var out = { 'WISC-IV': [], 'BETA-III': [], 'Raven': [] };
  RU_WISC_IND.forEach(function (x) { var v = d['wisc_' + x[0]]; if (v !== undefined && v !== '') out['WISC-IV'].push({ Medida: x[0] + ' ' + x[1], Puntaje: v, Tipo: 'Estándar', Rango: ruRango(v, 'wisc').txt, Observacion: d['wisco_' + x[0]] || '' }); });
  RU_WISC_SUB.forEach(function (x) { var v = d['ws_' + x[0]]; if (v !== undefined && v !== '') out['WISC-IV'].push({ Medida: x[1], Puntaje: v, Tipo: 'Escalar', Rango: ruRango(v, 'escalar').txt, Observacion: d['wso_' + x[0]] || '', Factor: RU_WISC_ERR.filter(function (w) { return w[2] === x[2] && w[3] && ruHas(d.werr, w[0]); }).map(function (w) { return w[3]; }).join(', ') }); });
  if (d.beta_ci) out['BETA-III'].push({ Medida: 'CI', Puntaje: d.beta_ci, Tipo: 'Estándar', Rango: ruRango(d.beta_ci, 'wisc').txt, Observacion: d.beta_obs || '' });
  if (d.raven_pc) out['Raven'].push({ Medida: 'Percentil', Puntaje: d.raven_pc, Tipo: 'Percentil', Rango: ruRango(d.raven_pc, 'percentil').txt, Observacion: d.raven_obs || '' });
  return out;
}

/* =================== S3 · NEUROPSI =================== */
function ruVistaS3(d) {
  var nc = ruCfg('NEUROPSI'), h = '';
  // v8.13: NEUROPSI · tu programa
  h += '<div class="ru-sec"><h4><span>NEUROPSI · tu programa' + ruInfoBtn('NEUROPSI') + '</span><span class="ru-actions">' +
    (nc.Url ? '<a class="ru-btn sm" target="_blank" rel="noopener" href="' + ruEsc(nc.Url + (nc.Url.indexOf('?') < 0 ? '?' : '&') + 'id=' + encodeURIComponent(RU.caso.PatientID || '') + '&n=' + encodeURIComponent(RU.caso.NombrePaciente || '')) + '">Abrir el NEUROPSI con este paciente</a> ' : '') +
    (nc.SpreadsheetId ? '<button class="ru-btn sm pri" onclick="ruTraerNP()">⇩ Traer NEUROPSI de mi programa</button>' : '<button class="ru-btn sm" onclick="ruAbrirConfig()">Conectar el NEUROPSI (fila NEUROPSI)</button>') + '</span></h4>' +
    '<div class="ru-body"><p class="ru-mini">El programa califica con los perfiles y las tablas de la 2.ª edición por edad y escolaridad. Al traerlo se llenan los tres índices, las normalizadas y la orientación; los tipos de error se siguen marcando aquí.</p></div></div>';
  h += '<div class="ru-sec"><h4>NEUROPSI Atención y Memoria · índices (media 100, DE 15)</h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Índice</th><th>Puntaje</th><th>Rango</th><th>Observación</th></tr></thead><tbody>' +
    [['AFE', 'Atención y funciones ejecutivas'], ['MEM', 'Memoria'], ['TOT', 'Atención y memoria total']].map(function (x) { return '<tr><td>' + ruEsc(x[1]) + '</td>' + ruCeldaNum('np_' + x[0], d, 'estandar') + ruCeldaTxt('npo_' + x[0], d) + '</tr>'; }).join('') +
    '<tr><td>Orientación</td><td colspan="3"><select class="ru-in" style="width:auto" data-f="np_orient">' + [['', '—'], ['normal', 'Normal'], ['alterada', 'Alterada']].map(function (o) { return '<option value="' + o[0] + '"' + ((d.np_orient || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></td></tr></tbody></table>' +
    '<p class="ru-mini" style="margin-top:6px">Manual 2.ª ed.: 116 o más normal alto; 85 a 115 normal; 70 a 84 alteración leve a moderada; 69 o menos severa. Subpruebas (media 10): 7 a 13 normal, 4 a 6 leve a moderado, 1 a 3 severo. Un NEUROPSI normal no descarta TDAH.</p></div></div>';
  h += '<div class="ru-sec"><h4>Tareas: puntaje normalizado (media 10) y tipo de error</h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Tarea</th><th>Escalar</th><th>Rango</th><th>Errores observados (factor de Luria)</th><th>Nota</th></tr></thead><tbody>';
  var dom = '';
  RU_NEUROPSI.forEach(function (t) {
    if (t[2] !== dom) { dom = t[2]; h += '<tr class="grp"><td colspan="5">' + ruEsc(dom) + '</td></tr>'; }
    h += '<tr><td>' + ruEsc(t[1]) + '</td>' + ruCeldaNum('np_' + t[0], d, 'escalar') + '<td><div class="ru-errs">' +
      (t[3] || []).map(function (er) { return '<label title="' + ruEsc(RU_FACTORES[er[2]]) + '"><input type="checkbox" data-f="npe_' + t[0] + '" data-v="' + er[0] + '"' + (ruHas(d['npe_' + t[0]], er[0]) ? ' checked' : '') + '>' + ruEsc(er[1]) + ' <span class="ru-mini">' + er[2] + '</span></label>'; }).join('') +
      '</div></td><td><input class="ru-in" data-f="npo_' + t[0] + '" value="' + ruEsc(d['npo_' + t[0]]) + '"></td></tr>';
  });
  return h + '</tbody></table></div></div>';
}
function ruPuntajesS3(d) {
  var L = [];
  [['AFE', 'Índice Atención y FE'], ['MEM', 'Índice Memoria'], ['TOT', 'Índice total']].forEach(function (x) { var v = d['np_' + x[0]]; if (v !== undefined && v !== '') L.push({ Medida: x[1], Puntaje: v, Tipo: 'Estándar', Rango: ruRango(v, 'estandar').txt, Observacion: d['npo_' + x[0]] || '' }); });
  RU_NEUROPSI.forEach(function (t) {
    var v = d['np_' + t[0]]; if (v === undefined || v === '') return;
    var errs = (t[3] || []).filter(function (er) { return ruHas(d['npe_' + t[0]], er[0]); });
    L.push({ Medida: t[1], Puntaje: v, Tipo: 'Escalar', Rango: ruRango(v, 'escalar').txt, Observacion: [errs.map(function (e) { return e[1]; }).join('; '), d['npo_' + t[0]] || ''].filter(Boolean).join(' · '), Factor: errs.map(function (e) { return e[2]; }).join(', ') });
  });
  return { 'NEUROPSI A y M': L };
}

/* =================== S4 · ENI-2 =================== */
var RU_ENI_DOMS = [['lectura', 'Lectura y metalingüísticas'], ['escritura', 'Escritura'], ['calculo', 'Cálculo'], ['lenguaje', 'Lenguaje oral'], ['visoespacial', 'Visoespacial'], ['motor', 'Motor']];
function ruVistaS4(d, ctx) {
  var plan = ruPlanPruebas(RU.caso);
  var rec = plan.S4dom.map(function (x) { return x.k; });
  var sel = Array.isArray(d.eni_dom) && d.eni_dom.length ? d.eni_dom : rec;
  var h = '<div class="ru-sec"><h4>' + (ctx.m17 ? 'Test Barcelona (desde los 17)' : 'ENI-2') + ': dominios que separan las hipótesis</h4><div class="ru-body">' +
    '<p class="ru-mini" style="margin-bottom:6px">Sugeridos por la historia y las hipótesis: <b>' + plan.S4dom.map(function (x) { return ruEsc(x.txt); }).join(' · ') + '</b>. La tarea clave para dislexia son las NO PALABRAS: no se pueden adivinar.</p>' +
    '<div class="ru-checks">' + RU_ENI_DOMS.map(function (o) { return '<label><input type="checkbox" data-f="eni_dom" data-v="' + o[0] + '" data-rerender="1"' + (sel.indexOf(o[0]) !== -1 ? ' checked' : '') + '>' + ruEsc(o[1]) + (rec.indexOf(o[0]) !== -1 ? ' ★' : '') + '</label>'; }).join('') + '</div></div></div>';
  if (!(Array.isArray(d.eni_dom) && d.eni_dom.length)) d.eni_dom = sel.slice();
  h += '<div class="ru-sec"><h4>Puntajes (percentil) y observación</h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Tarea</th><th>Percentil</th><th>Rango</th><th>Observación</th></tr></thead><tbody>';
  var dom = '';
  RU_ENI.forEach(function (t) {
    var tag = t[3] === 'lectura' ? 'lectura' : t[3];
    if (sel.indexOf(tag) === -1) return;
    if (t[2] !== dom) { dom = t[2]; h += '<tr class="grp"><td colspan="4">' + ruEsc(dom) + '</td></tr>'; }
    h += '<tr><td>' + ruEsc(t[1]) + '</td>' + ruCeldaNum('eni_' + t[0], d, 'percentil') + ruCeldaTxt('enio_' + t[0], d) + '</tr>';
  });
  h += '</tbody></table></div></div>';
  h += '<div class="ru-sec"><h4>Qué dice cada tipo de error (Luria en la lectoescritura): marca en qué tareas apareció</h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Error</th>' + RU_ENI_TAREAS.map(function (t) { return '<th>' + ruEsc(t[1]) + '</th>'; }).join('') + '<th>Factor</th></tr></thead><tbody>' +
    RU_ENI_ERR.map(function (er) {
      return '<tr><td>' + ruEsc(er[1]) + '</td>' + RU_ENI_TAREAS.map(function (t) { return '<td style="text-align:center"><input type="checkbox" data-f="enierr_' + er[0] + '" data-v="' + t[0] + '"' + (ruHas(d['enierr_' + er[0]], t[0]) ? ' checked' : '') + '></td>'; }).join('') + '<td class="ru-mini" title="' + ruEsc(RU_FACTORES[er[2]]) + '">' + er[2] + '</td></tr>';
    }).join('') + '</tbody></table><p class="ru-mini" style="margin-top:6px">Regla de Luria: el mismo tipo de error en dos o más tareas distintas confirma un factor débil (F-D-S). Un error aislado no hace un síndrome.</p></div></div>';
  return h;
}
function ruPuntajesS4(d) {
  var L = [], B = [];
  RU_ENI.forEach(function (t) { var v = d['eni_' + t[0]]; if (v !== undefined && v !== '') L.push({ Medida: t[2] + ': ' + t[1], Puntaje: v, Tipo: 'Percentil', Rango: ruRango(v, 'percentil').txt, Observacion: d['enio_' + t[0]] || '' }); });
  if (d.s4_ppm) L.push({ Medida: 'Lectura: palabras por minuto', Puntaje: d.s4_ppm, Tipo: 'ppm', Rango: '', Observacion: '' });
  if (d.s4_bender && d.s4_bender !== 'na') B.push({ Medida: 'Integración visomotora', Puntaje: d.s4_bender === 'esperado' ? 'Esperado' : 'Bajo', Tipo: 'Edad de maduración', Rango: d.s4_bender === 'esperado' ? 'Normal' : 'Bajo lo esperado', Observacion: d.s4_bender_obs || '' });
  return { 'ENI-2': L, 'Bender-Koppitz': B };
}

/* =================== Interpretación en tres frases =================== */
function ruInterpretacion(k, d) {
  return '<div class="ru-sec"><h4><span>Interpretación de la sesión (tres niveles)</span><button class="ru-btn sm" onclick="ruSugerirInterp(\'' + k + '\')">✨ Sugerir desde los datos</button></h4><div class="ru-body"><div class="ru-form">' +
    '<div class="ru-f full"><label>Funcional: qué está conservado y qué alterado, y en qué grado</label><textarea id="rf_int_func_' + k + '" data-f="int_func">' + ruEsc(d.int_func) + '</textarea></div>' +
    '<div class="ru-f full"><label>Sindrómico (Luria): qué factor explica los errores</label><textarea id="rf_int_sind_' + k + '" data-f="int_sind">' + ruEsc(d.int_sind) + '</textarea></div>' +
    '<div class="ru-f full"><label>Decisión: qué hipótesis sube, cuál baja y qué se hace en la sesión siguiente</label><textarea id="rf_int_hip_' + k + '" data-f="int_hip">' + ruEsc(d.int_hip) + '</textarea></div></div></div></div>';
}
function ruListaRangos(lista) {
  var cons = [], alt = [];
  lista.forEach(function (p) {
    if (/Normal|Alto/.test(p.Rango)) cons.push(p.Medida.replace(/^[^:]+: /, ''));
    else if (/Limítrofe|leve/.test(p.Rango)) alt.push(p.Medida.replace(/^[^:]+: /, '') + ' (leve)');
    else if (/Alterado|Bajo/.test(p.Rango)) alt.push(p.Medida.replace(/^[^:]+: /, '') + ' (alterado)');
  });
  return { cons: cons, alt: alt };
}
function ruSugerirInterp(k) {
  var d = ruDatos(k), c = RU.caso, lst = [];
  if (k === 'S2') { var p2 = ruPuntajesS2(d); lst = p2['WISC-IV'].concat(p2['BETA-III'], p2['Raven']); }
  if (k === 'S3') lst = ruPuntajesS3(d)['NEUROPSI A y M'];
  if (k === 'S4') lst = ruPuntajesS4(d)['ENI-2'];
  var r = ruListaRangos(lst), f = [];
  if (k === 'S2') { var cg = ruCapacidad(c); if (cg.valor !== null) f.push('Capacidad intelectual en rango ' + ruRango(cg.valor, 'wisc').txt.toLowerCase() + ' (' + cg.etiqueta + ' ' + cg.valor + ').' + (cg.interpretable ? '' : ' La diferencia entre índices (' + cg.dif + ' puntos) hace que el CIT resuma mal: se reporta el ICG.')); }
  if (r.cons.length) f.push('Conservado: ' + r.cons.join(', ') + '.');
  if (r.alt.length) f.push('Por debajo de lo esperado: ' + r.alt.join(', ') + '.');
  var L = ruLuria(c), sind = Object.keys(L).filter(function (x) { return L[x].n; }).map(function (x) { return RU_FACTORES[x] + ' (' + L[x].n + ' tarea' + (L[x].n > 1 ? 's' : '') + (L[x].confirmado ? ', se confirma' : ', aún aislado') + ')'; });
  var col = k, g = ruHipotesis(c).grid, mov = Object.keys(g).filter(function (h) { return g[h][col] && g[h][col].dir; }).map(function (h) { return h + ' ' + RU_HIP[h].corto + ' ' + g[h][col].dir; });
  var sets = [['int_func', f.join(' ')], ['int_sind', sind.length ? 'Errores que apuntan a: ' + sind.join('; ') + '.' : 'Sin errores cualitativos registrados todavía.'], ['int_hip', (mov.length ? 'Hipótesis: ' + mov.join(', ') + '. ' : '') + 'Siguiente: ' + ruSiguiente(c).txt + '.']];
  var algo = sets.some(function (s) { return d[s[0]]; });
  if (algo && !confirm('Ya hay texto en la interpretación. ¿Reemplazarlo con la sugerencia?')) return;
  sets.forEach(function (s) { d[s[0]] = s[1]; var el = document.getElementById('rf_' + s[0] + '_' + k); if (el) el.value = s[1]; });
  ruSucio();
}

/* =================== S5 · RAMAS =================== */
function ruVistaS5(d) {
  var c = RU.caso, R = ruRamas(c), abiertas = c.Ramas || [];
  var h = '<div class="ru-sec"><h4>¿Se abre la Profundidad B? (punto de control)</h4><div class="ru-body"><p class="ru-mini">El sistema propone; tú decides. Marca «Abrir» en las ramas que vas a trabajar. Si no se abre ninguna, usa «Omitir» arriba y pasa al gabinete.</p></div></div>';
  R.forEach(function (r) {
    var on = abiertas.indexOf(r.k) !== -1;
    h += '<div class="ru-sec"><h4><span>Rama ' + r.k + ' · ' + ruEsc(r.nombre) + ' ' + (r.abre ? '<span class="ru-chip up">sugerida</span>' : '<span class="ru-chip">sin señales</span>') + '</span>' +
      '<label class="ru-mini"><input type="checkbox" ' + (on ? 'checked' : '') + ' onchange="ruToggleRama(\'' + r.k + '\', this.checked)"> Abrir esta rama</label></h4><div class="ru-body">' +
      (r.razones.length ? '<p class="ru-mini"><b>Por qué:</b> ' + r.razones.map(ruEsc).join('; ') + '</p>' : '') +
      (on ? '<div class="ru-checks" style="margin:8px 0">' + RU_RAMAS_PASOS[r.k].map(function (p, i) { return '<label><input type="checkbox" data-f="r5_' + r.k + '" data-v="' + i + '"' + (ruHas(d['r5_' + r.k], String(i)) ? ' checked' : '') + '>' + ruEsc(p) + '</label>'; }).join('') + '</div>' + ruExtraRama(r.k, d) +
        '<div class="ru-f full"><label>Resultado de la rama</label><textarea data-f="r5res_' + r.k + '">' + ruEsc(d['r5res_' + r.k]) + '</textarea></div>' : '') +
      '</div></div>';
  });
  return h;
}
function ruExtraRama(k, d) {
  var f = [];
  if (k === 'A') f = [ruF('ados', 'ADOS-2: clasificación', 'select', { opts: [['', '—'], ['autismo', 'Autismo'], ['espectro', 'Espectro autista'], ['no', 'No espectro'], ['na', 'No aplicado']] }), ruF('adir', 'ADI-R: resultado del algoritmo'), ruF('idea', 'I.D.E.A.: perfil')];
  if (k === 'B') f = [ruF('vin_con', 'Conducta adaptativa · conceptual', 'number'), ruF('vin_soc', 'Conducta adaptativa · social', 'number'), ruF('vin_pra', 'Conducta adaptativa · práctico', 'number'), ruSN('di_valida', 'Prueba intelectual válida (cooperación, lengua, sensorial)'), ruSN('di_inicio', 'Inicio en el periodo del desarrollo'), ruSN('di_genetica', 'Derivado a genética')];
  if (k === 'C') f = [ruF('c_origen', 'Lo emocional es…', 'select', { opts: [['', '—'], ['primario', 'Primario: explica la inatención'], ['secundario', 'Secundario: consecuencia del fracaso escolar']] }), ruSN('c_riesgo', 'Se activó protocolo de riesgo'), ruSN('c_deriva', 'Derivado a psiquiatría infantil')];
  if (k === 'D') f = [ruF('d_alumno', '% del tiempo en la tarea (alumno)', 'number'), ruF('d_pares', '% en la tarea (dos compañeros)', 'number'), ruF('d_ajustes', 'Consignas que entiende y ajustes que ya funcionan', 'textarea', { full: 1 })];
  var extra = '';
  if (k === 'D') extra = '<div class="ru-actions" style="margin:6px 0 10px;flex-wrap:wrap;gap:6px"><button class="ru-btn sm" onclick="ruAulaPedir()">📨 Pedir la observación al orientador o maestro (portal de escuelas)</button><button class="ru-btn sm" onclick="ruAulaTraer()">⇩ Traer la observación de la escuela</button></div>' +
    '<p class="ru-mini">La escuela la llena en su portal en 15 minutos: cada 30 segundos marca si el alumno y un compañero están en la tarea. No hace falta la visita.</p>';
  if (k === 'G') extra = '<div class="ru-actions" style="margin:6px 0 10px;flex-wrap:wrap;gap:6px"><button class="ru-btn sm pri" onclick="guTdahSub(\'entrevista\')">Abrir la entrevista del módulo TDAH</button><button class="ru-btn sm" onclick="guTdahSub(\'criterios\')">Criterios B, C, D</button><button class="ru-btn sm" onclick="guTdahSub(\'diferencial\')">Diferencial</button></div>';
  if (k === 'E') f = [ruF('e_sistema', '¿Qué sistema frontal falla?', 'select', { opts: [['', '—'], ['om', 'Orbitomedial'], ['dl', 'Dorsolateral'], ['pa', 'Prefrontal anterior']] }), ruF('e_banfe', 'BANFE-2 / subpruebas: resultado')];
  if (k === 'F') f = [ruF('f_to', 'Derivación a terapia ocupacional (fecha y lugar)')];
  return extra + (f.length ? '<div class="ru-form" style="margin-bottom:10px">' + f.map(function (x) { return ruCampo(x, d, ruCtx()); }).join('') + '</div>' : '');
}
function ruToggleRama(k, on) {
  var c = RU.caso, a = (c.Ramas || []).slice(), i = a.indexOf(k);
  if (on && i === -1) a.push(k); if (!on && i !== -1) a.splice(i, 1);
  c.Ramas = a;
  ruApi('ruta_actualizarCaso', [c.CasoID, { Ramas: a }], function () { var y = window.scrollY; ruPintarTab(); window.scrollTo(0, y); });
}

/* --- v8.13: traer el NEUROPSI del programa (hoja NEUROPSI_Resultados) --- */
var RU_NP_MAPA = { dig_prog: 'dig_prog', cub_prog: 'cub_prog', det_visual: 'det_vis', det_digitos: 'det_dig', series: 'series', dig_reg: 'dig_reg', cub_reg: 'cub_reg',
  categorias: 'categorias', flu_sem: 'fv_sem', flu_fon: 'fv_fon', flu_nv: 'fnv', motoras: 'motoras', curva: 'cod_curva', pares: 'cod_pares', mem_logica: 'cod_ml',
  figura: 'cod_fig', caras: 'cod_caras', evoc_esp: 'ev_esp', evoc_claves: 'ev_claves', evoc_rec: 'ev_rec', evoc_pares: 'ev_pares', evoc_hist: 'ev_ml', evoc_fig: 'ev_fig', evoc_caras: 'ev_caras' };
function ruTraerNP() {
  ruModal('<h3>Buscando en tu programa NEUROPSI…</h3>');
  ruApi('ruta_buscarEnFuente', ['NEUROPSI', RU.caso.PatientID, RU.caso.NombrePaciente], function (res) {
    var regs = (res.registros || []).filter(function (r) { return r.datos && (r.datos.AFE !== undefined || r.datos.TOT !== undefined); });
    if (!regs.length) { ruModal('<h3>Sin registros</h3><p>No encontré a este paciente en el NEUROPSI (ni por ID ' + ruEsc(RU.caso.PatientID) + ' ni por nombre). Revisa que se haya guardado con el ID del paciente.</p><div style="text-align:right"><button class="ru-btn" onclick="ruCerrarModal()">Cerrar</button></div>'); return; }
    RU._np = regs;
    ruModal('<h3>NEUROPSI: ' + regs.length + ' registro(s)</h3>' + regs.slice().reverse().map(function (r, j) {
      var i = regs.length - 1 - j, d = r.datos;
      return '<div class="ru-sec"><h4><span>' + ruEsc(d.Aplicacion || ('fila ' + r.fila)) + ' · ' + ruEsc(d.Fecha_Eval || '') + (r.porNombre ? ' · <span class="ru-chip eq">coincide por nombre: verifícalo</span>' : '') + '</span><button class="ru-btn sm pri" onclick="ruUsarNP(' + i + ')">Usar este</button></h4>' +
        '<div class="ru-body"><p>' + ruEsc(d.Ruta_Lectura || ('Total ' + (d.TOT || '—'))) + '</p>' + (d.Ruta_Alertas ? '<div class="ru-al amarillo" style="margin-top:6px">' + ruEsc(d.Ruta_Alertas) + '</div>' : '') + '</div></div>';
    }).join('') + '<div style="text-align:right"><button class="ru-btn" onclick="ruCerrarModal()">Cancelar</button></div>');
  }, function () { ruCerrarModal(); });
}
function ruUsarNP(j) {
  var d = RU._np[j].datos, S3 = ruDatos('S3'), num = function (v) { var n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.]/g, '')); return isNaN(n) ? null : n; };
  ['AFE', 'MEM', 'TOT'].forEach(function (k) {
    var v = num(d[k]); if (v === null) return;
    S3['np_' + k] = v;
    var t = String(d[k]);
    S3['npo_' + k] = ((/[≤≥]/.test(t) ? 'fuera de la tabla (' + t + '); ' : '') + (d[k + '_Cat'] || '') + ' [NEUROPSI ' + (d.Aplicacion || '') + ']').trim();
  });
  Object.keys(RU_NP_MAPA).forEach(function (k) { var v = num(d['NS_' + RU_NP_MAPA[k]]); if (v !== null) S3['np_' + k] = v; });
  var st = [num(d.NS_stroop_t), num(d.NS_stroop_a)].filter(function (x) { return x !== null; });
  if (st.length) S3.np_stroop = Math.min.apply(null, st);
  var ori = [num(d.NS_ori_t), num(d.NS_ori_e), num(d.NS_ori_p)].filter(function (x) { return x !== null; });
  if (ori.length) S3.np_orient = ori.some(function (x) { return x <= 6; }) ? 'alterada' : 'normal';
  if (d.Escolaridad !== undefined && d.Escolaridad !== '') S3.s3_escolaridad = d.Escolaridad;
  S3.s3_edicion = S3.s3_edicion || 'NEUROPSI A y M, 2.ª ed. (programa del centro)';
  ruCerrarModal(); ruSucio(); ruPintarTab();
  ruToast('NEUROPSI traído: revisa los valores y marca los tipos de error', 'success');
}

/* --- v8.7: traer el WISC-IV del programa (hoja WISC_Resultados) --- */
function ruTraerWISC() {
  ruModal('<h3>Buscando en tu programa WISC-IV…</h3>');
  ruApi('ruta_buscarEnFuente', ['WISC', RU.caso.PatientID, RU.caso.NombrePaciente], function (res) {
    var regs = (res.registros || []).filter(function (r) { return r.datos && (r.datos.CIT !== undefined || r.datos.ICV !== undefined); });
    if (!regs.length) { ruModal('<h3>Sin registros</h3><p>No encontré a este paciente en el WISC-IV (ni por ID ' + ruEsc(RU.caso.PatientID) + ' ni por nombre). Revisa que la evaluación se haya guardado con el ID del paciente.</p><div style="text-align:right"><button class="ru-btn" onclick="ruCerrarModal()">Cerrar</button></div>'); return; }
    RU._wisc = regs;
    ruModal('<h3>WISC-IV: ' + regs.length + ' registro(s)</h3>' + regs.slice().reverse().map(function (r, j) {
      var i = regs.length - 1 - j, d = r.datos;
      return '<div class="ru-sec"><h4><span>' + ruEsc(d.Folio || ('fila ' + r.fila)) + ' · ' + ruEsc(d.Fecha_Evaluacion || d.Fecha || '') + (r.porNombre ? ' · <span class="ru-chip eq">coincide por nombre: verifícalo</span>' : '') + '</span><button class="ru-btn sm pri" onclick="ruUsarWISC(' + i + ')">Usar este</button></h4>' +
        '<div class="ru-body"><p>' + ruEsc(d.Ruta_Lectura || ('CIT ' + (d.CIT || '—'))) + '</p>' + (d.Ruta_Alertas ? '<div class="ru-al amarillo" style="margin-top:6px">' + ruEsc(d.Ruta_Alertas) + '</div>' : '') + '</div></div>';
    }).join('') + '<div style="text-align:right"><button class="ru-btn" onclick="ruCerrarModal()">Cancelar</button></div>');
  }, function () { ruCerrarModal(); });
}
function ruUsarWISC(j) {
  var d = RU._wisc[j].datos, S2 = ruDatos('S2');
  var noValida = /no v.lida/i.test(d.Validez || ''), noInt = String(d.CIT_Interpretable || '') === 'No';
  ['ICV', 'IRP', 'IMT', 'IVP'].forEach(function (k) { if (d[k] !== undefined && d[k] !== '' && !noValida) S2['wisc_' + k] = d[k]; });
  if (!noValida && !noInt && d.CIT !== undefined && d.CIT !== '') S2.wisc_CIT = d.CIT;
  if (!noValida && d.ICG !== undefined && d.ICG !== '') S2.wisc_ICG = d.ICG;
  var mapa = { SE: 'SE', VB: 'VB', CO: 'CM', DC: 'DC', CD: 'CD', MT: 'MT', RD: 'RD', LN: 'NL', CL: 'CL', BS: 'BS' };
  Object.keys(mapa).forEach(function (k) { var v = d['PE-' + mapa[k]]; if (v !== undefined && v !== '') S2['ws_' + k] = v; });
  var nota = [];
  if (noValida) nota.push(d.Validez + ' · capacidad no determinada');
  else if (noInt) nota.push('CIT ' + d.CIT + ' no interpretable (' + d.Dif_Indices + ' pts entre índices)');
  if (d.Verificar_Manual) nota.push('verificar en el manual: ' + d.Verificar_Manual);
  if (d['IC-CIT'] && !noValida && !noInt) nota.push('IC 95% ' + d['IC-CIT']);
  S2.wisco_CIT = ((nota.join('; ') || '') + ' [WISC ' + (d.Folio || '') + ']').trim();
  ruCerrarModal(); ruSucio(); ruPintarTab();
  ruToast(noValida ? 'Traído: aplicación no válida, no se llenó ningún CI' : (noInt ? 'Traído: el CIT no es interpretable, se llenaron los índices' : 'WISC-IV traído: revisa los valores'), noValida || noInt ? 'info' : 'success');
}

/* =========================================================
   RUTA CLÍNICA · interfaz (parte 3: integración, escuela,
   resumen, puntajes, hipótesis, informes, configuración)
   ========================================================= */
var RU_VEREDICTOS = [['', '—'], ['Confirmada', 'Confirmada'], ['Provisional', 'Provisional'], ['Secundaria', 'Secundaria'], ['Descartada', 'Descartada'], ['Sin peso', 'Sin peso']];
function ruSel(f, d, opts, extra) { return '<select class="ru-in" data-f="' + f + '"' + (extra || '') + '>' + opts.map(function (o) { return '<option value="' + ruEsc(o[0]) + '"' + ((d[f] || '') === o[0] ? ' selected' : '') + '>' + ruEsc(o[1]) + '</option>'; }).join('') + '</select>'; }
function ruChk(f, d, label) { return '<label><input type="checkbox" data-f="' + f + '"' + (d[f] === true ? ' checked' : '') + '>' + ruEsc(label) + '</label>'; }
function ruTA(f, d, label, extra) { return '<div class="ru-f full"><label>' + ruEsc(label) + '</label><textarea id="rf_' + f + '" data-f="' + f + '"' + (extra || '') + '>' + ruEsc(d[f]) + '</textarea></div>'; }
var RU_GRAV = [['', '—'], ['leve', 'Leve'], ['moderada', 'Moderada'], ['grave', 'Grave']];

/* =================== S6 · INTEGRACIÓN =================== */
function ruVistaS6(d) {
  var c = RU.caso, hip = ruHipotesis(c), activos = Object.keys(RU_HIP).filter(function (h) { return d['ver_' + h] === 'Confirmada' || d['ver_' + h] === 'Provisional'; });
  var h = ruVistaIntegracion();
  // Paso 1
  h += '<div class="ru-sec"><h4><span>1 · Resumen del caso (3 minutos)</span><button class="ru-btn sm" onclick="ruBorradorResumen()">✨ Borrador</button></h4><div class="ru-body">' + ruTA('f_resumen', d, 'Quién es, por qué consulta, qué se aplicó, qué salió') + '</div></div>';
  // Paso 2
  h += '<div class="ru-sec"><h4><span>2 · Tabla de hipótesis: qué apoya y qué contradice</span><button class="ru-btn sm" onclick="ruRellenarEvidencia()">✨ Rellenar evidencia desde los datos</button></h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th style="width:150px">Hipótesis</th><th>Apoya</th><th>Contradice</th><th style="width:140px">Veredicto</th></tr></thead><tbody>' +
    Object.keys(RU_HIP).map(function (x) {
      return '<tr><td><b>' + x + '</b> ' + ruEsc(RU_HIP[x].nombre) + '<div>' + ruFlecha(hip.estado[x], 'Sugerido por los datos') + '</div></td>' +
        '<td><textarea class="ru-in" style="min-height:52px" id="rf_ap_' + x + '" data-f="ap_' + x + '">' + ruEsc(d['ap_' + x]) + '</textarea></td>' +
        '<td><textarea class="ru-in" style="min-height:52px" id="rf_co_' + x + '" data-f="co_' + x + '">' + ruEsc(d['co_' + x]) + '</textarea></td>' +
        '<td>' + ruSel('ver_' + x, d, RU_VEREDICTOS, ' data-rerender="1"') + '</td></tr>';
    }).join('') + '</tbody></table></div></div>';
  // Paso 3
  h += '<div class="ru-sec"><h4>3 · Regla 3×2: tres fuentes en dos contextos</h4><div class="ru-body">' +
    (activos.length ? '<table class="ru-tbl"><thead><tr><th>Hipótesis</th><th>Informantes</th><th>Pruebas</th><th>Observación</th><th>Casa</th><th>Escuela</th><th>¿Converge?</th></tr></thead><tbody>' +
      activos.map(function (x) {
        var arr = d['c32_' + x] || [], ok = ['inf', 'pru', 'obs', 'casa', 'esc'].every(function (k) { return arr.indexOf(k) !== -1; });
        return '<tr><td><b>' + x + '</b> ' + RU_HIP[x].corto + '</td>' + ['inf', 'pru', 'obs', 'casa', 'esc'].map(function (k) { return '<td style="text-align:center"><input type="checkbox" data-f="c32_' + x + '" data-v="' + k + '" data-rerender="1"' + (arr.indexOf(k) !== -1 ? ' checked' : '') + '></td>'; }).join('') +
          '<td>' + (ok ? '<span class="ru-chip ok">Converge</span>' : '<span class="ru-chip eq">Incompleto</span>') + '</td></tr>';
      }).join('') + '</tbody></table>' + '<p class="ru-mini" style="margin-top:6px">Fuentes disponibles: ' + ruFuentesDisponibles().map(ruEsc).join(' · ') + '</p>'
      : '<p class="ru-mini">Marca primero un veredicto «Confirmada» o «Provisional» en el paso 2.</p>') + '</div></div>';
  // Paso 4
  h += '<div class="ru-sec"><h4>4 · Criterio por criterio del DSM-5-TR (Anexo 6)</h4><div class="ru-body">' +
    '<p class="ru-mini" style="margin-bottom:8px">Las pruebas no tienen «puntos de corte del DSM»: aportan evidencia; el criterio lo decide el clínico. El criterio más olvidado: «no se explica mejor por otra condición». Verifica los códigos en el DSM-5-TR.</p>' +
    ruDsmTDAH(d, activos.indexOf('H1') !== -1) + ruDsmTEAp(d, activos.indexOf('H2') !== -1) + ruDsmTEA(d, activos.indexOf('H6') !== -1) + ruDsmDI(d, activos.indexOf('H4') !== -1) + '</div></div>';
  // Paso 5
  var L = ruLuria(c);
  h += '<div class="ru-sec"><h4>5 · Análisis sindrómico (Luria, Anexo 5)</h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Factor</th><th>Tareas con el error</th><th>N.º</th><th>¿Se confirma?</th><th>Primario / secundario</th></tr></thead><tbody>' +
    Object.keys(RU_FACTORES).map(function (k) {
      var f = L[k];
      return '<tr><td><b>' + ruEsc(RU_FACTORES[k]) + '</b><div class="ru-mini">' + ruEsc(RU_FACTOR_ZONA[k]) + '</div></td><td class="ru-mini">' + (f.errores.length ? f.errores.map(ruEsc).join('<br>') : '—') + '</td><td>' + f.n + '</td><td>' + (f.confirmado ? '<span class="ru-chip up">Sí (≥ 2 tareas)</span>' : f.n ? '<span class="ru-chip eq">Aislado</span>' : '') + '</td><td>' + (f.n ? ruSel('lu_' + k, d, [['', '—'], ['primario', 'Primario'], ['secundario', 'Secundario']]) : '') + '</td></tr>';
    }).join('') + '</tbody></table><p class="ru-mini" style="margin-top:6px">Conclusión: factor(es) débil(es) → funciones afectadas de forma primaria → funciones afectadas de forma secundaria → funciones conservadas.</p></div></div>';
  // Paso 6
  h += '<div class="ru-sec"><h4><span>6 · Formulación en tres niveles</span><button class="ru-btn sm pri" onclick="ruBorradorFormulacion()">✨ Generar borrador</button></h4><div class="ru-body"><div class="ru-form">' +
    ruTA('f_funcional', d, 'Nivel funcional: conservadas y alteradas, con grado') + ruTA('f_sindromico', d, 'Nivel sindrómico (escuela de Luria)') + ruTA('f_nosologico', d, 'Nivel nosológico (DSM-5-TR con especificadores, gravedad y código); diagnósticos descartados') +
    '</div><div class="ru-checks" style="margin-top:8px">' + ruChk('provisional', d, 'No se puede cerrar: diagnóstico provisional, iniciar apoyos y reevaluar en 6 a 12 meses') + '</div></div></div>';
  // Paso 7
  h += '<div class="ru-sec"><h4><span>7 · Plan de devolución y recomendaciones</span><button class="ru-btn sm" onclick="ruBorradorRecs()">✨ Sugerir</button></h4><div class="ru-body"><div class="ru-form">' +
    ruTA('rec_clinicas', d, 'Clínicas (quién, qué, cuándo)') + ruTA('rec_escolares', d, 'Escolares (van al informe escolar)') + ruTA('rec_familiares', d, 'Familiares') + ruTA('rec_seguimiento', d, 'Seguimiento y reevaluación') + '</div></div></div>';
  // Firma
  h += '<div class="ru-sec"><h4>Firma de la formulación (punto de control S4)</h4><div class="ru-body"><div class="ru-checks">' + ruChk('firma', d, 'Formulación revisada y firmada: sin firma no hay devolución') + '</div><div class="ru-form" style="margin-top:10px">' +
    ruCampo(ruF('firma_nombre', 'Evaluador'), d, ruCtx()) + ruCampo(ruF('firma_cedula', 'Cédula profesional'), d, ruCtx()) + ruCampo(ruF('firma_super', 'Supervisor o revisor (si aplica)'), d, ruCtx()) + ruCampo(ruF('firma_fecha', 'Fecha', 'date'), d, ruCtx()) + '</div></div></div>';
  return h;
}
function ruFuentesDisponibles() {
  var c = RU.caso, f = [], inf = {};
  (c.Escalas || []).forEach(function (e) { if (e.Estado === 'CALIFICADA' || e.Estado === 'DEVUELTA') inf[e.Informante] = 1; });
  if (Object.keys(inf).length) f.push('informantes: ' + Object.keys(inf).join(', '));
  var pr = []; if (ruD(c, 'S2').raven_pc) pr.push('Raven'); if (ruCapacidad(c).valor !== null) pr.push('WISC/BETA'); if (ruD(c, 'S3').np_AFE) pr.push('NEUROPSI'); if (Object.keys(ruD(c, 'S4')).some(function (k) { return /^eni_/.test(k) && k !== 'eni_dom'; })) pr.push('ENI-2');
  if (pr.length) f.push('pruebas: ' + pr.join(', '));
  if (ruD(c, 'S2').s2_conducta || ruD(c, 'S3').s3_conducta) f.push('observación en sesiones');
  if (ruD(c, 'S5').d_alumno) f.push('observación en aula');
  return f.length ? f : ['aún sin datos'];
}
function ruDet(titulo, abierto, cuerpo) { return '<details style="margin-bottom:10px" ' + (abierto ? 'open' : '') + '><summary style="cursor:pointer;font-weight:600;padding:6px 0">' + ruEsc(titulo) + '</summary><div style="padding:8px 0 4px">' + cuerpo + '</div></details>'; }

function ruDsmTDAH(d, abierto) {
  var t = ruDsmTdah(RU.caso);
  function tabla(lista, pref) {
    return '<table class="ru-tbl"><thead><tr><th>Síntoma</th><th>P</th><th>M</th><th>A</th><th>O</th></tr></thead><tbody>' + lista.map(function (s, i) {
      return '<tr><td>' + ruEsc(s) + '</td>' + ['P', 'M', 'A', 'O'].map(function (src) { var f = pref + i + '_' + src; return '<td><input type="checkbox" data-f="' + f + '" data-rerender="1"' + (d[f] === true ? ' checked' : '') + '></td>'; }).join('') + '</tr>';
    }).join('') + '</tbody></table>';
  }
  var cuerpo = '<p class="ru-mini">Marca cada síntoma presente con su fuente: P padres · M maestro · A autoinforme · O observación. Umbral: ' + t.u + ' síntomas' + (t.u === 5 ? ' (desde 17 años)' : '') + '.</p>' +
    '<div class="ru-form"><div>' + '<b>A1 Inatención: ' + t.a1.n + '/9</b>' + tabla(RU_DSM_TDAH_A1, 'tdah_a1_') + '</div><div><b>A2 Hiperactividad-impulsividad: ' + t.a2.n + '/9</b>' + tabla(RU_DSM_TDAH_A2, 'tdah_a2_') + '</div></div>' +
    '<div class="ru-checks" style="margin-top:10px">' + ruChk('tdah_B', d, 'B Varios síntomas antes de los 12') + ruChk('tdah_C', d, 'C En dos o más contextos') + ruChk('tdah_D', d, 'D Interfieren con el funcionamiento') + ruChk('tdah_E', d, 'E No se explican mejor por ansiedad, depresión, TEAp, sueño u otro') + '</div>' +
    '<div class="ru-form" style="margin-top:10px"><div class="ru-f"><label>Gravedad</label>' + ruSel('tdah_grav', d, RU_GRAV) + '</div><div class="ru-f"><label>Resultado</label><div>' +
    (t.cumple ? '<span class="ru-chip up">Cumple: presentación ' + ruEsc(t.presentacion) + ' (' + t.codigo + ')</span>' : t.presentacion ? '<span class="ru-chip eq">Síntomas suficientes (' + ruEsc(t.presentacion) + '), faltan criterios B-E</span>' : '<span class="ru-chip">No alcanza el umbral</span>') + '</div></div></div>';
  return ruDet('TDAH', abierto, cuerpo);
}
var RU_TEAP_ESP = [['lec_prec', 'Lectura: precisión'], ['lec_flu', 'Lectura: velocidad o fluidez'], ['lec_comp', 'Lectura: comprensión'], ['esc_orto', 'Escritura: ortografía'], ['esc_gram', 'Escritura: gramática y puntuación'], ['esc_clar', 'Escritura: claridad u organización'], ['mat_sent', 'Matemáticas: sentido numérico'], ['mat_hech', 'Matemáticas: hechos aritméticos'], ['mat_calc', 'Matemáticas: cálculo'], ['mat_raz', 'Matemáticas: razonamiento']];
function ruDsmTEAp(d, abierto) {
  var crit = [['teap_A', 'A. Dificultad por al menos 6 meses pese a intervención dirigida (cuál y cuánto tiempo)'], ['teap_B', 'B. Rendimiento sustancialmente bajo en pruebas estandarizadas, con impacto (mayor certeza ≈ 1.5 DE por debajo)'], ['teap_C', 'C. Inicio en la edad escolar'], ['teap_D', 'D. No se explica mejor por DI, vista u oído, otro trastorno, adversidad, falta de dominio de la lengua o enseñanza inadecuada']];
  var cuerpo = '<table class="ru-tbl"><thead><tr><th>Criterio</th><th>✓</th><th>Evidencia y fuente</th></tr></thead><tbody>' + crit.map(function (x) {
    return '<tr><td>' + ruEsc(x[1]) + '</td><td><input type="checkbox" data-f="' + x[0] + '"' + (d[x[0]] === true ? ' checked' : '') + '></td><td><input class="ru-in" data-f="' + x[0] + '_ev" value="' + ruEsc(d[x[0] + '_ev']) + '"></td></tr>';
  }).join('') + '</tbody></table><p class="ru-mini" style="margin:8px 0 4px">Especificar:</p><div class="ru-checks">' + RU_TEAP_ESP.map(function (o) { return '<label><input type="checkbox" data-f="teap_esp" data-v="' + o[0] + '"' + (ruHas(d.teap_esp, o[0]) ? ' checked' : '') + '>' + ruEsc(o[1]) + '</label>'; }).join('') +
    '</div><div class="ru-form" style="margin-top:8px"><div class="ru-f"><label>Gravedad</label>' + ruSel('teap_grav', d, RU_GRAV) + '</div></div>' +
    '<p class="ru-mini">Si aún no hay 6 meses de intervención: escribir «dificultad de lectura en estudio», indicar la intervención y reevaluar.</p>';
  return ruDet('Trastorno específico del aprendizaje', abierto, cuerpo);
}
function ruDsmTEA(d, abierto) {
  var cuerpo = '<div class="ru-checks">' + RU_DSM_TEA.map(function (x) { return ruChk('tea_' + x[0], d, x[1]); }).join('') + '</div><p class="ru-mini" style="margin:6px 0">Se requieren A1, A2 y A3, al menos dos de B1 a B4, y C, D y E.</p>' +
    '<div class="ru-form"><div class="ru-f"><label>Nivel de apoyo · comunicación social</label>' + ruSel('tea_nsc', d, [['', '—'], ['1', 'Nivel 1'], ['2', 'Nivel 2'], ['3', 'Nivel 3']]) + '</div><div class="ru-f"><label>Nivel de apoyo · conductas restringidas</label>' + ruSel('tea_nrr', d, [['', '—'], ['1', 'Nivel 1'], ['2', 'Nivel 2'], ['3', 'Nivel 3']]) + '</div>' +
    '<div class="ru-f full"><label>Especificadores</label><div class="ru-checks">' + [['condi', 'Con déficit intelectual'], ['sindi', 'Sin déficit intelectual'], ['conleng', 'Con deterioro del lenguaje'], ['sinleng', 'Sin deterioro del lenguaje'], ['asoc', 'Asociado a otra condición']].map(function (o) { return '<label><input type="checkbox" data-f="tea_esp" data-v="' + o[0] + '"' + (ruHas(d.tea_esp, o[0]) ? ' checked' : '') + '>' + o[1] + '</label>'; }).join('') + '</div></div></div>' +
    '<p class="ru-mini">Error frecuente: descartarlo porque «mira a los ojos» o «tiene amigos». Manual de TEA: pestaña Hipótesis y manuales.</p>';
  return ruDet('Trastorno del espectro autista', abierto, cuerpo);
}
function ruDsmDI(d, abierto) {
  var cuerpo = '<div class="ru-checks">' + ruChk('di_A', d, 'A. Déficit intelectual por evaluación clínica y prueba estandarizada') + ruChk('di_B', d, 'B. Déficit adaptativo que requiere apoyo') + ruChk('di_C', d, 'C. Inicio en el periodo del desarrollo') + '</div>' +
    '<div class="ru-form" style="margin-top:8px"><div class="ru-f"><label>Dominios con déficit</label><div class="ru-checks">' + [['con', 'Conceptual'], ['soc', 'Social'], ['pra', 'Práctico']].map(function (o) { return '<label><input type="checkbox" data-f="di_dom" data-v="' + o[0] + '"' + (ruHas(d.di_dom, o[0]) ? ' checked' : '') + '>' + o[1] + '</label>'; }).join('') + '</div></div>' +
    '<div class="ru-f"><label>Gravedad (por funcionamiento adaptativo, no por CI)</label>' + ruSel('di_grav', d, [['', '—'], ['leve', 'Leve'], ['moderada', 'Moderada'], ['grave', 'Grave'], ['profunda', 'Profunda']]) + '</div></div>' +
    '<p class="ru-mini">Regla: un CI de 68 con conducta adaptativa promedio no es DI; un CI de 72 con déficit adaptativo marcado puede serlo (error de medida ≈ 65 a 75).</p>';
  return ruDet('Discapacidad intelectual', abierto, cuerpo);
}

/* --- Borradores de S6 --- */
function ruPoner(f, txt, d) { d[f] = txt; var el = document.getElementById('rf_' + f); if (el) el.value = txt; }
function ruConfirmarReemplazo(campos, d) { return !campos.some(function (f) { return d[f]; }) || confirm('Algunos campos ya tienen texto. ¿Reemplazarlos con el borrador?'); }
function ruBorradorResumen() {
  var c = RU.caso, d = ruDatos('S6'), d0 = ruD(c, 'S0'), d1 = ruD(c, 'S1');
  if (!ruConfirmarReemplazo(['f_resumen'], d)) return;
  var apl = []; if (ruCapacidad(c).valor !== null || ruD(c, 'S2').raven_pc) apl.push('capacidad general'); if (ruD(c, 'S3').np_AFE) apl.push('NEUROPSI'); if (ruD(c, 'S4').eni_dom) apl.push('ENI-2'); if ((c.Escalas || []).length) apl.push((c.Escalas || []).length + ' escalas');
  var est = ruHipotesis(c).estado, sub = Object.keys(est).filter(function (h) { return est[h] === '↑'; }).map(function (h) { return RU_HIP[h].corto; });
  ruPoner('f_resumen', ruNombre() + ', ' + ruEdadTxt(c) + ', ' + (c.Grado || '') + '. Consulta por: ' + (d0.s0_motivo || c.Motivo || '—') + '. Se aplicó: ' + (apl.join(', ') || '—') + '. Hipótesis que siguen en pie según los datos: ' + (sub.join(', ') || 'ninguna clara') + '.', d);
  ruSucio();
}
function ruRellenarEvidencia() {
  var d = ruDatos('S6'), g = ruHipotesis(RU.caso).grid, n = 0;
  Object.keys(RU_HIP).forEach(function (h) {
    var ap = [], co = [];
    Object.keys(g[h]).forEach(function (col) { g[h][col].txt.forEach(function (t) { var dir = t.charAt(0), txt = t.substring(2) + ' [' + col + ']'; if (dir === '↓') co.push(txt); else ap.push(txt + (dir === '=' ? ' (parcial)' : '')); }); });
    if (!d['ap_' + h] && ap.length) { ruPoner('ap_' + h, ap.join('; '), d); n++; }
    if (!d['co_' + h] && co.length) { ruPoner('co_' + h, co.join('; '), d); n++; }
  });
  ruSucio(); ruToast(n ? 'Evidencia agregada en las celdas vacías' : 'No había celdas vacías con datos que agregar', 'info');
}
function ruNosologico(d) {
  var out = [], t = ruDsmTdah(RU.caso);
  if (t.cumple) out.push('Trastorno por déficit de atención e hiperactividad, presentación ' + t.presentacion + (d.tdah_grav ? ', gravedad ' + d.tdah_grav : '') + ' (' + t.codigo + ').');
  if (d.teap_A && d.teap_B && d.teap_C && d.teap_D) {
    var esp = RU_TEAP_ESP.filter(function (o) { return ruHas(d.teap_esp, o[0]); });
    var lec = esp.filter(function (o) { return /^lec/.test(o[0]); }), esc = esp.filter(function (o) { return /^esc/.test(o[0]); }), mat = esp.filter(function (o) { return /^mat/.test(o[0]); });
    [[lec, 'en la lectura', 'F81.0'], [esc, 'en la expresión escrita', 'F81.81'], [mat, 'en matemáticas', 'F81.2']].forEach(function (z) {
      if (z[0].length) out.push('Trastorno específico del aprendizaje con dificultad ' + z[1] + ' (' + z[0].map(function (o) { return o[1].split(': ')[1]; }).join('; ') + ')' + (d.teap_grav ? ', gravedad ' + d.teap_grav : '') + ' (' + z[2] + ').');
    });
  }
  var A = ['A1', 'A2', 'A3'].every(function (k) { return d['tea_' + k] === true; }), B = ['B1', 'B2', 'B3', 'B4'].filter(function (k) { return d['tea_' + k] === true; }).length;
  if (A && B >= 2 && d.tea_C === true && d.tea_D === true && d.tea_E === true) out.push('Trastorno del espectro autista' + (d.tea_nsc ? ', nivel ' + d.tea_nsc + ' de apoyo en comunicación social' : '') + (d.tea_nrr ? ' y nivel ' + d.tea_nrr + ' en conductas restringidas y repetitivas' : '') + (ruHas(d.tea_esp, 'condi') ? ', con déficit intelectual' : ruHas(d.tea_esp, 'sindi') ? ', sin déficit intelectual' : '') + (ruHas(d.tea_esp, 'conleng') ? ', con deterioro del lenguaje' : ruHas(d.tea_esp, 'sinleng') ? ', sin deterioro del lenguaje' : '') + ' (F84.0).');
  if (d.di_A === true && d.di_B === true && d.di_C === true) { var cod = { leve: 'F70', moderada: 'F71', grave: 'F72', profunda: 'F73' }[d.di_grav] || 'F70-F73'; out.push('Discapacidad intelectual' + (d.di_grav ? ', gravedad ' + d.di_grav : '') + ' (' + cod + ').'); }
  var desc = Object.keys(RU_HIP).filter(function (h) { return d['ver_' + h] === 'Descartada'; }).map(function (h) { return RU_HIP[h].nombre.toLowerCase(); });
  var txt = out.length ? out.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : 'No se cumplen criterios de un trastorno del neurodesarrollo en este momento.';
  if (d.provisional) txt += '\nDiagnóstico provisional: se inician los apoyos y se reevalúa en 6 a 12 meses.';
  if (desc.length) txt += '\nHipótesis descartadas: ' + desc.join(', ') + '.';
  var sec = Object.keys(RU_HIP).filter(function (h) { return d['ver_' + h] === 'Secundaria'; }).map(function (h) { return RU_HIP[h].nombre.toLowerCase(); });
  if (sec.length) txt += '\nFactores secundarios: ' + sec.join(', ') + '.';
  return txt + '\n(Verificar códigos CIE-10-MC en el DSM-5-TR.)';
}

/* --- Perfil por dominios (para formulación funcional e informe) --- */
function ruDominios(c) {
  var D = {}, orden = [];
  function add(dom, nombre, rango, dato) {
    if (!rango) return;
    if (!D[dom]) { D[dom] = { cons: [], alt: [] }; orden.push(dom); }
    var nivel = /Alterado|^Bajo|Extremadamente bajo/.test(rango) ? 'alterado' : /Limítrofe|leve/.test(rango) ? 'leve' : 'ok';   // «Promedio bajo» cuenta como conservado
    if (nivel === 'ok') D[dom].cons.push(nombre); else D[dom].alt.push({ n: nombre, nivel: nivel, dato: dato });
  }
  var d2 = ruD(c, 'S2'), d3 = ruD(c, 'S3'), d4 = ruD(c, 'S4');
  [['ICV', 'Comprensión verbal'], ['IRP', 'Razonamiento perceptual'], ['IMT', 'Memoria de trabajo'], ['IVP', 'Velocidad de procesamiento']].forEach(function (x) {
    var v = d2['wisc_' + x[0]]; if (v !== undefined && v !== '') add(x[1], x[1].toLowerCase(), ruRango(v, 'wisc').txt, 'WISC-IV ' + x[0] + ' ' + v);
  });
  var mapNP = { 'Atención': 'Atención', 'Memoria de trabajo': 'Memoria de trabajo', 'Funciones ejecutivas': 'Funciones ejecutivas', 'Memoria': 'Memoria', 'Evocación': 'Memoria' };
  RU_NEUROPSI.forEach(function (t) { var v = d3['np_' + t[0]]; if (v !== undefined && v !== '') add(mapNP[t[2]], t[1].toLowerCase(), ruRango(v, 'escalar').txt, 'NEUROPSI ' + v); });
  RU_ENI.forEach(function (t) { var v = d4['eni_' + t[0]]; if (v !== undefined && v !== '') add(t[2] === 'Metalingüísticas' ? 'Lenguaje' : t[2], t[1].toLowerCase(), ruRango(v, 'percentil').txt, 'percentil ' + v); });
  if (d4.s4_bender && d4.s4_bender !== 'na') add('Visoespacial', 'integración visomotora (Bender)', d4.s4_bender === 'esperado' ? 'Normal' : 'Bajo', '');
  return { D: D, orden: orden };
}
function ruFuncionalTexto(c) {
  var r = ruDominios(c), cons = [], alt = [];
  r.orden.forEach(function (dom) {
    var x = r.D[dom];
    if (!x.alt.length) cons.push(dom.toLowerCase());
    else {
      var lev = x.alt.filter(function (a) { return a.nivel === 'leve'; }).map(function (a) { return a.n; }), mal = x.alt.filter(function (a) { return a.nivel === 'alterado'; }).map(function (a) { return a.n; });
      if (x.alt.length === 1 && x.alt[0].n === dom.toLowerCase()) { alt.push(dom.toLowerCase() + ' (' + (x.alt[0].nivel === 'leve' ? 'leve' : 'alterado') + ')'); return; }
      alt.push(dom.toLowerCase() + ' (' + [lev.length ? lev.join(', ') + ': leve' : '', mal.length ? mal.join(', ') + ': alterado' : ''].filter(Boolean).join('; ') + ')');
    }
  });
  var cg = ruCapacidad(c);
  return (cg.valor !== null ? 'Capacidad intelectual en rango ' + ruRango(cg.valor, 'wisc').txt.toLowerCase() + ' (' + cg.etiqueta + ' ' + cg.valor + '). ' : '') +
    'Funciones conservadas: ' + (cons.join(', ') || '—') + '. Funciones alteradas: ' + (alt.join('; ') || '—') + '.';
}
function ruFactorCorto(k) { return RU_FACTORES[k].replace(/\s*\(.*\)/, '').toLowerCase(); }
function ruBorradorFormulacion() {
  var c = RU.caso, d = ruDatos('S6');
  if (!ruConfirmarReemplazo(['f_funcional', 'f_sindromico', 'f_nosologico'], d)) return;
  var fun = ruFuncionalTexto(c);
  var L = ruLuria(c), conf = Object.keys(L).filter(function (k) { return L[k].confirmado; });
  var sind = conf.length ? 'Desde el enfoque de la escuela de A. R. Luria, el perfil se explica por ' + (conf.length === 1 ? 'un factor neuropsicológico débil' : conf.length + ' factores neuropsicológicos débiles') + ': ' +
    conf.map(function (k, i) { return '(' + (i + 1) + ') factor de ' + ruFactorCorto(k) + ' (' + RU_FACTOR_ZONA[k] + '), con errores en ' + Object.keys(L[k].tareas).join(', ') + (d['lu_' + k] ? ' [' + d['lu_' + k] + ']' : ''); }).join('; ') + '.' : 'Sin factor confirmado en dos o más tareas: el análisis sindrómico queda abierto.';
  var sec = Object.keys(RU_HIP).filter(function (h) { return d['ver_' + h] === 'Secundaria'; });
  if (sec.length) sind += ' Efecto secundario: ' + sec.map(function (h) { return RU_HIP[h].nombre.toLowerCase(); }).join(', ') + '.';
  ruPoner('f_funcional', fun, d); ruPoner('f_sindromico', sind, d); ruPoner('f_nosologico', ruNosologico(d), d);
  ruSucio();
}
function ruBorradorRecs() {
  var d = ruDatos('S6');
  if (!ruConfirmarReemplazo(['rec_clinicas', 'rec_escolares', 'rec_familiares', 'rec_seguimiento'], d)) return;
  var on = function (h) { return d['ver_' + h] === 'Confirmada' || d['ver_' + h] === 'Provisional'; };
  var L = ruLuria(RU.caso), cl = [], es = [], fa = [];
  if (on('H2')) { cl.push('Intervención especializada de lectura y escritura' + (L.AF.confirmado ? ' con enfoque fonológico (discriminación de fonemas próximos)' : '') + ', 2 a 3 sesiones semanales.'); es.push('Ajustes de evaluación oral y ortografía calificada solo en Español (ver informe escolar).'); fa.push('Lectura compartida diaria de 10 minutos, sin corrección constante.'); }
  if (on('H1')) { cl.push('Valoración por paidopsiquiatría o neuropediatría respecto al tratamiento del TDAH (decisión médica).'); cl.push('Entrenamiento conductual para padres.'); fa.push('Rutina de tareas en bloques de 15 a 20 minutos con pausa.'); es.push('Tareas divididas, consignas breves, tiempo adicional y ubicación cerca de la maestra.'); }
  if (L.RC.confirmado) cl.push('Apoyo externo (visual y verbal) para la regulación de la actividad: planes paso a paso, autoinstrucciones.');
  if (on('H6')) { cl.push('Intervención en comunicación social y anticipación de cambios; valorar terapia ocupacional sensorial si aplica.'); es.push('Agenda visual y aviso de transiciones.'); }
  if (on('H4')) { cl.push('Plan de apoyos según los dominios conceptual, social y práctico; derivación a genética si no hay causa conocida.'); es.push('Ajuste del nivel de complejidad con apoyos concretos.'); }
  if (on('H5') || d.ver_H5 === 'Secundaria') { cl.push('Acompañamiento de la autoestima académica' + (d.ver_H5 === 'Confirmada' ? ' y psicoterapia' : '') + '.'); fa.push('Reconocer el esfuerzo, no solo el resultado.'); }
  if (on('H0')) cl.push('Atención médica pendiente (vista, oído, sueño) antes de reinterpretar.');
  ruPoner('rec_clinicas', cl.map(function (x, i) { return '(' + (i + 1) + ') ' + x; }).join('\n'), d);
  ruPoner('rec_escolares', es.join('\n') || 'Ver informe escolar.', d);
  ruPoner('rec_familiares', fa.join('\n'), d);
  ruPoner('rec_seguimiento', 'Reevaluación neuropsicológica en ' + (d.provisional ? '6 a 12' : '12') + ' meses (NEUROPSI Atención y Memoria y ENI-2) para medir el avance.', d);
  ruSucio();
}

/* =================== S8 · ESCUELA =================== */
function ruVistaS8(d) {
  var aj = d.ajustes || [];
  return '<div class="ru-sec"><h4><span>Barreras para el aprendizaje y la participación → ajustes razonables</span><span class="ru-actions"><button class="ru-btn sm" onclick="ruSugerirAjustes()">✨ Sugerir según diagnóstico</button><button class="ru-btn sm" onclick="ruAjuste(-1)">＋ Fila</button><button class="ru-btn sm pri" onclick="ruImprimirEscolar()">🖨 Informe escolar</button></span></h4><div class="ru-body">' +
    (aj.length ? '<table class="ru-tbl"><thead><tr><th>Lo que se ve en el aula</th><th>Barrera</th><th>Ajuste razonable</th><th>Quién y cuándo</th><th></th></tr></thead><tbody>' + aj.map(function (a, i) {
      return '<tr>' + ['ve', 'barrera', 'ajuste', 'quien'].map(function (k) { return '<td><textarea class="ru-in" style="min-height:48px" data-aj="' + i + '" data-ak="' + k + '">' + ruEsc(a[k]) + '</textarea></td>'; }).join('') + '<td><button class="ru-btn sm warn" onclick="ruAjuste(' + i + ')">✕</button></td></tr>';
    }).join('') + '</tbody></table>' : '<p class="ru-mini">Sin ajustes todavía.</p>') +
    '<p class="ru-mini" style="margin-top:8px">Sin puntajes, sin historia familiar, sin datos médicos innecesarios. El diagnóstico se menciona solo si los padres lo autorizan (devolución, Sesión 6).</p></div></div>';
}
function ruAjuste(i) { var d = ruDatos('S8'); d.ajustes = d.ajustes || []; if (i < 0) d.ajustes.push({ ve: '', barrera: '', ajuste: '', quien: '' }); else d.ajustes.splice(i, 1); ruSucio(); var y = window.scrollY; ruPintarTab(); window.scrollTo(0, y); }
function ruSugerirAjustes() {
  var d = ruDatos('S8'), d6 = ruD(RU.caso, 'S6'), est = ruHipotesis(RU.caso).estado; d.ajustes = d.ajustes || [];
  var n = 0;
  Object.keys(RU_AJUSTES).forEach(function (h) {
    var on = d6['ver_' + h] ? (d6['ver_' + h] === 'Confirmada' || d6['ver_' + h] === 'Provisional') : est[h] === '↑';
    if (!on) return;
    RU_AJUSTES[h].forEach(function (a) { if (!d.ajustes.some(function (x) { return x.ajuste === a[2]; })) { d.ajustes.push({ ve: a[0], barrera: a[1], ajuste: a[2], quien: a[3] }); n++; } });
  });
  ruToast(n ? n + ' ajuste(s) sugerido(s): edítalos para este alumno' : 'No hay ajustes nuevos que sugerir', 'info');
  ruSucio(); var y = window.scrollY; ruPintarTab(); window.scrollTo(0, y);
}

/* =================== RESUMEN =================== */
function ruVistaResumen() {
  var c = RU.caso, fr = ruFranja(ruEdad(c)), al = ruAlertas(c, ruHoy()), est = ruHipotesis(c).estado, sig = ruSiguiente(c), p = ruPlanPruebas(c);
  var h = '<div class="ru-layout"><div>';
  h += '<div class="ru-sec"><h4>Siguiente paso</h4><div class="ru-body"><div class="ru-next" style="font-size:15px">→ ' + ruEsc(sig.txt) + '</div>' + (sig.k !== 'FIN' ? '<button class="ru-btn pri sm" style="margin-top:8px" onclick="ruIrTab(\'' + sig.k + '\')">Ir ahí</button>' : '') + '</div></div>';
  h += '<div class="ru-sec"><h4>Mapa del proceso (T-E-I-N-A-P-I-D-E)</h4><div class="ru-body"><div class="ru-timeline">' + ['S0', 'S1', 'ESC', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'].map(function (k) {
    var s = RU_SES_MAP[k], ses = c.Sesiones[k] || {}, st = ses.Estado || 'PENDIENTE';
    if (k === 'ESC') { var E = c.Escalas || []; st = !E.length ? 'PENDIENTE' : E.every(function (x) { return x.Estado === 'CALIFICADA' || x.Estado === 'NO_APLICA'; }) ? 'COMPLETA' : 'EN_CURSO'; }
    var info = k === 'ESC' ? ((c.Escalas || []).length + ' escalas · ' + (c.Escalas || []).filter(function (x) { return x.Estado === 'CALIFICADA'; }).length + ' calificadas') : (ses.FechaCierre ? 'cerrada ' + String(ses.FechaCierre).substring(0, 10) : ses.FechaPlan ? 'programada ' + ses.FechaPlan : st.replace('_', ' ').toLowerCase());
    return '<div class="ru-tl" onclick="ruIrTab(\'' + k + '\')"><span class="ru-dot ' + st + '"></span><span><b>' + ruEsc(s.corto) + '</b> <span class="ru-mini">' + ruEsc(s.con) + ' · ' + ruEsc(s.dur) + '</span></span><span class="ru-mini">' + ruEsc(info) + '</span></div>';
  }).join('') + '</div></div></div>';
  h += '<div class="ru-sec"><h4>Plan de pruebas para ' + ruEsc(ruPrimerNombre()) + '</h4><div class="ru-body"><div class="ru-kv"><b>Sesión 2</b><span>' + p.S2.map(ruEsc).join('<br>') + '</span><b>Sesión 3</b><span>' + p.S3.map(ruEsc).join('<br>') + '</span><b>Profundidad A (si el tamizaje sale bajo)</b><span>' + p.S4.map(ruEsc).join('<br>') + '</span><b>Dominios</b><span>' + p.S4dom.map(function (x) { return ruEsc(x.txt); }).join('<br>') + '</span>' + (p.avisos.length ? '<b>Ojo</b><span>' + p.avisos.map(ruEsc).join('<br>') + '</span>' : '') + '</div></div></div>';
  var ev = (c.Eventos || []).slice(-15).reverse();
  h += '<div class="ru-sec"><h4>Bitácora del caso</h4><div class="ru-body">' + (ev.length ? '<table class="ru-tbl"><tbody>' + ev.map(function (e) { return '<tr><td class="ru-mini" style="white-space:nowrap">' + ruEsc(e.Fecha) + '</td><td>' + ruEsc(e.Sesion) + '</td><td>' + (e.Hipotesis ? '<b>' + ruEsc(e.Hipotesis) + ' ' + ruEsc(e.Direccion) + '</b> ' : '') + ruEsc(e.Dato) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="ru-mini">Sin movimientos todavía.</p>') + '</div></div>';
  h += '</div><div class="ru-side">';
  h += '<div class="ru-card"><h5>Paciente</h5><div class="ru-kv"><b>Edad</b><span>' + ruEsc(ruEdadTxt(c)) + '</span><b>Franja</b><span>' + ruEsc(fr.txt) + '</span><b>Nacimiento</b><span><input type="date" class="ru-in" style="padding:3px 6px" value="' + ruEsc(c.FechaNacimiento || '') + '" onchange="ruCampoCaso(\'FechaNacimiento\', this.value)"></span><b>Escuela</b><span><input class="ru-in" style="padding:3px 6px" value="' + ruEsc(c.Escuela || '') + '" onchange="ruCampoCaso(\'Escuela\', this.value)"></span><b>Grado</b><span><input class="ru-in" style="padding:3px 6px" value="' + ruEsc(c.Grado || '') + '" onchange="ruCampoCaso(\'Grado\', this.value)"></span><b>Motivo</b><span>' + ruEsc(c.Motivo || '—') + '</span>' + (c.Expediente && c.Expediente.CarpetaDriveUrl ? '<b>Carpeta</b><span><a href="' + ruEsc(c.Expediente.CarpetaDriveUrl) + '" target="_blank">Abrir en Drive</a></span>' : '') + '</div>' + (fr.cuidar ? '<p class="ru-mini" style="margin-top:8px">' + ruEsc(fr.cuidar) + '</p>' : '') + '</div>';
  h += '<div class="ru-card"><h5>Alertas</h5>' + (al.length ? al.map(function (a) { return '<div class="ru-al ' + a.nivel + '">' + ruEsc(a.txt) + '</div>'; }).join('') : '<p class="ru-mini">Sin alertas.</p>') + '</div>';
  h += '<div class="ru-card"><h5>Hipótesis</h5><div class="ru-chips">' + Object.keys(RU_HIP).map(function (k) { var e = est[k]; return '<span class="ru-chip ' + (e === '↑' ? 'up' : e === '=' ? 'eq' : e === '↓' ? 'down' : '') + '">' + k + ' ' + RU_HIP[k].corto + ' ' + (e || '·') + '</span>'; }).join('') + '</div></div>';
  h += ruPaqueteCard();
  h += '<div class="ru-card"><h5>Caso</h5>' + (c.Estado === 'CERRADO' ? '<button class="ru-btn sm" onclick="ruReabrirCaso()">Reabrir caso</button>' : '<button class="ru-btn sm warn" onclick="ruCerrarCaso()">Cerrar caso</button>') + '<p class="ru-mini" style="margin-top:6px">Reevaluación: ' + ruEsc(c.FechaReevaluacion || 'sin fecha') + '</p></div>';
  return h + '</div></div>';
}
function ruCampoCaso(k, v) { var p = {}; p[k] = v; RU.caso[k] = v; ruApi('ruta_actualizarCaso', [RU.caso.CasoID, p], function () { ruToast('Actualizado'); ruPintarCaso(); }); }
function ruCerrarCaso() { var m = prompt('Motivo del cierre (alta, abandono, derivación…):', 'Evaluación concluida'); if (m === null) return; ruApi('ruta_cerrarCaso', [RU.caso.CasoID, m], function () { ruToast('Caso cerrado'); ruVolver(); }); }
function ruReabrirCaso() { ruApi('ruta_reabrirCaso', [RU.caso.CasoID], function () { ruAbrirCaso(RU.caso.CasoID, 'RES'); }); }

/* =================== PUNTAJES (Anexo 4) =================== */
function ruTablaPuntajes() {
  var c = RU.caso, filas = [];
  function push(prueba, lista) { (lista || []).forEach(function (p) { filas.push([prueba, p.Medida, p.Puntaje, p.Tipo, p.Rango, p.Observacion || '', p.Factor || '']); }); }
  var p2 = ruPuntajesS2(ruD(c, 'S2')); Object.keys(p2).forEach(function (k) { push(k, p2[k]); });
  push('NEUROPSI A y M', ruPuntajesS3(ruD(c, 'S3'))['NEUROPSI A y M']);
  var p4 = ruPuntajesS4(ruD(c, 'S4')); Object.keys(p4).forEach(function (k) { push(k, p4[k]); });
  var e = ruEdad(c);
  (c.Escalas || []).filter(function (x) { return x.Estado === 'CALIFICADA' || x.Estado === 'DEVUELTA'; }).forEach(function (x) {
    var def = RU_ESCALAS[x.Instrumento] || { campos: [] };
    var val = def.campos.map(function (cp) { var v = (x.Resultado || {})[cp[0]]; return v !== undefined && v !== '' ? cp[1].replace(/\(.*\)/, '').trim() + ': ' + v : ''; }).filter(Boolean).join(' · ');
    filas.push([x.Instrumento, x.Informante, val, 'Escala', ruEscalaElevada(x, e) ? 'Elevada' : 'No elevada', x.Notas ? String(x.Notas).substring(0, 160) : '', '']);
  });
  return filas;
}
function ruVistaPuntajes() {
  var f = ruTablaPuntajes();
  return '<div class="ru-sec"><h4><span>Hoja de resumen de puntajes (Anexo 4)</span><button class="ru-btn sm" onclick="ruImprimirPuntajes()">🖨 Imprimir</button></h4><div class="ru-body">' +
    (f.length ? '<table class="ru-tbl"><thead><tr><th>Prueba</th><th>Medida</th><th>Puntaje</th><th>Tipo</th><th>Rango</th><th>Observación cualitativa</th><th>Factor</th></tr></thead><tbody>' + f.map(function (r) {
      var cls = /Alterado|Clínico|Elevada$|Bajo/.test(r[4]) ? 'bad' : /Limítrofe|leve|Elevado/.test(r[4]) ? 'warn' : /Normal|Alto|No elevada/.test(r[4]) ? 'ok' : 'soft';
      return '<tr><td>' + ruEsc(r[0]) + '</td><td>' + ruEsc(r[1]) + '</td><td><b>' + ruEsc(r[2]) + '</b></td><td class="ru-mini">' + ruEsc(r[3]) + '</td><td>' + (r[4] ? '<span class="ru-rg ' + cls + '">' + ruEsc(r[4]) + '</span>' : '') + '</td><td class="ru-mini">' + ruEsc(r[5]) + '</td><td class="ru-mini">' + ruEsc(r[6]) + '</td></tr>';
    }).join('') + '</tbody></table>' : '<p class="ru-mini">Aún no hay puntajes. Se llenan solos desde las sesiones 2, 3 y 4 y desde las escalas.</p>') +
    '<p class="ru-mini" style="margin-top:8px">Rangos rápidos: estándar 85-115 normal, 70-84 limítrofe o leve, ≤ 69 alterado · escalar 7-13 normal, 4-6 limítrofe, ≤ 3 alterado · T de problemas ≥ 65 elevado · confirma siempre las categorías de cada manual.</p></div></div>';
}

/* =================== HIPÓTESIS Y MANUALES =================== */
function ruVistaHipotesis() {
  var c = RU.caso, H = ruHipotesis(c), d6 = ruD(c, 'S6');
  var h = '<div class="ru-sec"><h4>Ficha de hipótesis (Anexo 2): cómo se ha movido cada una</h4><div class="ru-body"><table class="ru-tbl ru-hgrid"><thead><tr><th>Hipótesis</th>' + H.cols.map(function (x) { return '<th>' + (x === 'ESC' ? 'Escalas' : x) + '</th>'; }).join('') + '<th>Veredicto (gabinete)</th></tr></thead><tbody>' +
    Object.keys(RU_HIP).map(function (k) {
      return '<tr><td><b>' + k + '</b> ' + ruEsc(RU_HIP[k].nombre) + '</td>' + H.cols.map(function (col) { var x = H.grid[k][col]; return '<td>' + ruFlecha(x ? x.dir : '', x ? x.txt.join('\n') : '') + '</td>'; }).join('') + '<td>' + ruEsc(d6['ver_' + k] || '—') + '</td></tr>';
    }).join('') + '</tbody></table><p class="ru-mini" style="margin-top:6px">↑ sube · ↓ baja · = se mantiene o datos mezclados. Pasa el cursor sobre cada flecha para ver el dato que la movió.</p></div></div>';
  h += '<div class="ru-sec"><h4>Detalle del razonamiento</h4><div class="ru-body">' + Object.keys(RU_HIP).map(function (k) {
    var lines = []; H.cols.forEach(function (col) { var x = H.grid[k][col]; if (x) x.txt.forEach(function (t) { lines.push('[' + col + '] ' + t); }); });
    return lines.length ? '<p style="margin-bottom:6px"><b>' + k + ' ' + ruEsc(RU_HIP[k].corto) + ':</b> <span class="ru-mini">' + lines.map(ruEsc).join(' · ') + '</span></p>' : '';
  }).join('') + '</div></div>';
  var man = [['MANUAL_618', '📘', 'Manual 6 a 18 años', 'La ruta general que sigue este módulo.', ''], ['MANUAL_TDAH', '⚡', 'Manual de TDAH', 'Profundización si H1 se confirma o queda provisional.', 'H1'], ['MANUAL_TEA', '🧩', 'Manual de TEA', 'Rama A: ADOS-2, ADI-R, camuflaje, niveles de apoyo.', 'H6'], ['MANUAL_DI', '🧠', 'Manual de discapacidad intelectual', 'Rama B: las tres patas (inteligencia, conducta adaptativa, fecha).', 'H4']];
  h += '<div class="ru-sec"><h4>Pestañas por hipótesis y manuales</h4><div class="ru-body"><div class="ru-grid-cards">' + man.map(function (m) {
    var cfg = ruCfg(m[0]), est = m[4] ? (d6['ver_' + m[4]] || H.estado[m[4]] || 'sin datos') : '';
    return '<div class="ru-card"><div class="ru-manual"><span class="ico">' + m[1] + '</span><div><h4>' + ruEsc(cfg.Nombre || m[2]) + '</h4><p class="ru-mini">' + ruEsc(m[3]) + '</p>' + (m[4] ? '<p class="ru-mini">Estado en este caso: <b>' + ruEsc(est) + '</b></p>' : '') +
      (cfg.Url ? '<a class="ru-btn sm" href="' + ruEsc(cfg.Url) + '" target="_blank" rel="noopener">Abrir manual</a>' : '<button class="ru-btn sm" onclick="ruAbrirConfig()">Agregar enlace</button>') +
      (m[4] ? ' <span class="ru-chip">Módulo de seguimiento específico: próxima entrega</span>' : '') + '</div></div></div>';
  }).join('') + '</div></div></div>';
  return h;
}

/* =================== INFORMES =================== */
var RU_INF_SEC = [['1', '1. Datos de identificación'], ['2', '2. Motivo de consulta'], ['3', '3. Revisión de registros'], ['4', '4. Historia y antecedentes'], ['5', '5. Observación comportamental'], ['6', '6. Pruebas administradas'], ['7', '7. Resultados por dominio'], ['8', '8. Resumen e impresión diagnóstica'], ['9', '9. Recomendaciones'], ['10', '10. Nombre y firma']];
function ruVistaInformes() {
  var inf = (RU.caso.Diagnostico && RU.caso.Diagnostico.informe) || {};
  var h = '<div class="ru-sec"><h4><span>Informe neuropsicológico (Ardila y Ostrosky, diez apartados)</span><span class="ru-actions"><button class="ru-btn sm" onclick="ruGenerarInforme()">✨ Generar borrador desde los datos</button><button class="ru-btn sm" onclick="ruGuardarInforme()">💾 Guardar</button><button class="ru-btn sm" onclick="ruImprimirInforme()">🖨 Imprimir / PDF</button><button class="ru-btn sm pri" onclick="ruInformeDoc()">📄 Crear Google Doc</button></span></h4><div class="ru-body">' +
    '<p class="ru-mini" style="margin-bottom:10px">Reglas de redacción: cada afirmación con su dato · separar observación de interpretación · «presenta», «muestra» (no «sufre», «padece», «retraso», «anormal») · siempre fortalezas · recomendaciones con quién, qué y cuándo · decir qué no se pudo evaluar · nunca «certificar aptitud».</p>' +
    RU_INF_SEC.map(function (s) { return '<div class="ru-f full" style="margin-bottom:10px"><label>' + ruEsc(s[1]) + '</label><textarea id="ru-inf-' + s[0] + '" data-inf="' + s[0] + '" style="min-height:' + (s[0] === '7' || s[0] === '8' ? 200 : 90) + 'px">' + ruEsc(inf[s[0]] || '') + '</textarea></div>'; }).join('') + '</div></div>';
  h += '<div class="ru-sec"><h4>Otros documentos</h4><div class="ru-body"><div class="ru-actions">' +
    '<button class="ru-btn" onclick="ruImprimirEscolar()">🏫 Informe para la escuela</button>' +
    '<button class="ru-btn" onclick="ruImprimirOtraInst()">🏥 Informe para otra institución</button>' +
    '<button class="ru-btn" onclick="ruImprimirFamilia()">👪 Resumen de una página para la familia</button>' +
    '<button class="ru-btn" onclick="ruImprimirPuntajes()">📊 Hoja de puntajes</button></div></div></div>';
  return h;
}
function ruGuardarInforme(cb, silencioso) {
  var c = RU.caso; c.Diagnostico = c.Diagnostico || {}; c.Diagnostico.informe = c.Diagnostico.informe || {};
  var len = JSON.stringify(c.Diagnostico).length;
  if (len > 45000) { ruToast('El informe es demasiado largo para guardarse en la hoja (' + len + ' caracteres). Crea el Google Doc.', 'error'); cb && cb(); return; }
  RU.busy = true; ruMarcarGuardado('Guardando…');
  ruApi('ruta_actualizarCaso', [c.CasoID, { Diagnostico: c.Diagnostico }], function () { RU.busy = false; RU.dirty = false; RU.infDirty = false; ruMarcarGuardado(); if (!silencioso) ruToast('Informe guardado'); cb && cb(); }, function () { RU.busy = false; });
}
function ruLista(arr) { return arr.filter(Boolean).join('; '); }
function ruGenerarInforme() {
  var c = RU.caso, d0 = ruD(c, 'S0'), d1 = ruD(c, 'S1'), d2 = ruD(c, 'S2'), d3 = ruD(c, 'S3'), d4 = ruD(c, 'S4'), d6 = ruD(c, 'S6'), exp = c.Expediente || {};
  var inf = (c.Diagnostico && c.Diagnostico.informe) || {};
  if (Object.keys(inf).some(function (k) { return inf[k]; }) && !confirm('Se reemplazará el texto actual del informe con un borrador nuevo. ¿Continuar?')) return;
  var f2 = c.Sesiones.S2 && c.Sesiones.S2.FechaInicio, f4 = c.Sesiones.S4 && (c.Sesiones.S4.FechaCierre || c.Sesiones.S4.FechaInicio);
  var S = {};
  S['1'] = 'Nombre: ' + ruNombre() + '. Fecha de nacimiento: ' + (c.FechaNacimiento || '[fecha]') + '. Edad: ' + ruEdadTxt(c) + '. Escolaridad: ' + (c.Grado || '[grado]') + (c.Escuela ? ', ' + c.Escuela : '') + '. Lateralidad: ' + (exp.Lateralidad || '[lateralidad]') + '. Lenguas: ' + ruLista([d1.s1_lengua_casa ? d1.s1_lengua_casa + ' (casa)' : '', d1.s1_lengua_lectura && d1.s1_lengua_lectura !== 'es' ? 'aprendió a leer en ' + ({ en: 'inglés', otra: 'otra lengua' }[d1.s1_lengua_lectura]) : '']) + '. Evaluación: del ' + (f2 ? String(f2).substring(0, 10) : '[fecha]') + ' al ' + (f4 ? String(f4).substring(0, 10) : '[fecha]') + '. Evaluador: ' + (d6.firma_nombre || '[nombre, cédula]') + '.';
  S['2'] = ruLista([d0.s0_quien_pide ? 'Solicita la evaluación: ' + ({ padres: 'los padres', escuela: 'la escuela', medico: 'el médico', otro: 'otro' }[d0.s0_quien_pide]) : '', d1.s1_mot_maestra ? 'La maestra refiere: «' + d1.s1_mot_maestra + '»' : '', d1.s1_mot_madre ? 'La madre refiere: «' + d1.s1_mot_madre + '»' : '', d1.s1_mot_padre ? 'El padre refiere: «' + d1.s1_mot_padre + '»' : '', !d1.s1_mot_madre && d0.s0_motivo ? 'Motivo: «' + d0.s0_motivo + '»' : '']) + '.';
  S['3'] = ruLista([d1.s1_boletas ? 'Boletas: ' + d1.s1_boletas : '', d4.s4_registros, d2.s2_vista ? 'Agudeza visual: ' + d2.s2_vista : '', d2.s2_oido ? 'audiometría: ' + d2.s2_oido : '']) + '.';
  S['4'] = ruLista([d1.s1_complic === 'si' ? 'Embarazo con complicaciones' : (d1.s1_semanas ? 'Embarazo de ' + d1.s1_semanas + ' semanas sin complicaciones referidas' : ''), d1.s1_camino ? 'caminó a los ' + d1.s1_camino + ' meses' : '', d1.s1_palabras ? 'primeras palabras a los ' + d1.s1_palabras + ' meses' : '', d1.s1_frases ? 'frases a los ' + d1.s1_frases + ' meses' : '', d1.s1_apoyo === 'si' ? 'ha recibido ' + (d1.s1_apoyo_tipo || 'apoyo') + (d1.s1_apoyo_meses ? ' durante ' + d1.s1_apoyo_meses + ' meses' : '') + (d1.s1_apoyo_mejoria ? ' con respuesta ' + d1.s1_apoyo_mejoria : '') : '', d1.s1_aten_ej, d1.s1_horas_sueno ? 'duerme ' + d1.s1_horas_sueno + ' horas' : '', d1.s1_amigos === 'si' ? 'relación con pares adecuada' : '', (d1.s1_fam || []).length ? 'antecedentes familiares de ' + (d1.s1_fam || []).join(', ') : '', d1.s1_fortalezas ? 'Fortalezas: ' + d1.s1_fortalezas : '']) + '.';
  S['5'] = ruLista([d2.s2_conducta, d3.s3_conducta, d2.em_animo ? 'Ánimo: ' + d2.em_animo : '', d2.em_atencion ? 'Atención en la entrevista: ' + d2.em_atencion : '']) + '. ' + ruCondicionesTexto(c);
  var pr = ['Entrevista clínica a padres' + (ruEdad(c) >= 12 ? ' y al paciente' : '')];
  if (ruNum(d2.wisc_CIT) !== null || ruNum(d2.wisc_ICG) !== null) pr.push('Escala de Inteligencia de Wechsler para Niños, 4.ª ed. (WISC-IV)');
  if (d2.beta_ci) pr.push('BETA-III'); if (d2.raven_pc) pr.push('Matrices progresivas de Raven');
  if (d3.np_AFE || d3.np_TOT) pr.push('NEUROPSI Atención y Memoria (' + (d3.s3_edicion || '[edición]') + ')');
  if (Object.keys(d4).some(function (k) { return /^eni_/.test(k) && k !== 'eni_dom' && d4[k] !== ''; })) pr.push('Evaluación Neuropsicológica Infantil, 2.ª ed. (ENI-2), dominios seleccionados');
  if (d4.s4_bender && d4.s4_bender !== 'na') pr.push('Test Gestáltico Visomotor de Bender, sistema Koppitz');
  var esc = {}; (c.Escalas || []).filter(function (x) { return x.Estado === 'CALIFICADA' || x.Estado === 'DEVUELTA'; }).forEach(function (x) { (esc[x.Instrumento] = esc[x.Instrumento] || []).push(x.Informante.toLowerCase()); });
  Object.keys(esc).forEach(function (k) { pr.push(k + ' (' + esc[k].join(', ') + ')'); });
  S['6'] = pr.join('; ') + '.' + ruNotaNormas(pr) + ruNotaEnLinea(c);
  var cg = ruCapacidad(c), r7 = [];
  if (cg.valor !== null) r7.push('Capacidad intelectual: rango ' + ruRango(cg.valor, 'wisc').txt.toLowerCase() + ' (' + cg.etiqueta + ' ' + cg.valor + ')' + (ruNum(d2.wisc_ICV) !== null ? '. ICV ' + d2.wisc_ICV + ', IRP ' + d2.wisc_IRP + ', IMT ' + d2.wisc_IMT + ', IVP ' + d2.wisc_IVP : '') + '.');
  if (d3.np_orient) r7.push('Orientación: ' + (d3.np_orient === 'normal' ? 'conservada' : 'alterada') + '.');
  var dm = ruDominios(c);
  dm.orden.forEach(function (dom) {
    if (/Comprensión verbal|Razonamiento perceptual|Memoria de trabajo|Velocidad/.test(dom) && !dm.D[dom].alt.length) return;
    var x = dm.D[dom];
    r7.push(dom + ': ' + (x.alt.length ? x.alt.map(function (a) { return a.n + ' ' + (a.nivel === 'leve' ? 'disminuida' : 'muy por debajo de lo esperado') + (a.dato ? ' (' + a.dato + ')' : ''); }).join('; ') + (x.cons.length ? '; conservado: ' + x.cons.join(', ') : '') : 'conservada (' + x.cons.join(', ') + ')') + '.' + (dom === 'Memoria' && ruHas(d3.npe_evoc_esp, 'mejora_claves') ? ' La evocación mejora con claves y reconocimiento: dificultad de recuperación, no de almacenamiento.' : ''));
  });
  if (d3.np_AFE) r7.push('Índices NEUROPSI: atención y funciones ejecutivas ' + d3.np_AFE + (d3.np_MEM ? ', memoria ' + d3.np_MEM : '') + (d3.np_TOT ? ', total ' + d3.np_TOT : '') + '.');
  if (d4.s4_bender && d4.s4_bender !== 'na') r7.push('Visomotor: Bender-Koppitz ' + (d4.s4_bender === 'esperado' ? 'dentro de lo esperado' : 'por debajo de lo esperado') + (d4.s4_bender_obs ? ' (' + d4.s4_bender_obs + ')' : '') + '.');
  var e = ruEdad(c), el = (c.Escalas || []).filter(function (x) { return (x.Estado === 'CALIFICADA' || x.Estado === 'DEVUELTA'); });
  if (el.length) r7.push('Conducta, emoción y adaptación: ' + el.map(function (x) { return x.Instrumento + ' ' + x.Informante.toLowerCase() + ': ' + (ruEscalaElevada(x, e) ? 'elevada' : 'sin elevación') + (x.Resultado && x.Resultado.inat !== undefined ? ' (inatención ' + x.Resultado.inat + '/9, hiperactividad ' + (x.Resultado.hi || 0) + '/9)' : ''); }).join('; ') + '.');
  S['7'] = r7.join('\n');
  S['8'] = ruIntegracionTexto(c) + '\n\nNivel funcional. ' + (d6.f_funcional || '[completar en Integración]') + '\n\nNivel sindrómico. ' + (d6.f_sindromico || '[completar en Integración]') + '\n\nNivel nosológico (DSM-5-TR).\n' + (d6.f_nosologico || '[completar en Integración]');
  S['9'] = ruLista([d6.rec_clinicas ? 'Clínicas.\n' + d6.rec_clinicas : '', d6.rec_escolares ? '\nEscolares.\n' + d6.rec_escolares : '', d6.rec_familiares ? '\nFamiliares.\n' + d6.rec_familiares : '', d6.rec_seguimiento ? '\nSeguimiento.\n' + d6.rec_seguimiento : '']).replace(/; \n/g, '\n') || '[completar en Integración, paso 7]';
  S['10'] = (d6.firma_nombre || '[Nombre del evaluador]') + ', cédula profesional ' + (d6.firma_cedula || '[cédula]') + (d6.firma_super ? ' · ' + d6.firma_super : '') + ' · ' + (d6.firma_fecha || ruHoy()) + '. Este informe es confidencial, está dirigido a los padres o tutores y refleja el funcionamiento del paciente al momento de la evaluación.';
  c.Diagnostico = c.Diagnostico || {}; c.Diagnostico.informe = S;
  RU_INF_SEC.forEach(function (s) { var t = document.getElementById('ru-inf-' + s[0]); if (t) t.value = S[s[0]]; });
  RU.dirty = true; ruGuardarInforme(null, true); ruToast('Borrador generado: revísalo y edítalo antes de entregar', 'info');
}
function ruInformeDoc() {
  var inf = (RU.caso.Diagnostico && RU.caso.Diagnostico.informe) || {};
  if (!Object.keys(inf).some(function (k) { return inf[k]; })) { ruToast('Primero genera o escribe el informe', 'error'); return; }
  var secs = RU_INF_SEC.map(function (s) { return { titulo: s[1], parrafos: String(inf[s[0]] || '').split(/\n+/) }; });
  var filas = ruTablaPuntajes(); if (filas.length) secs.push({ titulo: 'Anexo. Tabla de puntajes', parrafos: [{ tabla: [['Prueba', 'Medida', 'Puntaje', 'Tipo', 'Rango']].concat(filas.map(function (r) { return r.slice(0, 5).map(String); })) }] });
  ruToast('Creando el documento en tu Drive…', 'info');
  ruApi('ruta_crearInformeDoc', [RU.caso.CasoID, 'Informe neuropsicológico · ' + ruNombre(), secs], function (res) {
    ruModal('<h3>Documento creado</h3><p>Se guardó en la carpeta del paciente (si tiene una).</p><p style="margin-top:10px"><a class="ru-btn pri" href="' + ruEsc(res.url) + '" target="_blank" rel="noopener">Abrir el Google Doc</a></p><div style="text-align:right"><button class="ru-btn" onclick="ruCerrarModal()">Cerrar</button></div>');
  });
}

/* --- Impresión --- */
function ruImprimir(titulo, cuerpo, ventana) {
  var w = ventana && !ventana.closed ? ventana : window.open('', '_blank');
  if (!w) { ruToast('El navegador bloqueó la ventana emergente: permítela para imprimir', 'error'); return; }
  w.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>' + ruEsc(titulo) + '</title><style>body{font-family:Georgia,"Source Serif 4",serif;max-width:780px;margin:30px auto;color:#14251d;line-height:1.5;font-size:13.5px;padding:0 24px}h1{font-size:20px;border-bottom:2px solid #2e7359;padding-bottom:6px}h2{font-size:15px;color:#245c47;margin-top:18px}table{width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:11.5px;margin:6px 0}th,td{border:1px solid #c2cbc5;padding:4px 6px;text-align:left;vertical-align:top}th{background:#eef1ee}.m{font-family:Arial,sans-serif;font-size:11px;color:#51665b}p{white-space:pre-wrap;margin:4px 0}@media print{button{display:none}}</style></head><body><button onclick="window.print()" style="float:right">Imprimir / guardar PDF</button>' + cuerpo + '</body></html>');
  w.document.close();
}
function ruImprimirInforme() {
  var inf = (RU.caso.Diagnostico && RU.caso.Diagnostico.informe) || {};
  var filas = ruTablaPuntajes();
  ruImprimir('Informe · ' + ruNombre(), '<h1>INFORME DE EVALUACIÓN NEUROPSICOLÓGICA</h1>' + RU_INF_SEC.map(function (s) { return '<h2>' + ruEsc(s[1]) + '</h2><p>' + ruEsc(inf[s[0]] || '') + '</p>'; }).join('') +
    (filas.length ? '<h2>Anexo. Tabla de puntajes</h2>' + ruTablaHtml(['Prueba', 'Medida', 'Puntaje', 'Tipo', 'Rango'], filas.map(function (r) { return r.slice(0, 5); })) : ''));
}
function ruTablaHtml(head, rows) { return '<table><thead><tr>' + head.map(function (h) { return '<th>' + ruEsc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + ruEsc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }
function ruImprimirPuntajes() { ruImprimir('Puntajes · ' + ruNombre(), '<h1>Hoja de resumen de puntajes</h1><p class="m">' + ruEsc(ruNombre()) + ' · ' + ruEsc(ruEdadTxt(RU.caso)) + ' · ' + ruEsc(ruHoy()) + '</p>' + ruTablaHtml(['Prueba', 'Medida', 'Puntaje', 'Tipo', 'Rango', 'Observación', 'Factor'], ruTablaPuntajes())); }
function ruImprimirEscolar() {
  var c = RU.caso, d8 = ruD(c, 'S8'), d7 = ruD(c, 'S7'), d1 = ruD(c, 'S1'), d6 = ruD(c, 'S6');
  var dx = d7.s7_comparte === 'todo' ? (d6.f_nosologico || '').split('\n').filter(function (l) { return /^\d\./.test(l); }).map(function (l) { return l.replace(/\s*\([A-Z]\d.*?\)\.?$/, '.'); }).join(' ') : '';
  ruImprimir('Informe escolar · ' + ruNombre(), '<h1>INFORME PARA EL EQUIPO ESCOLAR</h1><p class="m">Alumno: ' + ruEsc(ruNombre()) + ' · Grado: ' + ruEsc(c.Grado || '') + ' · Fecha: ' + ruEsc(ruHoy()) + ' · Elaboró: ' + ruEsc(d6.firma_nombre || '') + ' · Autorización de los padres: ' + ruEsc({ todo: 'sí, incluye diagnóstico', ajustes: 'solo ajustes, sin diagnóstico', nada: 'no autorizada' }[d7.s7_comparte] || '[pendiente]') + '</p>' +
    '<h2>Para qué se evaluó</h2><p>' + ruEsc(c.Motivo || 'A solicitud de la familia y de la escuela.') + '</p>' +
    (dx ? '<h2>Diagnóstico (con autorización)</h2><p>' + ruEsc(dx) + '</p>' : '') +
    '<h2>Cómo aprende mejor (fortalezas)</h2><p>' + ruEsc(d1.s1_fortalezas || '[fortalezas con hechos]') + '</p>' +
    '<h2>Barreras para el aprendizaje y la participación, y ajustes razonables</h2>' + ruTablaHtml(['Lo que se ve en el aula', 'Barrera', 'Ajuste razonable', 'Quién y cuándo'], (d8.ajustes || []).map(function (a) { return [a.ve, a.barrera, a.ajuste, a.quien]; })) +
    '<h2>Qué esperamos ver y cómo avisarnos</h2><p>' + ruEsc(d8.s8_esperado || '[qué y en cuánto tiempo]') + (d8.s8_fecha_rev ? '\nRevisión conjunta: ' + d8.s8_fecha_rev : '') + '</p><p class="m">Documento confidencial para uso exclusivo del personal docente y de apoyo que atiende al alumno.</p>');
}
function ruImprimirOtraInst() {
  var preg = prompt('¿Qué se solicita a la otra institución?', 'Se solicita valoración del tratamiento farmacológico del TDAH.'); if (preg === null) return;
  var c = RU.caso, d6 = ruD(c, 'S6'), cg = ruCapacidad(c);
  ruImprimir('Interconsulta · ' + ruNombre(), '<h1>Informe para otra institución</h1><p class="m">' + ruEsc(ruNombre()) + ' · ' + ruEsc(ruEdadTxt(c)) + ' · ' + ruEsc(ruHoy()) + '</p><h2>Pregunta</h2><p>' + ruEsc(preg) + '</p><h2>Resumen de hallazgos</h2><p>' + ruEsc((cg.valor !== null ? cg.etiqueta + ' ' + cg.valor + '. ' : '') + (ruD(c, 'S3').np_AFE ? 'NEUROPSI atención y FE ' + ruD(c, 'S3').np_AFE + '; memoria ' + (ruD(c, 'S3').np_MEM || '—') + '. ' : '') + '\n' + (d6.f_nosologico || '')) + '</p><h2>Qué se ha hecho y qué se pide</h2><p>' + ruEsc(d6.rec_clinicas || '') + '</p><p class="m">' + ruEsc(d6.firma_nombre || '') + ' · ' + ruEsc(d6.firma_cedula || '') + '</p>');
}
function ruImprimirFamilia() {
  var d7 = ruD(RU.caso, 'S7');
  ruImprimir('Resumen para la familia', '<h1>Resumen de la evaluación de ' + ruEsc(ruPrimerNombre()) + '</h1><h2>Qué encontramos</h2><p>' + ruEsc(d7.s7_tiene || '') + '</p><h2>Qué no tiene</h2><p>' + ruEsc(d7.s7_notiene || '') + '</p><h2>Qué sigue</h2><p>' + ruEsc(d7.s7_plan || '') + '</p>' + (d7.s7_reeval ? '<h2>Reevaluación</h2><p>' + ruEsc(d7.s7_reeval) + '</p>' : '') + '<p class="m">«' + ruEsc(ruPrimerNombre()) + ' es el mismo de ayer. Ahora sabemos cómo ayudarle».</p>');
}
function ruImprimirSesion() {
  var k = RU.tab, s = RU_SES_MAP[k], d = ruDatos(k), ctx = ruCtx();
  var rows = [];
  (s.bloques || []).forEach(function (b) { if (!ruVisible(b.show, ctx)) return; b.campos.forEach(function (f) { if (!ruVisible(f.show, ctx)) return; var v = d[f.id]; if (Array.isArray(v)) v = v.map(function (x) { var o = (f.opts || []).filter(function (op) { return op[0] === x; })[0]; return o ? o[1] : x; }).join(', '); else if (f.opts) { var o = f.opts.filter(function (op) { return op[0] === v; })[0]; if (o && v) v = o[1]; } rows.push([b.t, f.label, v === 'si' ? 'Sí' : v === 'no' ? 'No' : (v || '')]); }); });
  ruImprimir(s.titulo + ' · ' + ruNombre(), '<h1>' + ruEsc(s.titulo) + '</h1><p class="m">' + ruEsc(ruNombre()) + ' · ' + ruEsc(ruEdadTxt(RU.caso)) + ' · ' + ruEsc(ruHoy()) + '</p>' + (rows.length ? ruTablaHtml(['Apartado', 'Pregunta', 'Respuesta'], rows) : '') +
    (d.int_func || d.int_sind || d.int_hip ? '<h2>Interpretación</h2><p>' + ruEsc([d.int_func, d.int_sind, d.int_hip].filter(Boolean).join('\n')) + '</p>' : '') + (d.cierre_dado ? '<h2>Cierre</h2><p>' + ruEsc(d.cierre_dado) + '</p>' : '') + (d.pendientes ? '<h2>Pendientes</h2><p>' + ruEsc(d.pendientes) + '</p>' : ''));
}

/* =================== CONFIGURACIÓN =================== */
function ruAbrirConfig() {
  ruGuardarSiSucio(function () {
    ruMostrar('config');
    var b = document.getElementById('ru-config');
    b.innerHTML = '<div class="ru-sec"><h4><span>Programas de pruebas y manuales conectados</span><span class="ru-actions"><button class="ru-btn sm" onclick="ruCfgFila()">＋ Fila</button><button class="ru-btn sm pri" onclick="ruGuardarCfg()">💾 Guardar</button><button class="ru-btn sm" onclick="ruMostrar(RU.caso?\'caso\':\'lista\')">Cerrar</button></span></h4><div class="ru-body">' +
      '<p class="ru-mini" style="margin-bottom:8px"><b>SpreadsheetId</b>: el ID de la hoja de cálculo de tu programa (lo que va entre /d/ y /edit en su enlace); con él el sistema lee los resultados por el ID del paciente. <b>Url</b>: para pruebas, el enlace del formulario o aplicación web que mandas al informante; para manuales, el enlace para abrirlos. Todo se guarda en la hoja RUTA_CONFIG.</p>' +
      '<table class="ru-tbl"><thead><tr><th>Clave</th><th>Tipo</th><th>Nombre</th><th>SpreadsheetId</th><th>Url</th><th>Notas</th></tr></thead><tbody id="ru-cfg-body">' + RU.cfg.map(ruCfgFilaHtml).join('') + '</tbody></table></div></div>';
  });
}
function ruCfgFilaHtml(r) { return '<tr>' + ['Clave', 'Tipo', 'Nombre', 'SpreadsheetId', 'Url', 'Notas'].map(function (k) { return '<td><input class="ru-in" data-cfg="' + k + '" value="' + ruEsc(r[k] || '') + '"></td>'; }).join('') + '</tr>'; }
function ruCfgFila() { document.getElementById('ru-cfg-body').insertAdjacentHTML('beforeend', ruCfgFilaHtml({ Tipo: 'fuente' })); }
function ruGuardarCfg() {
  var L = []; document.querySelectorAll('#ru-cfg-body tr').forEach(function (tr) { var o = {}; tr.querySelectorAll('[data-cfg]').forEach(function (i) { o[i.getAttribute('data-cfg')] = i.value.trim(); }); if (o.Clave) L.push(o); });
  ruApi('ruta_guardarConfig', [L], function (res) { RU.cfg = res.config || L; ruToast('Configuración guardada'); });
}

/* =================== ARRANQUE =================== */
// index.html llamaba a toast(), que no existía: se redirige a showToast
if (typeof window.toast !== 'function') window.toast = function (m) { ruToast(m, 'info'); };
(function () {
  function montar() {
    var sec = document.getElementById('view-ruta'), main = document.querySelector('.main-content');
    if (sec && main && sec.parentNode !== main) main.appendChild(sec);
    var fil = document.getElementById('ru-filtro'); if (fil) fil.addEventListener('input', function () { ruPintarTablero(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  // Engancha la vista al navegador existente sin tocar goToView
  var original = window.goToView;
  if (typeof original === 'function') {
    window.goToView = function (v) {
      if (RU.caso && RU.dirty && v !== 'ruta') ruGuardarSiSucio(function () {});
      original.apply(this, arguments);
      if (v === 'ruta') ruEntrar();
    };
  }
})();

/* =================== v8.9 · CATÁLOGO DE PRUEBAS ===================
   Ficha de cada prueba: qué mide, edad, quién contesta, cómo puntúa, cómo la usa la ruta y cuidados.
   Se usa en: botón ⓘ junto al nombre de cada escala y pestaña «📚 Pruebas». */
var RU_FICHAS = [
  /* ---------- Atención y funciones ejecutivas ---------- */
  { k: 'SNAP-IV', alias: ['Vanderbilt', 'VANDERBILT'], g: 'Atención y funciones ejecutivas', n: 'SNAP-IV / Vanderbilt (cuestionarios de TDAH)',
    corto: 'Cuenta los 18 síntomas de TDAH del DSM (inatención e hiperactividad-impulsividad) según padres o maestro.',
    edad: '6 a 18 años (Vanderbilt: 6 a 12)', quien: 'Padres y maestro, por separado', tiempo: '5 a 10 min',
    mide: 'Los 9 síntomas de inatención y los 9 de hiperactividad-impulsividad del DSM. El Vanderbilt agrega oposicionismo, conducta, ansiedad-depresión y rendimiento (deterioro).',
    puntua: 'Un síntoma cuenta cuando se marca «a menudo» o «muy a menudo». Umbral DSM: 6 de 9 en un grupo (5 desde los 17 años), con deterioro.',
    ruta: 'Sostiene la hipótesis de TDAH solo si el umbral se cumple en dos contextos (casa y escuela). Un solo informante deja la hipótesis «a evaluar».',
    cuidado: 'No diagnostica: la ansiedad, el trauma, el sueño, la falta de límites o una dificultad de aprendizaje también elevan los síntomas. Antes de los 4 años no se orienta TDAH.', fuente: 'SNAP' },
  { k: 'BRIEF-2', g: 'Atención y funciones ejecutivas', n: 'BRIEF-2 · Evaluación Conductual de la Función Ejecutiva',
    corto: 'Funciones ejecutivas en la vida diaria (inhibición, flexibilidad, emoción, memoria de trabajo, planificación, organización).',
    edad: '5 a 18 años', quien: 'Padres y maestro (autoinforme de 11 a 18)', tiempo: '10 min',
    mide: '9 escalas agrupadas en tres índices: regulación conductual, emocional y cognitiva, más el Índice Ejecutivo Global. Tiene escalas de validez (negatividad, inconsistencia, infrecuencia).',
    puntua: 'Puntuación T (media 50, DE 10). T de 60 a 64: potencialmente elevada; T de 65 o más: clínicamente elevada.',
    ruta: 'Un índice con T ≥ 65 marca la escala como elevada y apoya las hipótesis de TDAH o de disfunción ejecutiva; cruza con NEUROPSI y la observación. Programa propio (v8.28): formas Familia y Escuela por enlace; las T se capturan desde TEAcorrige y «Traer de mi programa» llena T más alta, índices, avisos y lectura. El autoinforme se aplica en papel.',
    cuidado: 'Revisar primero las escalas de validez. Mide la conducta en la vida diaria, no el rendimiento en pruebas: puede no coincidir con NEUROPSI y eso es información.', fuente: 'BRIEF2' },
  { k: 'Conners 3', alias: ['Conners'], g: 'Atención y funciones ejecutivas', n: 'Conners 3 / ADHD-RS-5',
    corto: 'Escalas de TDAH alternativas al SNAP-IV/Vanderbilt.',
    edad: 'Conners 3: 6 a 18 · ADHD-RS-5: 5 a 17', quien: 'Padres, maestro (Conners también autoinforme desde 8)', tiempo: '10 a 20 min',
    mide: 'Síntomas DSM de TDAH; Conners 3 agrega funciones ejecutivas, aprendizaje, agresión y relaciones con pares.',
    puntua: 'Puntuación T o percentiles por sexo y edad, según el manual de cada una.',
    ruta: 'Se mencionan como opción para el criterio de dos contextos; registra su resultado en notas si las usas.',
    cuidado: 'Igual que todas las escalas de TDAH: no diagnostican solas.', fuente: '' },
  { k: 'NEUROPSI', alias: ['NEUROPSI Atención y Memoria', 'NEUROPSI A y M'], g: 'Neuropsicológicas', n: 'NEUROPSI Atención y Memoria (Ostrosky y cols.)',
    corto: 'Batería neuropsicológica mexicana de atención, funciones ejecutivas y memoria.',
    edad: '6 a 85 años', quien: 'Aplicación directa por el psicólogo', tiempo: '50 a 60 min',
    mide: 'Orientación, atención y concentración, funciones ejecutivas (formación de categorías, fluidez, funciones motoras) y memoria de trabajo, verbal y visual (codificación y evocación).',
    puntua: 'Normas mexicanas por edad (9 grupos) y, desde los 16, por escolaridad (0-3, 4-9, 10 o más). Subpruebas: media 10, DE 3 (7-13 normal, 4-6 leve a moderado, 1-3 severo). Índices Atención-FE, Memoria y Total: media 100, DE 15 (85-115 normal, 70-84 leve a moderada, 69 o menos severa).',
    ruta: 'Es la S3 de la ruta. «Traer NEUROPSI de mi programa» llena índices y normalizadas; el análisis cualitativo (factores de Luria) se marca a mano.',
    cuidado: 'Un NEUROPSI normal no descarta TDAH y uno alterado no lo confirma: también bajan el cansancio, la ansiedad y el bajo CI. Con 0 a 3 años de escolaridad no se aplica Stroop.', fuente: 'NEUROPSI' },
  { k: 'BANPE', alias: ['Batería Neuropsicológica para Preescolares'], g: 'Neuropsicológicas', n: 'BANPE · Batería Neuropsicológica para Preescolares (Ostrosky, Lozano y González; Manual Moderno)',
    corto: 'Batería neuropsicológica para niños de 3 a 5 años 11 meses: 16 áreas, de la orientación a las funciones ejecutivas y la cognición social.',
    edad: '3 años a 5 años 11 meses (tablas de 3, 4 y 5 años)', quien: 'Aplicación directa por el psicólogo (estímulos y sonidos del kit)', tiempo: '60 a 90 min (puede dividirse en dos sesiones)',
    mide: 'Orientación, atención, memoria, lenguaje (comprensión, expresión, articulación), coordinación motora, habilidades académicas, inhibición, memoria de trabajo, flexibilidad, planeación, abstracción, teoría de la mente, riesgo-beneficio e identificación de emociones.',
    puntua: 'Las medidas de tiempo, errores y perseveraciones se codifican 1 a 5 por edad; cada área se suma y se normaliza (media 100, DE 15): 116 o más normal alto, 85 a 115 normal, 70 a 84 alteración leve a moderada, 69 o menos severa.',
    ruta: 'Áreas en 84 o menos marcan la escala como elevada. Funciones de control bajas dejan H1 en «=» (a esta edad no confirman TDAH); lenguaje o coordinación bajos suben H8; baja en la mayoría de las áreas sube H4. «Traer de mi programa» llena áreas, alertas y lectura.',
    cuidado: 'En preescolar el desarrollo ejecutivo es muy variable: un perfil bajo sugiere, no diagnostica. Si el lenguaje está bajo, el niño pudo no entender las instrucciones. El perfil por subprueba (1-19) requiere los perfiles electrónicos de Manual Moderno.', fuente: 'BANPE' },
  { k: 'BANFE-2', alias: ['BANFE', 'Batería Neuropsicológica de Funciones Ejecutivas y Lóbulos Frontales'], g: 'Neuropsicológicas', n: 'BANFE-2 · Batería Neuropsicológica de Funciones Ejecutivas y Lóbulos Frontales (Flores, Ostrosky y Lozano; Manual Moderno)',
    corto: 'Funciones ejecutivas medidas de forma directa y agrupadas por sistema frontal: orbitomedial, prefrontal anterior y dorsolateral.',
    edad: '6 a 80 años (adultos: normas por escolaridad 4-9 y 10 o más; de 56 en adelante solo 10 o más)', quien: 'Aplicación directa por el psicólogo', tiempo: '50 a 80 min',
    mide: 'Orbitomedial: laberintos (atravesar), juego de cartas (riesgo-beneficio), Stroop A y B, errores de mantenimiento. Prefrontal anterior: categorías abstractas, refranes, metamemoria. Dorsolateral: señalamiento autodirigido, restas y suma, ordenamiento alfabético, memoria de trabajo visoespacial, laberintos (planeación), clasificación de cartas, clasificación semántica, fluidez verbal, Torre de Hanoi.',
    puntua: 'Tiempos, errores y perseveraciones se codifican 1 a 5 por edad y escolaridad; los aciertos se suman tal cual. Cuatro totales normalizados (media 100, DE 15): 116 o más normal alto, 85 a 115 normal, 70 a 84 alteración leve a moderada, 69 o menos severa.',
    ruta: 'Se sugiere cuando la BRIEF-2 sale alta (rama E). Cualquier total en 84 o menos marca la escala como elevada; dorsolateral u orbitomedial bajos dejan H1 en «=». «Traer de mi programa» llena los cuatro totales, alertas y lectura.',
    cuidado: 'No diagnostica TDAH: compárala con BRIEF-2 de dos contextos y con la capacidad intelectual. En la infancia los lóbulos frontales siguen madurando. El perfil por subprueba (media 10) se saca a mano con las hojas de perfil del manual.', fuente: 'BANFE2' },
  { k: 'ENI-2', g: 'Neuropsicológicas', n: 'ENI-2 · Evaluación Neuropsicológica Infantil',
    corto: 'Batería neuropsicológica infantil amplia, con normas hispanohablantes, que incluye lectura, escritura y aritmética.',
    edad: '5 a 16 años', quien: 'Aplicación directa por el psicólogo', tiempo: 'Varias sesiones (se aplica por partes)',
    mide: 'Habilidades construccionales, memoria, percepción, lenguaje, metalingüísticas, espaciales, atención, conceptuales, funciones ejecutivas y académicas (lectura, escritura, aritmética).',
    puntua: 'Percentiles por edad con normas de México y Colombia.',
    ruta: 'Aparece en los perfiles A y B y en la evaluación de aprendizaje: es la base para hablar de trastorno específico del aprendizaje.',
    cuidado: 'Para un trastorno de aprendizaje hacen falta bajo rendimiento persistente, escolaridad adecuada y descartar CI bajo, déficit sensorial o falta de enseñanza.', fuente: '' },
  /* ---------- Inteligencia ---------- */
  { k: 'WISC-IV', g: 'Inteligencia', n: 'WISC-IV · Escala Wechsler de Inteligencia para Niños',
    corto: 'Inteligencia general (CIT) y cuatro índices: comprensión verbal, razonamiento perceptual, memoria de trabajo y velocidad de procesamiento.',
    edad: '6:0 a 16:11 años', quien: 'Aplicación directa por el psicólogo', tiempo: '65 a 80 min (10 subpruebas esenciales)',
    mide: '10 subpruebas esenciales y 5 suplementarias que forman 4 índices y el CI total. El ICG (capacidad general) resume ICV + IRP sin memoria ni velocidad.',
    puntua: 'Índices con media 100 y DE 15; subpruebas con media 10 y DE 3. El CIT solo se interpreta si hay menos de 23 puntos entre el índice más alto y el más bajo.',
    ruta: 'Es la S2. «Traer WISC de mi programa» llena índices y escalares; un CIT de 75 o menos abre la rama de DI (pide conducta adaptativa).',
    cuidado: 'Marca la aplicación como no válida si el lenguaje, la cooperación, la lengua o un déficit sensorial impiden estimar la capacidad: entonces el CI queda «no determinado».', fuente: 'WISC' },
  { k: 'WPPSI-IV', g: 'Inteligencia', n: 'WPPSI-IV · Escala Wechsler de Inteligencia para Preescolar',
    corto: 'Inteligencia en preescolares; la versión del WISC para niños pequeños.',
    edad: '2:6 a 7:7 años', quien: 'Aplicación directa', tiempo: '30 a 60 min según la edad',
    mide: 'CI total e índices (comprensión verbal, visoespacial, razonamiento fluido, memoria de trabajo y velocidad de procesamiento, según el grupo de edad).',
    puntua: 'Media 100, DE 15.', ruta: 'Sustituye al WISC-IV antes de los 6 años.', cuidado: 'En preescolares el CI es menos estable: proponer reevaluación.', fuente: '' },
  { k: 'Leiter-3', g: 'Inteligencia', n: 'Leiter-3 · Escala Internacional de Ejecución',
    corto: 'Inteligencia NO verbal: se aplica con gestos, sin que el niño tenga que hablar ni entender instrucciones habladas.',
    edad: '3 a 75 años y más', quien: 'Aplicación directa', tiempo: '20 a 45 min',
    mide: 'Razonamiento no verbal (CI no verbal), además de atención y memoria no verbales.',
    puntua: 'CI no verbal con media 100, DE 15.', ruta: 'Primera opción cuando el lenguaje, la lengua o el TEA invalidan el WISC (caso «capacidad no determinada»).',
    cuidado: 'No mide lo verbal: describe el razonamiento, no toda la inteligencia.', fuente: '' },
  { k: 'Raven', g: 'Inteligencia', n: 'Matrices Progresivas de Raven (coloreadas y estándar)',
    corto: 'Razonamiento abstracto no verbal; estimación rápida de capacidad cuando el lenguaje es un problema.',
    edad: 'Coloreadas: aprox. 4 a 11 años · Estándar: desde 6 años y adultos', quien: 'Aplicación directa', tiempo: '20 a 45 min',
    mide: 'Razonamiento analógico con figuras (inteligencia fluida).', puntua: 'Percentiles por edad según el baremo de la edición que uses.',
    ruta: 'Medida de respaldo no verbal cuando la prueba intelectual no fue válida.', cuidado: 'Es una sola tarea: no da un CI completo ni sirve sola para diagnosticar DI.', fuente: '' },
  { k: 'BETA-III', g: 'Inteligencia', n: 'BETA-III · Prueba de inteligencia no verbal',
    corto: 'CI no verbal para adolescentes mayores y adultos.',
    edad: '16 a 89 años', quien: 'Aplicación directa (también en grupo)', tiempo: '25 a 30 min',
    mide: 'Razonamiento no verbal y velocidad de procesamiento con 5 subpruebas de papel y lápiz.', puntua: 'CI con media 100, DE 15.',
    ruta: 'Opción no verbal para 16 años o más.', cuidado: 'Muy sensible a la velocidad y a la motricidad fina.', fuente: '' },
  /* ---------- TEA ---------- */
  { k: 'SRS-2', g: 'Autismo (TEA)', n: 'SRS-2 · Escala de Responsividad Social, 2.ª ed.',
    corto: 'Qué tan bien responde socialmente el niño (comunicación social y conductas repetitivas). Abre la rama de TEA.',
    edad: 'Forma escolar: 4 a 18 años (hay formas para preescolar y adultos)', quien: 'Padres y maestro, por separado', tiempo: '15 a 20 min',
    mide: '65 ítems: total, Comunicación e Interacción Social (CIS) y Conductas Restringidas y Repetitivas (CRR), más 5 subescalas de tratamiento (conciencia, cognición, comunicación y motivación social, y manierismos).',
    puntua: 'T ≤ 59 normal · 60 a 65 leve · 66 a 75 moderado · 76 o más severo. El programa del centro usa las normas que trae su tabla (revisa cuáles son).',
    ruta: 'Con T ≥ 60 en dos informantes abre la rama TEA (H6 ↑); en un solo informante queda «=». Si informantes difieren más de 10 puntos T, investigar.',
    cuidado: 'Es sensible pero poco específica: se eleva también en TDAH, ansiedad social y trastornos del lenguaje. El diagnóstico se confirma con ADOS-2/ADI-R y la historia.', fuente: 'SRS2' },
  { k: 'ASRS', g: 'Autismo (TEA)', n: 'ASRS · Escalas de Valoración del Espectro Autista (Goldstein y Naglieri)',
    corto: 'Segunda escala de autismo para padres o maestro, cuando la SRS-2 es dudosa.',
    edad: '2 a 18 años', quien: 'Padres y maestro', tiempo: '15 a 20 min',
    mide: 'Escala total, escala DSM y subescalas (social/comunicación, conductas inusuales, autorregulación y escalas de tratamiento).',
    puntua: 'Puntuación T; 60 o más se considera elevada.',
    ruta: 'Se suma a la SRS-2 para la hipótesis H6 (TEA).',
    cuidado: 'OJO: no confundir con el ASRS-V1.1, que es el cuestionario de TDAH en adultos que también tiene el centro. Son pruebas distintas.', fuente: '' },
  { k: 'ADOS-2', g: 'Autismo (TEA)', n: 'ADOS-2 · Escala de Observación para el Diagnóstico del Autismo',
    corto: 'Observación estructurada (juego y conversación) de la comunicación social y las conductas repetitivas; estándar de oro junto con la ADI-R.',
    edad: 'Desde 12 meses (módulo T) hasta adultos (módulos 1 a 4)', quien: 'Psicólogo capacitado, con el niño', tiempo: '40 a 60 min',
    mide: 'Comunicación, interacción social recíproca, juego e imaginación, y conductas restringidas y repetitivas, según el módulo elegido por edad y lenguaje.',
    puntua: 'Algoritmo con clasificación (autismo, espectro autista, no espectro) y puntuación de severidad comparada del 1 al 10.',
    ruta: 'Confirma o descarta la rama TEA. Entre 24 y 36 meses la ruta pide ADOS-2 para orientar TEA.',
    cuidado: 'Solo con capacitación oficial. Una sola observación: se integra con la historia (ADI-R) y otros contextos.', fuente: '' },
  { k: 'ADI-R', g: 'Autismo (TEA)', n: 'ADI-R · Entrevista para el Diagnóstico del Autismo, revisada',
    corto: 'Entrevista detallada a los padres sobre el desarrollo y las conductas del autismo, sobre todo entre los 4 y 5 años.',
    edad: 'Edad mental desde 2 años hasta adultos', quien: 'Psicólogo con los padres', tiempo: '90 a 150 min',
    mide: 'Interacción social recíproca, comunicación, conductas restringidas y repetitivas, y edad de inicio de las anomalías.',
    puntua: 'Algoritmo con puntos de corte en cada dominio; para clasificar como autismo se deben superar todos.',
    ruta: 'Aporta los criterios A, B y C (inicio temprano) a la rama TEA; el programa ADI-R del centro tiene su pestaña DSM-5-TR.',
    cuidado: 'Solo con capacitación. Depende de la memoria de los padres; contrastar con fotos, videos y registros.', fuente: '' },
  { k: 'CARS-2', g: 'Autismo (TEA)', n: 'CARS-2 · Escala de Valoración del Autismo Infantil',
    corto: 'El clínico califica 15 áreas de conducta tras observar al niño; estima si hay autismo y qué tan intenso es.',
    edad: 'Desde 2 años (forma HF desde 6 años con CI de 80 o más)', quien: 'Psicólogo (más cuestionario para padres)', tiempo: '15 min tras la observación',
    mide: '15 áreas: relación con las personas, imitación, respuesta emocional, uso del cuerpo y de objetos, adaptación al cambio, respuestas sensoriales, comunicación, nivel de actividad, entre otras.',
    puntua: 'Cada área de 1 a 4; el total ubica en mínimo, leve-moderado o severo según la forma.',
    ruta: 'Alternativa de observación cuando no se dispone de ADOS-2.', cuidado: 'Requiere buena observación y experiencia con TEA.', fuente: '' },
  { k: 'SCQ', alias: ['Cuestionario de Comunicación Social'], g: 'Autismo (TEA)', n: 'SCQ · Cuestionario de Comunicación Social (forma «Toda la vida»)',
    corto: 'Tamizaje de autismo contestado por los padres sobre toda la historia del desarrollo. Basado en la ADI-R.',
    edad: 'Desde 4 años (con edad mental de al menos 2)', quien: 'Padres o cuidador principal', tiempo: '10 min',
    mide: '40 preguntas sí/no. El 1 (¿habla con frases?) no puntúa: si es «Sí» se suman del 2 al 40 (máximo 39); si es «No», del 8 al 40 (máximo 33). Dominios descriptivos: interacción social, comunicación y conductas repetitivas.',
    puntua: '15 o más: tamizaje positivo, hace falta evaluación completa de autismo. Los dominios no tienen punto de corte propio.',
    ruta: 'Total de 15 o más marca la escala como elevada, cuenta para H6 y abre la rama de autismo.', cuidado: 'Sube también en discapacidad intelectual, trastornos del lenguaje, TDAH y ansiedad. Negativo no descarta (niñas, buen lenguaje, poco recuerdo de los 4 a 5 años). Revisar el 17 (autolesión).', fuente: 'SCQ' },
  { k: 'M-CHAT-R/F', g: 'Desarrollo temprano', n: 'M-CHAT-R/F · Lista de chequeo para autismo en niños pequeños',
    corto: 'Tamizaje de riesgo de autismo en niños de 16 a 30 meses, contestado por los padres.',
    edad: '16 a 30 meses', quien: 'Padres (y entrevista de seguimiento)', tiempo: '5 min',
    mide: '20 preguntas sí/no sobre atención conjunta, juego, imitación y respuesta social.',
    puntua: '0 a 2: riesgo bajo · 3 a 7: riesgo medio (hacer la entrevista de seguimiento) · 8 a 20: riesgo alto (derivar a evaluación).',
    ruta: 'Solo tamiza: antes de 24 meses la ruta habla, como mucho, de «TEA probable».', cuidado: 'Un tamizaje positivo no es diagnóstico; uno negativo no descarta si hay preocupación.', fuente: '' },
  { k: 'I.D.E.A.', g: 'Autismo (TEA)', n: 'I.D.E.A. · Inventario de Espectro Autista (Rivière)',
    corto: 'Describe el perfil autista en 12 dimensiones para planear la intervención; no diagnostica.',
    edad: 'Desde 2 años', quien: 'Psicólogo, con observación e información de padres', tiempo: '20 a 30 min',
    mide: '12 dimensiones agrupadas en social, comunicación y lenguaje, anticipación y flexibilidad, y simbolización.',
    puntua: 'Cada dimensión en 4 niveles (de más a menos afectado); la suma da un total. Más puntos indican más afectación.',
    ruta: 'Se registra en la escala I.D.E.A. para describir el perfil y orientar el plan.', cuidado: 'No es una prueba diagnóstica ni normativa.', fuente: '' },
  /* ---------- Conducta adaptativa ---------- */
  { k: 'Vineland-3', g: 'Conducta adaptativa (DI)', n: 'Vineland-3 · Escalas de Comportamiento Adaptativo',
    corto: 'Lo que la persona hace sola en la vida diaria: comunicación, vida diaria, socialización y motricidad. Obligatoria si se piensa en DI.',
    edad: '0 a 90 años (el dominio motor se califica hasta los 9 años)', quien: 'Padres/cuidadores o maestro (también en entrevista)', tiempo: '20 a 40 min',
    mide: 'Dominios de Comunicación (COM), Habilidades de la vida diaria (DLS), Socialización (SOC) y Motricidad (MOT); Compuesto de Conducta Adaptativa (ABC) y conducta desadaptativa.',
    puntua: 'Dominios y ABC con media 100, DE 15; subdominios en escala v (media 15, DE 3). 70 o menos = 2 DE bajo la media.',
    ruta: 'Criterio B de DI: basta un dominio (COM, DLS o SOC) en 70 o menos. «Traer de mi programa» trae ABC, dominios bajos, alertas y lectura.',
    cuidado: 'Mide lo que hace, no lo que sabe hacer: falta de oportunidad o de límites también baja el puntaje. Revisar los ítems críticos.', fuente: 'VINELAND' },
  { k: 'ABAS-3', g: 'Conducta adaptativa (DI)', n: 'ABAS-3 · Sistema de Evaluación de la Conducta Adaptativa',
    corto: 'Conducta adaptativa en áreas conceptual, social y práctica (las mismas del DSM); útil con el maestro.',
    edad: '0 a 89 años', quien: 'Padres, maestro o la propia persona (adultos)', tiempo: '15 a 20 min',
    mide: '10 áreas de habilidades que forman los índices conceptual, social y práctico y el Compuesto General (GAC).',
    puntua: 'Índices y GAC con media 100, DE 15.', ruta: 'Junto al Vineland-3 para el criterio B de DI (H4).',
    cuidado: 'Compara padres y maestro: la discrepancia entre contextos es información clínica.', fuente: '' },
  /* ---------- Emocional y conducta ---------- */
  { k: 'CBCL', g: 'Emocional y conducta', n: 'CBCL 4-18 · Inventario de Conducta Infantil (Achenbach)',
    corto: 'Problemas emocionales y de conducta según los padres: ansiedad, depresión, atención, agresión, problemas sociales y más.',
    edad: '4 a 18 años (versión 1991 del centro)', quien: 'Padres', tiempo: '15 a 20 min',
    mide: '8 síndromes (retraimiento, quejas somáticas, ansiedad-depresión, problemas sociales, de pensamiento, de atención, conducta delictiva y agresiva) y escalas internalizante, externalizante y total.',
    puntua: 'Síndromes: T 67 a 70 limítrofe, más de 70 clínico. Escalas amplias: T 60 a 63 limítrofe, 64 o más clínico.',
    ruta: 'Elevado si un síndrome llega a 67 o una escala amplia a 60, o si hay alertas (ítems de autolesión, alucinaciones, abuso, etc.), que pasan a la rama C.',
    cuidado: 'Los ítems de riesgo se leen siempre, aunque los T sean normales.', fuente: 'CBCL' },
  { k: 'SDQ', alias: ['SDQ-Cas', 'Cuestionario de Capacidades y Dificultades'], g: 'Emocional y conducta', n: 'SDQ · Cuestionario de Capacidades y Dificultades (Goodman)',
    corto: 'Tamizaje breve de 5 áreas: emocional, conducta, hiperactividad, compañeros y conducta prosocial, más el impacto en la vida diaria.',
    edad: '4 a 17 años (autoinforme de 11 a 17)', quien: 'Padres, maestro o el propio adolescente', tiempo: '5 a 10 min',
    mide: '25 ítems en 5 escalas de 5 ítems; total de dificultades (sin la prosocial), externalizante e internalizante, y suplemento de impacto (malestar e interferencia).',
    puntua: 'Puntos de corte originales (sdqinfo) por informante en 3 bandas (normal, límite, anormal) y 4 bandas. Para padres y maestros de 7 a 10 años se muestra además la referencia española (Rodríguez-Hernández y cols., 2013), con puntos más altos.',
    ruta: 'Una escala o el total en «anormal» marca la escala como elevada; la emocional cuenta para H5. «Traer de mi programa» llena las bandas.', cuidado: 'Es tamizaje: no reemplaza a CBCL ni a escalas específicas. Compara informantes: un problema en dos contextos pesa más.', fuente: 'SDQ' },
  { k: 'DSM-5 Nivel 1', alias: ['DSM-5-TR nivel 1', 'Síntomas transversales', 'Cross-Cutting'], g: 'Emocional y conducta', n: 'DSM-5-TR · Medida de síntomas transversales de nivel 1 (APA)',
    corto: 'Barrido rápido de 12 dominios de síntomas en las últimas dos semanas para decidir qué explorar a fondo.',
    edad: 'Padres de niños de 6 a 17 años; autoinforme de 11 a 17', quien: 'Padres o tutores, y el propio adolescente', tiempo: '5 a 10 min',
    mide: '25 reactivos en 12 dominios: somáticos, sueño, inatención, depresión, ira, irritabilidad, manía, ansiedad, psicosis, pensamientos y conductas repetitivos, consumo de sustancias e ideación o intento suicida.',
    puntua: 'Se registra el puntaje más alto de cada dominio (0 a 4). Indagar con leve (2) o más; inatención y psicosis con ligero (1) o más; sustancias e ideación suicida con «Sí» o «No sé». Para cada dominio en umbral sugiere la medida de nivel 2.',
    ruta: 'Cualquier dominio en umbral o alerta de riesgo marca la escala como elevada. Depresión o ansiedad en umbral cuentan para H5 (=); ideación o intento suicida sube H5 (↑) y aparece en la rama C. «Traer de mi programa» llena dominios, riesgo, alertas y lectura.',
    cuidado: 'Es un barrido, no un diagnóstico: el umbral es bajo a propósito. Un «Sí» o «No sé» en ideación suicida obliga a valorar el riesgo el mismo día.', fuente: 'DSM1' },
  { k: 'CDI', g: 'Emocional y conducta', n: 'CDI · Cuestionario de Depresión Infantil (Kovacs; versión española TEA)',
    corto: 'Síntomas depresivos de las últimas dos semanas, contestado por el propio niño (27 grupos de tres frases).',
    edad: '7 a 15 años con baremo (hasta 17 solo con el corte de 19)', quien: 'El niño o adolescente (se le pueden leer las frases)', tiempo: '10 a 15 min',
    mide: 'Disforia (16 reactivos: tristeza, llanto, soledad, sueño, apetito, cansancio) y Autoestima negativa (11: pesimismo, ineficacia, autoimagen). Total 0-54.',
    puntua: 'Cada opción vale 0, 1 o 2 según la plantilla (no siempre «a = 0»). Percentil por sexo y edad (7-8, 9-10, 11-15): 90-95 leve, 96 o más severa. Corte del manual en el total: 19.',
    ruta: 'Percentil 90 o más, total de 19 o más o ítem 9 positivo marcan la escala como elevada. Severa o ítem 9 suben H5 (↑); leve o corte 19 lo dejan en «=». El ítem 9 aparece en la rama C. «Traer de mi programa» llena total, percentil, nivel, riesgo y lectura.',
    cuidado: 'Revisa SIEMPRE el ítem 9 (ideas de muerte), aunque el total sea bajo: «b» o «c» obliga a valorar el riesgo el mismo día. Pregunta también por los reactivos críticos 1, 5, 8, 10, 20 y 25.', fuente: 'CDI' },
  { k: 'Conners', alias: ['Escala de Conners', 'Conners abreviada', 'Conners abreviado', 'CPRS-48', 'CTRS-39'], g: 'TDAH y funciones ejecutivas', n: 'Escalas de Conners abreviadas para padres y maestros (C. Keith Conners; Sattler)',
    corto: 'La escala de TDAH más conocida por familias y escuelas: padres 48 preguntas, maestros 39, o cuestionario breve de 9.',
    edad: 'Padres 3 a 17 años · maestros 4 a 12 (de 13 a 17 se usa el breve de 9)', quien: 'Padres y maestros', tiempo: 'Breve 2 min · padres o maestros 10 min',
    mide: 'Padres: conducta, aprendizaje, psicosomático, impulsivo-hiperactivo y ansiedad. Maestros: hiperactividad, conducta, sobreindulgencia emocional, ansiedad-pasividad, asocial y ensoñación-atención. Breve: índice de hiperactividad.',
    puntua: 'T por sexo y edad (cuadros C-63 a C-66); 70 o más es significativo. El programa califica solo. Normas originales de EE. UU., sin baremo mexicano.',
    ruta: 'No se sugiere sola: es una alternativa al SNAP-IV para quien la conoce o la prefiere. Hiperactividad o atención en 70 o más en casa y escuela sube H1; en un solo contexto lo deja en «=». No la apliques junto con el SNAP-IV al mismo informante.',
    cuidado: 'No sigue el DSM-5 (no separa inatención de hiperactividad): el criterio diagnóstico lo da el SNAP-IV. Psicosomático da T muy altas con pocas quejas. Un solo informante no basta. Escalas con derechos: uso del Centro.', fuente: 'CONNERS' },
  { k: 'SCARED', alias: ['Screen for Child Anxiety Related Disorders'], g: 'Emocional y conducta', n: 'SCARED · Screen for Child Anxiety Related Disorders (Birmaher y cols.)',
    corto: '41 preguntas de ansiedad con versión para padres y para el niño, que separan cinco tipos de ansiedad.',
    edad: '8 a 18 años', quien: 'Padres y el propio niño o adolescente', tiempo: '10 min',
    mide: 'Pánico o síntomas somáticos, ansiedad generalizada, de separación, social y evitación escolar.',
    puntua: 'Total de 0 a 82: 25 o más posible trastorno de ansiedad, más de 30 más específico. Subescalas: pánico 7, generalizada 9, separación 5, social 8, escolar 3.',
    ruta: 'Se sugiere a los padres cuando la hipótesis emocional sube (el autoinforme lo cubre la CMAS-R). Total de más de 30 sube H5; 25 o una subescala en el corte la deja en «=». «Traer de mi programa» llena total, subescalas, alertas y lectura.',
    cuidado: 'Es tamizaje: abre la evaluación, no la cierra. Los padres suelen reportar menos síntomas internos que el niño. Evitación escolar: descartar acoso o problemas de aprendizaje. Pánico o somático: descartar causa médica.', fuente: 'SCARED' },
  { k: 'Stroop', alias: ['Test de Colores y Palabras', 'Stroop Golden'], g: 'Neuropsicológicas', n: 'Stroop · Test de Colores y Palabras (Golden; adaptación española)',
    corto: 'Tres láminas de 45 segundos: leer palabras, nombrar colores y nombrar el color de la tinta sin leer la palabra.',
    edad: '7 a 80 años (en niños, corrección por edad experimental)', quien: 'Aplicación directa por el psicólogo', tiempo: '5 min',
    mide: 'Velocidad de lectura y de denominación, control inhibitorio y resistencia a la interferencia.',
    puntua: 'Directas corregidas por edad; T con media 50. Límites normales 35 a 65; diferencia significativa 10 puntos T. Interferencia = PC − (P×C)/(P+C).',
    ruta: 'Cualquier T por debajo de 35 marca la escala. Color-palabra o interferencia bajas dejan H1 en «=». La BANFE-2 ya incluye un Stroop: no apliques los dos en el mismo caso.',
    cuidado: 'Si el niño lee con dificultad, la página de palabras sale baja por la lectura, no por atención. El manual pide repetir si C ≥ P, si PC ≥ C o P, o si PC < 20.', fuente: 'STROOP' },
  { k: 'CMAS-R', alias: ['CMASR-2', 'CMASR', 'CMAS-R2'], g: 'Emocional y conducta', n: 'CMASR-2 · Escala de Ansiedad Manifiesta en Niños Revisada, 2.ª ed. («Lo que pienso y siento»)',
    corto: 'Ansiedad del niño en sus propias palabras: síntomas físicos, preocupación y temor social, con escalas de validez.',
    edad: '6 a 19 años', quien: 'El niño o adolescente (se le pueden leer los reactivos)', tiempo: '10 a 15 min',
    mide: '49 reactivos sí/no. Estandarización mexicana: Ansiedad total (43 reactivos) = Fisiológica (19) + Inquietud (10) + Social (14); Defensividad (9) e índice de respuestas inconsistentes (INC, 9 pares). La versión de EUA reparte distinto los reactivos (12/16/12): no se mezclan.',
    puntua: 'Puntuación T por sexo y edad (6-8, 9-14, 15-19). 60 o menos sin problema, 61 a 70 moderadamente problemático, 71 o más extremadamente problemático. INC de 6 o más: la aplicación necesita nueva investigación.',
    ruta: 'T total de 61 o más marca la escala como elevada (rama emocional y diferencial con TDAH). «Traer de mi programa» trae T, validez y alertas.',
    cuidado: 'Lee primero INC y Defensividad: con defensividad alta, una ansiedad baja no la descarta. Pregunta siempre por el reactivo 45 (miedo a una golpiza) y el 28 (burlas en la escuela).', fuente: 'CMASR' },
  { k: 'AMAS-A', g: 'Emocional y conducta', n: 'AMAS-A · Escala de Ansiedad Manifiesta en Adultos',
    corto: 'Ansiedad en adultos: preocupación, síntomas físicos y preocupaciones sociales.',
    edad: '19 a 59 años', quien: 'La persona', tiempo: '10 a 15 min',
    mide: 'Inquietud/hipersensibilidad, ansiedad fisiológica, preocupaciones sociales/estrés, ansiedad total y escala de mentira.',
    puntua: 'Puntuación T: 45 a 54 esperada, 55 a 64 elevación leve, 65 a 74 clínicamente significativa, 75 o más extrema. La escala de Mentira se lee primero (65 o más: validez cuestionable).', ruta: 'T total de 65 o más marca la escala como elevada (rama emocional). «Traer de mi programa» trae T, validez y alertas.', cuidado: 'Si la escala de Mentira está alta, el resultado puede no ser válido. Con síntomas físicos altos, descartar causa médica.', fuente: 'AMASA' },
  { k: 'LSB-50', g: 'Emocional y conducta', n: 'LSB-50 · Listado de Síntomas Breve',
    corto: 'Tamizaje rápido de síntomas psicopatológicos (ansiedad, depresión, somatización, hostilidad, sueño…).',
    edad: 'Adolescentes y adultos (confirma la edad mínima en el manual)', quien: 'La persona', tiempo: '10 min',
    mide: '50 ítems en escalas clínicas y de sueño, con índices globales y un índice de riesgo psicopatológico.',
    puntua: 'Percentiles y rangos según el baremo del manual.', ruta: 'Rango clínico → rama emocional.',
    cuidado: 'Es tamizaje: confirmar con entrevista clínica; revisar los ítems de riesgo.', fuente: 'LSB50' },
  /* ---------- Sensorial ---------- */
  { k: 'Perfil Sensorial 2', g: 'Sensorial', n: 'Perfil Sensorial 2 (Dunn)',
    corto: 'Cómo procesa el niño lo sensorial (busca, evita, es sensible o no registra); patrones que imitan TDAH o ansiedad.',
    edad: 'Infantil (0 a 6 m), pequeño (7 a 35 m), niño (3 a 14:11), forma breve y forma escolar para maestros', quien: 'Padres o maestro', tiempo: '15 a 20 min',
    mide: 'Cuatro cuadrantes (búsqueda, evitación, sensibilidad, registro) y secciones sensoriales (auditiva, visual, táctil, movimiento, oral) y conductuales.',
    puntua: 'Clasificación respecto a los demás niños: mucho menos, menos, igual, más o mucho más que los demás.',
    ruta: 'Aporta al criterio B4 de TEA y a la lectura de TDAH (la búsqueda sensorial puede parecer hiperactividad).',
    cuidado: 'Un perfil sensorial atípico no es diagnóstico de nada por sí solo.', fuente: 'PS2' },
  /* ---------- Desarrollo temprano ---------- */
  { k: 'EDI', g: 'Desarrollo temprano', n: 'EDI · Evaluación del Desarrollo Infantil (Secretaría de Salud)',
    corto: 'Prueba mexicana de tamizaje del desarrollo en menores de 5 años, con semáforo verde, amarillo y rojo.',
    edad: '1 a 59 meses', quien: 'Profesional, con la madre o el cuidador', tiempo: '15 a 20 min',
    mide: 'Motricidad gruesa y fina, lenguaje, área social y conocimiento, además de factores de riesgo biológico, señales de alerta y de alarma, y exploración neurológica.',
    puntua: 'Verde (desarrollo normal), amarillo (rezago) o rojo (riesgo de retraso).', ruta: 'Para 0 a 6 años: orienta si hace falta evaluación completa del desarrollo.',
    cuidado: 'Es tamizaje: un resultado rojo pide evaluación diagnóstica, no la sustituye.', fuente: '' },
  { k: 'Bayley', g: 'Desarrollo temprano', n: 'Bayley (Escalas de Desarrollo Infantil)',
    corto: 'Evaluación diagnóstica del desarrollo en bebés y niños pequeños.',
    edad: '1 a 42 meses', quien: 'Aplicación directa', tiempo: '30 a 90 min',
    mide: 'Cognición, lenguaje (receptivo y expresivo) y motricidad (fina y gruesa); cuestionarios socioemocional y adaptativo.',
    puntua: 'Puntuaciones compuestas con media 100, DE 15.', ruta: 'Mencionada para evaluar retraso global del desarrollo antes de los 3 años.',
    cuidado: 'Antes de los 5 años se habla de retraso global del desarrollo, no de DI.', fuente: '' },
  { k: 'Bender', g: 'Neuropsicológicas', n: 'Bender (Koppitz / Bender-2)',
    corto: 'Copia de figuras: madurez visomotora.',
    edad: 'Koppitz: 5 a 11 años · Bender-2: 4 años en adelante', quien: 'Aplicación directa', tiempo: '10 min',
    mide: 'Integración visomotora (copiar y, en Bender-2, recordar figuras).', puntua: 'Errores (Koppitz) o puntuación estándar (Bender-2) por edad.',
    ruta: 'Complemento de motricidad fina y visoconstrucción en los perfiles.', cuidado: 'No sirve para «detectar daño orgánico» ni para diagnosticar aprendizaje por sí sola.', fuente: '' },
  /* ---------- Entrevistas del centro ---------- */
  { k: 'Anamnesis', g: 'Entrevistas del centro', n: 'Anamnesis infantil (programa del centro)',
    corto: 'Historia del desarrollo: embarazo, parto, hitos, salud, escuela, familia y motivo de consulta.',
    edad: 'Todas las edades infantiles', quien: 'Padres (se puede mandar con enlace firmado)', tiempo: '30 a 60 min',
    mide: 'Antecedentes que la mayoría de los criterios DSM piden: inicio en el desarrollo, síntomas antes de los 12 años, regresión, contexto familiar y escolar.',
    puntua: 'No puntúa: se lee clínicamente.', ruta: 'Alimenta la S1 y los criterios de inicio (TEA C, TDAH B, DI C).',
    cuidado: 'Si hay indicios de violencia, aplica el deber de aviso (NOM-046).', fuente: 'ANAMNESIS_INF' },
  { k: 'Entrevista con el niño', g: 'Entrevistas del centro', n: 'Entrevista con el niño / estado mental (programa del centro)',
    corto: 'Observación y entrevista directa: contacto, lenguaje, juego, ánimo, atención y conducta en consulta.',
    edad: '3 años en adelante', quien: 'Psicólogo con el niño', tiempo: '20 a 40 min',
    mide: 'Estado mental, juego simbólico, contacto visual, tics, ánimo y conducta en la sesión.', puntua: 'No puntúa: registro clínico.',
    ruta: 'Contrasta lo que dicen las escalas con lo que tú observas.', cuidado: 'Una sesión no es todo el niño: la conducta en consulta puede ser mejor o peor que en casa.', fuente: '' }
];

function ruFichaDe(nombre) {
  var n = String(nombre || '').toLowerCase();
  for (var i = 0; i < RU_FICHAS.length; i++) {
    var f = RU_FICHAS[i];
    if (f.k.toLowerCase() === n || (f.alias || []).some(function (a) { return a.toLowerCase() === n; })) return f;
  }
  return null;
}
/* Botón ⓘ: al pasar el ratón dice qué califica; al darle clic abre la ficha completa */
function ruInfoBtn(nombre) {
  var f = ruFichaDe(nombre); if (!f) return '';
  return ' <button type="button" class="ru-info" title="' + ruEsc(f.corto) + '" onclick="event.stopPropagation();ruFicha(\'' + ruEsc(f.k).replace(/'/g, '') + '\')">ⓘ</button>';
}
function ruFichaHTML(f, abierta) {
  var fila = function (t, v) { return v ? '<div class="ru-fi-r"><b>' + t + '</b><span>' + ruEsc(v) + '</span></div>' : ''; };
  var prog = f.fuente ? (ruCfgSeguro(f.fuente) ? '<span class="ru-chip ok">Programa del centro conectado</span>' : '<span class="ru-chip eq">Hay programa del centro (conéctalo en ⚙ Programas y manuales: ' + ruEsc(f.fuente) + ')</span>') : '';
  return '<details class="ru-fi"' + (abierta ? ' open' : '') + '><summary><b>' + ruEsc(f.n) + '</b><span class="ru-mini"> · ' + ruEsc(f.edad) + '</span><br><span class="ru-fi-c">' + ruEsc(f.corto) + '</span></summary>' +
    '<div class="ru-fi-b">' + fila('Qué mide', f.mide) + fila('Edad', f.edad) + fila('Quién contesta', f.quien) + fila('Tiempo', f.tiempo) +
    fila('Cómo se califica', f.puntua) + fila('Cómo la usa la ruta', f.ruta) + fila('Cuidado', f.cuidado) + (prog ? '<div style="margin-top:6px">' + prog + '</div>' : '') + '</div></details>';
}
function ruCfgSeguro(k) { try { var c = ruCfg(k); return !!(c && (c.SpreadsheetId || c.Url)); } catch (e) { return false; } }
function ruFicha(k) {
  var f = ruFichaDe(k); if (!f) return;
  ruModal(ruFichaHTML(f, true) + '<div style="text-align:right;margin-top:10px"><button class="ru-btn" onclick="ruCerrarModal();RU.tab=\'PRU\';ruPintarCaso()">Ver todas las pruebas</button> <button class="ru-btn pri" onclick="ruCerrarModal()">Cerrar</button></div>');
}
function ruVistaPruebas() {
  var grupos = [];
  RU_FICHAS.forEach(function (f) { if (grupos.indexOf(f.g) < 0) grupos.push(f.g); });
  var e = RU.caso ? ruEdad(RU.caso) : null;
  var h = '<div class="ru-sec"><h4><span>📚 Pruebas que usa el programa</span></h4><div class="ru-body">' +
    '<p class="ru-mini">Toca una prueba para ver qué mide, cómo se califica, cómo la usa la ruta y qué cuidar. Junto al nombre de cada escala (pestaña Escalas) está el botón ⓘ: pasa el ratón para ver qué califica.</p>' +
    '<input class="ru-in" id="ru-pru-q" placeholder="Buscar prueba o tema (p. ej. «TDAH», «no verbal», «maestro»)…" oninput="ruFiltrarPruebas()" style="margin:8px 0 4px">' +
    (e !== null ? '<label class="ru-mini" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="ru-pru-edad" onchange="ruFiltrarPruebas()"> Solo las que aplican a la edad de este paciente (' + ruEsc(ruEdadTxt(RU.caso)) + ')</label>' : '') +
    '</div></div>';
  grupos.forEach(function (g) {
    h += '<div class="ru-sec ru-pru-g"><h4><span>' + ruEsc(g) + '</span></h4><div class="ru-body">' +
      RU_FICHAS.filter(function (f) { return f.g === g; }).map(function (f) { return '<div class="ru-pru" data-k="' + ruEsc(f.k) + '">' + ruFichaHTML(f, false) + '</div>'; }).join('') + '</div></div>';
  });
  return h;
}
/* Rango de edad aproximado (años) para el filtro «aplica a este paciente» */
var RU_FICHA_EDAD = { 'SNAP-IV': [5, 18], 'BRIEF-2': [5, 18], 'Conners 3': [5, 18], 'NEUROPSI': [6, 85], 'BANPE': [3, 5.99], 'BANFE-2': [6, 80], 'ENI-2': [5, 16], 'WISC-IV': [6, 16.99], 'WPPSI-IV': [2.5, 7.6], 'Leiter-3': [3, 99],
  'Raven': [4, 99], 'BETA-III': [16, 89], 'SRS-2': [2.5, 99], 'ASRS': [2, 18], 'ADOS-2': [1, 99], 'ADI-R': [2, 99], 'CARS-2': [2, 99], 'M-CHAT-R/F': [1.33, 2.5], 'SCQ': [4, 99], 'I.D.E.A.': [2, 99],
  'Vineland-3': [0, 90], 'ABAS-3': [0, 89], 'CBCL': [4, 18], 'SDQ': [4, 17], 'DSM-5 Nivel 1': [6, 17], 'CDI': [7, 17], 'CMAS-R': [6, 19], 'SCARED': [8, 18], 'Conners': [3, 17], 'Stroop': [7, 80], 'AMAS-A': [19, 59], 'LSB-50': [13, 99], 'Perfil Sensorial 2': [0, 14.99],
  'EDI': [0.08, 4.99], 'Bayley': [0.08, 3.5], 'Bender': [4, 99], 'Anamnesis': [0, 18], 'Entrevista con el niño': [3, 18] };
function ruFiltrarPruebas() {
  var q = ruNormK((document.getElementById('ru-pru-q') || {}).value || ''), soloEdad = (document.getElementById('ru-pru-edad') || {}).checked;
  var e = RU.caso ? ruEdad(RU.caso) : null;
  document.querySelectorAll('.ru-pru').forEach(function (el) {
    var f = ruFichaDe(el.getAttribute('data-k')), r = RU_FICHA_EDAD[f.k];
    var txt = ruNormK([f.n, f.corto, f.mide, f.quien, f.ruta, f.g, (f.alias || []).join(' ')].join(' '));
    var ok = (!q || txt.indexOf(q) >= 0) && (!soloEdad || e === null || !r || (e >= r[0] && e <= r[1]));
    el.style.display = ok ? '' : 'none';
    if (q && ok) el.querySelector('details').open = true;
  });
  document.querySelectorAll('.ru-pru-g').forEach(function (g) {
    var vis = Array.prototype.some.call(g.querySelectorAll('.ru-pru'), function (x) { return x.style.display !== 'none'; });
    g.style.display = vis ? '' : 'none';
  });
}

var PQ_ANAM = [{"s": "filiacion", "t": "1. Datos generales", "f": [{"k": "nombre_nino", "l": "Nombre completo", "t": "line"}, {"k": "fecha_nacimiento", "l": "Fecha de nacimiento", "t": "line"}, {"k": "lugar_nacimiento", "l": "Lugar de nacimiento", "t": "line", "h": "Ciudad, Estado"}, {"k": "sexo", "l": "Sexo", "t": "op", "o": ["Masculino", "Femenino", "Otro"]}, {"k": "dominancia", "l": "Mano que usa más", "t": "op", "o": ["Diestro", "Zurdo", "Ambidiestro", "No definida"]}, {"k": "escolaridad_actual", "l": "Escolaridad actual", "t": "line", "h": "Grado, escuela, turno"}, {"k": "informante", "l": "¿Quién llena este formulario? (nombre y parentesco)", "t": "line", "h": "Parentesco y nombre"}, {"k": "motivo_consulta", "l": "¿Por qué buscan la evaluación? Escríbalo con sus propias palabras", "t": "area", "h": "Transcriba textualmente lo que dice el informante..."}, {"k": "problema_actual", "l": "¿Desde cuándo pasa? ¿Cómo empezó? ¿Qué lo mejora o lo empeora? ¿Ha recibido tratamiento?", "t": "area", "h": "Tiempo de evolución, forma de inicio, factores desencadenantes, tratamientos previos..."}]}, {"s": "embarazo", "t": "2. Embarazo y parto", "f": [{"k": "num_embarazo", "l": "Número de embarazo", "t": "line"}, {"k": "planificado", "l": "¿El embarazo fue planeado o deseado?", "t": "op", "o": ["Planificado y deseado", "No planificado pero aceptado", "No deseado"]}, {"k": "control_prenatal", "l": "Control prenatal", "t": "op", "o": ["Completo (5+ consultas)", "Parcial (1-4 consultas)", "Sin control"]}, {"k": "complicaciones_embarazo", "l": "Complicaciones durante el embarazo", "t": "area", "h": "Amenaza de aborto, preeclampsia, infecciones, sangrado, diabetes gestacional..."}, {"k": "sustancias", "l": "Durante el embarazo, ¿hubo consumo de…? (puede marcar varias)", "t": "op", "o": ["Ninguno", "Tabaco", "Alcohol", "Drogas ilícitas", "Medicamentos"], "multi": 1}, {"k": "sustancias_detalle", "l": "Si marcó alguna: cuál, cuánto y en qué meses", "t": "line", "h": "Especifique sustancia, frecuencia y trimestre..."}, {"k": "emocional_madre", "l": "Estado emocional de la madre", "t": "area", "h": "¿Cómo se sentía emocionalmente? ¿Tenía apoyo? ¿Hubo eventos estresantes?"}, {"k": "semanas_gestacion", "l": "Semanas de gestación", "t": "line"}, {"k": "tipo_parto", "l": "Tipo de parto", "t": "op", "o": ["Eutócico (natural)", "Cesárea programada", "Cesárea de emergencia", "Instrumentado (fórceps)", "Instrumentado (ventosa)"]}, {"k": "peso_nacer", "l": "Peso al nacer", "t": "line"}, {"k": "talla_nacer", "l": "Talla al nacer", "t": "line"}, {"k": "apgar", "l": "APGAR (si lo sabe)", "t": "line"}, {"k": "lloro_nacer", "l": "¿Lloró al nacer?", "t": "op", "o": ["Sí, inmediatamente", "Tardó en llorar", "No lloró / reanimación"]}, {"k": "complicaciones_perinatales", "l": "Complicaciones perinatales", "t": "area", "h": "Ictericia, hipoxia, incubadora (días), convulsiones neonatales, sepsis..."}]}, {"s": "desarrollo", "t": "3. Desarrollo del movimiento", "f": [{"k": "cabeza", "l": "Sostuvo la cabeza", "t": "hito"}, {"k": "volteo", "l": "Se volteó solo", "t": "hito"}, {"k": "sento", "l": "Se sentó sin apoyo", "t": "hito"}, {"k": "gateo", "l": "Gateó", "t": "hito"}, {"k": "paro_apoyo", "l": "Se paró con apoyo", "t": "hito"}, {"k": "camino", "l": "Caminó solo", "t": "hito"}, {"k": "corrio", "l": "Corrió", "t": "hito"}, {"k": "escaleras", "l": "Subió escaleras", "t": "hito"}, {"k": "agarre", "l": "Agarró objetos voluntariamente", "t": "hito"}, {"k": "pinza", "l": "Pinza digital (pulgar-índice)", "t": "hito"}, {"k": "garabateo", "l": "Garabateó", "t": "hito"}, {"k": "circulo", "l": "Dibujó un círculo", "t": "hito"}, {"k": "tijeras", "l": "Usó tijeras", "t": "hito"}, {"k": "obs_motor", "l": "Observaciones sobre el desarrollo motor", "t": "area", "h": "¿Gateó o se saltó el gateo? ¿Se notó torpeza? ¿Caídas frecuentes?"}]}, {"s": "lenguaje", "t": "4. Desarrollo del lenguaje", "f": [{"k": "sonrisa_social", "l": "Sonrisa social", "t": "hito"}, {"k": "balbuceo", "l": "Balbuceo (ba-ba, ma-ma)", "t": "hito"}, {"k": "primeras_palabras", "l": "Primeras palabras con significado", "t": "hito"}, {"k": "frases_2", "l": "Frases de 2 palabras", "t": "hito"}, {"k": "oraciones", "l": "Oraciones completas", "t": "hito"}, {"k": "responde_nombre", "l": "Respondía a su nombre", "t": "hito"}, {"k": "senalo", "l": "Señaló para pedir", "t": "hito"}, {"k": "comprensivo", "l": "Lenguaje comprensivo actual", "t": "area", "h": "¿Entiende instrucciones? ¿Sigue indicaciones complejas?"}, {"k": "expresivo", "l": "Lenguaje expresivo actual", "t": "area", "h": "¿Cómo habla actualmente? ¿Es entendible? ¿Usa oraciones?"}, {"k": "ecolalia", "l": "¿Repite palabras o frases que escucha, como eco?", "t": "op", "o": ["No", "Sí, en el pasado", "Sí, actualmente"]}, {"k": "terapia_lenguaje", "l": "Terapia de lenguaje previa", "t": "area", "h": "¿Ha recibido terapia de lenguaje? ¿Duración y resultados?"}, {"k": "bilinguismo", "l": "Bilingüismo", "t": "line", "h": "¿Exposición a otros idiomas? ¿Lengua dominante en casa?"}]}, {"s": "habitos", "t": "5. Hábitos y autonomía", "f": [{"k": "alimentacion", "l": "Alimentación", "t": "area", "h": "Lactancia (tipo y duración), ablactación, selectividad, alergias..."}, {"k": "sueno", "l": "Sueño", "t": "area", "h": "Horas de sueño, rutina, pesadillas, terrores nocturnos, ronquido..."}, {"k": "esfinter_diurno", "l": "Edad en que dejó el pañal de día", "t": "line"}, {"k": "esfinter_nocturno", "l": "Edad en que dejó el pañal de noche", "t": "line"}, {"k": "esfinteres_obs", "l": "¿Se moja o ensucia actualmente? ¿Hubo retrocesos?", "t": "area", "h": "¿Enuresis actual? ¿Encopresis? ¿Regresiones?"}, {"k": "autonomia", "l": "Autonomía en actividades diarias", "t": "area", "h": "¿Qué hace por sí mismo? ¿Qué requiere ayuda?"}, {"k": "pantallas", "l": "Uso de pantallas", "t": "line", "h": "Horas/día, tipo de contenido, ¿solo o supervisado?"}]}, {"s": "escolaridad", "t": "6. Escuela", "f": [{"k": "edad_ingreso", "l": "Edad de ingreso a la escuela", "t": "line", "h": "Guardería, preescolar, primaria: edades de ingreso"}, {"k": "adaptacion", "l": "Adaptación escolar", "t": "op", "o": ["Fácil", "Con dificultad leve", "Con dificultad severa", "No se adaptó"]}, {"k": "rendimiento", "l": "Rendimiento académico actual", "t": "area", "h": "Calificaciones generales, materias fuertes y débiles, reportes de maestros..."}, {"k": "cambios_escuela", "l": "Cambios de escuela", "t": "line", "h": "¿Cuántas escuelas? ¿Motivos de cambio?"}, {"k": "repitio", "l": "¿Ha repetido algún grado?", "t": "op", "o": ["No", "Sí"]}, {"k": "repitio_detalle", "l": "Si repitió: qué grado y por qué", "t": "line", "h": "Si repitió: ¿qué grado y por qué?"}, {"k": "obs_maestros", "l": "Observaciones de los maestros", "t": "area", "h": "¿Qué reportan los maestros? ¿Pone atención? ¿Termina trabajos? ¿Conducta en clase?"}, {"k": "relacion_pares", "l": "Relación con compañeros", "t": "area", "h": "¿Tiene amigos? ¿Cómo se lleva? ¿Bullying?"}, {"k": "apoyos_educativos", "l": "Apoyos educativos", "t": "area", "h": "USAER, psicopedagogía, regularización, clases particulares..."}]}, {"s": "familia", "t": "7. Familia", "f": [{"k": "estructura", "l": "Estructura familiar", "t": "op", "o": ["Nuclear", "Monoparental", "Extendida", "Reconstituida", "Otra"]}, {"k": "personas_hogar", "l": "Personas que viven en el hogar", "t": "area", "h": "Nombre, edad, parentesco y ocupación de cada persona en el hogar"}, {"k": "relacion_padres", "l": "Relación entre los padres", "t": "area", "h": "Estado civil, calidad de la relación, conflictos..."}, {"k": "crianza", "l": "Estilo de crianza", "t": "area", "h": "¿Quién pone reglas? ¿Cómo corrigen? ¿Castigos? ¿Hay consistencia?"}, {"k": "eventos_vitales", "l": "Eventos vitales significativos", "t": "area", "h": "Mudanzas, separaciones, duelos, nacimiento de hermanos, hospitalización, migración..."}, {"k": "relacion_miembros", "l": "Relación del niño con cada miembro", "t": "area", "h": "Relación con padre, madre, hermanos, abuelos..."}]}, {"s": "antecedentes", "t": "8. Salud y antecedentes", "f": [{"k": "enfermedades", "l": "Enfermedades importantes", "t": "area", "h": "Enfermedades significativas, hospitalizaciones, cirugías..."}, {"k": "tce", "l": "Traumatismos craneoencefálicos", "t": "area", "h": "¿Golpes en la cabeza? ¿Pérdida de conciencia? ¿Hospitalización?"}, {"k": "convulsiones", "l": "¿Ha tenido convulsiones?", "t": "op", "o": ["No", "Febriles", "Sin fiebre", "Epilepsia diagnosticada"]}, {"k": "medicacion", "l": "Medicación actual", "t": "area", "h": "Nombre, dosis, frecuencia, quién lo prescribió"}, {"k": "tx_previo", "l": "Evaluaciones o tratamientos psicológicos previos", "t": "area", "h": "Evaluaciones, diagnósticos previos, terapias recibidas, duración y resultados..."}, {"k": "antecedentes_familiares", "l": "En la familia (padres, hermanos, abuelos, tíos), ¿alguien tiene o tuvo TDAH, autismo, problemas de aprendizaje, depresión, ansiedad, epilepsia, adicciones u otro?", "t": "area", "h": "TDAH, depresión, TEA, epilepsia, discapacidad, adicciones en la familia..."}, {"k": "audicion_vision", "l": "Audición y visión", "t": "area", "h": "¿Estudios de audición/visión? ¿Usa lentes? ¿Otitis frecuentes?"}]}];
/* ════════════════════════════════════════════════════════════
 * PAQUETE PARA IMPRIMIR (v8.18) · Ruta → caso → Resumen
 * Listas de cotejo para la familia, la escuela y el psicólogo, examen
 * mental en papel y anamnesis en blanco, con los datos del paciente.
 * Se ajusta a la edad y usa las escalas sugeridas por la Ruta
 * (ruEscalasSugeridas) y el plan de pruebas (ruPlanPruebas).
 * Blanco y negro, formato convencional, tamaño carta.
 * ════════════════════════════════════════════════════════════ */
var PQ_DESC = {
  'Anamnesis': 'Embarazo, desarrollo, salud, sueño, escuela y familia',
  'SDQ': 'Conducta, emociones, atención y relación con otros niños', 'CBCL': 'Conductas y emociones en casa',
  'BRIEF-2': 'Organización, control de impulsos y manejo de emociones en el día a día', 'SNAP-IV': 'Atención, inquietud e impulsividad',
  'DSM-5 Nivel 1': 'Síntomas de distintas áreas en las últimas dos semanas', 'Vineland-3': 'Lo que ya hace por sí mismo(a): comunicarse, vestirse, convivir',
  'Perfil Sensorial 2': 'Cómo reacciona a ruidos, texturas, movimiento y otros estímulos', 'SCQ': 'Comunicación y relación con otros a lo largo de su vida',
  'SRS-2': 'Comunicación y relación con otras personas', 'ABAS-3': 'Conducta adaptativa en la escuela', 'CDI': 'Estado de ánimo',
  'CMAS-R': 'Preocupaciones y nervios', 'LSB-50': 'Malestar emocional', 'AMAS-A': 'Preocupaciones y nervios'
};
var PQ_B = '<span class="bx"></span>';
function pqL(w) { return '<span class="ln" style="min-width:' + (w || 150) + 'px"></span>'; }
function pqOp() { return Array.prototype.slice.call(arguments).map(function (x) { return PQ_B + x; }).join(' '); }
function pqFecha(f) { var m = String(f || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(f || ''); }
function pqDatos(c) {
  var e = ruEdad(c), F = /^f|mujer/i.test(String(c.Sexo || ''));
  return { nombre: c.NombrePaciente || '', id: c.PatientID || '', fnac: pqFecha(c.FechaNacimiento), edad: e === null ? '' : ruEdadTxt(c), e: e,
    escuela: c.Escuela || '', grado: c.Grado || '', F: F, M: /^m|hombre/i.test(String(c.Sexo || '')),
    nino: F ? 'la niña' : /^m|hombre/i.test(String(c.Sexo || '')) ? 'el niño' : 'el niño o la niña',
    hijo: F ? 'su hija' : /^m|hombre/i.test(String(c.Sexo || '')) ? 'su hijo' : 'su hijo(a)',
    alumno: F ? 'la alumna' : /^m|hombre/i.test(String(c.Sexo || '')) ? 'el alumno' : 'el alumno o la alumna' };
}
var PQ_CSS = '@page{size:letter;margin:10mm 12mm 11mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;font-size:9.3pt;line-height:1.3;color:#000;margin:0}' +
  '.doc{break-after:page;page-break-after:always}.doc:last-child{break-after:auto;page-break-after:auto}' +
  '.enc{text-align:center;border-bottom:1.5px solid #000;padding-bottom:4px;margin-bottom:6px}.cen{font-weight:bold;font-size:10.5pt}.dir{font-size:7.8pt}' +
  'h1{font-size:12.5pt;margin:5px 0 1px}.sub{font-size:8pt;font-style:italic}' +
  'h2{font-size:9.8pt;margin:8px 0 3px;border-bottom:1px solid #000;padding-bottom:1px;break-after:avoid}' +
  'h2.neg{background:#000;color:#fff;padding:2px 6px;border:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
  'table{width:100%;border-collapse:collapse}tr{break-inside:avoid}table.d td{padding:2px 0;font-size:9pt;vertical-align:bottom}' +
  '.ln{display:inline-block;border-bottom:1px solid #000;height:11px;vertical-align:bottom}' +
  'table.c th{border:1px solid #000;padding:2px 4px;font-size:7.9pt;text-align:left}table.c td{border:1px solid #000;padding:2.5px 4px;font-size:8.7pt;vertical-align:top}' +
  'td.k{width:22px;text-align:center;vertical-align:middle}td.ref{font-size:7.6pt;font-style:italic}' +
  '.bx{display:inline-block;width:10px;height:10px;border:1px solid #000;vertical-align:-1px;margin:0 2px 0 6px}' +
  '.nota{border:1px solid #000;padding:4px 7px;margin:5px 0;font-size:8.5pt}.peq{font-size:7.9pt}p{margin:3px 0}' +
  '.lineas div{border-bottom:1px solid #000;height:16px}.firmas{display:flex;gap:30px;margin-top:24px}.firmas div{flex:1;text-align:center;font-size:8pt;border-top:1px solid #000;padding-top:2px}' +
  '.dos{display:flex;gap:10px}.dos>div{flex:1}.q{margin:5px 0 0;break-inside:avoid}.q b{font-weight:bold}.hint{font-size:7.8pt;font-style:italic}' +
  '.hitos{display:grid;grid-template-columns:1fr 1fr;gap:3px 18px}.hitos div{border-bottom:1px dotted #000;padding:2px 0;font-size:8.6pt;break-inside:avoid}';
function pqEnc(t, s) {
  var C = typeof DOCS_CENTRO !== 'undefined' ? DOCS_CENTRO : { nombre: 'Centro Psicológico Aquí y Ahora A.C.', dom: 'C. 18 de Marzo 9502, Col. Mariano Matamoros, C.P. 22206, Tijuana, B.C.', tel: '664 115 4901' };
  return '<div class="enc"><div class="cen">' + ruEsc(C.nombre).toUpperCase() + '</div><div class="dir">' + ruEsc(C.dom) + (C.tel ? ' · Tel. ' + ruEsc(C.tel) : '') + '</div><h1>' + t + '</h1>' + (s ? '<div class="sub">' + s + '</div>' : '') + '</div>';
}
function pqDatosHTML(d, extra) {
  var v = function (x, w) { return x ? '<b>' + ruEsc(x) + '</b>' : pqL(w); };
  return '<table class="d"><tr><td>Nombre: ' + v(d.nombre, 250) + '</td><td>ID: ' + v(d.id, 90) + '</td></tr>' +
    '<tr><td>Fecha de nacimiento: ' + v(d.fnac, 90) + ' &nbsp; Edad: ' + v(d.edad, 80) + '</td><td>Fecha: ' + pqL(90) + '</td></tr>' + (extra || '') + '</table>';
}
function pqTabla(cols, filas, anchos) {
  return '<table class="c"><tr><th class="k" style="width:22px">✓</th>' + cols.map(function (c, i) { return '<th style="width:' + (anchos[i] || 'auto') + '">' + c + '</th>'; }).join('') + '</tr>' +
    filas.map(function (f) { return '<tr><td class="k">' + PQ_B + '</td>' + f.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
}
function pqNotaEdad(inst, e) {
  if (e === null) return '';
  if (inst === 'BRIEF-2' && e < 5) return ' <span class="peq">(empieza a los 5 años: usar BRIEF-P si se tiene)</span>';
  if (inst === 'SNAP-IV' && e < 5) return ' <span class="peq">(normas desde los 5 años)</span>';
  if ((inst === 'CBCL' || inst === 'SDQ') && e < 4) return ' <span class="peq">(empieza a los 4 años)</span>';
  return '';
}
function pqUnicos(L) { var v = {}; return L.filter(function (x) { var k = x.Instrumento; if (v[k]) return false; v[k] = 1; return true; }); }
function pqExtras(lista, ya, e) {
  return lista.filter(function (x) { return ya.indexOf(x[0]) < 0 && (!x[1] || e === null || (e >= x[1][0] && e <= x[1][1])); });
}

// ── 1. Familia ──
function pqFamilia(d, sug) {
  var P = pqUnicos(sug.filter(function (x) { return x.Informante === 'Padres'; }));
  var ya = P.map(function (x) { return x.Instrumento; });
  var como = 'Enlace ' + PQ_B + ' &nbsp; Papel ' + PQ_B;
  var h = pqEnc('Lista de cuestionarios para la familia', 'Evaluación psicológica · marque cada cuestionario cuando lo termine');
  h += pqDatosHTML(d, '<tr><td>Nombre de quien contesta: ' + pqL(220) + '</td><td>Entregar a más tardar: ' + pqL(90) + '</td></tr>');
  h += '<div class="nota"><b>Indicaciones.</b> Conteste pensando en cómo es ' + d.hijo + ' en los <b>últimos 6 meses</b> (o el periodo que indique cada cuestionario). No hay respuestas buenas ni malas: lo importante es describirle como es en casa. Si algo no lo sabe, déjelo en blanco y coméntelo en la cita. Los cuestionarios por enlace se contestan en el celular o la computadora; al terminar solo aparece «Gracias».</div>';
  h += '<h2>Cuestionarios que debe contestar</h2>';
  h += pqTabla(['Cuestionario', 'De qué trata', 'Cómo se contesta', 'Fecha en que lo terminó'],
    [['<b>Historia clínica (anamnesis)</b>', PQ_DESC.Anamnesis, como, '']].concat(P.map(function (x) { return ['<b>' + ruEsc(x.Instrumento) + '</b> (versión para padres)' + pqNotaEdad(x.Instrumento, d.e), ruEsc(PQ_DESC[x.Instrumento] || x.porque || ''), como, '']; })),
    ['26%', '38%', '18%', '18%']);
  var ex = pqExtras([['Vineland-3', null], ['Perfil Sensorial 2', [3, 14.99]], ['SCQ', [4, 99]], ['SRS-2', [2.5, 18.99]]], ya, d.e);
  if (ex.length) {
    h += '<h2>Solo si el psicólogo lo marca</h2>' + pqTabla(['Cuestionario', 'De qué trata', 'Cómo se contesta', 'Fecha en que lo terminó'],
      ex.map(function (x) { return ['<b>' + x[0] + '</b>', PQ_DESC[x[0]] || '', como, '']; }), ['26%', '38%', '18%', '18%']);
  }
  h += '<h2>Documentos que debe traer a la primera cita (copias)</h2>' + pqTabla(['Documento', 'Notas'], [
    ['Boletas o reportes de la escuela (este ciclo y el anterior)', ''], ['Reportes o recados de conducta de la escuela', ''],
    ['Estudios médicos previos: audición, vista, análisis, neurología', ''], ['Lista de medicamentos o suplementos que toma', ''],
    ['Evaluaciones psicológicas o de lenguaje anteriores', ''], ['Algunos trabajos, cuadernos o dibujos recientes', '']], ['60%', '40%']);
  h += '<h2>Para entregar a la maestra o el maestro</h2>' + pqTabla(['Qué', 'Notas'], [
    ['Sobre con los cuestionarios para la escuela y su lista', ''], ['Autorización para intercambiar información con la escuela (firmada por usted)', '']], ['60%', '40%']);
  return h;
}

// ── 2. Escuela ──
function pqEscuela(d, sug) {
  var D = pqUnicos(sug.filter(function (x) { return x.Informante === 'Maestro'; }));
  var ya = D.map(function (x) { return x.Instrumento; }), como = 'Enlace ' + PQ_B + ' &nbsp; Papel ' + PQ_B;
  var v = function (x, w) { return x ? '<b>' + ruEsc(x) + '</b>' : pqL(w); };
  var h = pqEnc('Lista de cuestionarios para la escuela', 'Evaluación psicológica · con autorización firmada por los padres');
  h += pqDatosHTML(d, '<tr><td>Escuela: ' + v(d.escuela, 250) + '</td><td>Grado y grupo: ' + v(d.grado, 80) + '</td></tr><tr><td>Maestra o maestro: ' + pqL(230) + '</td><td>Regresar a más tardar: ' + pqL(80) + '</td></tr>');
  h += '<div class="nota"><b>Estimada maestra o maestro:</b> estamos evaluando a ' + d.alumno + ' y su opinión es indispensable, porque le conoce en el salón y puede compararle con otros de su misma edad. Conteste pensando en lo que ha observado en las <b>últimas semanas o meses</b>; si algo no lo ha observado, déjelo en blanco. La información es confidencial y solo se usará para planear apoyos.</div>';
  h += '<h2>Cuestionarios que debe contestar</h2>' + pqTabla(['Cuestionario', 'De qué trata', 'Cómo se contesta', 'Fecha en que lo terminó'],
    D.map(function (x) { return ['<b>' + ruEsc(x.Instrumento) + '</b> (versión para maestros)' + pqNotaEdad(x.Instrumento, d.e), ruEsc(PQ_DESC[x.Instrumento] || x.porque || ''), como, '']; }), ['26%', '38%', '18%', '18%']);
  var ex = pqExtras([['Vineland-3', null], ['SRS-2', [2.5, 18.99]]], ya, d.e);
  if (ex.length) h += '<h2>Solo si el psicólogo lo marca</h2>' + pqTabla(['Cuestionario', 'De qué trata', 'Cómo se contesta', 'Fecha en que lo terminó'], ex.map(function (x) { return ['<b>' + x[0] + '</b> (versión para maestros)', PQ_DESC[x[0]] || '', como, '']; }), ['26%', '38%', '18%', '18%']);
  h += '<h2>Breves preguntas para la maestra o el maestro</h2>';
  ['Comparado con su grupo, ¿cómo es su atención y su nivel de actividad? &nbsp; Menor ' + PQ_B + ' &nbsp; Igual ' + PQ_B + ' &nbsp; Mayor ' + PQ_B,
    '¿En qué momentos del día se nota más la dificultad?', d.e !== null && d.e < 6 ? '¿Entiende y sigue instrucciones de varios pasos? ¿Cómo habla comparado con su grupo?' : '¿Cómo va en lectura, escritura y matemáticas? ¿Termina sus trabajos?',
    '¿Cómo se relaciona con sus compañeros y con los adultos?', '¿Qué estrategias le han funcionado en el salón?'].forEach(function (p, i) {
    h += '<p class="q"><b>' + (i + 1) + '.</b> ' + p + '</p>' + (i ? '<div class="lineas"><div></div><div></div></div>' : '');
  });
  h += '<h2>Datos de contacto</h2><table class="d"><tr><td>Teléfono o medio de contacto: ' + pqL(200) + '</td><td>Mejor horario para llamada: ' + pqL(110) + '</td></tr>' +
    '<tr><td colspan="2">¿Es posible una observación breve en el salón? &nbsp; ' + pqOp('Sí', 'No', 'Por video') + ' &nbsp; Fecha propuesta: ' + pqL(120) + '</td></tr></table>';
  return h + '<div class="firmas"><div>Nombre y firma de la maestra o maestro</div><div>Sello de la escuela</div></div>';
}

// ── 3. Psicólogo ──
function pqPsicologo(d, sug, plan) {
  var e = d.e, pre = e !== null && e < 6;
  var h = pqEnc('Lista de cotejo del psicólogo', 'Lo que hay que aplicar y revisar con ' + (d.F ? 'la paciente' : d.M ? 'el paciente' : 'el paciente') + ' · uso interno, va al expediente');
  h += pqDatosHTML(d, '<tr><td>Evaluador: ' + pqL(240) + '</td><td>Mano dominante: ' + pqL(90) + '</td></tr>');
  var A = pqUnicos(sug.filter(function (x) { return x.Informante === 'Autoinforme'; }));
  if (A.length) h += '<h2>Cuestionarios que contesta ' + (d.F ? 'ella' : d.M ? 'él' : 'el paciente') + ' en sesión</h2>' + pqTabla(['Cuestionario', 'Para qué', 'Fecha', 'Resultado'], A.map(function (x) { return ['<b>' + ruEsc(x.Instrumento) + '</b> (autoinforme)', ruEsc(PQ_DESC[x.Instrumento] || x.porque || ''), '', '']; }), ['30%', '36%', '12%', '22%']);
  var filas = [];
  if (pre) {
    filas.push(['<b>Entrevista con el Niño / Estado Mental</b> (3 a 6 años) y hoja de examen mental', 'Sesión 2', '', '']);
    filas.push(['<b>WPPSI-IV</b> (2:6 a 7:7): capacidad intelectual', 'Sesiones 2 y 3', '', '']);
    filas.push(e >= 3 ? ['<b>BANPE</b> (3:0 a 5:11): 16 áreas, incluidas atención, inhibición, memoria de trabajo, flexibilidad y planeación', 'Sesión 3', '', ''] : ['Menor de 3 años: observación estructurada de atención y juego (la BANPE empieza a los 3)', 'Sesión 3', '', '']);   // v8.21
    filas.push(['Observación en el preescolar, video o llamada con la educadora', 'Sesión 4', '', '']);
  } else {
    filas.push(['<b>Examen mental</b> (hoja de este paquete)', 'Sesión 2', '', '']);
    (plan.S2 || []).forEach(function (t) { filas.push([ruEsc(t), 'Sesión 2', '', '']); });
    (plan.S3 || []).forEach(function (t) { filas.push([ruEsc(t), 'Sesión 3', '', '']); });
    (plan.S4 || []).forEach(function (t) { filas.push([ruEsc(t), 'Sesión 4', '', '']); });
    (plan.S4dom || []).forEach(function (x) { filas.push(['ENI-2 · ' + ruEsc(x.txt), 'Sesión 4', '', '']); });
    filas.push(['Observación en el salón, video o llamada con la maestra', 'Sesión 4', '', '']);
  }
  h += '<h2>Pruebas y observaciones</h2>' + pqTabla(['Prueba', 'Cuándo', 'Fecha', 'Nota'], filas, ['52%', '13%', '12%', '23%']);
  if ((plan.avisos || []).length && !pre) h += '<p class="peq">' + plan.avisos.map(ruEsc).join(' · ') + '</p>';
  var idx = pre ? ['Comprensión Verbal', 'Visoespacial', 'Razonamiento Fluido', 'Memoria de Trabajo', 'Velocidad de Procesamiento', '<b>CI Total</b>']
    : e !== null && e >= 17 ? [] : ['Comprensión Verbal', 'Razonamiento Perceptual', 'Memoria de Trabajo', 'Velocidad de Procesamiento', '<b>CI Total</b>'];
  if (idx.length) h += '<h2>' + (pre ? 'WPPSI-IV' : 'WISC-IV') + ' · índices</h2><table class="c"><tr><th style="width:45%">Índice</th><th style="width:20%">Puntuación</th><th>Nota</th></tr>' + idx.map(function (x) { return '<tr><td>' + x + '</td><td></td><td></td></tr>'; }).join('') + '</table>';
  if (pre && e >= 3) h += '<h2>BANPE · áreas (normalizada: media 100, DE 15)</h2><table class="c"><tr><th style="width:45%">Área</th><th style="width:20%">Normalizada</th><th>Nota</th></tr>' + ['Orientación', 'Atención y concentración', 'Memoria', 'Lenguaje · comprensión', 'Lenguaje · expresión', 'Lenguaje · articulación', 'Coordinación motora', 'Habilidades académicas', '<b>Inhibición</b>', '<b>Memoria de trabajo</b>', '<b>Flexibilidad mental</b>', '<b>Planeación</b>', 'Abstracción', 'Teoría de la mente', 'Riesgo-beneficio', 'Identificación de emociones'].map(function (x) { return '<tr><td>' + x + '</td><td></td><td></td></tr>'; }).join('') + '</table>';   // v8.21
  if (!pre) h += '<h2>NEUROPSI Atención y Memoria · índices</h2><table class="c"><tr><th style="width:45%">Índice</th><th style="width:20%">Puntuación</th><th>Nota</th></tr>' + ['Atención y funciones ejecutivas', 'Memoria', '<b>Atención y memoria (total)</b>'].map(function (x) { return '<tr><td>' + x + '</td><td></td><td></td></tr>'; }).join('') + '</table>';
  h += '<h2>Conducta durante la evaluación</h2>' + '<table class="c"><tr><th style="width:46%">Conducta</th><th style="width:12%">Sesión 2</th><th style="width:12%">Sesión 3</th><th>Nota</th></tr>' + [
    'Se levanta del asiento sin permiso (número de veces)', 'Necesita redirección para volver a la tarea (número de veces)', 'Responde antes de terminar la instrucción',
    'Se distrae con ruidos u objetos de la sala', 'Tolera la frustración ante errores', 'Se cansa o pide terminar antes de tiempo', 'Coopera y mantiene el esfuerzo'].map(function (x) { return '<tr><td>' + x + '</td><td></td><td></td><td></td></tr>'; }).join('') + '</table>';
  h += '<p>Validez de la aplicación: &nbsp; ' + pqOp('Válida', 'Con reservas', 'No válida') + ' &nbsp; Motivo: ' + pqL(240) + '</p>';
  var dif = [['Lenguaje (comprensión y expresión)', ''], ['Señales de autismo (observación; SCQ o SRS-2 si hubo señales)', ''], ['Nivel global (CI + Vineland-3 si hay dudas)', ''],
    ['Sueño y ronquido (derivar si ronca)', ''], ['Audición y visión (estudio reciente o derivación)', ''], ['Ansiedad, estrés familiar o trauma (línea de tiempo)', ''],
    ['Conductas sensoriales (Perfil Sensorial 2)', ''], ['Causas médicas o medicamentos', '']];
  if (!pre) dif.splice(1, 0, ['Aprendizaje: lectura, escritura y cálculo', '']);
  if (e !== null && e >= 11) { dif.push(['Ánimo y riesgo: ideas de muerte o autolesión (preguntar a solas)', '']); dif.push(['Consumo de alcohol, tabaco o drogas', '']); }
  h += '<h2>Diagnóstico diferencial · marcar lo que se revisó</h2>' + pqTabla(['Qué revisar', 'Resultado o derivación'], dif, ['55%', '45%']);
  h += '<h2>Escuela y cierre</h2>' + pqTabla(['Qué', 'Fecha / nota'], [['Escalas de la escuela recibidas', ''], ['Escalas de la familia recibidas', ''], ['Integración con la Ruta: hipótesis revisadas con evidencia', ''],
    ['Devolución a la familia con plan de tratamiento', ''], ['Carta o recomendaciones para la escuela', ''], ['Fecha de reevaluación agendada', ''], ['Impresiones de cada prueba archivadas en el expediente', '']], ['60%', '40%']);
  return h + '<div class="firmas"><div>Psicólogo(a) responsable</div><div>Fecha de cierre</div></div>';
}

// ── 4. Examen mental ──
function pqTab3(filas, ref) {
  var h = '<table class="c"><tr><th style="width:' + (ref ? '33%' : '45%') + '">Qué observar</th>' + (ref ? '<th style="width:22%">Lo esperado a esta edad (aprox.)</th>' : '') + '<th style="width:7%">Esperado</th><th style="width:7%">Atípico</th><th style="width:6%">No eval.</th><th>Nota / ejemplo</th></tr>';
  filas.forEach(function (f) { var a = typeof f === 'string' ? f : f[0], r = typeof f === 'string' ? '' : f[1]; h += '<tr><td>' + a + '</td>' + (ref ? '<td class="ref">' + r + '</td>' : '') + '<td class="k">' + PQ_B + '</td><td class="k">' + PQ_B + '</td><td class="k">' + PQ_B + '</td><td></td></tr>'; });
  return h + '</table>';
}
function pqTabOp(filas) {
  return '<table class="c"><tr><th style="width:30%">Aspecto</th><th style="width:46%">Marcar</th><th>Nota</th></tr>' + filas.map(function (f) { return '<tr><td>' + f[0] + '</td><td>' + pqOp.apply(null, f[1]) + '</td><td></td></tr>'; }).join('') + '</table>';
}
function pqS(t) { return '<h2 class="neg">' + t + '</h2>'; }
function pqSintomasTDAH() {
  var h = '<div class="dos">';
  [['Inatención', ['Errores por descuido', 'Atención breve en tareas o juegos', 'Parece no escuchar', 'No termina lo que empieza', 'Desorganización', 'Evita tareas de esfuerzo mental', 'Pierde o deja cosas', 'Se distrae con facilidad', 'Olvidos']],
    ['Hiperactividad e impulsividad', ['Mueve manos o pies', 'Se levanta de la silla', 'Corre o trepa', 'No juega o trabaja en silencio', 'Como «con motor»', 'Habla en exceso', 'Responde antes de tiempo', 'No espera su turno', 'Interrumpe']]].forEach(function (g) {
    h += '<div><table class="c"><tr><th>' + g[0] + '</th><th style="width:18%">Observado</th><th style="width:14%">No</th></tr>' + g[1].map(function (x) { return '<tr><td>' + x + '</td><td class="k">' + PQ_B + '</td><td class="k">' + PQ_B + '</td></tr>'; }).join('') + '</table></div>';
  });
  return h + '</div><p class="peq">Lo observado en consultorio es solo un dato más: muchos niños con TDAH se regulan en una sesión nueva y uno a uno.</p>';
}
function pqExamen(d) {
  var e = d.e, pre = e !== null && e < 6, h = pqEnc('Examen del estado mental · ' + (pre ? 'preescolar' : e !== null && e >= 12 ? 'adolescente' : 'escolar'), 'Hoja de cotejo · uso clínico, va al expediente');
  h += pqDatosHTML(d, '<tr><td>Acompañante(s): ' + pqL(220) + '</td><td>Evaluador: ' + pqL(150) + '</td></tr>');
  h += '<div class="nota"><b>Antes de empezar, pregunta:</b> ¿Durmió bien anoche? ' + pqOp('Sí', 'No') + ' &nbsp; ¿Comió? ' + pqOp('Sí', 'No') + ' &nbsp; ¿Está enfermo(a) o tomó algún medicamento hoy? ' + pqOp('No', 'Sí: ') + pqL(100) + ' &nbsp; ¿Pasó algo hoy que le alterara? ' + pqOp('No', 'Sí') + '<br>Marca <b>Atípico</b> solo con un ejemplo concreto. Anota frecuencias y minutos.</div>';
  h += pqS('1. Apariencia') + pqTab3(['Aspecto general, talla y complexión acordes a la edad', 'Higiene y vestimenta adecuadas', 'Rasgos físicos poco comunes', 'Moretones, cicatrices o lesiones (dónde, cómo dice que se los hizo) · si hay sospecha: NOM-046', 'Lentes o auxiliar auditivo; se acerca mucho o pide repetir', 'Aspecto de cansancio: ojeras, bostezos, respira por la boca'], false);
  if (pre) {
    h += pqS('2. Separación y relación con el cuidador') + pqTabOp([['Al separarse del cuidador', ['Con facilidad', 'Duda pero se separa', 'Llora o se aferra', 'No se separa']], ['Busca con la mirada al adulto antes de actuar', ['Con frecuencia', 'A veces', 'Nunca']], ['Cómo le maneja el cuidador', ['Límites claros y tono tranquilo', 'Inconsistente', 'Grita o amenaza', 'Cede ante el berrinche']]]);
    h += pqS('3. Actividad motora y coordinación') + '<p>Nivel de actividad (1 = muy tranquilo, 5 = no se detiene): ' + pqOp('1', '2', '3', '4', '5') + ' &nbsp; Se levantó: ' + pqL(40) + ' veces en ' + pqL(30) + ' min</p>' +
      pqTab3([['Mueve manos o pies, se retuerce en la silla', 'Algo de movimiento; puede estar sentado unos minutos'], ['Tics o movimientos repetitivos (aleteo, balanceo)', 'Ausentes'], ['Se para en un pie, salta en un pie', 'Se para en un pie 5 a 10 s'], ['Trazos: círculo, cruz, cuadrado, triángulo', 'Copia círculo, cruz y cuadrado; triángulo hacia los 5'], ['Recorta siguiendo una línea', 'Recorta una línea recta']], true);
    h += pqS('4. Atención y concentración') + '<p>Minutos en una actividad que eligió: ' + pqL(40) + ' &nbsp; en una que se le pidió: ' + pqL(40) + ' &nbsp; Redirecciones: ' + pqL(40) + ' &nbsp; Sigue instrucciones de ' + pqOp('1 paso', '2 pasos', '3 pasos') + '</p>' +
      pqTab3([['Se distrae con ruidos u objetos', 'Se distrae pero vuelve sola(o)'], ['Parece no escuchar cuando se le habla', 'Responde a su nombre'], ['Deja tareas sin terminar', 'Termina tareas cortas con apoyo'], ['Atención conjunta: mira lo que le señalas y muestra cosas', 'Constante']], true);
    h += pqS('5. Impulsividad y autorregulación') + '<p><b>Prueba de espera:</b> un juguete en una caja; pedirle esperar 1 minuto. Esperó ' + pqL(40) + ' s &nbsp; ' + pqOp('Se distrajo', 'Lo tocó', 'Lo abrió', 'Pidió ayuda') + '</p>' +
      pqTab3([['Espera su turno en un juego', 'Con recordatorios breves'], ['Interrumpe o responde antes de tiempo', 'Ocasional'], ['Ante un «no» o una corrección', 'Protesta breve y continúa'], ['Ante un error (frustración)', 'Se molesta pero lo vuelve a intentar']], true);
    h += pqS('6. Relación social') + pqTab3([['Contacto visual y sonrisa social', 'Frecuentes'], ['Muestra o señala para compartir', 'Sí'], ['Juego recíproco: te incluye, sigue tus propuestas', 'Sí, con turnos'], ['Reconoce emociones en caras o dibujos', 'Feliz, triste, enojado, asustado']], true);
    h += pqS('7. Lenguaje') + pqTab3([['Se le entiende al hablar', 'Casi todo'], ['Errores de pronunciación (cuáles: ' + pqL(70) + ')', 'Pueden faltar r, rr y grupos'], ['Frases y gramática', 'Frases de 5 o más palabras'], ['Narra algo que le pasó', 'En orden, con apoyo'], ['Ecolalia, tono o ritmo raros', 'Ausentes']], true);
    h += pqS('8. Juego') + pqTabOp([['Tipo de juego', ['Simbólico', 'Funcional', 'Con reglas', 'Solo manipula']], ['Flexibilidad', ['Varía', 'Poca variedad', 'Rígido o repetitivo']], ['Temas', ['Cotidianos', 'Agresión', 'Miedo', 'Sexualizado (alerta)']]]);
    h += pqS('9. Ánimo, pensamiento y orientación') + '<p>«¿Cómo te sientes hoy?»: ' + pqL(320) + '</p>' + pqTab3([['Afecto: alegre, tranquilo, triste, ansioso o irritable (subrayar)', 'Variado y adecuado'], ['Miedos (a qué: ' + pqL(90) + ')', 'Típicos de la edad'], ['Distingue juego de realidad', 'Sí, con preguntas'], ['Dice su nombre, edad y con quién vive', 'Sí'], ['Colores, conteo, figuras, su nombre escrito', 'Cuenta 10 objetos; algunas letras de su nombre'], ['Dibujo de la figura humana (partes: ' + pqL(25) + ')', 'Unas 6 partes']], true);
    h += pqS('10. Conversación (anota sus palabras)');
    ['¿Quién vive en tu casa?', '¿Qué te gusta de la escuela? ¿Quién es tu amigo?', '¿Qué te hace enojar? ¿Qué haces?', '¿Qué pasa en tu casa cuando te portas mal?', '¿Qué te da miedo?', '¿Alguien te hace sentir mal o te lastima? (tono neutro, sin insistir)'].forEach(function (p) { h += '<p class="q"><b>' + p + '</b></p><div class="lineas"><div></div></div>'; });
  } else {
    h += pqS('2. Actitud y relación con el evaluador') + pqTabOp([['Cooperación', ['Buena', 'Variable', 'Pobre']], ['Contacto visual y reciprocidad', ['Adecuados', 'Escasos', 'Evita']], ['Actitud', ['Abierta', 'Tímida', 'Desafiante', 'Indiferente']]]);
    h += pqS('3. Actividad motora') + '<p>Nivel de actividad (1 a 5): ' + pqOp('1', '2', '3', '4', '5') + ' &nbsp; Se levantó: ' + pqL(40) + ' veces en ' + pqL(30) + ' min</p>' + pqTab3(['Inquietud de manos o pies', 'Tics o movimientos repetitivos', 'Coordinación y escritura (presión, trazo, velocidad)'], false);
    h += pqS('4. Atención, concentración e impulsividad') + '<p>Minutos sostenidos en una tarea: ' + pqL(40) + ' &nbsp; Redirecciones: ' + pqL(40) + ' &nbsp; Sigue instrucciones de ' + pqOp('1', '2', '3 o más pasos') + '</p>' +
      pqTab3(['Se distrae con ruidos u objetos', 'Pierde el hilo de la conversación', 'Responde antes de terminar la pregunta', 'Interrumpe', 'Tolera la frustración ante errores', 'Revisa su trabajo antes de entregarlo'], false);
    h += pqS('5. Lenguaje') + pqTab3(['Fluidez y vocabulario para su edad', 'Comprende preguntas e instrucciones', 'Relato coherente y ordenado', 'Tono, ritmo y uso social del lenguaje'], false);
    h += pqS('6. Ánimo y afecto') + '<p>«¿Cómo te has sentido estas semanas?»: ' + pqL(330) + '</p>' + pqTabOp([['Afecto observado', ['Eutímico', 'Triste', 'Ansioso', 'Irritable', 'Plano']], ['Rango y congruencia', ['Adecuado', 'Restringido', 'Lábil', 'Incongruente']]]);
    h += pqS('7. Pensamiento y percepción') + pqTab3(['Curso: coherente, sin saltos ni bloqueos', 'Preocupaciones o miedos persistentes (cuáles: ' + pqL(100) + ')', 'Ideas de culpa, inutilidad o desesperanza', 'Dice oír voces o ver cosas que otros no (preguntar con calma y por el contexto)', 'Pensamientos o rituales que no puede evitar'], false);
    h += pqS('8. Orientación, memoria y juicio') + pqTab3(['Orientado en fecha, lugar y persona', 'Recuerda 3 palabras después de 5 minutos (' + pqL(20) + ' de 3)', '«¿Por qué crees que viniste?» (conciencia del problema)', 'Juicio: qué haría ante una situación cotidiana difícil'], false);
    h += pqS('9. Riesgo (preguntar a solas)') + '<table class="c"><tr><th style="width:50%">Pregunta</th><th style="width:8%">Sí</th><th style="width:8%">No</th><th>Acción / nota</th></tr>' + ['¿Has pensado en hacerte daño o que sería mejor no estar?', '¿Te has lastimado a propósito alguna vez?', '¿Alguien te lastima, te amenaza o te toca de una forma que no te gusta?', e !== null && e >= 11 ? '¿Has probado alcohol, cigarro, vapeador u otras drogas?' : '¿Te sientes seguro(a) en tu casa y en la escuela?'].map(function (q) { return '<tr><td>' + q + '</td><td class="k">' + PQ_B + '</td><td class="k">' + PQ_B + '</td><td></td></tr>'; }).join('') + '</table><p class="peq">Un «sí» en riesgo se valora el mismo día; maltrato: protocolo NOM-046.</p>';
    h += pqS('10. Conversación (anota sus palabras)');
    ['¿Cómo te va en la escuela? ¿Qué materia te cuesta más?', '¿Quiénes son tus amigos? ¿Qué hacen juntos?', '¿Cómo te llevas con tu familia?', '¿Qué te preocupa últimamente?', '¿Cuántas horas usas el celular o videojuegos? ¿A qué hora te duermes?', 'Si tuvieras tres deseos, ¿qué pedirías?'].forEach(function (p) { h += '<p class="q"><b>' + p + '</b></p><div class="lineas"><div></div></div>'; });
  }
  h += pqS('Síntomas de TDAH observados en la sesión') + pqSintomasTDAH();
  h += pqS('Validez e impresión') + pqTabOp([['Según el acompañante, ¿así es habitualmente?', ['Sí', 'Más tranquilo(a)', 'Más inquieto(a)']], ['Validez de lo observado', ['Válida', 'Con reservas', 'No válida']]]);
  h += '<div class="lineas">' + new Array(6).join('<div></div>') + '</div>';
  return h + '<div class="firmas"><div>Nombre y firma del evaluador</div><div>Cédula profesional</div><div>Fecha</div></div>';
}

// ── 5. Anamnesis en blanco ──
function pqAnamnesis(d) {
  var h = pqEnc('Historia clínica infantil (anamnesis)', 'La llena la madre, el padre o el cuidador · escriba con letra clara; si no recuerda algo, déjelo en blanco');
  h += pqDatosHTML(d, '<tr><td>Nombre de quien llena: ' + pqL(220) + '</td><td>Parentesco: ' + pqL(100) + '</td></tr>');
  PQ_ANAM.forEach(function (s) {
    h += '<h2>' + ruEsc(s.t) + '</h2>';
    if (s.s === 'desarrollo' || s.s === 'lenguaje') h += '<p class="hint">Escriba la edad aproximada en años y meses. Si no recuerda, marque el cuadro.</p>';
    var hit = s.f.filter(function (f) { return f.t === 'hito'; });
    if (hit.length) h += '<div class="hitos">' + hit.map(function (f) { return '<div>' + ruEsc(f.l) + ': ' + pqL(26) + ' años ' + pqL(26) + ' meses ' + PQ_B + 'no recuerdo</div>'; }).join('') + '</div>';
    s.f.filter(function (f) { return f.t !== 'hito'; }).forEach(function (f) {
      var pre = ({ nombre_nino: d.nombre, fecha_nacimiento: d.fnac })[f.k];
      if (f.t === 'op') h += '<p class="q"><b>' + ruEsc(f.l) + ':</b> ' + f.o.map(function (o) { return PQ_B + ruEsc(o); }).join(' ') + '</p>';
      else if (f.t === 'line') h += '<p class="q"><b>' + ruEsc(f.l) + ':</b> ' + (pre ? ruEsc(pre) : pqL(300)) + (f.h ? ' <span class="hint">(' + ruEsc(f.h) + ')</span>' : '') + '</p>';
      else h += '<div class="q"><b>' + ruEsc(f.l) + '</b>' + (f.h ? ' <span class="hint">' + ruEsc(f.h) + '</span>' : '') + '<div class="lineas"><div></div><div></div><div></div></div></div>';
    });
  });
  return h + '<div class="firmas"><div>Nombre y firma de quien llenó</div><div>Fecha</div></div>';
}

// ── Tarjeta en Resumen e impresión ──
var PQ_DOCS = [['fam', 'Lista para la familia'], ['esc', 'Lista para la escuela'], ['psi', 'Lista del psicólogo'], ['em', 'Examen mental'], ['anam', 'Anamnesis en blanco']];
function ruPaqueteCard() {
  return '<div class="ru-card"><h5>🖨 Paquete para imprimir</h5>' + PQ_DOCS.map(function (x) { return '<label style="display:block;font-size:13px;margin:3px 0"><input type="checkbox" id="pq-' + x[0] + '" checked> ' + x[1] + '</label>'; }).join('') +
    '<button class="ru-btn sm pri" style="margin-top:6px" onclick="ruImprimirPaquete()">Imprimir paquete</button><p class="ru-mini" style="margin-top:6px">Con los datos del paciente; se ajusta a su edad y a las escalas sugeridas del caso.</p></div>';
}
function ruPaqueteHTML(caso, sel) {
  var d = pqDatos(caso), sug = ruEscalasSugeridas(caso), plan = ruPlanPruebas(caso), partes = [];
  if (sel.fam) partes.push(pqFamilia(d, sug));
  if (sel.esc) partes.push(pqEscuela(d, sug));
  if (sel.psi) partes.push(pqPsicologo(d, sug, plan));
  if (sel.em) partes.push(pqExamen(d));
  if (sel.anam) partes.push(pqAnamnesis(d));
  return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Paquete · ' + ruEsc(d.nombre) + '</title><style>' + PQ_CSS + '</style></head><body>' + partes.map(function (p) { return '<section class="doc">' + p + '</section>'; }).join('') + '</body></html>';
}
function ruImprimirPaquete() {
  var sel = {}, n = 0;
  PQ_DOCS.forEach(function (x) { var el = document.getElementById('pq-' + x[0]); sel[x[0]] = !el || el.checked; if (sel[x[0]]) n++; });
  if (!n) { ruToast('Marca al menos un documento', 'error'); return; }
  if (!RU.caso.FechaNacimiento) ruToast('Sin fecha de nacimiento: las pruebas no se ajustarán a la edad', 'info');
  var w = window.open('', '_blank');
  if (!w) { ruToast('El navegador bloqueó la ventana: permítela para imprimir', 'error'); return; }
  w.document.write(ruPaqueteHTML(RU.caso, sel)); w.document.close();
  setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 400);
}

/* =========================================================
   MOTOR DE MÓDULOS POR HIPÓTESIS (DI, Lenguaje y los que vengan)
   Un módulo = una pestaña en el caso de la Ruta + datos en Modulos.gs.
   Cada módulo se declara con ruModulo({...}); el montaje, el guardado
   y el enlace de campos son comunes.
   ========================================================= */
var RU_MODS = {};

/* ---------- Impresión de un módulo completo (convierte los campos a texto) ---------- */
function ruModImprimir(titulo, partes) {
  var tmp = document.createElement('div');
  tmp.innerHTML = partes.map(function (p) { return '<h2>' + ruEsc(p[0]) + '</h2>' + p[1]; }).join('');
  tmp.querySelectorAll('button, .gu-ruta, script').forEach(function (x) { x.remove(); });
  tmp.querySelectorAll('select').forEach(function (s) { var o = s.options[s.selectedIndex], t = o && o.value !== '' ? o.text : '—'; s.replaceWith(document.createTextNode(t)); });
  tmp.querySelectorAll('input[type=checkbox], input[type=radio]').forEach(function (i) { i.replaceWith(document.createTextNode(i.checked ? '☑ ' : '☐ ')); });
  tmp.querySelectorAll('input, textarea').forEach(function (i) { var sp = document.createElement('span'); sp.style.whiteSpace = 'pre-wrap'; sp.textContent = i.value || '—'; i.replaceWith(sp); });
  tmp.querySelectorAll('.ru-sec h4').forEach(function (h) { var n = document.createElement('h3'); n.textContent = h.textContent; h.replaceWith(n); });
  ruImprimir(titulo + ' · ' + ruNombre(), '<h1>' + ruEsc(titulo) + '</h1><p class="m">' + ruEsc(ruNombre()) + ' · ' + ruEsc(ruEdadTxt(RU.caso)) + ' · ' + ruEsc(ruHoy()) + '</p>' +
    '<style>.ru-form{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px}.ru-f.full{grid-column:1/-1}.ru-f label{display:block;font-size:11px;color:#666}.ru-mini{font-size:11px;color:#555}.ru-chip{display:inline-block;border:1px solid #bbb;border-radius:8px;padding:0 6px;margin:2px;font-size:11px}.ru-al{border-left:3px solid #c9a227;padding:4px 8px;margin:6px 0;background:#faf6e8}.te-32{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.te-32c{border:1px solid #ccc;padding:4px 6px}.ru-checks label{display:inline-block;margin-right:10px}</style>' + tmp.innerHTML);
}
/** Imprime una tabla de tablero (TDAH, TEA, DI, Lenguaje). */
function ruImprimirTablero(id, titulo) {
  var el = document.getElementById(id); if (!el) return;
  var tmp = el.cloneNode(true); tmp.querySelectorAll('button, h4').forEach(function (x) { x.remove(); });
  ruImprimir(titulo, '<h1>' + ruEsc(titulo) + '</h1><p class="m">Casos abiertos · ' + ruEsc(ruHoy()) + '</p>' + tmp.innerHTML);
}

function ruModulo(cfg) {
  var M = { cfg: cfg, clave: cfg.clave, casoId: null, d: {}, sub: cfg.subs[0][0], sucias: {}, cargando: false };
  RU_MODS[cfg.clave] = M;
  var K = cfg.clave;
  M.obj = function (sec) { if (!M.d[sec] || typeof M.d[sec] !== 'object') M.d[sec] = {}; return M.d[sec]; };
  M.get = function (path) { var p = String(path).split('.'), o = M.d; for (var i = 0; i < p.length; i++) { if (o === undefined || o === null) return undefined; o = o[p[i]]; } return o; };
  M.set = function (path, val) {
    var p = String(path).split('.'), o = M.d;
    for (var i = 0; i < p.length - 1; i++) { if (o[p[i]] === undefined || o[p[i]] === null || typeof o[p[i]] !== 'object') o[p[i]] = /^\d+$/.test(p[i + 1]) ? [] : {}; o = o[p[i]]; }
    o[p[p.length - 1]] = val; M.sucias[p[0]] = true;
  };
  /* Campos (data-mx="CLAVE|camino") */
  function at(path, rr) { return ' data-mx="' + K + '|' + path + '"' + (rr ? ' data-mxr="1"' : ''); }
  M.in = function (path, type, rr) { var v = M.get(path); return '<input class="ru-in" type="' + (type || 'text') + '"' + (type === 'number' ? ' step="any"' : '') + at(path, rr) + ' value="' + ruEsc(v === undefined ? '' : v) + '">'; };
  M.ta = function (path, h, ph) { return '<textarea class="ru-in" style="min-height:' + (h || 60) + 'px"' + at(path) + ' placeholder="' + ruEsc(ph || '') + '">' + ruEsc(M.get(path) || '') + '</textarea>'; };
  M.sel = function (path, opts, rr) { var v = M.get(path) || ''; return '<select class="ru-in"' + at(path, rr) + '>' + opts.map(function (o) { return '<option value="' + ruEsc(o[0]) + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + ruEsc(o[1]) + '</option>'; }).join('') + '</select>'; };
  M.checks = function (path, opts, rr) { var a = M.get(path) || []; return '<div class="ru-checks">' + opts.map(function (o) { return '<label><input type="checkbox"' + at(path, rr) + ' data-mxv="' + ruEsc(o[0]) + '"' + (ruHas(a, o[0]) ? ' checked' : '') + '>' + ruEsc(o[1]) + '</label>'; }).join('') + '</div>'; };
  M.chk = function (path, label, rr) { return '<label><input type="checkbox"' + at(path, rr) + (M.get(path) === true ? ' checked' : '') + '>' + ruEsc(label) + '</label>'; };
  M.f = function (label, html, full) { return '<div class="ru-f' + (full ? ' full' : '') + '"><label>' + ruEsc(label) + '</label>' + html + '</div>'; };
  M.sec = function (t, cuerpo, acc) { return '<div class="ru-sec"><h4><span>' + t + '</span>' + (acc ? '<span class="ru-actions">' + acc + '</span>' : '') + '</h4><div class="ru-body">' + cuerpo + '</div></div>'; };
  M.chips = function (pares) { return '<div class="ru-chips">' + pares.map(function (x) { return '<span class="ru-chip ' + (x[1] ? 'up' : 'down') + '">' + ruEsc(x[0]) + (x[1] ? ' ✓' : ' ✗') + '</span>'; }).join('') + '</div>'; };
  M.tabla = function (head, filas) { return '<table class="ru-tbl"><thead><tr>' + head.map(function (h) { return '<th>' + ruEsc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + filas.map(function (f) { return '<tr>' + f.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; };
  M.repintar = function () { var y = window.scrollY; M.pintar(); window.scrollTo(0, y); };
  M.irSub = function (s) { M.sub = s; M.pintar(); window.scrollTo({ top: 0 }); };
  /* Carga y guardado */
  M.cargar = function (cb) {
    if (M.casoId === RU.caso.CasoID && !M.cargando) { cb && cb(); return; }
    M.cargando = true;
    document.getElementById('ru-tab-body').innerHTML = '<p class="ru-empty">Cargando módulo ' + ruEsc(cfg.nombre) + '…</p>';
    ruApi('mod_get', [RU.caso.CasoID, K], function (res) {
      M.casoId = RU.caso.CasoID; M.d = res.datos || {}; M.sucias = {}; M.cargando = false;
      try { if (cfg.prellenar) cfg.prellenar(M); } catch (e) { if (window.console) console.warn(K, e); }
      cb && cb();
    }, function () { M.cargando = false; });
  };
  M.guardar = function (cb, silencioso) {
    var secs = Object.keys(M.sucias).filter(function (k) { return M.sucias[k]; });
    if (!secs.length) { RU.dirty = false; ruMarcarGuardado(); cb && cb(); return; }
    RU.busy = true; ruMarcarGuardado('Guardando…'); var i = 0;
    (function sig() {
      if (i >= secs.length) { RU.busy = false; RU.dirty = false; ruMarcarGuardado(); if (!silencioso) ruToast('Módulo ' + cfg.nombre + ' guardado'); cb && cb(); return; }
      var s = secs[i++];
      ruApi('mod_guardar', [M.casoId, K, s, M.d[s] || {}], function () { M.sucias[s] = false; sig(); }, function () { RU.busy = false; ruMarcarGuardado('⚠ No se pudo guardar'); });
    })();
  };
  /* Pintado: encabezado + subpestañas + cuerpo */
  M.pintar = function () {
    var b = document.getElementById('ru-tab-body'); if (!b) return;
    var h = '<div class="ru-sec"><h4><span>' + ruEsc(cfg.titulo) + '</span><span class="ru-actions">' + (cfg.manual && ruCfg(cfg.manual).Url ? '<a class="ru-btn sm" href="' + ruEsc(ruCfg(cfg.manual).Url) + '" target="_blank" rel="noopener">📘 Abrir manual</a>' : '') + '<button class="ru-btn sm" onclick="RU_MODS[\'' + K + '\'].imprimir()">🖨 Imprimir</button><button class="ru-btn sm" onclick="RU_MODS[\'' + K + '\'].guardar()">💾 Guardar</button></span></h4><div class="ru-body">' + (cfg.encabezado ? cfg.encabezado(M) : '') + '</div></div>';
    h += '<div class="ru-tabs" style="top:40px">' + cfg.subs.map(function (s) { return '<button class="ru-tab' + (M.sub === s[0] ? ' on' : '') + '" onclick="RU_MODS[\'' + K + '\'].irSub(\'' + s[0] + '\')">' + ruEsc(s[1]) + '</button>'; }).join('') + '</div>';
    var vista = cfg.subs.filter(function (s) { return s[0] === M.sub; })[0] || cfg.subs[0];
    h += '<div id="mx-sub">' + vista[2](M) + '</div>';
    b.innerHTML = h;
    ruModEnlazar(b);
    if (typeof guPanelRutaPintar === 'function') { try { guPanelRutaPintar(); } catch (e) {} }
  };
  M.imprimir = function () { ruModImprimir('Módulo ' + cfg.nombre, cfg.subs.map(function (s) { return [s[1].replace(/^\d+\s*·?\s*/, ''), s[2](M)]; })); };
  /* Tablero en el menú: «DI · casos», «Lenguaje · casos» */
  if (cfg.tablero && typeof ruCargarCasos === 'function') {
    var vista = 'mod-' + K;
    M.res = null;
    M.irTablero = function () { M.alTablero = true; goToView('ruta'); document.querySelectorAll('.nav-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === vista); }); setTimeout(function () { if (M.res && !M.res.length) ruToast('Aún no hay casos con datos en el módulo ' + cfg.nombre + '. Ábrelo desde la pestaña ' + cfg.pestana + ' dentro de un caso.', 'info'); }, 2500); };
    var boton = function () { var ref = document.querySelector('.nav-btn[data-view="ruta"]'); if (!ref || document.querySelector('.nav-btn[data-view="' + vista + '"]')) return; ref.insertAdjacentHTML('afterend', '<button class="nav-btn" data-view="' + vista + '" title="Casos con módulo ' + ruEsc(cfg.nombre) + '" onclick="RU_MODS[\'' + K + '\'].irTablero()"><span class="icon">' + cfg.tablero.icono + '</span> ' + ruEsc(cfg.tablero.nombre) + '</button>'); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boton); else boton();
    var bCargar = ruCargarCasos;
    ruCargarCasos = function () { M.res = null; bCargar.apply(this, arguments); ruApi('mod_resumen', [K], function (r) { M.res = r.casos || []; ruPintarTablero(); }); };
    var bTab = ruPintarTablero;
    ruPintarTablero = function () {
      bTab.apply(this, arguments);
      var cont = document.getElementById('ru-lista-body'); if (!cont) return;
      var ant = document.getElementById('mx-tablero-' + K); if (ant) ant.remove();
      if (!M.res || !M.res.length) return;
      var html = '<div class="ru-sec" id="mx-tablero-' + K + '"><h4><span>' + ruEsc(cfg.tablero.nombre) + '</span><span class="ru-actions"><button class="ru-btn sm" onclick="ruImprimirTablero(\'mx-tablero-' + K + '\',\'' + ruEsc(cfg.tablero.nombre) + '\')">🖨 Imprimir</button></span></h4><div class="ru-body"><table class="ru-tbl"><thead><tr><th>Paciente</th><th>Conclusión</th><th>Detalle</th><th>Actualizado</th></tr></thead><tbody>' +
        M.res.map(function (x) { return '<tr style="cursor:pointer" onclick="ruAbrirCaso(\'' + ruEsc(x.CasoID) + '\',\'' + K + '\')"><td>' + ruEsc(x.Nombre) + '</td><td>' + ruEsc((cfg.tablero.conclusiones || {})[x.conclusion] || 'En evaluación') + '</td><td class="ru-mini">' + ruEsc(cfg.tablero.detalle ? cfg.tablero.detalle(x) : '') + '</td><td>' + ruEsc(String(x.actualizado || '').substring(0, 10)) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
      cont.insertAdjacentHTML('beforeend', html);
      if (M.alTablero) { M.alTablero = false; var t = document.getElementById('mx-tablero-' + K); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
    };
  }
  /* Pestaña en la Ruta */
  if (typeof RU_TABS !== 'undefined') {
    var pos = -1; RU_TABS.forEach(function (t, i) { if (t[0] === cfg.despuesDe) pos = i + 1; });
    if (pos === -1) RU_TABS.forEach(function (t, i) { if (t[0] === 'HIP') pos = i; });
    RU_TABS.splice(pos === -1 ? RU_TABS.length : pos, 0, [K, cfg.pestana]);
    var bPintar = ruPintarTab;
    ruPintarTab = function () { if (RU.tab !== K) return bPintar.apply(this, arguments); M.cargar(function () { M.pintar(); ruMarcarGuardado(); }); };
    var bGuardar = ruGuardarActual;
    ruGuardarActual = function (cb, silencioso) { if (RU.tab === K) return M.guardar(cb, silencioso); return bGuardar.apply(this, arguments); };
    var bAbrir = ruAbrirCaso;
    ruAbrirCaso = function (casoId) { if (M.casoId && M.casoId !== casoId) { M.casoId = null; M.d = {}; M.sucias = {}; M.sub = cfg.subs[0][0]; } return bAbrir.apply(this, arguments); };
  }
  window.RU_MODULOS = (window.RU_MODULOS || []).concat([cfg.etiqueta || (K + ' ✓')]);
  return M;
}
function ruModEnlazar(root) {
  if (root._mxOn) return; root._mxOn = true;
  var h = function (ev) {
    var el = ev.target, a = el.getAttribute && el.getAttribute('data-mx'); if (!a) return;
    if (ev.type === 'input' && (el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT')) return;
    var i = a.indexOf('|'), M = RU_MODS[a.substring(0, i)], path = a.substring(i + 1); if (!M) return;
    if (el.type === 'checkbox' && el.hasAttribute('data-mxv')) { var arr = (M.get(path) || []).slice(), v = el.getAttribute('data-mxv'), j = arr.indexOf(v); if (el.checked && j === -1) arr.push(v); if (!el.checked && j !== -1) arr.splice(j, 1); M.set(path, arr); }
    else if (el.type === 'checkbox') M.set(path, el.checked);
    else if (el.type === 'number') M.set(path, el.value === '' ? '' : Number(el.value));
    else M.set(path, el.value);
    ruSucio(); if (el.hasAttribute('data-mxr')) M.repintar();
  };
  root.addEventListener('input', h); root.addEventListener('change', h);
}
/* Envíos comunes a la Ruta */
function ruModGuardarSesion(k, d, ok) {
  var ses = RU.caso.Sesiones[k] || { Estado: 'PENDIENTE' };
  ruApi('ruta_guardarSesion', [RU.caso.CasoID, k, d, ses.Estado === 'PENDIENTE' ? 'EN_CURSO' : ses.Estado, ses.FechaPlan || ''], function () {
    if (ses.Estado === 'PENDIENTE') ses.Estado = 'EN_CURSO'; RU.caso.Sesiones[k] = Object.assign(ses, { Datos: d }); ok && ok();
  });
}
function ruModAjustesS8(lista, sel) {
  if (!sel.length) { ruToast('Marca al menos un ajuste', 'error'); return; }
  if (sel.length > 5 && !confirm('Se recomiendan cinco ajustes como máximo. ¿Agregar los ' + sel.length + '?')) return;
  var d8 = ruDatos('S8'); d8.ajustes = d8.ajustes || []; var n = 0;
  sel.forEach(function (i) { var a = lista[i]; if (a && !d8.ajustes.some(function (x) { return x.ajuste === a[2]; })) { d8.ajustes.push({ ve: a[0], barrera: a[1], ajuste: a[2], quien: 'Maestra de grupo, desde la próxima semana' }); n++; } });
  ruModGuardarSesion('S8', d8, function () { ruToast(n + ' ajuste(s) agregados a la sesión de escuela'); });
}
function ruModInforme(etiqueta, partes) {
  var c = RU.caso; c.Diagnostico = c.Diagnostico || {}; c.Diagnostico.informe = c.Diagnostico.informe || {};
  var actual = c.Diagnostico.informe['8'] || '', marca = 'Respecto a ' + etiqueta + '.';
  if (actual.indexOf(marca) !== -1 && !confirm('El apartado 8 ya tiene un bloque de ' + etiqueta + '. ¿Agregar otro?')) return;
  c.Diagnostico.informe['8'] = (actual ? actual + '\n\n' : '') + marca + ' ' + partes.filter(Boolean).join('\n\n');
  ruApi('ruta_actualizarCaso', [c.CasoID, { Diagnostico: c.Diagnostico }], function () { ruToast('Agregado al apartado 8 del informe'); });
}
/* Diagnósticos de módulos que la Ruta no codifica por sí misma (límite, lenguaje, coordinación) */
(function () {
  if (typeof ruNosologico !== 'function') return;
  var base = ruNosologico;
  ruNosologico = function (d) {
    var txt = base.apply(this, arguments), extra = [];
    var md = (d && d.mod_dx) || {};
    Object.keys(md).forEach(function (k) { (md[k] || []).forEach(function (l) { if (l) extra.push(l); }); });
    if (!extra.length) return txt;
    var lineas = txt.split('\n'), num = lineas.filter(function (l) { return /^\d+\./.test(l); }).length;
    if (/^No se cumplen criterios/.test(lineas[0])) { lineas.shift(); num = 0; }
    var nuevas = extra.map(function (l, i) { return (num + i + 1) + '. ' + l; });
    var idx = 0; while (idx < lineas.length && /^\d+\./.test(lineas[idx])) idx++;
    return lineas.slice(0, idx).concat(nuevas, lineas.slice(idx)).join('\n');
  };
})();


/* ===== De MejorasUI: llenado automático del historial clínico desde la Ruta ===== */
var HCX_MAPA = {'hce_solicitante':'Solicitante', 'hce_inicio_problema':'InicioProblema', 'hce_motivo':'MotivoConsulta', 'hce_evolucion':'Evolucion', 'hce_frecuencia':'FrecuenciaIntensidad', 'hce_desencadenantes':'FactoresDesencadenantes', 'hce_intentos':'IntentosSolucion', 'hce_tratamientos':'TratamientosAnteriores', 'hce_prenatal':'AntecedentesPrenatales', 'hce_perinatal':'AntecedentesPerinatales', 'hce_desarrollo':'DesarrolloPsicomotor', 'hce_enfermedades':'Enfermedades', 'hce_traumatismos':'Traumatismos', 'hce_hospitalizaciones':'Hospitalizaciones', 'hce_cirugias':'Cirugias', 'hce_neurologicas':'Neurologicas', 'hce_medicamentos':'MedicamentosActuales', 'hce_alergias':'Alergias', 'hce_diag_previos':'DiagnosticosPrevios', 'hce_psicoterapia':'PsicoterapiaAnterior', 'hce_hosp_psiqui':'HospitalizacionesPsiquiatricas', 'hce_psicofarmacos':'Psicofarmacos', 'hce_suicidas':'IntentosSuicidas', 'hce_autolesiones':'Autolesiones', 'hce_relacion_fam':'RelacionFamiliar', 'hce_antec_fam':'AntecedentesFamiliares', 'hce_rendimiento':'Rendimiento', 'hce_dificultades':'Dificultades', 'hce_conducta':'ConductaEscolar', 'hce_repitencia':'Repitencia', 'hce_bullying':'Bullying', 'hce_estabilidad':'EstabilidadLaboral', 'hce_estres':'EstresLaboral', 'hce_amigos':'RelacionesSociales', 'hce_recreacion':'ActividadesRecreativas', 'hce_apoyo':'ApoyoSocial', 'hce_apariencia':'AparienciaConducta', 'hce_orientacion':'Orientacion', 'hce_atencion':'Atencion', 'hce_memoria':'Memoria', 'hce_lenguaje':'Lenguaje', 'hce_pensamiento':'Pensamiento', 'hce_afecto':'AfectoEstadoAnimo', 'hce_juicio':'JuicioInsight', 'hce_pruebas':'PruebasAplicadas', 'hce_puntuaciones':'Puntuaciones', 'hce_interpretacion':'Interpretacion', 'hce_formulacion_que':'FormulacionQue', 'hce_formulacion_porque':'FormulacionPorque', 'hce_formulacion_factores':'FormulacionFactores', 'hce_diagnostico':'DiagnosticoPrincipal', 'hce_diag_secundarios':'DiagnosticosSecundarios', 'hce_objetivos':'ObjetivosTerapeuticos', 'hce_tecnicas':'Tecnicas', 'hce_frecuencia_tx':'FrecuenciaTratamiento', 'hce_duracion_tx':'DuracionTratamiento', 'hce_consentimiento':'ConsentimientoInformado', 'hce_aviso':'AvisoPrivacidad', 'hce_contrato':'ContratoTerapeutico'};
function hcxEsc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function hcxToast(m, t) { if (typeof showToast === 'function') showToast(m, t || 'success'); }
function hcxValoresDeRuta(c) {
  var d0 = ruD(c, 'S0'), d1 = ruD(c, 'S1'), d2 = ruD(c, 'S2'), d3 = ruD(c, 'S3'), d4 = ruD(c, 'S4'), d6 = ruD(c, 'S6');
  var j = function (a, sep) { return a.filter(function (x) { return x !== '' && x !== null && x !== undefined && x !== false; }).join(sep || '; '); };
  var si = function (v, t) { return v === 'si' ? t : ''; };
  var sd = function (dd, k, t) { return dd[k] === 'si' ? t + (dd[k + '_det'] ? ' (' + dd[k + '_det'] + ')' : '') : ''; };
  var V = {};
  V.hce_solicitante = { padres: 'Los padres', escuela: 'La escuela', medico: 'Médico / pediatra', otro: 'Otro' }[d0.s0_quien_pide] || '';
  V.hce_motivo = j([d0.s0_motivo || c.Motivo, d1.s1_mot_madre ? 'Madre: ' + d1.s1_mot_madre : '', d1.s1_mot_padre ? 'Padre: ' + d1.s1_mot_padre : '', d1.s1_mot_maestra ? 'Maestra: ' + d1.s1_mot_maestra : ''], '\n');
  V.hce_inicio_problema = d1.s1_desde || '';
  V.hce_intentos = d1.s1_intentado || '';
  V.hce_tratamientos = d1.s1_apoyo === 'si' ? j([d1.s1_apoyo_tipo, d1.s1_apoyo_meses ? d1.s1_apoyo_meses + ' meses' : '', d1.s1_apoyo_mejoria ? 'respuesta ' + d1.s1_apoyo_mejoria : ''], ', ') : (d1.s1_apoyo === 'no' ? 'Sin apoyos previos' : '');
  V.hce_prenatal = j([d1.s1_semanas ? d1.s1_semanas + ' semanas de gestación' : '', sd(d1, 's1_complic', 'con complicaciones'), sd(d1, 's1_sust_emb', 'exposición a sustancias'), d1.s1_emb_notas], ', ');
  V.hce_perinatal = j([d1.s1_peso ? 'Peso al nacer ' + d1.s1_peso + ' g' : '', sd(d1, 's1_hosp', 'hospitalización neonatal')], ', ');
  V.hce_desarrollo = j([d1.s1_camino ? 'Caminó a los ' + d1.s1_camino + ' meses' : '', d1.s1_palabras ? 'primeras palabras a los ' + d1.s1_palabras + ' meses' : '', d1.s1_frases ? 'frases a los ' + d1.s1_frases + ' meses' : '', d1.s1_esfinteres ? 'esfínteres: ' + d1.s1_esfinteres : '', sd(d1, 's1_torpeza', 'torpeza motora')], ', ');
  V.hce_neurologicas = j([sd(d0, 's0_rf_convulsiones', 'Convulsiones o ausencias referidas'), sd(d1, 's1_convulsiones', 'Convulsiones o golpes en la cabeza')]);
  V.hce_medicamentos = d2.s2_medic || d1.s1_medic || d0.s0_rf_medic || '';
  V.hce_relacion_fam = j([d0.s0_vive_con ? 'Vive con: ' + d0.s0_vive_con : '', sd(d1, 's1_fam_cambios', 'cambios o estrés familiar reciente')], '; ');
  var famMap = { lectura: 'dificultad para leer', tdah: 'TDAH / atención', tea: 'autismo', epilepsia: 'epilepsia', di: 'discapacidad intelectual', emocional: 'ansiedad o depresión' };
  V.hce_antec_fam = j([(d1.s1_fam || []).map(function (k) { return famMap[k] || k; }).join(', '), d1.s1_fam_notas]);
  var qa = { lectura: 'lectura', escritura: 'escritura', calculo: 'cálculo', lenguaje: 'lenguaje oral', global: 'rendimiento global' };
  V.hce_dificultades = (d1.s1_queja_acad || []).map(function (k) { return qa[k] || k; }).join(', ');
  if (d1.s1_repite === 'no') V.hce_repitencia = 'No';
  V.hce_amigos = j([d1.s1_amigos === 'si' ? 'Tiene amigos' : d1.s1_amigos === 'no' ? 'Sin amigos referidos' : '', d1.s1_bromas === 'no' ? 'no entiende bromas' : '', sd(d1, 's1_intereses', 'intereses intensos'), sd(d1, 's1_rigidez', 'rigidez')], ', ');
  V.hce_desencadenantes = j([sd(d1, 's1_adversos', 'Eventos adversos o traumáticos'), sd(d1, 's1_fam_cambios', 'Cambios o estrés familiar reciente'), sd(d0, 's0_rf_violencia', 'Violencia referida en el triaje')]);
  V.hce_traumatismos = sd(d0, 's0_rf_golpe', 'Golpe en la cabeza referido en el triaje');
  V.hce_bullying = sd(d1, 's1_a_acoso', 'Acoso escolar o en redes');
  V.hce_recreacion = d1.s1_fortalezas || '';
  V.hce_apariencia = j([d2.em_aspecto, d2.em_contacto, d2.em_motora], '. ');
  V.hce_pensamiento = d2.em_pensamiento || '';
  V.hce_afecto = d2.em_animo || '';
  V.hce_juicio = d2.em_juicio || '';
  var pr = [];
  if (d2.wisc_CIT || d2.wisc_ICG) pr.push('WISC-IV'); if (d2.beta_ci) pr.push('BETA-III'); if (d3.np_AFE || d3.np_TOT) pr.push('NEUROPSI Atención y Memoria');
  if (Object.keys(d4).some(function (k) { return /^eni_/.test(k) && k !== 'eni_dom' && d4[k] !== ''; })) pr.push('ENI-2');
  (c.Escalas || []).filter(function (e) { return e.Estado === 'CALIFICADA' || e.Estado === 'DEVUELTA'; }).forEach(function (e) { var t = e.Instrumento + ' (' + e.Informante + ')'; if (pr.indexOf(t) === -1) pr.push(t); });
  V.hce_pruebas = pr.join(', ');
  var pu = [];
  ['ICV', 'IRP', 'IMT', 'IVP', 'CIT', 'ICG'].forEach(function (k) { if (d2['wisc_' + k]) pu.push(k + ' ' + d2['wisc_' + k]); });
  if (d3.np_AFE) pu.push('NEUROPSI AyFE ' + d3.np_AFE); if (d3.np_MEM) pu.push('Memoria ' + d3.np_MEM);
  V.hce_puntuaciones = pu.join(' · ');
  V.hce_interpretacion = j([d2.int_func, d3.int_func, d4.int_func], '\n');
  V.hce_formulacion_que = d6.f_funcional || '';
  V.hce_formulacion_porque = d6.f_sindromico || '';
  var nos = String(d6.f_nosologico || '').split('\n').filter(function (l) { return /^\d\./.test(l); });
  if (nos.length) { V.hce_diagnostico = nos[0].replace(/^\d\.\s*/, ''); if (nos.length > 1) V.hce_diag_secundarios = nos.slice(1).map(function (l) { return l.replace(/^\d\.\s*/, ''); }).join('\n'); }
  V.hce_objetivos = d6.rec_clinicas || '';
  if (ruHas(d1.s1_encuadre, 'consent')) V.hce_consentimiento = 'Firmado';
  if (ruHas(d1.s1_encuadre, 'privacidad')) V.hce_aviso = 'Firmado';
  return V;
}
/* =========================================================
   (3) LLENADO AUTOMÁTICO DEL HISTORIAL DESDE LA RUTA
   Cada vez que guardas una sesión o las escalas, los campos
   VACÍOS del historial se llenan solos. Nunca sobrescribe.
   ========================================================= */
var HCX_AUTO = { t: null };
function hcxAutoRuta(silencioso) {
  clearTimeout(HCX_AUTO.t);
  HCX_AUTO.t = setTimeout(function () {
    if (typeof RU === 'undefined' || !RU.caso) return;
    var V = hcxValoresDeRuta(RU.caso), campos = {};
    Object.keys(V).forEach(function (id) { if (V[id] && HCX_MAPA[id]) campos[HCX_MAPA[id]] = V[id]; });
    if (!Object.keys(campos).length) return;
    google.script.run.withSuccessHandler(function (r) {
      var n = r && r.puestos ? r.puestos.length : 0;
      if (n && !silencioso) hcxToast('Historial clínico: ' + n + ' campo(s) vacíos llenados desde la ruta', 'info');
      if (n) { var sv = document.getElementById('ru-save'); if (sv && !RU.dirty) sv.textContent = '✓ Guardado · historial actualizado (' + n + ')'; }
    }).hc_llenarVacios(currentToken, RU.caso.PatientID, campos);
  }, 1500);
}
(function () {
  if (typeof ruTrasGuardar === 'function') {
    var b1 = ruTrasGuardar;
    ruTrasGuardar = function () { b1.apply(this, arguments); hcxAutoRuta(); };
  }
  if (typeof ruGuardarEscalas === 'function') {
    var b2 = ruGuardarEscalas;
    ruGuardarEscalas = function (cb, silencioso) {
      return b2.call(this, function () { hcxAutoRuta(true); cb && cb(); }, silencioso);
    };
  }
})();

/* =========================================================
   v8.30 · Pruebas en línea desde Escalas: links a los programas
   (WhatsApp a papás o maestro, copiar, o llenarla aquí en el consultorio)
   ========================================================= */
var RU_PEL = null;   // { pid, cargando, enlaces, envios, telefono, falta }
function ruPelNorm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ''); }
function ruPelGrupo(inf) { return /maestr|docen|profe|escuela/i.test(inf || '') ? 'Maestro' : /auto|directa|paciente/i.test(inf || '') ? 'Paciente' : 'Padres'; }
function ruPelInfs(g) { return g === 'Maestro' ? ['Maestro'] : g === 'Paciente' ? ['Paciente'] : ['Madre', 'Padre', 'Tutor']; }
function ruPelCandidatos(x) {
  if (!RU_PEL || !RU_PEL.enlaces) return [];
  var k = ruPelNorm(x.Instrumento), ok = ruPelInfs(ruPelGrupo(x.Informante));
  return RU_PEL.enlaces.filter(function (e) {
    return ruPelNorm(e.nombre).indexOf(k) === 0 && (e.informantes || []).some(function (i) { return ok.indexOf(i) >= 0; });
  });
}
// El envío de una escala: el más reciente (no cancelado) de uno de sus links y de su tipo de informante
function ruPelEnvio(x) {
  if (!RU_PEL || !RU_PEL.envios) return null;
  var ids = ruPelCandidatos(x).map(function (e) { return e.id; }), infs = ruPelInfs(ruPelGrupo(x.Informante));
  return RU_PEL.envios.filter(function (v) { return v.estado !== 'CANCELADO' && ids.indexOf(v.enlace_id) >= 0 && infs.indexOf(v.informante) >= 0; })[0] || null;
}
function ruPelLink(t) { return window.location.origin + '/c/' + t; }
var RU_PEL_EST = { ENVIADO: '📨 enviado', ABIERTO: '👀 lo abrió', EN_PROCESO: '✍️ a medias', CONTESTADO: '✅ contestado en línea', CANCELADO: 'link cancelado' };
function ruPelCargar(forzar) {
  var c = RU.caso; if (!c || !c.PatientID) return;
  if (!forzar && RU_PEL && RU_PEL.pid === c.PatientID) return;
  RU_PEL = { pid: c.PatientID, cargando: true, enlaces: [], envios: [], telefono: '' };
  ruApi('pel_datos', [c.PatientID], function (r) {
    if (!RU.caso || RU.caso.PatientID !== c.PatientID) return;
    RU_PEL = { pid: c.PatientID, cargando: false, enlaces: r.enlaces || [], envios: r.envios || [], telefono: r.telefono || '', falta: !!r.falta };
    // Lo contestado en línea se marca «Devuelta» con su fecha
    var cambio = false;
    (RU.caso.Escalas || []).forEach(function (x) {
      var v = ruPelEnvio(x);
      if (v && v.estado === 'CONTESTADO' && (x.Estado === 'ENVIADA' || x.Estado === 'PENDIENTE')) { x.Estado = 'DEVUELTA'; x.FechaDevolucion = String(v.contestado_en || '').slice(0, 10) || ruHoy(); cambio = true; }
    });
    if (cambio) ruGuardarEscalas(function () {}, true);
    if (RU.tab === 'ESC') { var y = window.scrollY; ruPintarTab(); window.scrollTo(0, y); }
  }, function () { RU_PEL = { pid: c.PatientID, cargando: false, enlaces: [], envios: [], telefono: '', error: true }; });
}
function ruPelChip(x) {
  var v = ruPelEnvio(x); if (!v) return '';
  return ' <span class="ru-chip' + (v.estado === 'CONTESTADO' ? ' ok' : '') + '">' + ruEsc(RU_PEL_EST[v.estado] || v.estado) + '</span>';
}
/* Abre el modal de links para una lista de escalas (índices en RU.caso.Escalas) */
function ruPelAbrir(indices, titulo) {
  if (typeof titulo === 'number') titulo = (RU_TANDAS.filter(function (t) { return t[0] === titulo; })[0] || [0, ''])[1];
  if (!titulo && indices.length === 1 && RU.caso.Escalas[indices[0]]) titulo = RU.caso.Escalas[indices[0]].Instrumento + ' · ' + RU.caso.Escalas[indices[0]].Informante;
  if (!RU_PEL || RU_PEL.cargando) { ruToast('Cargando los links de pruebas… intente en un momento', 'info'); ruPelCargar(); return; }
  if (RU_PEL.falta) { ruToast('Falta preparar Pruebas en línea en la base de datos (SQL 21).', 'error'); return; }
  var L = RU.caso.Escalas || [];
  // v8.34: si la escala ya se contestó, se avisa y se muestran sus resultados en vez de volver a mandarla
  if (indices.length === 1 && L[indices[0]] && (L[indices[0]].Estado === 'DEVUELTA' || L[indices[0]].Estado === 'CALIFICADA') && !RU._pelForzar) {
    var y = L[indices[0]], def = RU_ESCALAS[y.Instrumento] || { campos: [] }, r = y.Resultado || {};
    var kv = def.campos.filter(function (cp) { return r[cp[0]] !== undefined && r[cp[0]] !== ''; });
    ruModal('<h3>✅ ' + ruEsc(y.Instrumento) + ' · ' + ruEsc(y.Informante) + ' ya fue contestada' + (y.FechaDevolucion ? ' el ' + ruEsc(y.FechaDevolucion) : '') + '</h3>' +
      (kv.length ? '<table class="ru-tbl">' + kv.map(function (cp) { return '<tr><td>' + ruEsc(cp[1]) + '</td><td><b>' + ruEsc(r[cp[0]]) + '</b></td></tr>'; }).join('') + '</table>' + (y.PorConfirmar ? '<p class="ru-mini">🟡 Traída de su programa: confírmela en Escalas.</p>' : '')
        : '<p class="ru-mini">Está marcada como contestada pero aún no tiene resultados en la Ruta. Presione «Traer resultados» para bajarlos de su programa.</p>') +
      '<div style="text-align:right;margin-top:10px"><button class="ru-btn sm" onclick="ruCerrarModal();ruAutoCargar(false)">🔄 Traer resultados</button> ' +
      '<button class="ru-btn sm" onclick="ruCerrarModal();RU.tab=\'ESC\';ruPintarCaso()">Ver en Escalas</button> ' +
      '<button class="ru-btn sm warn" onclick="if(confirm(\'¿Mandarla otra vez? Se contestaría de nuevo.\')){ruCerrarModal();RU._pelForzar=1;ruPelAbrir([' + indices[0] + ']);RU._pelForzar=0;}">Mandarla de nuevo</button></div>');
    return;
  }
  var filas = indices.filter(function (i) { return L[i] && L[i].Estado !== 'NO_APLICA' && (RU._pelForzar || indices.length === 1 || (L[i].Estado !== 'DEVUELTA' && L[i].Estado !== 'CALIFICADA')); });
  if (!filas.length && indices.length > 1) { ruToast('Todas las escalas de esta tanda ya están contestadas.', 'success'); return; }
  if (!filas.length) { ruToast('No hay escalas para mandar.', 'info'); return; }
  var grupos = ['Padres', 'Maestro', 'Paciente'].map(function (g) { return { g: g, filas: filas.filter(function (i) { return ruPelGrupo(L[i].Informante) === g; }) }; }).filter(function (G) { return G.filas.length; });
  var h = '<h3>📲 ' + ruEsc(titulo || 'Links de las escalas') + '</h3><p class="ru-mini">Cada link abre el programa de la escala con el ID de <b>' + ruEsc(RU.caso.NombrePaciente) + '</b> ya puesto; quien contesta solo ve «Gracias». Al contestar, aquí se marca sola como devuelta.</p>';
  h += grupos.map(function (G) {
    var titulo = G.g === 'Padres' ? '👪 Papás' : G.g === 'Maestro' ? '🏫 Maestro(a)' : '🧒 Lo contesta el paciente';
    var conLink = 0;
    var rows = G.filas.map(function (i) {
      var x = L[i], cand = ruPelCandidatos(x), v = ruPelEnvio(x), vuelta = x.Estado === 'DEVUELTA' || x.Estado === 'CALIFICADA';
      if (cand.length) conLink++;
      var sel = !cand.length ? '<span class="ru-mini" style="color:#b42318">Falta el link de su programa de ' + ruEsc(x.Instrumento) + ' (' + ruEsc(G.g === 'Padres' ? 'papás' : G.g === 'Maestro' ? 'maestro' : 'paciente') + '). Péguelo una vez y queda guardado:</span>' +
          '<div style="display:flex;gap:6px;margin-top:4px"><input class="ru-in" id="pel-url-' + i + '" placeholder="https://script.google.com/macros/s/…/exec" style="flex:1;min-width:240px"><button class="ru-btn sm" onclick="ruPelGuardarLink(' + i + ')">Guardar link</button></div>' :
        cand.length === 1 ? '<span class="ru-mini">' + ruEsc(cand[0].nombre) + '</span><input type="hidden" id="pel-en-' + i + '" value="' + ruEsc(cand[0].id) + '">' :
        '<select class="ru-in" id="pel-en-' + i + '" style="max-width:260px">' + cand.map(function (e) { return '<option value="' + ruEsc(e.id) + '"' + (v && v.enlace_id === e.id ? ' selected' : '') + '>' + ruEsc(e.nombre) + '</option>'; }).join('') + '</select>';
      return '<tr><td style="width:28px"><input type="checkbox" id="pel-ck-' + i + '"' + (cand.length && !vuelta && !(v && v.estado === 'CONTESTADO') ? ' checked' : '') + (cand.length ? '' : ' disabled') + '></td>' +
        '<td><b>' + ruEsc(x.Instrumento) + '</b> <span class="ru-mini">' + ruEsc(x.Informante) + ' · tanda ' + ruTandaEsc(x) + '</span>' + ruPelChip(x) + '<br>' + sel + '</td>' +
        '<td style="white-space:nowrap">' + (cand.length ? '<button class="ru-btn sm" title="Para llenarla en la tablet o computadora del consultorio" onclick="ruPelAqui(' + i + ')">🖥️ Llenar aquí</button>' : '') + '</td></tr>';
    }).join('');
    var infSel = G.g === 'Padres' ? '<select class="ru-in" id="pel-inf-' + G.g + '" style="width:auto">' + ['Madre', 'Padre', 'Tutor'].map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select>' : '';
    var tel = G.g === 'Maestro' ? '' : (RU_PEL.telefono || '');
    return '<div class="ru-sec" style="margin-top:10px"><h4><span>' + titulo + '</span></h4><div class="ru-body"><table class="ru-tbl"><tbody>' + rows + '</tbody></table>' +
      (conLink ? '<div class="ru-actions" style="margin-top:8px;flex-wrap:wrap;gap:6px">' + (infSel ? '<span class="ru-mini">Contesta:</span>' + infSel : '') +
        '<input class="ru-in" id="pel-tel-' + G.g + '" placeholder="WhatsApp (10 dígitos)" value="' + ruEsc(tel) + '" style="width:170px">' +
        '<button class="ru-btn sm pri" onclick="ruPelMandar(\'' + G.g + '\',\'wa\',[' + G.filas.join(',') + '])">📱 Mandar por WhatsApp</button>' +
        '<button class="ru-btn sm" onclick="ruPelMandar(\'' + G.g + '\',\'copiar\',[' + G.filas.join(',') + '])">📋 Copiar mensaje</button></div>' : '') +
      '</div></div>';
  }).join('');
  h += '<div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="ru-btn" onclick="ruCerrarModal()">Cerrar</button></div>';
  ruModal(h);
}
/* Crea (o reutiliza) el envío de una escala y la marca entregada */
function ruPelEnvioDe(i, informante, cb) {
  var x = RU.caso.Escalas[i], el = document.getElementById('pel-en-' + i), enId = el ? el.value : '';
  if (!enId) { cb(null); return; }
  var v = ruPelEnvio(x);
  var listo = function (env) {
    if (x.Estado === 'PENDIENTE' || !x.FechaEnvio) { x.Estado = x.Estado === 'PENDIENTE' ? 'ENVIADA' : x.Estado; x.FechaEnvio = x.FechaEnvio || ruHoy(); x.FechaLimite = x.FechaLimite || addDias(ruHoy(), 7); x.FechaPlan = ''; }
    cb(env);
  };
  if (v && v.enlace_id === enId && ['ENVIADO', 'ABIERTO', 'EN_PROCESO'].indexOf(v.estado) >= 0 && (!informante || v.informante === informante)) { listo(v); return; }
  ruApi('pel_crear', [RU.caso.PatientID, enId, informante], function (r) { RU_PEL.envios.unshift(r.envio); listo(r.envio); }, function () { cb(null); });
}
function ruPelTexto(g, lista) {
  var centro = (window.__CONS && window.__CONS.nombre) || 'el consultorio', pila = ruPrimerNombre();
  var items = lista.map(function (e, n) { return (lista.length > 1 ? (n + 1) + '. ' : '') + '*' + e.prueba + '*\n' + ruPelLink(e.token); }).join('\n\n');
  var plural = lista.length > 1;
  if (g === 'Maestro') return 'Estimado(a) maestro(a): le saluda ' + centro + '. Con autorización de la familia, le pedimos contestar ' + (plural ? 'estos cuestionarios' : 'este cuestionario') + ' sobre su alumno(a) ' + ruNombre() + '. Toma pocos minutos y puede hacerlo desde su celular:\n\n' + items + '\n\nSus respuestas son confidenciales. ¡Muchas gracias por su apoyo!';
  if (g === 'Paciente') return 'Hola ' + pila + ', te saluda ' + centro + '. Te compartimos ' + (plural ? 'unos cuestionarios' : 'un cuestionario') + ' para contestar desde tu celular:\n\n' + items + '\n\nNo hay respuestas buenas ni malas. ¡Gracias!';
  return 'Hola, le saluda ' + centro + '. Le compartimos ' + (plural ? lista.length + ' cuestionarios' : 'el cuestionario') + ' sobre ' + pila + '. Puede contestarlos desde su celular:\n\n' + items + '\n\nSi deja uno a medias, al guardar le aparece un enlace para continuar después. Por favor contéstelos todos la misma persona. ¡Gracias!';
}
function ruPelMandar(g, modo, filas) {
  var sel = filas.filter(function (i) { var c = document.getElementById('pel-ck-' + i); return c && c.checked; });
  if (!sel.length) { ruToast('Marque al menos una escala.', 'info'); return; }
  var infEl = document.getElementById('pel-inf-' + g), informante = g === 'Maestro' ? 'Maestro' : g === 'Paciente' ? 'Paciente' : (infEl ? infEl.value : 'Madre');
  var telEl = document.getElementById('pel-tel-' + g), d = String(telEl ? telEl.value : '').replace(/\D/g, ''); if (d.length === 10) d = '52' + d;
  var ventana = modo === 'wa' ? window.open('', '_blank') : null;   // se abre ya para que el navegador no la bloquee
  var res = [], n = 0;
  var sig = function () {
    if (n >= sel.length) {
      if (!res.length) { if (ventana) ventana.close(); ruToast('No se pudo crear ningún link.', 'error'); return; }
      var txt = ruPelTexto(g, res);
      RU.dirty = true; ruGuardarEscalas(function () {}, true);
      if (ventana) ventana.location.href = 'https://wa.me/' + (d.length >= 11 ? d : '') + '?text=' + encodeURIComponent(txt);
      else { try { navigator.clipboard.writeText(txt).then(function () { ruToast('Mensaje con ' + res.length + ' link(s) copiado'); }, function () { prompt('Copie el mensaje:', txt); }); } catch (e) { prompt('Copie el mensaje:', txt); } }
      ruCerrarModal(); var y = window.scrollY; ruPintarTab(); window.scrollTo(0, y);
      return;
    }
    var i = sel[n++];
    ruPelEnvioDe(i, informante, function (env) { if (env) res.push(env); sig(); });
  };
  sig();
}
function ruPelAqui(i) {
  var x = RU.caso.Escalas[i], g = ruPelGrupo(x.Informante), infEl = document.getElementById('pel-inf-' + g);
  var informante = g === 'Maestro' ? 'Maestro' : g === 'Paciente' ? 'Paciente' : (infEl ? infEl.value : 'Madre');
  var ventana = window.open('', '_blank');
  ruPelEnvioDe(i, informante, function (env) {
    if (!env) { if (ventana) ventana.close(); return; }
    RU.dirty = true; ruGuardarEscalas(function () {}, true);
    if (ventana) ventana.location.href = '/c/' + env.token; else window.open('/c/' + env.token, '_blank');
    ruCerrarModal(); var y = window.scrollY; ruPintarTab(); window.scrollTo(0, y);
  });
}
function ruPelGuardarLink(i) {
  var x = RU.caso.Escalas[i], g = ruPelGrupo(x.Informante), url = (document.getElementById('pel-url-' + i) || {}).value || '';
  url = url.trim();
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)) { ruToast('Pegue el link de la aplicación web (termina en /exec).', 'error'); return; }
  var nombre = x.Instrumento + ' · ' + (g === 'Padres' ? 'Padres' : g === 'Maestro' ? 'Maestros' : 'Autoinforme');
  ruApi('pel_agregarEnlace', [nombre, url, ruPelInfs(g)], function (r) {
    RU_PEL.enlaces.push(r.enlace); ruToast('Link de ' + nombre + ' guardado');
    var abiertas = [].slice.call(document.querySelectorAll('[id^="pel-ck-"]')).map(function (e) { return Number(e.id.replace('pel-ck-', '')); });
    ruPelAbrir(abiertas.length ? abiertas : [i]);
  });
}

/* v8.33 · Observación en el aula por el portal de escuelas */
function ruAulaPedir() {
  var t = 'Le pedimos una observación breve de ' + ruPrimerNombre() + ' en clase (15 minutos), a la hora en que más le cuesta. En el portal, abra al alumno y elija «🔎 Observación en el aula»: cada 30 segundos marque si él/ella y un compañero cualquiera están trabajando en la tarea. ¡Muchas gracias!';
  ruApi('ruta_pedirObsAula', [RU.caso.PatientID, t], function () { ruToast('Solicitud enviada a la escuela'); });
}
function ruAulaTraer() {
  ruApi('ruta_obsAula', [RU.caso.PatientID], function (r) {
    if (!r.obs) { ruToast('La escuela todavía no ha enviado una observación', 'info'); return; }
    var d = ruD(RU.caso, 'S5'), o = r.obs;
    if ((d.d_alumno || d.d_pares) && !confirm('Ya hay datos de observación. ¿Reemplazarlos con la de la escuela (' + o.fecha + ')?')) return;
    RU.caso.Sesiones = RU.caso.Sesiones || {}; RU.caso.Sesiones.S5 = RU.caso.Sesiones.S5 || { Estado: 'PENDIENTE', Datos: {} }; RU.caso.Sesiones.S5.Datos = RU.caso.Sesiones.S5.Datos || {};
    var D = RU.caso.Sesiones.S5.Datos;
    D.d_alumno = String(o.alumno); D.d_pares = String(o.par);
    D.d_ajustes = (D.d_ajustes ? D.d_ajustes + '\n' : '') + 'Observación de la escuela (' + o.autor + ', ' + o.fecha + '): ' + o.texto;
    ruSucio(); var y = window.scrollY; ruPintarTab(); window.scrollTo(0, y); ruToast('Observación traída: ' + o.alumno + '% contra ' + o.par + '%');
  });
}


/* ════════════════════════════════════════════════════════════
 * RESULTADOS DEL PACIENTE (v8.30) · Ruta → caso → 📂 Resultados
 * Todo lo que el paciente ya resolvió: cuestionarios en línea de la plataforma
 * y registros en las hojas de los programas de pruebas (por ID o por nombre).
 * ════════════════════════════════════════════════════════════ */
function ruCallQuieto(fn, args, ok, mal) {
  if (typeof google === 'undefined' || !google.script) { mal && mal('Sin conexión'); return; }
  var r = google.script.run.withSuccessHandler(function (res) { if (res && res.ok === false) mal && mal(res.error || 'Error'); else ok && ok(res); })
    .withFailureHandler(function (e) { mal && mal(e && e.message ? e.message : String(e)); });
  r[fn].apply(r, [currentToken].concat(args || []));
}
function ruVistaResultados() {
  return '<div class="ru-sec"><h4><span>📂 Pruebas que ya resolvió ' + ruEsc(ruNombre()) + '</span><span class="ru-actions"><button class="ru-btn sm" onclick="ruImprimirResultados()">📄 PDF de resultados</button><button class="ru-btn sm" onclick="ruCargarResultados(true)">🔄 Volver a buscar</button></span></h4><div class="ru-body">' +
    '<p class="ru-mini">Reúne en un solo lugar los cuestionarios contestados en línea y lo que guardaron tus programas de pruebas en sus hojas, buscando por el ID <b>' + ruEsc(RU.caso.PatientID) + '</b> o por el nombre. Lo que coincide solo por nombre se marca para que lo verifiques. Para pasar puntajes a la Ruta, usa «⇩ Traer de mi programa» en la pestaña Escalas.</p>' +
    '<div id="ru-rsl-est" class="ru-mini" style="margin-top:6px"></div></div></div><div id="ru-rsl"></div>';
}
function ruCargarResultados(forzar) {
  var c = RU.caso; if (!c) return;
  if (!forzar && RU._rsl && RU._rsl.caso === c.CasoID) { ruPintarResultados(); return; }
  RU._rsl = { caso: c.CasoID, envios: null, fuentes: [], res: {}, pend: 0 };
  ruPintarResultados();
  ruCallQuieto('ruta_enviosContestados', [c.PatientID], function (r) { RU._rsl.envios = r.envios || []; ruPintarResultados(); }, function (m) { RU._rsl.envios = []; RU._rsl.errEnv = m; ruPintarResultados(); });
  ruCallQuieto('ruta_fuentesConectadas', [], function (r) {
    var F = r.fuentes || [], i = 0; RU._rsl.fuentes = F; RU._rsl.fuentesOk = true; RU._rsl.pend = F.length; ruPintarResultados();
    function sig() {
      if (i >= F.length || !RU._rsl || RU._rsl.caso !== c.CasoID) return;
      var f = F[i++];
      ruBuscarFuente(f.Clave, c, function (res) { RU._rsl.res[f.Clave] = { regs: res.registros || [], hoja: res.nombre }; fin(); },
        function (m) { RU._rsl.res[f.Clave] = { error: m }; fin(); });
    }
    function fin() { RU._rsl.pend--; ruPintarResultados(); sig(); }
    sig(); sig(); sig();   // tres programas a la vez
  }, function (m) { RU._rsl.errFuentes = m; RU._rsl.fuentesOk = true; ruPintarResultados(); });
}
function ruRslTxt(d, re) { var k = Object.keys(d).filter(function (x) { return re.test(ruNormK(x)); })[0]; return k ? String(d[k]) : ''; }
function ruPintarResultados() {
  var box = document.getElementById('ru-rsl'), est = document.getElementById('ru-rsl-est'), R = RU._rsl;
  if (!box || !R) return;
  var h = '';
  // 1. Cuestionarios en línea de la plataforma
  h += '<div class="ru-sec"><h4><span>📲 Cuestionarios en línea (plataforma)</span></h4><div class="ru-body">';
  if (R.envios === null) h += '<p class="ru-mini">Buscando…</p>';
  else if (!R.envios.length) h += '<p class="ru-mini">' + (R.errEnv ? 'No se pudo leer: ' + ruEsc(R.errEnv) : 'Ninguno contestado todavía.') + '</p>';
  else h += R.envios.map(function (e) {
    var r = e.Resumen || {}, lect = r.lectura || r.Ruta_Lectura || '', al = (r.alertas || []).join ? (r.alertas || []).join(' · ') : String(r.alertas || '');
    var tabla = (r.tabla || []).slice(0, 12).map(function (t) { return '<b>' + ruEsc(t.n) + '</b><span>' + ruEsc(t.v) + (t.alto ? ' ⚠️' : '') + '</span>'; }).join('');
    return '<div class="ru-sec" style="margin:8px 0"><h4><span>' + ruEsc(String(e.Prueba || '').replace(/^Brújula · /, '')) + ' · ' + ruEsc(e.Informante || '') + ' · ' + ruEsc(e.Fecha || '') + '</span></h4><div class="ru-body">' +
      (lect ? '<p>' + ruEsc(lect) + '</p>' : '') + (al ? '<div class="ru-al amarillo" style="margin-top:6px">' + ruEsc(al) + '</div>' : '') +
      (tabla ? '<details style="margin-top:6px"><summary class="ru-mini" style="cursor:pointer">Ver puntajes</summary><div class="ru-kv">' + tabla + '</div></details>' : '') +
      (!lect && !tabla ? '<p class="ru-mini">Contestado. Ábrelo en el perfil del paciente → Cuestionarios en línea → «Ver resultado».</p>' : '') + '</div></div>';
  }).join('');
  h += '</div></div>';
  // 2. Programas de pruebas (hojas de Google)
  h += '<div class="ru-sec"><h4><span>📊 Programas de pruebas (tus hojas de Google)</span></h4><div class="ru-body">';
  if (R.errFuentes) h += '<p class="ru-mini">No se pudo leer la configuración: ' + ruEsc(R.errFuentes) + '</p>';
  else if (!R.fuentes.length) h += '<p class="ru-mini">Ningún programa tiene su <b>SpreadsheetId</b>. Escríbelo en <a href="#" onclick="ruAbrirConfig();return false">⚙️ Configuración</a> (lo que va entre /d/ y /edit en el enlace de la hoja de resultados de cada programa).</p>';
  else {
    var con = [], sin = [], err = [];
    R.fuentes.forEach(function (f) { var x = R.res[f.Clave]; if (!x) return; if (x.error) err.push([f, x]); else if (x.regs.length) con.push([f, x]); else sin.push(f); });
    h += con.map(function (p) {
      var f = p[0], x = p[1];
      return '<div class="ru-sec" style="margin:8px 0"><h4><span>' + ruEsc(f.Nombre) + ' · ' + x.regs.length + ' registro(s)</span></h4><div class="ru-body">' + x.regs.slice().reverse().map(function (r) {
        var d = r.datos || {}, fecha = ruRslTxt(d, /fecha|timestamp|marca temporal/), lect = d.Ruta_Lectura || '', al = d.Ruta_Alertas || '', forma = ruRslTxt(d, /^(forma|informante|aplicacion|modo)$/);
        var keys = Object.keys(d);
        return '<div style="border-top:1px solid #e5e7eb;padding:6px 0"><div class="ru-mini">' + ruEsc(fecha || ('Hoja «' + r.hoja + '», fila ' + r.fila)) + (forma ? ' · ' + ruEsc(forma) : '') + (r.porNombre ? ' · <span class="ru-chip eq">coincide por nombre: verifícalo</span>' : '') + '</div>' +
          (lect ? '<p style="margin:4px 0">' + ruEsc(lect) + '</p>' : '') + (al ? '<div class="ru-al amarillo">' + ruEsc(al) + '</div>' : '') +
          '<details><summary class="ru-mini" style="cursor:pointer">Ver todos los datos (' + keys.length + ')</summary><div class="ru-kv" style="max-height:260px;overflow:auto">' + keys.slice(0, 150).map(function (k) { return '<b>' + ruEsc(k) + '</b><span>' + ruEsc(String(d[k]).substring(0, 300)) + '</span>'; }).join('') + '</div></details></div>';
      }).join('') + '</div></div>';
    }).join('');
    if (sin.length) h += '<p class="ru-mini" style="margin-top:8px">Sin registros de este paciente: ' + sin.map(function (f) { return ruEsc(f.Nombre); }).join(', ') + '.</p>';
    if (err.length) h += '<div class="ru-al amarillo" style="margin-top:8px">No se pudieron leer: ' + err.map(function (p) { return ruEsc(p[0].Nombre) + ' (' + ruEsc(p[1].error) + ')'; }).join(' · ') + '</div>';
  }
  h += '</div></div>';
  box.innerHTML = h;
  if (est) {
    var tot = R.fuentes.length, listos = Object.keys(R.res).length;
    est.innerHTML = R.pend > 0 ? '⏳ Revisando programas: ' + listos + ' de ' + tot + '…' : (tot ? '✅ Revisados ' + tot + ' programas.' : '');
  }
}


/* ════════════════════════════════════════════════════════════
 * CONDICIONES DE LA APLICACIÓN Y NORMAS (v8.31)
 * Base: APA (2020), Guidelines for Psychological Assessment and Evaluation, lineamientos 6, 8, 10, 12 y 15;
 * AERA, APA y NCME (2014), Estándares para pruebas educativas y psicológicas.
 * ════════════════════════════════════════════════════════════ */
var RU_COND_FACT = [
  ['fatiga', 'Cansancio o sueño'], ['malestar', 'Malestar o enfermedad ese día'], ['medic', 'Tomó un medicamento que puede influir (anótelo)'],
  ['sensorial', 'Problema de vista u oído no corregido (no trajo lentes o audífonos)'], ['idioma', 'El español no es su lengua principal'],
  ['emocion', 'Ansiedad, enojo o tristeza marcados durante la aplicación'], ['ambiente', 'Interrupciones, ruido o cambio de lugar'],
  ['adapt', 'Aplicación adaptada (pausas extra, instrucciones repetidas fuera de protocolo)'], ['distancia', 'Aplicación en línea o a distancia']
];
var RU_SES_CORTO = { S2: 'Sesión 2 (inteligencia)', S3: 'Sesión 3 (NEUROPSI)', S4: 'Sesión 4 (ENI-2)', S5: 'Sesión 5' };
function ruVistaCondiciones(d) {
  var esf = d.cond_esf || '';
  return '<div class="ru-sec"><h4>Condiciones de la aplicación <span class="ru-mini" style="font-weight:400">· pasan solas al informe (apartado 5)</span></h4><div class="ru-body">' +
    '<div class="ru-f"><label>Cooperación y esfuerzo</label><select class="ru-in" data-f="cond_esf">' +
    [['', '— Sin registrar —'], ['adecuado', 'Adecuados durante toda la sesión'], ['variable', 'Variables (hubo momentos de poco esfuerzo)'], ['insuficiente', 'Insuficientes: los resultados pueden subestimar su capacidad']]
      .map(function (o) { return '<option value="' + o[0] + '"' + (esf === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
    '<p class="ru-mini" style="margin:10px 0 6px">Factores que pudieron influir en los resultados (marque solo los que ocurrieron):</p><div class="ru-checks">' +
    RU_COND_FACT.map(function (f) { return '<label><input type="checkbox" data-f="cond" data-v="' + f[0] + '"' + (ruHas(d.cond, f[0]) ? ' checked' : '') + '>' + ruEsc(f[1]) + '</label>'; }).join('') + '</div>' +
    '<div class="ru-f full" style="margin-top:10px"><label>Detalle (qué medicamento, qué se adaptó, a qué hora…)</label><textarea data-f="cond_nota">' + ruEsc(d.cond_nota) + '</textarea></div>' +
    '<p class="ru-mini" style="margin-top:6px">Por qué se registra: la interpretación debe tomar en cuenta la comparación normativa, las influencias de la situación, el esfuerzo y si la aplicación fue estandarizada (APA, 2020, lineamiento 8).</p>' +
    '</div></div>';
}
function ruCondicionesTexto(c) {
  var con = [], sin = [], reservas = [];
  ['S2', 'S3', 'S4', 'S5'].forEach(function (k) {
    var d = ruD(c, k); if (!d || (!d.cond_esf && !(d.cond || []).length && !d.cond_nota)) return;
    var facts = (d.cond || []).map(function (v) { var f = RU_COND_FACT.filter(function (x) { return x[0] === v; })[0]; return f ? f[1].replace(/ \(.*\)$/, '').toLowerCase() : ''; }).filter(Boolean);
    var esf = d.cond_esf === 'variable' ? 'esfuerzo variable' : d.cond_esf === 'insuficiente' ? 'esfuerzo insuficiente' : '';
    var prob = [esf].concat(facts).filter(Boolean);
    if (prob.length) { con.push(RU_SES_CORTO[k] + ': ' + prob.join(', ') + (d.cond_nota ? ' (' + d.cond_nota.trim().replace(/\.$/, '') + ')' : '')); reservas.push(RU_SES_CORTO[k].replace(/ \(.*\)$/, '')); }
    else sin.push(RU_SES_CORTO[k]);
  });
  if (!con.length && !sin.length) return 'Los resultados se consideran [válidos y representativos / con reservas]. [Registre las condiciones de la aplicación en cada sesión y este párrafo se llenará solo.]';
  if (!con.length) return 'Durante las sesiones de aplicación cooperó y mostró un esfuerzo adecuado, sin factores que afectaran el desempeño; los resultados se consideran válidos y representativos de su funcionamiento actual.';
  return 'Limitaciones de la evaluación: ' + con.join('; ') + '. Por ello, los resultados de la ' + reservas.join(' y la ') + ' se interpretan con reservas' +
    (sin.length ? '; en la ' + sin.join(' y la ') + ' la cooperación y el esfuerzo fueron adecuados' : '') + '.';
}
// Normas: la plataforma deja en window.RU_NORMAS [{claves:[...], origen, anio, confirmado}]
function ruNotaNormas(pr) {
  var N = window.RU_NORMAS || [], ext = {};
  pr.forEach(function (txt) {
    var t = String(txt).toLowerCase();
    var n = N.filter(function (x) { return x.claves.some(function (k) { return k && k.length > 2 && t.indexOf(String(k).toLowerCase()) !== -1; }); })[0];
    if (!n || !n.origen || /méxico/i.test(n.origen) || /por confirmar/i.test(n.origen)) return;
    var nom = String(txt).replace(/\s*\(.*$/, '').trim();
    (ext[n.origen] = ext[n.origen] || []).push(nom);
  });
  var partes = Object.keys(ext).map(function (o) { return ext[o].join(', ') + (/sin baremo|puntos de corte/i.test(o) ? ' (sin baremos poblacionales; se usan puntos de corte de sus autores)' : ' (normas de ' + o + ')'); });
  return partes.length ? ' Nota sobre las normas: ' + partes.join('; ') + '. Al no contar con normas mexicanas, sus resultados se interpretan con cautela y junto con el resto de la evaluación.' : '';
}
function ruNotaEnLinea(c) {
  var n = (c.Escalas || []).filter(function (x) { return (x.Estado === 'CALIFICADA' || x.Estado === 'DEVUELTA') && /línea|linea|online/i.test(String(x.Origen || x.Fuente || x.Notas || '')); }).length;
  return n ? ' ' + (n === 1 ? 'Un cuestionario se contestó' : n + ' cuestionarios se contestaron') + ' en línea, sin supervisión directa.' : '';
}


/* ════════════════════════════════════════════════════════════
 * CARGA AUTOMÁTICA «POR CONFIRMAR» (v8.32)
 * Al abrir el caso (o con «🔄 Traer resultados nuevos») busca al paciente en cada programa conectado,
 * toma el registro más reciente de cada informante y lo coloca en Escalas, calificado y marcado «por confirmar».
 * Cuenta de inmediato en las hipótesis; el clínico lo confirma o lo descarta.
 * ════════════════════════════════════════════════════════════ */
function ruInfDe(datos, inst) {
  if (['BANPE', 'BANFE-2', 'Stroop'].indexOf(inst) !== -1) return 'Aplicación directa';
  var t = Object.keys(datos).filter(function (k) { return /^(informante|relacion|relación|quien contesta|contesta|forma|modo|tipo de informante|parentesco)/i.test(ruNormK(k)); })
    .map(function (k) { return ruNormK(datos[k]); }).join(' ');
  if (/maestr|docen|profe|escuela|escolar|teacher/.test(t)) return 'Maestro';
  if (/auto|paciente|nino contesta|adolescente|propio/.test(t)) return 'Autoinforme';
  if (/madre|mama/.test(t)) return 'Madre';
  if (/padre|papa/.test(t)) return 'Padre';
  return 'Padres';
}
function ruFechaReg(datos) {
  var k = Object.keys(datos).filter(function (x) { return /fecha|marca temporal|timestamp/i.test(x) && /\d{4}-\d{2}-\d{2}/.test(String(datos[x])); })[0];
  return k ? String(datos[k]).match(/\d{4}-\d{2}-\d{2}( \d{2}:\d{2})?/)[0] : '';
}
function ruBuscarEscalaPara(c, inst, inf) {
  var L = c.Escalas || [];
  var exacta = L.filter(function (x) { return x.Instrumento === inst && x.Informante === inf; })[0];
  if (exacta) return exacta;
  // v8.34: el programa dice «Padres» pero la escala se pidió a la madre o al padre: se usa esa (la que no tenga ya un resultado traído)
  if (inf === 'Padres') {
    var mp = L.filter(function (x) { return x.Instrumento === inst && (x.Informante === 'Madre' || x.Informante === 'Padre') && !(x.ImportId && x.Estado === 'CALIFICADA'); })[0];
    if (mp) return mp;
  }
  if (inf === 'Madre' || inf === 'Padre') {   // la escala genérica «Padres» la toma el primero que conteste
    return L.filter(function (x) { return x.Instrumento === inst && x.Informante === 'Padres' && !(x.ImportId && x.Estado === 'CALIFICADA'); })[0] || null;
  }
  return null;
}
// v8.33: casoExt = cargar un caso que no está abierto (Traer resultados a todos); alTerminar(nuevos, errores)
function ruAutoCargar(silencioso, casoExt, alTerminar) {
  var c = casoExt || RU.caso; if (!c) return;
  var fondo = !!casoExt;
  if (!fondo && RU._autoCargando) return;
  var fuentes = {};
  Object.keys(RU_ESCALAS).forEach(function (inst) { var f = RU_ESCALAS[inst].fuente; if (f && (ruCfg(f) || {}).SpreadsheetId) (fuentes[f] = fuentes[f] || []).push(inst); });
  var claves = Object.keys(fuentes);
  if (!claves.length) { if (!silencioso) ruToast('Ningún programa tiene su SpreadsheetId en ⚙️ Configuración', 'info'); alTerminar && alTerminar([], ['sin programas']); return; }
  if (!fondo) RU._autoCargando = true;
  var casoId = c.CasoID, nuevos = [], errores = [], i = 0, pend = claves.length;
  if (!silencioso) ruToast('Buscando resultados en ' + claves.length + ' programas…', 'info');
  function aplicar(f, regs) {
    if (!fondo && (!RU.caso || RU.caso.CasoID !== casoId)) return;
    fuentes[f].forEach(function (inst) {
      // el registro más reciente de cada informante
      var porInf = {};
      regs.forEach(function (r) {
        var inf = ruInfDe(r.datos || {}, inst), fe = ruFechaReg(r.datos || {});
        var prev = porInf[inf]; if (!prev || (fe || '') >= (prev.fe || '')) porInf[inf] = { r: r, fe: fe };
      });
      Object.keys(porInf).forEach(function (inf) {
        var r = porInf[inf].r, id = r.hoja + '#' + r.fila;
        var m = ruMapearImport(inst, r.datos || {});
        if (!Object.keys(m.res).length) return;   // ese programa no es de esta escala (p. ej. hoja compartida)
        var x = ruBuscarEscalaPara(c, inst, inf);
        if (x && ((x.Descartados || []).indexOf(id) !== -1 || x.ImportId === id)) return;   // ya traído o descartado
        if (x && x.Estado === 'CALIFICADA' && !x.ImportId && !x.PorConfirmar) return;      // capturado a mano: no se pisa
        if (!x) {
          x = { Instrumento: inst, Informante: inf, Paquete: 'traído', Tanda: ruTandaDe(inst, inf, 'traído'), Resultado: {}, Notas: '', FechaEnvio: '', FechaLimite: '', FechaPlan: '' };
          c.Escalas = c.Escalas || []; c.Escalas.push(x);
        }
        if (x.Informante === 'Padres' && (inf === 'Madre' || inf === 'Padre')) x.Informante = inf;
        x._estadoPrevio = x._estadoPrevio || x.Estado || 'ENVIADA';
        x.Resultado = Object.assign({}, m.res);
        x.Estado = 'CALIFICADA'; x.PorConfirmar = true; x.ImportId = id;
        x.FechaDevolucion = m.fecha || porInf[inf].fe.slice(0, 10) || x.FechaDevolucion || ruHoy();
        x.ImportInfo = 'Traído de «' + (ruCfg(f).Nombre || f) + '», hoja ' + r.hoja + ' fila ' + r.fila + (r.porNombre ? ' (coincide solo por nombre: verifíquelo)' : '');
        x.Notas = (x.ImportInfo + '. ' + m.resumen).substring(0, 1500);
        nuevos.push(inst + ' (' + x.Informante + ')');
      });
    });
  }
  function siguiente() {
    if (i >= claves.length) return;
    var f = claves[i++];
    ruBuscarFuente(f, c, function (res) { aplicar(f, res.registros || []); fin(); }, function (m) { errores.push((ruCfg(f).Nombre || f) + ': ' + m); fin(); });
  }
  var cerrado = false;
  function fin() {
    pend--; siguiente();
    if (pend > 0 || cerrado) return;
    cerrado = true;
    if (fondo) {
      if (!nuevos.length) { alTerminar && alTerminar(nuevos, errores); return; }
      var ed = ruEdad(c);
      (c.Escalas || []).forEach(function (x) { x.Elevada = (x.Estado === 'CALIFICADA' || x.Estado === 'DEVUELTA') ? (ruEscalaElevada(x, ed) ? 'SI' : 'NO') : ''; });
      ruCallQuieto('ruta_guardarEscalas', [c.CasoID, c.Escalas], function () { alTerminar && alTerminar(nuevos, errores); }, function (m) { alTerminar && alTerminar([], errores.concat(['no se pudo guardar: ' + m])); });
      return;
    }
    RU._autoCargando = false;
    if (!RU.caso || RU.caso.CasoID !== casoId) return;
    if (nuevos.length) {
      RU.dirty = true;
      ruGuardarEscalas(function () { ruPintarCaso(); }, true);
      ruToast('🟡 ' + nuevos.length + ' resultado(s) nuevo(s) por confirmar: ' + nuevos.join(', '), 'success');
    } else if (!silencioso) ruToast(errores.length ? 'No se pudieron leer: ' + errores.join(' · ') : 'No hay resultados nuevos en sus programas', errores.length ? 'error' : 'info');
  }
  siguiente(); siguiente(); siguiente();
}
function ruConfirmarImport(i) {
  var x = RU.caso.Escalas[i]; if (!x) return;
  x.PorConfirmar = false; delete x._estadoPrevio; RU.dirty = true;
  ruGuardarEscalas(function () { ruPintarCaso(); ruToast('Resultado confirmado', 'success'); });
}
function ruDescartarImport(i) {
  var x = RU.caso.Escalas[i]; if (!x) return;
  if (!confirm('¿Descartar este resultado traído? No se volverá a traer el mismo registro (podrá capturarlo a mano).')) return;
  x.Descartados = (x.Descartados || []).concat(x.ImportId ? [x.ImportId] : []);
  x.Resultado = {}; x.Estado = x._estadoPrevio && x._estadoPrevio !== 'CALIFICADA' ? x._estadoPrevio : 'DEVUELTA';
  x.PorConfirmar = false; x.ImportId = ''; x.ImportInfo = ''; delete x._estadoPrevio;
  if (x.Paquete === 'traído' && !Object.keys(x.Resultado).length) RU.caso.Escalas.splice(i, 1);
  RU.dirty = true; ruGuardarEscalas(function () { ruPintarCaso(); ruToast('Resultado descartado', 'info'); });
}


/* ════════════════════════════════════════════════════════════
 * EVALUACIÓN INTEGRADA (v8.32) · Gabinete → paso 0
 * Todas las pruebas, si casa y escuela coinciden, hipótesis apoyadas y descartadas, qué falta
 * y borrador del apartado 8 del informe. Propone; el diagnóstico lo firma el clínico.
 * ════════════════════════════════════════════════════════════ */
var RU_DOM = [
  ['aten', 'Atención e hiperactividad'], ['fe', 'Funciones ejecutivas en la vida diaria'], ['emo', 'Ansiedad, ánimo y trauma'],
  ['cond', 'Conducta y oposición'], ['soc', 'Comunicación social'], ['adap', 'Conducta adaptativa'], ['sens', 'Procesamiento sensorial']
];
function ruCtxInf(inf) { return /maestr|docen|profe/i.test(inf || '') ? 'esc' : /auto/i.test(inf || '') ? 'pac' : /directa/i.test(inf || '') ? 'dir' : 'casa'; }
// Para cada escala calificada: qué dominios evalúa y si salen elevados (true / false); undefined = no lo mide o sin dato
function ruDomEscala(x, edad) {
  var r = x.Resultado || {}, D = {}, n = function (k) { return ruNum(r[k]); }, hay = function (k) { return r[k] !== undefined && r[k] !== '' && r[k] !== null; };
  switch (x.Instrumento) {
    case 'SNAP-IV': if (hay('p_inat') || hay('p_hi') || hay('inat') || hay('hi')) { var sv = ruSnapEval(x, edad); D.aten = !!(sv.inat || sv.hi); } break;
    case 'Vanderbilt': if (hay('ina') || hay('hip')) D.aten = (n('ina') || 0) >= 6 || (n('hip') || 0) >= 6; if (hay('odd') || hay('tc')) D.cond = (n('odd') || 0) >= 4 || (n('tc') || 0) >= 3; if (hay('ad')) D.emo = (n('ad') || 0) >= 3; break;
    case 'Conners': if (hay('ina') || hay('hi') || hay('sospecha')) D.aten = ruSi(r.sospecha) || (n('ina') || 0) >= 6 || (n('hi') || 0) >= 6; if (hay('tnd')) D.cond = (n('tnd') || 0) >= 4; break;
    case 'CBCL':
      if (hay('t_aten')) D.aten = n('t_aten') >= 67;
      if (hay('t_ansdep') || hay('t_int')) D.emo = (n('t_ansdep') || 0) >= 67 || (n('t_int') || 0) >= 60;
      if (hay('t_ext') || hay('t_agr')) D.cond = (n('t_ext') || 0) >= 60 || (n('t_agr') || 0) >= 67;
      if (hay('t_social')) D.soc = n('t_social') >= 67; break;
    case 'SDQ':
      if (hay('hiper')) D.aten = r.hiper === 'anormal'; if (hay('emo')) D.emo = r.emo === 'anormal';
      if (hay('cond')) D.cond = r.cond === 'anormal'; if (hay('pares')) D.soc = r.pares === 'anormal'; break;
    case 'BRIEF-2': if (hay('tmax')) D.fe = n('tmax') >= 65; break;
    case 'BANFE-2': case 'Stroop': case 'BANPE': D.fe = ruEscalaElevada(x, edad); break;
    case 'SRS-2': case 'ASRS': if (hay('t')) D.soc = n('t') >= 60; break;
    case 'SCQ': if (hay('total')) D.soc = n('total') >= 15; break;
    case 'SCARED': case 'CMAS-R': case 'AMAS-A': case 'CDI': case 'LSB-50': case 'DSM-5 Nivel 1': D.emo = ruEscalaElevada(x, edad); break;
    case 'Vineland-3': case 'ABAS-3': D.adap = ruEscalaElevada(x, edad); break;
    case 'Perfil Sensorial 2': if (hay('mucho')) D.sens = ruEscalaElevada(x, edad); break;
  }
  return D;
}
function ruIntegracion(c) {
  var e = ruEdad(c), cal = (c.Escalas || []).filter(function (x) { return x.Estado === 'CALIFICADA'; });
  // 1) Convergencia por dominio y contexto
  var dom = {};
  RU_DOM.forEach(function (d) { dom[d[0]] = { casa: [], esc: [], pac: [], dir: [] }; });
  cal.forEach(function (x) {
    var D = ruDomEscala(x, e), ctx = ruCtxInf(x.Informante);
    Object.keys(D).forEach(function (k) { if (dom[k]) dom[k][ctx].push({ n: x.Instrumento + (ctx === 'casa' && x.Informante !== 'Padres' ? ', ' + x.Informante.toLowerCase() : ''), alto: D[k], pc: !!x.PorConfirmar }); });
  });
  var conv = RU_DOM.map(function (d) {
    var o = dom[d[0]], el = function (L) { return L.length ? (L.some(function (z) { return z.alto; }) ? 'alto' : 'normal') : ''; };
    var ca = el(o.casa), es = el(o.esc), pa = el(o.pac), di = el(o.dir), v = '', nivel = '';
    if (!ca && !es && !pa && !di) return null;
    if (ca === 'alto' && es === 'alto') { v = 'Coinciden: elevado en casa y en la escuela'; nivel = 'up'; }
    else if (ca === 'alto' && es === 'normal') { v = 'Solo en casa: la escuela no lo reporta'; nivel = 'eq'; }
    else if (es === 'alto' && ca === 'normal') { v = 'Solo en la escuela: en casa no se reporta'; nivel = 'eq'; }
    else if (ca === 'alto' && !es) { v = 'Elevado en casa; falta la versión de la escuela'; nivel = 'eq'; }
    else if (es === 'alto' && !ca) { v = 'Elevado en la escuela; falta la versión de casa'; nivel = 'eq'; }
    else if (pa === 'alto' && ca !== 'alto' && es !== 'alto') { v = 'Solo lo reporta el paciente'; nivel = 'eq'; }
    else if (di === 'alto' && ca !== 'alto' && es !== 'alto') { v = 'Bajo en la prueba directa; los informantes no lo reportan'; nivel = 'eq'; }
    else if (ca === 'alto' || es === 'alto' || pa === 'alto' || di === 'alto') { v = 'Elevado'; nivel = 'up'; }
    else { v = 'Sin elevación'; nivel = 'ok'; }
    return { k: d[0], t: d[1], casa: o.casa, esc: o.esc, pac: o.pac, dir: o.dir, veredicto: v, nivel: nivel };
  }).filter(Boolean);
  // 2) Hipótesis
  var hip = ruHipotesis(c), H = Object.keys(RU_HIP).map(function (x) {
    var ev = []; hip.cols.forEach(function (col) { var g = hip.grid[x][col]; if (g) g.txt.forEach(function (t) { ev.push(t.trim()); }); });
    return { k: x, nombre: RU_HIP[x].nombre, dir: hip.estado[x] || '', ev: ev.slice(-4) };
  });
  // 3) Qué falta
  var falta = [], vuelta = function (x) { return x.Estado === 'DEVUELTA' || x.Estado === 'CALIFICADA'; };
  (c.Escalas || []).filter(function (x) { var t = ruTandaEsc(x); return (t === 1 || t === 2) && x.Estado !== 'NO_APLICA' && !vuelta(x); })
    .forEach(function (x) { falta.push(x.Instrumento + ' (' + x.Informante.toLowerCase() + ') sin devolver'); });
  var dev = (c.Escalas || []).filter(function (x) { return x.Estado === 'DEVUELTA'; });
  if (dev.length) falta.push(dev.length + ' escala(s) devuelta(s) sin calificar: ' + dev.map(function (x) { return x.Instrumento; }).join(', '));
  var pc = cal.filter(function (x) { return x.PorConfirmar; });
  if (pc.length) falta.push(pc.length + ' resultado(s) traído(s) por confirmar en Escalas');
  if (ruCapacidad(c).valor === null && !ruD(c, 'S2').raven_pc && (e === null || e >= 5)) falta.push('Capacidad general (Sesión 2: Raven; WISC solo si hace falta)');
  else if (ruCapacidad(c).valor === null && (e === null || (e >= 6 && e < 17)) && ruNecesitaWISC(c).si) falta.push('WISC-IV (' + ruNecesitaWISC(c).razones[0] + ')');
  var d3 = ruD(c, 'S3'); if (!d3.np_AFE && !d3.np_TOT && e !== null && e >= 6) falta.push('NEUROPSI Atención y Memoria (Sesión 3)');
  conv.forEach(function (d) { if (/falta la versión de la escuela/.test(d.veredicto)) falta.push(d.t + ': un cuestionario de la escuela'); if (/falta la versión de casa/.test(d.veredicto)) falta.push(d.t + ': un cuestionario de casa'); });
  H.forEach(function (h) { if (h.k === 'H0' && h.dir === '↑') falta.push('Descartar causa médica: ' + (h.ev.filter(function (t) { return /Pendiente/.test(t); })[0] || 'revisión médica').replace(/^↑\s*/, '')); });
  // 4) Todas las pruebas
  var filas = ruTablaPuntajes();
  return { conv: conv, hip: H, falta: falta, filas: filas, cap: ruCapacidad(c), pc: pc.length };
}
function ruListaPruebas(L) { return L.map(function (z) { return z.n + (z.alto ? ' ↑' : '') + (z.pc ? ' 🟡' : ''); }).join(', '); }
function ruVistaIntegracion() {
  var c = RU.caso, I = ruIntegracion(c), FL = { '↑': ['up', 'Apoyada por los datos'], '↓': ['ok', 'No la apoyan los datos'], '=': ['eq', 'Datos contradictorios'], '': ['', 'Sin datos suficientes'] };
  var h = '<div class="ru-sec"><h4><span>0 · Evaluación integrada</span><span class="ru-actions"><button class="ru-btn sm" onclick="ruAutoCargar(false)">🔄 Traer resultados nuevos</button>' +
    '<button class="ru-btn sm" onclick="ruImprimirResultados()">📄 PDF de resultados</button><button class="ru-btn sm pri" onclick="ruIntegracionAlInforme()">✨ Llevar al informe (apartado 8)</button></span></h4><div class="ru-body">' +
    '<p class="ru-mini">Se arma sola con las sesiones, las escalas (🟡 = traída de su programa y aún por confirmar) y los cuestionarios en línea. Propone; el diagnóstico lo decide usted.</p>';
  var RS = ruResumenesSesiones(c);   // v8.35
  h += '<h5 style="margin:12px 0 6px">Resúmenes de las sesiones</h5>' + (RS.length ? RS.map(function (r) { return '<div class="ru-card" style="margin-bottom:6px"><b>' + ruEsc(r.t) + '</b> <span class="ru-mini">' + ruEsc(r.fecha) + '</span><div style="white-space:pre-wrap;margin-top:4px">' + ruEsc(r.txt) + '</div></div>'; }).join('')
    : '<p class="ru-mini">Aún no hay resúmenes guardados. Al final de cada sesión use «💾 Guardar resumen».</p>');
  // a) Convergencia
  h += '<h5 style="margin:12px 0 6px">¿Coinciden casa y escuela?</h5>' + (I.conv.length ?
    '<table class="ru-tbl"><thead><tr><th>Área</th><th>Casa</th><th>Escuela</th><th>Paciente / directa</th><th>Lectura</th></tr></thead><tbody>' + I.conv.map(function (d) {
      return '<tr><td><b>' + ruEsc(d.t) + '</b></td><td class="ru-mini">' + ruEsc(ruListaPruebas(d.casa) || '—') + '</td><td class="ru-mini">' + ruEsc(ruListaPruebas(d.esc) || '—') + '</td><td class="ru-mini">' +
        ruEsc(ruListaPruebas(d.pac.concat(d.dir)) || '—') + '</td><td><span class="ru-chip ' + d.nivel + '">' + ruEsc(d.veredicto) + '</span></td></tr>';
    }).join('') + '</tbody></table><p class="ru-mini" style="margin-top:4px">↑ = esa prueba salió elevada en el área. Una sola escala alta no abre una hipótesis: pesa lo que coincide en dos contextos.</p>'
    : '<p class="ru-mini">Todavía no hay escalas calificadas.</p>');
  // b) Hipótesis
  h += '<h5 style="margin:14px 0 6px">Hipótesis</h5><table class="ru-tbl"><thead><tr><th>Hipótesis</th><th>Según los datos</th><th>En qué se basa</th></tr></thead><tbody>' + I.hip.map(function (x) {
    var f = FL[x.dir] || FL[''];
    return '<tr><td><b>' + x.k + '</b> ' + ruEsc(x.nombre) + '</td><td><span class="ru-chip ' + f[0] + '">' + (x.dir ? x.dir + ' ' : '') + f[1] + '</span></td><td class="ru-mini">' + (x.ev.length ? x.ev.map(ruEsc).join('<br>') : '—') + '</td></tr>';
  }).join('') + '</tbody></table>';
  // c) Qué falta
  h += '<h5 style="margin:14px 0 6px">Qué falta para decidir</h5>' + (I.falta.length ? '<ul class="ru-mini" style="margin:0;padding-left:18px">' + I.falta.map(function (t) { return '<li>' + ruEsc(t) + '</li>'; }).join('') + '</ul>' : '<p class="ru-mini">✅ No falta nada esencial: puede pasar a la formulación.</p>');
  // d) Todas las pruebas
  h += '<details style="margin-top:14px"><summary style="cursor:pointer;font-weight:600">Todas las pruebas del caso (' + I.filas.length + ')</summary>' + (I.filas.length ?
    '<table class="ru-tbl" style="margin-top:6px"><thead><tr><th>Prueba</th><th>Medida / informante</th><th>Resultado</th><th>Rango</th></tr></thead><tbody>' + I.filas.map(function (r) {
      return '<tr><td>' + ruEsc(r[0]) + '</td><td class="ru-mini">' + ruEsc(r[1]) + '</td><td class="ru-mini">' + ruEsc(String(r[2]).substring(0, 160)) + '</td><td>' + ruEsc(r[4]) + '</td></tr>';
    }).join('') + '</tbody></table>' : '<p class="ru-mini">Sin pruebas todavía.</p>') + '</details>';
  h += '<div id="ru-integ-env" class="ru-mini" style="margin-top:10px"></div></div></div>';
  setTimeout(ruIntegracionEnLinea, 50);
  return h;
}
function ruIntegracionEnLinea() {
  var box = document.getElementById('ru-integ-env'), c = RU.caso; if (!box || !c) return;
  ruCallQuieto('ruta_enviosContestados', [c.PatientID], function (r) {
    RU._integEnv = r.envios || [];
    if (!RU._integEnv.length) return;
    box.innerHTML = '<b>Cuestionarios contestados en línea</b> (no entran solos a la tabla de hipótesis: léalos y regístrelos si cambian algo):<br>' + RU._integEnv.map(function (e) {
      var rs = e.Resumen || {}, al = (rs.alertas || []).join ? (rs.alertas || []).join(' · ') : '';
      return '• ' + ruEsc(String(e.Prueba || '').replace(/^Brújula · /, '')) + ' (' + ruEsc(e.Informante || '') + ', ' + ruEsc(e.Fecha || '') + '): ' + ruEsc(rs.lectura || 'contestado') + (al ? ' <b style="color:#b45309">⚠ ' + ruEsc(al) + '</b>' : '');
    }).join('<br>');
  }, function () { });
}
function ruIntegracionTexto(c) {
  var I = ruIntegracion(c), P = [];
  var conv = I.conv.filter(function (d) { return d.nivel !== 'ok'; }).map(function (d) {
    var fu = [], q = function (L, lug) { var a = L.filter(function (z) { return z.alto; }).map(function (z) { return z.n; }); if (a.length) fu.push(lug + ' (' + a.join('; ') + ')'); };
    q(d.casa, 'en casa'); q(d.esc, 'en la escuela'); q(d.pac, 'por el propio paciente'); q(d.dir, 'en la aplicación directa');
    var v = d.veredicto, base = fu.length ? 'elevado ' + fu.join(' y ') : 'elevado';
    var cola = /^Coinciden/.test(v) ? '; los dos contextos coinciden' : /^Solo en casa/.test(v) ? '; la escuela no lo reporta' : /^Solo en la escuela/.test(v) ? '; en casa no se reporta'
      : /falta la versión de la escuela/.test(v) ? '; falta la versión de la escuela' : /falta la versión de casa/.test(v) ? '; falta la versión de casa'
      : /Solo lo reporta el paciente/.test(v) ? '; padres y maestros no lo reportan' : /prueba directa/.test(v) ? '; los informantes no lo reportan' : '';
    return d.t + ': ' + base + cola + '.';
  });
  var sin = I.conv.filter(function (d) { return d.nivel === 'ok'; }).map(function (d) { return d.t.toLowerCase(); });
  P.push('Integración de resultados. ' + (conv.length ? conv.join(' ') : 'Las escalas aplicadas no muestran áreas elevadas.') + (sin.length ? ' Sin elevación en: ' + sin.join(', ') + '.' : ''));
  if (I.cap.valor !== null) P.push('Capacidad intelectual en el rango ' + ruRango(I.cap.valor, 'wisc').txt.toLowerCase() + ' (' + I.cap.etiqueta + ' ' + I.cap.valor + ').');
  var ap = I.hip.filter(function (h) { return h.dir === '↑'; }).map(function (h) { return h.nombre; });
  var de = I.hip.filter(function (h) { return h.dir === '↓'; }).map(function (h) { return h.nombre; });
  var co = I.hip.filter(function (h) { return h.dir === '='; }).map(function (h) { return h.nombre; });
  if (ap.length) P.push('Hipótesis que los datos apoyan: ' + ap.join('; ') + '.');
  if (de.length) P.push('Hipótesis que los datos no apoyan: ' + de.join('; ') + '.');
  if (co.length) P.push('Con datos contradictorios, a resolver con la observación clínica: ' + co.join('; ') + '.');
  var fal = I.falta.filter(function (t) { return !/por confirmar/.test(t); });
  if (fal.length) P.push('Pendiente antes de cerrar: ' + fal.join('; ') + '.');
  if (I.pc) P.push('[Revisar: ' + I.pc + ' resultado(s) traído(s) de los programas aún sin confirmar.]');
  var RS = ruResumenesSesiones(c);
  var out = P.join(' ');
  if (RS.length) out += '\n\nLo observado en cada sesión:\n' + RS.map(function (r) { return '• ' + r.t + (r.fecha ? ' (' + r.fecha + ')' : '') + ': ' + r.txt.replace(/\s*\n\s*/g, ' '); }).join('\n');
  return out;
}
function ruIntegracionAlInforme() {
  var c = RU.caso; c.Diagnostico = c.Diagnostico || {}; c.Diagnostico.informe = c.Diagnostico.informe || {};
  var inf = c.Diagnostico.informe, txt = ruIntegracionTexto(c), act = String(inf['8'] || '');
  var resto = act.replace(/^Integración de resultados\.[\s\S]*?(\n\n|$)/, '');
  if (act && !/^Integración de resultados\./.test(act) && !confirm('El apartado 8 ya tiene texto. Se agregará la integración al principio, sin borrar lo demás. ¿Continuar?')) return;
  inf['8'] = txt + (resto ? '\n\n' + resto : '');
  RU.infDirty = true; ruSucio();
  ruGuardarInforme(function () { ruToast('Integración llevada al apartado 8 del informe', 'success'); });
}


/* ════════════════════════════════════════════════════════════
 * v8.33 · BÚSQUEDA CON ALIAS · TRAER A TODOS · CONTESTAR EN SESIÓN · PDF DE RESULTADOS
 * ════════════════════════════════════════════════════════════ */
// Busca al paciente en un programa por su ID y nombre y, además, como quedó escrito en la hoja (alias del Escaneo general)
function ruBuscarFuente(f, c, ok, mal) {
  var A = ((window.RU_ALIAS || {})[c.PatientID] || []).filter(function (a) { return a.f === f; });
  var Q = [['', '']].concat(A.map(function (a) { return [a.id || '', a.n || '']; })), regs = [], vistos = {}, nombre = '', err = '', k = 0, okN = 0;
  function sig() {
    if (k >= Q.length) { if (!okN && err) mal && mal(err); else ok && ok({ registros: regs, nombre: nombre }); return; }
    var q = Q[k++], args = [f, c.PatientID, c.NombrePaciente], alias = !!(q[0] || q[1]);
    if (alias) args.push(q[0], q[1]);
    ruCallQuieto('ruta_buscarEnFuente', args, function (res) {
      okN++; nombre = nombre || res.nombre || '';
      (res.registros || []).forEach(function (r) { var id = r.hoja + '#' + r.fila; if (!vistos[id]) { vistos[id] = 1; if (alias && !q[0]) r.porNombre = true; regs.push(r); } });
      sig();
    }, function (m) { err = err || m; sig(); });
  }
  sig();
}

// 📥 Traer resultados a todos los casos abiertos
function ruCargarTodos() {
  if (RU._todos) { ruToast('Ya se están trayendo los resultados…', 'info'); return; }
  function arrancar() {
    var L = (RU.casos || []).filter(function (c) { return c.Estado !== 'CERRADO'; });
    if (!L.length) { ruToast('No hay casos abiertos en la Ruta', 'info'); return; }
    if (!confirm('Se buscarán los resultados de ' + L.length + ' caso(s) abierto(s) en todos sus programas y se colocarán en Escalas como 🟡 por confirmar.\n\nTarda unos segundos por caso. ¿Continuar?')) return;
    RU._todos = { L: L, i: 0, res: [], err: [] };
    ruModal('<h3>📥 Trayendo resultados a todos los casos</h3><div id="ru-todos-est" class="ru-mini">Preparando…</div><div class="ru-prog" style="margin:10px 0"><i id="ru-todos-bar" style="width:0%"></i></div><div id="ru-todos-res"></div>' +
      '<div style="text-align:right;margin-top:10px"><button class="ru-btn" onclick="RU._todos&&(RU._todos.parar=1)">Detener</button> <button class="ru-btn" onclick="ruCerrarModal()">Cerrar</button></div>');
    paso();
  }
  function paso() {
    var T = RU._todos; if (!T) return;
    var est = document.getElementById('ru-todos-est'), bar = document.getElementById('ru-todos-bar');
    if (T.parar || T.i >= T.L.length) return final();
    var cs = T.L[T.i++];
    if (est) est.textContent = 'Caso ' + T.i + ' de ' + T.L.length + ': ' + (cs.NombrePaciente || cs.PatientID) + '…';
    if (bar) bar.style.width = Math.round(100 * (T.i - 1) / T.L.length) + '%';
    ruCallQuieto('ruta_getCaso', [cs.CasoID], function (r) {
      ruAutoCargar(true, r.caso, function (nuevos, errores) { if (nuevos.length) T.res.push({ c: cs, n: nuevos }); if (errores.length) T.err.push((cs.NombrePaciente || cs.PatientID) + ': ' + errores[0]); paso(); });
    }, function (m) { T.err.push((cs.NombrePaciente || cs.PatientID) + ': ' + m); paso(); });
  }
  function final() {
    var T = RU._todos; RU._todos = null;
    var est = document.getElementById('ru-todos-est'), bar = document.getElementById('ru-todos-bar'), box = document.getElementById('ru-todos-res');
    if (bar) bar.style.width = '100%';
    var tot = T.res.reduce(function (a, x) { return a + x.n.length; }, 0);
    if (est) est.innerHTML = (T.parar ? '⏹ Detenido. ' : '✅ Terminado. ') + '<b>' + tot + '</b> resultado(s) nuevo(s) en <b>' + T.res.length + '</b> caso(s), por confirmar.';
    if (box) box.innerHTML = (T.res.length ? '<table class="ru-tbl"><thead><tr><th>Caso</th><th>Resultados nuevos</th></tr></thead><tbody>' + T.res.map(function (x) {
      return '<tr><td><a href="#" onclick="ruCerrarModal();ruAbrirCaso(\'' + ruEsc(x.c.CasoID) + '\',\'ESC\');return false">' + ruEsc(x.c.NombrePaciente || x.c.PatientID) + '</a></td><td class="ru-mini">' + ruEsc(x.n.join(', ')) + '</td></tr>';
    }).join('') + '</tbody></table>' : '<p class="ru-mini">No había resultados nuevos.</p>') +
      (T.err.length ? '<details style="margin-top:8px"><summary class="ru-mini">Avisos (' + T.err.length + ')</summary><p class="ru-mini">' + T.err.map(ruEsc).join('<br>') + '</p></details>' : '') +
      '<p class="ru-mini" style="margin-top:8px">Los pacientes con resultados pero sin caso abierto en la Ruta no se cargan: abra su caso con «＋ Nuevo caso» y se traen solos.</p>';
    if (typeof ruCargarCasos === 'function') ruCargarCasos();
  }
  if (RU.casos && RU.casos.length) arrancar();
  else ruCallQuieto('ruta_listCasos', [false], function (r) { RU.casos = r.casos || []; arrancar(); }, function (m) { ruToast('No se pudieron leer los casos: ' + m, 'error'); });
}

// 📝 Contestar ahora en sesión: el informante llena el cuestionario mientras usted trabaja con el paciente
function ruEnSesion(i) {
  var c = RU.caso, x = c.Escalas[i], def = RU_ESCALAS[x.Instrumento] || {}, src = ruCfg(def.fuente);
  var url = ruEnlaceDe(i); if (!url) return;
  if (url.indexOf('\n') !== -1) url = src.Url + (src.Url.indexOf('?') < 0 ? '?' : '&') + 'id=' + encodeURIComponent(c.PatientID || '') + '&n=' + encodeURIComponent(c.NombrePaciente || '');
  ruSesParar(true);
  var S = RU._ses = { caso: c.CasoID, i: i, inst: x.Instrumento, inf: x.Informante, f: def.fuente, url: url, conocidos: null, vueltas: 0, inicio: Date.now() };
  if (x.Estado === 'PENDIENTE' || !x.Estado) { x.Estado = 'ENVIADA'; x.FechaEnvio = x.FechaEnvio || ruHoy(); RU.dirty = true; }
  ruModal('<h3>📝 ' + ruEsc(x.Instrumento) + ' · ' + ruEsc(x.Informante) + ' · en sesión</h3>' +
    '<p class="ru-mini">El cuestionario ya lleva el ID <b>' + ruEsc(c.PatientID) + '</b>. Cuando el informante termine y presione <b>Guardar</b>, los resultados entran solos a Escalas, listos para evaluarse con los demás.</p>' +
    '<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start;margin:10px 0">' +
    '<div><button class="ru-btn pri" onclick="window.open(RU._ses.url,\'_blank\')">🖥️ Abrir aquí (esta computadora o tableta)</button><br><br>' +
    '<button class="ru-btn sm" onclick="navigator.clipboard&&navigator.clipboard.writeText(RU._ses.url).then(function(){ruToast(\'Enlace copiado\')})">🔗 Copiar enlace</button></div>' +
    '<div style="text-align:center"><div id="ru-ses-qr" style="width:170px;height:170px;background:#fff;padding:6px;border:1px solid #ddd"></div><div class="ru-mini">o que lo escanee con su celular</div></div></div>' +
    '<div id="ru-ses-est" class="ru-al amarillo">⏳ Esperando a que termine… (reviso cada 20 segundos)</div>' +
    '<div style="text-align:right;margin-top:10px"><button class="ru-btn sm" onclick="ruSesRevisar(true)">Ya terminó: revisar ahora</button> <button class="ru-btn sm" onclick="ruCerrarModal()">Seguir con la sesión (sigo esperando)</button> <button class="ru-btn sm warn" onclick="ruSesParar();ruCerrarModal()">Dejar de esperar</button></div>');
  ruQR('ru-ses-qr', url);
  // primero se anota lo que ya existe en la hoja, para reconocer el registro nuevo
  ruBuscarFuente(S.f, c, function (res) { if (RU._ses === S) S.conocidos = (res.registros || []).map(function (r) { return r.hoja + '#' + r.fila; }); }, function () { if (RU._ses === S) S.conocidos = []; });
  S.timer = setInterval(function () { ruSesRevisar(false); }, 20000);
}
function ruSesParar(silencio) { var S = RU._ses; if (!S) return; clearInterval(S.timer); RU._ses = null; if (!silencio) ruToast('Ya no se espera el cuestionario', 'info'); }
function ruSesRevisar(manual) {
  var S = RU._ses; if (!S || S.busy) return;
  if (!RU.caso || RU.caso.CasoID !== S.caso) return;
  var est = document.getElementById('ru-ses-est');
  if (Date.now() - S.inicio > 90 * 60000) { ruSesParar(true); if (est) est.textContent = 'Dejé de esperar (pasó hora y media). Use «🔄 Traer resultados nuevos» cuando lo contesten.'; return; }
  if (S.conocidos === null) { if (manual && est) est.textContent = 'Un momento: todavía estoy leyendo la hoja…'; return; }
  S.busy = 1; S.vueltas++;
  if (manual && est) est.textContent = '🔎 Revisando…';
  ruBuscarFuente(S.f, RU.caso, function (res) {
    S.busy = 0; if (RU._ses !== S) return;
    var nuevos = (res.registros || []).filter(function (r) { return S.conocidos.indexOf(r.hoja + '#' + r.fila) === -1 && Object.keys(ruMapearImport(S.inst, r.datos || {}).res).length; });
    if (!nuevos.length) { if (est) est.textContent = '⏳ Todavía no llega… (revisé ' + S.vueltas + (S.vueltas === 1 ? ' vez' : ' veces') + '; sigo cada 20 segundos)'; return; }
    var r = nuevos[nuevos.length - 1];
    var x = RU.caso.Escalas[S.i];
    if (!x || x.Instrumento !== S.inst) x = ruBuscarEscalaPara(RU.caso, S.inst, S.inf);
    if (!x) { x = { Instrumento: S.inst, Informante: S.inf, Paquete: 'en sesión', Tanda: '', Resultado: {} }; RU.caso.Escalas.push(x); }
    var m = ruMapearImport(S.inst, r.datos || {}), id = r.hoja + '#' + r.fila;
    x.Resultado = Object.assign({}, m.res); x.Estado = 'CALIFICADA'; x.PorConfirmar = !!r.porNombre; x.ImportId = id;
    x.FechaDevolucion = ruHoy();
    x.ImportInfo = 'Contestado en sesión el ' + ruHoy() + ' («' + (ruCfg(S.f).Nombre || S.f) + '», hoja ' + r.hoja + ' fila ' + r.fila + ')' + (r.porNombre ? '; coincide solo por nombre: verifíquelo' : '');
    x.Notas = (x.ImportInfo + '. ' + (m.resumen || '')).substring(0, 1500);
    ruSesParar(true);
    RU.dirty = true;
    ruGuardarEscalas(function () {
      var y = window.scrollY; if (RU.tab === 'ESC' || RU.tab === 'S6') ruPintarTab(); window.scrollTo(0, y);
      var e2 = document.getElementById('ru-ses-est');
      if (e2) { e2.className = 'ru-al info'; e2.innerHTML = '✅ Llegaron las respuestas de ' + ruEsc(S.inst) + ' (' + ruEsc(x.Informante) + ') y ya están en Escalas' + (x.PorConfirmar ? ', por confirmar.' : ', calificadas.') + (m.resumen ? '<br><span class="ru-mini">' + ruEsc(String(m.resumen).substring(0, 300)) + '</span>' : ''); }
      ruToast('✅ ' + S.inst + ' (' + x.Informante + ') contestado: ya está en la Ruta', 'success');
    }, true);
  }, function (msg) { S.busy = 0; if (est && manual) est.textContent = 'No se pudo revisar: ' + msg + '. Sigo intentando.'; });
}
function ruQR(id, texto) {
  function pintar() { var el = document.getElementById(id); if (!el || !window.QRCode) return; el.innerHTML = ''; try { new window.QRCode(el, { text: texto, width: 170, height: 170, correctLevel: window.QRCode.CorrectLevel.L }); } catch (e) { el.innerHTML = '<p class="ru-mini">Enlace demasiado largo para QR: use «Copiar enlace».</p>'; } }
  if (window.QRCode) return pintar();
  var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; s.onload = pintar;
  s.onerror = function () { var el = document.getElementById(id); if (el) el.innerHTML = '<p class="ru-mini">No se pudo dibujar el QR: use «Abrir aquí» o «Copiar enlace».</p>'; };
  document.head.appendChild(s);
}

// 📄 PDF con todos los resultados del paciente (documento de trabajo para el psicólogo)
function ruImprimirResultados(ventana) {
  var c = RU.caso; if (!c) return;
  // la ventana se abre en el clic (si se abre después, el navegador la bloquea)
  if (!ventana) {
    ventana = window.open('', '_blank');
    if (!ventana) { ruToast('El navegador bloqueó la ventana: permita las ventanas emergentes de este sitio', 'error'); return; }
    ventana.document.write('<p style="font-family:Arial;margin:40px">Reuniendo todos los resultados de ' + ruEsc(c.NombrePaciente) + '… (unos segundos)</p>');
    RU._pdfN = 0;
  }
  var R = RU._rsl;
  if (!R || R.caso !== c.CasoID) { ruCargarResultados(true); R = RU._rsl; }
  var listo = R && R.fuentesOk && R.envios !== null && R.pend <= 0 && Object.keys(R.res).length >= R.fuentes.length;
  if (!listo && (RU._pdfN = (RU._pdfN || 0) + 1) < 40 && !ventana.closed) { clearTimeout(RU._pdfT); RU._pdfT = setTimeout(function () { ruImprimirResultados(ventana); }, 1500); return; }
  RU._pdfN = 0;
  var e = ruEdad(c), I = ruIntegracion(c), h = '';
  h += '<h1>Resultados de la evaluación</h1><p class="m"><b>' + ruEsc(c.NombrePaciente) + '</b> · ' + ruEsc(ruEdadTxt(c)) + ' · ID ' + ruEsc(c.PatientID) + (c.Escuela ? ' · ' + ruEsc(c.Escuela) + ' ' + ruEsc(c.Grado || '') : '') + ' · Generado el ' + ruEsc(ruHoy()) +
    '<br>Documento de trabajo para el psicólogo: reúne todos los resultados para revisarlos juntos. No es el informe.</p>';
  var filas = ruTablaPuntajes();
  h += '<h2>1. Resumen de puntajes</h2>' + (filas.length ? ruTablaHtml(['Prueba', 'Medida / informante', 'Puntaje', 'Tipo', 'Rango', 'Observación'], filas.map(function (r) { return r.slice(0, 6); })) : '<p class="m">Sin puntajes todavía.</p>');
  var cal = (c.Escalas || []).filter(function (x) { return x.Estado === 'CALIFICADA' || x.Estado === 'DEVUELTA'; });
  h += '<h2>2. Escalas y cuestionarios (detalle)</h2>';
  h += cal.length ? cal.map(function (x) {
    var def = RU_ESCALAS[x.Instrumento] || { campos: [] }, r = x.Resultado || {};
    var kv = def.campos.filter(function (cp) { return r[cp[0]] !== undefined && r[cp[0]] !== ''; }).map(function (cp) { return [cp[1], r[cp[0]]]; });
    return '<h3 style="font-size:13.5px;margin:12px 0 2px">' + ruEsc(x.Instrumento) + ' · ' + ruEsc(x.Informante) + (x.FechaDevolucion ? ' · ' + ruEsc(x.FechaDevolucion) : '') + ' — ' + (ruEscalaElevada(x, e) ? '<b style="color:#b42318">Elevada</b>' : 'No elevada') + (x.PorConfirmar ? ' · <i>por confirmar</i>' : '') + '</h3>' +
      (kv.length ? ruTablaHtml(['Medida', 'Resultado'], kv) : '') + (x.Notas ? '<p class="m">' + ruEsc(String(x.Notas).substring(0, 900)) + '</p>' : '');
  }).join('') : '<p class="m">Ninguna escala calificada todavía.</p>';
  h += '<h2>3. Integración</h2>';
  if (I.conv.length) h += '<p class="m">¿Coinciden casa y escuela?</p>' + ruTablaHtml(['Área', 'Casa', 'Escuela', 'Paciente / directa', 'Lectura'], I.conv.map(function (d) { return [d.t, ruListaPruebas(d.casa) || '—', ruListaPruebas(d.esc) || '—', ruListaPruebas(d.pac.concat(d.dir)) || '—', d.veredicto]; }));
  var FL = { '↑': 'Apoyada por los datos', '↓': 'No la apoyan los datos', '=': 'Datos contradictorios', '': 'Sin datos suficientes' };
  h += '<p class="m">Hipótesis</p>' + ruTablaHtml(['Hipótesis', 'Según los datos', 'En qué se basa'], I.hip.map(function (x) { return [x.k + ' ' + x.nombre, FL[x.dir] || FL[''], x.ev.join(' · ') || '—']; }));
  h += '<p class="m">Qué falta para decidir</p>' + (I.falta.length ? '<ul>' + I.falta.map(function (t) { return '<li>' + ruEsc(t) + '</li>'; }).join('') + '</ul>' : '<p>No falta nada esencial.</p>');
  var env = (R && R.envios) || [];
  h += '<h2>4. Cuestionarios contestados en línea</h2>' + (env.length ? env.map(function (x) {
    var rs = x.Resumen || {}, al = (rs.alertas || []).join ? (rs.alertas || []).join(' · ') : String(rs.alertas || '');
    var tb = (rs.tabla || []).map(function (t) { return [t.n, String(t.v) + (t.alto ? ' ⚠' : '')]; });
    return '<h3 style="font-size:13.5px;margin:12px 0 2px">' + ruEsc(String(x.Prueba || '').replace(/^Brújula · /, '')) + ' · ' + ruEsc(x.Informante || '') + ' · ' + ruEsc(x.Fecha || '') + '</h3>' +
      (rs.lectura ? '<p>' + ruEsc(rs.lectura) + '</p>' : '') + (al ? '<p><b>Alertas:</b> ' + ruEsc(al) + '</p>' : '') + (tb.length ? ruTablaHtml(['Medida', 'Resultado'], tb.slice(0, 30)) : '');
  }).join('') : '<p class="m">Ninguno.</p>');
  var enEsc = {}; Object.keys(RU_ESCALAS).forEach(function (k) { if (RU_ESCALAS[k].fuente) enEsc[RU_ESCALAS[k].fuente] = 1; });
  var otros = ((R && R.fuentes) || []).filter(function (f) { var x = R.res[f.Clave]; return x && x.regs && x.regs.length && !enEsc[f.Clave]; });
  h += '<h2>5. Otros programas de pruebas</h2>' + (otros.length ? otros.map(function (f) {
    var x = R.res[f.Clave], r = x.regs[x.regs.length - 1], d = r.datos || {};
    var keys = Object.keys(d).filter(function (k) { return !/^(p|i|r|item|ítem|preg|pregunta|reactivo|q)[\s_.-]*\d+/i.test(k) && String(d[k]).length < 400; }).slice(0, 45);
    return '<h3 style="font-size:13.5px;margin:12px 0 2px">' + ruEsc(f.Nombre) + ' · ' + x.regs.length + ' registro(s); se muestra el más reciente' + (r.porNombre ? ' · <i>coincide por nombre</i>' : '') + '</h3>' +
      (d.Ruta_Lectura ? '<p>' + ruEsc(d.Ruta_Lectura) + '</p>' : '') + (d.Ruta_Alertas ? '<p><b>Alertas:</b> ' + ruEsc(d.Ruta_Alertas) + '</p>' : '') +
      ruTablaHtml(['Dato', 'Valor'], keys.map(function (k) { return [k, d[k]]; }));
  }).join('') : '<p class="m">Ninguno además de las escalas.</p>');
  h += '<p class="m" style="margin-top:18px;border-top:1px solid #c2cbc5;padding-top:6px">Información clínica confidencial (NOM-004-SSA3-2012). Los resultados marcados «por confirmar» se trajeron automáticamente de los programas y aún no los revisa el psicólogo.</p>';
  ruImprimir('Resultados · ' + ruNombre(), h, ventana);
}
