import { cons } from '@/lib/marca';
// Expediente clínico: mismas 18 secciones y campos del sistema de Google.
// Las claves son los nombres de columna originales (Solicitante, MotivoConsulta…).

export type CampoHC = { k: string; t: string; tipo?: 'area' | 'texto'; ops?: string[]; ph?: string; solo?: 'menor' | 'adulto'; ayuda?: string };
export type SeccionEdit = { n: number; t: string; color?: string; campos: CampoHC[] };

/* Historia clínica v2 (dic 2026). Mismas claves de siempre más campos nuevos tomados de
   Ardila y Ostrosky (2012, cap. 8), González, De Noreña y Muñoz (2018, 2019) y Enseñat,
   Roig y García (2015). Los campos con «solo» se muestran únicamente a menores o a adultos. */
export const EDITOR_HC: SeccionEdit[] = [
  { n: 2, t: 'Motivo de Consulta', campos: [
    { k: 'Solicitante', t: '¿Quién solicita la consulta?', ph: 'Paciente / Madre / Padre / Tutor / Familiar...' },
    { k: 'FuenteReferencia', t: '¿Quién lo refiere?', ops: ['Iniciativa propia o de la familia', 'Escuela', 'Pediatra o médico general', 'Psiquiatra o neurólogo', 'Otro psicólogo', 'Juzgado o autoridad', 'Otro'] },
    { k: 'InicioProblema', t: 'Inicio del problema', ph: 'Ej: Hace 6 meses; desde el preescolar' },
    { k: 'MotivoConsulta', t: 'Motivo de consulta en palabras del paciente o la familia', tipo: 'area', ph: 'Escribir textual, entre comillas: «se le olvida todo», «no pone atención»...' },
    { k: 'MotivoReferente', t: 'Lo que pide quien refiere (nota de remisión, textual)', tipo: 'area', ph: 'Copiar exacto lo que dice el oficio, la nota del médico o de la escuela' },
    { k: 'PreguntaEvaluacion', t: 'Pregunta que la evaluación debe responder', tipo: 'area', ph: 'Ej: ¿La inatención se explica por TDAH, por una dificultad lectora o por ambos?', ayuda: 'Si la petición es vaga («valorar organicidad», «perfil neuropsicológico»), aclárela antes de evaluar.' },
    { k: 'ConcienciaProblema', t: '¿Qué piensa el paciente de su problema?', tipo: 'area', ph: 'Su propia versión: si reconoce la dificultad, cómo la explica, qué espera de la consulta' },
  ] },
  { n: 3, t: 'Historia del Problema Actual', campos: [
    { k: 'Evolucion', t: 'Evolución temporal', tipo: 'area', ph: '¿Cómo empezó y cómo ha cambiado? ¿Es estable, progresivo o fluctuante?' },
    { k: 'FrecuenciaIntensidad', t: 'Frecuencia e intensidad', tipo: 'area', ph: '¿Con qué frecuencia ocurre y qué tan fuerte es?' },
    { k: 'Contextos', t: '¿En qué contextos aparece?', tipo: 'area', ph: 'Casa, escuela, trabajo, con amigos, en actividades que le gustan. ¿Solo en uno o en varios?' },
    { k: 'ImpactoFuncional', t: 'Impacto en la vida diaria', tipo: 'area', ph: 'Qué ha dejado de poder hacer: calificaciones, reportes, trabajo, relaciones, autonomía' },
    { k: 'FactoresDesencadenantes', t: 'Factores desencadenantes', tipo: 'area', ph: '¿Qué lo provoca o lo agrava? ¿Coincidió con algún cambio o evento?' },
    { k: 'IntentosSolucion', t: 'Intentos previos de solución', tipo: 'area', ph: '¿Qué ha intentado el paciente o la familia y con qué resultado?' },
    { k: 'TratamientosAnteriores', t: 'Tratamientos anteriores', tipo: 'area', ph: 'Tratamientos psicológicos, médicos o de terapia previos y su resultado' },
  ] },
  { n: 4, t: 'Antecedentes Personales y del Desarrollo', color: 'var(--warning)', campos: [
    { k: 'AntecedentesPrenatales', t: 'Antecedentes prenatales', tipo: 'area', ph: 'Embarazo planeado o no, control prenatal, amenaza de aborto, infecciones, preeclampsia, consumo de alcohol, tabaco, drogas o medicamentos, estrés' },
    { k: 'AntecedentesPerinatales', t: 'Antecedentes perinatales', tipo: 'area', ph: 'Semanas de gestación, tipo de parto, peso y talla, APGAR, lloró al nacer, incubadora, ictericia, falta de oxígeno' },
    { k: 'DesarrolloPsicomotor', t: 'Desarrollo motor', tipo: 'area', ph: 'Edad en meses: sostuvo la cabeza, se sentó, gateó, caminó. Motricidad fina: recortar, abotonar, letra' },
    { k: 'DesarrolloLenguaje', t: 'Desarrollo del lenguaje', tipo: 'area', solo: 'menor', ph: 'Primeras palabras y frases (edad), articulación, comprensión. ¿Hubo pérdida de palabras ya adquiridas?' },
    { k: 'DesarrolloSocial', t: 'Desarrollo social y juego', tipo: 'area', solo: 'menor', ph: 'Sonrisa social, señalar, contacto visual, juego simbólico (hacer como que...), juego con otros niños' },
    { k: 'ControlEsfinteres', t: 'Control de esfínteres', solo: 'menor', ph: 'Edad del control diurno y nocturno; enuresis o encopresis' },
    { k: 'Lateralidad', t: 'Lateralidad (mano dominante)', ops: ['Diestro', 'Zurdo', 'Ambidiestro', 'Lateralidad cruzada', 'Aún no definida'] },
    { k: 'Sueno', t: 'Sueño', ph: 'Horas por noche, hora de dormir, ronquido o pausas, despertares, somnolencia de día' },
    { k: 'Pantallas', t: 'Tiempo de pantallas al día', solo: 'menor', ops: ['Menos de 1 hora', '1 a 2 horas', '2 a 4 horas', 'Más de 4 horas'] },
  ] },
  { n: 5, t: 'Antecedentes Médicos', color: 'var(--warning)', campos: [
    { k: 'Enfermedades', t: 'Enfermedades relevantes', tipo: 'area', ph: 'Enfermedades crónicas o relevantes (tiroides, diabetes, anemia, asma, cardiopatía...)' },
    { k: 'VisionAudicion', t: 'Vista y audición', ph: 'Usa lentes, audiometría o revisión de vista (fecha y resultado). Revisar antes de interpretar atención, lenguaje o lectura' },
    { k: 'Traumatismos', t: 'Traumatismos craneoencefálicos', tipo: 'area', ph: 'Fecha, pérdida de conciencia (cuánto tiempo), amnesia, vómito, convulsiones, hospitalización y estudios' },
    { k: 'Hospitalizaciones', t: 'Hospitalizaciones', ph: 'Hospitalizaciones previas y motivo' },
    { k: 'Cirugias', t: 'Cirugías', ph: 'Cirugías realizadas y anestesia general' },
    { k: 'Neurologicas', t: 'Epilepsia / Neurológicas', ph: 'Convulsiones, crisis de ausencia, migraña, diagnósticos neurológicos' },
    { k: 'EstudiosMedicos', t: 'Estudios realizados', ph: 'Electroencefalograma, resonancia, tomografía, laboratorio (fecha y resultado)' },
    { k: 'MedicamentosActuales', t: 'Medicación actual', ph: 'Nombre, dosis, desde cuándo y quién la indicó' },
    { k: 'ConsumoSustancias', t: 'Consumo de sustancias', solo: 'adulto', ph: 'Alcohol, tabaco, vapeador, marihuana u otras: tipo, frecuencia, último consumo' },
    { k: 'Alergias', t: 'Alergias', ph: 'Alergias conocidas' },
  ] },
  { n: 6, t: 'Antecedentes Psicológicos / Psiquiátricos', color: 'var(--warning)', campos: [
    { k: 'DiagnosticosPrevios', t: 'Diagnósticos previos', tipo: 'area', ph: 'Diagnósticos psicológicos, psiquiátricos o neurológicos previos: quién los dio y cuándo' },
    { k: 'EvaluacionesPrevias', t: 'Evaluaciones previas', tipo: 'area', ph: 'Evaluaciones psicométricas o neuropsicológicas anteriores: fecha, pruebas, resultados principales (para comparar con la actual)' },
    { k: 'PsicoterapiaAnterior', t: 'Psicoterapia anterior', tipo: 'area', ph: 'Terapias previas, duración, motivo de término...' },
    { k: 'HospitalizacionesPsiquiatricas', t: 'Hospitalizaciones psiquiátricas', ph: 'Internaciones psiquiátricas' },
    { k: 'Psicofarmacos', t: 'Uso de psicofármacos', ph: 'Medicamentos psiquiátricos actuales o previos y respuesta' },
    { k: 'IntentosSuicidas', t: 'Ideación o intentos suicidas', ops: ['Ninguno', 'Ideación sin plan', 'Ideación con plan', 'Intento previo'] },
    { k: 'Autolesiones', t: 'Autolesiones', ops: ['No', 'En el pasado', 'Actuales'] },
    { k: 'RiesgoActual', t: 'Valoración de riesgo actual', ops: ['Sin riesgo aparente', 'Riesgo bajo', 'Riesgo moderado', 'Riesgo alto: protocolo activado'] },
    { k: 'EventosAdversos', t: 'Exposición a violencia o eventos adversos', tipo: 'area', ph: 'Solo lo necesario para la evaluación (violencia, abuso, duelo, migración, desastre). Los detalles van en nota confidencial' },
  ] },
  { n: 7, t: 'Antecedentes Familiares', color: 'var(--warning)', campos: [
    { k: 'RelacionFamiliar', t: 'Dinámica familiar', tipo: 'area', ph: 'Con quién vive, figuras de apego, relación entre los miembros, conflictos' },
    { k: 'PautasCrianza', t: 'Pautas de crianza', tipo: 'area', solo: 'menor', ph: 'Estilo (permisivo, autoritario, democrático), quién pone las reglas, si los cuidadores coinciden, uso de premios y castigos' },
    { k: 'EventosFamiliares', t: 'Cambios o eventos familiares', tipo: 'area', ph: 'Separación, muertes, mudanzas, migración, nacimiento de hermanos, familiar en otro país' },
    { k: 'EscolaridadPadres', t: 'Escolaridad de los padres', solo: 'menor', ph: 'Madre: ___ · Padre: ___ (años o nivel)' },
    { k: 'AntecedentesFamiliares', t: 'Antecedentes familiares', tipo: 'area', ph: 'TDAH, autismo, dislexia, discapacidad intelectual, epilepsia, depresión, adicciones, demencia (parentesco)' },
  ] },
  { n: 8, t: 'Historia Escolar', campos: [
    { k: 'EscolaridadAnos', t: 'Años de escolaridad cursados', ph: 'Ej: 9 (secundaria terminada). Cuenta para las normas por escolaridad (NEUROPSI)' },
    { k: 'Idiomas', t: 'Idiomas', tipo: 'area', ph: 'Lengua materna, idioma(s) en casa, idioma de la escuela, años estudiados en EE. UU. ¿Tiene la misma dificultad en los dos idiomas?' },
    { k: 'Rendimiento', t: 'Rendimiento académico', ops: ['Excelente', 'Bueno', 'Regular', 'Bajo'] },
    { k: 'Dificultades', t: 'Materias con dificultad', ph: 'Materias o áreas problemáticas; cuándo aprendió a leer y escribir' },
    { k: 'ConductaEscolar', t: 'Conducta en clase', ph: 'Comportamiento en la escuela, reportes' },
    { k: 'Apoyos', t: 'Apoyos escolares', solo: 'menor', ph: 'USAER, maestra sombra, adecuaciones curriculares, terapia de lenguaje, regularización' },
    { k: 'CambiosEscuela', t: 'Cambios de escuela', ph: 'Número de cambios y motivo; ausentismo' },
    { k: 'Repitencia', t: 'Repitencia', ops: ['No', '1 vez', '2 o más veces'] },
    { k: 'Bullying', t: 'Bullying', ops: ['No', 'Víctima', 'Agresor', 'Ambos'] },
  ] },
  { n: 9, t: 'Historia Laboral', campos: [
    { k: 'EstabilidadLaboral', t: 'Estabilidad laboral', ops: ['Estable', 'Inestable', 'Desempleado', 'Jubilado o pensionado', 'No aplica'] },
    { k: 'OcupacionPrevia', t: 'Ocupación previa', solo: 'adulto', ph: 'Si está jubilado o sin trabajo: a qué se dedicaba' },
    { k: 'DesempenoLaboral', t: 'Cambios en el desempeño laboral', solo: 'adulto', tipo: 'area', ph: 'Errores, olvidos, quejas de jefes, cambios de puesto relacionados con el problema' },
    { k: 'EstresLaboral', t: 'Estrés laboral', ops: ['Bajo', 'Moderado', 'Alto'] },
  ] },
  { n: 10, t: 'Historia Social y Funcionamiento', campos: [
    { k: 'RelacionesSociales', t: 'Amigos / Relaciones sociales', tipo: 'area', ph: 'Calidad y cantidad de relaciones; con adultos y con personas de su edad' },
    { k: 'ActividadesRecreativas', t: 'Actividades recreativas', tipo: 'area', ph: 'Hobbies, deportes, actividades de ocio, cómo ocupa su tiempo' },
    { k: 'Autonomia', t: 'Autonomía en la vida diaria', tipo: 'area', ph: 'Niños: vestirse, asearse, comer solo, tareas. Adultos: dinero, transporte, medicamentos, compras, citas' },
    { k: 'ApoyoSocial', t: 'Apoyo social', tipo: 'area', ph: 'Red de apoyo con la que cuenta el paciente...' },
  ] },
  { n: 11, t: 'Estado Mental y Conducta durante la Evaluación', color: 'var(--danger)', campos: [
    { k: 'AparienciaConducta', t: 'Apariencia y conducta', tipo: 'area', ph: 'Lo observado, no adjetivos: aliño, contacto visual, cómo entra, cómo se separa de los padres, reacción al error, persistencia' },
    { k: 'NivelConciencia', t: 'Nivel de alerta', ops: ['Alerta', 'Somnoliento', 'Fluctuante', 'Obnubilado'] },
    { k: 'Cooperacion', t: 'Cooperación', ops: ['Colaborador', 'Colaboración parcial', 'Poco colaborador', 'Oposicionista'] },
    { k: 'Orientacion', t: 'Orientación', ops: ['Orientado completo', 'Desorientado en tiempo', 'Desorientado en espacio', 'Desorientado en persona'] },
    { k: 'Atencion', t: 'Atención', ops: ['Normal', 'Disminuida', 'Fluctuante', 'Dispersa (se distrae con facilidad)', 'Aumentada (hipervigilante)'] },
    { k: 'Psicomotricidad', t: 'Psicomotricidad', ops: ['Normal', 'Inquietud motora', 'Enlentecida', 'Estereotipias o tics'] },
    { k: 'Memoria', t: 'Memoria', ops: ['Normal', 'Alteración leve', 'Alteración moderada', 'Alteración severa'] },
    { k: 'Lenguaje', t: 'Lenguaje', ops: ['Normal', 'Lentificado', 'Acelerado', 'Incoherente', 'Dificultad de articulación', 'Dificultad para encontrar palabras', 'Comprensión disminuida', 'Escaso o mínimo'] },
    { k: 'Sensopercepcion', t: 'Sensopercepción', ops: ['Sin alteraciones', 'Alucinaciones referidas', 'Ilusiones', 'No valorable'] },
    { k: 'Pensamiento', t: 'Pensamiento', tipo: 'area', ph: 'Curso (coherente, tangencial) y contenido (preocupaciones, ideas fijas, ideas de muerte)' },
    { k: 'AfectoEstadoAnimo', t: 'Afecto y estado de ánimo', tipo: 'area', ph: 'Ánimo referido (en sus palabras) y afecto observado' },
    { k: 'JuicioInsight', t: 'Juicio e Insight', tipo: 'area', ph: 'Capacidad de juicio y conciencia de sus dificultades' },
  ] },
  { n: 12, t: 'Evaluación Psicométrica / Neuropsicológica', color: 'var(--danger)', campos: [
    { k: 'PruebasAplicadas', t: 'Pruebas aplicadas', tipo: 'area', ph: 'Nombre completo, edición y normas (Ej: NEUROPSI Atención y Memoria, 3.ª ed., normas mexicanas por edad y escolaridad); escalas con su informante' },
    { k: 'LenguaEvaluacion', t: 'Lengua en que se evaluó', ops: ['Español', 'Inglés', 'Español e inglés', 'Otra'] },
    { k: 'ValidezResultados', t: 'Validez de los resultados', ops: ['Válidos y representativos', 'Válidos con reservas (cansancio, sueño, medicación, cooperación o idioma)', 'No interpretables'] },
    { k: 'Puntuaciones', t: 'Puntuaciones por dominio', tipo: 'area', ph: 'Puntuaciones estandarizadas (no crudas), de lo básico a lo complejo: orientación, atención, memoria, lenguaje, visoespacial, funciones ejecutivas, lectura-escritura-cálculo, conducta y emoción' },
    { k: 'Interpretacion', t: 'Interpretación clínica', tipo: 'area', ph: 'Hablar de procesos, no de pruebas: «dificultades moderadas en la flexibilidad cognitiva» en lugar de «falló el Stroop». Graduar: normal, leve, moderado, severo' },
    { k: 'Fortalezas', t: 'Fortalezas', tipo: 'area', ph: 'Funciones conservadas en las que se puede apoyar la intervención' },
  ] },
  { n: 13, t: 'Formulación Clínica', color: 'var(--mint-600)', campos: [
    { k: 'FormulacionQue', t: '¿Qué está pasando?', tipo: 'area', ph: 'Descripción del problema principal...' },
    { k: 'FormulacionPorque', t: '¿Por qué ocurre?', tipo: 'area', ph: 'Factores que lo predisponen y lo desencadenaron...' },
    { k: 'FormulacionFactores', t: '¿Qué factores lo mantienen?', tipo: 'area', ph: 'Factores de mantenimiento del problema...' },
    { k: 'FormulacionProtectores', t: '¿Qué lo protege?', tipo: 'area', ph: 'Fortalezas personales, familiares y escolares...' },
  ] },
  { n: 14, t: 'Diagnóstico Clínico', color: 'var(--mint-600)', campos: [
    { k: 'CertezaDx', t: 'Grado de certeza', ops: ['Cumple criterios', 'Es compatible con', 'Provisional', 'No cumple criterios en este momento'] },
    { k: 'DiagnosticoPrincipal', t: 'Diagnóstico principal (DSM-5-TR / CIE-10-MC)', ph: 'Ej: F90.0 Trastorno por déficit de atención con hiperactividad, presentación predominante con falta de atención' },
    { k: 'Especificadores', t: 'Especificadores y gravedad', ph: 'Ej: presentación, gravedad leve / moderada / grave, en remisión parcial...' },
    { k: 'CodigoCIE11', t: 'Código CIE-11', ph: 'Ej: 6A05.0' },
    { k: 'DiagnosticosSecundarios', t: 'Diagnósticos secundarios o comórbidos', tipo: 'area', ph: 'Diagnósticos adicionales, con su código...' },
    { k: 'DiagnosticoDiferencial', t: 'Diagnósticos considerados y descartados', tipo: 'area', ph: 'Al menos dos alternativas, cada una con la razón por la que se descartó' },
    { k: 'DiagnosticoNeuropsicologico', t: 'Diagnóstico neuropsicológico', tipo: 'area', ph: 'Qué funciones están conservadas y cuáles alteradas (funcional) y qué mecanismo explica el perfil (sindrómico). Se puede traer del módulo 🩺 Diagnóstico neuropsicológico' },
    { k: 'RespuestaPregunta', t: 'Respuesta a la pregunta de la evaluación', tipo: 'area', ph: 'Responder directo a la pregunta del apartado 2, con la evidencia que la sostiene' },
  ] },
  { n: 15, t: 'Plan de Tratamiento', color: 'var(--mint-600)', campos: [
    { k: 'TipoIntervencion', t: 'Tipo de intervención', ops: ['Psicoterapia', 'Rehabilitación neuropsicológica', 'Estimulación cognitiva', 'Orientación a padres', 'Intervención escolar', 'Combinada'] },
    { k: 'EnfoqueRehabilitacion', t: 'Enfoque de rehabilitación', ops: ['Restauración (reentrenar la función)', 'Compensación (estrategias y ayudas externas)', 'Sustitución (otra vía para el mismo fin)', 'Combinado', 'No aplica'] },
    { k: 'LineaBase', t: 'Línea base funcional', tipo: 'area', ph: 'Qué hace hoy y con cuánta ayuda (por ejemplo: % de pasos correctos, nivel de apoyo, tiempo)' },
    { k: 'ObjetivosTerapeuticos', t: 'Objetivos terapéuticos', tipo: 'area', ph: 'Objetivos concretos y medibles, de la vida diaria: qué, cuánto y para cuándo' },
    { k: 'Tecnicas', t: 'Técnicas a utilizar', tipo: 'area', ph: 'Técnicas, materiales y tareas para casa o escuela' },
    { k: 'IndicadoresExito', t: 'Indicadores de avance y criterio de alta', tipo: 'area', ph: 'Cómo se medirá el avance y cuándo se reducen los apoyos o se da de alta (Ej: ≥ 80 % sin ayuda)' },
    { k: 'FrecuenciaTratamiento', t: 'Frecuencia de sesiones', ops: ['Semanal', 'Quincenal', 'Mensual', 'Intensiva (2x semana)'] },
    { k: 'DuracionTratamiento', t: 'Duración estimada del tratamiento', ops: ['Corto plazo (1-3 meses)', 'Mediano plazo (3-6 meses)', 'Largo plazo (6-12 meses)', 'Indefinido'] },
    { k: 'Revaloracion', t: 'Revaloración', ph: 'Fecha sugerida (12 a 24 meses; 6 a 12 si el diagnóstico es provisional)' },
  ] },
  { n: 17, t: 'Consentimientos y Documentos Legales', color: 'var(--mint-500)', campos: [
    { k: 'ConsentimientoInformado', t: 'Consentimiento informado', ops: ['Firmado', 'Pendiente', 'No aplica'] },
    { k: 'AsentimientoMenor', t: 'Asentimiento del menor', solo: 'menor', ops: ['Obtenido', 'Pendiente', 'No aplica'] },
    { k: 'AvisoPrivacidad', t: 'Aviso de privacidad', ops: ['Firmado', 'Pendiente'] },
    { k: 'LimitesConfidencialidad', t: 'Se explicaron los límites de la confidencialidad', ops: ['Sí', 'Pendiente'] },
    { k: 'ContratoTerapeutico', t: 'Contrato terapéutico', ops: ['Firmado', 'Pendiente', 'No aplica'] },
  ] },
];

