-- ============================================================
-- Esquema relacional BeeKeeper: usuarios, colmenares, colmenas
-- Proyecto: xasttqlijpbqvrfykwpb.supabase.co
-- Ejecutar en: https://app.supabase.com/project/xasttqlijpbqvrfykwpb/sql
-- ============================================================

-- 1) Tabla de usuarios (ya existe, se asegura)
create table if not exists public.usuariosbeekeeper (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  email text unique not null,
  password_hash text not null,
  rol text not null check (rol in ('apicultor', 'admin')) default 'apicultor',
  estado text not null check (estado in ('pendiente', 'activo', 'rechazado')) default 'pendiente',
  fecha_solicitud timestamptz not null default now(),
  fecha_aprobacion timestamptz,
  aprobado_por text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_usuariosbeekeeper_email on public.usuariosbeekeeper(email);
alter table public.usuariosbeekeeper enable row level security;

drop policy if exists "usuarios pueden leer su propio registro" on public.usuariosbeekeeper;
create policy "usuarios pueden leer su propio registro"
  on public.usuariosbeekeeper
  for select
  using (auth.uid()::text = id::text or email = auth.email());

drop policy if exists "service_role gestiona todos los registros" on public.usuariosbeekeeper;
create policy "service_role gestiona todos los registros"
  on public.usuariosbeekeeper
  for all
  using (true)
  with check (true);

insert into public.usuariosbeekeeper (nombre, email, password_hash, rol, estado, fecha_solicitud)
values (
  'Administrador BeeKeeper',
  'admin@lacajaambar.local',
  'admin123',
  'admin',
  'activo',
  now()
)
on conflict (email) do nothing;

-- ============================================================
-- 2) Colmenares (apiarios) — pertenece a un usuario
-- ============================================================
create table if not exists public.apiarios (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuariosbeekeeper(id) on delete cascade,
  nombre text not null,
  ubicacion text,
  rega_code text,
  notas text,
  colmena_count integer not null default 0,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index if not exists idx_apiarios_usuario_id on public.apiarios(usuario_id);
create index if not exists idx_apiarios_nombre on public.apiarios(nombre);

alter table public.apiarios enable row level security;

drop policy if exists "usuarios leen sus propios apiarios" on public.apiarios;
create policy "usuarios leen sus propios apiarios"
  on public.apiarios
  for select
  using (usuario_id = auth.uid()::text);

drop policy if exists "service_role gestiona apiarios" on public.apiarios;
create policy "service_role gestiona apiarios"
  on public.apiarios
  for all
  using (true)
  with check (true);

-- ============================================================
-- 3) Colmenas — pertenece a un colmenar
-- ============================================================
create table if not exists public.colmenas (
  id uuid primary key default gen_random_uuid(),
  apiario_id uuid not null references public.apiarios(id) on delete cascade,
  codigo text not null,
  qr_payload text,
  inventario jsonb not null default '{}'::jsonb,
  metricas_ultimas jsonb not null default '{}'::jsonb,
  ultimo_cambio_cera date,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  unique (apiario_id, codigo)
);

create index if not exists idx_colmenas_apiario_id on public.colmenas(apiario_id);
create index if not exists idx_colmenas_codigo on public.colmenas(codigo);

alter table public.colmenas enable row level security;

drop policy if exists "usuarios leen colmenas de sus apiarios" on public.colmenas;
create policy "usuarios leen colmenas de sus apiarios"
  on public.colmenas
  for select
  using (
    exists (
      select 1 from public.apiarios a
      where a.id = colmenas.apiario_id
        and a.usuario_id = auth.uid()::text
    )
  );

drop policy if exists "service_role gestiona colmenas" on public.colmenas;
create policy "service_role gestiona colmenas"
  on public.colmenas
  for all
  using (true)
  with check (true);

-- ============================================================
-- 4) Registros de mantenimiento / historial — pertenece a una colmena
-- ============================================================
create table if not exists public.mantenimiento_logs (
  id uuid primary key default gen_random_uuid(),
  colmena_id uuid not null references public.colmenas(id) on delete cascade,
  fecha date not null default current_date,
  cera_reemplazada boolean default false,
  marcos_cera_reemplazados integer,
  alimentacion_aplicada text,
  tratamiento_aplicado text,
  observaciones text,
  creado_en timestamptz not null default now()
);

create index if not exists idx_mantenimiento_logs_colmena_id on public.mantenimiento_logs(colmena_id);
create index if not exists idx_mantenimiento_logs_fecha on public.mantenimiento_logs(fecha);

alter table public.mantenimiento_logs enable row level security;

drop policy if exists "usuarios leen logs de sus colmenas" on public.mantenimiento_logs;
create policy "usuarios leen logs de sus colmenas"
  on public.mantenimiento_logs
  for select
  using (
    exists (
      select 1 from public.colmenas c
      join public.apiarios a on a.id = c.apiario_id
      where c.id = mantenimiento_logs.colmena_id
        and a.usuario_id = auth.uid()::text
    )
  );

drop policy if exists "service_role gestiona logs" on public.mantenimiento_logs;
create policy "service_role gestiona logs"
  on public.mantenimiento_logs
  for all
  using (true)
  with check (true);

-- ============================================================
-- 5) Función helper para obtener el usuario_id autenticado
-- ============================================================
create or replace function public.obtener_usuario_actual()
returns uuid
language plpgsql
as $$
declare
  v_id uuid;
begin
  select auth.uid()::text into v_id;
  return v_id;
end;
$$;

-- ============================================================
-- Datos de ejemplo (opcional — descomentar si se desea)
-- ============================================================
-- insert into public.apiarios (usuario_id, nombre, ubicacion, rega_code, notas)
-- select id, 'Valle del Henares', 'Torrejón de Ardoz, Madrid', 'REGA-28-00145', 'Zona de encina y romero'
-- from public.usuariosbeekeeper where email = 'admin@lacajaambar.local' limit 1;

-- insert into public.colmenas (apiario_id, codigo, inventario, metricas_ultimas)
-- select a.id, 'LC-LANG-001',
--   jsonb_build_object(
--     'tipoColmena', 'Langstroth',
--     'cajasProfundas', 2,
--     'cajasMiel', 2,
--     'marcosPorCaja', 10,
--     'totalMarcos', 40,
--     'materialCaja', 'Madera de pino',
--     'tipoBase', 'Sanitaria / fondo ventilado',
--     'tipoAlimentador', 'De techo'
--   ),
--   jsonb_build_object(
--     'marcosCria', 12,
--     'marcosPolen', 4,
--     'marcosMiel', 8,
--     'coberturaAbejas', 78,
--     'reinaVista', true,
--     'temperamento', 'Dócil'
--   )
-- from public.apiarios a
-- join public.usuariosbeekeeper u on u.id = a.usuario_id
-- where u.email = 'admin@lacajaambar.local' and a.nombre = 'Valle del Henares'
-- limit 1;
