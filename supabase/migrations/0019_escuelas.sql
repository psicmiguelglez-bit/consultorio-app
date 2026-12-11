-- ════════════════════════════════════════════════════════════════
-- SQL 20 · Acceso para escuelas (orientadores y maestros) — solo el Centro
--
-- Seguridad: las cuentas escolares NO son miembros del consultorio, así que
-- ninguna política existente (pacientes, citas, notas, pruebas…) les da acceso.
-- Solo pueden usar las funciones de abajo, que regresan un resumen:
--   · Orientador/directivo: todos los alumnos AUTORIZADOS de su escuela.
--   · Maestro: solo los alumnos que el Centro le asignó (y autorizados).
--   · Resumen: nombre, grado y grupo, fecha de ingreso, citas asistidas y si sigue,
--     terminó el proceso o dejó de asistir. Nada clínico.
--   · De sus alumnos asignados ven además la retroalimentación y sugerencias del
--     psicólogo y pueden responder.
-- Un alumno solo aparece si el padre o tutor autorizó compartir con la escuela.
-- Se puede ejecutar más de una vez.
-- ════════════════════════════════════════════════════════════════

-- ---------- 1) Escuelas ----------
create table if not exists public.escuelas (
  id uuid primary key default gen_random_uuid(),
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  nombre text not null check (length(btrim(nombre)) >= 3),
  clave text,                                    -- CCT u otra clave (opcional)
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);
alter table public.escuelas enable row level security;
drop policy if exists escuelas_ver on public.escuelas;
create policy escuelas_ver on public.escuelas for select to authenticated using (public.es_miembro(consultorio_id));
drop policy if exists escuelas_admin on public.escuelas;
-- Solo el administrador de un consultorio con marca propia (el Centro) da de alta escuelas
create policy escuelas_admin on public.escuelas for all to authenticated
  using (public.es_admin(consultorio_id))
  with check (public.es_admin(consultorio_id) and exists (select 1 from public.consultorios c where c.id = consultorio_id and c.marca_plataforma = false));

-- ---------- 2) Alumno ↔ escuela y autorización del tutor ----------
alter table public.pacientes add column if not exists escuela_id uuid references public.escuelas(id) on delete set null;
alter table public.pacientes add column if not exists autoriza_escuela boolean not null default false;
alter table public.pacientes add column if not exists autoriza_escuela_fecha date;
create index if not exists pacientes_escuela_idx on public.pacientes (escuela_id) where escuela_id is not null;

-- ---------- 3) Cuentas escolares ----------
create table if not exists public.escuela_cuentas (
  user_id uuid not null references auth.users(id) on delete cascade,
  escuela_id uuid not null references public.escuelas(id) on delete cascade,
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  tipo text not null check (tipo in ('orientador', 'maestro')),
  nombre text not null,
  correo text,
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  primary key (user_id, escuela_id)
);
alter table public.escuela_cuentas enable row level security;
drop policy if exists ec_ver on public.escuela_cuentas;
create policy ec_ver on public.escuela_cuentas for select to authenticated
  using (user_id = auth.uid() or public.es_miembro(consultorio_id));
drop policy if exists ec_admin on public.escuela_cuentas;
create policy ec_admin on public.escuela_cuentas for update to authenticated
  using (public.es_admin(consultorio_id)) with check (public.es_admin(consultorio_id));
revoke insert, delete on public.escuela_cuentas from anon, authenticated;

-- ¿Esta cuenta escolar está activa? (función interna)
create or replace function public.cuenta_escolar(p_escuela uuid)
returns public.escuela_cuentas language sql stable security definer set search_path = public as $$
  select ec.* from public.escuela_cuentas ec join public.escuelas e on e.id = ec.escuela_id
   where ec.user_id = auth.uid() and ec.escuela_id = p_escuela and ec.activo and e.activo limit 1;
$$;
revoke all on function public.cuenta_escolar(uuid) from public, anon, authenticated;

