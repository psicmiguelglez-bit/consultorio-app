-- ════════════════════════════════════════════════════════════════
-- SQL 19 · Buzón de sugerencias con estrellas de participación
-- Cada psicólogo envía ideas, errores u opiniones; ve solo las suyas y la respuesta.
-- El administrador de la plataforma las lee todas, responde y las califica.
-- Puntos: enviada 1 · útil/aceptada 3 · ya hecha en la plataforma 5 · repetida o descartada 1.
-- Se puede ejecutar más de una vez.
-- ════════════════════════════════════════════════════════════════
create table if not exists public.sugerencias (
  id uuid primary key default gen_random_uuid(),
  consultorio_id uuid not null references public.consultorios(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  autor text,
  tipo text not null default 'mejora' check (tipo in ('mejora', 'error', 'opinion')),
  pantalla text,
  texto text not null check (length(btrim(texto)) between 10 and 3000),
  estado text not null default 'nueva' check (estado in ('nueva', 'revisada', 'aceptada', 'hecha', 'descartada')),
  respuesta text,
  puntos int not null default 1,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists sugerencias_user_idx on public.sugerencias (user_id, creado_en desc);
create index if not exists sugerencias_estado_idx on public.sugerencias (estado, creado_en desc);
alter table public.sugerencias enable row level security;

-- Leer: cada quien las suyas; el administrador de la plataforma, todas. Nadie escribe directo: solo por las funciones.
drop policy if exists sugerencias_leer on public.sugerencias;
create policy sugerencias_leer on public.sugerencias for select to authenticated
  using (user_id = auth.uid() or public.es_plataforma_admin());
revoke insert, update, delete on public.sugerencias from anon, authenticated;
grant select on public.sugerencias to authenticated;

create or replace function public.enviar_sugerencia(p_tipo text, p_pantalla text, p_texto text)
returns uuid language plpgsql security definer set search_path = public as $$
declare m record; nuevo uuid; t text := btrim(coalesce(p_texto, ''));
begin
  select consultorio_id, nombre into m from public.miembros where user_id = auth.uid() and activo order by creado_en limit 1;
  if m.consultorio_id is null then raise exception 'Su usuario no está ligado a un consultorio'; end if;
  if length(t) < 10 then raise exception 'Escriba un poco más (al menos una frase)'; end if;
  if length(t) > 3000 then raise exception 'El texto es demasiado largo (máximo 3000 caracteres)'; end if;
  if (select count(*) from public.sugerencias where user_id = auth.uid() and creado_en > now() - interval '1 day') >= 15 then
    raise exception 'Ya envió 15 sugerencias hoy; mañana puede seguir';
  end if;
  insert into public.sugerencias (consultorio_id, user_id, autor, tipo, pantalla, texto)
  values (m.consultorio_id, auth.uid(), m.nombre,
          case when p_tipo in ('mejora', 'error', 'opinion') then p_tipo else 'mejora' end,
          left(nullif(btrim(coalesce(p_pantalla, '')), ''), 200), t)
  returning id into nuevo;
  return nuevo;
end $$;
revoke all on function public.enviar_sugerencia(text, text, text) from public, anon;
grant execute on function public.enviar_sugerencia(text, text, text) to authenticated;

create or replace function public.plataforma_calificar_sugerencia(p_id uuid, p_estado text, p_respuesta text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.es_plataforma_admin() then raise exception 'Solo el administrador de la plataforma'; end if;
  if p_estado not in ('nueva', 'revisada', 'aceptada', 'hecha', 'descartada') then raise exception 'Estado no válido'; end if;
  update public.sugerencias set
    estado = p_estado,
    respuesta = nullif(btrim(coalesce(p_respuesta, '')), ''),
    puntos = case p_estado when 'aceptada' then 3 when 'hecha' then 5 else 1 end,
    actualizado_en = now()
  where id = p_id;
  if not found then raise exception 'No se encontró la sugerencia'; end if;
end $$;
revoke all on function public.plataforma_calificar_sugerencia(uuid, text, text) from public, anon;
grant execute on function public.plataforma_calificar_sugerencia(uuid, text, text) to authenticated;

-- Tabla de participación (solo para el administrador de la plataforma): puntos por psicólogo
create or replace function public.plataforma_participacion()
returns table (user_id uuid, autor text, consultorio text, enviadas bigint, utiles bigint, puntos bigint, ultima timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not public.es_plataforma_admin() then raise exception 'Solo el administrador de la plataforma'; end if;
  return query
    select s.user_id, max(s.autor), max(c.nombre), count(*), count(*) filter (where s.estado in ('aceptada', 'hecha')),
           sum(s.puntos)::bigint, max(s.creado_en)
    from public.sugerencias s left join public.consultorios c on c.id = s.consultorio_id
    group by s.user_id order by sum(s.puntos) desc, max(s.creado_en) desc;
end $$;
revoke all on function public.plataforma_participacion() from public, anon;
grant execute on function public.plataforma_participacion() to authenticated;
