-- Migración 013_r1_reglas_foda_personas · aditiva · OT-16
-- Reglas de foda_personal y respuestas_personas (012): textos no vacíos, sin duplicados, auditoría y RLS
-- (cada alumno solo lo suyo, sin borrar: se archiva con activo=false).
-- Lo ya escrito en perfiles_emprendedor.fortalezas/debilidades/oportunidades/amenazas pasa a frases (un renglón = una frase).
-- para_que_me_buscan NO se mueve: no dice qué persona lo respondió (criterio OT-16); la app lo muestra como «Lo que tenías escrito».
-- Las columnas de texto NO se borran: quedan como respaldo.

alter table public.foda_personal
  add constraint ck_foda_personal_frase check (length(trim(frase)) > 0);
alter table public.respuestas_personas
  add constraint ck_respuestas_personas_respuesta check (length(trim(respuesta)) > 0);

-- La misma frase activa no se repite en el mismo cuadrante (Enter dos veces no duplica).
create unique index if not exists ux_foda_personal_activa
  on public.foda_personal (usuario_id, cuadrante, lower(trim(frase))) where activo;
-- Una respuesta activa por persona del libro (p. 25: alguien que trabajó contigo, un familiar y un amigo).
create unique index if not exists ux_respuestas_personas_activa
  on public.respuestas_personas (usuario_id, relacion) where activo;

create trigger tr_foda_personal_auditar before insert or update on public.foda_personal
  for each row execute function public.auditar_fila();
create trigger tr_respuestas_personas_auditar before insert or update on public.respuestas_personas
  for each row execute function public.auditar_fila();

create policy foda_personal_select on public.foda_personal for select to authenticated
  using (usuario_id = (select auth.uid()));
create policy foda_personal_insert on public.foda_personal for insert to authenticated
  with check (usuario_id = (select auth.uid()));
create policy foda_personal_update on public.foda_personal for update to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
revoke all on public.foda_personal from anon;

create policy respuestas_personas_select on public.respuestas_personas for select to authenticated
  using (usuario_id = (select auth.uid()));
create policy respuestas_personas_insert on public.respuestas_personas for insert to authenticated
  with check (usuario_id = (select auth.uid()));
create policy respuestas_personas_update on public.respuestas_personas for update to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
revoke all on public.respuestas_personas from anon;

-- FODA ya escrito pasa a frases: cada renglón no vacío es una frase de su cuadrante.
insert into public.foda_personal (usuario_id, cuadrante, frase, created_by)
select distinct on (p.usuario_id, x.cuadrante, lower(trim(x.linea)))
       p.usuario_id, x.cuadrante, trim(x.linea), p.usuario_id
from public.perfiles_emprendedor p
cross join lateral (
  select 'fortaleza' as cuadrante, l as linea from regexp_split_to_table(coalesce(p.fortalezas, ''), E'\n') l
  union all select 'debilidad', l from regexp_split_to_table(coalesce(p.debilidades, ''), E'\n') l
  union all select 'oportunidad', l from regexp_split_to_table(coalesce(p.oportunidades, ''), E'\n') l
  union all select 'amenaza', l from regexp_split_to_table(coalesce(p.amenazas, ''), E'\n') l
) x
where trim(x.linea) <> ''
on conflict do nothing;

-- REVERSA (solo con CONFIRMO): drop policy foda_personal_select/insert/update, respuestas_personas_select/insert/update;
--   drop trigger tr_foda_personal_auditar, tr_respuestas_personas_auditar; drop index ux_foda_personal_activa, ux_respuestas_personas_activa;
--   alter table … drop constraint ck_foda_personal_frase / ck_respuestas_personas_respuesta.
