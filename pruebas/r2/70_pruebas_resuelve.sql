-- Pruebas de 016 + 017 (R2 · pasos 6–8: Resuelve). Requiere R1 completo (001–015 + 10_pruebas_r1 + 59_prep + 60).
\set ON_ERROR_STOP 1
-- Preparación (como dueño de la BD): Ana tiene 3 dolores en su proyecto y una habilidad; Beto una habilidad.
reset role;
insert into public.dolores (proyecto_id, usuario_objetivo_id, dolor)
select d.proyecto_id, d.usuario_objetivo_id, x from public.dolores d,
  unnest(array['Se les echa a perder la mercancía', 'No saben cuándo dar mantenimiento']) x
where d.proyecto_id = (select id from public.proyectos where usuario_id = '11111111-1111-1111-1111-111111111111');
insert into public.habilidades (usuario_id, tipo, habilidad) values
  ('11111111-1111-1111-1111-111111111111', 'tecnica', 'Reparar compresores'),
  ('22222222-2222-2222-2222-222222222222', 'tecnica', 'Habilidad de Beto');

set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', false);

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
  raise notice 'OK paso 6: cruce dolor-habilidad, propuesta de valor y «no haré»';
  begin insert into propuestas_valor (proyecto_id) values (pr); raise exception 'FALLO 2 propuestas';
  exception when unique_violation then raise notice 'OK una sola propuesta de valor por proyecto'; end;
  begin insert into cruces_dolor_habilidad (dolor_id, habilidad_id) values (d1, hb); raise exception 'FALLO cruce duplicado';
  exception when unique_violation then raise notice 'OK cruce repetido no se duplica'; end;
  begin insert into no_hare (proyecto_id, texto) values (pr, ' NO vendo equipos nuevos'); raise exception 'FALLO no haré duplicado';
  exception when unique_violation then raise notice 'OK «no haré» repetido no se duplica'; end;
  begin insert into no_hare (proyecto_id, texto) values (pr, '  '); raise exception 'FALLO no haré vacío';
  exception when check_violation then raise notice 'OK «no haré» vacío rechazado'; end;
  begin insert into cruces_dolor_habilidad (dolor_id, habilidad_id, como_lo_resuelve) values (d1, hb, ' '); raise exception 'FALLO cómo vacío';
  exception when check_violation then raise notice 'OK «cómo lo resuelve» en blanco rechazado'; end;
end $$;
reset role;
do $$
declare d1 uuid := (select id from public.dolores where dolor = 'Se les echa a perder la mercancía');
        hbeto uuid := (select id from public.habilidades where habilidad = 'Habilidad de Beto');
begin
  begin insert into public.cruces_dolor_habilidad (dolor_id, habilidad_id) values (d1, hbeto); raise exception 'FALLO habilidad ajena';
  exception when check_violation then raise notice 'OK no se cruza un dolor con la habilidad de otro alumno'; end;
end $$;
set role authenticated;

