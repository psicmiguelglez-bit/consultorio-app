-- =====================================================================
-- Paso 3 · Agenda: no permitir dos citas encimadas y llenar el costo solo
-- Cómo usar: Supabase → SQL Editor → New query → pegar todo → Run.
-- =====================================================================
create or replace function public.validar_cita_horario()
returns trigger language plpgsql as $$
declare otro text;
begin
  if new.estatus = 'CANCELADA' then return new; end if;
  select p.nombre_completo into otro
    from public.citas c join public.pacientes p on p.id = c.paciente_id
   where c.consultorio_id = new.consultorio_id
     and c.fecha = new.fecha
     and c.id <> new.id
     and c.estatus <> 'CANCELADA'
     and c.hora_inicio < new.hora_fin
     and c.hora_fin > new.hora_inicio
   limit 1;
  if otro is not null then
    raise exception 'Ese horario ya está ocupado por %', otro using errcode = 'P0001';
  end if;
  return new;
end; $$;
drop trigger if exists citas_validar_horario on public.citas;
create trigger citas_validar_horario before insert or update of fecha, hora_inicio, hora_fin, estatus on public.citas
  for each row execute function public.validar_cita_horario();

-- Si no se escribe el costo, se toma el costo por sesión del paciente
create or replace function public.cita_costo_paciente()
returns trigger language plpgsql as $$
begin
  if new.costo is null then
    select p.costo_consulta into new.costo from public.pacientes p where p.id = new.paciente_id;
  end if;
  return new;
end; $$;
drop trigger if exists citas_costo on public.citas;
create trigger citas_costo before insert on public.citas for each row execute function public.cita_costo_paciente();
