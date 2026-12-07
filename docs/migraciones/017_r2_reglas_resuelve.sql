-- Migración 017_r2_reglas_resuelve · aditiva · R2 (pasos 6–8) · reglas aprobadas D-059 (R.4 de docs/bocetos/r2-mundo-propuesto.md)
-- Textos no vacíos, sin duplicados, precio > 0, meta escrita antes del primer ofrecimiento y congelada después,
-- 1 o 2 dolores por prueba del mismo proyecto, vueltas consecutivas (solo si la anterior tiene decisión y no fue
-- «detenerte»), auditoría y RLS (cada alumno solo lo suyo; sin DELETE: se archiva con activo=false).
-- 🧭 Criterio: el primer ofrecimiento también exige precio de prueba (se ofrece «a un precio», p. 72) — porque sin precio
--    no hay compromiso que medir.

-- ─────────────────────────────────────────────────────────────
-- 1. Valores válidos
-- ─────────────────────────────────────────────────────────────
alter table public.proyectos
  add constraint ck_proyectos_limite_vueltas check (limite_vueltas is null or limite_vueltas between 1 and 20);
alter table public.cruces_dolor_habilidad
  add constraint ck_cruces_como check (como_lo_resuelve is null or length(trim(como_lo_resuelve)) > 0);
alter table public.no_hare
  add constraint ck_no_hare_texto check (length(trim(texto)) > 0);
alter table public.pruebas
  add constraint ck_pruebas_numero check (numero >= 1),
  add constraint ck_pruebas_precio check (precio_prueba is null or precio_prueba > 0),            -- R.4-1 «lo gratis no valida nada»
  add constraint ck_pruebas_meta_cuanto check (meta_cuanto is null or meta_cuanto > 0),
  add constraint ck_pruebas_primera_sin_pieza check (numero > 1 or pieza_cambiada is null);
alter table public.prueba_alcance
  add constraint ck_prueba_alcance_texto check (length(trim(texto)) > 0);
alter table public.ofrecimientos
  add constraint ck_ofrecimientos_nombre check (length(trim(nombre)) > 0),
  add constraint ck_ofrecimientos_monto check (monto is null or monto > 0);

-- ─────────────────────────────────────────────────────────────
-- 2. Sin duplicados
-- ─────────────────────────────────────────────────────────────
create unique index if not exists ux_pruebas_numero on public.pruebas (proyecto_id, numero);
create unique index if not exists ux_cruces_activo on public.cruces_dolor_habilidad (dolor_id, habilidad_id) where activo;
create unique index if not exists ux_no_hare_activo on public.no_hare (proyecto_id, lower(trim(texto))) where activo;
create unique index if not exists ux_prueba_dolores_activo on public.prueba_dolores (prueba_id, dolor_id) where activo;
create unique index if not exists ux_prueba_alcance_activo on public.prueba_alcance (prueba_id, tipo, lower(trim(texto))) where activo;

-- ─────────────────────────────────────────────────────────────
-- 3. Ayudantes de RLS (solo responden si el id es del propio alumno)
-- ─────────────────────────────────────────────────────────────
create or replace function public.es_mi_prueba(p_prueba uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.pruebas t join public.proyectos p on p.id = t.proyecto_id
                 where t.id = p_prueba and p.usuario_id = (select auth.uid()))
$$;
create or replace function public.es_mi_dolor(p_dolor uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.dolores d join public.proyectos p on p.id = d.proyecto_id
                 where d.id = p_dolor and p.usuario_id = (select auth.uid()))
$$;
revoke execute on function public.es_mi_prueba(uuid), public.es_mi_dolor(uuid) from public, anon;
grant execute on function public.es_mi_prueba(uuid), public.es_mi_dolor(uuid) to authenticated;

