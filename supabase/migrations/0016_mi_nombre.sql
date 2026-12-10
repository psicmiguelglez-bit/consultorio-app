-- ════════════════════════════════════════════════════════════════
-- SQL 17 · Cada miembro puede corregir su propio nombre
-- (el administrador ya podía cambiar el de los demás en Equipo y permisos).
-- Las notas ya firmadas conservan el nombre con que se firmaron (NOM-004).
-- Se puede ejecutar más de una vez.
-- ════════════════════════════════════════════════════════════════
create or replace function public.guardar_mi_nombre(p_nombre text)
returns void language plpgsql security definer set search_path = public as $$
declare n text := regexp_replace(btrim(coalesce(p_nombre, '')), '\s+', ' ', 'g');
begin
  if length(n) < 3 then raise exception 'Escriba su nombre completo'; end if;
  if length(n) > 120 then raise exception 'El nombre es demasiado largo'; end if;
  update public.miembros set nombre = n where user_id = auth.uid();
end $$;
revoke all on function public.guardar_mi_nombre(text) from public, anon;
grant execute on function public.guardar_mi_nombre(text) to authenticated;

-- El administrador de la plataforma corrige el nombre del psicólogo titular de un consultorio cliente
-- (los independientes son otro consultorio y no aparecen en su Equipo y permisos).
create or replace function public.plataforma_renombrar(p_consultorio uuid, p_nombre text)
returns void language plpgsql security definer set search_path = public as $$
declare n text := regexp_replace(btrim(coalesce(p_nombre, '')), '\s+', ' ', 'g'); uid uuid;
begin
  if not public.es_plataforma_admin() then raise exception 'Solo el administrador de la plataforma'; end if;
  if length(n) < 3 then raise exception 'Escriba el nombre completo'; end if;
  select m.user_id into uid from public.miembros m where m.consultorio_id = p_consultorio and m.rol = 'admin' order by m.creado_en limit 1;
  if uid is null then raise exception 'Ese consultorio no tiene titular'; end if;
  update public.miembros set nombre = n where user_id = uid and consultorio_id = p_consultorio;
end $$;
revoke all on function public.plataforma_renombrar(uuid, text) from public, anon;
grant execute on function public.plataforma_renombrar(uuid, text) to authenticated;
