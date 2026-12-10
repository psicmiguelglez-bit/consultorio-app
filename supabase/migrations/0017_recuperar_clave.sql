-- ════════════════════════════════════════════════════════════════
-- SQL 18 · Contraseña temporal cuando alguien olvida la suya
-- (camino que no depende del correo).
--   • El administrador de un consultorio puede generarla para las personas de su equipo.
--   • El administrador de la plataforma puede generarla para el titular de un consultorio cliente.
-- La persona entra con la temporal y la plataforma le pide cambiarla en ese momento.
-- Nadie ve la contraseña nueva que la persona elige. Queda registro en la bitácora.
-- Se puede ejecutar más de una vez.
-- ════════════════════════════════════════════════════════════════

create or replace function public.clave_temporal_(p_user uuid)
returns text language plpgsql security definer set search_path = public, extensions, auth as $$
declare t text := 'BRU-' || upper(substr(encode(gen_random_bytes(8), 'hex'), 1, 6)) || '-' || lpad((floor(random() * 90) + 10)::int::text, 2, '0');
begin
  update auth.users
     set encrypted_password = crypt(t, gen_salt('bf')),
         raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('cambiar_clave', true),
         updated_at = now()
   where id = p_user;
  if not found then raise exception 'No se encontró la cuenta'; end if;
  return t;
end $$;
revoke all on function public.clave_temporal_(uuid) from public, anon, authenticated;

-- Administrador del consultorio → una persona de su equipo
create or replace function public.restablecer_clave_miembro(p_user uuid)
returns text language plpgsql security definer set search_path = public as $$
declare cid uuid; t text;
begin
  if p_user = auth.uid() then raise exception 'Para cambiar su propia contraseña use «¿Olvidó su contraseña?» o Mi cuenta'; end if;
  select m.consultorio_id into cid from public.miembros m
   where m.user_id = p_user
     and exists (select 1 from public.miembros a where a.user_id = auth.uid() and a.consultorio_id = m.consultorio_id and a.rol = 'admin' and a.activo)
   limit 1;
  if cid is null then raise exception 'Solo el administrador del consultorio puede hacerlo, y solo para su equipo'; end if;
  if exists (select 1 from public.plataforma_admins pa where pa.user_id = p_user) then raise exception 'Esa cuenta no se puede restablecer desde aquí'; end if;
  t := public.clave_temporal_(p_user);
  insert into public.bitacora (consultorio_id, user_id, accion, tabla, registro_id, detalle)
  values (cid, auth.uid(), 'CLAVE_TEMPORAL', 'miembros', p_user::text, 'Se generó una contraseña temporal');
  return t;
end $$;
revoke all on function public.restablecer_clave_miembro(uuid) from public, anon;
grant execute on function public.restablecer_clave_miembro(uuid) to authenticated;

-- Administrador de la plataforma → titular de un consultorio cliente
create or replace function public.plataforma_restablecer_clave(p_consultorio uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid; nom text; t text;
begin
  if not public.es_plataforma_admin() then raise exception 'Solo el administrador de la plataforma'; end if;
  select m.user_id, m.nombre into uid, nom from public.miembros m
   where m.consultorio_id = p_consultorio and m.rol = 'admin' order by m.creado_en limit 1;
  if uid is null then raise exception 'Ese consultorio no tiene titular'; end if;
  if uid = auth.uid() then raise exception 'Para su propia cuenta use «¿Olvidó su contraseña?»'; end if;
  t := public.clave_temporal_(uid);
  insert into public.bitacora (consultorio_id, user_id, accion, tabla, registro_id, detalle)
  values (p_consultorio, auth.uid(), 'CLAVE_TEMPORAL', 'miembros', uid::text, 'Contraseña temporal generada por la plataforma');
  return jsonb_build_object('clave', t, 'nombre', nom, 'correo', (select email from auth.users where id = uid));
end $$;
revoke all on function public.plataforma_restablecer_clave(uuid) from public, anon;
grant execute on function public.plataforma_restablecer_clave(uuid) to authenticated;

-- Al cambiar su contraseña, la persona quita la marca (la plataforma lo hace con updateUser;
-- esta función queda por si se necesita desde SQL).
create or replace function public.clave_cambiada()
returns void language sql security definer set search_path = public, auth as $$
  update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) - 'cambiar_clave' where id = auth.uid();
$$;
grant execute on function public.clave_cambiada() to authenticated;
