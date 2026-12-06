-- =====================================================================
-- Paso 7 · Expediente: historial clínico (18 secciones), notas de sesión
-- (evolución y SOAP) y checklist de documentos. Igual que el sistema actual.
-- Cómo usar: Supabase → SQL Editor → New query → pegar todo → Run.
-- Se puede ejecutar más de una vez sin dañar nada.
-- =====================================================================

-- 1) Historial clínico: una fila por paciente. Los campos van en «datos»
--    con los mismos nombres de columna del sistema de Google
--    (Solicitante, MotivoConsulta, Evolucion, …) para migrar sin traducir.
create table if not exists public.historial_clinico (
  paciente_id     uuid primary key references public.pacientes(id) on delete cascade,
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  datos           jsonb not null default '{}'::jsonb,
  checklist       jsonb,                                   -- [{id,label,requerido,checked}]
  actualizado_en  timestamptz not null default now(),
  actualizado_por uuid default auth.uid()
);

-- 2) Notas de sesión: evolución (temas, intervención…) y SOAP
create table if not exists public.notas_sesion (
  id              uuid primary key default gen_random_uuid(),
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  paciente_id     uuid not null references public.pacientes(id) on delete cascade,
  fecha           date not null default current_date,
  numero          int,
  tipo            text not null default 'EVOLUCION' check (tipo in ('EVOLUCION', 'SOAP')),
  temas           text,
  intervencion    text,
  cambios         text,
  tareas          text,
  observaciones   text,
  subjetivo       text,
  objetivo        text,
  analisis        text,
  plan            text,
  pruebas         text,
  plantilla       text,
  creado_por      uuid default auth.uid(),
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);
create index if not exists notas_paciente_idx on public.notas_sesion (paciente_id, fecha);

-- 3) Seguridad: solo miembros del consultorio
alter table public.historial_clinico enable row level security;
alter table public.notas_sesion enable row level security;

drop policy if exists hc_todo on public.historial_clinico;
create policy hc_todo on public.historial_clinico for all to authenticated
  using (public.es_miembro(consultorio_id)) with check (public.es_miembro(consultorio_id));

drop policy if exists notas_ver on public.notas_sesion;
create policy notas_ver on public.notas_sesion for select to authenticated using (public.es_miembro(consultorio_id));
drop policy if exists notas_agregar on public.notas_sesion;
create policy notas_agregar on public.notas_sesion for insert to authenticated with check (public.es_miembro(consultorio_id));
drop policy if exists notas_editar on public.notas_sesion;
create policy notas_editar on public.notas_sesion for update to authenticated
  using (public.es_miembro(consultorio_id)) with check (public.es_miembro(consultorio_id));
-- (Las notas no se borran: son parte del expediente.)

-- 4) El paciente debe ser del mismo consultorio; fechas de actualización
create or replace function public.validar_expediente()
returns trigger language plpgsql as $$
begin
  if not exists (select 1 from public.pacientes p where p.id = new.paciente_id and p.consultorio_id = new.consultorio_id) then
    raise exception 'El paciente no pertenece a este consultorio';
  end if;
  if tg_op = 'UPDATE' then
    if tg_table_name = 'historial_clinico' then
      new.actualizado_en := now(); new.actualizado_por := auth.uid();
    else
      new.actualizado_en := now();
    end if;
  end if;
  return new;
end; $$;

drop trigger if exists hc_validar on public.historial_clinico;
create trigger hc_validar before insert or update on public.historial_clinico
  for each row execute function public.validar_expediente();
drop trigger if exists notas_validar on public.notas_sesion;
create trigger notas_validar before insert or update on public.notas_sesion
  for each row execute function public.validar_expediente();

-- 5) Guardado por partes: mezcla solo los campos que cambiaron (no pisa lo demás)
create or replace function public.hc_guardar(p_paciente uuid, p_cambios jsonb)
returns timestamptz language plpgsql security invoker as $$
declare
  cid uuid;
  t   timestamptz;
begin
  select consultorio_id into cid from public.pacientes where id = p_paciente;
  if cid is null or not public.es_miembro(cid) then
    raise exception 'Paciente no encontrado';
  end if;
  insert into public.historial_clinico as h (paciente_id, consultorio_id, datos)
  values (p_paciente, cid, coalesce(p_cambios, '{}'::jsonb))
  on conflict (paciente_id) do update set datos = h.datos || coalesce(p_cambios, '{}'::jsonb)
  returning h.actualizado_en into t;
  return t;
end; $$;
grant execute on function public.hc_guardar(uuid, jsonb) to authenticated;
