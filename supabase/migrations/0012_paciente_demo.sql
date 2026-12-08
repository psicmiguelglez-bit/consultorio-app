-- Paciente de prueba: los psicólogos nuevos reciben un paciente ficticio (datos->>'demo' = 'true')
-- para conocer la plataforma. Esta función lo borra completo (pagos, citas, Ruta, notas e historial),
-- solo si de verdad es de prueba y quien lo pide es admin o su psicólogo.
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
  delete from public.pagos where paciente_id = p.id;
  delete from public.citas where paciente_id = p.id;
  delete from public.altas where paciente_id = p.id;
  delete from public.ruta_casos where paciente_id = p.id;
  delete from public.pacientes where id = p.id;
end $$;
revoke all on function public.borrar_paciente_demo(uuid) from public, anon;
grant execute on function public.borrar_paciente_demo(uuid) to authenticated;

select 'Listo: paciente de prueba' as resultado;