-- ---------- 4) Maestro ↔ alumnos asignados ----------
create table if not exists public.escuela_asignaciones (
  user_id uuid not null references auth.users(id) on delete cascade,
  paciente_id uuid not null references public.pacientes(id) on delete cascade,
  escuela_id uuid not null references public.escuelas(id) on delete cascade,
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (user_id, paciente_id)
);
alter table public.escuela_asignaciones enable row level security;
drop policy if exists ea_ver on public.escuela_asignaciones;
create policy ea_ver on public.escuela_asignaciones for select to authenticated using (public.es_miembro(consultorio_id));
drop policy if exists ea_crear on public.escuela_asignaciones;
create policy ea_crear on public.escuela_asignaciones for insert to authenticated
  with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id)
              and exists (select 1 from public.pacientes p where p.id = paciente_id and p.escuela_id = escuela_asignaciones.escuela_id and p.consultorio_id = escuela_asignaciones.consultorio_id)
              and exists (select 1 from public.escuela_cuentas ec where ec.user_id = escuela_asignaciones.user_id and ec.escuela_id = escuela_asignaciones.escuela_id));
drop policy if exists ea_borrar on public.escuela_asignaciones;
create policy ea_borrar on public.escuela_asignaciones for delete to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));

-- ---------- 5) Retroalimentación y sugerencias (en los dos sentidos) ----------
create table if not exists public.escuela_notas (
  id uuid primary key default gen_random_uuid(),
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  escuela_id uuid not null references public.escuelas(id) on delete cascade,
  paciente_id uuid references public.pacientes(id) on delete cascade,   -- null = mensaje general
  autor_id uuid not null default auth.uid(),
  autor text,
  de text not null check (de in ('psicologo', 'escuela')),
  tipo text not null default 'retro' check (tipo in ('retro', 'sugerencia')),
  texto text not null check (length(btrim(texto)) between 3 and 4000),
  leido boolean not null default false,
  creado_en timestamptz not null default now()
);
create index if not exists escuela_notas_pac_idx on public.escuela_notas (paciente_id, creado_en desc);
create index if not exists escuela_notas_esc_idx on public.escuela_notas (escuela_id, creado_en desc);
alter table public.escuela_notas enable row level security;
-- El equipo del Centro lee: las de pacientes que puede ver en lo clínico, y los mensajes generales el admin
drop policy if exists en_ver on public.escuela_notas;
create policy en_ver on public.escuela_notas for select to authenticated
  using (public.es_miembro(consultorio_id) and (case when paciente_id is null then public.es_admin(consultorio_id) else public.ve_clinico(paciente_id) end));
drop policy if exists en_leido on public.escuela_notas;
create policy en_leido on public.escuela_notas for update to authenticated
  using (public.es_miembro(consultorio_id) and (case when paciente_id is null then public.es_admin(consultorio_id) else public.ve_clinico(paciente_id) end))
  with check (public.es_miembro(consultorio_id));
revoke insert, delete on public.escuela_notas from anon, authenticated;

-- El psicólogo escribe al maestro (retroalimentación o sugerencias de un alumno)
create or replace function public.nota_para_escuela(p_paciente uuid, p_tipo text, p_texto text)
returns uuid language plpgsql security definer set search_path = public as $$
declare p record; nom text; nuevo uuid;
begin
  select id, consultorio_id, escuela_id into p from public.pacientes where id = p_paciente;
  if p.id is null or not public.es_miembro(p.consultorio_id) or not public.ve_clinico(p_paciente) then raise exception 'No tiene acceso a este paciente'; end if;
  if p.escuela_id is null then raise exception 'Primero indique la escuela del alumno en su ingreso'; end if;
  if length(btrim(coalesce(p_texto, ''))) < 3 then raise exception 'Escriba el mensaje'; end if;
  select nombre into nom from public.miembros where user_id = auth.uid() and consultorio_id = p.consultorio_id;
  insert into public.escuela_notas (consultorio_id, escuela_id, paciente_id, autor, de, tipo, texto, leido)
  values (p.consultorio_id, p.escuela_id, p.id, nom, 'psicologo', case when p_tipo = 'sugerencia' then 'sugerencia' else 'retro' end, btrim(p_texto), true)
  returning id into nuevo;
  return nuevo;
