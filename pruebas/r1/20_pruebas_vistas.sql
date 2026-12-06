-- Pruebas de 005 (vistas del paso 4). Requiere 10_pruebas_r1.sql ya ejecutado en la misma BD (Ana y Beto).
\set ON_ERROR_STOP 1
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', false);
update proyectos set meta_confirman = 1, meta_entrevistas = 2;
update dolores set para_validar = true;
insert into entrevistas (proyecto_id, usuario_objetivo_id, entrevistado, es_conocido, ha_pagado)
  select p.id, u.id, 'Fonda Dos', true, true from proyectos p, usuarios_objetivo u;
insert into entrevista_dolores (entrevista_id, dolor_id, confirmo)
  select e.id, d.id, false from entrevistas e, dolores d where e.entrevistado = 'Fonda Dos';
do $$ begin
  assert (select preguntados from resultado_validacion) = 2, 'preguntados 2';
  assert (select confirmados from resultado_validacion) = 1, 'confirmados 1';
  assert (select cumple_meta from resultado_validacion) is true, 'cumple 1 de 1';
  assert (select entrevistas from resumen_entrevistas) = 2 and (select con_no_conocidos from resumen_entrevistas) = 1
     and (select ya_pagaron from resumen_entrevistas) = 1, 'resumen';
  raise notice 'OK vista resultado_validacion y resumen_entrevistas';
end $$;
update entrevistas set activo = false where entrevistado = 'Fonda La Güera';
do $$ begin
  assert (select confirmados from resultado_validacion) = 0 and (select cumple_meta from resultado_validacion) is false, 'archivada no cuenta';
  assert (select entrevistas from resumen_entrevistas) = 1, 'resumen sin archivada';
  raise notice 'OK entrevista archivada deja de contar';
end $$;
update proyectos set meta_confirman = 3, meta_entrevistas = 5;
do $$ begin assert (select cumple_meta from resultado_validacion) is false; raise notice 'OK meta más alta → no cumple'; end $$;
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', false);
do $$ begin
  assert (select count(*) from resultado_validacion) = 0 and (select count(*) from resumen_entrevistas where entrevistas > 0 and proyecto_id in (select id from proyectos where nombre <> 'Proyecto Beto')) = 0;
  raise notice 'OK Beto no ve resultados de Ana (vista respeta RLS)';
end $$;
reset role;
set role anon;
do $$ begin
  begin perform 1 from public.resultado_validacion; raise exception 'debió fallar';
  exception when insufficient_privilege then raise notice 'OK anónimo no puede leer las vistas'; end;
end $$;
reset role;
select 'PRUEBAS VISTAS PASARON' as resultado;
