/**
 * Catálogo de pruebas: ficha breve de cada instrumento, con crédito a sus autores.
 * Las edades y tiempos son orientativos: siempre manda el manual de la prueba.
 * «ruta» = nombre con que la Ruta clínica guarda la escala (para enlazar resultados).
 */

export type Area = 'Inteligencia' | 'Atención y FE' | 'Memoria' | 'Aprendizaje' | 'Lenguaje' | 'Autismo' | 'TDAH' | 'Ánimo y ansiedad'
  | 'Conducta' | 'Adaptativa' | 'Sensorial' | 'Desarrollo temprano' | 'Visomotor' | 'Personalidad' | 'Barrido general' | 'Sueño' | 'Vocacional' | 'Trauma' | 'Tercera generación';
export type Informante = 'Padres' | 'Maestro' | 'Autoinforme' | 'Aplicación directa' | 'Entrevista' | 'Observación';

export type Prueba = {
  id: string;
  nombre: string;
  completo: string;
  autores: string;
  editorial?: string;
  areas: Area[];
  evalua: string;
  uso: string;
  edad: [number, number];      // en años (0.5 = 6 meses); 99 = sin límite superior
  edadTxt: string;
  informantes: Informante[];
  tiempo: string;
  sustitutos: string[];        // ids de pruebas que pueden cubrir su función
  notaSustitucion?: string;
  libre?: boolean;             // de uso libre
  ruta?: string;               // nombre en la Ruta clínica
  revisar?: string;            // dato por confirmar en el manual
};

export const AREAS: Area[] = ['Inteligencia', 'Atención y FE', 'Memoria', 'Aprendizaje', 'Lenguaje', 'TDAH', 'Autismo', 'Ánimo y ansiedad', 'Conducta',
  'Adaptativa', 'Sensorial', 'Desarrollo temprano', 'Visomotor', 'Barrido general', 'Personalidad', 'Sueño', 'Vocacional', 'Trauma', 'Tercera generación'];

