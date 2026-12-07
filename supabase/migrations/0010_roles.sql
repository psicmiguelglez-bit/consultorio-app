-- =====================================================================
-- 11 · Roles, permisos e invitaciones
--   · admin      → ve y hace todo en su consultorio; invita a su equipo
--   · psicologo  → solo SUS pacientes (expediente, Ruta, citas y sus cobros)
--   · recepcion  → agenda y datos de contacto; sin expedientes ni finanzas
--   · Psicólogos independientes: cada uno con su propio consultorio (nadie ve lo de otro)
-- Se puede volver a correr sin problema.
-- =====================================================================

-- ---------- 1) Funciones de permiso ----------
create or replace function public.mi_rol(cid uuid)
returns text language sql stable security definer set search_path = public as $$
  select m.rol from public.miembros m where m.user_id = auth.uid() and m.consultorio_id = cid and m.activo limit 1;
$$;

create or replace function public.es_admin(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.mi_rol(cid) = 'admin', false);
$$;

alter table public.pacientes add column if not exists psicologo_id uuid references auth.users(id) on delete set null;
create index if not exists pacientes_psicologo_idx on public.pacientes (consultorio_id, psicologo_id);

-- ¿Puedo ver la ficha y la agenda de este paciente?  (admin y recepción: todos; psicólogo: los suyos)
create or replace function public.ve_paciente(pid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.pacientes p
      join public.miembros m on m.consultorio_id = p.consultorio_id and m.user_id = auth.uid() and m.activo
     where p.id = pid and (m.rol in ('admin', 'recepcion') or p.psicologo_id = auth.uid())
  );
$$;

-- ¿Puedo ver su expediente clínico?  (admin: todos; psicólogo: los suyos; recepción: ninguno)
create or replace function public.ve_clinico(pid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.pacientes p
      join public.miembros m on m.consultorio_id = p.consultorio_id and m.user_id = auth.uid() and m.activo
     where p.id = pid and (m.rol = 'admin' or (m.rol = 'psicologo' and p.psicologo_id = auth.uid()))
  );
$$;

create or replace function public.ve_caso(caso uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select public.ve_clinico(c.paciente_id) from public.ruta_casos c where c.id = caso), false);
$$;

grant execute on function public.mi_rol(uuid), public.es_admin(uuid), public.ve_paciente(uuid), public.ve_clinico(uuid), public.ve_caso(uuid) to authenticated;

-- El psicólogo que da de alta a un paciente queda como su psicólogo a cargo
create or replace function public.asignar_psicologo()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.psicologo_id is null and public.mi_rol(new.consultorio_id) = 'psicologo' then new.psicologo_id := auth.uid(); end if;
  -- Un psicólogo no puede pasarse pacientes ni quitárselos
  if tg_op = 'UPDATE' and public.mi_rol(new.consultorio_id) = 'psicologo' and new.psicologo_id is distinct from old.psicologo_id then
    raise exception 'Solo el administrador puede cambiar el psicólogo a cargo';
  end if;
  return new;
end; $$;
drop trigger if exists pacientes_psicologo on public.pacientes;
create trigger pacientes_psicologo before insert or update of psicologo_id on public.pacientes
  for each row execute function public.asignar_psicologo();

-- El ID PAT-… debe ser único aunque el psicólogo no vea a los pacientes de otros
alter function public.asignar_codigo_paciente() security definer set search_path = public;

-- Citas pasadas (por ejemplo, las que se importan del sistema anterior) no se revisan por encimadas
create or replace function public.validar_cita_horario()
returns trigger language plpgsql as $$
declare otro text;
begin
  if new.estatus = 'CANCELADA' or new.fecha < current_date then return new; end if;
  select p.nombre_completo into otro
    from public.citas c join public.pacientes p on p.id = c.paciente_id
   where c.consultorio_id = new.consultorio_id and c.fecha = new.fecha and c.id <> new.id and c.estatus <> 'CANCELADA'
     and c.hora_inicio < new.hora_fin and c.hora_fin > new.hora_inicio
   limit 1;
  if otro is not null then raise exception 'Ese horario ya está ocupado por %', otro using errcode = 'P0001'; end if;
  return new;
end; $$;

