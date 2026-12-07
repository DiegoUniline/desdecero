-- Pruebas de 014 + 015 (OT-17: pasión, afirmaciones y amenazas/oportunidades por filas). Requiere 10_pruebas_r1 + 59_prep.
\set ON_ERROR_STOP 1
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', false);
do $$ begin
  assert (select count(*) from evidencias_pasion) = 2, 'pasión escrita: 2 evidencias (sin vacíos ni repetidas)';
  assert (select count(*) from amenazas_oportunidades where tipo = 'amenaza') = 1, 'amenazas escritas: 1 (sin repetida)';
  assert (select count(*) from amenazas_oportunidades where tipo = 'oportunidad') = 1, 'oportunidades escritas: 1';
  assert (select pasion from perfiles_emprendedor) is not null and (select amenazas_competencia from proyectos) is not null, 'el texto viejo no se borra';
  assert (select count(*) from dolores where afirmacion is not null) = 0, 'las afirmaciones viejas no se reparten entre dolores';
  raise notice 'OK lo ya escrito pasó a filas sin borrar el texto; las afirmaciones viejas no se asignan a ningún dolor';
end $$;
insert into evidencias_pasion (usuario_id, evidencia) values ('11111111-1111-1111-1111-111111111111', 'Podría hablar una hora de compresores');
update dolores set afirmacion = 'Los dueños de fondas pierden mercancía al menos una vez al año';
insert into amenazas_oportunidades (proyecto_id, tipo, texto) select id, 'oportunidad', 'Atención en menos de 2 horas' from proyectos;
do $$ begin
  assert (select count(*) from evidencias_pasion) = 3 and (select count(*) from dolores where afirmacion is not null) = 1
     and (select count(*) from amenazas_oportunidades) = 3;
  raise notice 'OK agregar evidencia, afirmación de un dolor y oportunidad';
end $$;
do $$ begin
  begin insert into evidencias_pasion (usuario_id, evidencia) values ('11111111-1111-1111-1111-111111111111', ' PODRÍA hablar una hora de compresores');
        raise exception 'FALLO evidencia duplicada';
  exception when unique_violation then raise notice 'OK evidencia repetida no se duplica'; end;
  begin insert into evidencias_pasion (usuario_id, evidencia) values ('11111111-1111-1111-1111-111111111111', '  ');
        raise exception 'FALLO evidencia vacía';
  exception when check_violation then raise notice 'OK evidencia vacía rechazada'; end;
  begin update dolores set afirmacion = '   '; raise exception 'FALLO afirmación vacía';
  exception when check_violation then raise notice 'OK afirmación en blanco rechazada (null sí se permite)'; end;
  begin insert into amenazas_oportunidades (proyecto_id, tipo, texto) select id, 'riesgo', 'x' from proyectos;
        raise exception 'FALLO tipo inventado';
  exception when check_violation then raise notice 'OK tipo distinto de amenaza/oportunidad rechazado'; end;
  begin insert into amenazas_oportunidades (proyecto_id, tipo, texto) select id, 'amenaza', 'técnicos BARATOS' from proyectos;
        raise exception 'FALLO amenaza duplicada';
  exception when unique_violation then raise notice 'OK amenaza repetida no se duplica'; end;
  begin insert into evidencias_pasion (usuario_id, evidencia) values ('22222222-2222-2222-2222-222222222222', 'Intrusa');
        raise exception 'FALLO Ana escribió en Beto';
  exception when insufficient_privilege then raise notice 'OK Ana no escribe evidencias de Beto (RLS)'; end;
end $$;
delete from evidencias_pasion;
delete from amenazas_oportunidades;
do $$ begin
  assert (select count(*) from evidencias_pasion) = 3 and (select count(*) from amenazas_oportunidades) = 3, 'se pudo borrar';
  raise notice 'OK no se puede borrar (sin política DELETE)';
end $$;
do $$ begin
  assert (select created_by from evidencias_pasion where evidencia like 'Podría%') = '11111111-1111-1111-1111-111111111111', 'auditoría';
  raise notice 'OK auditoría: created_by del alumno';
end $$;
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', false);
do $$
declare ajeno uuid := (select id from proyectos where nombre = 'Proyecto Beto');
begin
  assert (select count(*) from evidencias_pasion) = 0 and (select count(*) from amenazas_oportunidades) = 0, 'Beto ve lo de Ana';
  update evidencias_pasion set evidencia = 'hackeado';
  update amenazas_oportunidades set texto = 'hackeado';
  raise notice 'OK Beto no ve ni cambia las evidencias ni las amenazas/oportunidades de Ana';
end $$;
reset role;
do $$
declare p_ana uuid := (select id from proyectos where usuario_id = '11111111-1111-1111-1111-111111111111');
begin
  assert (select count(*) from evidencias_pasion where evidencia = 'hackeado') + (select count(*) from amenazas_oportunidades where texto = 'hackeado') = 0, 'Beto cambió a Ana';
  perform set_config('pruebas.p_ana', p_ana::text, false);
end $$;
set role authenticated;
do $$ begin
  begin insert into amenazas_oportunidades (proyecto_id, tipo, texto) values (current_setting('pruebas.p_ana')::uuid, 'amenaza', 'Intrusa');
        raise exception 'FALLO Beto escribió en el proyecto de Ana';
  exception when insufficient_privilege then raise notice 'OK Beto no escribe en el proyecto de Ana (RLS)'; end;
end $$;
reset role;
set role anon;
do $$ begin
  begin perform count(*) from evidencias_pasion; raise exception 'FALLO anon leyó evidencias';
  exception when insufficient_privilege then null; end;
  begin perform count(*) from amenazas_oportunidades; raise exception 'FALLO anon leyó amenazas';
  exception when insufficient_privilege then raise notice 'OK sin sesión no se puede leer'; end;
end $$;
reset role;
