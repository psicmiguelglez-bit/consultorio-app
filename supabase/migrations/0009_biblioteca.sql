-- =====================================================================
-- 10 · Biblioteca (guías clínicas y manuales en PDF) y ajustes del consultorio
-- Se puede volver a correr sin problema.
-- =====================================================================

-- 1) Documentos de la biblioteca: la ficha (con crédito a sus autores) y el PDF en el almacenamiento privado
create table if not exists public.biblioteca_docs (
  id             uuid primary key default gen_random_uuid(),
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  categoria      text not null default 'GUIA',      -- GUIA | MANUAL_PROPIO | MANUAL | LIBRO | ARTICULO
  titulo         text not null,
  autores        text,                               -- crédito a los autores (siempre visible)
  editorial      text,                               -- institución o editorial
  anio           text,
  resena         text,
  areas          text[] not null default '{}',
  edades         text,
  archivo        text,                               -- ruta dentro del almacenamiento «biblioteca»
  nombre_archivo text,
  tamano         bigint,
  paginas        int,
  subido_por     uuid default auth.uid(),
  creado         timestamptz not null default now()
);
create index if not exists biblioteca_docs_cons_idx on public.biblioteca_docs (consultorio_id, categoria);

alter table public.biblioteca_docs enable row level security;
drop policy if exists bib_miembros on public.biblioteca_docs;
create policy bib_miembros on public.biblioteca_docs for all to authenticated
  using (public.es_miembro(consultorio_id)) with check (public.es_miembro(consultorio_id));

-- 2) Ajustes del consultorio (por ejemplo: qué pruebas tiene el consultorio)
create table if not exists public.ajustes (
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  clave          text not null,
  valor          jsonb not null default '{}'::jsonb,
  actualizado    timestamptz not null default now(),
  primary key (consultorio_id, clave)
);
alter table public.ajustes enable row level security;
drop policy if exists aj_miembros on public.ajustes;
create policy aj_miembros on public.ajustes for all to authenticated
  using (public.es_miembro(consultorio_id)) with check (public.es_miembro(consultorio_id));

-- 3) Almacenamiento privado para los PDF (solo los miembros del consultorio los pueden ver)
--    Cada archivo se guarda como  <consultorio_id>/<nombre>.pdf
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('biblioteca', 'biblioteca', false, 52428800, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 52428800, allowed_mime_types = array['application/pdf'];

drop policy if exists bib_leer on storage.objects;
create policy bib_leer on storage.objects for select to authenticated
  using (bucket_id = 'biblioteca' and public.es_miembro(((storage.foldername(name))[1])::uuid));
drop policy if exists bib_subir on storage.objects;
create policy bib_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'biblioteca' and public.es_miembro(((storage.foldername(name))[1])::uuid));
drop policy if exists bib_cambiar on storage.objects;
create policy bib_cambiar on storage.objects for update to authenticated
  using (bucket_id = 'biblioteca' and public.es_miembro(((storage.foldername(name))[1])::uuid));
drop policy if exists bib_borrar on storage.objects;
create policy bib_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'biblioteca' and public.es_miembro(((storage.foldername(name))[1])::uuid));

select 'Listo: biblioteca y ajustes creados' as resultado;
