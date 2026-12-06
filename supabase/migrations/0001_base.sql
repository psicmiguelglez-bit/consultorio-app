-- =====================================================================
-- Consultorio · Paso 0/1: cimientos de la base de datos
-- Preparada para varios consultorios y psicólogos desde el inicio.
-- Cada tabla tiene RLS: nadie ve nada que no sea de su consultorio.
-- Cómo usar: Supabase → SQL Editor → New query → pegar todo → Run.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Consultorios (cada psicólogo o centro que renta) ----------
create table if not exists public.consultorios (
  id            uuid primary key default gen_random_uuid(),
  nombre        text not null,
  pais          text not null default 'MX',
  zona_horaria  text not null default 'America/Tijuana',
  moneda        text not null default 'MXN',
  activo        boolean not null default true,
  creado_en     timestamptz not null default now()
);

-- ---------- Miembros: qué usuario pertenece a qué consultorio y con qué rol ----------
create table if not exists public.miembros (
  user_id         uuid not null references auth.users(id) on delete cascade,
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  rol             text not null check (rol in ('admin', 'psicologo', 'recepcion')),
  nombre          text not null,
  activo          boolean not null default true,
  creado_en       timestamptz not null default now(),
  primary key (user_id, consultorio_id)
);

-- ¿El usuario que está conectado pertenece a este consultorio?
create or replace function public.es_miembro(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.miembros m
    where m.user_id = auth.uid() and m.consultorio_id = cid and m.activo
  );
$$;

-- ---------- Pacientes ----------
create table if not exists public.pacientes (
  id               uuid primary key default gen_random_uuid(),
  consultorio_id   uuid not null references public.consultorios(id) on delete cascade,
  codigo           text not null,                 -- p. ej. PAT-20260215-0008 (el ID del sistema actual)
  nombre_completo  text not null,
  fecha_ingreso    date,
  fecha_nacimiento date,
  tipo_paciente    text,                          -- Menor / Adulto / Pareja
  tipo_servicio    text,
  fuente           text,                          -- Paciente del centro, Recomendado 116, …
  telefono         text,
  correo           text,
  costo_consulta   numeric(10,2),
  estatus          text not null default 'ACTIVO' check (estatus in ('ACTIVO', 'INACTIVO', 'ALTA', 'BAJA')),
  datos            jsonb not null default '{}'::jsonb,   -- resto de la ficha (escuela, familia, pareja…)
  creado_en        timestamptz not null default now(),
  actualizado_en   timestamptz not null default now(),
  unique (consultorio_id, codigo)
);
create index if not exists pacientes_nombre_idx on public.pacientes (consultorio_id, nombre_completo);

-- ---------- Citas ----------
create table if not exists public.citas (
  id              uuid primary key default gen_random_uuid(),
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  codigo          text,                            -- CITA-… del sistema actual
  paciente_id     uuid not null references public.pacientes(id) on delete restrict,
  fecha           date not null,
  hora_inicio     time not null,
  hora_fin        time not null,
  estatus         text not null default 'PROGRAMADA' check (estatus in ('PROGRAMADA', 'REALIZADA', 'FALTO', 'CANCELADA')),
  motivo          text,
  sala            text,
  modalidad       text default 'Presencial',
  costo           numeric(10,2),
  notas           text,
  historial       jsonb not null default '[]'::jsonb,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now(),
  check (hora_fin > hora_inicio)
);
create index if not exists citas_fecha_idx on public.citas (consultorio_id, fecha, hora_inicio);
create index if not exists citas_paciente_idx on public.citas (paciente_id, fecha);

-- ---------- Bitácora (quién hizo qué; lo pide la NOM-024) ----------
create table if not exists public.bitacora (
  id              bigserial primary key,
  consultorio_id  uuid references public.consultorios(id) on delete cascade,
  user_id         uuid default auth.uid(),
  accion          text not null,
  tabla           text,
  registro_id     text,
  detalle         text,
  creado_en       timestamptz not null default now()
);

-- ---------- Fecha de actualización automática ----------
create or replace function public.tocar_actualizado()
returns trigger language plpgsql as $$
begin new.actualizado_en := now(); return new; end; $$;
drop trigger if exists pacientes_actualizado on public.pacientes;
create trigger pacientes_actualizado before update on public.pacientes for each row execute function public.tocar_actualizado();
drop trigger if exists citas_actualizado on public.citas;
create trigger citas_actualizado before update on public.citas for each row execute function public.tocar_actualizado();

-- ---------- Seguridad por fila (RLS) ----------
alter table public.consultorios enable row level security;
alter table public.miembros     enable row level security;
alter table public.pacientes    enable row level security;
alter table public.citas        enable row level security;
alter table public.bitacora     enable row level security;

drop policy if exists consultorios_ver on public.consultorios;
create policy consultorios_ver on public.consultorios for select to authenticated using (public.es_miembro(id));

drop policy if exists miembros_ver on public.miembros;
create policy miembros_ver on public.miembros for select to authenticated
  using (user_id = auth.uid() or public.es_miembro(consultorio_id));
-- Altas de consultorios y miembros: solo desde el SQL Editor (administrador), no desde la página.

drop policy if exists pacientes_todo on public.pacientes;
create policy pacientes_todo on public.pacientes for all to authenticated
  using (public.es_miembro(consultorio_id)) with check (public.es_miembro(consultorio_id));

drop policy if exists citas_todo on public.citas;
create policy citas_todo on public.citas for all to authenticated
  using (public.es_miembro(consultorio_id)) with check (public.es_miembro(consultorio_id));

drop policy if exists bitacora_ver on public.bitacora;
create policy bitacora_ver on public.bitacora for select to authenticated using (public.es_miembro(consultorio_id));
drop policy if exists bitacora_agregar on public.bitacora;
create policy bitacora_agregar on public.bitacora for insert to authenticated
  with check (public.es_miembro(consultorio_id) and user_id = auth.uid());
-- La bitácora no se puede modificar ni borrar desde la página (no hay políticas de update/delete).

-- Una cita solo puede apuntar a un paciente del mismo consultorio
create or replace function public.validar_cita_paciente()
returns trigger language plpgsql as $$
begin
  if not exists (select 1 from public.pacientes p where p.id = new.paciente_id and p.consultorio_id = new.consultorio_id) then
    raise exception 'El paciente no pertenece a este consultorio';
  end if;
  return new;
end; $$;
drop trigger if exists citas_validar_paciente on public.citas;
create trigger citas_validar_paciente before insert or update on public.citas for each row execute function public.validar_cita_paciente();
