/** Paciente de prueba (ficticio) para que los psicólogos nuevos vean la plataforma en acción:
 *  ficha, citas pasadas, notas SOAP, cobros (solo consultorios independientes) y un caso de la
 *  Ruta 6-18 avanzado hasta la Sesión 3 con escalas, WISC-IV y NEUROPSI ya capturados.
 *  Se marca con datos.demo = 'true' y se borra con la función SQL borrar_paciente_demo. */
import { crearClienteNavegador } from '@/lib/supabase/client';
import { miConsultorio, anotarBitacora } from '@/lib/consultorio';
import { FUNCIONES } from '@/lib/rutaPuente';

type Obj = Record<string, unknown>;
const sb = () => crearClienteNavegador();
const dia = (n: number) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const R = FUNCIONES as unknown as Record<string, (...a: unknown[]) => Promise<Obj>>;

export const NOMBRE_DEMO = 'Mateo Ejemplo Prueba (PACIENTE DE PRUEBA)';

export async function pacienteDemo(): Promise<{ id: string; codigo: string } | null> {
  const { data } = await sb().from('pacientes').select('id, codigo').eq('datos->>demo', 'true').limit(1).maybeSingle();
  return (data as { id: string; codigo: string } | null) || null;
}

/** Crea el paciente de prueba si no existe. conDinero = registrar cobros y una cita futura
 *  (solo en consultorios independientes, para no tocar las finanzas ni la agenda del Centro). */
