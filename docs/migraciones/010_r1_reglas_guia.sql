-- Migración 010_r1_reglas_guia · aditiva · D-043
-- Reglas de guia_pasos (009): contenido editorial del libro. Todos los alumnos leen; solo Admin Uniline escribe (igual que pasos_metodo).

alter table public.guia_pasos
  add constraint ck_guia_orden check (orden >= 0),
  add constraint ck_guia_pagina check (pagina between 1 and 200),
  add constraint ck_guia_texto check (length(trim(texto)) > 0);
alter table public.pasos_metodo
  add constraint ck_pasos_paginas check (pagina_inicio is null or pagina_fin is null or pagina_inicio <= pagina_fin);

create unique index if not exists ux_guia_pasos_renglon on public.guia_pasos (paso_id, seccion, orden) where activo;

create trigger tr_guia_pasos_auditar before insert or update on public.guia_pasos
  for each row execute function public.auditar_fila();

create policy guia_pasos_select on public.guia_pasos for select to authenticated using (true);
create policy guia_pasos_insert on public.guia_pasos for insert to authenticated with check (public.es_admin_uniline());
create policy guia_pasos_update on public.guia_pasos for update to authenticated
  using (public.es_admin_uniline()) with check (public.es_admin_uniline());
revoke all on public.guia_pasos from anon;

-- REVERSA (solo con CONFIRMO): drop policy guia_pasos_select/insert/update on public.guia_pasos;
--   drop trigger tr_guia_pasos_auditar on public.guia_pasos; drop index ux_guia_pasos_renglon;
--   alter table public.guia_pasos drop constraint ck_guia_orden, drop constraint ck_guia_pagina, drop constraint ck_guia_texto;
--   alter table public.pasos_metodo drop constraint ck_pasos_paginas;
