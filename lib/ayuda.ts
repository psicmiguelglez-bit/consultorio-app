// Ayuda por pantalla: botón «❓ Ayuda» arriba a la derecha (components/AyudaPantalla.tsx).
// AL AGREGAR O CAMBIAR UNA PANTALLA: actualizar aquí su texto (lenguaje sencillo, de usted).
export type Ayuda = { t: string; que: string; pasos: string[]; tips?: string[] };

const A: Record<string, Ayuda> = {
  '/inicio': { t: 'Dashboard', que: 'Su resumen del día: citas de hoy, pacientes activos y pendientes.',
    pasos: ['Revise las citas de hoy y toque una para ver al paciente.', 'Use las listas de «Sin contacto» y «Sin fecha de nacimiento» para completar fichas: cada nombre abre su ingreso.', '«📝 Notas del día» abre las notas que escribió en la fecha.'],
    tips: ['Los números de pacientes activos se cuentan por tipo: menores, adultos y parejas.'] },
  '/agenda': { t: 'Agenda', que: 'Ver, crear, mover y marcar las citas por día o por semana.',
    pasos: ['Dé clic en un espacio «Libre» para agendar. Si el paciente es nuevo, use «➕ Paciente nuevo» y se registra con solo su nombre.', 'Toque una cita para marcarla como Realizada, Faltó o Cancelada, moverla, copiarla o avisar por WhatsApp.', 'Arrastre una cita a otro horario para moverla.', '«📅 Google Calendar» descarga esta semana y la siguiente para importarlas en Google Calendar.'],
    tips: ['Al lado del nombre sale «Sesión N»: el número de sesión del paciente.', 'Si un paciente faltó o canceló, márquelo en lugar de borrar la cita.'] },
  '/notas': { t: 'Notas del día', que: 'Leer las notas de sesión (SOAP) que se escribieron en una fecha, de todos sus pacientes.',
    pasos: ['Cambie la fecha con las flechas o el calendario.', '«Abrir» muestra la nota completa, sus adendas y el PDF.', '«🖨 Imprimir» saca todas las notas del día.'],
    tips: ['Una nota firmada no se modifica: para corregir se agrega una adenda.'] },
  '/resumen-paciente': { t: 'Resumen de paciente', que: 'Los datos generales de cualquier paciente en una sola hoja: contacto, tutor, escuela, motivo, hipótesis, citas y notas de ayuda.',
    pasos: ['Escriba parte del nombre o el ID y elija al paciente.', 'Escriba la hipótesis y las notas de ayuda y dé «💾 Guardar hipótesis y notas».', '«🖨 Imprimir / PDF» para el expediente.', 'Para cambiar nombre, teléfono, tutor o escuela use «✏️ Corregir datos».'],
    tips: ['Recepción no ve esta hoja.'] },
  '/estatus': { t: 'Estatus de citas', que: 'Cambiar rápido el estatus de las citas de un día.',
    pasos: ['Elija la fecha y dé «🔄 Actualizar».', 'Marque cada cita como realizada, falta o cancelada.', '«🕐 Cambiar horario» lleva la cita a la Agenda para moverla.'] },
  '/movil': { t: 'Agenda móvil', que: 'La agenda pensada para el celular: ver el día, marcar asistencia y escribir por WhatsApp.',
    pasos: ['En el inicio toque una tarjeta: hoy, agenda semanal, pacientes de mañana o espacios libres. La barra de abajo lleva a Semana, Libres, Agendar y Menú.', 'Cambie de día con «← Ant» y «Sig →», o pase a vista semana.', 'En cada cita: «✓ Asistió», «— No asistió» o «✗ Canceló».', '«📱 WhatsApp» abre el mensaje de recordatorio para el paciente.', '«📋 Copiar» copia la agenda del día para mandarla.'] },
  '/documentos': { t: 'Documentos', que: 'Imprimir consentimientos, avisos de privacidad, constancias y formatos ya llenos con los datos del paciente.',
    pasos: ['Elija al paciente arriba.', 'Busque el documento en su sección: niñas, niños y adolescentes, adultos, violencia familiar (NOM-046) o parejas.', 'Revise la vista previa e imprima o guarde en PDF.'],
    tips: ['Los datos del consultorio (nombre, domicilio, responsable) se cambian en Equipo y permisos → Mi consultorio.'] },
  '/pacientes/nuevo': { t: 'Ingreso de paciente', que: 'Registrar a un paciente nuevo.',
    pasos: ['Elija el tipo: menor, adulto o pareja; los campos cambian según el tipo.', 'Solo el nombre es obligatorio: si aún no tiene los datos, regístrelo y complételo después.', 'Ponga el costo de la consulta para que Finanzas calcule bien.', '«💾 Registrar ingreso».'],
    tips: ['Para un paciente ya registrado use Pacientes → su nombre → Ingreso / actualizar; no lo registre otra vez.'] },
  '/pacientes/[id]/datos': { t: 'Ingreso / actualizar', que: 'Ver y corregir la ficha de ingreso del paciente.',
    pasos: ['Corrija o complete los datos y dé «💾 Guardar cambios».', 'Desde aquí abre su Resumen de citas y sus Medicamentos.'],
    tips: ['Si sale un aviso amarillo, el paciente se registró rápido desde la Agenda y faltan sus datos.'] },
  '/pacientes': { t: 'Pacientes', que: 'Buscar a un paciente y entrar a su información.',
    pasos: ['Escriba parte del nombre o el ID.', 'Los íconos de cada renglón abren sus citas, su resumen de citas o su historial.', 'Las pestañas de arriba cambian entre citas, resumen, historial clínico y medicamentos.'] },
  '/pacientes/[id]': { t: 'Citas del paciente', que: 'Todas las citas de un paciente con su estatus y sus datos de contacto.',
    pasos: ['Cambie el estatus de una cita desde su renglón.', 'Use las pestañas para ir a su resumen, historial clínico o medicamentos.'] },
  '/pacientes/[id]/resumen': { t: 'Resumen de citas', que: 'El motivo de consulta y la lista de sesiones numeradas con día y hora.',
    pasos: ['«Incluir faltas y cancelaciones» las agrega a la lista (sin número).', '«📋 Copiar como texto» para pegarlo en un mensaje o informe.', '«🖨 Imprimir / PDF» para el expediente.'] },
  '/pacientes/[id]/historial': { t: 'Historial clínico', que: 'La historia clínica del paciente, sus notas de sesión, adendas y referencias.',
    pasos: ['Llene o actualice la historia clínica y guárdela: cada cambio queda como versión.', 'Escriba la nota de la sesión (SOAP o evolución) y fírmela.', 'Para corregir una nota firmada, agregue una adenda.', 'Las referencias a otro profesional se crean e imprimen desde aquí.'],
    tips: ['Solo el administrador y el psicólogo del paciente ven el historial; recepción no.'] },
  '/pacientes/[id]/escuela': { t: 'Escuela del paciente', que: 'Qué maestros ven a este alumno y la retroalimentación de ida y vuelta con la escuela.',
    pasos: ['Revise que tenga escuela y la autorización del tutor (se marcan en Ingreso / actualizar → Escuela).', 'Marque a los maestros que verán su retroalimentación.', 'Escriba retroalimentación o sugerencias para el salón y dé «📨 Enviar a la escuela».', 'Las respuestas de los maestros aparecen aquí mismo.'],
    tips: ['Lo que escribe aquí lo leen los maestros: lenguaje sencillo, sin diagnósticos, resultados de pruebas ni datos de la familia.', 'Sin autorización del tutor el alumno no aparece en el portal aunque tenga maestros asignados.'] },
  '/escuelas': { t: 'Escuelas', que: 'Portal para orientadores y maestros: escuelas, cuentas, alumnos asignados y sus mensajes.',
    pasos: ['Agregue la escuela.', 'Invite a orientación o a cada maestro con su correo; mándele el enlace por WhatsApp.', 'En «👥 Asignar alumnos» marque qué alumnos ve cada maestro.', 'Lea los mensajes de la escuela y márquelos como leídos.'],
    tips: ['Orientación ve la lista de toda la escuela (ingreso, asistencias y si sigue, terminó o dejó de asistir). Cada maestro ve solo sus asignados, con la retroalimentación.', 'Un alumno solo aparece si su tutor firmó la autorización (formato en Documentos).', 'Nadie de la escuela ve el expediente, notas ni pruebas.'] },
  '/pacientes/[id]/medicamentos': { t: 'Medicamentos del paciente', que: 'Lo que toma el paciente y lo que conviene saber de cada medicamento.',
    pasos: ['«➕ Agregar medicamento»: escriba el nombre genérico o comercial, la dosis, desde cuándo y quién lo receta.', '«📖 Ver ficha»: efectos secundarios, qué observar en sesión, lo que suele decir el paciente y su efecto cognitivo.', '«⏹ Suspender» cuando lo deje: queda en el historial con fecha y motivo.', 'En «Para la sesión y la evaluación» vea la carga anticolinérgica y qué medicamentos pueden bajar el rendimiento en pruebas.', '«Qué decirle al paciente» trae frases listas para copiar.'],
    tips: ['El psicólogo no indica ni cambia medicamentos: la información es para psicoeducación y para hablar con el médico.'] },
  '/altas': { t: 'Cierre de caso y seguimientos', que: 'Dar de alta (cerrar) un caso y llevar sus seguimientos posteriores.',
    pasos: ['Para cerrar un caso: Pacientes → su nombre → Ingreso / actualizar → «🏁 Dar de alta».', 'Aquí aparecen los seguimientos pendientes: márquelos con «✔ Hecho» al llamar.', 'En «Altas registradas», «↩ Reingreso» reabre el caso si el paciente regresa.'],
    tips: ['El ingreso de un paciente nuevo está en Ingreso / actualizar.'] },
  '/finanzas': { t: 'Finanzas', que: 'Lo devengado, lo cobrado y lo pendiente del mes.',
    pasos: ['Devengado = citas realizadas del mes × el costo de la consulta del ingreso del paciente.', 'Pendiente = devengado menos lo cobrado en el mes.', 'La lista amarilla muestra citas sin costo: use «Capturar costo en el alta» para corregirlas.', 'Las pestañas llevan a pagos, reportes y comparativo por días.'] },
  '/finanzas/recibos': { t: 'Recibos', que: 'Recibos con folio consecutivo de cada pago, para imprimir, guardar en PDF o mandar por WhatsApp, y datos para factura.',
    pasos: ['En «Pagos del mes sin recibo», toque «🧾 Emitir recibo» y elija quién pagó (el paciente, la mamá, el tutor…).', 'Toque un recibo para verlo, imprimirlo o enviarlo por WhatsApp.', 'Si el paciente pide factura, guarde su RFC, régimen, C.P. y uso del CFDI con «🗂 Datos para factura».', '«⬇ Para el contador» descarga los recibos que piden factura, con sus datos fiscales.'],
    tips: ['El recibo no es un CFDI: la factura la emite su contador o su sistema de facturación.', 'Los recibos no se borran: el administrador los cancela con su motivo y el folio no se reutiliza. Si se anula un pago, su recibo se cancela solo.'] },
  '/pendientes': { t: 'Pendientes', que: 'Tablero de tareas: por hacer, en progreso y completado.',
    pasos: ['Escriba la tarea y presione Enter. Puede ponerle fecha límite y asignarla a alguien de su equipo.', 'Arrastre las tarjetas entre columnas (en el celular use las flechas ← →).', 'Toque una tarjeta para agregar notas, cambiar la fecha o borrarla.'],
    tips: ['«Mis tareas» son las que le tocan a usted; «Las que asigné», las que pidió a otros.', 'Sus tareas personales solo las ve usted; el administrador ve las de equipo.'] },
  '/materiales': { t: 'Materiales de intervención', que: 'Biblioteca de recursos terapéuticos por área de intervención: objetivos, actividades y archivos.',
    pasos: ['Cree un área con «＋ Nueva área» o empiece con las áreas sugeridas.', 'Abra un área para agregar objetivos con sus actividades y edades.', 'Suba fichas, hojas de trabajo, láminas o audios al área o a un objetivo (hasta 50 MB).'],
    tips: ['Los archivos son privados del consultorio: no suba aquí datos de pacientes.'] },
  '/finanzas/pagos': { t: 'Pagos', que: 'Registrar pagos de pacientes y ver adeudos del mes.',
    pasos: ['Registre cada pago con su monto y método.', 'En «Pagos del mes», «🧾 Recibo» emite el recibo con folio de ese pago (imprimir, PDF o WhatsApp).', '«Adeudos del mes» muestra quién debe y cuánto.'] },
  '/finanzas/reportes': { t: 'Reportes', que: 'Reporte de citas y cobros entre dos fechas.',
    pasos: ['Elija las fechas o una semana y dé «📊 Generar Reporte».', '«📥 Exportar CSV» para Excel; «🖨 Imprimir» para papel.'] },
  '/finanzas/comparativo': { t: 'Comparativo de días', que: 'Comparar cuánto trabaja y cobra según el día de la semana.',
    pasos: ['Elija el día de la semana y dé «📊 Generar».', '«🖨 Imprimir» si lo quiere en papel.'] },
  '/equipo': { t: 'Equipo y permisos', que: 'Datos de su consultorio, quién entra y qué puede ver cada quien.',
    pasos: ['«Mi consultorio»: nombre, responsable, domicilio, teléfono y logo que salen en los impresos.', 'En «Personas con acceso» cambie el rol, quite el acceso o corrija un nombre con ✏️.', 'Para sumar a alguien, escriba su correo y rol y dé «✉️ Crear invitación»; el enlace sirve una sola vez.', 'Si alguien olvidó su contraseña, «🔑 Contraseña temporal» genera una que usted le manda por WhatsApp; al entrar elegirá la suya.', 'La bitácora muestra quién abrió cada expediente y qué movimientos hubo.'],
    tips: ['Psicólogo: ve solo a sus pacientes. Recepción: agenda y contacto, sin expedientes ni finanzas.'] },
  '/respaldo': { t: 'Respaldo e importación', que: 'Bajar una copia de todo a su Google Drive e importar datos del sistema anterior.',
    pasos: ['«💾 Hacer respaldo ahora» crea una hoja de cálculo en su Drive con todo su consultorio.', 'Para importar del sistema anterior, elija qué traer (pacientes, citas, historiales) e «⬇️ Importar a la plataforma».'],
    tips: ['Se recomienda un respaldo por semana.'] },
  '/pruebas': { t: 'Pruebas del paciente', que: 'Qué pruebas de la Biblioteca convienen a un paciente según su motivo y edad.',
    pasos: ['Busque al paciente por nombre o ID.', 'Revise «¿Qué le preocupa?»: se deduce del motivo de consulta; corríjalo con un clic.', 'Vea las pruebas sugeridas y ábralas desde la Biblioteca.', '«➕ Agregar a la Ruta» la suma al caso en la Ruta clínica.'] },
  '/biblioteca': { t: 'Biblioteca', que: 'Pruebas, guías clínicas y manuales del consultorio en un solo lugar.',
    pasos: ['Filtre por categoría, informante o edad.', '«📄 Abrir» abre el documento.', 'Con el lápiz edita la ficha del documento (autores, reseña, temas, edades).'] },
  '/psicofarma': { t: 'PsicoFarma', que: 'Consulta de psicofármacos: efectos, qué observar en sesión, efecto cognitivo y avisos recientes con su fuente.',
    pasos: ['Busque por nombre, marca, clase o trastorno.', 'Toque un medicamento para ver su ficha completa.', '«Solo los cambiados» muestra lo actualizado en la última revisión.'],
    tips: ['Para registrar lo que toma un paciente use su pestaña 💊 Medicamentos.'] },
  '/ruta': { t: 'Ruta clínica 6-18', que: 'Guía la evaluación del neurodesarrollo paso a paso, de la entrevista al diagnóstico.',
    pasos: ['Abra o cree el caso del paciente.', 'Siga las sesiones en orden; en cada una capture lo que se pide.', 'En «Escalas» registre cuestionarios. «🔗 Copiar enlace para el informante» manda el cuestionario a papás o maestros con el ID del paciente.', '«⇩ Traer de mi programa» trae los puntajes ya calificados.', 'La integración arma las hipótesis y el diagnóstico con la evidencia de cada fuente.'],
    tips: ['Al contestar «Sí» aparece un recuadro para anotar cuáles o dar ejemplos; ese detalle pasa al historial clínico.', 'En la Sesión 1, el recuadro azul «📞 En el triaje» muestra lo que ya se contestó por teléfono; si dice «ya se copió», solo confírmelo.', 'Los tableros de TDAH, TEA, DI y Lenguaje muestran los casos de cada línea.'] },
  '/sugerencias': { t: 'Sugerencias y mejoras', que: 'Enviar ideas, errores u opiniones sobre la plataforma y ver la respuesta.',
    pasos: ['Elija si es una idea de mejora, algo que no funciona o una opinión.', 'Diga en qué pantalla y escríbalo con sus palabras.', '«📨 Enviar». Abajo verá cómo va cada una y la respuesta que le demos.'],
    tips: ['Cada sugerencia suma 1 punto; si se acepta, 3; si ya quedó hecha, 5. Con los puntos se llenan sus estrellas.', 'Desde «❓ Ayuda» de cualquier pantalla puede sugerir una mejora para esa pantalla.', 'No escriba datos de pacientes.'] },
  '/configuracion': { t: 'Mi cuenta', que: 'Su suscripción, su nombre y cédula, y la conexión con Google Drive.',
    pasos: ['«Datos profesionales»: corrija su nombre como sale en notas e impresos y capture su cédula.', '«Cambiar mi contraseña»: escriba la nueva dos veces y guarde.', '«Mi suscripción» (administrador): estado, monto y cómo pagar.', '«Google Drive»: conecte su Drive para guardar PDFs y respaldos.'] },
  '/plataforma': { t: 'Clientes y pagos', que: 'Administración de la plataforma: clientes, suscripciones y pagos.',
    pasos: ['«Por atender» muestra a quién se le vence o ya está en gracia.', '💵 registra un pago y recorre su vencimiento.', '✏️ cambia plan, fecha, pausa o el nombre del titular, y genera una contraseña temporal si la olvidó.', '⚙️ ajusta precio, días de prueba y datos de pago.'] },
};

