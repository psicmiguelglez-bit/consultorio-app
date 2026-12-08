-- 14 · Expediente clínico conforme a la NOM-004-SSA3-2012
-- · Notas de sesión fijas: no se modifican ni se borran; las correcciones van como adendas.
-- · Cada nota, adenda y referencia guarda nombre completo de quien la elabora, su cédula (opcional) y fecha y hora.
-- · Historial clínico con versiones: se guarda cómo estaba antes de cada sesión de edición; no se borra.
-- · No se borra un paciente que tenga expediente clínico (conservación mínima de 5 años); sí puede darse de baja.
-- · Notas de referencia / interconsulta.
-- · Cédula profesional opcional de cada psicólogo.
-- El paciente de prueba (datos->>'demo' = 'true') sí se puede borrar completo.

-- 1 · Cédula profesional (opcional)
alter table public.miembros add column if not exists cedula text;

create or replace function public.guardar_mi_cedula(p_cedula text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.miembros set cedula = nullif(btrim(coalesce(p_cedula, '')), '') where user_id = auth.uid();
end $$;
revoke all on function public.guardar_mi_cedula(text) from public, anon;
grant execute on function public.guardar_mi_cedula(text) to authenticated;

-- 2 · Autor (nombre y cédula al momento de escribir) en notas
alter table public.notas_sesion add column if not exists autor text;
alter table public.notas_sesion add column if not exists autor_cedula text;

create or replace function public.poner_autor()
returns trigger language plpgsql security definer set search_path = public as $$
declare m record;
begin
  select nombre, cedula into m from public.miembros
   where user_id = auth.uid() and consultorio_id = new.consultorio_id limit 1;
  if new.autor is null or btrim(new.autor) = '' then new.autor := m.nombre; end if;
  if new.autor_cedula is null then new.autor_cedula := m.cedula; end if;
  return new;
end $$;

drop trigger if exists notas_autor on public.notas_sesion;
create trigger notas_autor before insert on public.notas_sesion for each row execute function public.poner_autor();

-- 3 · Registros fijos: no se modifican ni se borran (salvo al borrar el paciente de prueba)
create or replace function public.registro_fijo()
returns trigger language plpgsql as $$
begin
  if current_setting('app.borrando_demo', true) = '1' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  raise exception 'Este registro del expediente clínico no se puede modificar ni borrar (NOM-004). Si necesita corregirlo, agregue una adenda.';
end $$;

drop policy if exists notas_editar on public.notas_sesion;
drop trigger if exists notas_fijas on public.notas_sesion;
create trigger notas_fijas before update or delete on public.notas_sesion for each row execute function public.registro_fijo();

-- 4 · Adendas a las notas
create table if not exists public.notas_adendas (
  id              uuid primary key default gen_random_uuid(),
  nota_id         uuid not null references public.notas_sesion(id) on delete cascade,
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  paciente_id     uuid not null references public.pacientes(id) on delete cascade,
  texto           text not null check (btrim(texto) <> ''),
  autor           text,
  autor_cedula    text,
  creado_por      uuid default auth.uid(),
  creado_en       timestamptz not null default now()
);
create index if not exists notas_adendas_nota_idx on public.notas_adendas (nota_id);
alter table public.notas_adendas enable row level security;
drop policy if exists adendas_ver on public.notas_adendas;
drop policy if exists adendas_agregar on public.notas_adendas;
create policy adendas_ver on public.notas_adendas for select to authenticated using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
create policy adendas_agregar on public.notas_adendas for insert to authenticated with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
drop trigger if exists adendas_autor on public.notas_adendas;
create trigger adendas_autor before insert on public.notas_adendas for each row execute function public.poner_autor();
drop trigger if exists adendas_fijas on public.notas_adendas;
create trigger adendas_fijas before update or delete on public.notas_adendas for each row execute function public.registro_fijo();

-- 5 · Notas de referencia / interconsulta
create table if not exists public.referencias (
  id                  uuid primary key default gen_random_uuid(),
  consultorio_id      uuid not null references public.consultorios(id) on delete cascade,
  paciente_id         uuid not null references public.pacientes(id) on delete cascade,
  tipo                text not null default 'REFERENCIA' check (tipo in ('REFERENCIA', 'INTERCONSULTA')),
  fecha               date not null default current_date,
  dirigido_a          text,          -- profesional o institución
  especialidad        text,          -- psiquiatría, neurología, pediatría…
  urgencia            text not null default 'Ordinaria' check (urgencia in ('Ordinaria', 'Preferente', 'Urgente')),
  motivo              text not null check (btrim(motivo) <> ''),
  resumen             text,          -- resumen clínico / estado actual
  impresion           text,          -- impresión diagnóstica
  pruebas             text,          -- estudios y pruebas realizadas
  solicitud           text,          -- qué se solicita al receptor
  autor               text,
  autor_cedula        text,
  creado_por          uuid default auth.uid(),
  creado_en           timestamptz not null default now()
);
create index if not exists referencias_paciente_idx on public.referencias (paciente_id);
alter table public.referencias enable row level security;
drop policy if exists referencias_ver on public.referencias;
drop policy if exists referencias_agregar on public.referencias;
create policy referencias_ver on public.referencias for select to authenticated using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
create policy referencias_agregar on public.referencias for insert to authenticated with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
drop trigger if exists referencias_autor on public.referencias;
create trigger referencias_autor before insert on public.referencias for each row execute function public.poner_autor();
drop trigger if exists referencias_fijas on public.referencias;
create trigger referencias_fijas before update or delete on public.referencias for each row execute function public.registro_fijo();

-- 6 · Historial clínico con versiones (no se borra)
create table if not exists public.historial_versiones (
  id              bigserial primary key,
  paciente_id     uuid not null references public.pacientes(id) on delete cascade,
  consultorio_id  uuid not null references public.consultorios(id) on delete cascade,
  datos           jsonb,
  checklist       jsonb,
  guardado_por    uuid default auth.uid(),
  autor           text,
  guardado_en     timestamptz not null default now()
);
create index if not exists historial_versiones_pac_idx on public.historial_versiones (paciente_id, guardado_en desc);
alter table public.historial_versiones enable row level security;
drop policy if exists hv_ver on public.historial_versiones;
create policy hv_ver on public.historial_versiones for select to authenticated using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));

