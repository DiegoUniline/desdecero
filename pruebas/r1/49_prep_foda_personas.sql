-- Preparación para 50: Ana ya tenía FODA escrito como texto (antes de 012/013). Se corre después de 10_pruebas_r1 y antes de 012.
update public.perfiles_emprendedor
   set fortalezas = E'18 años de experiencia\n\n  Explico bien  \nexplico bien',
       amenazas = 'Técnicos baratos',
       para_que_me_buscan = 'Para arreglar equipos'
 where usuario_id = '11111111-1111-1111-1111-111111111111';
