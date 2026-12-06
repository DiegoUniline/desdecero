-- Migración 005_r1_vistas_validacion · aditiva (solo crea vistas) · R1 paso 4
-- D-012 / rebanadas: el % de confirmación se calcula en BD; el front solo lo muestra.
-- security_invoker = on → la vista respeta las políticas RLS del alumno que consulta.

create or replace view public.resultado_validacion with (security_invoker = on) as
select d.id          as dolor_id,
       d.proyecto_id,
       d.dolor,
       d.puntos,
       c.preguntados,
       c.confirmados,
       p.meta_confirman,
       p.meta_entrevistas,
       case when p.meta_confirman is null then null else c.confirmados >= p.meta_confirman end as cumple_meta
from public.dolores d
join public.proyectos p on p.id = d.proyecto_id
cross join lateral (
  select count(*)                          as preguntados,
         count(*) filter (where ed.confirmo) as confirmados
  from public.entrevista_dolores ed
  join public.entrevistas e on e.id = ed.entrevista_id and e.activo
  where ed.dolor_id = d.id and ed.activo
) c
where d.activo and d.para_validar is true;

create or replace view public.resumen_entrevistas with (security_invoker = on) as
select e.proyecto_id,
       count(*)                                     as entrevistas,
       count(*) filter (where e.es_conocido is false) as con_no_conocidos,
       count(*) filter (where e.ha_pagado is true)    as ya_pagaron
from public.entrevistas e
where e.activo
group by e.proyecto_id;

grant select on public.resultado_validacion, public.resumen_entrevistas to authenticated;
revoke all on public.resultado_validacion, public.resumen_entrevistas from anon;
-- REVERSA (solo con CONFIRMO): drop view public.resultado_validacion; drop view public.resumen_entrevistas;
