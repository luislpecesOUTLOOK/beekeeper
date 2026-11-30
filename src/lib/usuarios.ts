import { supabaseAdmin } from "@/lib/supabase";

export type RolUsuario = "apicultor" | "admin";

export type EstadoUsuario = "pendiente" | "activo" | "rechazado";

export interface UsuarioBeekeeper {
  id: string;
  nombre: string;
  email: string;
  passwordHash: string;
  rol: RolUsuario;
  estado: EstadoUsuario;
  fechaSolicitud: string;
  fechaAprobacion?: string;
  aprobadoPor?: string;
}

type DbUserRow = {
  id: string;
  nombre: string;
  email: string;
  password_hash: string;
  rol: string;
  estado: string;
  fecha_solicitud: string;
  fecha_aprobacion: string | null;
  aprobado_por: string | null;
  created_at: string;
  updated_at: string;
};

/** Mapea un registro de Supabase a la interfaz de UsuarioBeekeeper */
function mapDbRow(row: DbUserRow): UsuarioBeekeeper {
  return {
    id: row.id,
    nombre: row.nombre,
    email: row.email,
    passwordHash: row.password_hash,
    rol: row.rol as RolUsuario,
    estado: row.estado as EstadoUsuario,
    fechaSolicitud: row.fecha_solicitud,
    fechaAprobacion: row.fecha_aprobacion ?? undefined,
    aprobadoPor: row.aprobado_por ?? undefined,
  };
}

/** Busca un usuario por email (insensible a mayúsculas). */
export async function buscarUsuarioPorEmail(
  email: string,
): Promise<UsuarioBeekeeper | undefined> {
  if (!supabaseAdmin) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY no configurada");
  }
  const sb: any = supabaseAdmin;
  const { data, error } = await sb
    .from("usuariosbeekeeper")
    .select("*")
    .ilike("email", email)
    .maybeSingle();
  if (error) return undefined;
  return data ? mapDbRow(data) : undefined;
}

/** Autentica email + password. Devuelve null si no existe, no está activo o la contraseña no coincide. */
export async function autenticarUsuario(
  email: string,
  password: string,
): Promise<UsuarioBeekeeper | null> {
  const u = await buscarUsuarioPorEmail(email);
  if (!u) return null;
  if (u.estado !== "activo") return null;
  // En producción aquí iría un hash real (bcrypt/argon2). Comparación directa para entorno local.
  if (u.passwordHash !== password) return null;
  return u;
}

/** Crea una solicitud de acceso (usuario queda en estado "pendiente"). */
export async function solicitarAcceso(data: {
  nombre: string;
  email: string;
  password: string;
}): Promise<UsuarioBeekeeper> {
  if (!supabaseAdmin) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY no configurada");
  }

  const existente = await buscarUsuarioPorEmail(data.email);
  if (existente) {
    throw new Error("El email ya está registrado");
  }

  const sb: any = supabaseAdmin;
  const { data: nuevo, error } = await sb
    .from("usuariosbeekeeper")
    .insert({
      nombre: data.nombre,
      email: data.email,
      password_hash: data.password,
      rol: "apicultor",
      estado: "pendiente",
      fecha_solicitud: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return mapDbRow(nuevo as DbUserRow);
}

/** Lista todos los usuarios (útil para admin). */
export async function listarUsuarios(): Promise<UsuarioBeekeeper[]> {
  if (!supabaseAdmin) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY no configurada");
  }
  const sb: any = supabaseAdmin;
  const { data, error } = await sb
    .from("usuariosbeekeeper")
    .select("*")
    .order("fecha_solicitud", { ascending: false });
  if (error) return [];
  return (data || []).map((row: any) => mapDbRow(row as DbUserRow));
}

/** Cambia el estado de un usuario (aprobar / rechazar). */
export async function actualizarEstadoUsuario(
  id: string,
  estado: EstadoUsuario,
  aprobadoPor?: string,
): Promise<UsuarioBeekeeper | undefined> {
  if (!supabaseAdmin) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY no configurada");
  }

  const sb: any = supabaseAdmin;
  const updates: any = { estado, updated_at: new Date().toISOString() };
  if (estado === "activo") {
    updates.fecha_aprobacion = new Date().toISOString();
    updates.aprobado_por = aprobadoPor ?? null;
  }

  const { data, error } = await sb
    .from("usuariosbeekeeper")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) return undefined;
  return mapDbRow(data as DbUserRow);
}
