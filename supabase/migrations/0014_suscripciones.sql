-- =====================================================================
-- 0014 · Suscripciones de la plataforma (Brújula Clínica)
-- Cobro por psicólogo: $300 al mes; pago anual = 10 meses (2 de regalo).
-- 7 días de prueba · aviso 7 días antes · 10 días de gracia · después,
-- SOLO LECTURA: pueden ver, imprimir y respaldar todo, pero no crear
-- pacientes, citas ni notas nuevas. Nunca se borra ni se oculta el expediente.
-- El Centro (marca_plataforma = false) queda de cortesía.
-- =====================================================================

-- ---------- Configuración general (precio y datos para pagar) ----------
create table if not exists public.plataforma_config (
  id               int primary key default 1 check (id = 1),
  precio_mensual   numeric(10,2) not null default 300,
  meses_anual      int not null default 10,      -- lo que se cobra por 12 meses
  dias_prueba      int not null default 7,
  dias_aviso       int not null default 7,
  dias_gracia      int not null default 10,
  datos_pago       text not null default '',     -- banco, CLABE, tarjeta para OXXO… (lo escribe el administrador)
  actualizado_en   timestamptz not null default now()
);
insert into public.plataforma_config (id) values (1) on conflict do nothing;
alter table public.plataforma_config enable row level security;
drop policy if exists pc_ver on public.plataforma_config;
create policy pc_ver on public.plataforma_config for select to authenticated using (true);
drop policy if exists pc_editar on public.plataforma_config;
create policy pc_editar on public.plataforma_config for update to authenticated
  using (public.es_plataforma_admin()) with check (public.es_plataforma_admin());

-- ---------- Suscripción de cada consultorio ----------
create table if not exists public.suscripciones (
  consultorio_id  uuid primary key references public.consultorios(id) on delete cascade,
  plan            text not null default 'prueba' check (plan in ('prueba', 'mensual', 'anual', 'cortesia')),
  vence           date,                          -- null = no vence (cortesía)
  pausada         boolean not null default false,-- el administrador la pone en solo lectura a mano
  notas           text,
  creado_en       timestamptz not null default now()
);
alter table public.suscripciones enable row level security;
drop policy if exists sus_ver on public.suscripciones;
create policy sus_ver on public.suscripciones for select to authenticated
  using (public.es_plataforma_admin() or public.es_miembro(consultorio_id));
drop policy if exists sus_admin on public.suscripciones;
create policy sus_admin on public.suscripciones for all to authenticated
  using (public.es_plataforma_admin()) with check (public.es_plataforma_admin());

-- ---------- Pagos recibidos de los clientes ----------
create table if not exists public.pagos_plataforma (
  id              uuid primary key default gen_random_uuid(),
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  fecha           date not null default current_date,
  monto           numeric(10,2) not null check (monto >= 0),
  metodo          text not null check (metodo in ('Transferencia', 'Depósito', 'OXXO', 'Efectivo', 'Otro')),
  plan            text not null check (plan in ('mensual', 'anual')),
  meses           int not null check (meses between 1 and 36),
  psicologos      int not null default 1,
  referencia      text,
  vence_antes     date,
  vence_despues   date,
  registrado_por  uuid default auth.uid(),
  creado_en       timestamptz not null default now()
);
alter table public.pagos_plataforma enable row level security;
drop policy if exists pp_ver on public.pagos_plataforma;
create policy pp_ver on public.pagos_plataforma for select to authenticated
  using (public.es_plataforma_admin() or public.es_admin(consultorio_id));
-- Solo se registran por la función registrar_pago_plataforma (no hay insert/update/delete directo)

-- ---------- Psicólogos que cuentan para el cobro (admin y psicólogo activos; recepción no paga) ----------
create or replace function public.psicologos_cobro(cid uuid)
returns int language sql stable security definer set search_path = public as $$
  select greatest(1, count(*))::int from public.miembros where consultorio_id = cid and activo and rol in ('admin', 'psicologo');
$$;

