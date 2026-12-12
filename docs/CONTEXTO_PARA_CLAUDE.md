# Manual de continuidad del proyecto · Brújula Clínica / Consultorio Aquí y Ahora

**Para:** Claude (o cualquier asistente o programador) que retome este proyecto sin la conversación original.
**Escrito:** 7 de diciembre de 2026, al cierre del último cambio publicado (commit `42af119`).
**Dueño:** Mtro. Miguel Ángel González Ruiz, neuropsicólogo, director del Centro Psicológico Aquí y Ahora A.C., Tijuana, B.C.

> **Instrucción para Claude al recibir este PDF:** léelo completo antes de tocar nada. Si estás en un entorno con terminal, clona el repositorio (sección 3) y confirma con `git log --oneline | head` que el último commit coincide con la sección 15. Si hay commits más nuevos, el código manda sobre este documento. Responde siempre en español, de usted en la plataforma y de tú con Miguel.

---

## 1. Quién es el usuario y cómo trabajar con él

- Miguel es neuropsicólogo clínico (evaluación infantil, adolescente y adulta; TDAH, TEA, DI, dislexia). Cursa la Maestría en Neuropsicología (UDCI).
- Habla español. Es **directo y exigente**: corrige cuando algo no queda bien. Es **muy visual**: prefiere tablas, listas y capturas.
- No es programador profesional, pero entiende Apps Script, Supabase y Netlify a nivel de uso. Necesita **instrucciones paso a paso con nombres exactos de botones**.
- Los materiales para **familias y pacientes** van en blanco y negro, planos y convencionales: si la gente nota que es hecho con IA, se asusta y no le hace caso.
- Se atiende a sí mismo; manda capturas de pantalla para reportar fallas.
- Quiere **juntar varios cambios y publicar una sola vez** (cada publicación cuesta créditos de Netlify).
- El usuario de la plataforma (psicólogos) se trata **de usted** en los textos de la interfaz.

### Reglas de seguridad que nunca se rompen
1. **Nunca** pedir ni aceptar la contraseña de la base de datos de Supabase, ni la *Secret key* / *service_role*.
2. El *Client secret* de Google y `GOOGLE_TOKEN_KEY` **nunca** pasan por Claude: Miguel los pega directo en Netlify.
3. No meter en el código: correos de Miguel, IDs de hojas de Google, ni datos reales de pacientes. Las pruebas locales usan **datos ficticios**.
4. Antes de volver a correr el SQL «2 vincular mi usuario», **advertir**: crea consultorios duplicados.
5. No exponer valores de CLAVE_STAFF ni PIN del sistema anterior.
6. Archivos de colegas van solo al proyecto del colega.
7. La **recarga automática de créditos** de Netlify se queda **apagada**.
8. Publicar (push a `main`) **una vez por lote** de cambios.

---

## 2. Qué es el proyecto

Una plataforma web de gestión clínica para psicólogos, nacida de un sistema anterior que Miguel tenía en **Google Sheets + Apps Script** (pacientes, agenda, finanzas, Ruta clínica 6-18, módulos de pruebas). Se migró a una plataforma en línea que ya **usa en la práctica real desde el 7 de diciembre de 2026** (importó todos sus pacientes).

**Dos caras de la misma plataforma:**

| Quién | Qué ve |
| --- | --- |
| Su Centro y su equipo (recepción, psicólogos del centro) | Marca **Centro Psicológico Aquí y Ahora A.C.**, su logo Ψ |
| Psicólogos independientes invitados | Marca **Brújula Clínica** (ícono de brújula) + nombre y logo de **su propio** consultorio |

**Modelo de negocio (decidido dic 2026):** rentar la plataforma en línea por una cuota pequeña a psicólogos de México y luego Latinoamérica. Cada psicólogo tiene su consultorio aislado; sus documentos y respaldos van a **su propio Google Drive**. Planea dos versiones (psicoterapia y neuropsicología) con módulos activables, lanzamientos por etapas, configuración por país, cobro con Mercado Pago/Stripe. **Por ahora:** piloto con 5 psicólogos independientes que darán observaciones.

---

## 3. Dónde vive todo

| Pieza | Dato |
| --- | --- |
| Repositorio | GitHub `psicmiguelglez-bit/consultorio-app`, rama `main` |
| Copia de trabajo de Claude | `/home/claude/consultorio-app` (en sesiones de Claude con terminal) |
| Hosting | **Netlify**, sitio `proyectoconsultorio` → `proyectoconsultorio.netlify.app` |
| Dominio | **app.centropsicologicoaquiyahora.org** (DNS en Netlify) |
| Base de datos y usuarios | **Supabase**, proyecto `etoyitibdngrobofvizz` (`https://etoyitibdngrobofvizz.supabase.co`) |
| Google Cloud | Proyecto «Consultorio Aqui y Ahora» (`consultorio-aqui-y-ahora`) — OAuth para Drive |
| Netlify plan | Personal, 9 USD/mes, renueva el día 7 de cada mes |

**Créditos Netlify:** 15 por publicación de producción; 2 por cada 10 000 visitas; 20 por GB de transferencia; 10 por GB-hora de cómputo.

**Publicar:** `git push origin main` → Netlify construye solo (~3 min). Para subir algo sin publicar (por ejemplo documentación), poner `[skip ci]` en el mensaje del commit.

### Variables de entorno (en Netlify → Site configuration → Environment variables)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (clave **pública**; también se acepta `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (los pega Miguel)
- `GOOGLE_TOKEN_KEY` (llave para cifrar los tokens de Drive; la pega Miguel)

