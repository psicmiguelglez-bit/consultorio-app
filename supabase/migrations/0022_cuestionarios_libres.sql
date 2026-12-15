-- ════════════════════════════════════════════════════════════════
-- SQL 24 · Cuestionarios de uso libre en línea para todos los consultorios de Brújula Clínica
--
-- · pruebas_enlaces.global = true: link que ven y pueden mandar TODOS los consultorios
--   (solo instrumentos de uso libre; el programa no guarda nada, el resultado llega a la plataforma).
-- · Los links globales los da de alta el Centro (SQL 24b, con el /exec del programa «Brújula · Cuestionarios libres»).
-- · Cada consultorio solo ve los envíos y resultados de SUS pacientes (igual que antes).
-- Se puede ejecutar más de una vez.
-- ════════════════════════════════════════════════════════════════

alter table public.pruebas_enlaces add column if not exists global boolean not null default false;

-- Ver: los links del propio consultorio + los globales activos
drop policy if exists pe_ver on public.pruebas_enlaces;
create policy pe_ver on public.pruebas_enlaces for select to authenticated
  using (public.es_miembro(consultorio_id) or (global and activo));

-- Enviar: cualquier consultorio, a sus pacientes, con un link suyo o uno global activo
drop policy if exists pv_crear on public.pruebas_envios;
create policy pv_crear on public.pruebas_envios for insert to authenticated
  with check (public.es_miembro(consultorio_id) and public.ve_paciente(paciente_id)
              and exists (select 1 from public.pacientes p where p.id = paciente_id and p.consultorio_id = pruebas_envios.consultorio_id)
              and exists (select 1 from public.pruebas_enlaces l where l.id = enlace_id and l.activo
                          and (l.consultorio_id = pruebas_envios.consultorio_id or l.global)));

-- Al abrir el link corto: también dice si el link es global (entonces no se manda el nombre del paciente al programa)
create or replace function public.prueba_abrir(p_token text)
returns json language plpgsql security definer set search_path = public as $$
declare e public.pruebas_envios; l record; pac record;
begin
  select * into e from public.pruebas_envios where token = p_token;
  if not found or e.estado = 'CANCELADO' then return json_build_object('ok', false, 'msg', 'Este enlace no existe o fue cancelado. Pida uno nuevo a su psicólogo(a).'); end if;
  select x.url, x.global into l from public.pruebas_enlaces x where x.id = e.enlace_id and x.activo;
  if l.url is null then return json_build_object('ok', false, 'msg', 'Este cuestionario ya no está disponible. Pida un enlace nuevo a su psicólogo(a).'); end if;
  select codigo, nombre_completo into pac from public.pacientes where id = e.paciente_id;
  if e.estado = 'ENVIADO' then update public.pruebas_envios set estado = 'ABIERTO', abierto_en = now(), actualizado_en = now() where id = e.id; end if;
  return json_build_object('ok', true, 'url', l.url, 'id', pac.codigo, 'nombre', case when l.global then '' else pac.nombre_completo end,
                           'informante', e.informante, 'contestado', e.estado = 'CONTESTADO', 'global', l.global);
end $$;
revoke all on function public.prueba_abrir(text) from public;
grant execute on function public.prueba_abrir(text) to anon, authenticated;

select 'Listo: cuestionarios libres para todos los consultorios' as resultado;