-- Paso 7 · Producto mínimo (prueba 1)
do $$
declare pr uuid := (select id from proyectos); p1 uuid; ds uuid[];
begin
  select array_agg(id order by created_at) into ds from dolores;
  begin insert into pruebas (proyecto_id, numero, tipo) values (pr, 2, 'preventa'); raise exception 'FALLO empezó en 2';
  exception when check_violation then raise notice 'OK la primera vuelta es la número 1'; end;
  begin insert into pruebas (proyecto_id, numero, tipo, precio_prueba) values (pr, 1, 'preventa', 0); raise exception 'FALLO precio 0';
  exception when check_violation then raise notice 'OK precio de prueba 0 rechazado («lo gratis no valida nada»)'; end;
  begin insert into pruebas (proyecto_id, numero, tipo) values (pr, 1, 'rifa'); raise exception 'FALLO tipo inventado';
  exception when check_violation then raise notice 'OK tipo de prueba fuera de la lista rechazado'; end;
  insert into pruebas (proyecto_id, numero, tipo, precio_prueba, meta_escrita_el, decision)
    values (pr, 1, 'preventa', 350, now(), 'seguir') returning id into p1;
  assert (select meta_escrita_el is null and decision is null from pruebas where id = p1), 'el cliente puso candado o decisión';
  raise notice 'OK al crear la vuelta no se puede poner el candado de meta ni la decisión';
  insert into prueba_dolores (prueba_id, dolor_id) values (p1, ds[1]), (p1, ds[2]);
  begin insert into prueba_dolores (prueba_id, dolor_id) values (p1, ds[3]); raise exception 'FALLO 3 dolores';
  exception when check_violation then raise notice 'OK una prueba resuelve como máximo 2 dolores'; end;
  insert into prueba_alcance (prueba_id, tipo, texto) values (p1, 'incluye', 'Revisión'), (p1, 'no_incluye', 'Refacciones');
  begin insert into prueba_alcance (prueba_id, tipo, texto) values (p1, 'incluye', 'revisión '); raise exception 'FALLO alcance dup';
  exception when unique_violation then raise notice 'OK «incluye» repetido no se duplica'; end;
  -- Meta antes del primer ofrecimiento
  begin insert into ofrecimientos (prueba_id, nombre, resultado) values (p1, 'Doña Lupe', 'no'); raise exception 'FALLO sin meta';
  exception when check_violation then raise notice 'OK sin meta escrita no se registra a quién se lo ofreciste'; end;
  update pruebas set meta_que_mide = 'Apartados', meta_cuanto = 5, meta_fecha = current_date + 14, meta_escrita_el = now() where id = p1;
  assert (select meta_escrita_el is null from pruebas where id = p1), 'candado puesto sin ofrecimientos';
  raise notice 'OK el candado de la meta no se pone a mano';
  update pruebas set meta_cuanto = 6 where id = p1;
  raise notice 'OK la meta se puede corregir antes del primer ofrecimiento';
  insert into ofrecimientos (prueba_id, nombre, resultado, monto) values (p1, 'Doña Lupe', 'pago_aparto', 350);
  assert (select meta_escrita_el is not null from pruebas where id = p1), 'no se congeló la meta';
  raise notice 'OK el primer ofrecimiento congela la meta («Meta escrita el …»)';
  begin update pruebas set meta_cuanto = 2 where id = p1; raise exception 'FALLO meta cambiada';
  exception when check_violation then raise notice 'OK la meta escrita ya no se cambia'; end;
  update pruebas set meta_escrita_el = now() + interval '3 days', resultado_texto = 'Vamos bien' where id = p1;
  assert (select meta_escrita_el < now() + interval '1 day' from pruebas where id = p1), 'cambió la fecha del candado';
  raise notice 'OK la fecha del candado no se mueve (lo demás sí se edita)';
  insert into ofrecimientos (prueba_id, nombre, resultado, objecion, siguiente_contacto)
    values (p1, 'Don Pepe', 'lo_pensara', 'caro', current_date + 3);
  begin insert into ofrecimientos (prueba_id, nombre, resultado, monto) values (p1, 'X', 'pago_aparto', 0); raise exception 'FALLO monto 0';
  exception when check_violation then raise notice 'OK monto 0 rechazado'; end;
  begin insert into ofrecimientos (prueba_id, nombre, resultado) values (p1, '  ', 'no'); raise exception 'FALLO nombre vacío';
  exception when check_violation then raise notice 'OK nombre vacío rechazado'; end;
  begin insert into ofrecimientos (prueba_id, nombre, resultado, objecion) values (p1, 'Y', 'no', 'feo'); raise exception 'FALLO objeción';
  exception when check_violation then raise notice 'OK objeción fuera de la lista rechazada'; end;
end $$;

