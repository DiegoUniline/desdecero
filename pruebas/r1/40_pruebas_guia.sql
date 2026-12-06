-- Pruebas de 009–011 (guia_pasos, D-043). Requiere 10_pruebas_r1.sql (Ana 111…).
\set ON_ERROR_STOP 1
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', false);
do $$ begin
  assert (select count(*) from guia_pasos) = 92, 'el alumno lee las 92 instrucciones';
  assert (select count(*) from guia_pasos g join pasos_metodo p on p.id = g.paso_id where p.numero = 1 and seccion = 'como_se_hace') = 6, 'paso 1: 6 pasos de Cómo se hace';
  assert (select pagina_inicio from pasos_metodo where numero = 3) = 40 and (select pagina_fin from pasos_metodo where numero = 3) = 46, 'páginas paso 3';
  assert not exists (select 1 from guia_pasos g join pasos_metodo p on p.id = g.paso_id where g.pagina not between p.pagina_inicio and p.pagina_fin), 'cada página cae dentro de su paso';
  raise notice 'OK el alumno lee la guía: 92 renglones, páginas dentro de su paso';
  begin insert into guia_pasos (paso_id, seccion, orden, texto, pagina) select id, 'ejercicio', 99, 'Inventado', 30 from pasos_metodo where numero = 1;
        raise exception 'FALLO alumno escribió en la guía';
  exception when insufficient_privilege then raise notice 'OK el alumno no puede agregar a la guía'; end;
end $$;
update guia_pasos set texto = 'cambiado' where orden = 1;
do $$ begin assert not exists (select 1 from guia_pasos where texto = 'cambiado'); raise notice 'OK el alumno no puede cambiar la guía'; end $$;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated","app_metadata":{"rol":"admin_uniline"}}', false);
update guia_pasos set texto = texto || '' where seccion = 'herramienta' and orden = 1 and pagina = 25;
do $$ begin
  begin update guia_pasos set pagina = 500 where seccion = 'herramienta' and pagina = 25; raise exception 'FALLO página 500';
  exception when check_violation then raise notice 'OK Admin Uniline edita, pero no con página fuera del libro'; end;
end $$;
reset role;
set role anon;
do $$ begin
  begin perform count(*) from guia_pasos; raise exception 'FALLO anon leyó';
  exception when insufficient_privilege then raise notice 'OK sin sesión no se lee la guía'; end;
end $$;
reset role;
