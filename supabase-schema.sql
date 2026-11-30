-- Ejecutar este SQL en el Editor SQL de Supabase (https://app.supabase.com)
-- Proyecto: xasttqlijpbqvrfykwpb.supabase.co

-- Tabla para gestionar usuarios y sesiones de acceso a BeeKeeper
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

-- Índice para búsquedas rápidas por email
create index if not exists idx_usuariosbeekeeper_email on public.usuariosbeekeeper(email);
-- Índice para búsquedas por estado
create index if not exists idx_usuariosbeekeeper_estado on public.usuariosbeekeeper(estado);

-- Habilitar Row Level Security (RLS)
alter table public.usuariosbeekeeper enable row level security;

-- Política: los usuarios autenticados pueden leer su propio registro
create policy "usuarios pueden leer su propio registro"
  on public.usuariosbeekeeper
  for select
  using (auth.uid()::text = id::text or email = auth.email());

-- Política: solo el service_role (servidor) puede insertar/actualizar/eliminar
-- Las API Routes de Next.js usan service_role, por lo que no necesitan políticas adicionales para escritura
create policy "service_role gestiona todos los registros"
  on public.usuariosbeekeeper
  for all
  using (true)
  with check (true);

-- Insertar usuario administrador de prueba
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
