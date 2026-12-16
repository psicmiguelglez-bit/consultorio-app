-- ════════════════════════════════════════════════════════════════
-- SQL 28 · Hoja de egreso (NOM-004): diagnóstico final, código CIE-11, resumen de evolución y pronóstico en las altas.
-- Solo agrega columnas; no cambia ni borra nada. Se puede ejecutar más de una vez.
-- ════════════════════════════════════════════════════════════════
alter table public.altas add column if not exists diagnostico_final text;
alter table public.altas add column if not exists codigo_cie11      text;
alter table public.altas add column if not exists resumen_evolucion text;
alter table public.altas add column if not exists pronostico        text;
notify pgrst, 'reload schema';
select column_name from information_schema.columns where table_schema = 'public' and table_name = 'altas' and column_name in ('diagnostico_final','codigo_cie11','resumen_evolucion','pronostico');