export async function crearPacienteDemo(conDinero: boolean): Promise<string> {
  if (await pacienteDemo()) return 'Ya tiene un paciente de prueba.';
  const m = await miConsultorio();
  const fnac = (() => { const d = new Date(); d.setFullYear(d.getFullYear() - 9); d.setMonth(d.getMonth() - 4); return d.toISOString().slice(0, 10); })();

  const { data: pac, error } = await sb().from('pacientes').insert({
    consultorio_id: m.consultorio_id, nombre_completo: NOMBRE_DEMO, fecha_ingreso: dia(-21), fecha_nacimiento: fnac,
    tipo_paciente: 'Menor', tipo_servicio: 'Evaluación', fuente: 'Recomendado', telefono: '6640000000', costo_consulta: 600, estatus: 'ACTIVO',
    datos: {
      demo: 'true', genero: 'Masculino', lugar_nacimiento: 'Tijuana, B.C.', ocupacion: 'Estudiante', tipo_familia: 'Familia Unida', escolaridad_padres: 'Preparatoria y licenciatura', alergias: 'Ninguna conocida', escuela: 'Primaria Ficticia «Ejemplo»', grado: '4.º', grupo: 'B', turno: 'Matutino', lateralidad: 'Diestro',
      tutor_legal: 'Laura Ejemplo (madre)', madre_nombre: 'Laura Ejemplo', madre_telefono: '6640000000', padre_nombre: 'Jorge Prueba',
      vive_con: 'Mamá, papá y una hermana de 5 años',
      motivo_consulta: 'La maestra reporta que se distrae en clase, no termina los trabajos y olvida tareas y materiales. Paciente ficticio para conocer la plataforma.',
    },
  }).select('id, codigo').single();
  if (error || !pac) throw new Error('No se pudo crear el paciente de prueba: ' + (error?.message || ''));
  const p = pac as { id: string; codigo: string };

  // Citas: tres sesiones ya realizadas (pasadas, no ocupan la agenda) y, en independientes, una próxima
  const pasadas = [[-21, 'Evaluación · Sesión 1 (entrevista con los padres)'], [-14, 'Evaluación · Sesión 2 (WISC-IV)'], [-7, 'Evaluación · Sesión 3 (NEUROPSI)']] as const;
  const citas: string[] = [];
  for (const [n, motivo] of pasadas) {
    const { data } = await sb().from('citas').insert({ consultorio_id: m.consultorio_id, paciente_id: p.id, fecha: dia(n), hora_inicio: '16:00', hora_fin: '17:00', estatus: 'REALIZADA', motivo, costo: 600 }).select('id').single();
    citas.push((data as { id: string } | null)?.id || '');
  }
  if (conDinero) {
    for (const h of ['16', '17', '18', '19', '12', '13']) {
      const { error: e } = await sb().from('citas').insert({ consultorio_id: m.consultorio_id, paciente_id: p.id, fecha: dia(7), hora_inicio: h + ':00', hora_fin: (+h + 1) + ':00', estatus: 'PROGRAMADA', motivo: 'Evaluación · Sesión 4 (lectura y escritura)', costo: 600 });
      if (!e) break;
    }
  }

  // Notas SOAP de las tres sesiones
  const notas = [
    { s: 'Madre refiere que desde 1.º de primaria «se le olvida todo» y no termina en clase; en casa necesita que le repitan las instrucciones.', o: 'Entrevista con ambos padres. Desarrollo sin complicaciones. Sueño 9.5 h. Sin banderas médicas.', a: 'Hipótesis principal: TDAH de presentación inatenta. Descartar causa emocional y del aprendizaje.', pl: 'Entregar escalas a padres y maestra (SNAP-IV, BRIEF-2, SDQ). Sesión 2: WISC-IV.' },
    { s: 'Llega tranquilo, dice que la escuela «está aburrida» y que le cuesta copiar del pizarrón.', o: 'WISC-IV: CIT 92; Memoria de trabajo 82 y Velocidad de procesamiento 85, más bajos que Comprensión verbal 98 y Razonamiento perceptual 102.', a: 'Perfil con debilidad en memoria de trabajo y velocidad; capacidad general en promedio.', pl: 'Sesión 3: NEUROPSI Atención y Memoria y tamizaje académico.' },
    { s: 'Se cansa a partir del minuto 25; mejora con pausas e instrucciones cortas.', o: 'NEUROPSI: Atención y funciones ejecutivas 78; Memoria 95. Lectura 72 palabras por minuto.', a: 'Atención por debajo de lo esperado con memoria conservada; consistente con las escalas de padres y maestra.', pl: 'Completar tamizaje de lectura y escritura; preparar integración y devolución.' },
  ];
  await sb().from('notas_sesion').insert(notas.map((n, i) => ({
    consultorio_id: m.consultorio_id, paciente_id: p.id, fecha: dia(pasadas[i][0]), numero: i + 1, tipo: 'SOAP',
    subjetivo: n.s, objetivo: n.o, analisis: n.a, plan: n.pl,
  })));

  // Cobros (solo independientes)
  if (conDinero) {
    await sb().from('pagos').insert(citas.filter(Boolean).map((cid, i) => ({
      consultorio_id: m.consultorio_id, paciente_id: p.id, cita_id: cid, fecha: dia(pasadas[i][0]), monto: 600,
      metodo: i === 1 ? 'Transferencia' : 'Efectivo', concepto: 'Sesión de evaluación (prueba)',
    })));
  }

  // Ruta clínica 6-18 hasta la Sesión 3
  try {
    const r = await R.ruta_abrirCaso(p.codigo, 'Inatención en clase y en casa; no termina trabajos; olvida tareas (caso de prueba).');
    const caso = String(r.casoId || '');
    await R.ruta_guardarSesion(caso, 'S0', {
      s0_motivo: 'Que se distrae mucho y no termina nada en la escuela.', s0_vive_con: 'Mamá, papá y hermana menor', s0_otros: 'La maestra lo reporta desde 2.º',
      s0_cambio_pais: 'no', s0_rf_perdida: 'no', s0_rf_convulsiones: 'no', s0_rf_golpe: 'no', s0_rf_sueno: 'no', s0_rf_violencia: 'no', s0_rf_medic: 'Ninguno', s0_docs: ['acta', 'boletas'],
    }, 'COMPLETA');
    await R.ruta_guardarSesion(caso, 'S1', {
      s1_encuadre: ['consent', 'privacidad', 'escuela', 'asent', 'confid'],
      s1_mot_madre: 'Se le olvida todo, hay que repetirle las cosas; tarda horas en la tarea.', s1_mot_padre: 'Es muy despistado, pero no es inquieto.',
      s1_mot_maestra: 'No termina los trabajos, se queda viendo por la ventana, pierde útiles.', s1_desde: 'Desde 1.º de primaria', s1_donde: ['casa', 'escuela'],
      s1_espera: 'Saber si tiene TDAH y cómo ayudarlo.', s1_semanas: 39, s1_peso: 3200, s1_complic: 'no', s1_sust_emb: 'no', s1_hosp: 'no',
      s1_camino: 12, s1_palabras: 11, s1_frases: 22, s1_inteligible: 3, s1_motor_fino: 'no', s1_torpeza: 'no', s1_lengua_casa: 'Español',
      s1_queja_acad: ['escritura'], s1_repite: 'no', s1_apoyo: 'no',
      s1_inat_casa: 'si', s1_inat_escuela: 'si', s1_hiper_casa: 'no', s1_hiper_escuela: 'no', s1_antes12: 'si', s1_solo_lectura: 'no', s1_cambio_brusco: 'no',
      s1_aten_ej: 'Mejora cuando le dan instrucciones cortas y trabaja a solas con la mamá.',
      s1_amigos: 'si', s1_bromas: 'si', s1_intereses: 'no', s1_rigidez: 'no', s1_social_temprana: 'no', s1_sensorial: 'no',
      s1_preocupa: 'no', s1_tristeza: 'no', s1_irrit: 'no', s1_autoestima: 'si', s1_adversos: 'no',
      s1_horas_sueno: 9.5, s1_ronca: 'no', s1_pantalla: 2, s1_pantalla_noche: 'no', s1_convulsiones: 'no', s1_medic: 'Ninguno', s1_fam_cambios: 'no',
      s1_fortalezas: 'Le gustan los dinosaurios y armar legos; es cariñoso y tiene buenos amigos.', s1_autonomia: 'no',
    }, 'COMPLETA');
    await R.ruta_guardarEscalas(caso, [
      { EscalaID: 'demo1', Instrumento: 'SNAP-IV', Informante: 'Padres', Paquete: 'base', Tanda: 1, Estado: 'CALIFICADA', FechaEnvio: dia(-21), FechaDevolucion: dia(-16), Resultado: { inat: 7, hi: 3 } },
      { EscalaID: 'demo2', Instrumento: 'SNAP-IV', Informante: 'Maestro', Paquete: 'base', Tanda: 1, Estado: 'CALIFICADA', FechaEnvio: dia(-21), FechaDevolucion: dia(-15), Resultado: { inat: 7, hi: 2 } },
      { EscalaID: 'demo3', Instrumento: 'BRIEF-2', Informante: 'Padres', Paquete: 'base', Tanda: 2, Estado: 'CALIFICADA', FechaEnvio: dia(-14), FechaDevolucion: dia(-10), Resultado: { tmax: 68, indices: 'Memoria de trabajo, Planificación', forma: 'Familia' } },
      { EscalaID: 'demo4', Instrumento: 'SDQ', Informante: 'Padres', Paquete: 'base', Tanda: 2, Estado: 'CALIFICADA', FechaEnvio: dia(-14), FechaDevolucion: dia(-10), Resultado: { hiper: 'anormal', emo: 'normal', cond: 'normal', pares: 'normal', total: 'limite' } },
      { EscalaID: 'demo5', Instrumento: 'SCARED', Informante: 'Autoinforme', Paquete: 'base', Tanda: 2, Estado: 'CALIFICADA', FechaEnvio: dia(-14), FechaDevolucion: dia(-14), Resultado: { total: 14, panico: 2, gad: 4, separacion: 2, social: 4, escolar: 1 } },
    ]);
    await R.ruta_guardarSesion(caso, 'ESC', {}, 'COMPLETA');
    await R.ruta_guardarSesion(caso, 'S2', {
      s2_entrevista: 'Le gusta el recreo y educación física; lo que más le cuesta es copiar del pizarrón y terminar a tiempo. Tiene dos amigos cercanos.',
      em_aspecto: 'Adecuado', em_contacto: 'Cooperador y amable', em_motora: 'Sin inquietud motora evidente', em_lenguaje: 'Fluido y comprensible',
      em_animo: 'Eutímico', em_pensamiento: 'Sin alteraciones', em_orientacion: 'Orientado', em_atencion: 'Se distrae con ruidos del pasillo; requiere repetir instrucciones', em_juicio: 'Adecuado',
      werr: ['w_dig_inv', 'w_salto', 'w_caida'],
      wisc_ICV: 98, wisc_IRP: 102, wisc_IMT: 82, wisc_IVP: 85, wisc_CIT: 92,
      ws_SE: 10, ws_VB: 9, ws_CO: 10, ws_DC: 11, ws_CD: 10, ws_MT: 10, ws_RD: 6, ws_LN: 7, ws_CL: 7, ws_BS: 8,
      s2_conducta: 'Trabaja con buena disposición; en Retención de dígitos y Claves se distrae y pierde el hilo. Resultados válidos.',
    }, 'COMPLETA');
    await R.ruta_guardarSesion(caso, 'S3', {
      s3_escolaridad: 4, s3_edicion: 'NEUROPSI Atención y Memoria, 2.ª ed.', s3_fatiga: 'si', s3_pausa: 'si',
      np_AFE: 78, np_MEM: 95, np_TOT: 84, s3_ta_ppm: 72,
      s3_conducta: 'Inquietud y fatiga creciente desde el minuto 25; mejora tras una pausa.',
      s3_ta_obs: 'Omite letras al copiar; ortografía irregular; cálculo de su grado sin dificultad.',
    }, 'EN_CURSO');
    await R.ruta_actualizarCaso(caso, { Etapa: 'S3' });
  } catch { /* la Ruta es un extra: si falla, el paciente de prueba queda igual */ }

  await anotarBitacora('DEMO', 'pacientes', p.codigo, 'Paciente de prueba creado');
  return 'Listo: se creó «' + NOMBRE_DEMO + '».';
}

export async function borrarPacienteDemo(): Promise<string> {
  const p = await pacienteDemo();
  if (!p) return 'No hay paciente de prueba.';
  const { error } = await sb().rpc('borrar_paciente_demo', { p_paciente: p.id });
  if (error) return /function|does not exist/i.test(error.message) ? 'Falta correr el SQL 13 en Supabase.' : 'No se pudo borrar: ' + error.message;
  await anotarBitacora('DEMO', 'pacientes', p.codigo, 'Paciente de prueba borrado');
  return 'Paciente de prueba borrado.';
}
