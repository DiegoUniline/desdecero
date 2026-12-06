-- Migración 002_007_r1_habilidades · aditiva (sin DROP)
-- Proyecto: Desde Cero · generado por cerebro.cjs desde docs/cerebro.json (no editar a mano)

begin;

create table if not exists public.habilidades (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id),
  tipo text not null check (tipo in ('tecnica', 'personal')),
  habilidad text not null,
  nivel integer,
  me_lo_dijeron_otros boolean,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_habilidades_usuario_id on public.habilidades (usuario_id);
alter table public.habilidades enable row level security;
-- Políticas RLS de habilidades: generar con la skill rls-multiempresa (no incluidas aquí).

commit;
