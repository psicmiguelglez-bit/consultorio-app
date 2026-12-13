-- =====================================================================
-- 22 · Pendientes (tablero), Materiales (áreas, objetivos y archivos) y Recibos (con datos para factura)
-- Cómo usar: Supabase → SQL Editor → New query → pegar todo → Run.
-- Se puede volver a correr sin problema.
-- =====================================================================

-- ---------- 1) PENDIENTES: tareas personales y de equipo ----------
create table if not exists public.pendientes (
  id              uuid primary key default gen_random_uuid(),
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  titulo          text not null check (length(trim(titulo)) between 1 and 300),
  notas           text,
  estado          text not null default 'hacer' check (estado in ('hacer', 'progreso', 'hecho')),
  fecha_limite    date,
  paciente_id     uuid references public.pacientes(id) on delete set null,
  creado_por      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  asignado_a      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  orden           double precision not null default extract(epoch from now()),
  completado_en   timestamptz,
  creado          timestamptz not null default now(),
  actualizado     timestamptz not null default now()
);
create index if not exists pendientes_cons_idx on public.pendientes (consultorio_id, estado);
create index if not exists pendientes_asig_idx on public.pendientes (asignado_a);

-- Quién ve una tarea: quien la creó, a quien se le asignó y el administrador (solo las de equipo, no las personales de otros)
create or replace function public.ve_pendiente(p_cons uuid, p_creo uuid, p_asig uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.es_miembro(p_cons) and (p_creo = auth.uid() or p_asig = auth.uid() or (public.es_admin(p_cons) and p_creo <> p_asig));
$$;
grant execute on function public.ve_pendiente(uuid, uuid, uuid) to authenticated;

alter table public.pendientes enable row level security;
drop policy if exists pend_ver on public.pendientes;
create policy pend_ver on public.pendientes for select to authenticated using (public.ve_pendiente(consultorio_id, creado_por, asignado_a));
drop policy if exists pend_agregar on public.pendientes;
create policy pend_agregar on public.pendientes for insert to authenticated with check (public.es_miembro(consultorio_id) and creado_por = auth.uid());
drop policy if exists pend_editar on public.pendientes;
create policy pend_editar on public.pendientes for update to authenticated
  using (public.ve_pendiente(consultorio_id, creado_por, asignado_a)) with check (public.es_miembro(consultorio_id));
drop policy if exists pend_borrar on public.pendientes;
create policy pend_borrar on public.pendientes for delete to authenticated
  using (public.es_miembro(consultorio_id) and (creado_por = auth.uid() or public.es_admin(consultorio_id)));

create or replace function public.validar_pendiente()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.miembros m where m.user_id = new.asignado_a and m.consultorio_id = new.consultorio_id and m.activo) then
    raise exception 'La persona asignada no es del equipo de este consultorio';
  end if;
  if new.paciente_id is not null and not exists (select 1 from public.pacientes p where p.id = new.paciente_id and p.consultorio_id = new.consultorio_id) then
    raise exception 'El paciente no pertenece a este consultorio';
  end if;
  if tg_op = 'UPDATE' then
    if new.consultorio_id <> old.consultorio_id or new.creado_por <> old.creado_por then raise exception 'No se puede cambiar el consultorio ni el autor'; end if;
    -- Solo quien la creó (o el administrador) cambia el título o la reasigna; la persona asignada mueve el estado y agrega notas
    if old.creado_por <> auth.uid() and not public.es_admin(old.consultorio_id)
       and (new.titulo <> old.titulo or new.asignado_a <> old.asignado_a or new.fecha_limite is distinct from old.fecha_limite) then
      raise exception 'Solo quien creó la tarea puede cambiar el título, la fecha o la persona asignada';
    end if;
  end if;
  new.completado_en := case when new.estado = 'hecho' then coalesce(case when tg_op = 'UPDATE' then old.completado_en end, now()) else null end;
  new.actualizado := now();
  return new;
end; $$;
drop trigger if exists pendientes_validar on public.pendientes;
create trigger pendientes_validar before insert or update on public.pendientes for each row execute function public.validar_pendiente();

-- Lista del equipo para asignar tareas (nombre y rol de los miembros activos)
create or replace function public.mi_equipo(cid uuid)
returns table (user_id uuid, nombre text, rol text) language sql stable security definer set search_path = public as $$
  select m.user_id, m.nombre, m.rol from public.miembros m
   where m.consultorio_id = cid and m.activo and public.es_miembro(cid) order by m.nombre;
