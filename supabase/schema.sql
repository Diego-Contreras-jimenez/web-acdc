-- ============================================================================
-- Web ACDC — Esquema PostgreSQL, Políticas RLS y Storage para Supabase (Fase 2)
-- Ejecutar completo en el SQL Editor de tu proyecto Supabase.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Tipos enumerados
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.ambito_acdc as enum ('sev', 'cad');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.elaboracion_chicharron as enum ('caseros', 'externos', 'desconocido');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.tipo_mensaje_contacto as enum ('sugerencia_local', 'solicitud_socio', 'otro');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- 2. Tablas
-- ----------------------------------------------------------------------------

-- Socios de la ACDC (vinculados 1:1 con auth.users tras crear sus cuentas)
create table if not exists public.miembros (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  username text unique not null,
  nombre text not null,
  cargo text not null default 'Socio fundador',
  biografia text not null default '',
  rol text not null default 'miembro' check (rol in ('admin', 'miembro')),
  orden smallint not null default 1,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

-- Reseñas de bares y restaurantes (estancas por ámbito: 'sev' o 'cad')
create table if not exists public.resenas (
  id uuid primary key default gen_random_uuid(),
  ambito public.ambito_acdc not null,
  slug text not null,
  nombre_restaurante text not null,
  barrio_zona text not null,
  direccion text not null,
  enlace_maps text,
  fecha_visita date not null default current_date,
  precio_orientativo text,
  resumen text not null,
  texto_resena text not null,
  es_favorito boolean not null default false,
  para_comer_alli boolean not null default true,
  para_llevar boolean not null default false,
  elaboracion public.elaboracion_chicharron not null default 'desconocido',
  es_ejemplo boolean not null default false,
  foto_principal_url text,
  etiquetas text[] not null default '{}',
  historial_visitas jsonb not null default '[]'::jsonb,
  creado_por uuid references public.miembros(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (ambito, slug)
);

create index if not exists idx_resenas_ambito on public.resenas (ambito);

-- Puntuaciones individuales de cada socio por reseña (0.0 a 10.0)
create table if not exists public.puntuaciones_resena (
  id uuid primary key default gen_random_uuid(),
  resena_id uuid not null references public.resenas(id) on delete cascade,
  miembro_id uuid not null references public.miembros(id) on delete cascade,
  nota numeric(3, 1) not null check (nota >= 0 and nota <= 10),
  comentario_breve text,
  unique (resena_id, miembro_id)
);

create index if not exists idx_puntuaciones_resena_id on public.puntuaciones_resena (resena_id);

-- Recetas (estancas por ámbito: 'sev' o 'cad')
create table if not exists public.recetas (
  id uuid primary key default gen_random_uuid(),
  ambito public.ambito_acdc not null,
  slug text not null,
  titulo text not null,
  descripcion text not null,
  tiempo_preparacion text not null default 'Por determinar',
  dificultad text not null default 'Media' check (dificultad in ('Fácil', 'Media', 'Alta')),
  raciones text not null default '4 personas',
  ingredientes text[] not null default '{}',
  pasos text[] not null default '{}',
  consejo_acdc text,
  foto_url text,
  es_ejemplo boolean not null default false,
  autor_id uuid references public.miembros(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (ambito, slug)
);

create index if not exists idx_recetas_ambito on public.recetas (ambito);

-- Actas de la asociación (compartidas entre Sevilla y Cádiz)
create table if not exists public.actas (
  id uuid primary key default gen_random_uuid(),
  numero_acta text not null,
  titulo text not null,
  fecha_reunion date not null default current_date,
  lugar text not null,
  asistentes_ids uuid[] not null default '{}',
  resumen text not null,
  contenido text not null,
  archivo_pdf_nombre text,
  archivo_pdf_url text,
  es_ejemplo boolean not null default false,
  creado_por uuid references public.miembros(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Mensajes de contacto (sugerencias de local, solicitudes de socio y consultas)
create table if not exists public.mensajes_contacto (
  id uuid primary key default gen_random_uuid(),
  tipo public.tipo_mensaje_contacto not null,
  ambito_sugerencia public.ambito_acdc,
  nombre_remitente text not null,
  email_remitente text not null,
  nombre_local text,
  ubicacion_local text,
  asunto text,
  mensaje text not null,
  leido boolean not null default false,
  created_at timestamptz not null default now()
);

-- Lista interna de bares pendientes de probar (solo socios)
create table if not exists public.bares_pendientes (
  id uuid primary key default gen_random_uuid(),
  ambito public.ambito_acdc not null default 'sev',
  nombre_local text not null,
  ubicacion_local text not null default '',
  notas text not null default '',
  sugerido_por text not null default '',
  origen text not null default 'socio' check (origen in ('publico', 'socio')),
  probado boolean not null default false,
  mensaje_contacto_id uuid references public.mensajes_contacto(id) on delete set null,
  creado_por uuid references public.miembros(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_bares_pendientes_created_at
  on public.bares_pendientes (created_at asc);

-- Convocatorias de reuniones y próximas catas (públicas o solo socios)
create table if not exists public.convocatorias (
  id uuid primary key default gen_random_uuid(),
  titulo text not null default 'Próxima cata',
  nombre_bar text not null,
  ubicacion text not null default '',
  fecha_cata date not null,
  hora text,
  ambito public.ambito_acdc,
  notas text not null default '',
  es_publica boolean not null default false,
  creado_por uuid references public.miembros(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_convocatorias_fecha
  on public.convocatorias (fecha_cata asc);

-- Mensajes internos entre socios
create table if not exists public.mensajes_socios (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid not null references public.miembros(id) on delete cascade,
  contenido text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_mensajes_socios_created_at
  on public.mensajes_socios (created_at desc);

-- ----------------------------------------------------------------------------
-- 3. Vista de Ranking automático por ámbito (nota media con 1 decimal)
-- ----------------------------------------------------------------------------
create or replace view public.vista_resenas_con_ranking as
select
  r.*,
  coalesce(round(avg(p.nota)::numeric, 1), 0.0) as nota_media,
  count(p.id)::int as num_votos,
  row_number() over (
    partition by r.ambito
    order by coalesce(round(avg(p.nota)::numeric, 1), 0.0) desc, r.nombre_restaurante asc
  )::int as posicion_ranking
from public.resenas r
left join public.puntuaciones_resena p on p.resena_id = r.id
group by r.id;

-- ----------------------------------------------------------------------------
-- 4. Función auxiliar RLS y Seguridad (Row Level Security)
-- ----------------------------------------------------------------------------
create or replace function public.es_socio_activo()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.miembros
    where auth_user_id = auth.uid()
      and activo = true
  );
$$;

alter table public.miembros enable row level security;
alter table public.resenas enable row level security;
alter table public.puntuaciones_resena enable row level security;
alter table public.recetas enable row level security;
alter table public.actas enable row level security;
alter table public.mensajes_contacto enable row level security;
alter table public.bares_pendientes enable row level security;
alter table public.convocatorias enable row level security;
alter table public.mensajes_socios enable row level security;

-- Lectura pública de contenidos editoriales
drop policy if exists "Lectura publica miembros" on public.miembros;
create policy "Lectura publica miembros" on public.miembros
  for select using (activo = true);

drop policy if exists "Socios editan perfiles" on public.miembros;
create policy "Socios editan perfiles" on public.miembros
  for update using (
    auth_user_id = auth.uid()
    or exists (
      select 1 from public.miembros m
      where m.auth_user_id = auth.uid() and m.rol = 'admin' and m.activo = true
    )
  );

drop policy if exists "Lectura publica resenas" on public.resenas;
create policy "Lectura publica resenas" on public.resenas
  for select using (true);

drop policy if exists "Socios gestionan resenas" on public.resenas;
create policy "Socios gestionan resenas" on public.resenas
  for all using (public.es_socio_activo()) with check (public.es_socio_activo());

drop policy if exists "Lectura publica puntuaciones" on public.puntuaciones_resena;
create policy "Lectura publica puntuaciones" on public.puntuaciones_resena
  for select using (true);

drop policy if exists "Socios gestionan puntuaciones" on public.puntuaciones_resena;
create policy "Socios gestionan puntuaciones" on public.puntuaciones_resena
  for all using (public.es_socio_activo()) with check (public.es_socio_activo());

drop policy if exists "Lectura publica recetas" on public.recetas;
create policy "Lectura publica recetas" on public.recetas
  for select using (true);

drop policy if exists "Socios gestionan recetas" on public.recetas;
create policy "Socios gestionan recetas" on public.recetas
  for all using (public.es_socio_activo()) with check (public.es_socio_activo());

drop policy if exists "Lectura publica actas" on public.actas;
create policy "Lectura publica actas" on public.actas
  for select using (true);

drop policy if exists "Socios gestionan actas" on public.actas;
create policy "Socios gestionan actas" on public.actas
  for all using (public.es_socio_activo()) with check (public.es_socio_activo());

-- Buzón de contacto: cualquiera puede enviar, solo los socios pueden leer/gestionar
drop policy if exists "Envio publico contacto" on public.mensajes_contacto;
create policy "Envio publico contacto" on public.mensajes_contacto
  for insert with check (true);

drop policy if exists "Socios leen contacto" on public.mensajes_contacto;
create policy "Socios leen contacto" on public.mensajes_contacto
  for select using (public.es_socio_activo());

drop policy if exists "Socios actualizan contacto" on public.mensajes_contacto;
create policy "Socios actualizan contacto" on public.mensajes_contacto
  for update using (public.es_socio_activo());

drop policy if exists "Socios borran contacto" on public.mensajes_contacto;
create policy "Socios borran contacto" on public.mensajes_contacto
  for delete using (public.es_socio_activo());

-- Bares pendientes (exclusivo de socios) + trigger automático desde sugerencias
drop policy if exists "Socios gestionan bares pendientes" on public.bares_pendientes;
create policy "Socios gestionan bares pendientes" on public.bares_pendientes
  for all using (public.es_socio_activo()) with check (public.es_socio_activo());

create or replace function public.registrar_bar_pendiente_desde_contacto()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.tipo = 'sugerencia_local' and coalesce(trim(new.nombre_local), '') <> '' then
    insert into public.bares_pendientes (
      ambito,
      nombre_local,
      ubicacion_local,
      notas,
      sugerido_por,
      origen,
      mensaje_contacto_id,
      created_at
    ) values (
      coalesce(new.ambito_sugerencia, 'sev'),
      trim(new.nombre_local),
      coalesce(trim(new.ubicacion_local), ''),
      coalesce(trim(new.mensaje), ''),
      coalesce(trim(new.nombre_remitente), 'Visitante'),
      'publico',
      new.id,
      coalesce(new.created_at, now())
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sugerencia_a_bar_pendiente on public.mensajes_contacto;
create trigger trg_sugerencia_a_bar_pendiente
  after insert on public.mensajes_contacto
  for each row
  execute function public.registrar_bar_pendiente_desde_contacto();

-- Convocatorias (públicas visibles para todos; privadas solo socios)
drop policy if exists "Lectura convocatorias publicas o socios" on public.convocatorias;
create policy "Lectura convocatorias publicas o socios" on public.convocatorias
  for select using (es_publica = true or public.es_socio_activo());

drop policy if exists "Socios gestionan convocatorias" on public.convocatorias;
create policy "Socios gestionan convocatorias" on public.convocatorias
  for all using (public.es_socio_activo()) with check (public.es_socio_activo());

-- Tablón de mensajes internos entre socios
drop policy if exists "Socios leen mensajes internos" on public.mensajes_socios;
create policy "Socios leen mensajes internos" on public.mensajes_socios
  for select using (public.es_socio_activo());

drop policy if exists "Socios publican mensajes internos" on public.mensajes_socios;
create policy "Socios publican mensajes internos" on public.mensajes_socios
  for insert with check (public.es_socio_activo());

drop policy if exists "Socios borran mensajes internos" on public.mensajes_socios;
create policy "Socios borran mensajes internos" on public.mensajes_socios
  for delete using (
    exists (
      select 1 from public.miembros m
      where m.auth_user_id = auth.uid()
        and m.activo = true
        and (m.id = autor_id or m.rol = 'admin')
    )
  );

-- ----------------------------------------------------------------------------
-- 5. Bucket de Storage para fotos (WebP) y PDFs de actas
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('acdc-media', 'acdc-media', true)
on conflict (id) do nothing;

drop policy if exists "Lectura publica acdc-media" on storage.objects;
create policy "Lectura publica acdc-media" on storage.objects
  for select using (bucket_id = 'acdc-media');

drop policy if exists "Socios suben a acdc-media" on storage.objects;
create policy "Socios suben a acdc-media" on storage.objects
  for insert with check (bucket_id = 'acdc-media' and public.es_socio_activo());

drop policy if exists "Socios actualizan acdc-media" on storage.objects;
create policy "Socios actualizan acdc-media" on storage.objects
  for update using (bucket_id = 'acdc-media' and public.es_socio_activo());

drop policy if exists "Socios borran de acdc-media" on storage.objects;
create policy "Socios borran de acdc-media" on storage.objects
  for delete using (bucket_id = 'acdc-media' and public.es_socio_activo());

-- ----------------------------------------------------------------------------
-- 6. Socios iniciales: Diego, Guille y Emilio
-- ----------------------------------------------------------------------------
insert into public.miembros (username, nombre, cargo, biografia, rol, orden)
values
  (
    'Diego',
    'Diego',
    'Socio fundador',
    'Miembro fundador de la ACDC. Encargado de coordinar las catas y custodiar el cuaderno de valoraciones de la asociación.',
    'admin',
    1
  ),
  (
    'Guille',
    'Guille',
    'Socio fundador',
    'Miembro fundador de la ACDC. Defensor del equilibrio entre textura, punto de sal y acompañamiento clásico en barra.',
    'miembro',
    2
  ),
  (
    'Emilio',
    'Emilio',
    'Socio fundador',
    'Miembro fundador de la ACDC. Especialista en el punto justo de dorado, la calidad de la pieza y el ambiente de taberna tradicional.',
    'miembro',
    3
  )
on conflict (username) do nothing;
