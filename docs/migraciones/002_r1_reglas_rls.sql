-- Migración 002_r1_reglas_rls · aditiva (sin DROP) · R1 cuaderno_ce
-- Reglas que el cerebro no genera: RLS, cálculos, integridad entre tablas, auditoría y alta automática.
-- Origen: D-018, D-019, D-029 (13 «qué pasa si»), D-031 (dueño = alumno), D-033.
-- Requiere: 001_r1_cuaderno_ce.sql aplicada. Postgres 15+ (Supabase).

begin;

-- ─────────────────────────────────────────────────────────────
-- 1. Helpers (security definer, search_path fijo)
-- ─────────────────────────────────────────────────────────────

-- Admin Uniline: rol en app_metadata del JWT (lo asigna solo el backend con service_role).
-- 🧭 Hasta R4 no existen tablas de roles; en R4 se sustituye por permisos configurables (D-005).
create or replace function public.es_admin_uniline() returns boolean
language sql stable security invoker set search_path = '' as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'rol') = 'admin_uniline', false)
$$;

create or replace function public.es_mi_proyecto(p_proyecto uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.proyectos p
                 where p.id = p_proyecto and p.usuario_id = (select auth.uid()))
$$;

create or replace function public.es_mi_avance(p_avance uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.avance_pasos a
                 where a.id = p_avance and a.usuario_id = (select auth.uid()))
$$;

revoke execute on function public.es_mi_proyecto(uuid), public.es_mi_avance(uuid) from public, anon;
grant execute on function public.es_mi_proyecto(uuid), public.es_mi_avance(uuid), public.es_admin_uniline() to authenticated;

-- ─────────────────────────────────────────────────────────────
-- 2. Usuarios ligados a Supabase Auth + alta automática
-- ─────────────────────────────────────────────────────────────
alter table public.usuarios
  add constraint fk_usuarios_auth foreign key (id) references auth.users(id);

create or replace function public.alta_usuario_nuevo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.usuarios (id, nombre, created_by)
  values (new.id,
          coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1), 'Alumno'),
          new.id)
  on conflict (id) do nothing;
  insert into public.perfiles_emprendedor (usuario_id, created_by)
  values (new.id, new.id)
  on conflict (usuario_id) do nothing;
  return new;
end $$;

create trigger tr_auth_alta_usuario
  after insert on auth.users
  for each row execute function public.alta_usuario_nuevo();