/** Campos que aplican a este paciente (menor o adulto) */
export const camposDe = (s: SeccionEdit, esMenor: boolean) => s.campos.filter((c) => !c.solo || (c.solo === 'menor') === esMenor);

/** Las 18 secciones de lectura (índice lateral) */
export const SECCIONES_HC = [
  ['Identificación', 'Datos de identificación', 'Información básica del paciente'],
  ['Motivo de consulta', 'Motivo de consulta', 'Razón de la demanda de atención'],
  ['Historia del problema', 'Historia del problema actual', 'Evolución, frecuencia y factores'],
  ['Antec. personales', 'Antecedentes personales y del desarrollo', 'Embarazo, nacimiento, desarrollo, lateralidad y sueño'],
  ['Antec. médicos', 'Antecedentes médicos', 'Enfermedades, vista y audición, TCE, estudios y medicación'],
  ['Antec. psicológicos', 'Antecedentes psicológicos', 'Diagnósticos y evaluaciones previas, psicofármacos, riesgo'],
  ['Antec. familiares', 'Antecedentes familiares', 'Dinámica, crianza, eventos y antecedentes'],
  ['Historia escolar', 'Historia escolar', 'Escolaridad, idiomas, rendimiento, apoyos y conducta'],
  ['Historia laboral', 'Historia laboral', 'Ocupación, estabilidad y estrés'],
  ['Historia social', 'Historia social y funcionamiento', 'Relaciones, recreación, autonomía y red de apoyo'],
  ['Estado mental', 'Estado mental y conducta en la evaluación', 'Lo observado durante la entrevista y las pruebas'],
  ['Eval. psicométrica', 'Evaluación psicométrica y neuropsicológica', 'Pruebas, validez, resultados por dominio y fortalezas'],
  ['Formulación clínica', 'Formulación clínica', 'Conceptualización del caso'],
  ['Diagnóstico', 'Diagnóstico clínico', 'Certeza, códigos, diferencial y respuesta a la pregunta'],
  ['Plan de tratamiento', 'Plan de tratamiento', 'Tipo y enfoque, línea base, objetivos medibles y revaloración'],
  ['Evolución · Sesiones', 'Evolución clínica · Notas de sesión', 'Registro cronológico del proceso terapéutico'],
  ['Consentimientos', 'Consentimientos y documentos legales', 'Documentación firmada por el paciente'],
  ['Administrativo', 'Registro administrativo', 'Honorarios, asistencia y adeudos'],
] as const;

