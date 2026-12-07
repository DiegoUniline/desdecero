import type { Proyecto } from '../datos/tipos'

export type CampoAccion = keyof Pick<Proyecto, 'accion_eliminar' | 'accion_reducir' | 'accion_incrementar' | 'accion_crear'>

/** Los cuatro parámetros y sus preguntas, tal cual la tabla del libro (p. 64, D-043 · D-056). */
export const ACCIONES: { campo: CampoAccion; parametro: string; pregunta: string }[] = [
  { campo: 'accion_eliminar', parametro: 'Eliminar', pregunta: '¿Qué da por hecho la competencia que al usuario no le importa o le molesta?' },
  { campo: 'accion_reducir', parametro: 'Reducir', pregunta: '¿Qué está por encima de lo que el usuario necesita, y lo encarece o lo complica?' },
  { campo: 'accion_incrementar', parametro: 'Aumentar', pregunta: '¿Qué le importa mucho al usuario y hoy recibe poco?' },
  { campo: 'accion_crear', parametro: 'Crear', pregunta: '¿Qué no ofrece nadie y resolvería un dolor validado?' },
]
export const INTRO_ACCIONES = 'Toma lo que hace hoy tu competencia y hazte cuatro preguntas:'

export const accionesEscritas = (p: Proyecto) => ACCIONES.filter((a) => p[a.campo]?.trim()).length
