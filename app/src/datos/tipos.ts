/** Filas de las tablas de R1 (docs/cerebro/cuaderno_ce.md). Solo los campos que usa la app. */
export interface Base {
  id: string
  activo: boolean
  created_at: string
}

export type SiNo = 'si' | 'no'
export type ResultadoIdea = 'pasatiempo' | 'chamba_que_cansa' | 'sueno_por_aprender' | 'punto_cero' | 'posible_punto_cero' | 'sin_resultado'
export type EstadoAvance = 'sin_iniciar' | 'en_progreso' | 'terminado'
export type Etapa = 'C' | 'E' | 'R' | 'O' | 'GO'

export interface PasoMetodo extends Base {
  numero: number
  etapa: Etapa
  titulo: string
  pregunta: string | null
  idea_clave: string | null
  pagina_inicio: number | null
  pagina_fin: number | null
}

export type SeccionGuia = 'como_se_hace' | 'herramienta' | 'ejercicio' | 'ver_en_libro'

/** Texto literal del libro con su página (D-043). Solo lectura para el alumno. */
export interface GuiaPaso extends Base {
  paso_id: string
  seccion: SeccionGuia
  orden: number
  texto: string
  pagina: number
}

export type TipoHabilidad = 'tecnica' | 'personal'

/** Habilidad del alumno (D-044): nivel 1–5 es agregado de la app, no del libro. */
export interface Habilidad extends Base {
  usuario_id: string
  tipo: TipoHabilidad
  habilidad: string
  nivel: number | null
  me_lo_dijeron_otros: boolean | null
}

export type CuadranteFoda = 'fortaleza' | 'debilidad' | 'oportunidad' | 'amenaza'

/** Frase del FODA personal (OT-16, libro p. 25; p. 30: al menos tres por cuadrante). */
export interface FraseFoda extends Base {
  usuario_id: string
  cuadrante: CuadranteFoda
  frase: string
  me_lo_dijeron_otros: boolean | null
}

export type RelacionPersona = 'trabajo_conmigo' | 'familiar' | 'amigo'

/** Respuesta de una de las tres personas a «¿Para qué me buscarías si tuvieras un problema?» (OT-16, libro p. 25). */
export interface RespuestaPersona extends Base {
  usuario_id: string
  relacion: RelacionPersona
  nombre: string | null
  respuesta: string
}

/** Evidencia de la pasión del alumno (OT-17, libro p. 25; p. 30: tres evidencias). */
export interface EvidenciaPasion extends Base {
  usuario_id: string
  evidencia: string
}

/** Amenaza u oportunidad frente a la competencia (OT-17, libro p. 56; p. 60: tres de cada una). */
export interface AmenazaOportunidad extends Base {
  proyecto_id: string
  tipo: 'amenaza' | 'oportunidad'
  texto: string
}

export interface ChecklistItem extends Base {
  paso_id: string
  texto: string
  orden: number | null
}

export interface AvancePaso extends Base {
  usuario_id: string
  proyecto_id: string | null
  paso_id: string
  estado: EstadoAvance
  terminado_at: string | null
}

export interface AvanceChecklist extends Base {
  avance_paso_id: string
  checklist_item_id: string
  marcado: boolean
}

export interface Perfil extends Base {
  usuario_id: string
  habilidades_tecnicas: string | null
  habilidades_personales: string | null
  para_que_me_buscan: string | null
  pasion: string | null
  fortalezas: string | null
  debilidades: string | null
  oportunidades: string | null
  amenazas: string | null
  horas_semana: number | null
  dinero_arriesgable: number | null
  gasto_minimo_mensual: number | null
  meses_pista: number | null
  conclusion: string | null
}

export interface Idea extends Base {
  usuario_id: string
  idea: string
  lo_se_hacer: SiNo | null
  me_gusta: SiNo | null
  alguien_lo_paga: SiNo | 'no_se' | null
  comentario: string | null
  resultado: ResultadoIdea | null
}

export interface Proyecto extends Base {
  usuario_id: string
  idea_id: string | null
  nombre: string
  descripcion: string | null
  dolores_afirmaciones: string | null
  meta_confirman: number | null
  meta_entrevistas: number | null
  guion_entrevista: string | null
  decision_validacion: 'seguir' | 'ajustar_dolor' | 'regresar_paso_2' | null
  accion_eliminar: string | null
  accion_reducir: string | null
  accion_incrementar: string | null
  accion_crear: string | null
  amenazas_competencia: string | null
  oportunidades_competencia: string | null
  /** Paso 8: «pon un límite de vueltas» (p. 84); vacío = sugerido 3. */
  limite_vueltas: number | null
}

export interface UsuarioObjetivo extends Base {
  proyecto_id: string
  grupo: string
  quien_usa: string | null
  quien_paga: string | null
  puedo_llegar: boolean | null
  tienen_con_que_pagar: boolean | null
  habilidades_sirven: boolean | null
  elegido: boolean | null
  por_que_elegido: string | null
  persona_nombre: string | null
  persona_edad: number | null
  persona_lugar: string | null
  persona_situacion: string | null
  piensa_siente: string | null
  ve_oye: string | null
  dice_hace: string | null
  le_frustra: string | null
  quiere_lograr: string | null
  donde_encontrarlo: string | null
  suposiciones: string | null
}