-- ─────────────────────────────────────────────────────────────
-- 3. Auditoría: created_by / updated_at / updated_by
-- ─────────────────────────────────────────────────────────────
create or replace function public.auditar_fila() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.created_by := coalesce((select auth.uid()), new.created_by);
  else
    new.created_at := old.created_at;
    new.created_by := old.created_by;
    new.updated_at := now();
    new.updated_by := (select auth.uid());
  end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['usuarios','perfiles_emprendedor','ideas','proyectos','usuarios_objetivo','dolores',
    'entrevistas','entrevista_dolores','competidores','criterios_comparacion','calificaciones_competencia',
    'pasos_metodo','ejemplos_paso','checklist_items','avance_pasos','avance_checklist']
  loop
    execute format('create trigger tr_%1$s_auditar before insert or update on public.%1$I
                    for each row execute function public.auditar_fila()', t);
  end loop;
end $$;

-- ─────────────────────────────────────────────────────────────
-- 4. Cálculos en BD (D-012): el cliente no puede escribirlos
-- ─────────────────────────────────────────────────────────────
-- QPS-5: gasto mínimo vacío o 0 → meses_pista nulo
create or replace function public.calc_meses_pista() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.meses_pista := case when coalesce(new.gasto_minimo_mensual, 0) > 0 and new.dinero_arriesgable is not null
                          then round(new.dinero_arriesgable / new.gasto_minimo_mensual, 1) end;
  return new;
end $$;
create trigger tr_perfiles_meses_pista before insert or update on public.perfiles_emprendedor
  for each row execute function public.calc_meses_pista();

-- QPS-4: puntos = frecuencia × intensidad, valores 1–5
alter table public.dolores
  add constraint ck_dolores_frecuencia check (frecuencia between 1 and 5),
  add constraint ck_dolores_intensidad check (intensidad between 1 and 5);

create or replace function public.calc_puntos_dolor() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.puntos := case when new.frecuencia is not null and new.intensidad is not null
                     then new.frecuencia * new.intensidad end;
  return new;
end $$;
create trigger tr_dolores_puntos before insert or update on public.dolores
  for each row execute function public.calc_puntos_dolor();

-- Tres Sí (libro p.12): resultado calculado
create or replace function public.calc_resultado_idea() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare t boolean := new.lo_se_hacer = 'si';
        p boolean := new.me_gusta = 'si';
        m text := new.alguien_lo_paga;
begin
  new.resultado := case
    when new.lo_se_hacer is null or new.me_gusta is null or m is null then null
    when t and p and m = 'si'    then 'punto_cero'
    when t and p and m = 'no_se' then 'posible_punto_cero'
    when t and p                 then 'pasatiempo'
    when t and m = 'si'          then 'chamba_que_cansa'
    when p and m = 'si'          then 'sueno_por_aprender'
    else 'sin_resultado' end;
  return new;
end $$;
create trigger tr_ideas_resultado before insert or update on public.ideas
  for each row execute function public.calc_resultado_idea();

-- Otros valores válidos
alter table public.usuarios_objetivo add constraint ck_uo_edad check (persona_edad is null or persona_edad between 0 and 120);
alter table public.proyectos
  add constraint ck_proy_meta_confirman check (meta_confirman is null or meta_confirman >= 0),
  add constraint ck_proy_meta_entrevistas check (meta_entrevistas is null or meta_entrevistas >= 0),
  add constraint ck_proy_meta_coherente check (meta_confirman is null or meta_entrevistas is null or meta_confirman <= meta_entrevistas);
alter table public.pasos_metodo add constraint ck_pasos_numero check (numero between 1 and 12);

-- ─────────────────────────────────────────────────────────────
-- 5. Integridad entre tablas (QPS-7, QPS-8 y relacionados)
-- ─────────────────────────────────────────────────────────────
create unique index if not exists ux_entrevista_dolores_par on public.entrevista_dolores (entrevista_id, dolor_id);           -- QPS-8
create unique index if not exists ux_calificaciones_par on public.calificaciones_competencia (criterio_id, competidor_id);
create unique index if not exists ux_avance_pasos_clave on public.avance_pasos (usuario_id, proyecto_id, paso_id) nulls not distinct;
create unique index if not exists ux_avance_checklist_par on public.avance_checklist (avance_paso_id, checklist_item_id);

create or replace function public.validar_mismo_proyecto() returns trigger
language plpgsql security definer set search_path = '' as $$
declare a uuid; b uuid;
begin
  if tg_table_name in ('dolores', 'entrevistas') then
    select proyecto_id into a from public.usuarios_objetivo where id = new.usuario_objetivo_id;
    if a is distinct from new.proyecto_id then
      raise exception 'El usuario objetivo pertenece a otro proyecto' using errcode = '23514';
    end if;
  elsif tg_table_name = 'entrevista_dolores' then                                                                      -- QPS-7
    select proyecto_id into a from public.entrevistas where id = new.entrevista_id;
    select proyecto_id into b from public.dolores where id = new.dolor_id;
    if a is distinct from b then
      raise exception 'El dolor pertenece a otro proyecto' using errcode = '23514';
    end if;
  elsif tg_table_name = 'calificaciones_competencia' then
    select proyecto_id into a from public.criterios_comparacion where id = new.criterio_id;
    select proyecto_id into b from public.competidores where id = new.competidor_id;
    if a is distinct from b then
      raise exception 'El criterio y el competidor son de proyectos distintos' using errcode = '23514';
    end if;
  elsif tg_table_name = 'avance_checklist' then
    select paso_id into a from public.avance_pasos where id = new.avance_paso_id;
    select paso_id into b from public.checklist_items where id = new.checklist_item_id;
    if a is distinct from b then
      raise exception 'La casilla es de otro paso' using errcode = '23514';
    end if;
  end if;
  return new;
end $$;

create trigger tr_dolores_mismo_proyecto before insert or update on public.dolores
  for each row execute function public.validar_mismo_proyecto();
create trigger tr_entrevistas_mismo_proyecto before insert or update on public.entrevistas
  for each row execute function public.validar_mismo_proyecto();
create trigger tr_entrevista_dolores_mismo_proyecto before insert or update on public.entrevista_dolores
  for each row execute function public.validar_mismo_proyecto();
create trigger tr_calificaciones_mismo_proyecto before insert or update on public.calificaciones_competencia
  for each row execute function public.validar_mismo_proyecto();
create trigger tr_avance_checklist_mismo_paso before insert or update on public.avance_checklist
  for each row execute function public.validar_mismo_proyecto();

-- Idea y proyecto del mismo alumno; paso 1 sin proyecto, pasos 2–12 con proyecto (D-018)
create or replace function public.validar_dueno_alumno() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if tg_table_name = 'proyectos' then
    if new.idea_id is not null and not exists
       (select 1 from public.ideas where id = new.idea_id and usuario_id = new.usuario_id) then
      raise exception 'La idea no es de este alumno' using errcode = '23514';
    end if;
  elsif tg_table_name = 'avance_pasos' then
    select numero into n from public.pasos_metodo where id = new.paso_id;
    if n = 1 and new.proyecto_id is not null then
      raise exception 'El paso 1 es del alumno, no de un proyecto' using errcode = '23514';
    elsif n > 1 and new.proyecto_id is null then
      raise exception 'Los pasos 2 a 12 pertenecen a un proyecto' using errcode = '23514';
    end if;
    if new.proyecto_id is not null and not exists
       (select 1 from public.proyectos where id = new.proyecto_id and usuario_id = new.usuario_id) then
      raise exception 'El proyecto no es de este alumno' using errcode = '23514';
    end if;
    new.terminado_at := case when new.estado = 'terminado' then coalesce(new.terminado_at, now()) end;
  end if;
  return new;
end $$;

create trigger tr_proyectos_dueno before insert or update on public.proyectos
  for each row execute function public.validar_dueno_alumno();
create trigger tr_avance_pasos_dueno before insert or update on public.avance_pasos
  for each row execute function public.validar_dueno_alumno();

-- ─────────────────────────────────────────────────────────────
-- 6. RLS (D-029: hasta R4 el alumno ve y edita solo lo suyo)
--    Sin políticas DELETE: nada se borra desde el cliente; se archiva con activo=false (QPS-2, 3, 9, 10)
-- ─────────────────────────────────────────────────────────────
-- usuarios: cada quien su fila (QPS-1)
create policy usuarios_select on public.usuarios for select to authenticated using (id = (select auth.uid()));
create policy usuarios_update on public.usuarios for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Tablas con usuario_id directo
do $$
declare t text;
begin
  foreach t in array array['perfiles_emprendedor','ideas','proyectos','avance_pasos'] loop
    execute format('create policy %1$s_select on public.%1$I for select to authenticated using (usuario_id = (select auth.uid()))', t);
    execute format('create policy %1$s_insert on public.%1$I for insert to authenticated with check (usuario_id = (select auth.uid()))', t);
    execute format('create policy %1$s_update on public.%1$I for update to authenticated
                    using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Tablas hijas de proyecto
do $$
declare t text;
begin
  foreach t in array array['usuarios_objetivo','dolores','entrevistas','competidores','criterios_comparacion'] loop
    execute format('create policy %1$s_select on public.%1$I for select to authenticated using (public.es_mi_proyecto(proyecto_id))', t);
    execute format('create policy %1$s_insert on public.%1$I for insert to authenticated with check (public.es_mi_proyecto(proyecto_id))', t);
    execute format('create policy %1$s_update on public.%1$I for update to authenticated
                    using (public.es_mi_proyecto(proyecto_id)) with check (public.es_mi_proyecto(proyecto_id))', t);
  end loop;
end $$;

-- Nietas
create policy entrevista_dolores_all_select on public.entrevista_dolores for select to authenticated
  using (exists (select 1 from public.entrevistas e where e.id = entrevista_id and public.es_mi_proyecto(e.proyecto_id)));
create policy entrevista_dolores_insert on public.entrevista_dolores for insert to authenticated
  with check (exists (select 1 from public.entrevistas e where e.id = entrevista_id and public.es_mi_proyecto(e.proyecto_id)));
create policy entrevista_dolores_update on public.entrevista_dolores for update to authenticated
  using (exists (select 1 from public.entrevistas e where e.id = entrevista_id and public.es_mi_proyecto(e.proyecto_id)))
  with check (exists (select 1 from public.entrevistas e where e.id = entrevista_id and public.es_mi_proyecto(e.proyecto_id)));

create policy calificaciones_select on public.calificaciones_competencia for select to authenticated
  using (exists (select 1 from public.criterios_comparacion c where c.id = criterio_id and public.es_mi_proyecto(c.proyecto_id)));
create policy calificaciones_insert on public.calificaciones_competencia for insert to authenticated
  with check (exists (select 1 from public.criterios_comparacion c where c.id = criterio_id and public.es_mi_proyecto(c.proyecto_id)));
create policy calificaciones_update on public.calificaciones_competencia for update to authenticated
  using (exists (select 1 from public.criterios_comparacion c where c.id = criterio_id and public.es_mi_proyecto(c.proyecto_id)))
  with check (exists (select 1 from public.criterios_comparacion c where c.id = criterio_id and public.es_mi_proyecto(c.proyecto_id)));

create policy avance_checklist_select on public.avance_checklist for select to authenticated using (public.es_mi_avance(avance_paso_id));
create policy avance_checklist_insert on public.avance_checklist for insert to authenticated with check (public.es_mi_avance(avance_paso_id));
create policy avance_checklist_update on public.avance_checklist for update to authenticated
  using (public.es_mi_avance(avance_paso_id)) with check (public.es_mi_avance(avance_paso_id));

-- Contenido del libro: lectura para cualquier sesión; escritura solo Admin Uniline (QPS-12)
do $$
declare t text;
begin
  foreach t in array array['pasos_metodo','ejemplos_paso','checklist_items'] loop
    execute format('create policy %1$s_select on public.%1$I for select to authenticated using (true)', t);
    execute format('create policy %1$s_insert on public.%1$I for insert to authenticated with check (public.es_admin_uniline())', t);
    execute format('create policy %1$s_update on public.%1$I for update to authenticated
                    using (public.es_admin_uniline()) with check (public.es_admin_uniline())', t);
  end loop;
end $$;

-- Índices para las búsquedas de RLS y listas
create index if not exists ix_proyectos_usuario_activo on public.proyectos (usuario_id, activo);
create index if not exists ix_ideas_usuario on public.ideas (usuario_id);
create index if not exists ix_avance_pasos_proyecto on public.avance_pasos (proyecto_id);

commit;

-- ─────────────────────────────────────────────────────────────
-- QPS-6 (terminar sin checklist) y QPS-11 (último guardado por campo): pantalla / guardado por campo.
-- QPS-13 (licencia vencida = solo lectura): se agrega en R4.
-- REVERSA (destructiva: solo con CONFIRMO del dueño):
--   drop trigger tr_auth_alta_usuario on auth.users;
--   drop policy ... (todas las *_select/_insert/_update de este archivo);
--   drop trigger tr_* de este archivo; drop function public.es_admin_uniline, es_mi_proyecto, es_mi_avance,
--   alta_usuario_nuevo, auditar_fila, calc_meses_pista, calc_puntos_dolor, calc_resultado_idea,
--   validar_mismo_proyecto, validar_dueno_alumno;
--   alter table ... drop constraint ck_* / fk_usuarios_auth; drop index ux_*/ix_* creados aquí.