end $$;
revoke all on function public.nota_para_escuela(uuid, text, text) from public, anon;
grant execute on function public.nota_para_escuela(uuid, text, text) to authenticated;

-- ---------- 6) Lo que usa el portal de la escuela ----------
-- Mis escuelas (una persona puede estar en más de una)
create or replace function public.escuela_mis_accesos()
returns table (escuela_id uuid, escuela text, tipo text, nombre text, consultorio text, logo text)
language sql stable security definer set search_path = public as $$
  select e.id, e.nombre, ec.tipo, ec.nombre, c.nombre, c.logo
    from public.escuela_cuentas ec join public.escuelas e on e.id = ec.escuela_id join public.consultorios c on c.id = ec.consultorio_id
   where ec.user_id = auth.uid() and ec.activo and e.activo order by e.nombre;
$$;
revoke all on function public.escuela_mis_accesos() from public, anon;
grant execute on function public.escuela_mis_accesos() to authenticated;

-- Lista de alumnos: orientador → todos los autorizados; maestro → solo sus asignados autorizados
create or replace function public.escuela_alumnos(p_escuela uuid)
returns table (paciente_id uuid, nombre text, grado text, grupo text, fecha_ingreso date, citas_asistidas bigint,
               ultima_asistencia date, situacion text, asignado boolean, notas_nuevas bigint)
language plpgsql stable security definer set search_path = public as $$
declare ec public.escuela_cuentas;
begin
  ec := public.cuenta_escolar(p_escuela);
  if ec.user_id is null then raise exception 'No tiene acceso a esta escuela'; end if;
  return query
    select p.id, p.nombre_completo, nullif(p.datos->>'grado', ''), nullif(p.datos->>'grupo', ''), p.fecha_ingreso,
           (select count(*) from public.citas c where c.paciente_id = p.id and c.estatus = 'REALIZADA'),
           (select max(c.fecha) from public.citas c where c.paciente_id = p.id and c.estatus = 'REALIZADA'),
           case p.estatus when 'ACTIVO' then 'En proceso' when 'ALTA' then 'Terminó el proceso' else 'Dejó de asistir' end,
           exists (select 1 from public.escuela_asignaciones a where a.user_id = auth.uid() and a.paciente_id = p.id),
           (select count(*) from public.escuela_notas n where n.paciente_id = p.id and n.de = 'psicologo'
              and exists (select 1 from public.escuela_asignaciones a where a.user_id = auth.uid() and a.paciente_id = p.id)
              and n.creado_en > coalesce((select max(n2.creado_en) from public.escuela_notas n2 where n2.paciente_id = p.id and n2.autor_id = auth.uid()), '-infinity'))
      from public.pacientes p
     where p.escuela_id = p_escuela and p.consultorio_id = ec.consultorio_id and p.autoriza_escuela
       and (ec.tipo = 'orientador' or exists (select 1 from public.escuela_asignaciones a where a.user_id = auth.uid() and a.paciente_id = p.id))
     order by p.nombre_completo;
end $$;
revoke all on function public.escuela_alumnos(uuid) from public, anon;
grant execute on function public.escuela_alumnos(uuid) to authenticated;

-- Retroalimentación de un alumno: solo si está asignado a quien pregunta
create or replace function public.escuela_notas_alumno(p_escuela uuid, p_paciente uuid)
returns table (id uuid, autor text, de text, tipo text, texto text, creado_en timestamptz)
language plpgsql stable security definer set search_path = public as $$
declare ec public.escuela_cuentas;
begin
  ec := public.cuenta_escolar(p_escuela);
  if ec.user_id is null then raise exception 'No tiene acceso a esta escuela'; end if;
  if not exists (select 1 from public.escuela_asignaciones a join public.pacientes p on p.id = a.paciente_id
                  where a.user_id = auth.uid() and a.paciente_id = p_paciente and a.escuela_id = p_escuela and p.autoriza_escuela) then
    raise exception 'Este alumno no está asignado a usted';
  end if;
  return query
    select n.id, n.autor, n.de, n.tipo, n.texto, n.creado_en from public.escuela_notas n
     where n.paciente_id = p_paciente and n.escuela_id = p_escuela
       and (n.de = 'psicologo' or n.autor_id = auth.uid())
     order by n.creado_en;
