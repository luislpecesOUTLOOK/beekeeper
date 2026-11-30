import { supabaseAdmin } from '@/lib/supabase';

export type ApiaryDB = {
  id: string;
  usuario_id: string;
  nombre: string;
  ubicacion?: string | null;
  rega_code?: string | null;
  notas?: string | null;
  colmena_count: number;
  creado_en: string;
  actualizado_en: string;
};

export interface ApiaryInput {
  nombre: string;
  ubicacion?: string;
  regaCode?: string;
  notas?: string;
}

export interface ApiaryOut {
  id: string;
  name: string;
  location: string;
  regaCode?: string;
  notes?: string;
  hiveCount: number;
  createdAt: string;
  updatedAt: string;
}

function mapApiary(row: ApiaryDB): ApiaryOut {
  return {
    id: row.id,
    name: row.nombre,
    location: row.ubicacion ?? '',
    regaCode: row.rega_code ?? undefined,
    notes: row.notas ?? undefined,
    hiveCount: row.colmena_count,
    createdAt: row.creado_en,
    updatedAt: row.actualizado_en,
  };
}

export async function listApiarios(usuarioId: string): Promise<ApiaryOut[]> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const { data, error } = await sb
    .from('apiarios')
    .select('*')
    .eq('usuario_id', usuarioId)
    .order('nombre', { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []).map(mapApiary);
}

export async function getApiario(id: string, usuarioId: string): Promise<ApiaryOut | undefined> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const { data, error } = await sb
    .from('apiarios')
    .select('*')
    .eq('id', id)
    .eq('usuario_id', usuarioId)
    .maybeSingle();
  if (error) return undefined;
  return data ? mapApiary(data) : undefined;
}

export async function createApiario(usuarioId: string, data: ApiaryInput): Promise<ApiaryOut> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const { data: nuevo, error } = await sb
    .from('apiarios')
    .insert({
      usuario_id: usuarioId,
      nombre: data.nombre,
      ubicacion: data.ubicacion ?? null,
      rega_code: data.regaCode ?? null,
      notas: data.notas ?? null,
      colmena_count: 0,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return mapApiary(nuevo);
}

export async function updateApiario(id: string, usuarioId: string, data: Partial<ApiaryInput>): Promise<ApiaryOut | undefined> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const updates: any = { actualizado_en: new Date().toISOString() };
  if (data.nombre !== undefined) updates.nombre = data.nombre;
  if (data.ubicacion !== undefined) updates.ubicacion = data.ubicacion ?? null;
  if (data.regaCode !== undefined) updates.rega_code = data.regaCode ?? null;
  if (data.notas !== undefined) updates.notas = data.notas ?? null;

  const { data: row, error } = await sb
    .from('apiarios')
    .update(updates)
    .eq('id', id)
    .eq('usuario_id', usuarioId)
    .select()
    .single();
  if (error) return undefined;
  return mapApiary(row);
}

export async function deleteApiario(id: string, usuarioId: string): Promise<boolean> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const { error } = await sb.from('apiarios').delete().eq('id', id).eq('usuario_id', usuarioId);
  if (error) return false;
  return true;
}
