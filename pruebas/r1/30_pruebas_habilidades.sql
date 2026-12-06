-- Pruebas de 007 + 008 (habilidades, D-044). Requiere 10_pruebas_r1.sql (Ana 111…, Beto 222…).
-- Se corre ANTES de 007/008 la preparación (texto viejo) y DESPUÉS las pruebas.
\set ON_ERROR_STOP 1
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', false);
do $$ begin
  assert (select count(*) from habilidades where tipo = 'tecnica') = 2, 'texto viejo: 2 técnicas (sin vacíos ni repetidas)';
  assert (select count(*) from habilidades where tipo = 'personal') = 1, 'texto viejo: 1 personal';
  assert (select habilidades_tecnicas from perfiles_emprendedor) is not null, 'el texto viejo no se borra';
  raise notice 'OK lo ya escrito pasó a la lista, un renglón = una habilidad, sin borrar el texto';
end $$;
insert into habilidades (usuario_id, tipo, habilidad, nivel, me_lo_dijeron_otros)
  values ('11111111-1111-1111-1111-111111111111', 'tecnica', 'Contabilidad', 4, true);
do $$ begin assert (select nivel from habilidades where habilidad = 'Contabilidad') = 4; raise notice 'OK agregar habilidad con nivel 4'; end $$;
do $$ begin
  begin update habilidades set nivel = 6 where habilidad = 'Contabilidad'; raise exception 'FALLO nivel 6 aceptado';
  exception when check_violation then raise notice 'OK nivel 6 rechazado (1 a 5)'; end;
  begin insert into habilidades (usuario_id, tipo, habilidad) values ('11111111-1111-1111-1111-111111111111', 'tecnica', '  contabilidad ');
        raise exception 'FALLO duplicado aceptado';
  exception when unique_violation then raise notice 'OK misma habilidad (mayúsculas/espacios) no se duplica'; end;
  begin insert into habilidades (usuario_id, tipo, habilidad) values ('11111111-1111-1111-1111-111111111111', 'tecnica', '   ');
        raise exception 'FALLO vacía aceptada';
  exception when check_violation then raise notice 'OK habilidad vacía rechazada'; end;
  begin insert into habilidades (usuario_id, tipo, habilidad) values ('22222222-2222-2222-2222-222222222222', 'tecnica', 'Intrusa');
        raise exception 'FALLO Ana escribió en Beto';
  exception when insufficient_privilege then raise notice 'OK Ana no puede agregar habilidades a Beto (RLS)'; end;
end $$;
delete from habilidades where habilidad = 'Contabilidad';
do $$ begin assert (select count(*) from habilidades where habilidad = 'Contabilidad') = 1; raise notice 'OK no se puede borrar (sin política DELETE)'; end $$;
update habilidades set activo = false where habilidad = 'Contabilidad';
insert into habilidades (usuario_id, tipo, habilidad, nivel) values ('11111111-1111-1111-1111-111111111111', 'tecnica', 'Contabilidad', 3);
do $$ begin assert (select count(*) from habilidades where lower(habilidad) = 'contabilidad') = 2; raise notice 'OK archivada no impide volver a agregarla'; end $$;
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', false);
do $$ begin
  assert (select count(*) from habilidades) = 0, 'Beto ve habilidades de Ana';
  update habilidades set nivel = 1;  -- no debe tocar nada de Ana
  raise notice 'OK Beto no ve ni cambia habilidades de Ana';
end $$;
reset role;
do $$ begin assert (select count(*) from habilidades where nivel = 1) = 0, 'Beto cambió a Ana'; end $$;
set role anon;
do $$ begin
  begin perform count(*) from habilidades; raise exception 'FALLO anon leyó';
  exception when insufficient_privilege then raise notice 'OK sin sesión no se puede leer'; end;
end $$;
reset role;