$$;
grant execute on function public.mi_equipo(uuid) to authenticated;


-- ---------- 2) MATERIALES: áreas de intervención, objetivos y archivos ----------
create table if not exists public.mat_areas (
  id              uuid primary key default gen_random_uuid(),
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  nombre          text not null check (length(trim(nombre)) between 1 and 120),
  descripcion     text,
  color           text not null default 'azul',
  icono           text not null default '📁',
  orden           double precision not null default extract(epoch from now()),
  creado          timestamptz not null default now()
);
create table if not exists public.mat_objetivos (
  id              uuid primary key default gen_random_uuid(),
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  area_id         uuid not null references public.mat_areas(id) on delete cascade,
  titulo          text not null check (length(trim(titulo)) between 1 and 300),
  descripcion     text,
  actividades     text,
  edades          text,
  orden           double precision not null default extract(epoch from now()),
  creado          timestamptz not null default now()
);
create table if not exists public.mat_archivos (
  id              uuid primary key default gen_random_uuid(),
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  area_id         uuid not null references public.mat_areas(id) on delete cascade,
  objetivo_id     uuid references public.mat_objetivos(id) on delete cascade,
  titulo          text not null,
  archivo         text not null,          -- ruta dentro del almacenamiento «materiales»: <consultorio_id>/<nombre>
  nombre_archivo  text,
  tipo            text,
  tamano          bigint,
  subido_por      uuid default auth.uid(),
  creado          timestamptz not null default now()
);
create index if not exists mat_obj_area_idx on public.mat_objetivos (area_id);
create index if not exists mat_arch_area_idx on public.mat_archivos (area_id);

do $$ declare t text; begin
  foreach t in array array['mat_areas', 'mat_objetivos', 'mat_archivos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_miembros', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.es_miembro(consultorio_id)) with check (public.es_miembro(consultorio_id))', t || '_miembros', t);
  end loop;
end $$;

create or replace function public.validar_material()
returns trigger language plpgsql as $$
begin
  if not exists (select 1 from public.mat_areas a where a.id = new.area_id and a.consultorio_id = new.consultorio_id) then
    raise exception 'El área no pertenece a este consultorio';
  end if;
  if tg_table_name = 'mat_archivos' then
    if (to_jsonb(new) ->> 'objetivo_id') is not null
       and not exists (select 1 from public.mat_objetivos o where o.id = (to_jsonb(new) ->> 'objetivo_id')::uuid and o.area_id = new.area_id) then
      raise exception 'El objetivo no pertenece a esa área';
    end if;
    if split_part(to_jsonb(new) ->> 'archivo', '/', 1) <> new.consultorio_id::text then
      raise exception 'El archivo no está en la carpeta de este consultorio';
    end if;
  end if;
  return new;
end; $$;
drop trigger if exists mat_obj_validar on public.mat_objetivos;
create trigger mat_obj_validar before insert or update on public.mat_objetivos for each row execute function public.validar_material();
drop trigger if exists mat_arch_validar on public.mat_archivos;
create trigger mat_arch_validar before insert or update on public.mat_archivos for each row execute function public.validar_material();

-- Almacenamiento privado para los archivos (PDF, imágenes, Word, PowerPoint, Excel, audio); hasta 50 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('materiales', 'materiales', false, 52428800, array[
  'application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/gif',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel',
  'audio/mpeg', 'audio/mp4', 'audio/wav', 'text/plain'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists mat_leer on storage.objects;
create policy mat_leer on storage.objects for select to authenticated
  using (bucket_id = 'materiales' and public.es_miembro(((storage.foldername(name))[1])::uuid));
drop policy if exists mat_subir on storage.objects;
create policy mat_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'materiales' and public.es_miembro(((storage.foldername(name))[1])::uuid));
drop policy if exists mat_borrar on storage.objects;
create policy mat_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'materiales' and public.es_miembro(((storage.foldername(name))[1])::uuid));


-- ---------- 3) RECIBOS: folio consecutivo por consultorio, ligado a un pago ----------
alter table public.pacientes add column if not exists datos_fiscales jsonb not null default '{}'::jsonb;

