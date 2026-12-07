-- =====================================================================
-- Paso 8 · Google Drive de cada psicólogo
-- Cada psicólogo conecta SU Drive. La plataforma solo guarda:
--   · el permiso de Google CIFRADO (sin la llave del servidor no sirve)
--   · el id de la carpeta de cada paciente y la lista de PDF subidos
-- Los documentos viven en el Drive del psicólogo, no aquí.
-- Cómo usar: Supabase → SQL Editor → New query → pegar todo → Run.
-- Se puede ejecutar más de una vez sin dañar nada.
-- =====================================================================

-- 1) Conexión de Drive: una por usuario
create table if not exists public.google_drive (
  user_id         uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  correo          text,
  token_cifrado   text not null,
  carpeta_raiz_id text,
  conectado_en    timestamptz not null default now()
);
alter table public.google_drive enable row level security;
drop policy if exists gd_propio on public.google_drive;
create policy gd_propio on public.google_drive for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 2) Carpeta de cada paciente en el Drive de cada psicólogo
create table if not exists public.carpetas_drive (
  paciente_id    uuid not null references public.pacientes(id) on delete cascade,
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  carpeta_id     text not null,
  url            text,
  creado_en      timestamptz not null default now(),
  primary key (paciente_id, user_id)
);
alter table public.carpetas_drive enable row level security;
drop policy if exists cd_propio on public.carpetas_drive;
create policy cd_propio on public.carpetas_drive for all to authenticated
  using (user_id = auth.uid() and public.es_miembro(consultorio_id))
  with check (user_id = auth.uid() and public.es_miembro(consultorio_id));

-- 3) Lista de documentos subidos (para verlos desde la ficha)
create table if not exists public.documentos_drive (
  id             uuid primary key default gen_random_uuid(),
  paciente_id    uuid not null references public.pacientes(id) on delete cascade,
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  nombre         text not null,
  tipo           text,
  archivo_id     text not null,
  url            text,
  creado_en      timestamptz not null default now()
);
create index if not exists docs_drive_paciente_idx on public.documentos_drive (paciente_id, creado_en);
alter table public.documentos_drive enable row level security;
drop policy if exists dd_propio on public.documentos_drive;
create policy dd_propio on public.documentos_drive for all to authenticated
  using (user_id = auth.uid() and public.es_miembro(consultorio_id))
  with check (user_id = auth.uid() and public.es_miembro(consultorio_id));
