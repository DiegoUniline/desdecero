-- Preparación para 60: Ana ya tenía pasión, amenazas y oportunidades escritas como texto (antes de 014/015).
update public.perfiles_emprendedor
   set pasion = E'Arreglo aparatos de mis vecinos los fines de semana\n\n  Veo videos de refrigeración  \narreglo aparatos de mis vecinos los fines de semana'
 where usuario_id = '11111111-1111-1111-1111-111111111111';
update public.proyectos
   set amenazas_competencia = E'Técnicos baratos\nTécnicos baratos ',
       oportunidades_competencia = 'Nadie da mantenimiento preventivo',
       dolores_afirmaciones = 'Pierden mercancía porque el técnico no llega'
 where usuario_id = '11111111-1111-1111-1111-111111111111';
