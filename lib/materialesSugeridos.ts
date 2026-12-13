/** Áreas de intervención sugeridas para empezar la sección de Materiales.
 *  Son un punto de partida editable: cada consultorio las ajusta, borra o agrega las suyas. */
export const COLORES: Record<string, { fondo: string; tinta: string }> = {
  verde: { fondo: '#dcfce7', tinta: '#15803d' }, azul: { fondo: '#dbeafe', tinta: '#1d4ed8' }, morado: { fondo: '#ede9fe', tinta: '#6d28d9' },
  rosa: { fondo: '#fce7f3', tinta: '#be185d' }, naranja: { fondo: '#ffedd5', tinta: '#c2410c' }, amarillo: { fondo: '#fef3c7', tinta: '#a16207' },
  gris: { fondo: '#e5e7eb', tinta: '#374151' }, turquesa: { fondo: '#ccfbf1', tinta: '#0f766e' },
};
export const ICONOS = ['📁', '🗣️', '🎯', '🧠', '📖', '🔢', '💛', '🤝', '✋', '🧩', '🏠', '⚡', '🌱', '🎨', '🧘', '🎲'];

type Sug = { nombre: string; descripcion: string; color: string; icono: string; objetivos: { titulo: string; actividades: string; edades?: string }[] };
export const AREAS_SUGERIDAS: Sug[] = [
  { nombre: 'Lenguaje y comunicación', descripcion: 'Comprensión, expresión, vocabulario y uso social del lenguaje.', color: 'azul', icono: '🗣️', objetivos: [
    { titulo: 'Ampliar vocabulario por categorías semánticas', actividades: 'Clasificar tarjetas por categoría; juego de «dime tres…»; describir objetos por función, forma y uso.', edades: '3-8' },
    { titulo: 'Seguir instrucciones de dos y tres pasos', actividades: 'Circuitos con consignas encadenadas; «Simón dice» con dos acciones; aumentar la complejidad gradualmente.', edades: '3-7' },
    { titulo: 'Narrar una secuencia con inicio, desarrollo y final', actividades: 'Ordenar viñetas y contar la historia; recontar un cuento breve con apoyo visual.', edades: '4-10' },
  ] },
  { nombre: 'Atención y funciones ejecutivas', descripcion: 'Atención sostenida, control inhibitorio, memoria de trabajo, planeación y flexibilidad.', color: 'morado', icono: '🎯', objetivos: [
    { titulo: 'Aumentar el tiempo de atención sostenida en una tarea', actividades: 'Tareas de cancelación con tiempo creciente; registro visual del logro; pausas activas programadas.', edades: '5-12' },
    { titulo: 'Mejorar el control inhibitorio', actividades: 'Juegos de «alto/siga», Stroop adaptado, esperar turno con reloj visual.', edades: '4-12' },
    { titulo: 'Planear y organizar una tarea en pasos', actividades: 'Agenda visual; dividir la tarea escolar en pasos con lista de verificación; laberintos y torres.', edades: '7-16' },
  ] },
  { nombre: 'Memoria', descripcion: 'Memoria de trabajo, verbal y visual; estrategias de recuperación.', color: 'turquesa', icono: '🧠', objetivos: [
    { titulo: 'Fortalecer la memoria de trabajo verbal', actividades: 'Repetir series en orden directo e inverso; listas de compras; juegos de «en mi maleta llevo…».', edades: '5-14' },
    { titulo: 'Usar estrategias de agrupación y asociación', actividades: 'Agrupar palabras por categoría antes de memorizar; crear imágenes mentales; repaso espaciado.', edades: '8-18' },
  ] },
  { nombre: 'Lectoescritura', descripcion: 'Conciencia fonológica, decodificación, fluidez, comprensión y escritura.', color: 'naranja', icono: '📖', objetivos: [
    { titulo: 'Desarrollar la conciencia fonológica', actividades: 'Segmentar y unir sílabas y fonemas; rimas; identificar sonido inicial y final.', edades: '4-8' },
    { titulo: 'Mejorar la fluidez lectora', actividades: 'Lectura repetida de textos breves; lectura en eco y en coro; registro de palabras por minuto.', edades: '6-12' },
    { titulo: 'Comprender la idea principal de un texto', actividades: 'Preguntas antes, durante y después; subrayar palabras clave; resumir en una oración.', edades: '7-15' },
  ] },
  { nombre: 'Cálculo y razonamiento matemático', descripcion: 'Sentido numérico, operaciones y resolución de problemas.', color: 'amarillo', icono: '🔢', objetivos: [
    { titulo: 'Consolidar el sentido numérico', actividades: 'Contar con material concreto; recta numérica; comparar cantidades; «más uno / menos uno».', edades: '4-8' },
    { titulo: 'Resolver problemas de una y dos operaciones', actividades: 'Representar el problema con dibujos; identificar datos y pregunta; verbalizar el procedimiento.', edades: '7-13' },
  ] },
  { nombre: 'Regulación emocional', descripcion: 'Reconocimiento, expresión y manejo de emociones.', color: 'rosa', icono: '💛', objetivos: [
    { titulo: 'Reconocer y nombrar emociones propias y ajenas', actividades: 'Termómetro de emociones; tarjetas de expresiones faciales; diario de emociones con dibujos.', edades: '4-12' },
    { titulo: 'Usar una estrategia de calma ante la frustración', actividades: 'Respiración guiada; rincón de la calma; plan «¿qué hago cuando me enojo?» acordado con la familia.', edades: '4-14' },
  ] },
  { nombre: 'Conducta', descripcion: 'Seguimiento de reglas, rutinas y manejo de conductas desafiantes.', color: 'gris', icono: '⚡', objetivos: [
    { titulo: 'Seguir rutinas en casa con apoyo visual', actividades: 'Tablero de rutina mañana/tarde/noche; economía de fichas con reforzadores acordados.', edades: '3-10' },
    { titulo: 'Disminuir berrinches en transiciones', actividades: 'Anticipar cambios con reloj o temporizador; ofrecer opciones limitadas; reforzar la transición exitosa.', edades: '3-8' },
  ] },
  { nombre: 'Habilidades sociales', descripcion: 'Interacción con pares, turnos, juego compartido y resolución de conflictos.', color: 'verde', icono: '🤝', objetivos: [
    { titulo: 'Respetar turnos en juego estructurado', actividades: 'Juegos de mesa sencillos; tarjeta visual de «mi turno / tu turno»; modelado y role-playing.', edades: '4-10' },
    { titulo: 'Iniciar y mantener una conversación', actividades: 'Guiones sociales; preguntas de seguimiento; práctica con video-modelado.', edades: '6-16' },
  ] },
  { nombre: 'Motricidad fina y grafomotricidad', descripcion: 'Coordinación de manos y dedos para manipulación y escritura.', color: 'turquesa', icono: '✋', objetivos: [
    { titulo: 'Mejorar la pinza y la prensión del lápiz', actividades: 'Pinzas y pompones; plastilina; ensartado; adaptadores de lápiz.', edades: '3-7' },
    { titulo: 'Trazar líneas y formas básicas con control', actividades: 'Trazos en arena o pizarrón vertical; seguir caminos; copiar figuras de complejidad creciente.', edades: '3-7' },
  ] },
  { nombre: 'Autonomía y vida diaria', descripcion: 'Alimentación, vestido, higiene y organización personal.', color: 'amarillo', icono: '🏠', objetivos: [
    { titulo: 'Vestirse con mínima ayuda', actividades: 'Encadenamiento hacia atrás; secuencia visual de vestido; práctica con botones y cierres.', edades: '3-8' },
    { titulo: 'Preparar la mochila y materiales escolares', actividades: 'Lista de verificación con imágenes; revisar la noche anterior con un adulto y retirar el apoyo poco a poco.', edades: '6-12' },
  ] },
];
