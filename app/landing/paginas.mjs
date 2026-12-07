// Páginas públicas (OT-18, D-053). Cada cita del libro lleva su página (D-043) y se comprueba con
// pruebas/r1/ot-14/verificar_literal.py (ver citas.json, generado al armar).
export const SITIO = 'https://desdecero.diego-leon.workers.dev'
export const AUTOR = 'Diego León'

const diagramaTresSi = `
<svg class="diagrama" viewBox="0 0 600 510" role="img" aria-labelledby="dg-t dg-d">
  <title id="dg-t">Los Tres Sí</title>
  <desc id="dg-d">Tres círculos: talento (¿Lo sé hacer?), pasión (¿Me gusta hacerlo?) y mercado (¿Alguien lo paga?). Talento y pasión sin mercado es un pasatiempo; talento y mercado sin pasión, una chamba que cansa; pasión y mercado sin talento, un sueño por aprender. Donde se cruzan los tres está tu Punto Cero.</desc>
  <circle class="c-talento" cx="215" cy="195" r="150"/>
  <circle class="c-pasion" cx="385" cy="195" r="150"/>
  <circle class="c-mercado" cx="300" cy="340" r="150"/>
  <text class="t-fuerza" x="160" y="160">Talento</text><text class="t-preg" x="160" y="182">¿Lo sé hacer?</text>
  <text class="t-fuerza" x="440" y="160">Pasión</text><text class="t-preg" x="440" y="182">¿Me gusta hacerlo?</text>
  <text class="t-fuerza" x="300" y="440">Mercado</text><text class="t-preg" x="300" y="462">¿Alguien lo paga?</text>
  <text class="t-zona" x="300" y="128">Pasatiempo</text>
  <text class="t-zona" x="215" y="300">Chamba</text><text class="t-zona" x="215" y="316">que cansa</text>
  <text class="t-zona" x="385" y="300">Sueño por</text><text class="t-zona" x="385" y="316">aprender</text>
  <circle class="centro" cx="300" cy="245" r="42"/>
  <text class="t-centro" x="300" y="241">Punto</text><text class="t-centro" x="300" y="259">Cero</text>
</svg>`

export const ETAPAS = [
  { id: 'c', letra: 'C', nombre: 'Conócete', pasos: [[1, 'Tú, el emprendedor']], pregunta: '¿Con qué cuento?' },
  { id: 'e', letra: 'E', nombre: 'Escucha', pasos: [[2, 'Posibles usuarios'], [3, 'Puntos de dolor'], [4, 'Valida el problema'], [5, 'Análisis de la competencia']], pregunta: '¿Qué problema real existe y quién más lo intenta resolver?' },
  { id: 'r', letra: 'R', nombre: 'Resuelve', pasos: [[6, 'Solucionador de problemas'], [7, 'Creación y validación de la idea'], [8, 'Reingeniería']], pregunta: '¿Mi solución funciona y la pagarían?' },
  { id: 'o', letra: 'O', nombre: 'Organiza', pasos: [[9, 'Modelo de negocio y números'], [10, 'Plan de posicionamiento'], [11, 'KPI']], pregunta: '¿Cómo gano dinero, cómo me conocen y cómo sé que voy bien?' },
  { id: 'go', letra: 'GO', nombre: 'Arranca', pasos: [[12, "Let's go"]], pregunta: '¿Qué hago el lunes, quién lo hace y cuándo?' },
]

const lienzoEtapas = (conPasos) => `
<div class="lienzo lienzo--5" role="list" aria-label="De CERO a GO: cinco etapas">
  ${ETAPAS.map((e) => `
  <section class="celda etapa etapa--${e.id}" role="listitem" aria-label="${e.letra}: ${e.nombre}">
    <span class="etapa__letra" aria-hidden="true">${e.letra}</span>
    <span class="etapa__nombre">${e.nombre}</span>
    <span class="etapa__pregunta">${e.pregunta}</span>
    ${conPasos ? `<ol>${e.pasos.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join('')}</ol>` : `<span class="pag">${e.pasos.length === 1 ? `Paso ${e.pasos[0][0]}` : `Pasos ${e.pasos[0][0]}–${e.pasos.at(-1)[0]}`}</span>`}
  </section>`).join('')}
</div>`

const cita = (texto, pagina) => `<p class="cita">${texto}</p><span class="pag">Desde Cero, p. ${pagina}</span>`

