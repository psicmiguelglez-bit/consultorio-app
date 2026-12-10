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
