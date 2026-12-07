-- Migración 014_r1_medible · aditiva (sin DROP)
-- Proyecto: Desde Cero · generado por cerebro.cjs desde docs/cerebro.json (no editar a mano)

begin;

alter table public.dolores add column if not exists afirmacion text;

create table if not exists public.evidencias_pasion (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id),
  evidencia text not null,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_evidencias_pasion_usuario_id on public.evidencias_pasion (usuario_id);
alter table public.evidencias_pasion enable row level security;
-- Políticas RLS de evidencias_pasion: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.amenazas_oportunidades (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos(id),
  tipo text not null check (tipo in ('amenaza', 'oportunidad')),
  texto text not null,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_amenazas_oportunidades_proyecto_id on public.amenazas_oportunidades (proyecto_id);
alter table public.amenazas_oportunidades enable row level security;
-- Políticas RLS de amenazas_oportunidades: generar con la skill rls-multiempresa (no incluidas aquí).

commit;