end $$;
revoke all on function public.escuela_notas_alumno(uuid, uuid) from public, anon;
grant execute on function public.escuela_notas_alumno(uuid, uuid) to authenticated;

-- El maestro escribe: de un alumno asignado (p_paciente) o un mensaje general (p_paciente = null)
create or replace function public.escuela_escribir(p_escuela uuid, p_paciente uuid, p_tipo text, p_texto text)
returns uuid language plpgsql security definer set search_path = public as $$
declare ec public.escuela_cuentas; nuevo uuid;
begin
  ec := public.cuenta_escolar(p_escuela);
  if ec.user_id is null then raise exception 'No tiene acceso a esta escuela'; end if;
  if length(btrim(coalesce(p_texto, ''))) < 3 then raise exception 'Escriba el mensaje'; end if;
  if p_paciente is not null and not exists (select 1 from public.escuela_asignaciones a join public.pacientes p on p.id = a.paciente_id
      where a.user_id = auth.uid() and a.paciente_id = p_paciente and a.escuela_id = p_escuela and p.autoriza_escuela) then
    raise exception 'Este alumno no está asignado a usted';
  end if;
  if (select count(*) from public.escuela_notas where autor_id = auth.uid() and creado_en > now() - interval '1 day') >= 40 then
    raise exception 'Ya envió muchos mensajes hoy; mañana puede seguir';
  end if;
  insert into public.escuela_notas (consultorio_id, escuela_id, paciente_id, autor, de, tipo, texto)
  values (ec.consultorio_id, p_escuela, p_paciente, ec.nombre || case ec.tipo when 'orientador' then ' (orientación)' else ' (maestro/a)' end,
          'escuela', case when p_tipo = 'sugerencia' then 'sugerencia' else 'retro' end, left(btrim(p_texto), 4000))
  returning id into nuevo;
  return nuevo;
end $$;
revoke all on function public.escuela_escribir(uuid, uuid, text, text) from public, anon;
grant execute on function public.escuela_escribir(uuid, uuid, text, text) to authenticated;

-- Mensajes generales que esta persona ha enviado (para que vea su historial)
create or replace function public.escuela_mis_mensajes(p_escuela uuid)
returns table (id uuid, tipo text, texto text, creado_en timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if (public.cuenta_escolar(p_escuela)).user_id is null then raise exception 'No tiene acceso a esta escuela'; end if;
  return query select n.id, n.tipo, n.texto, n.creado_en from public.escuela_notas n
    where n.escuela_id = p_escuela and n.autor_id = auth.uid() and n.paciente_id is null order by n.creado_en desc limit 100;
end $$;
revoke all on function public.escuela_mis_mensajes(uuid) from public, anon;
grant execute on function public.escuela_mis_mensajes(uuid) to authenticated;

-- ---------- 7) Invitaciones para cuentas escolares ----------
alter table public.invitaciones add column if not exists escuela_id uuid references public.escuelas(id) on delete cascade;
alter table public.invitaciones drop constraint if exists invitaciones_tipo_check;
alter table public.invitaciones add constraint invitaciones_tipo_check check (tipo in ('consultorio', 'equipo', 'escuela'));
alter table public.invitaciones drop constraint if exists invitaciones_rol_check;
alter table public.invitaciones add constraint invitaciones_rol_check check (rol in ('admin', 'psicologo', 'recepcion', 'orientador', 'maestro'));

drop policy if exists inv_ver on public.invitaciones;
create policy inv_ver on public.invitaciones for select to authenticated
  using (public.es_plataforma_admin() or (tipo in ('equipo', 'escuela') and public.es_admin(consultorio_id)));
drop policy if exists inv_crear on public.invitaciones;
create policy inv_crear on public.invitaciones for insert to authenticated
  with check ((tipo = 'consultorio' and public.es_plataforma_admin())
           or (tipo = 'equipo' and public.es_admin(consultorio_id) and rol in ('admin', 'psicologo', 'recepcion'))
           or (tipo = 'escuela' and public.es_admin(consultorio_id) and rol in ('orientador', 'maestro')
               and exists (select 1 from public.escuelas e where e.id = escuela_id and e.consultorio_id = invitaciones.consultorio_id)));
