-- Variante remota (generada) de pruebas/r2/70_pruebas_resuelve.sql · termina con excepción para deshacer todo · notices → pruebas.log
begin;
select set_config('pruebas.log','',false);
insert into auth.users (id, email, raw_user_meta_data) values
 ('a2000000-0000-4000-8000-0000000000a1', 'ana-r2@prueba.desdecero.test', '{"nombre":"Ana"}'), ('a2000000-0000-4000-8000-0000000000b2', 'beto-r2@prueba.desdecero.test', '{}');
insert into public.proyectos (usuario_id, nombre) values ('a2000000-0000-4000-8000-0000000000a1', 'Salsas artesanales'), ('a2000000-0000-4000-8000-0000000000b2', 'Proyecto Beto');
insert into public.usuarios_objetivo (proyecto_id, grupo, elegido) select id, 'Fondas', true from public.proyectos where usuario_id = 'a2000000-0000-4000-8000-0000000000a1';
insert into public.dolores (proyecto_id, usuario_objetivo_id, dolor) select u.proyecto_id, u.id, 'No saben a casera'
  from public.usuarios_objetivo u join public.proyectos p on p.id = u.proyecto_id where p.usuario_id = 'a2000000-0000-4000-8000-0000000000a1';
-- Pruebas de 016 + 017 (R2 · pasos 6–8: Resuelve). Requiere R1 completo (001–015 + 10_pruebas_r1 + 59_prep + 60).
-- Preparación (como dueño de la BD): Ana tiene 3 dolores en su proyecto y una habilidad; Beto una habilidad.
reset role;
insert into public.dolores (proyecto_id, usuario_objetivo_id, dolor)
select d.proyecto_id, d.usuario_objetivo_id, x from public.dolores d,
  unnest(array['Se les echa a perder la mercancía', 'No saben cuándo dar mantenimiento']) x
where d.proyecto_id = (select id from public.proyectos where usuario_id = 'a2000000-0000-4000-8000-0000000000a1');
insert into public.habilidades (usuario_id, tipo, habilidad) values
  ('a2000000-0000-4000-8000-0000000000a1', 'tecnica', 'Reparar compresores'),
  ('a2000000-0000-4000-8000-0000000000b2', 'tecnica', 'Habilidad de Beto');

set role authenticated;
select set_config('request.jwt.claims', '{"sub":"a2000000-0000-4000-8000-0000000000a1","role":"authenticated"}', false);

-- Paso 6 · Solucionador
do $$
declare pr uuid := (select id from proyectos); d1 uuid; hb uuid; hbeto uuid;
begin
  select id into d1 from dolores order by created_at limit 1;
  select id into hb from habilidades where habilidad = 'Reparar compresores';
  insert into cruces_dolor_habilidad (dolor_id, habilidad_id, como_lo_resuelve) values (d1, hb, 'Voy el mismo día');
  insert into propuestas_valor (proyecto_id, para_quien, su_dolor) values (pr, 'Fondas', 'Se les echa a perder');
  insert into no_hare (proyecto_id, texto) values (pr, 'No vendo equipos nuevos');
  assert (select count(*) from cruces_dolor_habilidad) = 1 and (select count(*) from no_hare) = 1;
  perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK paso 6: cruce dolor-habilidad, propuesta de valor y «no haré»', false);
  begin insert into propuestas_valor (proyecto_id) values (pr); raise exception 'FALLO 2 propuestas';
  exception when unique_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK una sola propuesta de valor por proyecto', false); end;
  begin insert into cruces_dolor_habilidad (dolor_id, habilidad_id) values (d1, hb); raise exception 'FALLO cruce duplicado';
  exception when unique_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK cruce repetido no se duplica', false); end;
  begin insert into no_hare (proyecto_id, texto) values (pr, ' NO vendo equipos nuevos'); raise exception 'FALLO no haré duplicado';
  exception when unique_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK «no haré» repetido no se duplica', false); end;
  begin insert into no_hare (proyecto_id, texto) values (pr, '  '); raise exception 'FALLO no haré vacío';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK «no haré» vacío rechazado', false); end;
  begin insert into cruces_dolor_habilidad (dolor_id, habilidad_id, como_lo_resuelve) values (d1, hb, ' '); raise exception 'FALLO cómo vacío';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK «cómo lo resuelve» en blanco rechazado', false); end;
end $$;
reset role;
do $$
declare d1 uuid := (select d.id from public.dolores d join public.proyectos p on p.id = d.proyecto_id where p.usuario_id = 'a2000000-0000-4000-8000-0000000000a1' and d.dolor = 'Se les echa a perder la mercancía');
        hbeto uuid := (select id from public.habilidades where usuario_id = 'a2000000-0000-4000-8000-0000000000b2');
begin
  begin insert into public.cruces_dolor_habilidad (dolor_id, habilidad_id) values (d1, hbeto); raise exception 'FALLO habilidad ajena';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK no se cruza un dolor con la habilidad de otro alumno', false); end;
