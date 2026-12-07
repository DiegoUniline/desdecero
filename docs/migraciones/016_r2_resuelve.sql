-- Migración 016_r2_resuelve · aditiva (sin DROP)
-- Proyecto: Desde Cero · generado por cerebro.cjs desde docs/cerebro.json (no editar a mano)

begin;

alter table public.proyectos add column if not exists limite_vueltas integer;

create table if not exists public.cruces_dolor_habilidad (
  id uuid primary key default gen_random_uuid(),
  dolor_id uuid not null references public.dolores(id),
  habilidad_id uuid not null references public.habilidades(id),
  como_lo_resuelve text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_cruces_dolor_habilidad_dolor_id on public.cruces_dolor_habilidad (dolor_id);
create index if not exists ix_cruces_dolor_habilidad_habilidad_id on public.cruces_dolor_habilidad (habilidad_id);
alter table public.cruces_dolor_habilidad enable row level security;
-- Políticas RLS de cruces_dolor_habilidad: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.propuestas_valor (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos(id),
  para_quien text,
  su_dolor text,
  nombre_solucion text,
  que_es text,
  beneficio text,
  alternativa text,
  diferencia text,
  que_recibe text,
  como_lo_recibe text,
  que_cambia text,
  paso_cinco_segundos boolean,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create unique index if not exists ux_propuestas_valor_proyecto_id on public.propuestas_valor (proyecto_id);
create index if not exists ix_propuestas_valor_proyecto_id on public.propuestas_valor (proyecto_id);
alter table public.propuestas_valor enable row level security;
-- Políticas RLS de propuestas_valor: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.no_hare (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos(id),
  texto text not null,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_no_hare_proyecto_id on public.no_hare (proyecto_id);
alter table public.no_hare enable row level security;
-- Políticas RLS de no_hare: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.pruebas (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos(id),
  numero integer not null,
  tipo text not null check (tipo in ('preventa', 'servicio_manual', 'piloto', 'pagina_interes', 'prototipo')),
  pieza_cambiada text check (pieza_cambiada in ('usuario', 'dolor', 'solucion', 'precio_forma_pago', 'canal')),
  que_cambie text,
  por_que text,
  precio_prueba numeric(14,2),
  forma_pago text,
  meta_que_mide text,
  meta_cuanto integer,
  meta_fecha date,
  meta_escrita_el timestamptz,
  resultado_texto text,
  decision text check (decision in ('seguir', 'cambiar_rumbo', 'detenerte')),
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_pruebas_proyecto_id on public.pruebas (proyecto_id);
alter table public.pruebas enable row level security;
-- Políticas RLS de pruebas: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.prueba_dolores (
  id uuid primary key default gen_random_uuid(),
  prueba_id uuid not null references public.pruebas(id),
  dolor_id uuid not null references public.dolores(id),
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_prueba_dolores_prueba_id on public.prueba_dolores (prueba_id);
create index if not exists ix_prueba_dolores_dolor_id on public.prueba_dolores (dolor_id);
alter table public.prueba_dolores enable row level security;
-- Políticas RLS de prueba_dolores: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.prueba_alcance (
  id uuid primary key default gen_random_uuid(),
  prueba_id uuid not null references public.pruebas(id),
  tipo text not null check (tipo in ('incluye', 'no_incluye')),
  texto text not null,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_prueba_alcance_prueba_id on public.prueba_alcance (prueba_id);
alter table public.prueba_alcance enable row level security;
-- Políticas RLS de prueba_alcance: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.ofrecimientos (
  id uuid primary key default gen_random_uuid(),
  prueba_id uuid not null references public.pruebas(id),
  nombre text not null,
  fecha date,
  resultado text not null check (resultado in ('pago_aparto', 'lo_pensara', 'no')),
  monto numeric(14,2),
  objecion text check (objecion in ('caro', 'lo_pensare', 'ya_tengo', 'ahorita_no', 'y_si_no_funciona', 'otra')),
  que_dijo text,
  siguiente_contacto date,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_ofrecimientos_prueba_id on public.ofrecimientos (prueba_id);
alter table public.ofrecimientos enable row level security;
-- Políticas RLS de ofrecimientos: generar con la skill rls-multiempresa (no incluidas aquí).

commit;
