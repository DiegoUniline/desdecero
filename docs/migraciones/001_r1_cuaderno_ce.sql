-- Migración 001_r1_cuaderno_ce · aditiva (sin DROP)
-- Proyecto: Desde Cero · generado por cerebro.cjs desde docs/cerebro.json (no editar a mano)

begin;

create table if not exists public.usuarios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  telefono text,
  foto text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
alter table public.usuarios enable row level security;
-- Políticas RLS de usuarios: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.perfiles_emprendedor (
  id uuid primary key default gen_random_uuid(),
  habilidades_tecnicas text,
  habilidades_personales text,
  para_que_me_buscan text,
  pasion text,
  fortalezas text,
  debilidades text,
  oportunidades text,
  amenazas text,
  horas_semana numeric(14,4),
  dinero_arriesgable numeric(14,2),
  gasto_minimo_mensual numeric(14,2),
  meses_pista numeric(14,4),
  conclusion text,
  usuario_id uuid not null references public.usuarios(id),
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create unique index if not exists ux_perfiles_emprendedor_usuario_id on public.perfiles_emprendedor (usuario_id);
create index if not exists ix_perfiles_emprendedor_usuario_id on public.perfiles_emprendedor (usuario_id);
alter table public.perfiles_emprendedor enable row level security;
-- Políticas RLS de perfiles_emprendedor: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id),
  idea text not null,
  lo_se_hacer text check (lo_se_hacer in ('si', 'no')),
  me_gusta text check (me_gusta in ('si', 'no')),
  alguien_lo_paga text check (alguien_lo_paga in ('si', 'no', 'no_se')),
  comentario text,
  resultado text check (resultado in ('pasatiempo', 'chamba_que_cansa', 'sueno_por_aprender', 'punto_cero', 'posible_punto_cero', 'sin_resultado')),
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_ideas_usuario_id on public.ideas (usuario_id);
alter table public.ideas enable row level security;
-- Políticas RLS de ideas: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.proyectos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id),
  idea_id uuid references public.ideas(id),
  nombre text not null,
  descripcion text,
  dolores_afirmaciones text,
  meta_confirman integer,
  meta_entrevistas integer,
  guion_entrevista text,
  decision_validacion text check (decision_validacion in ('seguir', 'ajustar_dolor', 'regresar_paso_2')),
  accion_eliminar text,
  accion_reducir text,
  accion_incrementar text,
  accion_crear text,
  amenazas_competencia text,
  oportunidades_competencia text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_proyectos_usuario_id on public.proyectos (usuario_id);
