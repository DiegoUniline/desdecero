-- Migración 006 · quita 2 índices repetidos (mismo campo que ix_ideas_usuario_id e ix_avance_pasos_proyecto_id).
-- Autorizada: «CONFIRMO quitar indices duplicados» (dueño, 2026-12-06). Aplicada en Supabase Desdecero.
drop index if exists public.ix_ideas_usuario;
drop index if exists public.ix_avance_pasos_proyecto;
-- REVERSA: create index ix_ideas_usuario on public.ideas (usuario_id); create index ix_avance_pasos_proyecto on public.avance_pasos (proyecto_id);