end $$;
set role authenticated;

-- Paso 7 · Producto mínimo (prueba 1)
do $$
declare pr uuid := (select id from proyectos); p1 uuid; ds uuid[];
begin
  select array_agg(id order by created_at) into ds from dolores;
  begin insert into pruebas (proyecto_id, numero, tipo) values (pr, 2, 'preventa'); raise exception 'FALLO empezó en 2';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK la primera vuelta es la número 1', false); end;
  begin insert into pruebas (proyecto_id, numero, tipo, precio_prueba) values (pr, 1, 'preventa', 0); raise exception 'FALLO precio 0';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK precio de prueba 0 rechazado («lo gratis no valida nada»)', false); end;
  begin insert into pruebas (proyecto_id, numero, tipo) values (pr, 1, 'rifa'); raise exception 'FALLO tipo inventado';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK tipo de prueba fuera de la lista rechazado', false); end;
  insert into pruebas (proyecto_id, numero, tipo, precio_prueba, meta_escrita_el, decision)
    values (pr, 1, 'preventa', 350, now(), 'seguir') returning id into p1;
  assert (select meta_escrita_el is null and decision is null from pruebas where id = p1), 'el cliente puso candado o decisión';
  perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK al crear la vuelta no se puede poner el candado de meta ni la decisión', false);
  insert into prueba_dolores (prueba_id, dolor_id) values (p1, ds[1]), (p1, ds[2]);
  begin insert into prueba_dolores (prueba_id, dolor_id) values (p1, ds[3]); raise exception 'FALLO 3 dolores';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK una prueba resuelve como máximo 2 dolores', false); end;
  insert into prueba_alcance (prueba_id, tipo, texto) values (p1, 'incluye', 'Revisión'), (p1, 'no_incluye', 'Refacciones');
  begin insert into prueba_alcance (prueba_id, tipo, texto) values (p1, 'incluye', 'revisión '); raise exception 'FALLO alcance dup';
  exception when unique_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK «incluye» repetido no se duplica', false); end;
  -- Meta antes del primer ofrecimiento
  begin insert into ofrecimientos (prueba_id, nombre, resultado) values (p1, 'Doña Lupe', 'no'); raise exception 'FALLO sin meta';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK sin meta escrita no se registra a quién se lo ofreciste', false); end;
  update pruebas set meta_que_mide = 'Apartados', meta_cuanto = 5, meta_fecha = current_date + 14, meta_escrita_el = now() where id = p1;
  assert (select meta_escrita_el is null from pruebas where id = p1), 'candado puesto sin ofrecimientos';
  perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK el candado de la meta no se pone a mano', false);
  update pruebas set meta_cuanto = 6 where id = p1;
  perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK la meta se puede corregir antes del primer ofrecimiento', false);
  insert into ofrecimientos (prueba_id, nombre, resultado, monto) values (p1, 'Doña Lupe', 'pago_aparto', 350);
  assert (select meta_escrita_el is not null from pruebas where id = p1), 'no se congeló la meta';
  perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK el primer ofrecimiento congela la meta («Meta escrita el …»)', false);
  begin update pruebas set meta_cuanto = 2 where id = p1; raise exception 'FALLO meta cambiada';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK la meta escrita ya no se cambia', false); end;
  update pruebas set meta_escrita_el = now() + interval '3 days', resultado_texto = 'Vamos bien' where id = p1;
  assert (select meta_escrita_el < now() + interval '1 day' from pruebas where id = p1), 'cambió la fecha del candado';
  perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK la fecha del candado no se mueve (lo demás sí se edita)', false);
  insert into ofrecimientos (prueba_id, nombre, resultado, objecion, siguiente_contacto)
    values (p1, 'Don Pepe', 'lo_pensara', 'caro', current_date + 3);
  begin insert into ofrecimientos (prueba_id, nombre, resultado, monto) values (p1, 'X', 'pago_aparto', 0); raise exception 'FALLO monto 0';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK monto 0 rechazado', false); end;
  begin insert into ofrecimientos (prueba_id, nombre, resultado) values (p1, '  ', 'no'); raise exception 'FALLO nombre vacío';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK nombre vacío rechazado', false); end;
  begin insert into ofrecimientos (prueba_id, nombre, resultado, objecion) values (p1, 'Y', 'no', 'feo'); raise exception 'FALLO objeción';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK objeción fuera de la lista rechazada', false); end;
end $$;

