-- =====================================================================
-- Ejecutar UNA sola vez, después de crear su usuario en
-- Authentication → Users → Add user (con «Auto Confirm User» marcado).
-- Cambie SU_CORREO por el correo con el que creó el usuario.
-- =====================================================================
with nuevo as (
  insert into public.consultorios (nombre) values ('Centro Psicológico Aquí y Ahora A.C.')
  returning id
)
insert into public.miembros (user_id, consultorio_id, rol, nombre)
select u.id, nuevo.id, 'admin', 'Mtro. Miguel Ángel González Ruiz'
from auth.users u, nuevo
where u.email = lower('SU_CORREO');

-- Comprobar (debe salir una fila con su nombre):
select m.nombre, m.rol, c.nombre as consultorio from public.miembros m join public.consultorios c on c.id = m.consultorio_id;
