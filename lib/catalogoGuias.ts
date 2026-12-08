/**
 * Fichas conocidas de guías clínicas y manuales: al subir un PDF con uno de estos nombres,
 * la ficha (título, autores, institución, reseña) se llena sola. Siempre se da crédito a sus autores.
 */
export type Categoria = 'GUIA' | 'MANUAL' | 'MANUAL_PROPIO' | 'LIBRO' | 'ARTICULO';
export const CATEGORIAS: [Categoria, string][] = [
  ['GUIA', 'Guías clínicas'], ['MANUAL', 'Manuales especializados'], ['MANUAL_PROPIO', 'Manuales del centro'], ['LIBRO', 'Libros'], ['ARTICULO', 'Artículos'],
];

export type FichaDoc = { categoria: Categoria; titulo: string; autores: string; editorial?: string; anio?: string; resena: string; areas: string[]; edades?: string };

const INPRF = 'Instituto Nacional de Psiquiatría Ramón de la Fuente Muñiz (México). Serie Guías clínicas para la atención de trastornos mentales; editores: Shoshana Berenzon, Jesús del Bosque, Javier Alfaro y Ma. Elena Medina-Mora';
const MINEDUC = 'Ministerio de Educación de Chile, Unidad de Educación Especial. Serie Necesidades educativas especiales en el nivel de educación parvularia';
const ANDALUCIA = 'Junta de Andalucía, Consejería de Educación. Serie Manual de atención al alumnado con necesidades específicas de apoyo educativo';

/** Clave: nombre del archivo en minúsculas, sin acentos ni extensión */
export const clave = (nombre: string) => nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\.pdf$/, '').replace(/[^a-z0-9]+/g, ' ').trim();