-- ---------- Estado de la suscripción ----------
-- cortesia · prueba · al_corriente · por_vencer · gracia · solo_lectura
create or replace function public.estado_suscripcion(cid uuid)
returns text language plpgsql stable security definer set search_path = public as $$
declare s public.suscripciones; k public.plataforma_config; centro boolean;
begin
  select coalesce(not c.marca_plataforma, false) into centro from public.consultorios c where c.id = cid;
  if centro then return 'cortesia'; end if;
  select * into s from public.suscripciones where consultorio_id = cid;
  if not found then return 'prueba'; end if;          -- sin registro: se trata como prueba (el trigger lo crea)
  if s.plan = 'cortesia' then return 'cortesia'; end if;
  if s.pausada then return 'solo_lectura'; end if;
  if s.vence is null then return 'al_corriente'; end if;
  select * into k from public.plataforma_config where id = 1;
  if current_date <= s.vence then
    if s.plan = 'prueba' then return 'prueba'; end if;
    if s.vence - current_date <= k.dias_aviso then return 'por_vencer'; end if;
    return 'al_corriente';
  end if;
  if current_date <= s.vence + k.dias_gracia then return 'gracia'; end if;
  return 'solo_lectura';
end; $$;

-- ---------- Lo que ve cada consultorio de su propia suscripción ----------
create or replace function public.mi_suscripcion(cid uuid)
returns json language plpgsql stable security definer set search_path = public as $$
declare s public.suscripciones; k public.plataforma_config; n int; est text;
begin
  if not (public.es_miembro(cid) or public.es_plataforma_admin()) then raise exception 'Sin acceso'; end if;
  select * into s from public.suscripciones where consultorio_id = cid;
  select * into k from public.plataforma_config where id = 1;
  n := public.psicologos_cobro(cid);
  est := public.estado_suscripcion(cid);
  return json_build_object(
    'estado', est, 'plan', coalesce(s.plan, 'prueba'), 'vence', s.vence,
    'dias', case when s.vence is null then null else s.vence - current_date end,
    'fin_gracia', case when s.vence is null then null else s.vence + k.dias_gracia end,
    'psicologos', n, 'precio_mensual', k.precio_mensual,
    'cuota_mensual', k.precio_mensual * n, 'cuota_anual', k.precio_mensual * k.meses_anual * n,
    'datos_pago', k.datos_pago);
end; $$;

-- ---------- Panel del administrador de la plataforma (solo números, nunca pacientes) ----------
create or replace function public.panel_plataforma()
returns table (consultorio_id uuid, nombre text, responsable text, correo text, plan text, vence date, estado text,
               psicologos int, recepcion int, pacientes_activos int, ultimo_acceso timestamptz,
               ultimo_pago date, total_pagado numeric, creado_en timestamptz)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.es_plataforma_admin() then raise exception 'Solo el administrador de la plataforma'; end if;
  return query
  select c.id, c.nombre,
    (select m.nombre from public.miembros m where m.consultorio_id = c.id and m.rol = 'admin' order by m.creado_en limit 1),
    (select u.email::text from public.miembros m join auth.users u on u.id = m.user_id where m.consultorio_id = c.id and m.rol = 'admin' order by m.creado_en limit 1),
    coalesce(s.plan, 'prueba'), s.vence, public.estado_suscripcion(c.id),
    public.psicologos_cobro(c.id),
    (select count(*)::int from public.miembros m where m.consultorio_id = c.id and m.activo and m.rol = 'recepcion'),
    (select count(*)::int from public.pacientes p where p.consultorio_id = c.id and p.estatus = 'ACTIVO'),
    (select max(u.last_sign_in_at) from public.miembros m join auth.users u on u.id = m.user_id where m.consultorio_id = c.id),
    (select max(g.fecha) from public.pagos_plataforma g where g.consultorio_id = c.id),
    (select coalesce(sum(g.monto), 0) from public.pagos_plataforma g where g.consultorio_id = c.id),
    c.creado_en
  from public.consultorios c left join public.suscripciones s on s.consultorio_id = c.id
  order by c.creado_en;
end; $$;

-- ---------- Registrar un pago y recorrer el vencimiento ----------
-- Si paga antes de vencer o dentro de la gracia, se suma a su fecha (no pierde días ni se le regalan);
-- si ya estaba en solo lectura, cuenta desde hoy.
create or replace function public.registrar_pago_plataforma(
  p_consultorio uuid, p_plan text, p_meses int, p_monto numeric, p_metodo text,
  p_fecha date default current_date, p_referencia text default null)