-- Paso 8 · Reingeniería (vueltas)
do $$
declare pr uuid := (select id from proyectos); p2 uuid;
begin
  begin insert into pruebas (proyecto_id, numero, tipo, pieza_cambiada, por_que) values (pr, 2, 'preventa', 'precio_forma_pago', 'Caro');
        raise exception 'FALLO vuelta sin decidir';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK no se abre vuelta nueva si la anterior no tiene decisión', false); end;
  update pruebas set decision = 'cambiar_rumbo' where numero = 1;
  begin insert into pruebas (proyecto_id, numero, tipo) values (pr, 2, 'preventa'); raise exception 'FALLO vuelta sin pieza';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK la vuelta nueva exige UNA pieza y su porqué', false); end;
  begin insert into pruebas (proyecto_id, numero, tipo, pieza_cambiada, por_que) values (pr, 3, 'preventa', 'canal', 'x');
        raise exception 'FALLO saltó vuelta';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK no se salta números de vuelta', false); end;
  insert into pruebas (proyecto_id, numero, tipo, precio_prueba, pieza_cambiada, por_que)
    values (pr, 2, 'preventa', 250, 'precio_forma_pago', 'Tres dijeron «está caro»') returning id into p2;
  perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK vuelta 2 abierta cambiando una pieza', false);
  begin update pruebas set decision = 'detenerte' where numero = 1; raise exception 'FALLO decisión cambiada';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK la decisión de una vuelta ya cerrada no cambia', false); end;
  begin update pruebas set pieza_cambiada = null where id = p2; raise exception 'FALLO quitó pieza';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK la vuelta 2 no se queda sin pieza', false); end;
  update pruebas set decision = 'detenerte' where id = p2;
  begin insert into pruebas (proyecto_id, numero, tipo, pieza_cambiada, por_que) values (pr, 3, 'piloto', 'canal', 'x');
        raise exception 'FALLO vuelta tras detenerte';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK tras «detenerte» no se abren más vueltas', false); end;
  begin update proyectos set limite_vueltas = 0; raise exception 'FALLO límite 0';
  exception when check_violation then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK límite de vueltas 0 rechazado', false); end;
  update proyectos set limite_vueltas = 3;
end $$;

-- Nada se borra
delete from ofrecimientos; delete from pruebas; delete from prueba_dolores; delete from cruces_dolor_habilidad; delete from no_hare;
do $$ begin
  assert (select count(*) from ofrecimientos) = 2 and (select count(*) from pruebas) = 2 and (select count(*) from prueba_dolores) = 2
     and (select count(*) from cruces_dolor_habilidad) = 1 and (select count(*) from no_hare) = 1, 'se pudo borrar';
  perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK no se puede borrar (sin política DELETE)', false);
  assert (select created_by from ofrecimientos limit 1) = 'a2000000-0000-4000-8000-0000000000a1', 'auditoría';
  perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK auditoría: created_by del alumno', false);
end $$;

-- Beto no ve ni toca lo de Ana
select set_config('request.jwt.claims', '{"sub":"a2000000-0000-4000-8000-0000000000b2","role":"authenticated"}', false);
do $$
declare ajeno uuid; pa uuid;
begin
  assert (select count(*) from pruebas) + (select count(*) from ofrecimientos) + (select count(*) from prueba_dolores)
       + (select count(*) from prueba_alcance) + (select count(*) from cruces_dolor_habilidad) + (select count(*) from no_hare)
       + (select count(*) from propuestas_valor) = 0, 'Beto ve lo de Ana';
  update pruebas set resultado_texto = 'hackeado'; update ofrecimientos set nombre = 'hackeado'; update no_hare set texto = 'hackeado';
  perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK Beto no ve ni cambia lo de R2 de Ana', false);
  reset role;
  select id into ajeno from public.proyectos where usuario_id = 'a2000000-0000-4000-8000-0000000000a1';
  select id into pa from public.pruebas where proyecto_id = ajeno and numero = 1;
  set role authenticated;
  begin insert into no_hare (proyecto_id, texto) values (ajeno, 'intruso'); raise exception 'FALLO Beto escribió';
  exception when insufficient_privilege then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK Beto no escribe en el proyecto de Ana (RLS)', false); end;
  begin insert into ofrecimientos (prueba_id, nombre, resultado) values (pa, 'intruso', 'no'); raise exception 'FALLO Beto ofreció';
  exception when insufficient_privilege then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK Beto no registra ofrecimientos en la prueba de Ana (RLS)', false); end;
end $$;
reset role;
do $$ begin
  assert (select count(*) from public.pruebas t join public.proyectos p on p.id = t.proyecto_id where p.usuario_id = 'a2000000-0000-4000-8000-0000000000a1' and t.resultado_texto = 'hackeado') = 0, 'Beto cambió datos';
end $$;
set role anon;
do $$ begin
  begin perform 1 from public.pruebas; raise exception 'FALLO anónimo leyó';
  exception when insufficient_privilege then perform set_config('pruebas.log', current_setting('pruebas.log', true) || ' | OK sin sesión no se puede leer', false); end;
end $$;
reset role;

do $$ begin raise exception 'RESULTADO (se deshace todo): %', current_setting('pruebas.log'); end $$;