create or replace function public.historial_version()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    if current_setting('app.borrando_demo', true) = '1' then return old; end if;
    raise exception 'El historial clínico no se puede borrar (NOM-004: conservación mínima de 5 años).';
  end if;
  -- Una versión por sesión de edición: guarda cómo estaba antes, si nadie lo guardó en los últimos 30 minutos
  if old.datos is distinct from new.datos or old.checklist is distinct from new.checklist then
    if not exists (select 1 from public.historial_versiones v
                    where v.paciente_id = old.paciente_id and v.guardado_por = auth.uid()
                      and v.guardado_en > now() - interval '30 minutes') then
      insert into public.historial_versiones (paciente_id, consultorio_id, datos, checklist, guardado_por, autor)
      values (old.paciente_id, old.consultorio_id, old.datos, old.checklist, auth.uid(),
              (select nombre from public.miembros where user_id = auth.uid() and consultorio_id = old.consultorio_id limit 1));
    end if;
  end if;
  return new;
end $$;
drop trigger if exists historial_versionar on public.historial_clinico;
create trigger historial_versionar before update or delete on public.historial_clinico for each row execute function public.historial_version();

drop policy if exists hc_todo on public.historial_clinico;
drop policy if exists hc_ver on public.historial_clinico;
drop policy if exists hc_agregar on public.historial_clinico;
drop policy if exists hc_editar on public.historial_clinico;
create policy hc_ver on public.historial_clinico for select to authenticated using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
create policy hc_agregar on public.historial_clinico for insert to authenticated with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
create policy hc_editar on public.historial_clinico for update to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id)) with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));

-- 7 · Altas (nota de egreso): se consultan, crean y actualizan, pero no se borran
drop policy if exists altas_todo on public.altas;
drop policy if exists altas_ver on public.altas;
drop policy if exists altas_agregar on public.altas;
drop policy if exists altas_editar on public.altas;
create policy altas_ver on public.altas for select to authenticated using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
create policy altas_agregar on public.altas for insert to authenticated with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));
create policy altas_editar on public.altas for update to authenticated
  using (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id)) with check (public.es_miembro(consultorio_id) and public.ve_clinico(paciente_id));

-- 8 · No se borra un paciente con expediente clínico
create or replace function public.conservar_expediente()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if current_setting('app.borrando_demo', true) = '1' or coalesce(old.datos->>'demo', '') = 'true' then return old; end if;
  if exists (select 1 from public.notas_sesion where paciente_id = old.id)
     or exists (select 1 from public.historial_clinico where paciente_id = old.id)
     or exists (select 1 from public.altas where paciente_id = old.id)
     or exists (select 1 from public.referencias where paciente_id = old.id)
     or exists (select 1 from public.ruta_casos where paciente_id = old.id) then
    raise exception 'Este paciente tiene expediente clínico: por la NOM-004 se conserva al menos 5 años. Puede darlo de baja en lugar de borrarlo.';
  end if;
  return old;
end $$;
drop trigger if exists pacientes_conservar on public.pacientes;
create trigger pacientes_conservar before delete on public.pacientes for each row execute function public.conservar_expediente();

-- 9 · Bitácora: solo se agregan registros (nadie la modifica ni la borra)
drop trigger if exists bitacora_fija on public.bitacora;
create trigger bitacora_fija before update or delete on public.bitacora for each row execute function public.registro_fijo();

-- 10 · Borrar el paciente de prueba: ahora avisa a los candados que es de prueba
create or replace function public.borrar_paciente_demo(p_paciente uuid)
returns void language plpgsql security definer set search_path = public as $$
declare p record;
begin
  select id, consultorio_id, psicologo_id, datos into p from public.pacientes where id = p_paciente;
  if p.id is null then raise exception 'No existe el paciente'; end if;
  if coalesce(p.datos->>'demo', '') <> 'true' then raise exception 'Solo se puede borrar así un paciente de prueba'; end if;
  if not public.es_miembro(p.consultorio_id) or not (public.es_admin(p.consultorio_id) or p.psicologo_id = auth.uid()) then
    raise exception 'Sin permiso para borrar este paciente';
  end if;
  perform set_config('app.borrando_demo', '1', true);
  delete from public.pagos where paciente_id = p.id;
  delete from public.citas where paciente_id = p.id;
  delete from public.altas where paciente_id = p.id;
  delete from public.ruta_casos where paciente_id = p.id;
  delete from public.pacientes where id = p.id;
  perform set_config('app.borrando_demo', '0', true);
end $$;
revoke all on function public.borrar_paciente_demo(uuid) from public, anon;
grant execute on function public.borrar_paciente_demo(uuid) to authenticated;

select 'Listo: expediente conforme a la NOM-004 (notas fijas, adendas, referencias, versiones y conservación)' as resultado;