### Configuración de Supabase Auth (ya hecha)
- «Allow new users to sign up»: **ON** (necesario para invitaciones).
- «Confirm email»: **OFF**.
- Site URL: `https://app.centropsicologicoaquiyahora.org`.

---

## 4. Tecnología

- **Next.js 15** (App Router) + **React 19** + TypeScript. Sin Tailwind: estilos en `app/globals.css`.
- **Supabase** (`@supabase/ssr`, `@supabase/supabase-js`): Postgres con **RLS** (seguridad por filas) y Auth.
- `exceljs` (leer/escribir xlsx en navegador y servidor), `jspdf` (PDF en blanco y negro), `chart.js` (gráficas).
- Node 22 en Netlify (`netlify.toml`).

### Estructura
```
app/
  (privado)/          páginas con sesión: layout.tsx revisa usuario, miembro y bienvenida
    inicio  agenda  estatus  movil  documentos
    pacientes (lista, nuevo, [id], [id]/datos, [id]/historial)  altas
    finanzas (+ pagos, reportes, comparativo)  equipo  respaldo  configuracion
    pruebas  biblioteca  ruta  proximamente/[modulo]
  api/drive/{carpeta,hoja-pacientes,respaldo}   api/google/{conectar,callback,estado,desconectar}
  entrar (login + registro por invitación)  privacidad  terminos  salir
components/  Navegacion, Bienvenida, DatosConsultorio, ConsDatos, SinConsultorio, RutaClinica,
             HistorialClinico, CitasPaciente, DriveConexion, ...
lib/         supabase/{client,server,config}, consultorio, marca, google, drive, importar,
             catalogoPruebas, catalogoGuias, disponibles, escalonado, pdf, documentos-legado,
             expediente, rutaPuente, rutaMarcado, ...
public/      logo.png (Centro), brujula.svg (Brújula), ruta/{ruta.js, modulos.js, joya.js, ruta.css, modulos.css}
supabase/migrations/  0001 … 0011 (ver sección 6)
middleware.ts  protege todo salvo /entrar, /privacidad, /terminos y archivos estáticos
```

---

## 5. Seguridad y roles

Cada usuario es **miembro** de un consultorio (`miembros`: user_id, consultorio_id, rol, nombre, correo, activo).

| Rol | Puede |
| --- | --- |
| `admin` | Todo su consultorio: finanzas, equipo, respaldo, bitácora |
| `psicologo` | Solo **sus** pacientes (`pacientes.psicologo_id = auth.uid()`): expediente, notas, Ruta, sus citas y cobros |
| `recepcion` | Pacientes y citas (agenda, contacto); **no** notas, historial, pagos, bitácora |

Funciones SQL de apoyo (SECURITY DEFINER): `es_miembro`, `mi_rol`, `es_admin`, `ve_paciente`, `ve_clinico`, `ve_caso`, `es_plataforma_admin`.

- Un miembro con `activo = false` no ve nada.
- El admin no puede cambiar su propio rol.
- El trigger `asignar_psicologo` pone `psicologo_id` al crear un paciente siendo psicólogo y bloquea que un psicólogo lo reasigne.
- `plataforma_admins`: tabla con el user_id de Miguel. Solo él ve en **Equipo y permisos** la sección «🌐 Psicólogos independientes».

### Invitaciones
Tabla `invitaciones` (código, correo exacto, tipo, rol, nombre, nombre_consultorio, vence, usada_en).
- Tipo `equipo`: se une al consultorio de quien invita con un rol.
- Tipo `consultorio`: crea un **consultorio nuevo e independiente** con el invitado como admin (`porcentaje_centro` 0).
- RPC: `info_invitacion(p_codigo)` (permitida a anónimos) y `aceptar_invitacion(p_codigo)`. Valida que el correo coincida y que no se haya usado.
- Enlace: `https://app.centropsicologicoaquiyahora.org/entrar?invitacion=<código>`.
- Flujo: `app/entrar/registro.tsx` llama `info_invitacion` → signUp (o entra si ya tiene usuario) → `aceptar_invitacion` → `/inicio`. Si un usuario sin consultorio entra, ve `SinConsultorio` para pegar el código.

Probado localmente en Postgres 16 (consultorios aislados, recepción sin notas, psicólogo solo lo suyo, invitación con otro correo rechazada, invitación usada rechazada). Todo pasó.

---

## 6. Base de datos: migraciones

Las migraciones están en `supabase/migrations/`. A Miguel se le entregan como `.sql.txt` numerados para pegar en **Supabase → SQL Editor → Run**. Corridas por Miguel: 1 a 13 (verificar la 14). El siguiente archivo es el **15**.

| Archivo | SQL para Miguel | Contiene |
| --- | --- | --- |
| 0001_base | 1 crear tablas | consultorios, miembros, pacientes, citas, bitacora, es_miembro |
| (manual) | 2 vincular mi usuario | liga su usuario a su consultorio (**no volver a correr**) |
| 0002_pacientes | 3 | código automático PAT-AAAAMMDD-NNNN |
| 0003_agenda | 4 | validar choque de horario, costo de cita |
| 0004_finanzas | 5 | pagos (cita_id ON DELETE SET NULL) |
| 0005_altas | 6 | altas, dar_alta, reingresar |
| 0006_expediente | 7 | historial_clinico (18 secciones), notas_sesion |
| 0007_drive | 8 | google_drive (token cifrado, carpeta raíz), carpetas_drive, documentos_drive |
| 0008_ruta | 9 | ruta_casos, ruta_sesiones, ruta_puntajes, ruta_escalas, ruta_eventos, ruta_modulos, ruta_config |
| 0009_biblioteca | 10 | biblioteca_docs, ajustes, bucket privado `biblioteca` |
| 0010_roles | 11 | roles, RLS por rol, psicologo_id, plataforma_admins, invitaciones; citas pasadas no validan choque |
| 0011_identidad_consultorio | 12 | consultorios.domicilio, telefono, responsable, logo (data URL o ruta), marca_plataforma (false = Centro) |
| 0012_paciente_demo | 13 | borrar_paciente_demo (paciente de prueba con datos->>'demo'='true') |
| 0013_nom004 | 14 | NOM-004: notas fijas (trigger registro_fijo) + notas_adendas; autor/autor_cedula por trigger poner_autor; referencias (referencia/interconsulta); historial_versiones (versión por sesión de edición, 30 min); HC y altas sin borrado; pacientes con expediente no se borran (conservar_expediente); bitácora fija; miembros.cedula + guardar_mi_cedula; flag app.borrando_demo |