drop policy if exists inv_borrar on public.invitaciones;
create policy inv_borrar on public.invitaciones for delete to authenticated
  using (usada_en is null and (public.es_plataforma_admin() or (tipo in ('equipo', 'escuela') and public.es_admin(consultorio_id))));

create or replace function public.info_invitacion(p_codigo text)
returns json language plpgsql stable security definer set search_path = public as $$
declare i public.invitaciones; nom text; esc text;
begin
  select * into i from public.invitaciones where codigo = p_codigo;
  if not found then return json_build_object('ok', false, 'error', 'La invitación no existe.'); end if;
  if i.usada_en is not null then return json_build_object('ok', false, 'error', 'Esta invitación ya se usó.'); end if;
  if i.vence < current_date then return json_build_object('ok', false, 'error', 'Esta invitación ya venció; pida una nueva.'); end if;
  select c.nombre into nom from public.consultorios c where c.id = i.consultorio_id;
  select e.nombre into esc from public.escuelas e where e.id = i.escuela_id;
  return json_build_object('ok', true, 'email', i.email, 'tipo', i.tipo, 'rol', i.rol, 'nombre', i.nombre,
    'consultorio', coalesce(nom, i.nombre_consultorio), 'escuela', esc);
end; $$;
grant execute on function public.info_invitacion(text) to anon, authenticated;

create or replace function public.aceptar_invitacion(p_codigo text)
returns json language plpgsql security definer set search_path = public as $$
declare i public.invitaciones; correo text; cid uuid;
begin
  if auth.uid() is null then raise exception 'Primero entre con su usuario'; end if;
  select email into correo from auth.users where id = auth.uid();
  select * into i from public.invitaciones where codigo = p_codigo for update;
  if not found or i.usada_en is not null or i.vence < current_date then raise exception 'La invitación no existe, ya se usó o venció'; end if;
  if lower(btrim(i.email)) <> lower(btrim(correo)) then raise exception 'Esta invitación es para %; entró con %', i.email, correo; end if;
  if i.tipo = 'consultorio' then
    insert into public.consultorios (nombre, porcentaje_centro) values (coalesce(nullif(btrim(i.nombre_consultorio), ''), 'Consultorio de ' || coalesce(i.nombre, correo)), 0) returning id into cid;
    insert into public.miembros (user_id, consultorio_id, rol, nombre, correo) values (auth.uid(), cid, 'admin', coalesce(nullif(btrim(i.nombre), ''), correo), correo);
  elsif i.tipo = 'escuela' then
    -- Cuenta escolar: NO se agrega a miembros (no ve nada del consultorio)
    cid := i.consultorio_id;
    insert into public.escuela_cuentas (user_id, escuela_id, consultorio_id, tipo, nombre, correo)
    values (auth.uid(), i.escuela_id, cid, i.rol, coalesce(nullif(btrim(i.nombre), ''), correo), correo)
    on conflict (user_id, escuela_id) do update set tipo = excluded.tipo, activo = true, correo = excluded.correo;
  else
    cid := i.consultorio_id;
    insert into public.miembros (user_id, consultorio_id, rol, nombre, correo) values (auth.uid(), cid, i.rol, coalesce(nullif(btrim(i.nombre), ''), correo), correo)
    on conflict (user_id, consultorio_id) do update set rol = excluded.rol, activo = true, correo = excluded.correo;
  end if;
  update public.invitaciones set usada_en = now(), usada_por = auth.uid() where id = i.id;
  insert into public.bitacora (consultorio_id, user_id, accion, tabla, registro_id, detalle)
  values (cid, auth.uid(), 'INVITACION', case when i.tipo = 'escuela' then 'escuela_cuentas' else 'miembros' end, auth.uid()::text, i.tipo || ' · ' || coalesce(i.rol, 'admin'));
  return json_build_object('ok', true, 'consultorio_id', cid, 'tipo', i.tipo);
end; $$;
grant execute on function public.aceptar_invitacion(text) to authenticated;

select 'Listo: acceso para escuelas' as resultado;