/** Plantillas de nota SOAP (las mismas tres del sistema actual) */
export const PLANTILLAS_SOAP = [
  { id: 'PLT-EVAL-001', nombre: 'Evaluación Inicial', s: 'Paciente refiere motivo de consulta inicial...', o: 'Aspecto general: \nEstado de ánimo: \nConducta: ', a: 'Según la información recabada...', p: '1. Realizar evaluación completa\n2. Programar sesiones semanales\n3. ' },
  { id: 'PLT-SEG-001', nombre: 'Seguimiento de Sesión', s: 'Paciente reporta durante la semana...', o: 'Presentación durante sesión:\nAvances observados:\nDificultades:', a: 'Respecto a la evolución del tratamiento...', p: '1. Continuar con intervención\n2. Tareas para casa:\n3. Próxima sesión:' },
  { id: 'PLT-ALTA-001', nombre: 'Nota de Alta', s: 'Paciente concluye tratamiento. Refiere...', o: 'Estado actual:\nObjetivos alcanzados:\n', a: 'Resumen de la evolución durante el tratamiento...', p: '1. Alta del tratamiento\n2. Recomendaciones post-alta:\n3. Seguimiento si es necesario:' },
];

export type ItemChecklist = { id: string; label: string; requerido: boolean; checked: boolean };
export function checklistBase(esMenor: boolean): ItemChecklist[] {
  return esMenor ? [
    { id: 'consentimiento_padres', label: 'Consentimiento informado firmado por padres/tutores', requerido: true, checked: false },
    { id: 'acta_nacimiento', label: 'Acta de nacimiento del paciente', requerido: true, checked: false },
    { id: 'identificacion_padre', label: 'Identificación oficial del padre/madre', requerido: true, checked: false },
    { id: 'identificacion_menor', label: 'Identificación del paciente (si aplica)', requerido: false, checked: false },
    { id: 'historial_escolar', label: 'Historial escolar o reportes', requerido: false, checked: false },
    { id: 'reportes_medicos', label: 'Reportes médicos previos', requerido: false, checked: false },
  ] : [
    { id: 'consentimiento_firmado', label: 'Consentimiento informado firmado', requerido: true, checked: false },
    { id: 'identificacion_oficial', label: 'Identificación oficial', requerido: true, checked: false },
    { id: 'comprobante_domicilio', label: 'Comprobante de domicilio', requerido: false, checked: false },
    { id: 'estudios_previos', label: 'Estudios psicológicos previos', requerido: false, checked: false },
    { id: 'recetas_medicas', label: 'Recetas médicas (si aplica)', requerido: false, checked: false },
  ];
}