Tabla `ajustes` (consultorio_id, clave, valor jsonb): guarda p. ej. `pruebas_disponibles`.

---

## 7. Marca y datos por consultorio (lo último que se hizo)

- `lib/marca.ts`: `MARCA` (Brújula Clínica), `fijarCons`, `cons()`, `logoAbs()`, `logoImg()`, `lineaDir()`, `recordarMarca()`.
- `components/ConsDatos.tsx`: en el layout privado pone los datos del consultorio en `window.__CONS` y `window.DOCS_CENTRO` (los usa la Ruta, que es script clásico); ajusta título e ícono de la pestaña; exporta `useCons`, `LogoCons`, `NombreCons`.
- **Todo** lo impreso (PDF, documentos, reportes de finanzas, resumen de alta, lista Sec. 116, expediente) y los mensajes de WhatsApp usan el nombre/domicilio/teléfono/logo del consultorio, ya no texto fijo del Centro.
- `consultorios.marca_plataforma`: `false` solo para el Centro (consultorio cuyo admin está en plataforma_admins). Si es `true`, el encabezado muestra el logo del consultorio (o la brújula) y debajo «Brújula Clínica».
- Pantalla de entrada (`app/entrar/MarcaEntrada.tsx`): muestra Brújula si llega con invitación o si `localStorage.marca = 'brujula'`; si no, el Centro.
- **Bienvenida** (`components/Bienvenida.tsx`): se muestra si `user.user_metadata.bienvenida` no existe. Paso 1: confidencialidad + casilla «Acepto». Paso 2 (solo admin): datos del consultorio (para independientes, **en blanco**). Al terminar: `auth.updateUser({data:{bienvenida, bienvenida_version:1}})` y nota en bitácora `CONFIDENCIALIDAD`.
- Carpeta de Drive nueva se llama «Expedientes del consultorio»; la hoja «Pacientes del consultorio» (busca también el nombre viejo «Pacientes · Aquí y Ahora»).

---

## 8. Módulos de la plataforma

| Módulo | Dónde | Notas |
| --- | --- | --- |
| Dashboard | /inicio | Sin dinero a propósito (Miguel quiere que lo presuman). Gráficas 30 días. Botón «Agenda de mañana a recepción» (WhatsApp) |
| Agenda | /agenda | Día/semana, arrastrar y soltar, clic derecho (mover, copiar, estatus, borrar, WhatsApp), enlace `?fecha=&cita=`. **Borrar cita** con confirmación (7 dic) |
| Estatus de citas | /estatus | Cambiar estatus en lote |
| Agenda móvil | /movil | Para celular; botones Llegó/Faltó/Canceló/Borrar |
| Documentos | /documentos | Consentimientos y constancias (menores, adultos, parejas), textos tal cual del sistema anterior (`lib/documentos-legado.ts`) |
| Pacientes | /pacientes | Búsqueda, lista Sec. 116 imprimible, «Enviar a Google Sheets», ficha, citas, notas SOAP, historial clínico 18 secciones |
| Altas | /altas | Resumen de alta imprimible, seguimientos |
| Finanzas | /finanzas | Reporte mensual, pagos y adeudos, reportes de ocupación, comparativo por días |
| Equipo y permisos | /equipo | Datos del consultorio (DatosConsultorio), miembros, invitar, psicólogos independientes (solo Miguel) |
| Respaldo e importación | /respaldo | Respaldo manual a Drive (hoja de Google + .json, subcarpeta «Respaldos»); importador del sistema anterior (xlsx) |
| Mi cuenta | /configuracion | Conectar Google Drive (permiso `drive.file`) |
| Pruebas del paciente | /pruebas | Escalonado: Nivel 1 tamizaje (máx. 2 por informante), Nivel 2 si sale elevado, Nivel 3 directas; 4 columnas (autoinforme, padres, maestro, directa); sustitutos si no tiene la prueba. Guarda en `ruta_escalas` (paquete 'escalonado') y config en `ruta_modulos(caso,'PRUEBAS','config')` |
| Biblioteca | /biblioteca | Pestaña Pruebas (62 fichas en `lib/catalogoPruebas.ts`, «la tengo» en ajustes) y Guías (PDF al bucket `biblioteca`, ficha auto con `lib/catalogoGuias.ts`, siempre con crédito al autor) |
| Ruta clínica 6-18 | /ruta | Interfaz original del Apps Script corriendo como scripts clásicos (ver sección 9). Tableros TDAH, TEA, DI, Lenguaje, Guía de sesiones, **Diagnóstico neuropsicológico** («la joya») |
| Modo presentación | botón en encabezado | Datos ficticios, montos ocultos, no guarda |

---

## 9. La Ruta clínica (arquitectura especial)