create index if not exists ix_proyectos_idea_id on public.proyectos (idea_id);
alter table public.proyectos enable row level security;
-- Políticas RLS de proyectos: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.usuarios_objetivo (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos(id),
  grupo text not null,
  quien_usa text,
  quien_paga text,
  puedo_llegar boolean,
  tienen_con_que_pagar boolean,
  habilidades_sirven boolean,
  elegido boolean,
  por_que_elegido text,
  persona_nombre text,
  persona_edad integer,
  persona_lugar text,
  persona_situacion text,
  piensa_siente text,
  ve_oye text,
  dice_hace text,
  le_frustra text,
  quiere_lograr text,
  donde_encontrarlo text,
  suposiciones text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_usuarios_objetivo_proyecto_id on public.usuarios_objetivo (proyecto_id);
alter table public.usuarios_objetivo enable row level security;
-- Políticas RLS de usuarios_objetivo: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.dolores (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos(id),
  usuario_objetivo_id uuid not null references public.usuarios_objetivo(id),
  dolor text not null,
  consecuencia text,
  lo_que_ya_intento text,
  cuanto_le_cuesta text,
  frecuencia integer,
  intensidad integer,
  puntos integer,
  para_validar boolean,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_dolores_proyecto_id on public.dolores (proyecto_id);
create index if not exists ix_dolores_usuario_objetivo_id on public.dolores (usuario_objetivo_id);
alter table public.dolores enable row level security;
-- Políticas RLS de dolores: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.entrevistas (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos(id),
  usuario_objetivo_id uuid not null references public.usuarios_objetivo(id),
  fecha date,
  entrevistado text,
  es_conocido boolean,
  ultima_vez text,
  cuanto_le_costo text,
  ha_pagado boolean,
  que_ha_probado text,
  frase_textual text,
  sorpresa text,
  recomienda_a text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_entrevistas_proyecto_id on public.entrevistas (proyecto_id);
create index if not exists ix_entrevistas_usuario_objetivo_id on public.entrevistas (usuario_objetivo_id);
alter table public.entrevistas enable row level security;
-- Políticas RLS de entrevistas: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.entrevista_dolores (
  id uuid primary key default gen_random_uuid(),
  entrevista_id uuid not null references public.entrevistas(id),
  dolor_id uuid not null references public.dolores(id),
  confirmo boolean not null,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_entrevista_dolores_entrevista_id on public.entrevista_dolores (entrevista_id);
create index if not exists ix_entrevista_dolores_dolor_id on public.entrevista_dolores (dolor_id);
alter table public.entrevista_dolores enable row level security;
-- Políticas RLS de entrevista_dolores: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.competidores (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos(id),
  nombre text not null,
  tipo text not null check (tipo in ('directa', 'indirecta', 'alternativa')),
  que_ofrece text,
  precio text,
  como_vende text,
  que_hace_bien text,
  que_le_falta text,
  que_dicen_clientes text,
  le_compre boolean,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_competidores_proyecto_id on public.competidores (proyecto_id);
alter table public.competidores enable row level security;
-- Políticas RLS de competidores: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.criterios_comparacion (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos(id),
  criterio text not null,
  mi_oferta text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_criterios_comparacion_proyecto_id on public.criterios_comparacion (proyecto_id);
alter table public.criterios_comparacion enable row level security;
-- Políticas RLS de criterios_comparacion: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.calificaciones_competencia (
  id uuid primary key default gen_random_uuid(),
  criterio_id uuid not null references public.criterios_comparacion(id),
  competidor_id uuid not null references public.competidores(id),
  calificacion text check (calificacion in ('bien', 'regular', 'mal')),
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_calificaciones_competencia_criterio_id on public.calificaciones_competencia (criterio_id);
create index if not exists ix_calificaciones_competencia_competidor_id on public.calificaciones_competencia (competidor_id);
alter table public.calificaciones_competencia enable row level security;
-- Políticas RLS de calificaciones_competencia: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.pasos_metodo (
  id uuid primary key default gen_random_uuid(),
  numero integer not null,
  etapa text not null check (etapa in ('C', 'E', 'R', 'O', 'GO')),
  titulo text not null,
  pregunta text,
  idea_clave text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create unique index if not exists ux_pasos_metodo_numero on public.pasos_metodo (numero);
alter table public.pasos_metodo enable row level security;
-- Políticas RLS de pasos_metodo: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.ejemplos_paso (
  id uuid primary key default gen_random_uuid(),
  paso_id uuid not null references public.pasos_metodo(id),
  caso text not null,
  texto text not null,
  orden integer,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_ejemplos_paso_paso_id on public.ejemplos_paso (paso_id);
alter table public.ejemplos_paso enable row level security;
-- Políticas RLS de ejemplos_paso: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  paso_id uuid not null references public.pasos_metodo(id),
  texto text not null,
  orden integer,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_checklist_items_paso_id on public.checklist_items (paso_id);
alter table public.checklist_items enable row level security;
-- Políticas RLS de checklist_items: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.avance_pasos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id),
  proyecto_id uuid references public.proyectos(id),
  paso_id uuid not null references public.pasos_metodo(id),
  estado text not null check (estado in ('sin_iniciar', 'en_progreso', 'terminado')),
  terminado_at timestamptz,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_avance_pasos_usuario_id on public.avance_pasos (usuario_id);
create index if not exists ix_avance_pasos_proyecto_id on public.avance_pasos (proyecto_id);
create index if not exists ix_avance_pasos_paso_id on public.avance_pasos (paso_id);
alter table public.avance_pasos enable row level security;
-- Políticas RLS de avance_pasos: generar con la skill rls-multiempresa (no incluidas aquí).

create table if not exists public.avance_checklist (
  id uuid primary key default gen_random_uuid(),
  avance_paso_id uuid not null references public.avance_pasos(id),
  checklist_item_id uuid not null references public.checklist_items(id),
  marcado boolean not null,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid
);
create index if not exists ix_avance_checklist_avance_paso_id on public.avance_checklist (avance_paso_id);
create index if not exists ix_avance_checklist_checklist_item_id on public.avance_checklist (checklist_item_id);
alter table public.avance_checklist enable row level security;
-- Políticas RLS de avance_checklist: generar con la skill rls-multiempresa (no incluidas aquí).

commit;