const RUTA: Record<string, Ayuda> = {
  guia: { t: 'Guía de sesiones', que: 'Qué hacer en cada sesión de la evaluación y con qué pruebas.', pasos: ['Elija la sesión para ver objetivos, pruebas y qué observar.', 'Úsela como apoyo mientras aplica.'] },
  dxnp: { t: 'Diagnóstico neuropsicológico', que: 'Integrar los hallazgos en un diagnóstico neuropsicológico.', pasos: ['Revise los factores y áreas alterados del caso.', 'Redacte la integración con la evidencia de cada prueba.'] },
};

/** Ayuda de la pantalla actual (ruta y, en la Ruta clínica, su vista o tablero) */
export function ayudaDe(path: string, params?: URLSearchParams | null): Ayuda | null {
  if (path.startsWith('/ruta')) {
    const v = params?.get('vista'); if (v && RUTA[v]) return RUTA[v];
    const tb = params?.get('tablero');
    if (tb) return { t: 'Tablero ' + tb, que: 'Los casos de la línea ' + tb + ' y en qué paso va cada uno.', pasos: ['Toque un caso para abrirlo en la Ruta clínica.', 'Escriba en el buscador para filtrar por nombre.'] };
    return A['/ruta'];
  }
  const p = path.replace(/^\/pacientes\/(?!nuevo)[^/]+/, '/pacientes/[id]');
  if (A[p]) return A[p];
  if (path.startsWith('/proximamente')) return { t: 'Próximamente', que: 'Este módulo todavía está en construcción.', pasos: ['Mientras tanto, use las demás secciones del menú.'] };
  return null;
}
