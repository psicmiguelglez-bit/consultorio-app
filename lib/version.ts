// Versión de la plataforma y novedades que ve cada cliente en el Dashboard.
// AL PUBLICAR UN PAQUETE: subir VERSION y agregar arriba una entrada en NOVEDADES
// (en lenguaje sencillo, pensando en el psicólogo, no en el programador).
// `centro: true` = solo lo ve el Centro (p. ej. Secundaria 116).

export type Novedad = { t: string; centro?: boolean };
export type Entrega = { v: string; fecha: string; titulo: string; items: Novedad[] };

export const NOVEDADES: Entrega[] = [
  {
    v: '1.16', fecha: '2026-12-14', titulo: 'Cuestionarios en línea para todos',
    items: [
      { t: 'En «Pruebas del paciente», nuevo «📲 Pruebas en línea»: mande por WhatsApp cuestionarios de uso libre (SNAP-IV, SCARED, Vanderbilt, DSM-5-TR Nivel 1, ASRS y Rosenberg) a papás, maestros o al paciente.' },
      { t: 'También la Anamnesis (infantil para padres y adulta para el paciente) y el COR (cuestionario de orientación de ruta para padres): la familia los llena desde su celular antes de la primera cita.' },
      { t: 'Se califican solos y el resultado llega a la plataforma: «📊 Ver resultado» muestra puntajes, alertas, lectura y las respuestas. No se guarda copia fuera de la plataforma.' },
      { t: 'El enlace es corto, no lleva el nombre del paciente y sabe si lo abrieron, va a medias o ya lo contestaron.' },
      { t: 'Nuevo recorrido en «🎓 Guías → Cuestionarios en línea»: le señala paso a paso cómo mandarlos y dónde ver el resultado.' },
      { t: 'En el menú, TDAH, TEA, DI y Lenguaje ahora abren «cómo diagnosticar»: los pasos, las pruebas y las decisiones de cada protocolo, sin elegir paciente. Nuevo atajo «🚪 Por motivo de consulta». Los tableros de casos siguen en la Ruta y en el botón «📋 Ver los casos».', centro: true },
      { t: 'Seis protocolos nuevos de «cómo diagnosticar» (6 a 18 años, DSM-5-TR): ansiedad, depresión, conducta (TND/TC), trauma y estrés, TOC y tics; cada uno con sesiones, pruebas, precauciones y decisiones.', centro: true },
      { t: 'Agenda: se quitó el botón «Agendar cita»; se agenda tocando un espacio libre.' },
      { t: 'Pruebas del paciente: en preescolar (3 y 4 años) con atención o conducta se sugiere el Conners abreviado de padres y de maestros; desde los 16 años con sospecha de autismo, el cuestionario TEA adultos (AQ-10 y, si sale alto, AQ + EQ + CAT-Q).' },
      { t: 'Ruta de evaluación: la Sesión 2 empieza con el Raven (Coloreado de 5 a 11 años, Estándar desde los 12). El WISC-IV se pide solo si el Raven sale en percentil 25 o menos, si hay sospecha de discapacidad intelectual o si la escuela pide el CI (consenso del Colegio Mexicano de Neuropsicología: el CI es complementario).', centro: true },
      { t: 'Ruta: la ENI-2 académica se abre también cuando en la entrevista hay queja de lectura, escritura o cálculo; y para menores de 30 meses se sugiere el M-CHAT-R/F.', centro: true },
      { t: 'Ficha del paciente → Salud: al escribir el medicamento y dar Enter (o «💊 Efectos») se abre una ventana con sus efectos secundarios de PsicoFarma para preguntarlos uno por uno; los que el paciente refiere se anotan en «Efectos secundarios que refiere».' },
      { t: 'Resumen de paciente: datos en el orden de recepción (nombre, sexo, fecha de inicio, escuela, edad, teléfono, tutor y teléfono de contacto, tipo de servicio), motivo, resumen de citas, casillas de Entrevista inicial y Anamnesis, y listas de pruebas realizadas (☑) y por hacer (☐) tomadas de la Ruta y de las pruebas en línea.' },
      { t: 'Batería mínima también en las Guías de sesión (qué mandar en cada sesión y en cada puerta) y en «Pruebas del paciente» (sugerencias por nivel): todo coincide con el Paquete sugerido de la Ruta.' },
      { t: 'Ruta clínica con BATERÍA MÍNIMA: el paquete sugerido ahora es CBCL (casa) + SDQ (escuela) + una prueba por hipótesis (SNAP-IV para TDAH, SRS-2 para TEA, Vineland-3 para DI, CMAS-R o CDI para lo emocional). Contador con tope recomendado de 7, botón para quitar las pendientes que ya no hacen falta, y «＋ Otra escala» pide escribir para qué.' },
      { t: 'Inicio: botones «🔔 Recordatorios» (abre la lista de citas de mañana para mandar el recordatorio) y «Cliente nuevo» (link de la agenda en línea para mandarlo por WhatsApp). Los recordatorios salen de la Agenda.' },
      { t: 'Se retiró el «Modo presentación» del encabezado (no se usaba).' },
      { t: 'Prueba: «Menú arriba» (al final del menú lateral) pone el menú en horizontal, con los grupos como listas desplegables; con el botón de la derecha regresa a la izquierda.' },
      { t: 'Agenda en línea con la vista de Google Calendar: datos del consultorio, calendario del mes y la semana en columnas con los horarios libres. En la configuración: nombre, dirección e información para el cliente, e instrucciones de qué hacer con el link (requiere el SQL 30b).' },
      { t: 'Agenda → «Agenda en línea»: un link para que los clientes escojan día y hora (esta semana y la siguiente) y la cita queda firme. Si es nuevo llena una ficha corta, se le crea su expediente y al terminar recibe el enlace a su anamnesis (requiere el SQL 30).' },
      { t: 'Agenda → panel «Recordatorios · citas de mañana»: un toque por paciente abre WhatsApp con el recordatorio listo y un enlace para que confirme o pida cambio; la plataforma marca quién ya confirmó, quién pide cambio y a quién falta avisar (requiere el SQL 29).' },
      { t: 'Menú lateral nuevo: 6 grupos plegables (Inicio, Agenda, Pacientes, Evaluación, Recursos, Administración) con íconos de línea, buscador «Buscar o ir a…» (Ctrl K) que encuentra pacientes, secciones y guías por trastorno, y botón para encoger el menú a solo íconos.' },
      { t: 'Escalas más visuales: arriba «¿Qué nos dicen los cuestionarios?» con tarjetas por área (casa, escuela, el niño) en semáforo y una frase de qué significa; en cada escala, barras con zonas de color, el punto donde cae el paciente y la lectura en palabras («más alto que 98 de cada 100 de su edad»). Los números para corregir quedan plegados. Cada lectura indica si el corte es del manual (📘) o un aviso orientativo de la plataforma (🧭); BRIEF-2 con sus tres niveles del manual.' },
      { t: 'Al final de cada sesión de la Ruta hay un recuadro «Resumen de la sesión» con «✨ Borrador automático» y «💾 Guardar resumen». Los resúmenes aparecen en la Evaluación integrada (Gabinete) y se llevan al informe con «Llevar al informe».' },
      { t: 'Ruta clínica menos abrumadora: las pestañas se abren en orden (al completar el Triaje aparece S1; al completar S1, Escalas y S2; y así sucesivamente). En Escalas solo se ve la Tanda 1; la Tanda 2 aparece cuando regresa la primera y la Tanda 3 al terminar la Sesión 3. Los casos que ya tienen datos conservan sus pestañas; el administrador tiene «🔓 Desbloquear».' },
      { t: 'Pruebas del paciente → «📑 PDF con todas sus pruebas»: junta en un solo documento todos sus programas de pruebas y cuestionarios en línea, con los resultados completos de cada registro (opcional: respuestas ítem por ítem).' },
      { t: 'Ruta: el Vanderbilt ahora entra a Escalas (inatención, hiperactividad, oposicional, conducta, ansiedad-depresión, rendimiento y cribado) y cuenta en la evaluación integrada y el PDF.' },
      { t: 'Ruta: una escala ya contestada ya no se vuelve a mandar por error (avisa y muestra sus resultados); en Orden de entrega se distingue «devuelta», «por confirmar» y «calificada»; lo contestado como «Padres» se reconoce en la escala pedida a la madre o al padre.' },
      { t: 'Ruta: corregido · los CBCL guardados por el programa (columnas T_I … T_VIII, T_INT, T_EXT) ahora sí se traen a Escalas con sus puntuaciones T.' },
      { t: 'Pruebas en línea: botón «✓ Lo capturé yo» para marcar como contestado un cuestionario que llenaron en papel y usted capturó en su programa.' },
      { t: 'Ruta: 📝 «Contestar ahora en sesión» en cada escala (el informante lo llena en la computadora, tableta o su celular con QR y, al guardar, los resultados entran solos a Escalas) · 📄 PDF con todos los resultados del paciente · 📥 «Traer resultados a todos» los casos abiertos.' },
      { t: 'El Escaneo general reconoce IDs y nombres escritos con errores pequeños (sin «PAT-», una letra distinta, apellidos pegados) y los recuerda para que la Ruta los encuentre.' },
      { t: 'Mantenimiento → 🔎 Escaneo general de resultados: revisa todas las hojas de sus programas de pruebas y dice qué contestó cada paciente, y quién aparece en las hojas sin expediente. Descargable en Excel.' },
      { t: 'Pacientes repetidos: al registrar un ingreso (Ingreso, Agenda o Agenda móvil), si la persona ya existe —aunque esté dada de alta— el sistema avisa y ofrece hacer su reingreso en el mismo expediente en lugar de crear otro.' },
      { t: 'Evaluación integrada: al abrir un caso, la Ruta trae sola los resultados nuevos de sus programas de pruebas (cada informante; el más reciente) y los marca 🟡 por confirmar. En Gabinete, el paso 0 muestra si casa y escuela coinciden, qué hipótesis apoyan o descartan los datos, qué falta para decidir, y lleva el borrador al apartado 8 del informe.' },
      { t: 'Ruta clínica: «Condiciones de la aplicación» en las sesiones 2 a 5 (cooperación, esfuerzo y factores que influyen); el informe escribe solo las limitaciones de la evaluación y avisa cuando una prueba no tiene normas mexicanas. Biblioteca: origen de los baremos de cada prueba, para confirmar con su manual (APA, 2020).' },
      { t: 'CIE-11 oficial de la OMS en español: buscador en el Historial clínico (Código CIE-11), en Referencias e interconsultas y en el alta, y nueva sección 🌐 Consultar CIE-11. El alta ahora imprime la Hoja de egreso (NOM-004) con diagnóstico final, CIE-11, resumen de evolución, pronóstico y cédula.' },
      { t: 'Ruta clínica → nueva pestaña 📂 Resultados: todo lo que el paciente ya resolvió (cuestionarios en línea y registros de sus programas de pruebas en Google, por ID o por nombre). «⇩ Traer de mi programa» ya funciona en la plataforma (requiere el Puente de resultados).' },
      { t: 'Nueva sección 🛠️ Mantenimiento (solo el administrador de la plataforma): respaldo descargado a la computadora, autodiagnóstico con semáforo y depuración segura. En modo oscuro, los nombres de la agenda ya se leen.' },
      { t: 'Pruebas del paciente: con atención, conducta o ánimo (7 a 17 años) se sugiere el CATS para descartar trauma, y con atención (3 a 17), el cuestionario de hábitos de sueño. Nuevos en línea: Hábitos de sueño, CATS y escalas de terapias de tercera generación (AAQ-II, AFQ-Y8, CAMM, MAAS y SCS-SF).' },
    ],
  },
  {
    v: '1.15', fecha: '2026-12-14', titulo: 'Links de las escalas desde el paquete sugerido',
    items: [
      { t: 'En la Ruta clínica → Escalas, cada escala del «Orden de entrega» con 📲 abre su programa: mándela por WhatsApp a los papás o al maestro (varias en un solo mensaje), copie el mensaje o llénela aquí en el consultorio.', centro: true },
      { t: 'Cuando la contestan en línea, la escala se marca sola como devuelta con su fecha.', centro: true },
      { t: 'SNAP-IV unificado: la Ruta y el módulo de TDAH usan el promedio por pregunta con los cortes de Swanson.', centro: true },
      { t: 'TDAH: nueva rama G en Profundidad B y observación en el aula de 15 minutos desde el portal de escuelas.', centro: true },
      { t: 'WISC-IV y BETA-III con su propia clasificación Wechsler.', centro: true },
      { t: 'Escalas: DSM-5 Nivel 1 de padres en la primera tanda; SCARED con autoinforme del niño y comparación padres-niño.', centro: true },
      { t: 'Programas conectados en línea: SNAP-IV, SDQ, SRS-2, SCQ, CMASR-2, SCARED, AMAS-A, WISC-IV, BANPE, Stroop y Conners abreviado (padres 48, maestros 39 o breve 9), que califican solos.', centro: true },
      { t: 'Alta: nueva fuente «Universidad» y nuevo tipo de servicio «Proceso universidad».' },
    ],
  },
  {
    v: '1.14', fecha: '2026-12-13', titulo: 'Historial clínico y diagnóstico más precisos',
    items: [
      { t: 'Historial clínico con preguntas nuevas: quién refiere y la pregunta que debe contestar la evaluación, desarrollo, traumatismos de cráneo, visión y audición, riesgo actual y validez de los resultados.' },
      { t: 'Diagnóstico con certeza, especificadores, código CIE-11, diagnóstico diferencial, diagnóstico neuropsicológico y respuesta a la pregunta de evaluación.' },
      { t: 'Plan de intervención con enfoque de rehabilitación, línea base, indicadores de éxito y fecha de revaloración. Asentimiento del menor y límites de confidencialidad en consentimientos.' },
      { t: 'El diagnóstico neuropsicológico revisa que se conteste la pregunta, se gradúe la gravedad con puntaje y se usen solo categorías reconocidas.' },
      { t: 'Nueva prueba en consulta: NEUROPSI Atención y Memoria.', centro: true },
    ],
  },
  {
    v: '1.13', fecha: '2026-12-13', titulo: 'Resumen de paciente y Pendientes',
    items: [
      { t: 'Nuevo «🪪 Resumen de paciente» en el Dashboard: datos generales, tutor, escuela, motivo, hipótesis, citas y notas de ayuda en una sola hoja imprimible.' },
      { t: 'Nuevo «✅ Pendientes» en el menú: tablero Por hacer, En progreso y Completado, con fecha límite y asignación al equipo.' },
      { t: 'Nuevas secciones de Materiales y Recibos, y guías por área.' },
    ],
  },
  {
    v: '1.12', fecha: '2026-12-12', titulo: 'Pruebas en línea',
    items: [
      { t: 'En «Pruebas del paciente», nuevo «📲 Pruebas en línea»: mande el link de cada prueba por WhatsApp, cópielo o ábralo en la tablet del consultorio.', centro: true },
      { t: 'El link es corto y no lleva el nombre del paciente; abre la prueba con el ID ya puesto.', centro: true },
      { t: 'Vea de un vistazo si lo enviaron, lo abrieron, va a medias o ya está contestado, y reenvíe con un clic.', centro: true },
    ],
  },
  {
    v: '1.11', fecha: '2026-12-11', titulo: 'Portal para escuelas',
    items: [
      { t: 'Nuevo «🏫 Escuelas» (administración): dé de alta escuelas e invite a orientación y a los maestros con su propio usuario.', centro: true },
      { t: 'Orientación ve la lista de alumnos de su escuela: fecha de ingreso, citas asistidas y si sigue, terminó o dejó de asistir. Cada maestro ve solo los alumnos que usted le asigne.', centro: true },
      { t: 'Pestaña «🏫 Escuela» del paciente: retroalimentación y sugerencias para el salón, y las respuestas del maestro.', centro: true },
      { t: 'Solo aparecen los alumnos cuyo tutor firmó la autorización (casilla en el ingreso y formato nuevo en Documentos). Nadie de la escuela ve el expediente.', centro: true },
    ],
  },
  {
    v: '1.10', fecha: '2026-12-11', titulo: 'Buzón de sugerencias con estrellas',
    items: [
      { t: 'Nuevo «💡 Sugerencias y mejoras» en el menú: envíe ideas, errores u opiniones y vea la respuesta.' },
      { t: 'Cada sugerencia suma puntos y llena sus estrellas: 1 por enviarla, 3 si se acepta, 5 si ya quedó hecha.' },
      { t: 'Desde «❓ Ayuda» de cualquier pantalla puede sugerir una mejora para esa misma pantalla.' },
    ],
  },
  {
    v: '1.9', fecha: '2026-12-10', titulo: 'Recorrido guiado, recuperar la contraseña y Ruta más ágil',
    items: [
      { t: 'Recorrido guiado de 1 minuto la primera vez: cómo registrar, buscar y actualizar a un paciente y darle cita. Se repite desde «❓ Ayuda».' },
      { t: 'Ingreso, Salud: primero pregunta si tiene algún problema de salud; solo si es «Sí» aparecen médico, enfermedades y medicamentos.' },
      { t: 'Entrada: «¿Olvidó su contraseña?» manda un enlace al correo para elegir una nueva.' },
      { t: 'Equipo y permisos: el administrador puede generar una contraseña temporal (🔑) y mandarla por WhatsApp; al entrar con ella, la plataforma pide elegir una propia.' },
      { t: 'Mi cuenta: cambiar mi contraseña cuando quiera.' },
      { t: 'Ingreso de adultos y parejas: si los estudios están concluidos, incompletos o en curso, la carrera o el área, y los años de escolaridad (para las normas de las pruebas). Si la religión es «Otra», un recuadro para escribir cuál.' },
      { t: 'Ingreso → Salud: «Enfermedades físicas diagnosticadas»; aparece también en el historial clínico y en los datos del paciente.' },
      { t: 'Ruta clínica: al contestar «Sí» aparece un recuadro para anotar cuáles o dar ejemplos (rutinas, eventos adversos, sensorial…); el detalle pasa al historial clínico.' },
      { t: 'Ruta clínica: lo que ya se contestó en el triaje (Sesión 0) aparece en la Sesión 1; sueño, convulsiones y medicamentos se copian solos para solo confirmarlos.' },
    ],
  },
  {
    v: '1.8', fecha: '2026-12-10', titulo: 'Ayuda en cada pantalla',
    items: [
      { t: 'Botón «❓ Ayuda» arriba a la derecha: explica en una ventana flotante qué se puede hacer en la pantalla donde está.' },
    ],
  },
  {
    v: '1.7', fecha: '2026-12-10', titulo: 'Corregir nombres del equipo',
    items: [
      { t: 'Configuración: cada quien puede corregir su nombre tal como sale en notas, agenda e impresos. El administrador también puede corregirlo con ✏️ en Equipo y permisos. Las notas ya firmadas conservan el nombre original.' },
      { t: 'Clientes y pagos (solo plataforma): con ✏️ se corrige también el nombre del psicólogo titular de cada consultorio.', centro: true },
    ],
  },
  {
    v: '1.6', fecha: '2026-12-10', titulo: 'Medicamentos del paciente (PsicoFarma)',
    items: [
      { t: 'Pacientes → «💊 Medicamentos»: registre lo que toma cada paciente (dosis, desde cuándo, quién lo receta) y vea su ficha: efectos secundarios, qué observar en sesión, lo que suele decir el paciente y su efecto cognitivo. Contenido de PsicoFarma MX.' },
      { t: 'Para la evaluación: carga anticolinérgica total (escala ACB), avisos de medicamentos que pueden bajar el rendimiento en pruebas y combinaciones a vigilar.' },
      { t: 'Frases de psicoeducación listas para copiar: inicio de antidepresivo, embotamiento, quiere dejar el medicamento, benzodiacepinas, embarazo y más.' },
      { t: 'Nuevo apartado «💊 PsicoFarma» (Neuropsicología): consulta de 47 medicamentos actualizados a diciembre de 2026 con avisos de FDA, COFEPRIS y guías recientes, cada uno con su fuente.' },
      { t: 'Agenda: al agendar, «➕ Paciente nuevo» registra con solo el nombre (teléfono y costo opcionales) y agenda en el mismo paso. Su ficha muestra un aviso hasta que se completen sus datos.' },
      { t: 'Primera entrada: nuevo paso «Instalar» con el botón para poner el ícono en la computadora o el celular, y la recomendación de usar la computadora como equipo principal y el teléfono como apoyo. El botón del menú ahora reconoce si está en computadora o en celular.' },
    ],
  },
  {
    v: '1.5', fecha: '2026-12-09', titulo: 'Agenda a Google Calendar',
    items: [
      { t: 'Agenda: botón «📅 Google Calendar» que descarga la semana en curso y la siguiente para importarlas en Google Calendar («Nombre · Sesión N · $costo · fuente»). Si se vuelve a importar, se actualiza sin duplicar.' },
      { t: 'Aviso de privacidad y términos de uso de Brújula Clínica (versión en revisión).' },
      { t: 'Página de venta de Brújula Clínica en /brujula.' },
      { t: 'Si un enlace de invitación ya se usó, la pantalla explica cómo entrar con correo y contraseña.' },
    ],
  },
  {
    v: '1.4', fecha: '2026-12-08', titulo: 'Finanzas más claras y resumen de citas',
    items: [
      { t: 'Las citas realizadas sin costo se ven en una lista, con enlace para capturar el costo.' },
      { t: 'Devengado del mes = citas realizadas hasta hoy × costo de consulta del alta del paciente; pendiente = devengado − cobrado, con tabla de saldo por paciente.' },
      { t: '«Finanzas» y «Pagos y adeudos» usan la misma regla de costo.' },
      { t: 'Agenda: el número de sesión aparece junto al nombre del paciente.' },
      { t: 'Nuevo «Notas del día» (menú Hoy y Dashboard): lea e imprima las notas de sesión de todos sus pacientes en una fecha.' },
      { t: 'Menú: «Alta de paciente» ahora se llama «Cierre de caso».' },
      { t: 'Mi cuenta → «Mi suscripción»: su plan, la fecha de vencimiento, cuánto paga, cómo pagar y su historial de pagos.' },
      { t: 'Documentos: la constancia escolar dice «ingresó al consultorio el día…» en lugar de «fue dado de alta».' },
      { t: 'Pacientes: nuevo «Resumen de citas» con el motivo de consulta y las sesiones numeradas (día, fecha y hora), para imprimir o copiar.' },
    ],
  },
  {
    v: '1.3', fecha: '2026-12-08', titulo: 'Ingreso más completo y formatos de violencia',
    items: [
      { t: 'Ingreso con lugar de nacimiento, ocupación y una sección de Salud (médico tratante, medicamentos y alergias).' },
      { t: 'Adultos: religión, con quién vive y acompañante o responsable.' },
      { t: 'Niñas, niños y adolescentes: escolaridad de los padres y tipo de familia.' },
      { t: 'Terapia de pareja: datos de cada integrante, la relación y, si tienen hijos, la estructura familiar (Minuchin).' },
      { t: 'Documentos: aviso al Ministerio Público y registro de atención por violencia familiar o sexual (NOM-046).' },
      { t: 'Dashboard: el conteo de pacientes activos ahora incluye a todos (también parejas y los que se pasaron del sistema anterior).' },
      { t: 'Dashboard: toque «Sin contacto de emergencia» o «Sin fecha de nacimiento» para ver qué pacientes faltan.' },
      { t: 'Número de versión y esta lista de novedades.' },
    ],
  },
  {
    v: '1.2', fecha: '2026-12-07', titulo: 'Expediente NOM-004, app en el celular y paciente de prueba',
    items: [
      { t: 'Expediente conforme a la NOM-004: notas fijas con adendas, hora y autor, referencias e interconsultas, versiones del historial clínico y bitácora de consultas.' },
      { t: 'Cédula profesional opcional en Configuración; si no la pone, sale el espacio para escribirla a mano.' },
      { t: 'Instale la plataforma en su celular como app (botón «Instalar en mi celular»).' },
      { t: 'Paciente de prueba ficticio para conocer la plataforma; se crea o se borra en Pacientes.' },
      { t: 'Lenguaje de derechos: «niñas, niños y adolescentes» en lugar de «menor de edad».' },
      { t: 'Bienvenida con confidencialidad y los datos de su consultorio (nombre, domicilio, teléfono y logo).' },
      { t: 'Botón para borrar citas en la agenda.' },
      { t: 'Equipo y permisos (administrador, psicólogo, recepción), invitaciones y respaldo a su Google Drive.' },
      { t: 'Biblioteca de pruebas y guías, módulos de la Ruta (TDAH, TEA, DI, Lenguaje) y tablero de Diagnóstico neuropsicológico.' },
      { t: 'Secundaria 116: tarjeta del inicio y lista para la orientadora.', centro: true },
    ],
  },
  {
    v: '1.1', fecha: '2026-12-06', titulo: 'Ruta clínica 6-18, Drive y finanzas',
    items: [
      { t: 'Ruta clínica 6-18 completa: casos, sesiones S0-S8, escalas, hipótesis, informes y llenado del historial.' },
      { t: 'Google Drive: carpeta por paciente y PDF de notas y altas que se guardan solos.' },
      { t: 'Agenda: arrastrar y soltar citas, clic derecho para mover, copiar o marcar, y recordatorios por WhatsApp.' },
      { t: 'Historial clínico de 18 secciones con guardado automático.' },
      { t: 'Finanzas y reportes imprimibles; modo presentación con datos ficticios.' },
    ],
  },
  {
    v: '1.0', fecha: '2026-12-05', titulo: 'Primera versión en línea',
    items: [
      { t: 'Entrada con usuario y contraseña; cada consultorio ve solo sus datos.' },
      { t: 'Pacientes, agenda de día y semana, dashboard y finanzas.' },
    ],
  },
];

export const VERSION = NOVEDADES[0].v;
export const FECHA_VERSION = NOVEDADES[0].fecha;
