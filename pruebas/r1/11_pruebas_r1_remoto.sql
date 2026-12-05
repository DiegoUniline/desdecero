-- Variante remota de 10_pruebas_r1.sql (generada): notices → pruebas.log
select set_config('pruebas.log','',false);
-- Pruebas de R1 (cuaderno_ce) contra Postgres local con 00_stub_supabase.sql + migraciones 001–003.
-- Cada bloque imprime OK o falla con excepción (ON_ERROR_STOP=1).

-- Alta de dos alumnos: el trigger crea usuarios + perfil
insert into auth.users (id, email, raw_user_meta_data) values
 ('11111111-1111-1111-1111-111111111111', 'ana@ejemplo.com', '{"nombre":"Ana"}'), ('22222222-2222-2222-2222-222222222222', 'beto@ejemplo.com', '{}');
do $$ begin
  assert (select count(*) from public.usuarios) = 2, 'alta: usuarios';
  assert (select count(*) from public.perfiles_emprendedor) = 2, 'alta: perfiles';
  assert (select nombre from public.usuarios where id = '22222222-2222-2222-2222-222222222222') = 'beto', 'alta: nombre por correo';
  perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK alta automática de usuario y perfil', false);
end $$;

-- ── Como Ana ──
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', false);

-- QPS-5 y cálculo de pista
update perfiles_emprendedor set dinero_arriesgable = 30000, gasto_minimo_mensual = 12000;
do $$ begin assert (select meses_pista from perfiles_emprendedor) = 2.5, 'pista 2.5'; perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK meses de pista = 2.5', false); end $$;
update perfiles_emprendedor set gasto_minimo_mensual = 0, meses_pista = 99;
do $$ begin assert (select meses_pista from perfiles_emprendedor) is null, 'pista nula'; perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-5 gasto 0 → pista vacía (y no se puede escribir a mano)', false); end $$;

-- Tres Sí
insert into ideas (usuario_id, idea, lo_se_hacer, me_gusta, alguien_lo_paga) values
 (auth.uid(), 'Salsas', 'si','si','no_se'), (auth.uid(), 'Catering', 'si','no','si'),
 (auth.uid(), 'Clases', 'si','si','si'), (auth.uid(), 'Plantillas', 'si','si','no'), (auth.uid(), 'Pastelería', 'no','si','si');
do $$ begin
  assert (select resultado from ideas where idea='Salsas') = 'posible_punto_cero';
  assert (select resultado from ideas where idea='Catering') = 'chamba_que_cansa';
  assert (select resultado from ideas where idea='Clases') = 'punto_cero';
  assert (select resultado from ideas where idea='Plantillas') = 'pasatiempo';
  assert (select resultado from ideas where idea='Pastelería') = 'sueno_por_aprender';
  perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK resultado de Tres Sí (5 casos)', false);
end $$;

-- Proyecto desde idea, usuario objetivo, dolores (QPS-4)
insert into proyectos (usuario_id, idea_id, nombre, meta_confirman, meta_entrevistas)
  select auth.uid(), id, 'Salsas artesanales', 7, 12 from ideas where idea = 'Salsas';
insert into usuarios_objetivo (proyecto_id, grupo, elegido) select id, 'Fondas', true from proyectos;
insert into dolores (proyecto_id, usuario_objetivo_id, dolor, frecuencia, intensidad, puntos)
  select p.id, u.id, 'No saben a casera', 4, 4, 1 from proyectos p, usuarios_objetivo u;
do $$ begin assert (select puntos from dolores) = 16, 'puntos'; perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-4 puntos = 16 (calculado, ignora el valor enviado)', false); end $$;
update dolores set frecuencia = 3;
do $$ begin assert (select puntos from dolores) = 12; perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-4 recálculo al cambiar frecuencia', false); end $$;
do $$ begin
  begin update dolores set intensidad = 6; raise exception 'debió fallar';
  exception when check_violation then perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-4 intensidad 6 rechazada', false); end;
end $$;

-- Entrevista y confirmación (QPS-8)
insert into entrevistas (proyecto_id, usuario_objetivo_id, entrevistado, es_conocido) select p.id, u.id, 'Fonda La Güera', false from proyectos p, usuarios_objetivo u;
insert into entrevista_dolores (entrevista_id, dolor_id, confirmo) select e.id, d.id, true from entrevistas e, dolores d;
do $$ begin
  begin insert into entrevista_dolores (entrevista_id, dolor_id, confirmo) select e.id, d.id, false from entrevistas e, dolores d; raise exception 'debió fallar';
  exception when unique_violation then perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-8 mismo dolor dos veces rechazado', false); end;
end $$;

