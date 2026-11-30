import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Faltan las variables de entorno NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY. Crea un .env.local basado en .env.local.example",
  );
}

/** Cliente de Supabase para usar en el navegador (con clave anon pública) */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Cliente de Supabase con service_role (solo usar en API Routes / Server Components).
 * Nunca exponer esta clave en el cliente.
 */
let supabaseAdmin: ReturnType<typeof createClient> | null = null;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (serviceRoleKey) {
  supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });
}

export { supabaseAdmin };