returns json language plpgsql security definer set search_path = public as $$
declare s public.suscripciones; k public.plataforma_config; base date; nuevo date; n int;
begin
  if not public.es_plataforma_admin() then raise exception 'Solo el administrador de la plataforma'; end if;
  if p_plan not in ('mensual', 'anual') then raise exception 'Plan no válido'; end if;
  select * into k from public.plataforma_config where id = 1;
  insert into public.suscripciones (consultorio_id) values (p_consultorio) on conflict do nothing;
  select * into s from public.suscripciones where consultorio_id = p_consultorio for update;
  if s.plan in ('prueba', 'cortesia') then base := greatest(current_date, coalesce(s.vence, current_date));
  elsif s.vence is null or current_date > s.vence + k.dias_gracia then base := current_date;
  else base := s.vence; end if;
  nuevo := (base + make_interval(months => p_meses))::date;
  n := public.psicologos_cobro(p_consultorio);
  insert into public.pagos_plataforma (consultorio_id, fecha, monto, metodo, plan, meses, psicologos, referencia, vence_antes, vence_despues)
  values (p_consultorio, coalesce(p_fecha, current_date), p_monto, p_metodo, p_plan, p_meses, n, nullif(btrim(p_referencia), ''), s.vence, nuevo);
  update public.suscripciones set plan = p_plan, vence = nuevo, pausada = false where consultorio_id = p_consultorio;
  return json_build_object('ok', true, 'vence', nuevo, 'estado', public.estado_suscripcion(p_consultorio));
end; $$;

-- ---------- Toda cuenta nueva empieza con 7 días de prueba ----------
create or replace function public.suscripcion_inicial()
returns trigger language plpgsql security definer set search_path = public as $$
declare d int;
begin
  select dias_prueba into d from public.plataforma_config where id = 1;
  insert into public.suscripciones (consultorio_id, plan, vence)
  values (new.id, case when new.marca_plataforma then 'prueba' else 'cortesia' end,
          case when new.marca_plataforma then current_date + coalesce(d, 7) else null end)
  on conflict do nothing;
  return new;
end; $$;
drop trigger if exists suscripcion_inicial on public.consultorios;
create trigger suscripcion_inicial after insert on public.consultorios for each row execute function public.suscripcion_inicial();

-- Consultorios que ya existen: el Centro queda de cortesía; los demás reciben sus 7 días de prueba desde hoy
insert into public.suscripciones (consultorio_id, plan, vence)
select c.id, case when c.marca_plataforma then 'prueba' else 'cortesia' end,
       case when c.marca_plataforma then current_date + 7 else null end
from public.consultorios c
on conflict do nothing;

-- ---------- Solo lectura: no se crean pacientes, citas ni notas nuevas ----------
create or replace function public.exigir_suscripcion()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.estado_suscripcion(new.consultorio_id) = 'solo_lectura' then
    raise exception 'Su suscripción está vencida: la plataforma está en modo solo lectura. Puede consultar, imprimir y respaldar todo; para registrar pacientes, citas o notas nuevas, realice su pago.'
      using errcode = 'P0001';
  end if;
  return new;
end; $$;
do $$
declare t text;
begin
  foreach t in array array['pacientes', 'citas', 'notas_sesion'] loop
    execute format('drop trigger if exists exigir_suscripcion on public.%I', t);
    execute format('create trigger exigir_suscripcion before insert on public.%I for each row execute function public.exigir_suscripcion()', t);
  end loop;
end $$;

grant execute on function public.psicologos_cobro(uuid), public.estado_suscripcion(uuid), public.mi_suscripcion(uuid),
  public.panel_plataforma(), public.registrar_pago_plataforma(uuid, text, int, numeric, text, date, text) to authenticated;
revoke execute on function public.panel_plataforma(), public.registrar_pago_plataforma(uuid, text, int, numeric, text, date, text) from anon;

select 'Listo: suscripciones de la plataforma' as resultado,
       (select count(*) from public.suscripciones) as consultorios,
       (select count(*) from public.suscripciones where plan = 'cortesia') as de_cortesia;