- Es la interfaz original de Apps Script (RutaUI) servida desde `public/ruta/`. `components/RutaClinica.tsx` carga en orden `ruta.css`, `modulos.css?v=2`, `ruta.js?v=1`, `modulos.js?v=2`, `joya.js?v=3`. **Si se cambia un .js, subir el número `?v=`** para romper caché.
- El HTML base sale de `lib/rutaMarcado.ts`.
- `lib/rutaPuente.ts` reemplaza a `google.script.run.ruta_xxx(...)`: atiende las mismas funciones con los mismos datos, pero contra Supabase. `goToView` se define una sola vez para que los módulos sobrevivan al remontar.
- `joya.js`: Diagnóstico neuropsicológico con pestañas Tablero/Redacción: anillo de evidencia, perfil WISC en SVG, cerebro de Luria (`JY_ZONAS`), barras por dominio, matriz de hipótesis, escalas, tarjetas DSM-5-TR (TDAH, TEA, DI, TEAp), propuesta en 4 niveles con códigos CIE, `jyImprimirTablero`, `jyFamilia` (resumen B/N para la familia).
- Umbrales de «escala elevada»: `ruEscalaElevada` en ruta.js; espejo en `lib/escalonado.ts` → `elevada()`. **Mantenerlos iguales.**

---

## 10. Google Drive

- OAuth propio (`app/api/google/*`), permiso solo `drive.file` (la plataforma solo ve lo que ella crea). El refresh token se guarda **cifrado** con `GOOGLE_TOKEN_KEY` en `google_drive`.
- `lib/google.ts`: `miDrive()`, `driveCarpeta`, `driveSubcarpeta`, `driveSubir` (multipart, opcional convertir a hoja de Google), `CARPETA_RAIZ`.
- Una carpeta por paciente (sin subcarpetas), botón 📁 junto a «Ver».
- **Estado de publicación en Google (7 dic 2026):** se pusieron páginas /privacidad y /terminos; se verificó el dominio en Search Console con un registro TXT en el DNS de Netlify. Hay que esperar ~24 h (desde ~7 dic 12:00) y luego en Google Cloud → Branding → «Corregí los problemas» → Continuar, hasta que diga «En producción». **No cambiar el nombre de la app en Google** mientras tanto (reinicia la verificación). Los independientes, al conectar Drive, ven el nombre que está en Google Cloud.

---

## 11. Importador del sistema anterior

`lib/importar.ts` lee el xlsx en el navegador (exceljs) y mapea hojas:
PACIENTES_MAESTRO, DATOS_ESCOLARES, FAMILIA_DOMICILIO, AGENDA_CITAS, SESIONES_NOTAS, FINANZAS, HISTORIAL_CLINICO, CHECKLIST_PACIENTES, CIERRE_CASOS, RUTA_CASOS, RUTA_SESIONES, RUTA_PUNTAJES, RUTA_ESCALAS, RUTA_EVENTOS, RUTA_MODULOS.

- Es **idempotente**: pacientes, citas y casos por código; notas y pagos por conteo (multiconjunto) para no perder dos iguales del mismo día; historial y altas por paciente.
- Inserta en lotes de 200; si un lote falla, va fila por fila y junta hasta 60 errores.
- **Ojo:** si se reimporta el mismo xlsx, las citas que se borraron en la plataforma **vuelven**.
- Miguel ya importó. Pendiente: que reimporte después del SQL 11 y mande la tabla final para revisar errores restantes (había: Pac 1, Citas 19, Notas 12, Pagos 7, HC 3, Ruta 1 antes de los arreglos).

---

## 12. Cómo probar localmente (sin tocar datos reales)

- **Simulador de Supabase:** `/tmp/mockdb/server.js` (Node, puerto 54321): PostgREST + Auth en memoria con datos ficticios (consultorio «Consultorio Psic. Laura Ejemplo», pacientes «Ana Prueba López», «Beto Ficticio Ruiz»). Soporta select con embeds, filtros, or/ilike, upsert, delete, storage, `PUT /auth/v1/user`. *Vive en /tmp: si se perdió, rehacerlo.*
- Arrancar:
  ```
  node /tmp/mockdb/server.js &
  NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=x npx next dev -p 3005
  ```
- Sesión en Playwright: cookie `sb-127-auth-token` con valor `base64-` + JSON de sesión en base64url (ver scripts `/tmp/mockdb/p3.py … p8.py`).
- **RLS real:** clúster Postgres 16 en `/tmp/pg` (puerto 55432) con emulación de Supabase en `/tmp/pgt/supa.sql` y escenarios en `/tmp/pgt/escenarios.sql`.
- Antes de publicar: `npx tsc --noEmit` y, si hubo cambios grandes, `npx next build`.

---

## 13. Decisiones y preferencias de producto

- Dashboard **sin dinero**.
- Pacientes: «ingreso» al llegar y «alta» al terminar (vocabulario médico).
- Solo la agenda de la plataforma; a Google Calendar solo se manda la agenda (botón), una semana adelantada.
- Recordatorios por WhatsApp desde el celular de Miguel (su WhatsApp está en el teléfono).
- Evaluación en hasta 9 sesiones (S0, S1, ESC, S2–S8).
- No sobreaplicar pruebas: escalonar por informante.
- Créditos siempre a autores de guías y pruebas; nunca presentarlas como propias.
- Expediente físico: imprimir respuestas y resultados juntos.

---

## 14. Pendientes (en orden sugerido)

