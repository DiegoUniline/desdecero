-- Migración 004_r1_endurecer_funciones · aditiva (solo quita permisos) · R1
-- Origen: revisión de seguridad de Supabase tras aplicar 001–003 (lint 0028/0029).
-- Las funciones de trigger no deben poder llamarse por /rest/v1/rpc. Los triggers siguen funcionando:
-- Postgres no revisa EXECUTE al disparar un trigger.
revoke execute on function public.alta_usuario_nuevo(), public.validar_dueno_alumno(), public.validar_mismo_proyecto(),
  public.auditar_fila(), public.calc_meses_pista(), public.calc_puntos_dolor(), public.calc_resultado_idea()
  from public, anon, authenticated;
-- es_mi_proyecto / es_mi_avance: las usan las políticas RLS, por eso authenticated conserva EXECUTE.
-- Riesgo aceptado: solo responden si un id es del propio alumno (no exponen datos de otros).
-- REVERSA: grant execute on function ... to public;