create table if not exists public.recibos (
  id                uuid primary key default gen_random_uuid(),
  consultorio_id    uuid not null references public.consultorios(id) on delete cascade,
  folio             int not null,
  pago_id           uuid not null unique references public.pagos(id) on delete restrict,
  paciente_id       uuid not null references public.pacientes(id) on delete restrict,
  fecha             date not null,
  monto             numeric(10,2) not null,
  metodo            text not null,
  concepto          text,
  recibi_de         text not null,          -- quien paga (el paciente, la mamá, el tutor…)
  paciente_nombre   text not null,          -- copia al emitir: el recibo no cambia si después se edita la ficha
  datos_fiscales    jsonb not null default '{}'::jsonb,
  cancelado         boolean not null default false,
  motivo_cancelacion text,
  emitido_por       uuid default auth.uid(),
  creado            timestamptz not null default now(),
  unique (consultorio_id, folio)
);
create index if not exists recibos_fecha_idx on public.recibos (consultorio_id, fecha);
create index if not exists recibos_paciente_idx on public.recibos (paciente_id);

alter table public.recibos enable row level security;
drop policy if exists recibos_ver on public.recibos;
create policy recibos_ver on public.recibos for select to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
-- No hay altas ni cambios directos: solo por las funciones de abajo (así el folio nunca se repite ni se salta).

-- Emitir el recibo de un pago (si ya tiene, devuelve el mismo)
create or replace function public.emitir_recibo(p_pago uuid, p_recibi_de text default null)
returns public.recibos language plpgsql security definer set search_path = public as $$
declare pg public.pagos; pa public.pacientes; r public.recibos; n int;
begin
  select * into pg from public.pagos where id = p_pago;
  if pg.id is null or not public.es_miembro(pg.consultorio_id) or not public.ve_clinico(pg.paciente_id) then
    raise exception 'No encontré ese pago';
  end if;
  select * into r from public.recibos where pago_id = p_pago;
  if r.id is not null then return r; end if;
  if pg.anulado then raise exception 'El pago está anulado: no se puede emitir recibo'; end if;
  select * into pa from public.pacientes where id = pg.paciente_id;
  perform pg_advisory_xact_lock(hashtext('recibos:' || pg.consultorio_id::text));
  select coalesce(max(folio), 0) + 1 into n from public.recibos where consultorio_id = pg.consultorio_id;
  insert into public.recibos (consultorio_id, folio, pago_id, paciente_id, fecha, monto, metodo, concepto, recibi_de, paciente_nombre, datos_fiscales)
  values (pg.consultorio_id, n, pg.id, pg.paciente_id, pg.fecha, pg.monto, pg.metodo, pg.concepto,
          coalesce(nullif(trim(p_recibi_de), ''), pa.nombre_completo), pa.nombre_completo, coalesce(pa.datos_fiscales, '{}'::jsonb))
  returning * into r;
  return r;
end; $$;

-- Cancelar un recibo (queda con su motivo; el folio no se reutiliza). Solo el administrador.
create or replace function public.cancelar_recibo(p_recibo uuid, p_motivo text)
returns void language plpgsql security definer set search_path = public as $$
declare r public.recibos;
begin
  select * into r from public.recibos where id = p_recibo;
  if r.id is null or not public.es_admin(r.consultorio_id) then raise exception 'Solo el administrador puede cancelar recibos'; end if;
  if coalesce(trim(p_motivo), '') = '' then raise exception 'Escriba el motivo de la cancelación'; end if;
  update public.recibos set cancelado = true, motivo_cancelacion = left(trim(p_motivo), 300) where id = p_recibo;
end; $$;
grant execute on function public.emitir_recibo(uuid, text), public.cancelar_recibo(uuid, text) to authenticated;

-- Si se anula el pago, su recibo queda cancelado automáticamente
create or replace function public.recibo_por_anulacion()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.anulado and not old.anulado then
    update public.recibos set cancelado = true, motivo_cancelacion = 'Pago anulado: ' || coalesce(new.motivo_anulacion, '')
     where pago_id = new.id and not cancelado;
  end if;
  return new;
end; $$;
drop trigger if exists pagos_recibo_anular on public.pagos;
create trigger pagos_recibo_anular after update on public.pagos for each row execute function public.recibo_por_anulacion();

select 'Listo: pendientes, materiales y recibos' as resultado;
