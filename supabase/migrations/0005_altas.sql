-- =====================================================================
-- Paso 5a · Alta de paciente (egreso), seguimiento y reingreso
-- Cómo usar: Supabase → SQL Editor → New query → pegar todo → Run.
-- =====================================================================
create table if not exists public.altas (
  id                 uuid primary key default gen_random_uuid(),
  consultorio_id     uuid not null references public.consultorios(id) on delete cascade,
  paciente_id        uuid not null references public.pacientes(id) on delete restrict,
  fecha_alta         date not null default current_date,
  motivo             text not null,
  motivo_otro        text,
  estado_al_alta     text,
  sesiones           int not null default 0,
  primera_sesion     date,
  ultima_sesion      date,
  comentarios        text,
  recomendaciones    text,
  seguimiento        boolean not null default false,
  fecha_seguimiento  date,
  tipo_seguimiento   text,
  seguimiento_hecho  date,
  nota_seguimiento   text,
  citas_canceladas   int not null default 0,
  reingreso          date,
  creado_por         uuid default auth.uid(),
  creado_en          timestamptz not null default now()
);
create index if not exists altas_paciente_idx on public.altas (paciente_id, fecha_alta);

alter table public.altas enable row level security;
drop policy if exists altas_todo on public.altas;
create policy altas_todo on public.altas for all to authenticated
  using (public.es_miembro(consultorio_id)) with check (public.es_miembro(consultorio_id));

-- Dar de alta en un solo paso: registra el alta, cambia el estatus y (si se pide) cancela citas futuras.
-- security invoker: respeta las reglas de seguridad del usuario conectado.
create or replace function public.dar_alta(
  p_paciente uuid, p_fecha date, p_motivo text, p_motivo_otro text, p_estado text,
  p_comentarios text, p_recomendaciones text, p_seguimiento boolean, p_fecha_seg date, p_tipo_seg text,
  p_cancelar_futuras boolean
) returns uuid language plpgsql security invoker as $$
declare
  v_cons uuid; v_ses int; v_pri date; v_ult date; v_canc int := 0; v_id uuid;
begin
  select consultorio_id into v_cons from public.pacientes where id = p_paciente;
  if v_cons is null then raise exception 'Paciente no encontrado'; end if;
  if coalesce(btrim(p_motivo), '') = '' then raise exception 'Elija el motivo del alta'; end if;
  if p_seguimiento and p_fecha_seg is null then raise exception 'Elija la fecha del seguimiento'; end if;

  select count(distinct (fecha, hora_inicio)), min(fecha), max(fecha) into v_ses, v_pri, v_ult
    from public.citas where paciente_id = p_paciente and estatus = 'REALIZADA';

  if p_cancelar_futuras then
    update public.citas set estatus = 'CANCELADA',
           historial = historial || jsonb_build_object('fecha', now(), 'nota', 'Cancelada por alta del paciente')
     where paciente_id = p_paciente and estatus = 'PROGRAMADA' and fecha >= coalesce(p_fecha, current_date);
    get diagnostics v_canc = row_count;
  end if;

  insert into public.altas (consultorio_id, paciente_id, fecha_alta, motivo, motivo_otro, estado_al_alta, sesiones, primera_sesion, ultima_sesion,
                            comentarios, recomendaciones, seguimiento, fecha_seguimiento, tipo_seguimiento, citas_canceladas)
  values (v_cons, p_paciente, coalesce(p_fecha, current_date), p_motivo, nullif(btrim(coalesce(p_motivo_otro, '')), ''), nullif(p_estado, ''), v_ses, v_pri, v_ult,
          nullif(p_comentarios, ''), nullif(p_recomendaciones, ''), coalesce(p_seguimiento, false),
          case when p_seguimiento then p_fecha_seg end, case when p_seguimiento then p_tipo_seg end, v_canc)
  returning id into v_id;

  update public.pacientes set estatus = 'ALTA' where id = p_paciente;
  insert into public.bitacora (consultorio_id, accion, tabla, registro_id, detalle)
  values (v_cons, 'ALTA_PACIENTE', 'altas', p_paciente::text, p_motivo || case when v_canc > 0 then ' · ' || v_canc || ' citas canceladas' else '' end);
  return v_id;
end; $$;

create or replace function public.reingresar_paciente(p_paciente uuid)
returns void language plpgsql security invoker as $$
declare v_cons uuid;
begin
  select consultorio_id into v_cons from public.pacientes where id = p_paciente;
  if v_cons is null then raise exception 'Paciente no encontrado'; end if;
  update public.pacientes set estatus = 'ACTIVO' where id = p_paciente;
  update public.altas set reingreso = current_date
   where id = (select id from public.altas where paciente_id = p_paciente order by fecha_alta desc, creado_en desc limit 1);
  insert into public.bitacora (consultorio_id, accion, tabla, registro_id, detalle)
  values (v_cons, 'REINGRESO', 'pacientes', p_paciente::text, 'Vuelve a ACTIVO');
end; $$;
