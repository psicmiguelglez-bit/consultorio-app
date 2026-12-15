/** Recorridos guiados (panel «🎓 Guías»). Cada paso ilumina un elemento real de la pantalla;
 *  si no está visible, la ventana sale al centro y «Siguiente» navega. */
export type Paso = { ruta?: string; sel?: string; t: string; x: string; ir?: string; clic?: boolean };
export type Recorrido = { id: string; t: string; desc: string; icono: string; grupo: 'inicio' | 'area'; roles?: string[]; pasos: Paso[] };

export const RECORRIDOS: Recorrido[] = [
  {
    id: 'basico', grupo: 'inicio', icono: '✨', t: 'Configuración inicial',
    desc: 'Lo básico en 1 minuto: registrar, buscar y actualizar a un paciente, y darle cita.',
    pasos: [
      { t: '👋 Bienvenido', x: 'Le enseño lo básico: registrar a un paciente, encontrarlo, actualizar sus datos y darle cita. Puede saltar el recorrido cuando quiera y repetirlo desde «🎓 Guías».' },
      { sel: 'a.nav-btn[href="/pacientes/nuevo"]', t: 'Registrar a un paciente nuevo', x: 'Todo empieza aquí, en «Ingreso / actualizar». Tóquelo.', ir: '/pacientes/nuevo', clic: true },
      { ruta: '/pacientes/nuevo', sel: '.tipos', t: 'Tipo de paciente', x: 'Elija si es niña, niño o adolescente, adulto o pareja. Los campos de abajo cambian según el tipo.' },
      { ruta: '/pacientes/nuevo', sel: '#f_nombre_completo', t: 'Solo el nombre es obligatorio', x: 'Si aún no tiene todos los datos, regístrelo con el nombre y complete lo demás después.' },
      { ruta: '/pacientes/nuevo', sel: '#f_costo_consulta', t: 'Costo por sesión', x: 'Póngalo desde el principio: con él, Finanzas calcula lo que se cobra y lo pendiente.' },
      { ruta: '/pacientes/nuevo', sel: 'form .acciones button[type=submit]', t: 'Guardar', x: 'Con «Registrar ingreso» queda guardado. Ahora no lo toque: sigamos con el recorrido.' },
      { sel: 'a.nav-btn[href="/pacientes"]', t: 'Buscar a un paciente', x: 'Todos sus pacientes están en «Pacientes». Tóquelo.', ir: '/pacientes', clic: true },
      { ruta: '/pacientes', sel: '.search-box input', t: 'Buscador', x: 'Escriba parte del nombre, el teléfono o el ID y la lista se filtra sola.' },
      { ruta: '/pacientes', sel: '.data-table tbody tr.clic', t: 'Abrir al paciente', x: 'Al tocar un renglón ve sus citas y datos de contacto. Los íconos de la derecha abren su resumen 🗓️ y su historial 🏥.' },
      { ruta: '/pacientes', sel: 'a.table-btn[title^="Ficha completa"]', t: 'Actualizar sus datos', x: 'Con el lápiz ✏️ abre su ficha de ingreso: corrija o complete lo que falte y dé «Guardar cambios». No lo registre otra vez.' },
      { sel: 'a.nav-btn[href="/agenda"]', t: 'Darle cita', x: 'En la «Agenda» toque un espacio «Libre», busque al paciente y agende. Si es nuevo, ahí mismo puede registrarlo con «➕ Paciente nuevo».', ir: '/agenda' },
      { sel: '[data-tour="guias-btn"]', t: 'Más recorridos', x: 'Aquí, en «🎓 Guías», hay un recorrido para cada área. Y «❓ Ayuda» explica qué se puede hacer en la pantalla donde esté.' },
    ],
  },
  {
    id: 'inicio', grupo: 'area', icono: '📊', t: 'Dashboard',
    desc: 'Su día de un vistazo: citas, indicadores, acciones rápidas y avisos.',
    pasos: [
      { ruta: '/inicio', t: 'El Dashboard', x: 'Es la pantalla de inicio: lo que tiene hoy y lo que requiere su atención.' },
      { ruta: '/inicio', sel: '[data-tour="practica"]', t: 'Configure su práctica', x: 'Mientras arranca, esta tarjeta le dice el siguiente paso. Cuando la complete, desaparece.' },
      { ruta: '/inicio', sel: '.dash-greet-actions', t: 'Acciones rápidas', x: 'Nuevo paciente, agenda, notas del día y la agenda de mañana para recepción por WhatsApp.' },
      { ruta: '/inicio', sel: '.dash-stats', t: 'Indicadores', x: 'Citas de hoy y de la semana, pacientes activos e inactivos.' },
      { ruta: '/inicio', sel: '.alertas', t: 'Avisos', x: 'Citas pasadas sin marcar y datos que faltan en las fichas. Resuélvalos desde aquí.' },
    ],
  },
  {
    id: 'pacientes', grupo: 'area', icono: '👤', t: 'Perfil del paciente', roles: ['admin', 'psicologo', 'recepcion'],
    desc: 'Ficha, citas, historial clínico, resumen y documentos de cada paciente.',
    pasos: [
      { ruta: '/pacientes', sel: '.search-box input', t: 'Encontrar al paciente', x: 'Busque por nombre, teléfono o ID.' },
      { ruta: '/pacientes', sel: '.data-table tbody tr.clic', t: 'Su información', x: 'Al tocarlo ve sus citas y contactos. A la derecha: resumen 🗓️, historial clínico 🏥 y ficha ✏️.' },
      { ruta: '/pacientes', t: 'Historial clínico', x: 'En el historial 🏥 están la historia clínica (NOM-004), las notas de cada sesión, medicamentos, escuela y documentos. Todo queda en la bitácora.' },
      { ruta: '/pacientes', t: 'Pruebas y Ruta', x: 'Desde «Pruebas del paciente» y la «Ruta clínica» se asignan, envían por WhatsApp y califican las evaluaciones del caso.' },
    ],
  },
  {
    id: 'agenda', grupo: 'area', icono: '📅', t: 'Agenda',
    desc: 'Agendar, mover y copiar citas; estatus y recordatorios.',
    pasos: [
      { sel: 'a.nav-btn[href="/agenda"]', t: 'La agenda', x: 'Ábrala desde aquí.', ir: '/agenda' },
      { ruta: '/agenda', sel: '.ag-celda', t: 'Agendar', x: 'Toque un espacio «Libre», busque al paciente y guarde. Si es nuevo, regístrelo ahí mismo.' },
      { ruta: '/agenda', t: 'Mover o copiar', x: 'Abra una cita para moverla a otro horario, copiarla a otro día o cambiar su estatus (realizada, faltó, cancelada).' },
      { sel: 'a.nav-btn[href="/estatus"]', t: 'Estatus de citas', x: 'Aquí marca de una vez las citas que ya pasaron.' },
    ],
  },
  {
    id: 'finanzas', grupo: 'area', icono: '🧾', t: 'Cobros y recibos', roles: ['admin', 'psicologo'],
    desc: 'Registrar pagos, ver adeudos y emitir recibos con folio y datos para factura.',
    pasos: [
      { sel: 'a.nav-btn[href="/finanzas"]', t: 'Finanzas', x: 'Ingresos, pagos, adeudos, recibos y reportes.', ir: '/finanzas/pagos' },
      { ruta: '/finanzas/pagos', sel: '[data-tour="pago-nuevo"]', t: 'Registrar un pago', x: 'Anote cada pago con su método. Las sesiones realizadas sin pago quedan como adeudo.' },
      { ruta: '/finanzas/pagos', t: 'Recibo de cada pago', x: 'En la lista «Pagos del mes», el botón «🧾 Recibo» emite un recibo con folio consecutivo para imprimir, guardar en PDF o mandar por WhatsApp.', ir: '/finanzas/recibos' },
      { ruta: '/finanzas/recibos', sel: '[data-tour="rec-kpis"]', t: 'Recibos', x: 'Aquí están todos los recibos del mes y los pagos que aún no tienen recibo.' },
      { ruta: '/finanzas/recibos', sel: '[data-tour="rec-contador"]', t: 'Para el contador', x: 'Si el paciente pide factura, guarde su RFC y régimen. Este botón descarga la lista para que su contador facture.' },
    ],
  },
  {
    id: 'pendientes', grupo: 'area', icono: '✅', t: 'Pendientes',
    desc: 'Tablero de tareas propias y de equipo: por hacer, en progreso y completado.',
    pasos: [
      { sel: 'a.nav-btn[href="/pendientes"]', t: 'Pendientes', x: 'Su lista de tareas.', ir: '/pendientes' },
      { ruta: '/pendientes', sel: '[data-tour="pend-nueva"]', t: 'Agregar una tarea', x: 'Escríbala, ponga fecha límite si quiere y, si trabaja en equipo, elija para quién es.' },
      { ruta: '/pendientes', sel: '[data-tour="pend-tablero"]', t: 'Moverlas', x: 'Arrastre las tarjetas entre columnas (en el celular, con las flechas). Las vencidas se marcan en rojo.' },
    ],
  },
  {
    id: 'materiales', grupo: 'area', icono: '🧰', t: 'Materiales de intervención', roles: ['admin', 'psicologo'],
    desc: 'Áreas de intervención con objetivos, actividades y archivos para sesión.',
    pasos: [
      { sel: 'a.nav-btn[href="/materiales"]', t: 'Materiales', x: 'Su biblioteca de recursos terapéuticos.', ir: '/materiales' },
      { ruta: '/materiales', sel: '[data-tour="mat-rejilla"]', t: 'Áreas', x: 'Cada tarjeta es un área (lenguaje, atención, emocional…). Ábrala para ver sus objetivos y actividades.' },
      { ruta: '/materiales', sel: '[data-tour="mat-nueva"]', t: 'Crear la suya', x: 'Agregue áreas y objetivos propios, y suba fichas, hojas de trabajo o láminas (PDF, imagen, Word…).' },
    ],
  },
  {
    id: 'ruta', grupo: 'area', icono: '🧭', t: 'Ruta clínica', roles: ['admin', 'psicologo'],
    desc: 'Evaluación 6-18 paso a paso, tableros TDAH, TEA, DI y lenguaje.',
    pasos: [
      { sel: 'a.nav-btn[href="/ruta"]', t: 'Ruta clínica', x: 'Guía la evaluación del caso de principio a fin.', ir: '/ruta' },
      { ruta: '/ruta', t: 'Paso a paso', x: 'Elija al paciente: la Ruta le dice qué pruebas siguen, las envía por WhatsApp y junta los resultados para la integración diagnóstica.' },
      { sel: 'a.nav-btn[href="/ruta?vista=guia&prot=TDAH"]', t: 'Cómo diagnosticar', x: 'TDAH, TEA, DI y Lenguaje abren los pasos y las pruebas para confirmar cada diagnóstico, sin elegir paciente. Desde ahí, «📋 Ver los casos» muestra en qué va cada caso.' },
    ],
  },
  {
    id: 'cuestionarios', grupo: 'area', icono: '📲', t: 'Cuestionarios en línea', roles: ['admin', 'psicologo'],
    desc: 'Mandar cuestionarios por WhatsApp a papás, maestros o al paciente, y ver el resultado cuando lo contestan.',
    pasos: [
      { sel: 'a.nav-btn[href="/pruebas"]', t: 'Pruebas del paciente', x: 'Los cuestionarios en línea se mandan desde aquí. Tóquelo.', ir: '/pruebas', clic: true },
      { ruta: '/pruebas', t: 'Elija al paciente', x: 'Busque al paciente por nombre o ID y tóquelo. Si aún no está registrado, regístrelo primero en «Ingreso / actualizar».' },
      { ruta: '/pruebas', sel: '[data-tour="pel"]', t: '📲 Pruebas en línea', x: 'En la ficha del paciente aparece este recuadro. Arriba a la derecha ve cuántos cuestionarios están contestados y cuántos pendientes.' },
      { ruta: '/pruebas', sel: '[data-tour="pel-prueba"]', t: '1. El cuestionario', x: 'Elija cuál mandar: SNAP-IV, SCARED, Vanderbilt, DSM-5-TR Nivel 1, ASRS, Rosenberg, Anamnesis o COR.' },
      { ruta: '/pruebas', sel: '[data-tour="pel-quien"]', t: '2. Quién lo contesta', x: 'Mamá, papá, tutor, maestro o el propio paciente. Cada uno recibe su propio enlace y su propia versión (por ejemplo, el SNAP-IV de maestros).' },
      { ruta: '/pruebas', sel: '[data-tour="pel-tel"]', t: '3. Su WhatsApp', x: 'Escriba el celular a 10 dígitos de quien lo va a contestar.' },
      { ruta: '/pruebas', sel: '[data-tour="pel-enviar"]', t: '4. Enviar', x: '«📱 Enviar por WhatsApp» abre el mensaje listo con el enlace. «📋 Copiar» es para mandarlo por otro medio y «🖥️ Abrir aquí», para llenarlo en la tablet del consultorio.' },
      { ruta: '/pruebas', sel: '[data-tour="pel-tabla"]', t: '5. Seguimiento y resultado', x: 'Cada envío pasa de Enviado a Abierto y a Contestado solo. Al contestarlo aparece «📊 Ver resultado»: puntajes, alertas en rojo, una lectura breve y todas las respuestas. 📱 reenvía el enlace; ✕ lo cancela.' },
      { ruta: '/pruebas', t: 'Para tomar en cuenta', x: 'Son tamizajes: oriente con ellos y confirme con su entrevista y otro informante. Si un resultado trae «RIESGO» o «URGENTE», revíselo el mismo día. El enlace no lleva el nombre del paciente y las respuestas solo las ve su consultorio.' },
    ],
  },
];

export const recorrido = (id: string) => RECORRIDOS.find((r) => r.id === id) || RECORRIDOS[0];
export const recorridosDe = (rol: string) => RECORRIDOS.filter((r) => !r.roles || r.roles.includes(rol));