-- ─────────────────────────────────────────────────────────────
-- 4. Reglas que cruzan filas
-- ─────────────────────────────────────────────────────────────
create or replace function public.validar_r2() returns trigger
language plpgsql security definer set search_path = '' as $$
declare a uuid; b uuid; n int; prev record; t record;
begin
  if tg_table_name = 'cruces_dolor_habilidad' then
    -- La habilidad es del mismo alumno dueño del proyecto del dolor
    select p.usuario_id into a from public.dolores d join public.proyectos p on p.id = d.proyecto_id where d.id = new.dolor_id;
    select usuario_id into b from public.habilidades where id = new.habilidad_id;
    if a is distinct from b then
      raise exception 'La habilidad es de otro alumno' using errcode = '23514';
    end if;

  elsif tg_table_name = 'prueba_dolores' then
    -- R.4-3: el dolor es del mismo proyecto y una prueba resuelve 1 o 2 dolores
    select proyecto_id into a from public.pruebas where id = new.prueba_id;
    select proyecto_id into b from public.dolores where id = new.dolor_id;
    if a is distinct from b then
      raise exception 'El dolor pertenece a otro proyecto' using errcode = '23514';
    end if;
    if new.activo and (select count(*) from public.prueba_dolores
                        where prueba_id = new.prueba_id and activo and id <> new.id) >= 2 then
      raise exception 'Una prueba resuelve como máximo 2 dolores' using errcode = '23514';
    end if;

  elsif tg_table_name = 'ofrecimientos' then
    -- R.4-2: la meta (y el precio) se escriben antes del primer ofrecimiento
    select * into t from public.pruebas where id = new.prueba_id;
    if t.meta_que_mide is null or length(trim(t.meta_que_mide)) = 0 or t.meta_cuanto is null or t.meta_fecha is null then
      raise exception 'Escribe tu meta (qué mides, cuánto y fecha) antes de registrar a quién se lo ofreciste' using errcode = '23514';
    end if;
    if t.precio_prueba is null then
      raise exception 'Escribe el precio de prueba antes de registrar a quién se lo ofreciste' using errcode = '23514';
    end if;
    if tg_op = 'UPDATE' and new.prueba_id is distinct from old.prueba_id then
      raise exception 'Un ofrecimiento no se cambia de prueba' using errcode = '23514';
    end if;

  elsif tg_table_name = 'pruebas' then
    if tg_op = 'INSERT' then
      new.meta_escrita_el := null;                                         -- solo lo pone el primer ofrecimiento
      new.decision := null;                                                -- una vuelta nueva empieza sin decisión
      select coalesce(max(numero), 0) into n from public.pruebas where proyecto_id = new.proyecto_id;
      if new.numero <> n + 1 then
        raise exception 'La vuelta nueva debe ser la número %', n + 1 using errcode = '23514';
      end if;
      if new.numero > 1 then                                               -- R.4-5
        select decision into prev from public.pruebas where proyecto_id = new.proyecto_id and numero = new.numero - 1;
        if prev.decision is null then
          raise exception 'Decide la vuelta anterior antes de abrir una nueva' using errcode = '23514';
        elsif prev.decision = 'detenerte' then
          raise exception 'Decidiste detenerte: no se abren más vueltas en este proyecto' using errcode = '23514';
        end if;
        if new.pieza_cambiada is null or new.por_que is null or length(trim(new.por_que)) = 0 then
          raise exception 'En una vuelta nueva elige UNA pieza que cambia y escribe por qué' using errcode = '23514';
        end if;
      end if;
    else
      if new.proyecto_id is distinct from old.proyecto_id or new.numero is distinct from old.numero then
        raise exception 'La vuelta no cambia de proyecto ni de número' using errcode = '23514';
      end if;
      if new.numero > 1 and (new.pieza_cambiada is null or new.por_que is null or length(trim(new.por_que)) = 0) then
        raise exception 'En una vuelta nueva elige UNA pieza que cambia y escribe por qué' using errcode = '23514';
      end if;
      -- meta_escrita_el: solo pasa de vacío a fecha cuando ya hay ofrecimientos; después no cambia
      if old.meta_escrita_el is not null then
        new.meta_escrita_el := old.meta_escrita_el;
        if new.meta_que_mide is distinct from old.meta_que_mide or new.meta_cuanto is distinct from old.meta_cuanto
           or new.meta_fecha is distinct from old.meta_fecha then
          raise exception 'Tu meta quedó escrita el %: ya no se cambia', to_char(old.meta_escrita_el, 'DD/MM/YYYY') using errcode = '23514';
        end if;
      elsif new.meta_escrita_el is not null
            and not exists (select 1 from public.ofrecimientos where prueba_id = new.id) then
        new.meta_escrita_el := null;
      end if;
      -- La decisión no cambia si ya se abrió la vuelta siguiente
      if new.decision is distinct from old.decision
         and exists (select 1 from public.pruebas where proyecto_id = new.proyecto_id and numero = new.numero + 1) then
        raise exception 'Ya abriste la vuelta siguiente: la decisión de esta vuelta no cambia' using errcode = '23514';
      end if;
    end if;
  end if;
  return new;
