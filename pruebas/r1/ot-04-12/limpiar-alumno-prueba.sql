-- Limpia SOLO los datos del alumno de prueba e2e (correo e2e-r1-web@prueba.desdecero.test) para repetir la prueba desde cero.
-- Con :borrar_cuenta = true también elimina la cuenta (al terminar la evidencia).
do $$
declare u uuid := (select id from auth.users where email = 'e2e-r1-web@prueba.desdecero.test');
begin
  if u is null then return; end if;
  delete from public.calificaciones_competencia where competidor_id in (select c.id from public.competidores c join public.proyectos p on p.id = c.proyecto_id where p.usuario_id = u);
  delete from public.criterios_comparacion where proyecto_id in (select id from public.proyectos where usuario_id = u);
  delete from public.competidores where proyecto_id in (select id from public.proyectos where usuario_id = u);
  delete from public.entrevista_dolores where entrevista_id in (select e.id from public.entrevistas e join public.proyectos p on p.id = e.proyecto_id where p.usuario_id = u);
  delete from public.entrevistas where proyecto_id in (select id from public.proyectos where usuario_id = u);
  delete from public.dolores where proyecto_id in (select id from public.proyectos where usuario_id = u);
  delete from public.usuarios_objetivo where proyecto_id in (select id from public.proyectos where usuario_id = u);
  delete from public.avance_checklist where avance_paso_id in (select id from public.avance_pasos where usuario_id = u);
  delete from public.avance_pasos where usuario_id = u;
  delete from public.amenazas_oportunidades where proyecto_id in (select id from public.proyectos where usuario_id = u);
  delete from public.proyectos where usuario_id = u;
  delete from public.ideas where usuario_id = u;
  delete from public.habilidades where usuario_id = u;
  delete from public.foda_personal where usuario_id = u;
  delete from public.respuestas_personas where usuario_id = u;
  delete from public.evidencias_pasion where usuario_id = u;
  update public.perfiles_emprendedor set habilidades_tecnicas = null, horas_semana = null where usuario_id = u;
end $$;
