-- Migración 012_r1_foda_personas · aditiva (sin DROP)
-- Proyecto: Desde Cero · generado por cerebro.cjs desde docs/cerebro.json (no editar a mano)

begin;

create table if not exists public.foda_personal (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id),
  cuadrante text not null check (cuadrante in ('fortaleza', 'debilidad', 'oportunidad', 'amenaza')),
  frase text not null,
  me_lo_dijeron_otros boolean,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_foda_personal_usuario_id on public.foda_personal (usuario_id);
alter table public.foda_personal enable row level security;
-- Políticas RLS de foda_personal: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.respuestas_personas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id),
  relacion text not null check (relacion in ('trabajo_conmigo', 'familiar', 'amigo')),
  nombre text,
  respuesta text not null,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_respuestas_personas_usuario_id on public.respuestas_personas (usuario_id);
alter table public.respuestas_personas enable row level security;
-- Políticas RLS de respuestas_personas: generar con la skill rls-multiempresa (no incluidas aquí).

commit;
