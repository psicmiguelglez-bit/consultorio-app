-- ════════════════════════════════════════════════════════════════
-- SQL 16 · Medicamentos del paciente (PsicoFarma integrado)
-- Lo que toma el paciente, quién lo receta y desde cuándo.
-- Es información clínica: la ven el administrador y el psicólogo del paciente; recepción no.
-- No se borra (expediente, NOM-004): se marca como suspendido con su fecha.
-- Se puede ejecutar más de una vez.
-- ════════════════════════════════════════════════════════════════

create table if not exists public.paciente_medicamentos (
  id              uuid primary key default gen_random_uuid(),
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  paciente_id     uuid not null references public.pacientes(id) on delete cascade,
  med_id          int,                 -- id del catálogo PsicoFarma (null = medicamento que no está en el catálogo)
  nombre          text not null,       -- nombre como se anotó (genérico o comercial)
  dosis           text,                -- tal como la indicó el médico, p. ej. «50 mg en la mañana»
  inicio          date,
  fin             date,                -- con fecha = suspendido
  motivo_fin      text,
  prescriptor     text,                -- médico que lo receta
  notas           text,
  autor           text,
  autor_cedula    text,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);
create index if not exists paciente_medicamentos_pac_idx on public.paciente_medicamentos (paciente_id, fin);

alter table public.paciente_medicamentos enable row level security;
drop policy if exists pmed_ver on public.paciente_medicamentos;
create policy pmed_ver on public.paciente_medicamentos for select to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
drop policy if exists pmed_agregar on public.paciente_medicamentos;
create policy pmed_agregar on public.paciente_medicamentos for insert to authenticated
  with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
drop policy if exists pmed_editar on public.paciente_medicamentos;
create policy pmed_editar on public.paciente_medicamentos for update to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id))
  with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
-- Sin política de borrado: se suspende, no se borra.

-- El paciente debe ser del mismo consultorio
create or replace function public.pmed_mismo_consultorio()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.pacientes p where p.id = new.paciente_id and p.consultorio_id = new.consultorio_id) then
    raise exception 'El paciente no es de este consultorio';
  end if;
  new.actualizado_en := now();
  return new;
end $$;
drop trigger if exists pmed_consultorio on public.paciente_medicamentos;
create trigger pmed_consultorio before insert or update on public.paciente_medicamentos
  for each row execute function public.pmed_mismo_consultorio();

drop trigger if exists pmed_autor on public.paciente_medicamentos;
create trigger pmed_autor before insert on public.paciente_medicamentos
  for each row execute function public.poner_autor();

drop trigger if exists exigir_suscripcion on public.paciente_medicamentos;
create trigger exigir_suscripcion before insert on public.paciente_medicamentos
  for each row execute function public.exigir_suscripcion();
