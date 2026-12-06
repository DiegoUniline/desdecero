-- Migración 003_009_r1_guia_libro · aditiva (sin DROP)
-- Proyecto: Desde Cero · generado por cerebro.cjs desde docs/cerebro.json (no editar a mano)

begin;

alter table public.pasos_metodo add column if not exists pagina_inicio integer;
alter table public.pasos_metodo add column if not exists pagina_fin integer;

create table if not exists public.guia_pasos (
  id uuid primary key default gen_random_uuid(),
  paso_id uuid not null references public.pasos_metodo(id),
  seccion text not null check (seccion in ('como_se_hace', 'herramienta', 'ejercicio', 'ver_en_libro')),
  orden integer not null,
  texto text not null,
  pagina integer not null,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_guia_pasos_paso_id on public.guia_pasos (paso_id);
alter table public.guia_pasos enable row level security;
-- Políticas RLS de guia_pasos: generar con la skill rls-multiempresa (no incluidas aquí).

commit;