1. **Revisar** que Miguel vea bien su bienvenida (versión Centro) y que el SQL 12 dejó su Centro con `marca_plataforma = false`.
2. **Reimportación** y revisión de errores del importador (sección 11).
3. **Google:** tras 24 h, «Corregí los problemas» hasta «En producción».
4. **Primer respaldo** a Drive.
5. **Invitar a los 5 psicólogos** independientes (uno ya probado con éxito).
6. **Envío de cuestionarios por enlace** (acordado 7 dic): el psicólogo manda un link por WhatsApp; padres, maestro o paciente contestan en el celular; llega calificado al expediente y a la Ruta.
   - Pruebas **libres** para todos: SDQ, Vanderbilt, SCARED (primero), luego PHQ-9, GAD-7, ASRS, M-CHAT-R/F, COR propio.
   - Pruebas **con licencia** (CBCL, BRIEF-2, CDI, SRS-2, Vineland, Perfil Sensorial…): **solo para el Centro** (`marca_plataforma = false`). Las preguntas deben guardarse **en la base de datos con RLS**, no en el código, para que no lleguen al navegador de otros consultorios. Sacar preguntas, calificación y baremos de los módulos Apps Script de Miguel (index.html + Code.gs) — pedírselos; **no reescribirlos de memoria**.
   - La responsabilidad legal de digitalizar pruebas con licencia es de Miguel; ya se le advirtió.
