-- Identidad de cada consultorio: sale en pantallas, recibos, documentos y WhatsApp.
-- Los psicólogos independientes ven además la marca de la plataforma (Brújula Clínica);
-- el consultorio del dueño de la plataforma se ve solo con su propia marca.
alter table public.consultorios add column if not exists domicilio   text;
alter table public.consultorios add column if not exists telefono    text;
alter table public.consultorios add column if not exists responsable text;
alter table public.consultorios add column if not exists logo        text;   -- imagen pequeña (data URL) o ruta pública
alter table public.consultorios add column if not exists marca_plataforma boolean not null default true;

-- El consultorio de quien administra la plataforma no muestra la marca de la plataforma
update public.consultorios c set marca_plataforma = false
 where exists (select 1 from public.miembros m join public.plataforma_admins a on a.user_id = m.user_id
                where m.consultorio_id = c.id and m.rol = 'admin');

select 'Listo: datos del consultorio y marca' as resultado;
