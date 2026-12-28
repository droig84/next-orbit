create table administradores (
  id uuid primary key default gen_random_uuid(),
  correo text not null unique check (correo = lower(btrim(correo)) and correo like '%_@_%'),
  nombre text not null check (btrim(nombre) <> ''),
  clave_hash text not null,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table sesiones_equipo (
  token_hash text primary key,
  administrador_id uuid not null references administradores on delete cascade,
  expira_en timestamptz not null
);
create index sesiones_equipo_administrador on sesiones_equipo (administrador_id);

-- Distingue a quien el equipo agregó desde el panel de quien venía en la base.
alter table inscripciones add column alta_manual boolean not null default false;

alter table administradores enable row level security;
alter table sesiones_equipo enable row level security;