7. Idea a futuro (Miguel la verá después): servicio de calificación de pruebas para psicólogos de Brújula (ellos aplican, él califica e interpreta).
8. Más adelante: pantalla para que el admin asigne pacientes existentes a un psicólogo del centro; portar programas de pruebas (BRIEF, CBCL, Conners, SCARED, CDI, SRS-2, Vineland, BANFE…) para que los puntajes entren solos a la Ruta; restaurar desde el .json del respaldo; revisión clínica de Miguel de fichas, reglas y textos; configuración por país; cobro.
9. Miguel debe revisar dos textos escritos en su nombre: la frase de la bienvenida «el administrador técnico no consulta sus expedientes…» y el **Manual de uso** para psicólogos (documento de Claude: https://claude.ai/artifact/UoArnXgbkU8wr5viTWUBXv).

---

## 15. Historial de publicaciones (commits)

```
42af119 Bienvenida: independientes llenan los datos de su consultorio desde cero
d46cad2 Marca Brújula Clínica, datos y logo por consultorio, bienvenida con confidencialidad, borrar citas
9c0431d Importación: notas o pagos iguales del mismo día ya no se toman como repetidos
06d32a1 Páginas públicas: aviso de privacidad y condiciones (para Google)
2807913 Roles y permisos, invitaciones, respaldo manual a Drive, importación del sistema anterior
2848ba4 Diagnóstico: aviso cuando no hay casos abiertos
00cad4a Diagnóstico neuropsicológico («la joya»)
02986b2 Biblioteca y Pruebas del paciente escalonadas
c1e4b0c Módulos de la Ruta (TDAH, TEA, DI, Lenguaje, Guía, Diagnóstico), Estatus y Agenda móvil
295d028 Pacientes: «Enviar a Google Sheets»
d035ad6 Ruta clínica 6-18 completa sobre la plataforma
7c02db3 Dashboard: gráficas de 30 días
60294f3 Modo presentación
6ce908e Agenda: arrastrar, clic derecho, WhatsApp
e9d49ac Google Drive por psicólogo (drive.file)
52226fe Finanzas y reportes
61990d0 Pacientes, notas SOAP, historial clínico de 18 secciones
… (33 commits en total)
```

---

## 16. Cómo retomar en una conversación nueva

1. Miguel sube este PDF y dice qué quiere hacer.
2. Claude: si hay terminal, `git clone https://github.com/psicmiguelglez-bit/consultorio-app` (pedir acceso al repo si hace falta) y revisar `git log`.
3. Los archivos SQL para Miguel se guardan como `.sql.txt` numerados (el siguiente es el **15**) y se le mandan para pegar en Supabase. Cada uno termina con un `select` que confirma «Listo».
4. Probar con el simulador antes de publicar; publicar una sola vez por lote; avisar a Miguel que espere ~3 min y presione **Ctrl + F5**.
5. Explicarle en pasos numerados, con el nombre exacto de cada botón y menú.

---

## 17. Cambios del 7 de diciembre (noche)

- **Secundaria 116** (tarjeta del inicio, lista para la orientadora, fuente «SEC 116») solo visible en el Centro (`useCons().centro`).
- **Lenguaje de derechos:** «niñas, niños y adolescentes» en lugar de «menor/menor de edad» (LGDNNA art. 5; tesis I.9o.P. J/18 CS). Los valores internos de `tipo_paciente` siguen siendo 'Menor'/'Adulto'/'Pareja'.
- **Paciente de prueba** (`lib/pacienteDemo.ts`): se crea al terminar la bienvenida (independientes con cobros y cita futura; psicólogos del Centro sin dinero ni citas futuras; no a recepción ni al dueño del Centro). Tarjeta 🧪 en Pacientes para crear/borrar.
- **App instalable (PWA):** `public/manifest-brujula.webmanifest` y `manifest-centro.webmanifest`, íconos en `public/iconos/`, `public/sw.js` sin caché, botón `InstalarApp` en el menú. Futuro: Google Play (25 USD único) y App Store (99 USD/año, riesgo de rechazo 4.2 si es solo web).
- **NOM-004:** notas fijas con adendas (`NotaDetalle`), hora y autor en notas, pestañas «Referencias» y «🕘 Versiones» en Historial clínico, cédula opcional en Mi cuenta (`MiCedula`), bitácora de consultas (`verExpediente`) y visor `Bitacora` en Equipo (admin). Los PDF con firma imprimen «Cédula profesional: ____» si no hay cédula (Miguel pidió que sea opcional; sus psicólogos son desconfiados).
- **Manual de uso** en PDF con portada y sección «Ruta clínica 6-18 ★ el corazón de Brújula» (Docs: https://claude.ai/artifact/UoArnXgbkU8wr5viTWUBXv).
- **Pendiente:** Ruta del estado de ánimo (Miguel traerá el protocolo de otro chat: sesiones, hipótesis, escalas con cortes, riesgo suicida, DSM-5-TR, seguimiento); cuestionarios por enlace (libres para todos; con licencia solo en el Centro, preguntas en BD con RLS); logo del Centro en mejor resolución para el ícono.

- **NOM-046 (guardado sin publicar):** `lib/nom046.ts` con «Aviso al Ministerio Público» (Apéndice 1 + constancia 6.5.4) y «Registro de atención por violencia» (variables del Apéndice 2), en Documentos → sección ⚠️. Subido con [skip ci]: se publica con el siguiente lote.

### Ingreso completo (8 dic 2026, [skip ci], va en el próximo paquete)
- FichaPaciente igualada al alta del sistema anterior (entrega57, wizard v8.45) + **Lugar de nacimiento** (pedido por Miguel; no estaba en el wizard viejo).
- Nuevas claves en `pacientes.datos`: lugar_nacimiento, ocupacion (también NNA), religion, acompanante, escolaridad_padres, tipo_familia, medico_tratante, medicamentos, alergias; pareja: esposo_/esposa_ estudios, religion, lugar_nacimiento; situacion_pareja, viven_juntos, terapia_previa, quien_propuso, motivo_pareja, violencia_pareja; si tienen hijos: hijos_detalle, tipo_familia_pareja, etapa_ciclo, otros_en_casa, autoridad_reglas, acuerdo_crianza, hijo_triangulado, coalicion, familia_extensa, tiempo_asolas, limites_observados.
- `LEGADO_DATOS` (lib/opciones.ts): nombres del Sheets → claves nuevas; lo usan el importador y la ficha (al abrir un paciente importado, el dato viejo pasa a su casilla nueva y se guarda con el nombre nuevo).
- Se muestran en: ficha de citas (Lugar de nacimiento, tarjeta Salud), HC sección 1 (Lugar de nacimiento; medicación/alergias con respaldo de la ficha), hoja de pacientes en Drive. Sin SQL nuevo (todo va en `datos`).

### Conteo de pacientes activos (8 dic 2026, [skip ci])
- Antes el tablero contaba solo `tipo_paciente` exacto; los importados del Sheets casi siempre lo traen vacío → no se contaban, y parejas salía 0 (el sistema viejo nunca guardó «Pareja», lo deducía del servicio).
- `tipoDe(p)` en lib/opciones.ts (igual que v8.33 del sistema viejo + pareja por servicio): servicio de pareja → Pareja; tipo guardado; si no, por fecha de nacimiento; si no hay → «Sin fecha de nacimiento» (fila nueva en el tablero). Se usa en inicio, lista de pacientes, hoja de Drive y ficha.
- «Sin contacto de emergencia» cuenta activos sin emergencia_nombre NI madre/padre/tutor (más permisivo que el viejo, que solo veía ContactoEmergenciaNombre).

### Versión y novedades (8 dic 2026)
- `lib/version.ts`: VERSION y NOVEDADES (lista de entregas en lenguaje sencillo; `centro: true` = solo el Centro). **En cada publicación: subir la versión y agregar arriba la entrada nueva.** Versión 1.3 = paquete del 8 dic.
- `components/Novedades.tsx`: línea pequeña bajo la fecha del Dashboard «Versión 1.3 · 8 dic 2026 · ✨ Novedades» con punto rojo hasta que la persona abre las novedades (localStorage `novedades_vistas`).
- Dashboard: «Sin contacto de emergencia» y «Sin fecha de nacimiento» se despliegan con la lista de pacientes (enlace a su ficha).
- Modo presentación también disfraza los campos nuevos (pareja, acompañante, médico, medicamentos, alergias).

### Finanzas con una sola regla (8 dic 2026, [skip ci], va como versión 1.4)
- `lib/finanzas.ts`: `costoCita` (costo de la cita → si no, costo del paciente → $0), `todas()` (pagina de 1000 en 1000) y `adeudosAl(sb, hasta)` (por paciente: sesiones realizadas hasta la fecha − pagos no anulados hasta la fecha).
- Reporte financiero: «Pendiente de cobro» = suma de adeudos por paciente al cierre del mes (o a hoy); tabla «Pendiente de cobro por paciente»; aviso desplegable de citas sin costo con enlace a la ficha. Pagos y adeudos usa las mismas funciones.
- Antes: pendiente = devengado del mes − pagos del mes (mezclaba meses) y Pagos y adeudos no tomaba el costo del paciente.

### Resumen de citas del paciente (8 dic 2026, [skip ci], va en versión 1.4)
- Ruta `/pacientes/[id]/resumen` → `components/ResumenCitas.tsx`. Pestaña «🗓️ Resumen de citas» entre Citas e Historial; botón 🗓️ en la lista de pacientes y en la ficha; `?ir=resumen`.
- Muestra nombre, motivo de consulta (datos.motivo_consulta), servicio, ingreso, conteos y tabla «Sesión N · Martes 8 de diciembre de 2026 · 11:00 a. m. · estatus». Numera REALIZADA y PROGRAMADA en orden; FALTO/CANCELADA sin número y ocultas salvo «Incluir faltas y cancelaciones». Imprimir/PDF y «Copiar como texto» (para WhatsApp). Registra VER en bitácora.
- 8 dic: Miguel pidió (en otra sesión) ocultar la línea de versión/novedades del Dashboard y poner «Sesión N» en la agenda (a6ee9e2). Novedades.tsx y lib/version.ts siguen existiendo; seguir actualizando NOVEDADES.
- 8 dic (noche), decisión de Miguel: costoCita = **costo_consulta del alta del paciente** primero, luego cita.costo. Devengado del mes = realizadas del mes hasta hoy. Pendiente = devengado − cobrado del mes. `adeudosAl(sb, desde, hasta)` ahora es SOLO del mes (todo el tiempo daba $241k porque las citas importadas no traen pagos). NO publicar hasta juntar más cambios.
- 8 dic: «Notas del día» `/notas` (menú Hoy, debajo de Agenda; botón en Dashboard; oculto para recepción, además RLS ve_clinico). Notas de todos los pacientes en una fecha, con S/O/A/P o evolución, abrir NotaDetalle (adendas/PDF), imprimir el día. Bitácora VER.
- 9 dic: «alta» = ingreso se cambió a «ingreso» en documentos (constancia escolar: «ingresó al … el día», campo d.ingreso) y en textos de la Ruta. «Alta» queda SOLO para el cierre del caso.

### Suscripciones de la plataforma (9 dic 2026, [skip ci]) — SQL 15 = migración 0014
- Decisiones de Miguel: $300/mes **por psicólogo** (admin+psicólogo; recepción no paga); anual = 10 meses por 12; 7 días de prueba; aviso 7 días antes; 10 de gracia; después **solo lectura** (triggers BEFORE INSERT en pacientes, citas, notas_sesion; ver/editar/imprimir/respaldar sí). Pago manual: transferencia, depósito, OXXO. El Centro (marca_plataforma=false) = cortesía. Futuro: venta a centros que controlen a sus psicólogos.
- Tablas: plataforma_config (precio, días, datos_pago), suscripciones (plan prueba|mensual|anual|cortesia, vence, pausada, notas), pagos_plataforma (solo vía RPC). Funciones: estado_suscripcion, mi_suscripcion(cid), panel_plataforma() (solo números), registrar_pago_plataforma (suma meses a su fecha si está al corriente/en gracia; desde hoy si ya estaba en solo lectura), trigger suscripcion_inicial en consultorios.
- UI: /plataforma «Clientes y pagos» (menú «Plataforma Brújula», solo plataforma_admins); AvisoSuscripcion en layout; Mi cuenta → MiSuscripcion (admin). Al correr el SQL, los independientes existentes reciben 7 días de prueba desde ese día.
- 9 dic: /privacidad y /terminos reescritos con el borrador (responsable = Centro A.C.; Parte 2 encargada; se conservó la sección de Google Drive drive.file / uso limitado que pide la verificación de Google). Marcados «Versión en revisión»; los revisa el psicólogo perito Rodolfo. Placeholders visibles: proveedores/país del servidor, días de conservación, IVA/reembolso, límite de responsabilidad.
- 9 dic: la línea «Versión · Novedades» del Dashboard vuelve a mostrarse, pero SOLO para plataforma_admins (Miguel); los demás no la ven.
- 9 dic: Agenda → «📅 Google Calendar» descarga .ics (lib/calendarioICS.ts) de la semana en curso + la siguiente, sin canceladas, faltas con «FALTÓ ·», UID = id de la cita (reimportar actualiza). Miguel lo importa a mano en Google Calendar. Envío directo por API descartado por ahora (requiere otro permiso y revisión de Google).
- 9 dic: página de venta publicada en **/brujula** (pública; middleware la deja pasar). app/brujula/route.ts sirve app/brujula/pagina.html, generado con scripts/venta/build.js a partir de project/Main.dc.html del canvas «Página de venta · Brújula Clínica» (artifact 012c22d2-ec3c-4bd4-93bf-5f8a953d7968). Miguel cambió a mano el fondo de la portada a #dbe3ec; el build pone el texto de la portada oscuro para que se lea. Para actualizar: bajar Main.dc.html del canvas, correr `node build.js` y copiar brujula.html a app/brujula/pagina.html.

## Paciente nuevo rápido desde la Agenda (v1.6, 2026-12-10)
- NuevaCita (app/(privado)/agenda/page.tsx): botón «➕ Paciente nuevo» → nombre, teléfono y costo; inserta paciente (fecha_ingreso hoy, datos.ingreso_pendiente) y la cita en el mismo paso. Avisa si ya existe un activo con el mismo nombre.
- FichaPaciente: aviso ámbar si datos.ingreso_pendiente; al guardar la ficha se borra la marca.
- Bienvenida: paso final «Instalar» (todos los roles) con <InstalarApp grande />; terminar() ya no redirige, pasa a paso 3 y «Entrar →» va a /inicio. InstalarApp detecta computadora/celular (texto, ícono e instrucciones Chrome/Edge/Safari-Mac).

## PsicoFarma integrado (v1.6, SQL 16 = 0015_medicamentos.sql)
- Origen: programa propio de Miguel (Apps Script «PsicoFarma MX v7.1»). Se tomó SOLO el contenido (lib/psicofarma/datos.json: 42 fármacos, ACB 31, reglas SIX/PIX, PSICOEDU 8). Su login por correo sin contraseña y su guardado en el Drive de Miguel NO se usan (inseguros).
- En el original el bloque `va` (vías/presentaciones/inicio) estaba desfasado del fármaco 23 en adelante → solo se conserva en 1-22.
- Regla 5ht+5ht (síndrome serotoninérgico) restringida a ISRS/IRSN/Tricíclico/SARI/Multimodal (el catálogo marca 5ht también a antipsicóticos).
- Tabla paciente_medicamentos: ve_clinico (recepción no ve), sin DELETE (se suspende con fin/motivo_fin), autor por trigger, exigir_suscripcion. En respaldo a Drive.
- UI: components/MedicamentosPaciente.tsx, pestaña en PestanasPacientes, botón en FichaPaciente, DESTINO.medicamentos.
- Pendiente fase 2: aviso en la Ruta/informe y casilla de efectos en la nota SOAP; fase 3: sección de consulta (trastornos, NT, algoritmos, comparador).
- Actualización 10 dic 2026 (scripts en /tmp/pfx/act.js y nuevos.js; el JSON ya los trae aplicados): campo act[] {f,t,url} en 21 fármacos, 5 nuevos ids 43-47 (esketamina, lumateperona, xanomelina-trospio, zuranolona, centanafadina; nuevo:true), va reescrita en 17 (vaRev:true), Clonazepam completado, psicoedu «embarazo» (nuevo:true). Página /psicofarma (catálogo + resumen de revisión), oculta a recepción. TODO pendiente de verificación de Miguel.
- v1.7: SQL 17 = 0016_mi_nombre.sql (guardar_mi_nombre RPC). MiCedula.tsx edita nombre; Equipo ✏️ para nombre de otros (política miembros_editar ya lo permitía).
- v1.7: plataforma_renombrar(p_consultorio,p_nombre) en el mismo SQL 17; campo «Nombre del psicólogo titular» en el modal ✏️ de /plataforma.
- v1.8 Ayuda por pantalla: lib/ayuda.ts (textos por ruta; ACTUALIZAR al cambiar pantallas) + components/AyudaPantalla.tsx en el header del layout (Suspense por useSearchParams).

## Recuperar contraseña (v1.9, SQL 18 = 0017_recuperar_clave.sql)
- Por correo: formulario de entrada → resetPasswordForEmail(redirectTo /entrar/nueva-clave). Página nueva-clave acepta token_hash (verifyOtp, sirve en otro dispositivo), code (PKCE) o hash. Middleware deja pasar /entrar/nueva-clave con o sin sesión.
  REQUIERE en Supabase: SMTP propio (el de Supabase solo manda a miembros del equipo del proyecto, 2/h) y la URL en Authentication → URL Configuration → Redirect URLs.
- Sin correo: RPC restablecer_clave_miembro(p_user) (admin del consultorio → su equipo) y plataforma_restablecer_clave(p_consultorio) (plataforma → titular). Escriben bcrypt en auth.users y user_metadata.cambiar_clave=true; el layout obliga a elegir contraseña (CambiarClave) y updateUser borra la marca. Bitácora CLAVE_TEMPORAL.
- Mi cuenta: tarjeta «Cambiar mi contraseña».
- Ruta (v1.9): ruCampo 'sino' agrega recuadro <id>_det visible con «Sí» (placeholder por campo con `det`, `det:false` lo quita). Campos con `de` muestran lo del triaje (S0) y con `pre:1` lo copian si está vacío (marca d._deTriaje). hcxValoresDeRuta usa sd() para incluir el detalle; nuevos: hce_desencadenantes, hce_traumatismos, hce_bullying. ruta.js/css ?v=3.
- v1.9 Ingreso (sugerencia de Adriana, neuropsicóloga): estudios_estado/estudios_area/estudios_anios (y esposo_/esposa_), religion_otra; escolaridadTexto() y religionTexto() en lib/opciones; usados en HistorialClinico y hoja de pacientes.
- v1.9 Ingreso → Salud: enfermedades_dx (fallback en HistorialClinico «Enfermedades relevantes», CitasPaciente y hoja de pacientes).

- Recorrido guiado (components/Tutorial.tsx, portal en body): sale si user_metadata.tutorial vacío; paso en localStorage «tutorial_paso»; al terminar updateUser({tutorial:"visto"}); repetir con evento window «tutorial:iniciar» (botón en AyudaPantalla). Selectores por clases/href existentes; si cambian, actualizar PASOS.

- Buzón de sugerencias (SQL 19, migración 0018): tabla sugerencias, RPC enviar_sugerencia / plataforma_calificar_sugerencia / plataforma_participacion. Puntos 1/3/5. Niveles y beneficios en lib/participacion.ts (BENEFICIOS_ACTIVOS=false hasta que el Mtro. confirme). Página /sugerencias (vista admin si es_plataforma_admin). Enlace desde AyudaPantalla con ?desde=.

- Portal para escuelas (SQL 20, migración 0019): escuelas, escuela_cuentas (NO son miembros), escuela_asignaciones, escuela_notas; pacientes.escuela_id/autoriza_escuela/autoriza_escuela_fecha. Invitación tipo escuela (rol orientador|maestro). Portal en app/escuela (layout propio, solo RPC escuela_*). Centro: /escuelas (admin, solo marca propia), pestaña /pacientes/[id]/escuela, casilla en FichaPaciente, documento lib/autorizacionEscuela.ts. Privado layout redirige a /escuela si no es miembro pero tiene cuenta escolar. Recursos para el salón: pendiente (fase 2).

- Pruebas en línea (SQL 21, migración 0020): pruebas_enlaces (links /exec de Apps Script por consultorio, solo marca propia) y pruebas_envios (token 32 hex). Link corto app/c/[token]/route.ts → RPC prueba_abrir (anon) → redirige al programa con ?modo=padres|docente|paciente&id&n&inf&bt. Aviso del programa: POST /api/prueba-contestada {bt, estado: Borrador|Completo, resumen} → RPC prueba_contestada. Middleware deja pasar /c/ y /api/prueba-contestada. Panel components/PruebasEnLinea.tsx en /pruebas?paciente=. Cada Code.gs guarda bt en columna Brujula y llama avisarBrujula_ (ver Vineland v9). Fase 2: resumen con puntajes y conclusiones.
