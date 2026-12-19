-- ============================================================================
-- Web ACDC — Migración v2 (Ejecutar en Supabase -> SQL Editor -> Run)
-- Añade:
--   1. Historial de visitas / re-catas en public.resenas
--   2. Lista privada de bares pendientes (public.bares_pendientes) + trigger
--      automático desde sugerencias de contacto
--   3. Convocatorias de próximas catas públicas o privadas (public.convocatorias)
--   4. Tablón privado de mensajes entre socios (public.mensajes_socios)
-- Script idempotente: se puede volver a ejecutar sin riesgo.
-- ============================================================================

-- 1. Historial de visitas anteriores en reseñas
alter table public.resenas
  add column if not exists historial_visitas jsonb not null default '[]'::jsonb;

-- 2. Lista interna de bares pendientes de probar (solo socios)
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

alter table public.bares_pendientes enable row level security;

drop policy if exists "Socios gestionan bares pendientes" on public.bares_pendientes;
create policy "Socios gestionan bares pendientes" on public.bares_pendientes
  for all using (public.es_socio_activo()) with check (public.es_socio_activo());

-- Trigger automático: cada sugerencia pública de local entra en bares_pendientes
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

-- Importación única de sugerencias previas ya guardadas en mensajes_contacto
insert into public.bares_pendientes (
  ambito,
  nombre_local,
  ubicacion_local,
  notas,
  sugerido_por,
  origen,
  mensaje_contacto_id,
  created_at
)
select
  coalesce(m.ambito_sugerencia, 'sev'),
  trim(m.nombre_local),
  coalesce(trim(m.ubicacion_local), ''),
  coalesce(trim(m.mensaje), ''),
  coalesce(trim(m.nombre_remitente), 'Visitante'),
  'publico',
  m.id,
  m.created_at
from public.mensajes_contacto m
where m.tipo = 'sugerencia_local'
  and coalesce(trim(m.nombre_local), '') <> ''
  and not exists (
    select 1 from public.bares_pendientes bp where bp.mensaje_contacto_id = m.id
  );

-- 3. Convocatorias de reuniones / próximas catas (públicas o solo socios)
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

alter table public.convocatorias enable row level security;

drop policy if exists "Lectura convocatorias publicas o socios" on public.convocatorias;
create policy "Lectura convocatorias publicas o socios" on public.convocatorias
  for select using (es_publica = true or public.es_socio_activo());

drop policy if exists "Socios gestionan convocatorias" on public.convocatorias;
create policy "Socios gestionan convocatorias" on public.convocatorias
  for all using (public.es_socio_activo()) with check (public.es_socio_activo());

-- 4. Tablón de mensajes internos entre socios (invisible para no autenticados)
create table if not exists public.mensajes_socios (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid not null references public.miembros(id) on delete cascade,
  contenido text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_mensajes_socios_created_at
  on public.mensajes_socios (created_at desc);

alter table public.mensajes_socios enable row level security;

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