-- ---------- 2) Correo en miembros (para la pantalla Equipo) ----------
alter table public.miembros add column if not exists correo text;
update public.miembros m set correo = u.email from auth.users u where u.id = m.user_id and m.correo is null;

-- ---------- 3) Políticas por rol ----------
-- Consultorio: verlo todos los miembros; cambiar nombre o porcentaje solo el admin
drop policy if exists consultorios_editar on public.consultorios;
create policy consultorios_editar on public.consultorios for update to authenticated using (public.es_admin(id)) with check (public.es_admin(id));

-- Miembros: el admin cambia rol, nombre o baja de los demás (no de sí mismo, para no quedarse fuera)
drop policy if exists miembros_editar on public.miembros;
create policy miembros_editar on public.miembros for update to authenticated
  using (public.es_admin(consultorio_id) and user_id <> auth.uid()) with check (public.es_admin(consultorio_id));

-- Pacientes
drop policy if exists pacientes_todo on public.pacientes;
drop policy if exists pacientes_ver on public.pacientes;
drop policy if exists pacientes_agregar on public.pacientes;
drop policy if exists pacientes_editar on public.pacientes;
drop policy if exists pacientes_borrar on public.pacientes;
create policy pacientes_ver on public.pacientes for select to authenticated
  using (public.es_miembro(consultorio_id) and (public.mi_rol(consultorio_id) in ('admin', 'recepcion') or psicologo_id = auth.uid()));
create policy pacientes_agregar on public.pacientes for insert to authenticated with check (public.es_miembro(consultorio_id));
create policy pacientes_editar on public.pacientes for update to authenticated
  using (public.es_miembro(consultorio_id) and (public.mi_rol(consultorio_id) in ('admin', 'recepcion') or psicologo_id = auth.uid()))
  with check (public.es_miembro(consultorio_id));
create policy pacientes_borrar on public.pacientes for delete to authenticated using (public.es_admin(consultorio_id));

-- Citas: las del paciente que puedo ver
drop policy if exists citas_todo on public.citas;
create policy citas_todo on public.citas for all to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_paciente(paciente_id))
  with check (public.es_miembro(consultorio_id) and public.ve_paciente(paciente_id));

-- Pagos: admin todos; psicólogo los de sus pacientes; recepción ninguno
drop policy if exists pagos_ver on public.pagos;
drop policy if exists pagos_agregar on public.pagos;
drop policy if exists pagos_anular on public.pagos;
create policy pagos_ver on public.pagos for select to authenticated using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
create policy pagos_agregar on public.pagos for insert to authenticated with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
create policy pagos_anular on public.pagos for update to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id)) with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));

-- Expediente clínico
drop policy if exists hc_todo on public.historial_clinico;
create policy hc_todo on public.historial_clinico for all to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id)) with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
drop policy if exists notas_ver on public.notas_sesion;
drop policy if exists notas_agregar on public.notas_sesion;
drop policy if exists notas_editar on public.notas_sesion;
create policy notas_ver on public.notas_sesion for select to authenticated using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
create policy notas_agregar on public.notas_sesion for insert to authenticated with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
create policy notas_editar on public.notas_sesion for update to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id)) with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
drop policy if exists altas_todo on public.altas;
create policy altas_todo on public.altas for all to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id)) with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));

-- Ruta clínica
drop policy if exists ruta_casos_miembros on public.ruta_casos;
create policy ruta_casos_miembros on public.ruta_casos for all to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id)) with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
do $$
declare t text;
begin
  foreach t in array array['ruta_sesiones','ruta_puntajes','ruta_escalas','ruta_eventos','ruta_modulos'] loop
    execute format('drop policy if exists %I on public.%I', t || '_miembros', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.es_miembro(consultorio_id) and public.ve_caso(caso_id)) with check (public.es_miembro(consultorio_id) and public.ve_caso(caso_id))', t || '_miembros', t);
  end loop;
end $$;

-- Bitácora: solo el admin la consulta (todos pueden escribir su propio movimiento)
drop policy if exists bitacora_ver on public.bitacora;
create policy bitacora_ver on public.bitacora for select to authenticated using (public.es_admin(consultorio_id));