export const PAGINAS = [
  {
    ruta: '/',
    nav: null,
    titulo: 'Desde Cero · Un método para emprender con lo que sabes, lo que te gusta y lo que el mercado necesita',
    descripcion: 'Desde Cero es un método de doce pasos de Diego León para convertir lo que sabes hacer y lo que te apasiona en un negocio que la gente necesita y está dispuesta a pagar.',
    citas: [
      ['Desde Cero es un método de doce pasos para convertir lo que sabes hacer y lo que te apasiona en un negocio que la gente necesita y está dispuesta a pagar.', 11],
      ['no empezar vacío, sino empezar con todo lo que ya traes.', 19],
      ['Desde Cero empieza por la persona.', 12],
      ['Donde contestas los tres "sí" está tu Punto Cero: el lugar correcto para empezar.', 11],
      ['Los doce pasos se agrupan en cinco etapas. Sus iniciales forman el nombre del método: De CERO a GO.', 13],
    ],
    cuerpo: () => `
<div class="lienzo lienzo--3">
  <section class="celda celda--ancha heroe-rejilla">
  <div class="heroe">
    <p class="etiqueta">Un método para emprender con lo que sabes, lo que te gusta y lo que el mercado necesita</p>
    <h1>Desde <span>Cero</span></h1>
    <p class="entrada">Desde Cero es un método de doce pasos para convertir lo que sabes hacer y lo que te apasiona en un negocio que la gente necesita y está dispuesta a pagar. <span class="pag">p. 11</span></p>
    <div class="acciones">
      <a class="boton boton--principal" href="/app/">Entrar al cuaderno</a>
      <a class="boton" href="/de-cero-a-go/">Ver los doce pasos</a>
    </div>
  </div>
  <div class="heroe__diagrama celda--suave">${diagramaTresSi}</div>
  </section>
  <section class="celda">
    <p class="etiqueta"><b>01</b> · Qué significa</p>
    <h3>Empezar desde cero</h3>
    ${cita('no empezar vacío, sino empezar con todo lo que ya traes.', 19)}
  </section>
  <section class="celda">
    <p class="etiqueta"><b>02</b> · Por dónde empieza</p>
    <h3>Por la persona</h3>
    ${cita('Desde Cero empieza por la persona.', 12)}
  </section>
  <section class="celda">
    <p class="etiqueta"><b>03</b> · Su idea central</p>
    <h3>Los Tres Sí</h3>
    <p>¿Lo sé hacer? ¿Me gusta hacerlo? ¿Alguien lo paga?</p>
    <a class="mas" href="/tres-si/">Cómo encontrar tu Punto Cero →</a>
  </section>
</div>

<section class="lienzo lienzo--4" aria-labelledby="t-punto">
  <div class="celda celda--ancha">
    <p class="etiqueta">El diagrama</p>
    <h2 id="t-punto">Tu Punto Cero</h2>
    ${cita('Donde contestas los tres "sí" está tu Punto Cero: el lugar correcto para empezar.', 11)}
  </div>
  <div class="celda"><p class="etiqueta">Talento + pasión</p><h3>Un pasatiempo</h3><p class="suave">Te falta: mercado</p></div>
  <div class="celda"><p class="etiqueta">Talento + mercado</p><h3>Una chamba que cansa</h3><p class="suave">Te falta: pasión</p></div>
  <div class="celda"><p class="etiqueta">Pasión + mercado</p><h3>Un sueño por aprender</h3><p class="suave">Te falta: talento</p></div>
  <div class="celda celda--punto"><p class="etiqueta">Los tres</p><h3>Tu Punto Cero</h3><a class="mas" href="/tres-si/">Qué hacer en cada caso →</a></div>
</section>

<section aria-labelledby="t-cero-go">
  <div class="lienzo lienzo--3">
    <div class="celda celda--ancha">
      <p class="etiqueta">El nombre del método</p>
      <h2 id="t-cero-go">De CERO a GO</h2>
      ${cita('Los doce pasos se agrupan en cinco etapas. Sus iniciales forman el nombre del método: De CERO a GO.', 13)}
    </div>
  </div>
  ${lienzoEtapas(false)}
  <p><a class="mas" href="/de-cero-a-go/">Ver las cinco etapas y sus doce pasos →</a></p>
</section>

<div class="lienzo lienzo--2">
  <section class="celda">
    <p class="etiqueta">El autor</p>
    <h3>${AUTOR}</h3>
    <p>Egresado de la carrera de Administración del Centro Universitario de la Costa Sur.</p>
    <a class="mas" href="/autor/">Conoce al autor →</a>
  </section>
  <section class="celda celda--suave">
    <p class="etiqueta">El cuaderno</p>
    <h3>Haz los pasos mientras lees</h3>
    <p>El cuaderno en línea te lleva paso a paso con las instrucciones del libro y guarda lo que escribes.</p>
    <div class="acciones"><a class="boton boton--principal" href="/app/">Entrar al cuaderno</a></div>
  </section>
</div>`,
  },
  {
    ruta: '/tres-si/',
    nav: 'Los Tres Sí',
    titulo: 'Los Tres Sí y tu Punto Cero · Desde Cero',
    descripcion: '¿Lo sé hacer? ¿Me gusta hacerlo? ¿Alguien lo paga? Talento, pasión y mercado se cruzan en tu Punto Cero: el lugar correcto para empezar a emprender.',
    citas: [
      ['Su idea central son los Tres Sí. Antes de emprender cualquier cosa, contesta tres preguntas:', 11],
      ['Donde contestas los tres "sí" está tu Punto Cero: el lugar correcto para empezar. No es un punto de llegada, es tu punto de partida.', 11],
      ['Cuando falla un sí, el diagrama te dice qué tienes en realidad:', 12],
      ['Tienes ganas, pero otros lo resuelven mejor que tú.', 11],
      ['Puedes hacerlo, pero lo abandonas al primer mes malo.', 11],
      ['Lo haces bien y con gusto, pero nadie lo compra.', 11],
      ['Busca quién tiene un problema que tu talento resuelva (pasos 2 a 4).', 12],
      ['Busca qué parte del trabajo sí te mueve y construye el negocio alrededor de ella.', 12],
      ['Aprende, asóciate con quien sabe o empieza como ayudante de alguien que ya lo hace.', 12],
      ['El mercado necesita muchas cosas; en este libro solo cuentan las que alguien está dispuesto a pagar.', 11],
    ],
    cuerpo: () => `
<div class="lienzo lienzo--2">
  <section class="celda">
    <p class="etiqueta">La idea central</p>
    <h1>Los Tres Sí</h1>
    ${cita('Su idea central son los Tres Sí. Antes de emprender cualquier cosa, contesta tres preguntas:', 11)}
    ${cita('Donde contestas los tres "sí" está tu Punto Cero: el lugar correcto para empezar. No es un punto de llegada, es tu punto de partida.', 11)}
  </section>
  <section class="celda celda--suave">${diagramaTresSi}</section>
</div>
<div class="lienzo lienzo--3">
  <section class="celda"><p class="etiqueta">Talento</p><h3>¿Lo sé hacer?</h3><p class="suave">Si contestas que no:</p>${cita('Tienes ganas, pero otros lo resuelven mejor que tú.', 11)}</section>
  <section class="celda"><p class="etiqueta">Pasión</p><h3>¿Me gusta hacerlo?</h3><p class="suave">Si contestas que no:</p>${cita('Puedes hacerlo, pero lo abandonas al primer mes malo.', 11)}</section>
  <section class="celda"><p class="etiqueta">Mercado</p><h3>¿Alguien lo paga?</h3><p class="suave">Si contestas que no:</p>${cita('Lo haces bien y con gusto, pero nadie lo compra.', 11)}</section>
  <section class="celda celda--ancha celda--suave">${cita('El mercado necesita muchas cosas; en este libro solo cuentan las que alguien está dispuesto a pagar.', 11)}</section>
</div>
<div class="lienzo">
  <section class="celda">
    <p class="etiqueta">Cuando falla un sí</p>
    <h2>Qué tienes en realidad</h2>
    ${cita('Cuando falla un sí, el diagrama te dice qué tienes en realidad:', 12)}
    <table class="tabla">
      <thead><tr><th>Tienes</th><th>Te falta</th><th>Lo que tienes es…</th><th>Qué hacer</th></tr></thead>
      <tbody>
        <tr><td>Talento + pasión</td><td data-col="Te falta">Mercado</td><td data-col="Es">Un pasatiempo</td><td data-col="Qué hacer">Busca quién tiene un problema que tu talento resuelva (pasos 2 a 4).</td></tr>
        <tr><td>Talento + mercado</td><td data-col="Te falta">Pasión</td><td data-col="Es">Una chamba que cansa</td><td data-col="Qué hacer">Busca qué parte del trabajo sí te mueve y construye el negocio alrededor de ella.</td></tr>
        <tr><td>Pasión + mercado</td><td data-col="Te falta">Talento</td><td data-col="Es">Un sueño por aprender</td><td data-col="Qué hacer">Aprende, asóciate con quien sabe o empieza como ayudante de alguien que ya lo hace.</td></tr>
        <tr class="destacada"><td>Los tres</td><td data-col="Te falta">—</td><td data-col="Es">Tu Punto Cero</td><td data-col="Qué hacer">Avanza al paso 2.</td></tr>
      </tbody>
    </table>
    <span class="pag">Desde Cero, p. 12</span>
    <div class="acciones"><a class="boton boton--principal" href="/app/">Haz tu prueba de los Tres Sí</a></div>
  </section>
</div>`,
  },
  {
    ruta: '/de-cero-a-go/',
    nav: 'De CERO a GO',
    titulo: 'De CERO a GO: cinco etapas, doce pasos · Desde Cero',
    descripcion: 'Conócete, Escucha, Resuelve, Organiza y Arranca: las cinco etapas y los doce pasos del método Desde Cero para emprender, con la pregunta que responde cada una.',
    citas: [
      ['Los doce pasos se agrupan en cinco etapas. Sus iniciales forman el nombre del método: De CERO a GO.', 13],
      ['La etapa más larga se llama Escucha, y no es casualidad: es la que la mayoría de los emprendedores se salta.', 13],
      ['Lo que dicen no es lo que pagan.', 14],
      ['El paso 4, validar el problema, te obliga a hablar con personas reales antes de construir nada. Es el paso más barato del método y el que más dinero ahorra.', 14],
    ],
    cuerpo: () => `
<div class="lienzo">
  <section class="celda">
    <p class="etiqueta">Cinco etapas · doce pasos</p>
    <h1>De CERO <span>a GO</span></h1>
    ${cita('Los doce pasos se agrupan en cinco etapas. Sus iniciales forman el nombre del método: De CERO a GO.', 13)}
  </section>
</div>
${lienzoEtapas(true)}
<div class="lienzo lienzo--2">
  <section class="celda">
    <p class="etiqueta">La etapa más larga</p>
    <h3>Escucha</h3>
    ${cita('La etapa más larga se llama Escucha, y no es casualidad: es la que la mayoría de los emprendedores se salta.', 13)}
  </section>
  <section class="celda">
    <p class="etiqueta">La frase que lo resume</p>
    <h3>Lo que dicen no es lo que pagan.</h3>
    ${cita('El paso 4, validar el problema, te obliga a hablar con personas reales antes de construir nada. Es el paso más barato del método y el que más dinero ahorra.', 14)}
  </section>
</div>
<div class="acciones"><a class="boton boton--principal" href="/app/">Empieza por el paso 1</a></div>`,
  },
  {
    ruta: '/autor/',
    nav: 'El autor',
    titulo: 'Diego León, autor de Desde Cero',
    descripcion: 'Diego León es egresado de la carrera de Administración del Centro Universitario de la Costa Sur y autor de Desde Cero, un método de doce pasos para emprender.',
    citas: [
      ['Es administrador de formación. Después de perder un millón y medio de pesos intentando construir un punto de venta sin ser desarrollador, empezó otra vez desde lo que sí sabía hacer: entender negocios y datos.', 151],
      ['Desde Cero nació como un taller práctico para responder una pregunta: ¿por qué falla uno?', 151],
      ['Yo también empecé desde cero.', 5],
    ],
    cuerpo: () => `
<div class="lienzo lienzo--2">
  <section class="celda">
    <p class="etiqueta">El autor</p>
    <h1 class="autor__nombre">${AUTOR}</h1>
    <p class="autor__dato">Egresado de la carrera de Administración del Centro Universitario de la Costa Sur.</p>
  </section>
  <section class="celda celda--suave">
    <p class="etiqueta">En sus palabras</p>
    ${cita('Yo también empecé desde cero.', 5)}
  </section>
  <section class="celda">
    <p class="etiqueta">Sobre el autor</p>
    ${cita('Es administrador de formación. Después de perder un millón y medio de pesos intentando construir un punto de venta sin ser desarrollador, empezó otra vez desde lo que sí sabía hacer: entender negocios y datos.', 151)}
  </section>
  <section class="celda">
    <p class="etiqueta">Por qué nació el método</p>
    ${cita('Desde Cero nació como un taller práctico para responder una pregunta: ¿por qué falla uno?', 151)}
  </section>
</div>
<div class="acciones"><a class="boton boton--principal" href="/app/">Entrar al cuaderno</a><a class="boton" href="/tres-si/">Los Tres Sí</a></div>`,
  },
]