const F: Record<string, FichaDoc> = {
  'guia clinica intervencion psicologica en adicciones': { categoria: 'GUIA', titulo: 'Guía clínica de intervención psicológica en adicciones', autores: 'Elisardo Becoña Iglesias y Maite Cortés Tomás (coords.), con E. J. Pedrero, J. R. Fernández Hermida, R. Secades y otros', editorial: 'Socidrogalcohol', anio: '2008',
    resena: 'Tratamientos psicológicos basados en evidencia para el consumo de alcohol, tabaco, cannabis, cocaína y otras drogas: entrevista motivacional, prevención de recaídas, manejo de contingencias y terapia familiar.', areas: ['Adicciones', 'Adultos', 'Adolescentes'] },
  'guia clinica para los trastornos de ansiedad en ninos y adolescentes': { categoria: 'GUIA', titulo: 'Guía clínica para los trastornos de ansiedad en niños y adolescentes', autores: 'Eva Marcela Cárdenas, Miriam Feria, Lino Palacios y Francisco de la Peña', editorial: INPRF, anio: '2010',
    resena: 'Diagnóstico y tratamiento de la ansiedad infantil (separación, generalizada, fobias, social, pánico): evaluación, terapia cognitivo-conductual y cuándo usar medicamento.', areas: ['Ansiedad', 'Infancia', 'Adolescencia'], edades: 'Niños y adolescentes' },
  'guia clinica para tdah': { categoria: 'GUIA', titulo: 'Guía clínica para el trastorno por déficit de atención e hiperactividad', autores: 'Josué Vásquez, Eva Marcela Cárdenas, Miriam Feria, Corina Benjet, Lino Palacios y Francisco de la Peña', editorial: INPRF, anio: '2010',
    resena: 'Criterios diagnósticos, escalas, comorbilidad, tratamiento psicosocial y farmacológico del TDAH en niños y adolescentes.', areas: ['TDAH', 'Infancia', 'Adolescencia'], edades: 'Niños y adolescentes' },
  'guia clinica seguimiento del duelo': { categoria: 'GUIA', titulo: 'Guía clínica: seguimiento del duelo en cuidados paliativos', autores: 'Carmen López de Ayala García, Teresa Galea Martín y Rocío Campos Méndez (elaboración); grupo revisor del Programa Regional de Cuidados Paliativos', editorial: 'Observatorio Regional de Cuidados Paliativos de Extremadura, Junta de Extremadura',
    resena: 'Fases y tipos de duelo, duelo complicado, intervenciones recomendadas y pautas para niños, adolescentes, adultos mayores y personas con trastorno mental.', areas: ['Duelo'] },
  'guia de ayuda al terapeuta cognitivo conductual aurora gavino lazaro': { categoria: 'GUIA', titulo: 'Guía de ayuda al terapeuta cognitivo-conductual', autores: 'Aurora Gavino Lázaro', editorial: 'Ediciones Pirámide',
    resena: 'Paso a paso del proceso terapéutico cognitivo-conductual: primeros contactos, recogida de datos, análisis funcional, tratamiento y seguimiento.', areas: ['Terapia cognitivo-conductual'] },
  'guia de etica profesional en psicologia clinica carmen del rio sanchez': { categoria: 'GUIA', titulo: 'Guía de ética profesional en psicología clínica', autores: 'Carmen del Río Sánchez', editorial: 'Ediciones Pirámide',
    resena: 'Dilemas éticos frecuentes en la práctica clínica: confidencialidad, consentimiento, relaciones duales, competencia y atención a niñas, niños y adolescentes.', areas: ['Ética'] },
  'guia de tratamientos psicologicos eficaces en psicooncologia francisco garcia torres': { categoria: 'GUIA', titulo: 'Guía de tratamientos psicológicos eficaces en psicooncología', autores: 'Francisco García-Torres, Francisco J. Alós Cívico, Carolina Pérez-Dueñas y Juan Antonio Moriana Elvira', editorial: 'Ediciones Pirámide',
    resena: 'Tratamientos con evidencia para depresión, ansiedad, miedo a la recurrencia y calidad de vida en supervivientes de cáncer.', areas: ['Psicooncología', 'Adultos'] },
  'guia de tratamientos psicologicos eficaces i adultos marino perez alvarez': { categoria: 'GUIA', titulo: 'Guía de tratamientos psicológicos eficaces I. Adultos', autores: 'Marino Pérez Álvarez, José Ramón Fernández Hermida, Concepción Fernández Rodríguez e Isaac Amigo Vázquez (coords.)', editorial: 'Ediciones Pirámide',
    resena: 'Revisión de qué tratamientos psicológicos han mostrado eficacia en los principales trastornos del adulto.', areas: ['Adultos', 'Tratamiento'] },
  'guia de tratamientos psicologicos eficaces ii psic salud marino perez alvarez': { categoria: 'GUIA', titulo: 'Guía de tratamientos psicológicos eficaces II. Psicología de la salud', autores: 'Marino Pérez Álvarez, José Ramón Fernández Hermida, Concepción Fernández Rodríguez e Isaac Amigo Vázquez (coords.)', editorial: 'Ediciones Pirámide',
    resena: 'Tratamientos eficaces en psicología de la salud: dolor, enfermedades crónicas, trastornos del sueño, conductas de salud.', areas: ['Psicología de la salud', 'Tratamiento'] },
  'guia de tratamientos psicologicos eficaces iii infancia y adoescencia marino perez alvarez': { categoria: 'GUIA', titulo: 'Guía de tratamientos psicológicos eficaces III. Infancia y adolescencia', autores: 'Marino Pérez Álvarez, José Ramón Fernández Hermida, Concepción Fernández Rodríguez e Isaac Amigo Vázquez (coords.)', editorial: 'Ediciones Pirámide',
    resena: 'Tratamientos eficaces en niños y adolescentes: TDAH, conducta, ansiedad, depresión, autismo, enuresis y otros.', areas: ['Infancia', 'Adolescencia', 'Tratamiento'] },
  'guia disfunsiones sexuales': { categoria: 'GUIA', titulo: 'Guía de buena práctica clínica en disfunciones sexuales', autores: 'Francisco Toquero de la Torre y colaboradores (coords.)', editorial: 'Organización Médica Colegial (España), serie Atención Primaria de Calidad',
    resena: 'Evaluación y manejo de las disfunciones sexuales más frecuentes desde la atención primaria.', areas: ['Sexualidad', 'Adultos'] },
  'guia manejo depresion': { categoria: 'GUIA', titulo: 'Guía clínica para el manejo de la depresión', autores: 'Gerhard Heinze Martin y Pedro Camacho Segura', editorial: INPRF, anio: '2010',
    resena: 'Diagnóstico, evaluación de riesgo y tratamiento psicológico y farmacológico de la depresión en adultos.', areas: ['Depresión', 'Adultos'] },
  'guia manejo trastornos de la eliminacion': { categoria: 'GUIA', titulo: 'Guía clínica para el manejo de los trastornos de eliminación (enuresis y encopresis)', autores: 'Miriam Feria, Marcela Cárdenas, Josué Vázquez, Lino Palacios y Francisco de la Peña', editorial: INPRF, anio: '2010',
    resena: 'Evaluación y tratamiento conductual y médico de la enuresis y la encopresis.', areas: ['Eliminación', 'Infancia'], edades: 'Niños' },
  'guia practica para afrontar la infidelidad de la pareja walter riso': { categoria: 'GUIA', titulo: 'Guía práctica para afrontar la infidelidad de la pareja', autores: 'Walter Riso', editorial: 'Phronesis', anio: '2014',
    resena: 'Material de apoyo para personas que enfrentan una infidelidad: decisiones, perdón y reconstrucción.', areas: ['Pareja'] },
  'guia practica para no dejarse manipular y ser asertivo walter riso': { categoria: 'GUIA', titulo: 'Guía práctica para no dejarse manipular y ser asertivo', autores: 'Walter Riso', editorial: 'Phronesis', anio: '2013',
    resena: 'Catorce pasos para evitar la sumisión, decir «no» y expresar desacuerdos de forma asertiva.', areas: ['Asertividad'] },
  'guia psicoeducativa para el personal de salud': { categoria: 'GUIA', titulo: 'Guía psicoeducativa para el personal de salud que atiende a familiares y personas con trastornos mentales', autores: 'María Luisa Rascón Gasca, Valeria Hernández Durán, Leticia Casanova Rodas, Humberto Alcántara Chabelas y Alejandra Sampedro Santos', editorial: INPRF, anio: '2010',
    resena: 'Cómo dar psicoeducación a familias y pacientes con trastorno mental: contenidos, sesiones y manejo de la carga familiar.', areas: ['Psicoeducación', 'Familias'] },
  'guia trastorno disocial': { categoria: 'GUIA', titulo: 'Guía clínica para el trastorno disocial', autores: 'Josué Vásquez, Miriam Feria, Lino Palacios y Francisco de la Peña', editorial: INPRF, anio: '2010',
    resena: 'Diagnóstico, factores de riesgo y tratamiento (entrenamiento a padres, multisistémico) del trastorno disocial.', areas: ['Conducta', 'Adolescencia'] },
  'guia trastorno negativista': { categoria: 'GUIA', titulo: 'Guía clínica para el trastorno negativista desafiante', autores: 'Josué Vásquez, Miriam Feria, Lino Palacios y Francisco de la Peña', editorial: INPRF, anio: '2010',
    resena: 'Diagnóstico diferencial y tratamiento del trastorno negativista desafiante, con énfasis en el entrenamiento a padres.', areas: ['Conducta', 'Infancia'] },
  'guia trastornos psiquiatricos ninos y adolescentes': { categoria: 'GUIA', titulo: 'Guía clínica para el tratamiento psicológico de trastornos psiquiátricos en niños y adolescentes', autores: 'Laura Hernández Guzmán, Corina Benjet, Marco Antonio Andar, Graciela Bermúdez y Flor de María Gil Bernal', editorial: INPRF, anio: '2010',
    resena: 'Tratamientos psicológicos con evidencia para los trastornos más frecuentes en la infancia y la adolescencia.', areas: ['Infancia', 'Adolescencia', 'Tratamiento'] },
  'guia trastornos afectivos': { categoria: 'GUIA', titulo: 'Guía clínica para los trastornos afectivos (depresión y distimia) en niños y adolescentes', autores: 'Eva Marcela Cárdenas, Miriam Feria, Josué Vázquez, Lino Palacios y Francisco de la Peña', editorial: INPRF, anio: '2010',
    resena: 'Cómo se presenta la depresión en niños y adolescentes, evaluación del riesgo suicida y tratamiento.', areas: ['Depresión', 'Infancia', 'Adolescencia'] },
  'guia trastornos alimentacion': { categoria: 'GUIA', titulo: 'Guía clínica para trastornos de la conducta alimentaria', autores: 'Claudia Unikel Santoncini y Alejandro Caballero Romo', editorial: INPRF, anio: '2010',
    resena: 'Detección, criterios de referencia y tratamiento de anorexia, bulimia y trastorno por atracón.', areas: ['Conducta alimentaria'] },
  'guia trastornos psicogeriatricos': { categoria: 'GUIA', titulo: 'Guía clínica para el tratamiento de los trastornos psicogeriátricos', autores: 'Óscar Ugalde', editorial: INPRF, anio: '2010',
    resena: 'Depresión, ansiedad, deterioro cognitivo y demencias en el adulto mayor: evaluación y tratamiento.', areas: ['Adultos mayores'] },

  // Necesidades educativas especiales (Chile)
  '1 guia de problemas auditivos': { categoria: 'MANUAL', titulo: 'Necesidades educativas especiales asociadas a discapacidad auditiva', autores: 'Unidad de Educación Especial', editorial: MINEDUC, resena: 'Qué es la discapacidad auditiva y cómo apoyar al niño en preescolar.', areas: ['Discapacidad', 'Preescolar'] },
  '2 guia de problemas visuales': { categoria: 'MANUAL', titulo: 'Necesidades educativas especiales asociadas a discapacidad visual', autores: 'Unidad de Educación Especial', editorial: MINEDUC, resena: 'Qué es la discapacidad visual y cómo apoyar al niño en preescolar.', areas: ['Discapacidad', 'Preescolar'] },
  '3 guia de problemas motores': { categoria: 'MANUAL', titulo: 'Necesidades educativas especiales asociadas a discapacidad motora', autores: 'Unidad de Educación Especial', editorial: MINEDUC, resena: 'Discapacidad motora y adaptaciones para la participación en preescolar.', areas: ['Discapacidad', 'Preescolar'] },
  '4 guia de problemas de atencion concentracion': { categoria: 'MANUAL', titulo: 'Necesidades educativas especiales asociadas a problemas de atención y concentración', autores: 'Unidad de Educación Especial', editorial: MINEDUC, resena: 'Hiperactividad y dificultades de atención: cómo se ven en preescolar y estrategias para el aula y la casa.', areas: ['TDAH', 'Preescolar'] },
  '5 guia de retraso en el desarrollo e intelectual': { categoria: 'MANUAL', titulo: 'Necesidades educativas especiales asociadas a retraso del desarrollo y discapacidad intelectual', autores: 'Unidad de Educación Especial', editorial: MINEDUC, resena: 'Características y apoyos educativos en el retraso del desarrollo y la discapacidad intelectual.', areas: ['Discapacidad intelectual', 'Preescolar'] },
  '6 guia de trastorno autista': { categoria: 'MANUAL', titulo: 'Necesidades educativas especiales asociadas al autismo', autores: 'Unidad de Educación Especial y Unidad de Educación Parvularia', editorial: MINEDUC, resena: 'El autismo en preescolar: señales, comunicación, anticipación y adaptaciones en el aula.', areas: ['Autismo', 'Preescolar'] },
  '7 guia de trastornos de lenguaje y aprendizaje': { categoria: 'MANUAL', titulo: 'Necesidades educativas especiales asociadas a lenguaje y aprendizaje', autores: 'Unidad de Educación Especial', editorial: MINEDUC, resena: 'Desarrollo del lenguaje y dificultades de lenguaje y aprendizaje en preescolar.', areas: ['Lenguaje', 'Aprendizaje', 'Preescolar'] },

  // Necesidades específicas de apoyo educativo (Andalucía)
  '1 necesidades especificas de apoyo educativo': { categoria: 'MANUAL', titulo: 'Manual de servicios, prestaciones y recursos educativos para el alumnado con necesidades específicas de apoyo educativo', autores: 'Consejería de Educación', editorial: ANDALUCIA, resena: 'Marco general de apoyos educativos para alumnos con necesidades específicas.', areas: ['Escuela'] },
  '2 altas capacidades intelectuales': { categoria: 'MANUAL', titulo: 'Alumnado con altas capacidades intelectuales', autores: 'Consejería de Educación', editorial: ANDALUCIA, resena: 'Identificación y atención educativa de las altas capacidades.', areas: ['Altas capacidades', 'Escuela'] },
  '3 limitaciones en la movilidad': { categoria: 'MANUAL', titulo: 'Alumnado con limitaciones en la movilidad', autores: 'Consejería de Educación', editorial: ANDALUCIA, resena: 'Apoyos y adaptaciones para alumnos con discapacidad motora.', areas: ['Discapacidad', 'Escuela'] },
  '4 trastornos graves de conducta': { categoria: 'MANUAL', titulo: 'Alumnado con trastornos graves de conducta', autores: 'Consejería de Educación', editorial: ANDALUCIA, resena: 'TDAH, negativista desafiante y disocial en la escuela: prevención e intervención.', areas: ['Conducta', 'TDAH', 'Escuela'] },
  '5 trastornos generalizados del desarrollo': { categoria: 'MANUAL', titulo: 'Alumnado con trastornos generales del desarrollo', autores: 'Consejería de Educación', editorial: ANDALUCIA, resena: 'Autismo y trastornos del desarrollo en la escuela: evaluación y respuesta educativa.', areas: ['Autismo', 'Escuela'] },
  '6 sc3adndrome de down': { categoria: 'MANUAL', titulo: 'Alumnado con síndrome de Down', autores: 'Consejería de Educación', editorial: ANDALUCIA, resena: 'Características y apoyos educativos en el síndrome de Down.', areas: ['Discapacidad intelectual', 'Escuela'] },
  '7 discapacidad auditiva': { categoria: 'MANUAL', titulo: 'Alumnado con discapacidad auditiva', autores: 'Consejería de Educación', editorial: ANDALUCIA, resena: 'Discapacidad auditiva: comunicación y adaptaciones en la escuela.', areas: ['Discapacidad', 'Escuela'] },
  '8 discapacidad visual y sordoceguera1': { categoria: 'MANUAL', titulo: 'Alumnado con discapacidad visual y sordoceguera', autores: 'Consejería de Educación', editorial: ANDALUCIA, resena: 'Discapacidad visual y sordoceguera: recursos y adaptaciones.', areas: ['Discapacidad', 'Escuela'] },
  '9 enfermedades raras y crc3b3nicas': { categoria: 'MANUAL', titulo: 'Alumnado con enfermedades raras y crónicas', autores: 'Consejería de Educación', editorial: ANDALUCIA, resena: 'Atención educativa de alumnos con enfermedades raras o crónicas.', areas: ['Salud', 'Escuela'] },
  '10 discapacidad intelectual': { categoria: 'MANUAL', titulo: 'Alumnado con discapacidad intelectual', autores: 'Consejería de Educación', editorial: ANDALUCIA, resena: 'Evaluación psicopedagógica y respuesta educativa en la discapacidad intelectual.', areas: ['Discapacidad intelectual', 'Escuela'] },
  '11 dificultades especc3adficas de aprendizaje dislexia': { categoria: 'MANUAL', titulo: 'Alumnado con dificultades específicas de aprendizaje: dislexia', autores: 'Consejería de Educación', editorial: ANDALUCIA, resena: 'Dislexia: detección, evaluación y medidas de apoyo en el aula.', areas: ['Dislexia', 'Aprendizaje', 'Escuela'] },

  // Manuales del centro
  'manual tecnico neuropsicologia 6 18 anios': { categoria: 'MANUAL_PROPIO', titulo: 'Manual técnico de neuropsicología 6-18 años', autores: 'Mtro. Miguel Ángel González Ruiz', editorial: 'Centro Psicológico Aquí y Ahora A.C.', resena: 'Evaluación sesión por sesión del neurodesarrollo de 6 a 18 años: es la base de la Ruta clínica.', areas: ['Neurodesarrollo'], edades: '6 a 18 años' },
  'manual tecnico tdah': { categoria: 'MANUAL_PROPIO', titulo: 'Manual técnico TDAH', autores: 'Mtro. Miguel Ángel González Ruiz', editorial: 'Centro Psicológico Aquí y Ahora A.C.', resena: 'Evaluación del TDAH: escalas, criterios, diagnóstico diferencial e informe.', areas: ['TDAH'] },
  'manual tecnico autismo ados 2 adi r': { categoria: 'MANUAL_PROPIO', titulo: 'Manual técnico de autismo (ADOS-2 y ADI-R)', autores: 'Mtro. Miguel Ángel González Ruiz', editorial: 'Centro Psicológico Aquí y Ahora A.C.', resena: 'Evaluación del espectro autista con ADOS-2, ADI-R y escalas complementarias.', areas: ['Autismo'] },
  'manual tecnico discapacidad intelectual': { categoria: 'MANUAL_PROPIO', titulo: 'Manual técnico de discapacidad intelectual', autores: 'Mtro. Miguel Ángel González Ruiz', editorial: 'Centro Psicológico Aquí y Ahora A.C.', resena: 'Evaluación de CI bajo, limítrofe y discapacidad intelectual con conducta adaptativa.', areas: ['Discapacidad intelectual'] },
  'manual tecnico neurodesarrollo 0 6 sin escuela rusa': { categoria: 'MANUAL_PROPIO', titulo: 'Manual técnico de neurodesarrollo 0-6 años', autores: 'Mtro. Miguel Ángel González Ruiz', editorial: 'Centro Psicológico Aquí y Ahora A.C.', resena: 'Evaluación del neurodesarrollo en menores de 6 años.', areas: ['Neurodesarrollo', 'Preescolar'], edades: '0 a 6 años' },
};

/** Ficha conocida para un nombre de archivo, o una ficha mínima a partir del nombre */
export function fichaDeArchivo(nombre: string): FichaDoc & { conocida: boolean } {
  const f = F[clave(nombre)];
  if (f) return { ...f, conocida: true };
  const titulo = nombre.replace(/\.pdf$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
  const partes = titulo.split(' - ');
  return { categoria: 'GUIA', titulo: partes[0], autores: partes.slice(1).join(' - '), resena: '', areas: [], conocida: false };
}
