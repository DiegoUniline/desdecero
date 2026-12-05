-- Migración 003_r1_contenido_libro · datos iniciales (sin DROP) · R1
-- Contenido textual del libro «Desde Cero» (Diego León, 2026): pasos, preguntas, ideas clave (sección «En pocas palabras»)
-- y la lista «Sabes que terminaste cuando…» de los pasos 1 a 5. Los pasos 6–12 reciben su lista en R2/R3.
-- Ejemplos del libro (ejemplos_paso): ❓ pendiente de cargar por Admin Uniline (contenido editorial).

begin;

insert into public.pasos_metodo (numero, etapa, titulo, pregunta, idea_clave) values
 (1,'C','Tú, el emprendedor','¿Con qué cuento para emprender?','El negocio se construye alrededor de alguien que lo va a sostener: tú. Empieza por conocerte, no por la idea.'),
 (2,'E','Posibles usuarios','¿A quién le puede interesar lo que sabes hacer?','"Todo el mundo" no es un usuario. Elige un grupo concreto y conviértelo en una persona con nombre y rostro.'),
 (3,'E','Puntos de dolor','¿Qué problemas tiene tu usuario que no ha podido resolver?','La gente no paga por productos; paga por dejar de sentir un dolor o conseguir algo que desea.'),
 (4,'E','Valida el problema','¿El dolor es real y le importa lo suficiente para gastar en resolverlo?','Antes de construir nada, habla con personas reales. Es el paso más barato del método y el que más dinero ahorra.'),
 (5,'E','Análisis de la competencia','¿Quién más resuelve este problema y qué te hace diferente?','Siempre hay competencia, aunque sea "no hacer nada" o "hacerlo uno mismo". Tu lugar está en lo que todos dejan sin resolver.'),
 (6,'R','Solucionador de problemas','¿Cuál es la solución a los dolores que validaste?','La solución se escribe con las palabras del usuario y resuelve el dolor de principio a fin, sin extras.'),
 (7,'R','Creación y validación de la idea','¿La gente quiere y paga tu solución?','Construye la versión más simple posible, ponle una meta antes de empezar y cobra desde la primera prueba.'),
 (8,'R','Reingeniería de la idea','Con lo que aprendiste, ¿qué cambias?','La reingeniería es un ciclo, no un paso. Pruebas, aprendes, corriges y vuelves a probar.'),
 (9,'O','Modelo de negocio y números','¿Cuántos clientes necesitas para vivir de tu negocio?','Un negocio que no te paga a ti no es un negocio. Haz las cuentas con precios y costos reales.'),
 (10,'O','Plan de posicionamiento','¿Cómo se van a enterar tus usuarios de que existes?','Primero el mensaje, después los canales. Mejor dos canales constantes que seis abandonados.'),
 (11,'O','KPI: cómo saber que vamos bien','¿Cómo sabes que vas bien?','Sin indicadores, el negocio se maneja por sensaciones, y las sensaciones engañan.'),
 (12,'GO','Let''s go','¿Qué hago el lunes, quién lo hace y cuándo?','El método ya te dio las respuestas; lo que falta solo se aprende operando.')
on conflict (numero) do nothing;

insert into public.checklist_items (paso_id, texto, orden)
select p.id, v.texto, v.orden
from (values
 (1,1,'Tu FODA tiene al menos tres frases concretas en cada cuadrante.'),
 (1,2,'Al menos una fortaleza vino de lo que te dijeron otros.'),
 (1,3,'Sabes exactamente cuántos meses puedes sostenerte.'),
 (1,4,'Puedes decir en una línea cuál es tu mayor ventaja y qué te puede frenar.'),
 (2,1,'Puedes describir a tu usuario en una frase específica, no con "todos".'),
 (2,2,'Sabes quién usa y quién paga.'),
 (2,3,'Sabes dónde encontrar a esas personas esta misma semana.'),
 (2,4,'Tu mapa de empatía tiene marcadas las partes que todavía son suposiciones.'),
 (3,1,'Cada dolor tiene una consecuencia concreta.'),
 (3,2,'Sabes qué ha intentado tu usuario para resolverlo.'),
 (3,3,'Tienes tres dolores con 12 puntos o más.'),
 (3,4,'Puedes explicar por qué esos tres le cuestan dinero, tiempo o tranquilidad.'),
 (4,1,'Hiciste al menos 10 entrevistas con personas que no son tus amigos.'),
 (4,2,'Tu criterio estaba escrito antes de empezar.'),
 (4,3,'Sabes cuánto les cuesta el problema hoy, en pesos o en horas.'),
 (4,4,'Encontraste al menos una sorpresa que no estaba en tu lista.'),
 (4,5,'Tomaste una decisión basada en tu criterio, no en tu entusiasmo.'),
 (5,1,'Incluiste la alternativa de "no hacer nada" o "hacerlo uno mismo".'),
 (5,2,'Tus criterios de comparación salieron de las entrevistas.'),
 (5,3,'Leíste reseñas o quejas reales de tu competencia.'),
 (5,4,'Puedes señalar con el dedo el hueco que nadie está cubriendo bien.')
) as v(numero, orden, texto)
join public.pasos_metodo p on p.numero = v.numero
where not exists (select 1 from public.checklist_items c where c.paso_id = p.id and c.orden = v.orden);

commit;

-- REVERSA (solo con CONFIRMO): delete from public.checklist_items; delete from public.pasos_metodo; (solo si no hay avances que los referencien)
