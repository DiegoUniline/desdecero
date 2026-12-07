-- Migración 015_r1_reglas_medible · aditiva · OT-17 (D-050: todo medible, fácil y sin texto perdido)
-- Reglas de evidencias_pasion, amenazas_oportunidades y dolores.afirmacion (014): textos no vacíos, sin duplicados,
-- auditoría y RLS (cada alumno solo lo suyo; las del proyecto, solo de sus proyectos; sin borrar: se archiva).
-- Lo ya escrito pasa a filas: perfiles_emprendedor.pasion → evidencias; proyectos.amenazas/oportunidades_competencia → filas.
-- proyectos.dolores_afirmaciones NO se reparte entre dolores: no dice a cuál corresponde cada una (la app lo muestra como
-- «Lo que tenías escrito»). Las columnas de texto NO se borran: quedan como respaldo.

alter table public.evidencias_pasion
  add constraint ck_evidencias_pasion_texto check (length(trim(evidencia)) > 0);
alter table public.amenazas_oportunidades
  add constraint ck_amenazas_oportunidades_texto check (length(trim(texto)) > 0);
alter table public.dolores
  add constraint ck_dolores_afirmacion check (afirmacion is null or length(trim(afirmacion)) > 0);

create unique index if not exists ux_evidencias_pasion_activa
  on public.evidencias_pasion (usuario_id, lower(trim(evidencia))) where activo;
create unique index if not exists ux_amenazas_oportunidades_activa
  on public.amenazas_oportunidades (proyecto_id, tipo, lower(trim(texto))) where activo;

create trigger tr_evidencias_pasion_auditar before insert or update on public.evidencias_pasion
  for each row execute function public.auditar_fila();
create trigger tr_amenazas_oportunidades_auditar before insert or update on public.amenazas_oportunidades
  for each row execute function public.auditar_fila();

create policy evidencias_pasion_select on public.evidencias_pasion for select to authenticated
  using (usuario_id = (select auth.uid()));
create policy evidencias_pasion_insert on public.evidencias_pasion for insert to authenticated
  with check (usuario_id = (select auth.uid()));
create policy evidencias_pasion_update on public.evidencias_pasion for update to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
revoke all on public.evidencias_pasion from anon;

create policy amenazas_oportunidades_select on public.amenazas_oportunidades for select to authenticated
  using (public.es_mi_proyecto(proyecto_id));
create policy amenazas_oportunidades_insert on public.amenazas_oportunidades for insert to authenticated
  with check (public.es_mi_proyecto(proyecto_id));
create policy amenazas_oportunidades_update on public.amenazas_oportunidades for update to authenticated
  using (public.es_mi_proyecto(proyecto_id)) with check (public.es_mi_proyecto(proyecto_id));
revoke all on public.amenazas_oportunidades from anon;

-- Lo ya escrito pasa a filas: cada renglón no vacío es una fila.
insert into public.evidencias_pasion (usuario_id, evidencia, created_by)
select distinct on (p.usuario_id, lower(trim(l))) p.usuario_id, trim(l), p.usuario_id
from public.perfiles_emprendedor p
cross join lateral regexp_split_to_table(coalesce(p.pasion, ''), E'\n') l
where trim(l) <> ''
on conflict do nothing;

insert into public.amenazas_oportunidades (proyecto_id, tipo, texto, created_by)
select distinct on (pr.id, x.tipo, lower(trim(x.linea))) pr.id, x.tipo, trim(x.linea), pr.usuario_id
from public.proyectos pr
cross join lateral (
  select 'amenaza' as tipo, l as linea from regexp_split_to_table(coalesce(pr.amenazas_competencia, ''), E'\n') l
  union all select 'oportunidad', l from regexp_split_to_table(coalesce(pr.oportunidades_competencia, ''), E'\n') l
) x
where trim(x.linea) <> ''
on conflict do nothing;

-- REVERSA (solo con CONFIRMO): drop policy evidencias_pasion_select/insert/update, amenazas_oportunidades_select/insert/update;
--   drop trigger tr_evidencias_pasion_auditar, tr_amenazas_oportunidades_auditar;
--   drop index ux_evidencias_pasion_activa, ux_amenazas_oportunidades_activa;
--   alter table … drop constraint ck_evidencias_pasion_texto / ck_amenazas_oportunidades_texto / ck_dolores_afirmacion.
