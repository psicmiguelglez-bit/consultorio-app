-- =====================================================================
-- Paso 9 · Ruta clínica del neurodesarrollo (6 a 18 años)
-- Mismas tablas que el sistema de Google: casos, sesiones S0–S8,
-- puntajes, escalas, eventos (movimientos de hipótesis), módulos y
-- configuración de programas y manuales.
-- Cómo usar: Supabase → SQL Editor → New query → pegar todo → Run.
-- Se puede ejecutar más de una vez sin dañar nada.
-- =====================================================================

-- 1) Casos
create table if not exists public.ruta_casos (
  id                 uuid primary key default gen_random_uuid(),
  consultorio_id     uuid not null references public.consultorios(id) on delete cascade,
  codigo             text not null,                     -- CasoID visible: RUTA-…
  paciente_id        uuid not null references public.pacientes(id) on delete cascade,
  nombre_paciente    text,
  fecha_nacimiento   date,
  sexo               text,
  escuela            text,
  grado              text,
  protocolo          text not null default 'ND618',
  fecha_apertura     timestamptz not null default now(),
  estado             text not null default 'ABIERTO',   -- ABIERTO | CERRADO
  etapa              text default 'S0',
  motivo             text,
  hipotesis          jsonb not null default '{}'::jsonb,
  ramas              jsonb not null default '[]'::jsonb,
  banderas           jsonb not null default '{}'::jsonb,
  diagnostico        jsonb not null default '{}'::jsonb,
  fecha_reevaluacion text,
  actualizado        timestamptz not null default now(),
  unique (consultorio_id, codigo)
);
create index if not exists ruta_casos_paciente_idx on public.ruta_casos (paciente_id);

-- 2) Sesiones (S0, S1, ESC, S2 … S8): el cuestionario completo va en «datos»
create table if not exists public.ruta_sesiones (
  caso_id        uuid not null references public.ruta_casos(id) on delete cascade,
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  sesion         text not null,
  estado         text not null default 'PENDIENTE',     -- PENDIENTE | EN_CURSO | COMPLETA | OMITIDA
  datos          jsonb not null default '{}'::jsonb,
  fecha_plan     text,
  fecha_inicio   timestamptz,
  fecha_cierre   timestamptz,
  actualizado    timestamptz not null default now(),
  primary key (caso_id, sesion)
);

-- 3) Puntajes (Anexo 4)
create table if not exists public.ruta_puntajes (
  id             uuid primary key default gen_random_uuid(),
  caso_id        uuid not null references public.ruta_casos(id) on delete cascade,
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  sesion         text, prueba text, medida text, puntaje text, tipo text, rango text,
  observacion    text, factor text, fuente text,
  fecha          timestamptz not null default now()
);
create index if not exists ruta_puntajes_caso_idx on public.ruta_puntajes (caso_id);

-- 4) Escalas enviadas a padres y maestros
create table if not exists public.ruta_escalas (
  id               uuid primary key default gen_random_uuid(),
  caso_id          uuid not null references public.ruta_casos(id) on delete cascade,
  consultorio_id   uuid not null references public.consultorios(id) on delete cascade,
  escala_id        text,
  instrumento      text, informante text, paquete text,
  fecha_envio      text, fecha_limite text, fecha_devolucion text,
  estado           text default 'PENDIENTE',
  resultado        jsonb not null default '{}'::jsonb,
  elevada          text, notas text, tanda text, fecha_plan text,
  orden            int
);
create index if not exists ruta_escalas_caso_idx on public.ruta_escalas (caso_id);

-- 5) Eventos: movimientos de hipótesis, notas, apertura, cierre
create table if not exists public.ruta_eventos (
  id             uuid primary key default gen_random_uuid(),
  caso_id        uuid not null references public.ruta_casos(id) on delete cascade,
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  fecha          timestamptz not null default now(),
  sesion text, tipo text, hipotesis text, direccion text, dato text
);
create index if not exists ruta_eventos_caso_idx on public.ruta_eventos (caso_id, fecha);

-- 6) Módulos por hipótesis (TDAH, TEA, DI, LEN, GUIA, DXNP) — para los siguientes pasos
create table if not exists public.ruta_modulos (
  caso_id        uuid not null references public.ruta_casos(id) on delete cascade,
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  modulo         text not null,
  seccion        text not null,
  datos          jsonb not null default '{}'::jsonb,
  actualizado    timestamptz not null default now(),
  primary key (caso_id, modulo, seccion)
);

-- 7) Programas de pruebas y manuales (⚙ Programas y manuales)
create table if not exists public.ruta_config (
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  clave          text not null,
  tipo text, nombre text, spreadsheet_id text, url text, notas text,
  orden          int,
  primary key (consultorio_id, clave)
);

-- 8) Seguridad: solo miembros del consultorio
do $$
declare t text;
begin
  foreach t in array array['ruta_casos','ruta_sesiones','ruta_puntajes','ruta_escalas','ruta_eventos','ruta_modulos','ruta_config'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_miembros', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.es_miembro(consultorio_id)) with check (public.es_miembro(consultorio_id))', t || '_miembros', t);
  end loop;
end $$;

-- 9) El paciente del caso debe ser del mismo consultorio
create or replace function public.validar_ruta_caso()
returns trigger language plpgsql as $$
begin
  if not exists (select 1 from public.pacientes p where p.id = new.paciente_id and p.consultorio_id = new.consultorio_id) then
    raise exception 'El paciente no pertenece a este consultorio';
  end if;
  new.actualizado := now();
  return new;
end; $$;
drop trigger if exists ruta_casos_validar on public.ruta_casos;
create trigger ruta_casos_validar before insert or update on public.ruta_casos
  for each row execute function public.validar_ruta_caso();