export const PRUEBAS: Prueba[] = [
  // ---------- Inteligencia ----------
  { id: 'WISC-V', nombre: 'WISC-V', completo: 'Escala Wechsler de Inteligencia para Niños, 5.ª ed.', autores: 'David Wechsler', editorial: 'Pearson / Manual Moderno', areas: ['Inteligencia'],
    evalua: 'CI total y cinco índices: comprensión verbal, visoespacial, razonamiento fluido, memoria de trabajo y velocidad de procesamiento.',
    uso: 'Capacidad intelectual: descartar o confirmar CI bajo o discapacidad intelectual, perfil cognitivo en TDAH, TEA y aprendizaje.',
    edad: [6, 16.99], edadTxt: '6 a 16 años 11 meses', informantes: ['Aplicación directa'], tiempo: '60 a 80 min', sustitutos: ['WISC-IV', 'K-BIT', 'RAVEN', 'TONI'],
    notaSustitucion: 'K-BIT, Raven o TONI dan solo una estimación: sirven para orientar, no para diagnosticar discapacidad intelectual.' },
  { id: 'WISC-IV', nombre: 'WISC-IV', completo: 'Escala Wechsler de Inteligencia para Niños, 4.ª ed.', autores: 'David Wechsler', editorial: 'Pearson / Manual Moderno', areas: ['Inteligencia'],
    evalua: 'CI total, ICG y cuatro índices: comprensión verbal, razonamiento perceptual, memoria de trabajo y velocidad de procesamiento.',
    uso: 'Igual que WISC-V; la Ruta clínica captura sus índices y errores cualitativos.', ruta: 'WISC-IV',
    edad: [6, 16.99], edadTxt: '6 a 16 años 11 meses', informantes: ['Aplicación directa'], tiempo: '65 a 90 min', sustitutos: ['WISC-V', 'K-BIT', 'RAVEN', 'TONI'],
    notaSustitucion: 'K-BIT, Raven o TONI dan solo una estimación del CI.' },
  { id: 'WPPSI', nombre: 'WPPSI-III / IV', completo: 'Escala Wechsler de Inteligencia para Preescolar y Primaria', autores: 'David Wechsler', editorial: 'Pearson / Manual Moderno', areas: ['Inteligencia', 'Desarrollo temprano'],
    evalua: 'CI total e índices verbal, de ejecución y velocidad (III); en la IV, cinco índices primarios.',
    uso: 'Capacidad intelectual en preescolares: retraso global, CI bajo, perfil en TEA y lenguaje.',
    edad: [2.5, 7.6], edadTxt: '2 años 6 meses a 7 años 3 meses (III) · hasta 7 años 7 meses (IV)', informantes: ['Aplicación directa'], tiempo: '30 a 60 min',
    sustitutos: ['K-BIT', 'RAVEN', 'BAYLEY', 'CUMANIN', 'BANPE'], notaSustitucion: 'Sin WPPSI: K-BIT desde 4 años o Raven Coloreadas desde 4 como estimación; menores de 3 años y medio, Bayley.' },
  { id: 'WAIS-IV', nombre: 'WAIS-IV', completo: 'Escala Wechsler de Inteligencia para Adultos, 4.ª ed.', autores: 'David Wechsler', editorial: 'Pearson / Manual Moderno', areas: ['Inteligencia'],
    evalua: 'CI total, ICG y cuatro índices (comprensión verbal, razonamiento perceptual, memoria de trabajo, velocidad de procesamiento).',
    uso: 'Capacidad intelectual en adolescentes mayores y adultos.', edad: [16, 90.99], edadTxt: '16 a 90 años', informantes: ['Aplicación directa'], tiempo: '60 a 90 min',
    sustitutos: ['BETA-III', 'K-BIT', 'RAVEN'], notaSustitucion: 'BETA-III y Raven solo miden lo no verbal; K-BIT es breve.' },
  { id: 'K-BIT', nombre: 'K-BIT', completo: 'Test Breve de Inteligencia de Kaufman', autores: 'Alan S. Kaufman y Nadeen L. Kaufman', editorial: 'TEA Ediciones (adaptación)', areas: ['Inteligencia'],
    evalua: 'CI compuesto breve con vocabulario (verbal) y matrices (no verbal).', uso: 'Estimación rápida del CI cuando no hay Wechsler o como tamizaje.',
    edad: [4, 90], edadTxt: '4 a 90 años', informantes: ['Aplicación directa'], tiempo: '15 a 30 min', sustitutos: ['RAVEN', 'TONI', 'WISC-IV'] },
  { id: 'RAVEN', nombre: 'Raven', completo: 'Matrices Progresivas de Raven (Coloreadas, General y Avanzadas)', autores: 'John C. Raven', editorial: 'Pearson / Paidós (según versión)', areas: ['Inteligencia'],
    evalua: 'Razonamiento analógico no verbal (factor g).', uso: 'Estimación no verbal del CI; útil con poco lenguaje, otra lengua materna o baja escolaridad.',
    edad: [4, 65], edadTxt: 'Coloreadas 4 a 11 años · General 12 a 65 años', informantes: ['Aplicación directa'], tiempo: '20 a 45 min', sustitutos: ['TONI', 'BETA-III', 'K-BIT'] },
  { id: 'TONI', nombre: 'TONI-2 / TONI-4', completo: 'Test de Inteligencia No Verbal', autores: 'Linda Brown, Rita J. Sherbenou y Susan K. Johnsen', editorial: 'TEA Ediciones / Pro-Ed', areas: ['Inteligencia'],
    evalua: 'Solución de problemas abstractos sin lenguaje ni motricidad fina.', uso: 'CI no verbal en niños con lenguaje mínimo, TEA o problemas motores.',
    edad: [6, 89], edadTxt: '6 a 89 años (TONI-4)', informantes: ['Aplicación directa'], tiempo: '15 a 20 min', sustitutos: ['RAVEN', 'BETA-III', 'K-BIT'], revisar: 'Confirmar el rango de edad de la versión que tiene el centro (TONI-2).' },
  { id: 'BETA-III', nombre: 'BETA-III', completo: 'Test Beta III (inteligencia no verbal)', autores: 'C. E. Kellogg y N. W. Morton', editorial: 'Manual Moderno', areas: ['Inteligencia'], ruta: 'BETA-III',
    evalua: 'CI no verbal con cinco tareas de lápiz y papel.', uso: 'Estimación no verbal del CI en adolescentes mayores y adultos; se puede aplicar en grupo.',
    edad: [16, 89], edadTxt: '16 a 89 años', informantes: ['Aplicación directa'], tiempo: '25 a 30 min', sustitutos: ['RAVEN', 'TONI', 'WAIS-IV'] },

  // ---------- Neuropsicología general, atención, memoria y funciones ejecutivas ----------
  { id: 'NEUROPSI', nombre: 'NEUROPSI A y M', completo: 'NEUROPSI Atención y Memoria', autores: 'Feggy Ostrosky, Esmeralda Gómez, Esmeralda Matute, Mónica Rosselli, Alfredo Ardila y David Pineda', editorial: 'Manual Moderno', areas: ['Atención y FE', 'Memoria'], ruta: 'NEUROPSI',
    evalua: 'Atención (selectiva, sostenida, control), memoria de trabajo, funciones ejecutivas, codificación y evocación verbal y visual.',
    uso: 'Perfil de atención y memoria en TDAH, daño cerebral, aprendizaje; normas mexicanas.', edad: [6, 85], edadTxt: '6 a 85 años', informantes: ['Aplicación directa'], tiempo: '50 a 60 min',
    sustitutos: ['ENI-2', 'ENFEN', 'CARAS', 'STROOP'], notaSustitucion: 'ENI-2 cubre atención y memoria de 5 a 16 años; ENFEN solo funciones ejecutivas de 6 a 12.' },
  { id: 'ENI-2', nombre: 'ENI-2', completo: 'Evaluación Neuropsicológica Infantil, 2.ª ed.', autores: 'Esmeralda Matute, Mónica Rosselli, Alfredo Ardila y Feggy Ostrosky', editorial: 'Manual Moderno', areas: ['Aprendizaje', 'Lenguaje', 'Atención y FE', 'Memoria', 'Visomotor'], ruta: 'ENI-2',
    evalua: 'Batería amplia: habilidades construccionales, memoria, percepción, lenguaje, metalingüística, lectura, escritura, cálculo, atención y funciones ejecutivas.',
    uso: 'Trastornos del aprendizaje (lectura, escritura, cálculo) y perfil neuropsicológico completo en escolares.', edad: [5, 16], edadTxt: '5 a 16 años', informantes: ['Aplicación directa'], tiempo: '2 a 3 h (por partes)',
    sustitutos: ['BANETA', 'PUEBLA-SEVILLA', 'NEUROPSI'], notaSustitucion: 'BANETA cubre aprendizaje de 7 a 12 años.' },
  { id: 'BANFE-2', nombre: 'BANFE-2 / 3', completo: 'Batería Neuropsicológica de Funciones Ejecutivas y Lóbulos Frontales', autores: 'Julio César Flores Lázaro, Feggy Ostrosky y Asucena Lozano', editorial: 'Manual Moderno', areas: ['Atención y FE'], ruta: 'BANFE-2',
    evalua: 'Funciones ejecutivas por zona: orbitomedial, prefrontal anterior y dorsolateral (memoria de trabajo y funciones ejecutivas).',
    uso: 'Medir de forma directa las funciones ejecutivas cuando el BRIEF-2 sale alto o hay sospecha de daño frontal.', edad: [6, 80], edadTxt: '6 a 80 años', informantes: ['Aplicación directa'], tiempo: '50 a 60 min',
    sustitutos: ['ENFEN', 'STROOP', 'NEUROPSI'], revisar: 'Confirmar edades y cambios de la BANFE-3.' },
  { id: 'ENFEN', nombre: 'ENFEN', completo: 'Evaluación Neuropsicológica de las Funciones Ejecutivas en Niños', autores: 'José Antonio Portellano, Rosario Martínez Arias y Lucía Zumárraga', editorial: 'TEA Ediciones', areas: ['Atención y FE'],
    evalua: 'Fluidez, senderos, anillas e interferencia.', uso: 'Funciones ejecutivas en escolares; rápida y amena.', edad: [6, 12], edadTxt: '6 a 12 años', informantes: ['Aplicación directa'], tiempo: '20 min', sustitutos: ['BANFE-2', 'STROOP', 'NEUROPSI'] },
  { id: 'STROOP', nombre: 'Stroop', completo: 'Test de Colores y Palabras (Stroop)', autores: 'Charles J. Golden', editorial: 'TEA Ediciones (adaptación)', areas: ['Atención y FE'], ruta: 'Stroop',
    evalua: 'Control inhibitorio, velocidad de lectura y denominación, resistencia a la interferencia.', uso: 'Inhibición en TDAH y funciones ejecutivas.', edad: [7, 80], edadTxt: '7 a 80 años', informantes: ['Aplicación directa'], tiempo: '5 min', sustitutos: ['ENFEN', 'NEUROPSI', 'BANFE-2'] },
  { id: 'CARAS', nombre: 'CARAS-R', completo: 'Test de Percepción de Diferencias – Revisado', autores: 'L. L. Thurstone y M. Yela', editorial: 'TEA Ediciones', areas: ['Atención y FE'],
    evalua: 'Atención selectiva y sostenida visual, con índice de control de la impulsividad.', uso: 'Tamizaje rápido de atención, también en grupo.', edad: [6, 18], edadTxt: '6 a 18 años', informantes: ['Aplicación directa'], tiempo: '3 min', sustitutos: ['STROOP', 'NEUROPSI', 'ENFEN'] },
  { id: 'MOCA', nombre: 'MoCA', completo: 'Evaluación Cognitiva Montreal', autores: 'Ziad Nasreddine', areas: ['Memoria', 'Atención y FE'], libre: true,
    evalua: 'Tamizaje cognitivo: memoria, atención, lenguaje, visoespacial, funciones ejecutivas y orientación.', uso: 'Sospecha de deterioro cognitivo leve en adultos.', edad: [18, 99], edadTxt: 'Adultos', informantes: ['Aplicación directa'], tiempo: '10 min', sustitutos: ['NEUROPSI'] },

  // ---------- Aprendizaje, preescolar y desarrollo ----------
  { id: 'BANETA', nombre: 'BANETA', completo: 'Batería Neuropsicológica para la Evaluación de los Trastornos del Aprendizaje', autores: 'Guillermina Yáñez Téllez y Diana Prieto Corona', editorial: 'Manual Moderno', areas: ['Aprendizaje', 'Lenguaje'],
    evalua: 'Lectura, escritura, cálculo y los procesos que los sostienen (fonológico, memoria, atención, visoespacial).', uso: 'Dislexia, disgrafía y discalculia en primaria.', edad: [7, 12], edadTxt: '7 a 12 años', informantes: ['Aplicación directa'], tiempo: '1 a 2 h', sustitutos: ['ENI-2', 'PUEBLA-SEVILLA'] },
  { id: 'PUEBLA-SEVILLA', nombre: 'Puebla-Sevilla', completo: 'Evaluación Neuropsicológica Infantil Puebla-Sevilla', autores: 'Luis Quintanar Rojas, Yulia Solovieva y colaboradores (BUAP – Universidad de Sevilla)', areas: ['Aprendizaje', 'Lenguaje', 'Atención y FE'],
    evalua: 'Factores neuropsicológicos según Luria (regulación, cinestésico, oído fonemático, espacial, retención, etc.).', uso: 'Análisis sindrómico de dificultades escolares desde la escuela histórico-cultural.',
    edad: [5, 12], edadTxt: 'Preescolar y primaria', informantes: ['Aplicación directa'], tiempo: '60 a 90 min', sustitutos: ['ENI-2', 'BANETA'], revisar: 'Confirmar edades exactas en el manual.' },
  { id: 'BANPE', nombre: 'BANPE', completo: 'Batería Neuropsicológica para Preescolares', autores: 'Feggy Ostrosky, Asucena Lozano y Azucena González', editorial: 'Manual Moderno', areas: ['Desarrollo temprano', 'Atención y FE', 'Lenguaje'], ruta: 'BANPE',
    evalua: 'Atención, memoria, lenguaje, funciones ejecutivas y motoras en preescolares.', uso: 'Perfil neuropsicológico antes de la primaria; base para TDAH, TEA y retraso en preescolar.',
    edad: [3, 5.99], edadTxt: '3 a 5 años 11 meses', informantes: ['Aplicación directa'], tiempo: '45 a 60 min', sustitutos: ['CUMANIN', 'PUEBLA-SEVILLA'] },
  { id: 'CUMANIN', nombre: 'CUMANIN', completo: 'Cuestionario de Madurez Neuropsicológica Infantil', autores: 'José Antonio Portellano, Rosa Mateos y Rosario Martínez Arias', editorial: 'TEA Ediciones', areas: ['Desarrollo temprano'],
    evalua: 'Madurez neuropsicológica: psicomotricidad, lenguaje, atención, estructuración espacial, visopercepción, memoria, ritmo, lateralidad.', uso: 'Detectar inmadurez o retraso en preescolar.',
    edad: [3, 6.99], edadTxt: '3 a 6 años', informantes: ['Aplicación directa'], tiempo: '30 a 50 min', sustitutos: ['BANPE', 'WPPSI'] },
  { id: 'BAYLEY', nombre: 'Bayley-III', completo: 'Escalas Bayley de Desarrollo Infantil, 3.ª ed.', autores: 'Nancy Bayley', editorial: 'Pearson', areas: ['Desarrollo temprano'],
    evalua: 'Desarrollo cognitivo, lenguaje (receptivo y expresivo) y motor (fino y grueso); socioemocional y adaptativo por cuestionario.', uso: 'Retraso del desarrollo en bebés y niños pequeños.',
    edad: [0.08, 3.5], edadTxt: '1 a 42 meses', informantes: ['Aplicación directa', 'Padres'], tiempo: '30 a 90 min', sustitutos: ['BANPE', 'CUMANIN', 'VINELAND'] },
  { id: 'MACARTHUR', nombre: 'MacArthur-Bates', completo: 'Inventarios del Desarrollo de Habilidades Comunicativas MacArthur-Bates', autores: 'Larry Fenson y colaboradores (adaptación al español: Donna Jackson-Maldonado y otros)', areas: ['Lenguaje', 'Desarrollo temprano'],
    evalua: 'Vocabulario comprendido y producido, gestos y primeras frases.', uso: 'Retraso del lenguaje en niños pequeños, contestado por los padres.', edad: [0.66, 2.5], edadTxt: '8 a 30 meses', informantes: ['Padres'], tiempo: '20 a 30 min', sustitutos: ['PLON-R', 'BAYLEY'] },

  // ---------- Lenguaje ----------
  { id: 'CELF-5', nombre: 'CELF-5', completo: 'Evaluación Clínica de los Fundamentos del Lenguaje, 5.ª ed.', autores: 'Elisabeth H. Wiig, Eleanor Semel y Wayne A. Secord', editorial: 'Pearson', areas: ['Lenguaje'],
    evalua: 'Lenguaje receptivo y expresivo, contenido, estructura y memoria del lenguaje; pragmática.', uso: 'Trastorno del lenguaje y su perfil en escolares y adolescentes.', edad: [5, 21], edadTxt: '5 a 21 años', informantes: ['Aplicación directa'], tiempo: '30 a 45 min (núcleo)', sustitutos: ['ENI-2', 'PLON-R'] },
  { id: 'PLON-R', nombre: 'PLON-R', completo: 'Prueba de Lenguaje Oral Navarra – Revisada', autores: 'Gloria Aguinaga, María Luisa Armentia, Ana Fraile, Pedro Olangua y Nicolás Uriz', editorial: 'TEA Ediciones', areas: ['Lenguaje', 'Desarrollo temprano'],
    evalua: 'Forma (fonología, morfosintaxis), contenido (léxico) y uso del lenguaje oral.', uso: 'Detección rápida de problemas de lenguaje en preescolar.', edad: [3, 6.99], edadTxt: '3 a 6 años', informantes: ['Aplicación directa'], tiempo: '10 a 12 min', sustitutos: ['CELF-5', 'ENI-2', 'MACARTHUR'] },

  // ---------- TDAH ----------
  { id: 'SNAP-IV', nombre: 'SNAP-IV', completo: 'Escala SNAP-IV (Swanson, Nolan y Pelham)', autores: 'James M. Swanson, Edith Nolan y William E. Pelham', areas: ['TDAH', 'Conducta'], ruta: 'SNAP-IV', libre: true,
    evalua: 'Los 18 síntomas DSM de TDAH (inatención e hiperactividad-impulsividad) y síntomas oposicionistas.', uso: 'Tamizaje de TDAH desde casa y escuela; primer paso de la rama TDAH.',
    edad: [5, 18], edadTxt: '5 a 18 años', informantes: ['Padres', 'Maestro'], tiempo: '5 a 10 min', sustitutos: ['TDAH-5', 'CONNERS', 'ADHDT'] },
  { id: 'TDAH-5', nombre: 'TDAH-5 (DuPaul)', completo: 'Escala de Calificación del TDAH-5', autores: 'George J. DuPaul, Thomas J. Power, Arthur D. Anastopoulos y Robert Reid', editorial: 'Guilford', areas: ['TDAH'],
    evalua: 'Síntomas DSM-5 de TDAH y su impacto funcional.', uso: 'Igual que SNAP-IV, con medición de deterioro funcional.', edad: [5, 17], edadTxt: '5 a 17 años', informantes: ['Padres', 'Maestro'], tiempo: '5 a 10 min', sustitutos: ['SNAP-IV', 'CONNERS'] },
  { id: 'CONNERS', nombre: 'Conners', completo: 'Escalas de Conners para padres y maestros (abreviada y larga)', autores: 'C. Keith Conners', editorial: 'MHS (Conners 3)', areas: ['TDAH', 'Conducta'], ruta: 'Conners',
    evalua: 'Hiperactividad, inatención, conducta oposicionista y problemas asociados; la abreviada da un índice de sospecha.', uso: 'Segunda escala de TDAH cuando SNAP-IV es dudosa o hay conducta oposicionista.',
    edad: [3, 17], edadTxt: '3 a 17 años según la forma (Conners 3: 6 a 18)', informantes: ['Padres', 'Maestro'], tiempo: '5 a 20 min', sustitutos: ['SNAP-IV', 'TDAH-5', 'CBCL'] },
  { id: 'ADHDT', nombre: 'ADHDT', completo: 'Test de Trastorno por Déficit de Atención con Hiperactividad', autores: 'James E. Gilliam', editorial: 'Pro-Ed', areas: ['TDAH'],
    evalua: 'Hiperactividad, impulsividad e inatención con un cociente de probabilidad de TDAH.', uso: 'Escala complementaria de TDAH para padres o maestros.', edad: [3, 23], edadTxt: '3 a 23 años', informantes: ['Padres', 'Maestro'], tiempo: '5 a 10 min', sustitutos: ['SNAP-IV', 'CONNERS'] },
  { id: 'ASRS-TDAH', nombre: 'ASRS-V1.1', completo: 'Escala de Autorreporte de Síntomas de TDAH en Adultos (OMS)', autores: 'Ronald C. Kessler, Lenard Adler y colaboradores (OMS)', areas: ['TDAH'], libre: true,
    evalua: '18 síntomas DSM de TDAH; la parte A (6 preguntas) es el tamizaje.', uso: 'Tamizaje de TDAH en adultos.', edad: [18, 99], edadTxt: 'Adultos (18 años o más)', informantes: ['Autoinforme'], tiempo: '5 min', sustitutos: ['DIVA'] },
  { id: 'DIVA', nombre: 'DIVA-5', completo: 'Entrevista Diagnóstica para TDAH en Adultos', autores: 'J. J. Sandra Kooij y colaboradores (Fundación DIVA)', areas: ['TDAH'], libre: true,
    evalua: 'Criterios DSM-5 de TDAH en la adultez y en la infancia, con ejemplos y deterioro por áreas.', uso: 'Diagnóstico de TDAH en adultos.', edad: [18, 99], edadTxt: 'Adultos', informantes: ['Entrevista'], tiempo: '60 a 90 min', sustitutos: ['ASRS-TDAH'] },

  // ---------- Funciones ejecutivas en la vida diaria ----------
  { id: 'BRIEF-2', nombre: 'BRIEF-2', completo: 'Evaluación Conductual de la Función Ejecutiva, 2.ª ed.', autores: 'Gerard A. Gioia, Peter K. Isquith, Steven C. Guy y Lauren Kenworthy', editorial: 'TEA Ediciones (adaptación)', areas: ['Atención y FE', 'TDAH'], ruta: 'BRIEF-2',
    evalua: 'Funciones ejecutivas en la vida diaria: inhibición, flexibilidad, control emocional, memoria de trabajo, planificación, organización y supervisión.',
    uso: 'Ver cómo fallan las funciones ejecutivas en casa y escuela; si sale alto, se mide de forma directa (BANFE).', edad: [5, 18], edadTxt: '5 a 18 años (autoinforme 11 a 18)',
    informantes: ['Padres', 'Maestro', 'Autoinforme'], tiempo: '10 a 15 min', sustitutos: ['SNAP-IV', 'CBCL'], notaSustitucion: 'No tiene equivalente directo: SNAP-IV y CBCL cubren solo una parte.' },

  // ---------- Autismo ----------
  { id: 'ADOS-2', nombre: 'ADOS-2', completo: 'Escala de Observación para el Diagnóstico del Autismo, 2.ª ed.', autores: 'Catherine Lord, Michael Rutter, Pamela DiLavore, Susan Risi, Katherine Gotham y Somer Bishop', editorial: 'TEA Ediciones (adaptación)', areas: ['Autismo'],
    evalua: 'Observación estandarizada de comunicación, interacción social, juego y conductas repetitivas (módulos T, 1, 2, 3 y 4).', uso: 'Diagnóstico de TEA (estándar de referencia junto con ADI-R).',
    edad: [1, 99], edadTxt: 'Desde 12 meses hasta adultos', informantes: ['Observación'], tiempo: '40 a 60 min', sustitutos: ['SRS-2', 'SCQ', 'IDEA', 'CARS'],
    notaSustitucion: 'No tiene sustituto real: sin ADOS-2 se combina SRS-2 de dos informantes + SCQ + I.D.E.A. o CARS-2 + observación con criterios DSM-5-TR.' },
  { id: 'ADI-R', nombre: 'ADI-R', completo: 'Entrevista Diagnóstica de Autismo – Revisada', autores: 'Michael Rutter, Ann Le Couteur y Catherine Lord', editorial: 'TEA Ediciones (adaptación)', areas: ['Autismo'],
    evalua: 'Historia del desarrollo: comunicación, interacción social y conductas restringidas y repetitivas, con algoritmo diagnóstico.', uso: 'Diagnóstico de TEA desde la historia contada por los padres.',
    edad: [2, 99], edadTxt: 'Edad mental desde 2 años', informantes: ['Entrevista'], tiempo: '90 a 150 min', sustitutos: ['SCQ', 'ASRS-TEA'], notaSustitucion: 'El SCQ resume la misma historia en un cuestionario; no es diagnóstico.' },
  { id: 'SRS-2', nombre: 'SRS-2', completo: 'Escala de Responsividad Social, 2.ª ed.', autores: 'John N. Constantino y Christian P. Gruber', editorial: 'TEA Ediciones (adaptación)', areas: ['Autismo'], ruta: 'SRS-2',
    evalua: 'Conciencia social, cognición social, comunicación, motivación social y conductas restringidas; da una T total.', uso: 'Abre o cierra la rama TEA (T ≥ 60 en dos informantes) y mide gravedad.',
    edad: [2.5, 99], edadTxt: 'Desde 2 años 6 meses (formas preescolar, escolar y adulto)', informantes: ['Padres', 'Maestro'], tiempo: '15 a 20 min', sustitutos: ['ASRS-TEA', 'SCQ', 'AQ'] },
  { id: 'SCQ', nombre: 'SCQ', completo: 'Cuestionario de Comunicación Social', autores: 'Michael Rutter, Anthony Bailey y Catherine Lord', editorial: 'TEA Ediciones (adaptación)', areas: ['Autismo'], ruta: 'SCQ',
    evalua: 'Historia de comunicación e interacción social y conductas repetitivas (toda la vida); corte 15.', uso: 'Tamizaje de TEA por historia del desarrollo.',
    edad: [4, 99], edadTxt: 'Desde 4 años (edad mental desde 2)', informantes: ['Padres'], tiempo: '10 min', sustitutos: ['MCHAT', 'SRS-2', 'ADI-R'] },
  { id: 'ASRS-TEA', nombre: 'ASRS (autismo)', completo: 'Escalas de Valoración del Espectro Autista', autores: 'Sam Goldstein y Jack A. Naglieri', editorial: 'MHS', areas: ['Autismo'], ruta: 'ASRS',
    evalua: 'Conductas asociadas a TEA según DSM: social, comunicación, rigidez, sensibilidad sensorial, atención.', uso: 'Segunda escala de autismo si la SRS-2 es dudosa.',
    edad: [2, 18], edadTxt: '2 a 18 años', informantes: ['Padres', 'Maestro'], tiempo: '15 a 20 min', sustitutos: ['SRS-2', 'SCQ'], revisar: 'El centro aún no la tiene: se está buscando.' },
  { id: 'IDEA', nombre: 'I.D.E.A.', completo: 'Inventario de Espectro Autista', autores: 'Ángel Rivière', areas: ['Autismo'], ruta: 'I.D.E.A.',
    evalua: 'Doce dimensiones del espectro autista en cuatro niveles (social, comunicación, anticipación-flexibilidad, simbolización).', uso: 'Describir el perfil TEA y orientar la intervención.',
    edad: [2, 99], edadTxt: 'Cualquier edad', informantes: ['Observación', 'Entrevista'], tiempo: '20 a 30 min', sustitutos: ['CARS', 'SRS-2'] },
  { id: 'CARS', nombre: 'CARS-2', completo: 'Escala de Valoración del Autismo Infantil, 2.ª ed.', autores: 'Eric Schopler, Mary E. Van Bourgondien, Glenna J. Wellman y Steven R. Love', editorial: 'Manual Moderno / WPS', areas: ['Autismo'],
    evalua: 'Quince áreas observadas (relación con personas, imitación, respuesta emocional, uso de objetos, adaptación al cambio, sensorial, comunicación…).', uso: 'Graduar la severidad del autismo tras observar al niño.',
    edad: [2, 99], edadTxt: 'Desde 2 años', informantes: ['Observación'], tiempo: '10 min después de observar', sustitutos: ['IDEA', 'ADOS-2'] },
  { id: 'MCHAT', nombre: 'M-CHAT-R/F', completo: 'Lista de Verificación Modificada para el Autismo en Niños Pequeños, revisada con entrevista de seguimiento', autores: 'Diana Robins, Deborah Fein y Marianne Barton', areas: ['Autismo', 'Desarrollo temprano'], libre: true,
    evalua: '20 conductas tempranas de comunicación social; entrevista de seguimiento si sale en riesgo medio.', uso: 'Tamizaje de autismo en niños pequeños.', edad: [1.33, 2.5], edadTxt: '16 a 30 meses', informantes: ['Padres'], tiempo: '5 a 10 min', sustitutos: ['SCQ'] },
  { id: 'AQ', nombre: 'AQ', completo: 'Cociente de Espectro Autista', autores: 'Simon Baron-Cohen y colaboradores', areas: ['Autismo'], libre: true,
    evalua: 'Rasgos autistas: habilidades sociales, cambio de atención, detalle, comunicación e imaginación.', uso: 'Tamizaje de rasgos autistas en adolescentes y adultos (hay versiones para niños por padres).',
    edad: [16, 99], edadTxt: 'Adultos (versiones adolescente 12 a 15 y niños 4 a 11)', informantes: ['Autoinforme', 'Padres'], tiempo: '10 a 15 min', sustitutos: ['SRS-2', 'CATQ'] },
  { id: 'EQ', nombre: 'EQ', completo: 'Cociente de Empatía', autores: 'Simon Baron-Cohen y Sally Wheelwright', areas: ['Autismo'], libre: true,
    evalua: 'Empatía cognitiva y afectiva.', uso: 'Complemento del AQ en adultos.', edad: [16, 99], edadTxt: 'Adultos', informantes: ['Autoinforme'], tiempo: '10 min', sustitutos: ['AQ'] },
  { id: 'CATQ', nombre: 'CAT-Q', completo: 'Cuestionario de Rasgos Autistas Camuflados', autores: 'Laura Hull, William Mandy y colaboradores', areas: ['Autismo'], libre: true,
    evalua: 'Camuflaje social: compensación, enmascaramiento y asimilación.', uso: 'Sospecha de autismo enmascarado (sobre todo mujeres y adultos).', edad: [16, 99], edadTxt: 'Adolescentes mayores y adultos', informantes: ['Autoinforme'], tiempo: '10 min', sustitutos: ['AQ'] },

  // ---------- Conducta adaptativa ----------
  { id: 'VINELAND', nombre: 'Vineland-3', completo: 'Escalas de Conducta Adaptativa Vineland, 3.ª ed.', autores: 'Sara S. Sparrow, Domenic V. Cicchetti y Celine A. Saulnier', editorial: 'Pearson', areas: ['Adaptativa'], ruta: 'Vineland-3',
    evalua: 'Comunicación, habilidades de la vida diaria, socialización y motricidad; compuesto de conducta adaptativa (ABC).', uso: 'Indispensable para diagnosticar discapacidad intelectual; nivel de apoyo en TEA.',
    edad: [0, 90], edadTxt: 'Del nacimiento a 90 años (maestros 3 a 21)', informantes: ['Padres', 'Maestro', 'Entrevista'], tiempo: '20 a 60 min', sustitutos: ['ABAS-3'] },
  { id: 'ABAS-3', nombre: 'ABAS-3', completo: 'Sistema de Evaluación de la Conducta Adaptativa, 3.ª ed.', autores: 'Patti L. Harrison y Thomas Oakland', editorial: 'TEA Ediciones (adaptación)', areas: ['Adaptativa'], ruta: 'ABAS-3',
    evalua: 'Habilidades conceptuales, sociales y prácticas; compuesto general (GAC).', uso: 'Conducta adaptativa en casa o escuela (complementa o sustituye a Vineland).',
    edad: [0, 89], edadTxt: 'Del nacimiento a 89 años', informantes: ['Padres', 'Maestro', 'Autoinforme'], tiempo: '15 a 20 min', sustitutos: ['VINELAND'] },

  // ---------- Barridos generales ----------
  { id: 'CBCL', nombre: 'CBCL / TRF / YSR', completo: 'Sistema Achenbach: Lista de Conductas Infantiles (padres), Reporte del Maestro y Autoinforme del Joven', autores: 'Thomas M. Achenbach y Leslie A. Rescorla', editorial: 'ASEBA', areas: ['Barrido general', 'Conducta', 'Ánimo y ansiedad'], ruta: 'CBCL',
    evalua: 'Problemas internalizantes (ansiedad, depresión, somáticos) y externalizantes (agresión, reglas), atención, social y pensamiento.', uso: 'Barrido amplio para no perder comorbilidades y diagnóstico diferencial.',
    edad: [6, 18], edadTxt: '6 a 18 años (versión 1½ a 5 aparte; YSR 11 a 18)', informantes: ['Padres', 'Maestro', 'Autoinforme'], tiempo: '15 a 20 min', sustitutos: ['SDQ', 'DSM5-N1'] },
  { id: 'SDQ', nombre: 'SDQ', completo: 'Cuestionario de Capacidades y Dificultades', autores: 'Robert Goodman', areas: ['Barrido general', 'Conducta', 'Ánimo y ansiedad'], ruta: 'SDQ', libre: true,
    evalua: 'Cinco escalas: emocional, conducta, hiperactividad, compañeros y prosocial.', uso: 'Barrido breve desde casa, escuela y el propio adolescente.',
    edad: [4, 17], edadTxt: '4 a 17 años (autoinforme 11 a 17; versión 2 a 4)', informantes: ['Padres', 'Maestro', 'Autoinforme'], tiempo: '5 min', sustitutos: ['CBCL', 'DSM5-N1'] },
  { id: 'DSM5-N1', nombre: 'DSM-5-TR Nivel 1', completo: 'Medida de síntomas transversales de Nivel 1 del DSM-5-TR', autores: 'American Psychiatric Association', areas: ['Barrido general'], ruta: 'DSM-5 Nivel 1', libre: true,
    evalua: 'Doce dominios de síntomas (ánimo, ansiedad, sueño, atención, ira, irritabilidad, manía, psicosis, sustancias, ideación suicida…).', uso: 'Barrido rápido para saber qué indagar; alerta de riesgo.',
    edad: [6, 99], edadTxt: 'Padres 6 a 17 · autoinforme 11 a 17 · adultos', informantes: ['Padres', 'Autoinforme'], tiempo: '5 min', sustitutos: ['SDQ', 'CBCL'] },
  { id: 'LSB-50', nombre: 'LSB-50', completo: 'Listado de Síntomas Breve', autores: 'José Luis G. de Rivera y Manuel R. Abuín', editorial: 'TEA Ediciones', areas: ['Barrido general', 'Ánimo y ansiedad'], ruta: 'LSB-50',
    evalua: 'Síntomas psicopatológicos: ansiedad, depresión, sueño, somatización, obsesión, hipersensibilidad, hostilidad, riesgo.', uso: 'Malestar emocional en adolescentes mayores y adultos.',
    edad: [13, 99], edadTxt: 'Adolescentes y adultos', informantes: ['Autoinforme'], tiempo: '10 min', sustitutos: ['DSM5-N1', 'AMAS-A'], revisar: 'Confirmar la edad mínima en el manual (la Ruta la usa desde 14).' },

  // ---------- Ánimo y ansiedad ----------
  { id: 'CDI', nombre: 'CDI', completo: 'Inventario de Depresión Infantil', autores: 'Maria Kovacs', editorial: 'TEA Ediciones / MHS', areas: ['Ánimo y ansiedad'], ruta: 'CDI',
    evalua: 'Síntomas depresivos (ánimo, anhedonia, autoestima, problemas interpersonales); el ítem 9 pregunta por ideas de muerte.', uso: 'Síntomas depresivos en niños y adolescentes.',
    edad: [7, 17], edadTxt: '7 a 17 años', informantes: ['Autoinforme'], tiempo: '10 a 15 min', sustitutos: ['DSM5-N1', 'LSB-50'] },
  { id: 'SCARED', nombre: 'SCARED', completo: 'Escala para Trastornos Emocionales Relacionados con Ansiedad en Niños', autores: 'Boris Birmaher y colaboradores', areas: ['Ánimo y ansiedad'], ruta: 'SCARED', libre: true,
    evalua: 'Ansiedad por subtipos: pánico/somático, generalizada, separación, social y evitación escolar; corte 25.', uso: 'Ansiedad desde los padres o el propio niño, por subtipo.',
    edad: [8, 18], edadTxt: '8 a 18 años', informantes: ['Padres', 'Autoinforme'], tiempo: '10 min', sustitutos: ['SPENCE', 'CMAS-R'] },
  { id: 'SPENCE', nombre: 'SCAS (Spence)', completo: 'Escala de Ansiedad Infantil de Spence', autores: 'Susan H. Spence', areas: ['Ánimo y ansiedad'], libre: true,
    evalua: 'Pánico, agorafobia, separación, fobia social, miedo al daño físico, obsesivo-compulsivo y ansiedad generalizada.', uso: 'Ansiedad por subtipos, incluido TOC.',
    edad: [8, 15], edadTxt: '8 a 15 años (versión padres; preescolar 2½ a 6½)', informantes: ['Autoinforme', 'Padres'], tiempo: '10 min', sustitutos: ['SCARED', 'CMAS-R'] },
  { id: 'CMAS-R', nombre: 'CMAS-R-2', completo: 'Escala de Ansiedad Manifiesta en Niños – Revisada, 2.ª ed.', autores: 'Cecil R. Reynolds y Bert O. Richmond', editorial: 'Manual Moderno', areas: ['Ánimo y ansiedad'], ruta: 'CMAS-R',
    evalua: 'Ansiedad fisiológica, inquietud y ansiedad social, con escalas de validez.', uso: 'Ansiedad en niños y adolescentes (normas mexicanas).',
    edad: [6, 19], edadTxt: '6 a 19 años', informantes: ['Autoinforme'], tiempo: '10 a 15 min', sustitutos: ['SCARED', 'SPENCE'] },
  { id: 'AMAS-A', nombre: 'AMAS-A', completo: 'Escala de Ansiedad Manifiesta en Adultos', autores: 'Cecil R. Reynolds, Bert O. Richmond y Patricia A. Lowe', editorial: 'Manual Moderno', areas: ['Ánimo y ansiedad'], ruta: 'AMAS-A',
    evalua: 'Preocupación, ansiedad fisiológica y social, con escala de validez.', uso: 'Ansiedad en adultos.', edad: [19, 59], edadTxt: '19 a 59 años', informantes: ['Autoinforme'], tiempo: '10 min', sustitutos: ['LSB-50'] },
  { id: 'CAG', nombre: 'CAG', completo: 'Cuestionario de Autoconcepto', autores: 'Belén García Torres', editorial: 'EOS', areas: ['Ánimo y ansiedad', 'Personalidad'],
    evalua: 'Autoconcepto físico, social, intelectual, familiar, personal y de autoevaluación.', uso: 'Autoestima y autoconcepto en escolares.', edad: [7, 12], edadTxt: 'Primaria', informantes: ['Autoinforme'], tiempo: '15 min', sustitutos: [], revisar: 'Confirmar autor, editorial y edades en el manual.' },

  // ---------- Sensorial ----------
  { id: 'PS2', nombre: 'Perfil Sensorial 2', completo: 'Perfil Sensorial 2', autores: 'Winnie Dunn', editorial: 'Pearson', areas: ['Sensorial', 'Autismo'], ruta: 'Perfil Sensorial 2',
    evalua: 'Patrones de procesamiento sensorial (búsqueda, evitación, sensibilidad, registro) por sistema sensorial.', uso: 'Reacciones sensoriales que imitan TDAH o ansiedad; criterio B4 de TEA.',
    edad: [0, 14.99], edadTxt: 'Del nacimiento a 14 años 11 meses (formas por edad y escolar)', informantes: ['Padres', 'Maestro'], tiempo: '15 a 20 min', sustitutos: ['SPM-2'] },
  { id: 'SPM-2', nombre: 'SPM-2', completo: 'Medida de Procesamiento Sensorial, 2.ª ed.', autores: 'L. Diane Parham, Cheryl Ecker, Heather Miller Kuhaneck, Diana A. Henry y Tara J. Glennon', editorial: 'WPS', areas: ['Sensorial'],
    evalua: 'Procesamiento sensorial, praxis y participación social en casa, escuela y comunidad.', uso: 'Alternativa al Perfil Sensorial con más edades.', edad: [0.33, 87], edadTxt: '4 meses a 87 años', informantes: ['Padres', 'Maestro', 'Autoinforme'], tiempo: '15 a 20 min', sustitutos: ['PS2'] },

  // ---------- Visomotor ----------
  { id: 'BENDER', nombre: 'Bender (Koppitz)', completo: 'Test Gestáltico Visomotor de Bender, sistema de Koppitz', autores: 'Lauretta Bender; calificación de Elizabeth M. Koppitz', areas: ['Visomotor'],
    evalua: 'Integración visomotora y maduración perceptomotora.', uso: 'Madurez visomotora y apoyo en dificultades de escritura.', edad: [5, 11], edadTxt: '5 a 11 años (Koppitz-2: 5 a 85)', informantes: ['Aplicación directa'], tiempo: '10 min', sustitutos: ['FROSTIG'] },
  { id: 'FROSTIG', nombre: 'Frostig (DTVP)', completo: 'Test del Desarrollo de la Percepción Visual', autores: 'Marianne Frostig; DTVP-2/3: Donald D. Hammill, Nils A. Pearson y Judith K. Voress', areas: ['Visomotor'],
    evalua: 'Percepción visual: coordinación ojo-mano, figura-fondo, constancia de forma, posición y relaciones espaciales.', uso: 'Problemas visoperceptivos que afectan lectura y escritura.',
    edad: [4, 12], edadTxt: '4 a 12 años según la versión', informantes: ['Aplicación directa'], tiempo: '30 a 45 min', sustitutos: ['BENDER', 'ENI-2'] },

  // ---------- Sueño, personalidad y otros ----------
  { id: 'SUENO', nombre: 'Hábitos de sueño', completo: 'Cuestionario de Hábitos de Sueño Infantil (CSHQ)', autores: 'Judith A. Owens y colaboradores', areas: ['Sueño'], libre: true,
    evalua: 'Resistencia a dormir, inicio, duración, ansiedad, despertares, parasomnias, respiración y somnolencia diurna.', uso: 'Descartar que el mal dormir explique la inatención o la irritabilidad.',
    edad: [4, 12], edadTxt: '4 a 12 años', informantes: ['Padres'], tiempo: '10 min', sustitutos: [] },
  { id: 'EPI', nombre: 'EPI', completo: 'Cuestionario de Personalidad de Eysenck', autores: 'Hans J. Eysenck y Sybil B. G. Eysenck', editorial: 'TEA Ediciones', areas: ['Personalidad'],
    evalua: 'Extraversión, neuroticismo y escala de sinceridad.', uso: 'Rasgos de personalidad en adolescentes mayores y adultos.', edad: [16, 99], edadTxt: 'Adolescentes mayores y adultos', informantes: ['Autoinforme'], tiempo: '15 min', sustitutos: [] },
  { id: 'SACKS', nombre: 'Frases incompletas de Sacks', completo: 'Test de Frases Incompletas de Sacks', autores: 'Joseph M. Sacks y Sidney Levy', areas: ['Personalidad'],
    evalua: 'Actitudes hacia familia, sexo, relaciones, autoconcepto (técnica proyectiva).', uso: 'Explorar conflictos y actitudes en adolescentes y adultos.', edad: [14, 99], edadTxt: 'Adolescentes y adultos', informantes: ['Autoinforme'], tiempo: '20 a 40 min', sustitutos: [] },
  { id: 'CREENCIAS', nombre: 'Creencias irracionales', completo: 'Cuestionario de Creencias Irracionales', autores: 'Basado en Albert Ellis (versiones de R. Jones y adaptaciones)', areas: ['Personalidad', 'Ánimo y ansiedad'],
    evalua: 'Creencias irracionales según la terapia racional emotiva.', uso: 'Planear terapia cognitivo-conductual en adolescentes y adultos.', edad: [14, 99], edadTxt: 'Adolescentes y adultos', informantes: ['Autoinforme'], tiempo: '15 a 20 min', sustitutos: [], revisar: 'Confirmar la versión que tiene el centro.' },
  { id: 'CHASIDE', nombre: 'CHASIDE', completo: 'Test de Orientación Vocacional CHASIDE', autores: 'Adaptación de uso escolar (autor no especificado en la copia del centro)', areas: ['Vocacional'],
    evalua: 'Intereses y aptitudes por áreas ocupacionales.', uso: 'Orientación vocacional en secundaria y preparatoria.', edad: [13, 19], edadTxt: 'Secundaria y preparatoria', informantes: ['Autoinforme'], tiempo: '20 min', sustitutos: [], revisar: 'Confirmar autoría en el material.' },
  { id: 'CATS', nombre: 'CATS', completo: 'Tamizaje de Trauma para Niños y Adolescentes (Child and Adolescent Trauma Screen)', autores: 'Cedric Sachser, Lucy Berliner, Lutz Goldbeck y colaboradores', areas: ['Trauma', 'Ánimo y ansiedad'], libre: true,
    evalua: 'Hechos difíciles vividos y síntomas de estrés postraumático del DSM-5 en las últimas dos semanas, con su afectación.', uso: 'Descartar trauma cuando el motivo es atención, conducta o ánimo (el trauma puede imitar al TDAH). 15 a 24 moderado; 25 o más, probable TEPT.',
    edad: [7, 17], edadTxt: '7 a 17 años (hay forma para cuidadores de 3 a 6)', informantes: ['Autoinforme', 'Padres'], tiempo: '5 a 10 min', sustitutos: [] },
  { id: 'AAQ-II', nombre: 'AAQ-II', completo: 'Cuestionario de Aceptación y Acción II', autores: 'Frank W. Bond y colaboradores', areas: ['Tercera generación'], libre: true,
    evalua: 'Inflexibilidad psicológica y evitación experiencial (7 frases).', uso: 'Medida de proceso en terapia de aceptación y compromiso (ACT): antes, durante y después.', edad: [18, 99], edadTxt: 'Adultos', informantes: ['Autoinforme'], tiempo: '3 min', sustitutos: [] },
  { id: 'AFQ-Y8', nombre: 'AFQ-Y8', completo: 'Cuestionario de Evitación y Fusión para Jóvenes (forma breve)', autores: 'Laurie A. Greco, Wendy Lambert y Ruth A. Baer', areas: ['Tercera generación'], libre: true,
    evalua: 'Evitación experiencial y fusión cognitiva en niños y adolescentes.', uso: 'Medida de proceso para ACT con niños y adolescentes.', edad: [9, 17], edadTxt: '9 a 17 años', informantes: ['Autoinforme'], tiempo: '3 min', sustitutos: [] },
  { id: 'CAMM', nombre: 'CAMM', completo: 'Medida de Atención Plena para Niños y Adolescentes', autores: 'Laurie A. Greco, Ruth A. Baer y Gregory T. Smith', areas: ['Tercera generación'], libre: true,
    evalua: 'Atención al presente y aceptación sin juicio de pensamientos y emociones.', uso: 'Medida de proceso en intervenciones de atención plena con niños y adolescentes.', edad: [10, 17], edadTxt: '10 a 17 años', informantes: ['Autoinforme'], tiempo: '3 min', sustitutos: [] },
  { id: 'MAAS', nombre: 'MAAS', completo: 'Escala de Conciencia y Atención Plena', autores: 'Kirk Warren Brown y Richard M. Ryan', areas: ['Tercera generación'], libre: true,
    evalua: 'Atención y conciencia del momento presente en la vida diaria.', uso: 'Medida de proceso en programas de atención plena en adultos.', edad: [18, 99], edadTxt: 'Adultos', informantes: ['Autoinforme'], tiempo: '5 min', sustitutos: [] },
  { id: 'SCS-SF', nombre: 'SCS-SF', completo: 'Escala de Autocompasión, forma breve', autores: 'Filip Raes, Elizabeth Pommier, Kristin Neff y Dinska Van Gucht', areas: ['Tercera generación'], libre: true,
    evalua: 'Autocompasión total y sus seis componentes (amabilidad, humanidad compartida, atención plena y sus opuestos).', uso: 'Medida de proceso en terapia centrada en la compasión y atención plena.', edad: [14, 99], edadTxt: 'Adolescentes mayores y adultos', informantes: ['Autoinforme'], tiempo: '3 min', sustitutos: [] },
];

export const PRUEBA_POR_ID: Record<string, Prueba> = Object.fromEntries(PRUEBAS.map((p) => [p.id, p]));
/** Busca la ficha que corresponde a un nombre de la Ruta (p. ej. «Vineland-3») */
export const pruebaDeRuta = (nombre: string) => PRUEBAS.find((p) => p.ruta === nombre);
/** ¿La prueba se puede aplicar a esta edad? */
export const aplicaEdad = (p: Prueba, edad: number | null) => edad === null || (edad >= p.edad[0] && edad <= p.edad[1]);