-- QPS-6 terminar sin checklist (permitido) + regla paso 1 sin proyecto
insert into avance_pasos (usuario_id, paso_id, estado) select auth.uid(), id, 'terminado' from pasos_metodo where numero = 1;
do $$ begin assert (select terminado_at from avance_pasos) is not null; perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-6 paso terminado sin checklist, fecha registrada', false); end $$;
do $$ begin
  begin insert into avance_pasos (usuario_id, paso_id, estado) select auth.uid(), id, 'en_progreso' from pasos_metodo where numero = 3; raise exception 'debió fallar';
  exception when check_violation then perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK paso 3 sin proyecto rechazado (D-018)', false); end;
end $$;
do $$ begin
  begin insert into avance_checklist (avance_paso_id, checklist_item_id, marcado)
          select a.id, c.id, true from avance_pasos a, checklist_items c join pasos_metodo p on p.id = c.paso_id where p.numero = 2 limit 1;
        raise exception 'debió fallar';
  exception when check_violation then perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK casilla de otro paso rechazada', false); end;
end $$;

-- QPS-2/3/9 no se borra: sin política DELETE
delete from dolores; delete from usuarios_objetivo; delete from proyectos;
do $$ begin assert (select count(*) from proyectos) = 1 and (select count(*) from dolores) = 1; perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-2/3/9 borrar no elimina (se archiva con activo=false)', false); end $$;
update proyectos set activo = false;
do $$ begin assert (select activo from proyectos) = false; perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-9 archivar proyecto', false); end $$;
update proyectos set activo = true;

-- QPS-10 archivar la idea no afecta al proyecto
update ideas set activo = false where idea = 'Salsas';
do $$ begin assert (select count(*) from proyectos where activo and idea_id is not null) = 1; perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-10 idea archivada, proyecto intacto', false); end $$;

-- QPS-12 alumno no edita contenido del libro
update pasos_metodo set titulo = 'hackeado' where numero = 1;
do $$ begin assert (select titulo from pasos_metodo where numero = 1) = 'Tú, el emprendedor'; perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-12 alumno no edita contenido', false); end $$;

-- ── Como Beto ──
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', false);
do $$ begin
  assert (select count(*) from proyectos) = 0 and (select count(*) from dolores) = 0 and (select count(*) from ideas) = 0
     and (select count(*) from entrevistas) = 0 and (select count(*) from perfiles_emprendedor) = 1 and (select count(*) from usuarios) = 1;
  perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-1 Beto no ve nada de Ana', false);
end $$;
update proyectos set nombre = 'robado';
do $$ begin
  begin insert into proyectos (usuario_id, nombre) values ('11111111-1111-1111-1111-111111111111', 'falso'); raise exception 'debió fallar';
  exception when insufficient_privilege then perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-1 Beto no puede crear a nombre de Ana', false); end;
end $$;
insert into proyectos (usuario_id, nombre) values (auth.uid(), 'Proyecto Beto');
-- QPS-7 dolor de otro proyecto: Beto intenta ligar su entrevista a un dolor de Ana (no lo ve, ni con id directo)
reset role;
do $$ declare beto_proy uuid; ana_uo uuid; begin
  select id into beto_proy from proyectos where nombre = 'Proyecto Beto';
  select id into ana_uo from usuarios_objetivo limit 1;
  begin insert into dolores (proyecto_id, usuario_objetivo_id, dolor) values (beto_proy, ana_uo, 'x'); raise exception 'debió fallar';
  exception when check_violation then perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-7 usuario objetivo de otro proyecto rechazado (aun sin RLS)', false); end;
end $$;
do $$ declare beto_proy uuid; begin
  select id into beto_proy from proyectos where nombre = 'Proyecto Beto';
  insert into usuarios_objetivo (proyecto_id, grupo) values (beto_proy, 'Grupo Beto');
  insert into entrevistas (proyecto_id, usuario_objetivo_id) select beto_proy, id from usuarios_objetivo where grupo = 'Grupo Beto';
  begin insert into entrevista_dolores (entrevista_id, dolor_id, confirmo)
          select e.id, d.id, true from entrevistas e, dolores d where e.proyecto_id = beto_proy and d.proyecto_id <> beto_proy;
        raise exception 'debió fallar';
  exception when check_violation then perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK QPS-7 entrevista confirma dolor de otro proyecto: rechazado', false); end;
end $$;

-- Admin Uniline sí edita contenido
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","app_metadata":{"rol":"admin_uniline"}}', false);
update pasos_metodo set idea_clave = idea_clave || '' where numero = 1;
do $$ begin assert (select updated_by from pasos_metodo where numero = 1) = '22222222-2222-2222-2222-222222222222'; perform set_config('pruebas.log', coalesce(current_setting('pruebas.log', true),'') || ' | OK Admin Uniline edita contenido (con auditoría)', false); end $$;
reset role;
select current_setting('pruebas.log') as pruebas, 'TODAS LAS PRUEBAS R1 PASARON' as resultado;
