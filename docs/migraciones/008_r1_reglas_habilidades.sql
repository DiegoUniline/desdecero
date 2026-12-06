-- Migración 008_r1_reglas_habilidades · aditiva · D-044
-- Reglas de la tabla habilidades (007): nivel 1–5, sin duplicados, auditoría, RLS (cada alumno solo lo suyo, sin borrar)
-- y paso de lo ya escrito en perfiles_emprendedor.habilidades_tecnicas/personales a la lista (un renglón = una habilidad).
-- Las columnas de texto NO se borran: quedan como respaldo.

alter table public.habilidades
  add constraint ck_habilidades_nivel check (nivel is null or nivel between 1 and 5),
  add constraint ck_habilidades_texto check (length(trim(habilidad)) > 0);

-- La misma habilidad activa no se repite en la misma columna (QPS-8: Enter dos veces no duplica).
create unique index if not exists ux_habilidades_activa
  on public.habilidades (usuario_id, tipo, lower(trim(habilidad))) where activo;

create trigger tr_habilidades_auditar before insert or update on public.habilidades
  for each row execute function public.auditar_fila();

-- RLS: el alumno ve, agrega y cambia solo sus habilidades. Sin DELETE: se archiva (activo=false).
create policy habilidades_select on public.habilidades for select to authenticated
  using (usuario_id = (select auth.uid()));
create policy habilidades_insert on public.habilidades for insert to authenticated
  with check (usuario_id = (select auth.uid()));
create policy habilidades_update on public.habilidades for update to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
revoke all on public.habilidades from anon;

-- Lo ya escrito pasa a la lista: cada renglón no vacío es una habilidad (sin calificar).
insert into public.habilidades (usuario_id, tipo, habilidad, created_by)
select distinct on (p.usuario_id, x.tipo, lower(trim(x.linea)))
       p.usuario_id, x.tipo, trim(x.linea), p.usuario_id
from public.perfiles_emprendedor p
cross join lateral (
  select 'tecnica' as tipo, l as linea from regexp_split_to_table(coalesce(p.habilidades_tecnicas, ''), E'\n') l
  union all
  select 'personal', l from regexp_split_to_table(coalesce(p.habilidades_personales, ''), E'\n') l
) x
where trim(x.linea) <> ''
on conflict do nothing;

-- REVERSA (solo con CONFIRMO): drop policy habilidades_select/insert/update on public.habilidades;
--   drop trigger tr_habilidades_auditar on public.habilidades; drop index ux_habilidades_activa;
--   alter table public.habilidades drop constraint ck_habilidades_nivel, drop constraint ck_habilidades_texto;