export type Nota = {
  id: string; paciente_id: string; fecha: string; numero: number | null; tipo: 'EVOLUCION' | 'SOAP';
  temas: string | null; intervencion: string | null; cambios: string | null; tareas: string | null; observaciones: string | null;
  subjetivo: string | null; objetivo: string | null; analisis: string | null; plan: string | null; pruebas: string | null; plantilla: string | null;
  creado_en: string; autor?: string | null; autor_cedula?: string | null;
};
export type Adenda = { id: string; nota_id: string; texto: string; autor: string | null; autor_cedula: string | null; creado_en: string };
/** Hora local (12 h) de una marca de tiempo */
export const horaDe = (ts?: string | null) => (ts ? new Date(ts).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' }) : '');
export const fechaHoraDe = (ts?: string | null) => (ts ? new Date(ts).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + horaDe(ts) : '');

/** Secundaria 116 «Siglo XXI»: por escuela o por fuente */
export const es116 = (escuela?: string | null, fuente?: string | null) =>
  /116|siglo\s*xxi/i.test(escuela || '') || /116/.test(fuente || '');

/** Teléfono para wa.me (México: agrega 52 a 10 dígitos) */
export function telWhatsApp(t?: string | null) {
  let d = String(t || '').replace(/\D/g, '');
  if (d.length === 10) d = '52' + d;
  return d;
}

/** Aviso amable cuando falta correr el SQL del paso 7 */
export function faltaTabla(msg?: string) {
  return /historial_clinico|notas_sesion|hc_guardar|schema cache|does not exist/i.test(msg || '');
}
export const AVISO_SQL = 'Falta preparar la base de datos del expediente: ejecute en Supabase el archivo «7 expediente.sql».';

/** Mensaje de recordatorio de cita (igual al del sistema original) */
export function mensajeRecordatorioCita(nombreCompleto: string, fechaISO: string, hora: string) {
  let primer = String(nombreCompleto || '').trim().split(/\s+/)[0] || '';
  primer = primer ? primer.charAt(0).toUpperCase() + primer.slice(1).toLowerCase() : '';
  const f = String(fechaISO || '').slice(0, 10);
  let cuando = '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(f)) {
    const d = new Date(f + 'T12:00:00');
    const txt = d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
    const loc = (x: Date) => new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const hoy = loc(new Date()), man = loc(new Date(Date.now() + 86400000));
    cuando = f === hoy ? 'el día de hoy, ' + txt : f === man ? 'el día de mañana, ' + txt : 'el día ' + txt;
  }
  let h = '';
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hora || ''));
  if (m) { const hh = parseInt(m[1], 10); h = (hh % 12 || 12) + ':' + m[2] + (hh < 12 ? ' a. m.' : ' p. m.'); }
  return 'Hola' + (primer ? ' ' + primer : '') + ', le recordamos su cita en ' + cons().nombre + ' ' +
    cuando + (h ? (/^1:/.test(h) ? ', a la ' : ', a las ') + h + ' ' : '. ') + 'Por favor confirme su asistencia.';
}
