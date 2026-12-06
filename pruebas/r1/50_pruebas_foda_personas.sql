-- Pruebas de 012 + 013 (FODA y tres personas por filas, OT-16). Requiere 10_pruebas_r1 + 49_prep (Ana 111…, Beto 222…).
\set ON_ERROR_STOP 1
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', false);
do $$ begin
  assert (select count(*) from foda_personal where cuadrante = 'fortaleza') = 2, 'texto viejo: 2 fortalezas (sin vacíos ni repetidas)';
  assert (select count(*) from foda_personal where cuadrante = 'amenaza') = 1, 'texto viejo: 1 amenaza';
  assert (select fortalezas from perfiles_emprendedor) is not null, 'el texto viejo no se borra';
  assert (select count(*) from respuestas_personas) = 0, 'para_que_me_buscan no se inventa persona';
  raise notice 'OK FODA escrito pasó a frases, sin borrar el texto; «para qué me buscan» no se asigna a nadie';
end $$;
insert into respuestas_personas (usuario_id, relacion, nombre, respuesta)
  values ('11111111-1111-1111-1111-111111111111', 'trabajo_conmigo', 'Mi exjefe', 'Tú eras el que nos ahorraba dinero');
insert into foda_personal (usuario_id, cuadrante, frase, me_lo_dijeron_otros)
  values ('11111111-1111-1111-1111-111111111111', 'fortaleza', 'Ahorro dinero revisando antes de que falle', true);
do $$ begin
  assert (select count(*) from foda_personal where me_lo_dijeron_otros) = 1;
  raise notice 'OK respuesta de una persona y fortaleza «me lo dijeron otros»';
end $$;
do $$ begin
  begin insert into respuestas_personas (usuario_id, relacion, respuesta) values ('11111111-1111-1111-1111-111111111111', 'trabajo_conmigo', 'Otra');
        raise exception 'FALLO dos respuestas del mismo tipo de persona';
  exception when unique_violation then raise notice 'OK una respuesta activa por persona (trabajó contigo / familiar / amigo)'; end;
  begin insert into respuestas_personas (usuario_id, relacion, respuesta) values ('11111111-1111-1111-1111-111111111111', 'vecino', 'x');
        raise exception 'FALLO relación fuera del libro';
  exception when check_violation then raise notice 'OK relación fuera del libro rechazada'; end;
  begin insert into respuestas_personas (usuario_id, relacion, respuesta) values ('11111111-1111-1111-1111-111111111111', 'familiar', '  ');
        raise exception 'FALLO respuesta vacía';
  exception when check_violation then raise notice 'OK respuesta vacía rechazada'; end;
  begin insert into foda_personal (usuario_id, cuadrante, frase) values ('11111111-1111-1111-1111-111111111111', 'fortaleza', ' EXPLICO BIEN ');
        raise exception 'FALLO frase duplicada';
  exception when unique_violation then raise notice 'OK misma frase en el cuadrante no se duplica'; end;
  begin insert into foda_personal (usuario_id, cuadrante, frase) values ('11111111-1111-1111-1111-111111111111', 'debilidad', '');
        raise exception 'FALLO frase vacía';
  exception when check_violation then raise notice 'OK frase vacía rechazada'; end;
  begin insert into foda_personal (usuario_id, cuadrante, frase) values ('11111111-1111-1111-1111-111111111111', 'otra', 'x');
        raise exception 'FALLO cuadrante inventado';
  exception when check_violation then raise notice 'OK cuadrante fuera del FODA rechazado'; end;
  begin insert into foda_personal (usuario_id, cuadrante, frase) values ('22222222-2222-2222-2222-222222222222', 'fortaleza', 'Intrusa');
        raise exception 'FALLO Ana escribió en Beto';
  exception when insufficient_privilege then raise notice 'OK Ana no puede escribir en el FODA de Beto (RLS)'; end;
  begin insert into respuestas_personas (usuario_id, relacion, respuesta) values ('22222222-2222-2222-2222-222222222222', 'amigo', 'Intrusa');
        raise exception 'FALLO Ana escribió respuestas de Beto';
  exception when insufficient_privilege then raise notice 'OK Ana no puede escribir respuestas de Beto (RLS)'; end;
end $$;
delete from foda_personal;
delete from respuestas_personas;
do $$ begin
  assert (select count(*) from foda_personal) = 4 and (select count(*) from respuestas_personas) = 1, 'se pudo borrar';
  raise notice 'OK no se puede borrar (sin política DELETE)';
end $$;
update respuestas_personas set activo = false where relacion = 'trabajo_conmigo';
insert into respuestas_personas (usuario_id, relacion, respuesta) values ('11111111-1111-1111-1111-111111111111', 'trabajo_conmigo', 'Nueva respuesta');
do $$ begin raise notice 'OK archivar una respuesta permite volver a capturarla'; end $$;
do $$ begin
  assert (select created_by from foda_personal where frase like 'Ahorro%') = '11111111-1111-1111-1111-111111111111', 'auditoría created_by';
  raise notice 'OK auditoría: created_by del alumno';
end $$;
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', false);
do $$ begin
  assert (select count(*) from foda_personal) = 0 and (select count(*) from respuestas_personas) = 0, 'Beto ve lo de Ana';
  update foda_personal set frase = 'hackeado';
  update respuestas_personas set respuesta = 'hackeado';
  raise notice 'OK Beto no ve ni cambia el FODA ni las respuestas de Ana';
end $$;
reset role;
do $$ begin
  assert (select count(*) from foda_personal where frase = 'hackeado') + (select count(*) from respuestas_personas where respuesta = 'hackeado') = 0, 'Beto cambió a Ana';
end $$;
set role anon;
do $$ begin
  begin perform count(*) from foda_personal; raise exception 'FALLO anon leyó FODA';
  exception when insufficient_privilege then null; end;
  begin perform count(*) from respuestas_personas; raise exception 'FALLO anon leyó respuestas';
  exception when insufficient_privilege then raise notice 'OK sin sesión no se puede leer'; end;
end $$;
reset role;