end $$;

-- Congela la meta al registrar el primer ofrecimiento (R.4-2)
create or replace function public.congelar_meta_prueba() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.pruebas set meta_escrita_el = now() where id = new.prueba_id and meta_escrita_el is null;
  return null;
end $$;

create trigger tr_cruces_validar before insert or update on public.cruces_dolor_habilidad
  for each row execute function public.validar_r2();
create trigger tr_prueba_dolores_validar before insert or update on public.prueba_dolores
  for each row execute function public.validar_r2();
create trigger tr_ofrecimientos_validar before insert or update on public.ofrecimientos
  for each row execute function public.validar_r2();
create trigger tr_pruebas_validar before insert or update on public.pruebas
  for each row execute function public.validar_r2();
create trigger tr_ofrecimientos_congelar_meta after insert on public.ofrecimientos
  for each row execute function public.congelar_meta_prueba();

revoke execute on function public.validar_r2(), public.congelar_meta_prueba() from public, anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- 5. Auditoría (created_by / updated_by)
-- ─────────────────────────────────────────────────────────────
do $$
declare t text;
begin
  foreach t in array array['cruces_dolor_habilidad','propuestas_valor','no_hare','pruebas','prueba_dolores',
                           'prueba_alcance','ofrecimientos'] loop
    execute format('create trigger tr_%1$s_auditar before insert or update on public.%1$I
                    for each row execute function public.auditar_fila()', t);
  end loop;
end $$;

-- ─────────────────────────────────────────────────────────────
-- 6. RLS (R.4-11): cada alumno solo lo suyo; sin DELETE
-- ─────────────────────────────────────────────────────────────
do $$
declare t text;
begin
  foreach t in array array['propuestas_valor','no_hare','pruebas'] loop
    execute format('create policy %1$s_select on public.%1$I for select to authenticated using (public.es_mi_proyecto(proyecto_id))', t);
    execute format('create policy %1$s_insert on public.%1$I for insert to authenticated with check (public.es_mi_proyecto(proyecto_id))', t);
    execute format('create policy %1$s_update on public.%1$I for update to authenticated
                    using (public.es_mi_proyecto(proyecto_id)) with check (public.es_mi_proyecto(proyecto_id))', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
  foreach t in array array['prueba_dolores','prueba_alcance','ofrecimientos'] loop
    execute format('create policy %1$s_select on public.%1$I for select to authenticated using (public.es_mi_prueba(prueba_id))', t);
    execute format('create policy %1$s_insert on public.%1$I for insert to authenticated with check (public.es_mi_prueba(prueba_id))', t);
    execute format('create policy %1$s_update on public.%1$I for update to authenticated
                    using (public.es_mi_prueba(prueba_id)) with check (public.es_mi_prueba(prueba_id))', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

create policy cruces_dolor_habilidad_select on public.cruces_dolor_habilidad for select to authenticated
  using (public.es_mi_dolor(dolor_id));
create policy cruces_dolor_habilidad_insert on public.cruces_dolor_habilidad for insert to authenticated
  with check (public.es_mi_dolor(dolor_id));
create policy cruces_dolor_habilidad_update on public.cruces_dolor_habilidad for update to authenticated
  using (public.es_mi_dolor(dolor_id)) with check (public.es_mi_dolor(dolor_id));
revoke all on public.cruces_dolor_habilidad from anon;

-- REVERSA (solo con CONFIRMO): drop policy …_select/_insert/_update de las 7 tablas; drop trigger tr_*_validar,
--   tr_ofrecimientos_congelar_meta, tr_*_auditar; drop function validar_r2, congelar_meta_prueba, es_mi_prueba, es_mi_dolor;
--   drop index ux_pruebas_numero, ux_cruces_activo, ux_no_hare_activo, ux_prueba_dolores_activo, ux_prueba_alcance_activo;
--   alter table … drop constraint ck_* de esta migración.
