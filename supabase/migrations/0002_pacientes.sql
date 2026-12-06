-- =====================================================================
-- Paso 2 · Pacientes: ID automático PAT-AAAAMMDD-NNNN (igual que el sistema actual)
-- Cómo usar: Supabase → SQL Editor → New query → pegar todo → Run.
-- =====================================================================
create or replace function public.asignar_codigo_paciente()
returns trigger language plpgsql as $$
declare
  hoy text;
  n   int;
begin
  if new.codigo is null or btrim(new.codigo) = '' then
    hoy := to_char(now() at time zone coalesce(
             (select c.zona_horaria from public.consultorios c where c.id = new.consultorio_id), 'America/Tijuana'), 'YYYYMMDD');
    perform pg_advisory_xact_lock(hashtext('pac-' || new.consultorio_id::text));
    select coalesce(max(split_part(p.codigo, '-', 3)::int), 0) + 1 into n
      from public.pacientes p
     where p.consultorio_id = new.consultorio_id
       and p.codigo like 'PAT-' || hoy || '-%'
       and split_part(p.codigo, '-', 3) ~ '^[0-9]+$';
    new.codigo := 'PAT-' || hoy || '-' || lpad(n::text, 4, '0');
  end if;
  return new;
end; $$;

drop trigger if exists pacientes_codigo on public.pacientes;
create trigger pacientes_codigo before insert on public.pacientes
  for each row execute function public.asignar_codigo_paciente();