export interface Dolor extends Base {
  proyecto_id: string
  usuario_objetivo_id: string
  dolor: string
  consecuencia: string | null
  lo_que_ya_intento: string | null
  cuanto_le_cuesta: string | null
  frecuencia: number | null
  intensidad: number | null
  puntos: number | null
  para_validar: boolean | null
  /** Libro p. 48 y p. 53: el dolor escrito como afirmación comprobable (OT-17). */
  afirmacion: string | null
}

export interface Entrevista extends Base {
  proyecto_id: string
  usuario_objetivo_id: string
  fecha: string | null
  entrevistado: string | null
  es_conocido: boolean | null
  ultima_vez: string | null
  cuanto_le_costo: string | null
  ha_pagado: boolean | null
  que_ha_probado: string | null
  frase_textual: string | null
  sorpresa: string | null
  recomienda_a: string | null
}

export interface EntrevistaDolor extends Base {
  entrevista_id: string
  dolor_id: string
  confirmo: boolean
}

export interface Competidor extends Base {
  proyecto_id: string
  nombre: string
  tipo: 'directa' | 'indirecta' | 'alternativa'
  que_ofrece: string | null
  precio: string | null
  como_vende: string | null
  que_hace_bien: string | null
  que_le_falta: string | null
  que_dicen_clientes: string | null
  le_compre: boolean | null
}

export interface Criterio extends Base {
  proyecto_id: string
  criterio: string
  mi_oferta: string | null
}

export interface Calificacion extends Base {
  criterio_id: string
  competidor_id: string
  calificacion: 'bien' | 'regular' | 'mal' | null
}

export interface ResultadoValidacion {
  dolor_id: string
  proyecto_id: string
  dolor: string
  puntos: number | null
  preguntados: number
  confirmados: number
  meta_confirman: number | null
  meta_entrevistas: number | null
  cumple_meta: boolean | null
}

export interface ResumenEntrevistas {
  proyecto_id: string
  entrevistas: number
  con_no_conocidos: number
  ya_pagaron: number
}

/** R2 · Paso 6: cruce de un dolor validado con la habilidad que lo resuelve (libro p. 63). */
export interface CruceDolorHabilidad extends Base {
  dolor_id: string
  habilidad_id: string
  como_lo_resuelve: string | null
}

/** R2 · Paso 6: propuesta de valor (plantilla p. 64) y la solución en tres partes (p. 64). Una por proyecto. */
export interface PropuestaValor extends Base {
  proyecto_id: string
  para_quien: string | null
  su_dolor: string | null
  nombre_solucion: string | null
  que_es: string | null
  beneficio: string | null
  alternativa: string | null
  diferencia: string | null
  que_recibe: string | null
  como_lo_recibe: string | null
  que_cambia: string | null
  paso_cinco_segundos: boolean | null
}

/** R2 · Paso 6: lo que NO vas a hacer en la primera versión (p. 67). */
export interface NoHare extends Base {
  proyecto_id: string
  texto: string
}

export type TipoProducto = 'preventa' | 'servicio_manual' | 'piloto' | 'pagina_interes' | 'prototipo'
export type PiezaCambiada = 'usuario' | 'dolor' | 'solucion' | 'precio_forma_pago' | 'canal'
export type DecisionVuelta = 'seguir' | 'cambiar_rumbo' | 'detenerte'

/** R2 · Paso 7 (vuelta 1) y paso 8 (vueltas siguientes): una prueba con su producto mínimo y su meta (pp. 71–72, D-055). */
export interface Prueba extends Base {
  proyecto_id: string
  numero: number
  tipo: TipoProducto
  pieza_cambiada: PiezaCambiada | null
  que_cambie: string | null
  por_que: string | null
  precio_prueba: number | null
  forma_pago: string | null
  meta_que_mide: string | null
  meta_cuanto: number | null
  meta_fecha: string | null
  /** La pone la BD al registrar el primer ofrecimiento; desde ahí la meta ya no cambia (p. 79). */
  meta_escrita_el: string | null
  resultado_texto: string | null
  decision: DecisionVuelta | null
}

/** R2 · Paso 7: el dolor (uno o dos) que resuelve la prueba (p. 71). */
export interface PruebaDolor extends Base {
  prueba_id: string
  dolor_id: string
}

/** R2 · Paso 7: las dos listas «incluye / no incluye» (p. 72). */
export interface PruebaAlcance extends Base {
  prueba_id: string
  tipo: 'incluye' | 'no_incluye'
  texto: string
}

export type ResultadoOfrecimiento = 'pago_aparto' | 'lo_pensara' | 'no'
export type Objecion = 'caro' | 'lo_pensare' | 'ya_tengo' | 'ahorita_no' | 'y_si_no_funciona' | 'otra'

/** R2 · Paso 7: a quién se lo ofreciste y qué pasó; también es la lista de seguimiento (p. 77). */
export interface Ofrecimiento extends Base {
  prueba_id: string
  nombre: string
  fecha: string | null
  resultado: ResultadoOfrecimiento
  monto: number | null
  objecion: Objecion | null
  que_dijo: string | null
  siguiente_contacto: string | null
}
