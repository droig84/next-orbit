create table ediciones (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  activa boolean not null default false,
  creada_en timestamptz not null default now()
);
create unique index ediciones_una_activa on ediciones (activa) where activa;

create table participantes (
  id uuid primary key default gen_random_uuid(),
  correo text not null unique check (correo = lower(btrim(correo)) and correo like '%_@_%'),
  nombre text not null check (btrim(nombre) <> ''),
  pais text,
  telefono text,
  -- Nula mientras la persona no haya creado su clave: en ese estado rige la clave inicial.
  clave_hash text,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table inscripciones (
  id uuid primary key default gen_random_uuid(),
  edicion_id uuid not null references ediciones,
  participante_id uuid not null references participantes,
  -- Primer ingreso con clave propia. Resuelve los empates del ranking y no cambia al restablecer.
  activada_en timestamptz,
  unique (edicion_id, participante_id),
  unique (id, edicion_id)
);
create index inscripciones_participante on inscripciones (participante_id);

create table modulos (
  id uuid primary key default gen_random_uuid(),
  edicion_id uuid not null references ediciones,
  posicion integer not null check (posicion > 0),
  nombre text,
  unique (edicion_id, posicion),
  unique (id, edicion_id)
);

create table actividades (
  id uuid primary key default gen_random_uuid(),
  edicion_id uuid not null,
  modulo_id uuid not null,
  tipo text not null check (tipo in ('acceso', 'contenido', 'encuesta', 'trivia', 'foto', 'manual')),
  titulo text not null,
  puntos integer not null default 1000 check (puntos >= 0),
  -- Nula o futura: la actividad todavía no se ve ni cuenta para encender el módulo.
  publicada_en timestamptz,
  foreign key (modulo_id, edicion_id) references modulos (id, edicion_id),
  unique (id, edicion_id)
);
create index actividades_modulo on actividades (modulo_id);
-- La actividad que se completa al crear la clave propia.
create unique index actividades_un_acceso on actividades (edicion_id) where tipo = 'acceso';

create table completaciones (
  inscripcion_id uuid not null,
  actividad_id uuid not null,
  edicion_id uuid not null,
  bono numeric not null default 0 check (bono >= 0),
  completada_en timestamptz not null default now(),
  -- Una actividad cuenta una sola vez por persona, aunque el envío se repita.
  primary key (inscripcion_id, actividad_id),
  -- La edición compartida impide completar actividades de otra edición.
  foreign key (inscripcion_id, edicion_id) references inscripciones (id, edicion_id),
  foreign key (actividad_id, edicion_id) references actividades (id, edicion_id)
);
create index completaciones_actividad on completaciones (actividad_id);

create table sesiones (
  token_hash text primary key,
  participante_id uuid not null references participantes on delete cascade,
  expira_en timestamptz not null
);
create index sesiones_participante on sesiones (participante_id);

create table intentos_acceso (
  correo text primary key,
  intentos integer not null,
  ventana_desde timestamptz not null
);

-- Solo el servidor accede a los datos. Sin políticas, RLS cierra la API pública de Supabase.
alter table ediciones enable row level security;
alter table participantes enable row level security;
alter table inscripciones enable row level security;
alter table modulos enable row level security;
alter table actividades enable row level security;
alter table completaciones enable row level security;
alter table sesiones enable row level security;
alter table intentos_acceso enable row level security;
