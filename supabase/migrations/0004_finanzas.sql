-- =====================================================================
-- Paso 4b · Finanzas: pagos recibidos y reparto del centro
-- Cómo usar: Supabase → SQL Editor → New query → pegar todo → Run.
-- =====================================================================
alter table public.consultorios add column if not exists porcentaje_centro numeric(5,2) not null default 25;

create table if not exists public.pagos (
  id              uuid primary key default gen_random_uuid(),
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  paciente_id     uuid not null references public.pacientes(id) on delete restrict,
  cita_id         uuid references public.citas(id) on delete set null,
  fecha           date not null default current_date,
  monto           numeric(10,2) not null check (monto > 0),
  metodo          text not null check (metodo in ('Efectivo', 'Transferencia', 'Tarjeta', 'Otro')),
  concepto        text,
  anulado         boolean not null default false,
  motivo_anulacion text,
  creado_en       timestamptz not null default now()
);
create index if not exists pagos_fecha_idx on public.pagos (consultorio_id, fecha);
create index if not exists pagos_paciente_idx on public.pagos (paciente_id);
create index if not exists pagos_cita_idx on public.pagos (cita_id);

alter table public.pagos enable row level security;
drop policy if exists pagos_ver on public.pagos;
create policy pagos_ver on public.pagos for select to authenticated using (public.es_miembro(consultorio_id));
drop policy if exists pagos_agregar on public.pagos;
create policy pagos_agregar on public.pagos for insert to authenticated with check (public.es_miembro(consultorio_id));
drop policy if exists pagos_anular on public.pagos;
create policy pagos_anular on public.pagos for update to authenticated
  using (public.es_miembro(consultorio_id)) with check (public.es_miembro(consultorio_id));
-- Los pagos no se borran: se anulan (queda el registro con su motivo).

create or replace function public.validar_pago()
returns trigger language plpgsql as $$
begin
  if not exists (select 1 from public.pacientes p where p.id = new.paciente_id and p.consultorio_id = new.consultorio_id) then
    raise exception 'El paciente no pertenece a este consultorio';
  end if;
  if new.cita_id is not null and not exists (select 1 from public.citas c where c.id = new.cita_id and c.consultorio_id = new.consultorio_id) then
    raise exception 'La cita no pertenece a este consultorio';
  end if;
  if tg_op = 'UPDATE' and (new.monto <> old.monto or new.paciente_id <> old.paciente_id or new.fecha <> old.fecha) then
    raise exception 'Un pago no se modifica: anúlelo y registre uno nuevo';
  end if;
  return new;
end; $$;
drop trigger if exists pagos_validar on public.pagos;
create trigger pagos_validar before insert or update on public.pagos for each row execute function public.validar_pago();