-- ---------- 4) Invitaciones ----------
create table if not exists public.plataforma_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.plataforma_admins enable row level security;
drop policy if exists pa_ver on public.plataforma_admins;
create policy pa_ver on public.plataforma_admins for select to authenticated using (user_id = auth.uid());
-- El primer administrador del primer consultorio (usted) administra la plataforma
insert into public.plataforma_admins (user_id)
select m.user_id from public.miembros m join public.consultorios c on c.id = m.consultorio_id
 where m.rol = 'admin' order by c.creado_en, m.creado_en limit 1
on conflict do nothing;

create or replace function public.es_plataforma_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.plataforma_admins where user_id = auth.uid());
$$;
grant execute on function public.es_plataforma_admin() to authenticated;

create table if not exists public.invitaciones (
  id                 uuid primary key default gen_random_uuid(),
  codigo             text not null unique default encode(gen_random_bytes(9), 'hex'),
  email              text not null,
  tipo               text not null check (tipo in ('consultorio', 'equipo')),
  consultorio_id     uuid references public.consultorios(id) on delete cascade,
  rol                text check (rol in ('admin', 'psicologo', 'recepcion')),
  nombre             text,
  nombre_consultorio text,
  creada_por         uuid default auth.uid(),
  creada_en          timestamptz not null default now(),
  vence              date not null default (current_date + 30),
  usada_en           timestamptz,
  usada_por          uuid
);
alter table public.invitaciones enable row level security;
drop policy if exists inv_ver on public.invitaciones;
create policy inv_ver on public.invitaciones for select to authenticated
  using (public.es_plataforma_admin() or (tipo = 'equipo' and public.es_admin(consultorio_id)));
drop policy if exists inv_crear on public.invitaciones;
create policy inv_crear on public.invitaciones for insert to authenticated
  with check ((tipo = 'consultorio' and public.es_plataforma_admin()) or (tipo = 'equipo' and public.es_admin(consultorio_id) and rol is not null));
drop policy if exists inv_borrar on public.invitaciones;
create policy inv_borrar on public.invitaciones for delete to authenticated
  using (usada_en is null and (public.es_plataforma_admin() or (tipo = 'equipo' and public.es_admin(consultorio_id))));

-- Datos para la pantalla de registro (se puede consultar sin haber entrado)
create or replace function public.info_invitacion(p_codigo text)
returns json language plpgsql stable security definer set search_path = public as $$
declare i public.invitaciones; nom text;
begin
  select * into i from public.invitaciones where codigo = p_codigo;
  if not found then return json_build_object('ok', false, 'error', 'La invitación no existe.'); end if;
  if i.usada_en is not null then return json_build_object('ok', false, 'error', 'Esta invitación ya se usó.'); end if;
  if i.vence < current_date then return json_build_object('ok', false, 'error', 'Esta invitación ya venció; pida una nueva.'); end if;
  select c.nombre into nom from public.consultorios c where c.id = i.consultorio_id;
  return json_build_object('ok', true, 'email', i.email, 'tipo', i.tipo, 'rol', i.rol, 'nombre', i.nombre,
    'consultorio', coalesce(nom, i.nombre_consultorio));
end; $$;
grant execute on function public.info_invitacion(text) to anon, authenticated;

-- Aceptar: crea su consultorio (independiente) o lo une al equipo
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
  else
    cid := i.consultorio_id;
    insert into public.miembros (user_id, consultorio_id, rol, nombre, correo) values (auth.uid(), cid, i.rol, coalesce(nullif(btrim(i.nombre), ''), correo), correo)
    on conflict (user_id, consultorio_id) do update set rol = excluded.rol, activo = true, correo = excluded.correo;
  end if;
  update public.invitaciones set usada_en = now(), usada_por = auth.uid() where id = i.id;
  insert into public.bitacora (consultorio_id, user_id, accion, tabla, registro_id, detalle) values (cid, auth.uid(), 'INVITACION', 'miembros', auth.uid()::text, i.tipo || ' · ' || coalesce(i.rol, 'admin'));
  return json_build_object('ok', true, 'consultorio_id', cid);
end; $$;
grant execute on function public.aceptar_invitacion(text) to authenticated;

select 'Listo: roles, permisos e invitaciones' as resultado,
       (select count(*) from public.plataforma_admins) as administradores_de_plataforma;