-- Paso 8 · Reingeniería (vueltas)
do $$
declare pr uuid := (select id from proyectos); p2 uuid;
begin
  begin insert into pruebas (proyecto_id, numero, tipo, pieza_cambiada, por_que) values (pr, 2, 'preventa', 'precio_forma_pago', 'Caro');
        raise exception 'FALLO vuelta sin decidir';
  exception when check_violation then raise notice 'OK no se abre vuelta nueva si la anterior no tiene decisión'; end;
  update pruebas set decision = 'cambiar_rumbo' where numero = 1;
  begin insert into pruebas (proyecto_id, numero, tipo) values (pr, 2, 'preventa'); raise exception 'FALLO vuelta sin pieza';
  exception when check_violation then raise notice 'OK la vuelta nueva exige UNA pieza y su porqué'; end;
  begin insert into pruebas (proyecto_id, numero, tipo, pieza_cambiada, por_que) values (pr, 3, 'preventa', 'canal', 'x');
        raise exception 'FALLO saltó vuelta';
  exception when check_violation then raise notice 'OK no se salta números de vuelta'; end;
  insert into pruebas (proyecto_id, numero, tipo, precio_prueba, pieza_cambiada, por_que)
    values (pr, 2, 'preventa', 250, 'precio_forma_pago', 'Tres dijeron «está caro»') returning id into p2;
  raise notice 'OK vuelta 2 abierta cambiando una pieza';
  begin update pruebas set decision = 'detenerte' where numero = 1; raise exception 'FALLO decisión cambiada';
  exception when check_violation then raise notice 'OK la decisión de una vuelta ya cerrada no cambia'; end;
  begin update pruebas set pieza_cambiada = null where id = p2; raise exception 'FALLO quitó pieza';
  exception when check_violation then raise notice 'OK la vuelta 2 no se queda sin pieza'; end;
  update pruebas set decision = 'detenerte' where id = p2;
  begin insert into pruebas (proyecto_id, numero, tipo, pieza_cambiada, por_que) values (pr, 3, 'piloto', 'canal', 'x');
        raise exception 'FALLO vuelta tras detenerte';
  exception when check_violation then raise notice 'OK tras «detenerte» no se abren más vueltas'; end;
  begin update proyectos set limite_vueltas = 0; raise exception 'FALLO límite 0';
  exception when check_violation then raise notice 'OK límite de vueltas 0 rechazado'; end;
  update proyectos set limite_vueltas = 3;
end $$;

-- Nada se borra
delete from ofrecimientos; delete from pruebas; delete from prueba_dolores; delete from cruces_dolor_habilidad; delete from no_hare;
do $$ begin
  assert (select count(*) from ofrecimientos) = 2 and (select count(*) from pruebas) = 2 and (select count(*) from prueba_dolores) = 2
     and (select count(*) from cruces_dolor_habilidad) = 1 and (select count(*) from no_hare) = 1, 'se pudo borrar';
  raise notice 'OK no se puede borrar (sin política DELETE)';
  assert (select created_by from ofrecimientos limit 1) = '11111111-1111-1111-1111-111111111111', 'auditoría';
  raise notice 'OK auditoría: created_by del alumno';
end $$;

-- Beto no ve ni toca lo de Ana
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', false);
do $$
declare ajeno uuid; pa uuid;
begin
  assert (select count(*) from pruebas) + (select count(*) from ofrecimientos) + (select count(*) from prueba_dolores)
       + (select count(*) from prueba_alcance) + (select count(*) from cruces_dolor_habilidad) + (select count(*) from no_hare)
       + (select count(*) from propuestas_valor) = 0, 'Beto ve lo de Ana';
  update pruebas set resultado_texto = 'hackeado'; update ofrecimientos set nombre = 'hackeado'; update no_hare set texto = 'hackeado';
  raise notice 'OK Beto no ve ni cambia lo de R2 de Ana';
  reset role;
  select id into ajeno from public.proyectos where usuario_id = '11111111-1111-1111-1111-111111111111';
  select id into pa from public.pruebas where numero = 1;
  set role authenticated;
  begin insert into no_hare (proyecto_id, texto) values (ajeno, 'intruso'); raise exception 'FALLO Beto escribió';
  exception when insufficient_privilege then raise notice 'OK Beto no escribe en el proyecto de Ana (RLS)'; end;
  begin insert into ofrecimientos (prueba_id, nombre, resultado) values (pa, 'intruso', 'no'); raise exception 'FALLO Beto ofreció';
  exception when insufficient_privilege then raise notice 'OK Beto no registra ofrecimientos en la prueba de Ana (RLS)'; end;
end $$;
reset role;
do $$ begin
  assert (select count(*) from public.pruebas where resultado_texto = 'hackeado') = 0
     and (select count(*) from public.ofrecimientos where nombre = 'hackeado') = 0, 'Beto cambió datos';
end $$;
set role anon;
do $$ begin
  begin perform 1 from public.pruebas; raise exception 'FALLO anónimo leyó';
  exception when insufficient_privilege then raise notice 'OK sin sesión no se puede leer'; end;
end $$;
reset role;
