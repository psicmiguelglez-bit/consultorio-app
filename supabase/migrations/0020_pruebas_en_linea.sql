-- ════════════════════════════════════════════════════════════════
-- SQL 21 · Pruebas en línea: mandar el link de cada prueba por WhatsApp y saber si ya la contestaron
--
-- · pruebas_enlaces: los links de SUS programas de Apps Script (uno por prueba).
-- · pruebas_envios:  cada link enviado a un paciente. El link que se manda es corto
--   (…/c/CÓDIGO), sin el nombre del paciente; el código no se puede adivinar.
-- · Al abrirlo, la plataforma lo marca «Abierto» y lleva al programa con el ID ya puesto.
-- · Al guardar, el programa avisa (…/api/prueba-contestada) y queda «En proceso» o «Contestada».
-- Por ahora solo para el Centro (consultorio con marca propia).
-- Se puede ejecutar más de una vez.
-- ════════════════════════════════════════════════════════════════

create table if not exists public.pruebas_enlaces (
  id uuid primary key default gen_random_uuid(),
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  nombre text not null check (length(btrim(nombre)) >= 2),
  url text not null check (url ~ '^https://script\.google\.com/'),
  informantes text[] not null default array['Madre', 'Padre'],
  activo boolean not null default true,
  orden int not null default 0,
  creado_en timestamptz not null default now()
);
alter table public.pruebas_enlaces enable row level security;
drop policy if exists pe_ver on public.pruebas_enlaces;
create policy pe_ver on public.pruebas_enlaces for select to authenticated using (public.es_miembro(consultorio_id));
drop policy if exists pe_admin on public.pruebas_enlaces;
create policy pe_admin on public.pruebas_enlaces for all to authenticated
  using (public.es_admin(consultorio_id))
  with check (public.es_admin(consultorio_id) and exists (select 1 from public.consultorios c where c.id = consultorio_id and c.marca_plataforma = false));

create table if not exists public.pruebas_envios (
  id uuid primary key default gen_random_uuid(),
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  paciente_id uuid not null references public.pacientes(id) on delete cascade,
  enlace_id uuid references public.pruebas_enlaces(id) on delete set null,
  prueba text not null,
  informante text not null,
  token text not null unique default replace(gen_random_uuid()::text, '-', ''),   -- 32 caracteres al azar
  estado text not null default 'ENVIADO' check (estado in ('ENVIADO', 'ABIERTO', 'EN_PROCESO', 'CONTESTADO', 'CANCELADO')),
  resumen jsonb not null default '{}'::jsonb,
  creado_por uuid default auth.uid(),
  creado_en timestamptz not null default now(),
  abierto_en timestamptz,
  contestado_en timestamptz,
  actualizado_en timestamptz not null default now()
);
create index if not exists pruebas_envios_pac_idx on public.pruebas_envios (paciente_id, creado_en desc);
alter table public.pruebas_envios enable row level security;
drop policy if exists pv_ver on public.pruebas_envios;
create policy pv_ver on public.pruebas_envios for select to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_paciente(paciente_id));
drop policy if exists pv_crear on public.pruebas_envios;
create policy pv_crear on public.pruebas_envios for insert to authenticated
  with check (public.es_miembro(consultorio_id) and public.ve_paciente(paciente_id)
              and exists (select 1 from public.pacientes p where p.id = paciente_id and p.consultorio_id = pruebas_envios.consultorio_id)
              and exists (select 1 from public.consultorios c where c.id = consultorio_id and c.marca_plataforma = false));
drop policy if exists pv_cambiar on public.pruebas_envios;
create policy pv_cambiar on public.pruebas_envios for update to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_paciente(paciente_id))
  with check (public.es_miembro(consultorio_id) and public.ve_paciente(paciente_id));
revoke delete on public.pruebas_envios from anon, authenticated;
revoke all on public.pruebas_envios, public.pruebas_enlaces from anon;

-- Al abrir el link corto (sin sesión): a dónde mandar y con qué ID. Marca «Abierto».
create or replace function public.prueba_abrir(p_token text)
returns json language plpgsql security definer set search_path = public as $$
declare e public.pruebas_envios; url text; pac record;
begin
  select * into e from public.pruebas_envios where token = p_token;
  if not found or e.estado = 'CANCELADO' then return json_build_object('ok', false, 'msg', 'Este enlace no existe o fue cancelado. Pida uno nuevo al Centro.'); end if;
  select l.url into url from public.pruebas_enlaces l where l.id = e.enlace_id and l.activo;
  if url is null then return json_build_object('ok', false, 'msg', 'Esta prueba ya no está disponible. Pida un enlace nuevo al Centro.'); end if;
  select codigo, nombre_completo into pac from public.pacientes where id = e.paciente_id;
  if e.estado = 'ENVIADO' then update public.pruebas_envios set estado = 'ABIERTO', abierto_en = now(), actualizado_en = now() where id = e.id; end if;
  return json_build_object('ok', true, 'url', url, 'id', pac.codigo, 'nombre', pac.nombre_completo, 'informante', e.informante,
                           'contestado', e.estado = 'CONTESTADO');
end $$;
revoke all on function public.prueba_abrir(text) from public;
grant execute on function public.prueba_abrir(text) to anon, authenticated;

-- Aviso del programa de Apps Script al guardar (sin sesión): solo cambia el estado de ESE envío.
create or replace function public.prueba_contestada(p_token text, p_estado text, p_resumen jsonb default '{}'::jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare e public.pruebas_envios; nuevo text;
begin
  select * into e from public.pruebas_envios where token = p_token for update;
  if not found or e.estado = 'CANCELADO' then return json_build_object('ok', false); end if;
  nuevo := case when upper(coalesce(p_estado, '')) in ('COMPLETO', 'CONTESTADO', 'COMPLETA') then 'CONTESTADO' else 'EN_PROCESO' end;
  if e.estado = 'CONTESTADO' and nuevo <> 'CONTESTADO' then nuevo := 'CONTESTADO'; end if;   -- nunca regresa
  update public.pruebas_envios set
    estado = nuevo,
    contestado_en = case when nuevo = 'CONTESTADO' then coalesce(contestado_en, now()) else contestado_en end,
    abierto_en = coalesce(abierto_en, now()),
    resumen = case when jsonb_typeof(p_resumen) = 'object' and p_resumen <> '{}'::jsonb and length(p_resumen::text) < 20000
                    and not (e.estado = 'CONTESTADO' and nuevo = 'CONTESTADO' and upper(coalesce(p_estado, '')) not in ('COMPLETO', 'CONTESTADO', 'COMPLETA'))
                   then p_resumen else resumen end,
    actualizado_en = now()
  where id = e.id;
  return json_build_object('ok', true, 'estado', nuevo);
end $$;
revoke all on function public.prueba_contestada(text, text, jsonb) from public;
grant execute on function public.prueba_contestada(text, text, jsonb) to anon, authenticated;

select 'Listo: pruebas en línea' as resultado;
