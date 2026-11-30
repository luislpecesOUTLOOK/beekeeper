import { supabaseAdmin } from '@/lib/supabase';

export type ColmenaDB = {
  id: string;
  apiario_id: string;
  codigo: string;
  qr_payload?: string | null;
  inventario: any;
  metricas_ultimas: any;
  ultimo_cambio_cera?: string | null;
  creado_en: string;
  actualizado_en: string;
};

export interface ColmenaInput {
  codigo: string;
  qrPayload?: string;
  inventory: any;
  metrics?: any;
  ultimoCambioCera?: string;
}

export interface ColmenaOut {
  id: string;
  code: string;
  apiaryId: string;
  qrPayload?: string;
  inventory: any;
  latestMetrics: any;
  lastWaxChangeDate?: string;
  createdAt: string;
  updatedAt: string;
}

function mapColmena(row: ColmenaDB): ColmenaOut {
  return {
    id: row.id,
    code: row.codigo,
    apiaryId: row.apiario_id,
    qrPayload: row.qr_payload ?? undefined,
    inventory: row.inventario,
    latestMetrics: row.metricas_ultimas,
    lastWaxChangeDate: row.ultimo_cambio_cera ?? undefined,
    createdAt: row.creado_en,
    updatedAt: row.actualizado_en,
  };
}

export async function listColmenas(apiarioId: string, usuarioId: string): Promise<ColmenaOut[]> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const { data, error } = await sb
    .from('colmenas')
    .select('*')
    .eq('apiario_id', apiarioId)
    .order('codigo', { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []).map(mapColmena);
}

export async function getColmena(id: string): Promise<ColmenaOut | undefined> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const { data, error } = await sb
    .from('colmenas')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) return undefined;
  return data ? mapColmena(data) : undefined;
}

/** Lista todas las colmenas de un usuario (a través de sus apiarios) */
export async function listColmenasPorUsuario(usuarioId: string): Promise<ColmenaOut[]> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  // Primero obtener los apiarios del usuario
  const { data: apiarios, error: apiariosError } = await sb
    .from('apiarios')
    .select('id')
    .eq('usuario_id', usuarioId);
  if (apiariosError) throw new Error(apiariosError.message);
  if (!apiarios || apiarios.length === 0) return [];
  const apiarioIds = apiarios.map((a: any) => a.id);
  // Luego obtener todas las colmenas de esos apiarios
  const { data, error } = await sb
    .from('colmenas')
    .select('*')
    .in('apiario_id', apiarioIds)
    .order('codigo', { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []).map(mapColmena);
}

export async function createColmena(apiarioId: string, usuarioId: string, data: ColmenaInput): Promise<ColmenaOut> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const { data: nuevo, error } = await sb
    .from('colmenas')
    .insert({
      apiario_id: apiarioId,
      codigo: data.codigo,
      qr_payload: data.qrPayload ?? null,
      inventario: data.inventory,
      metricas_ultimas: data.metrics ?? {},
      ultimo_cambio_cera: data.ultimoCambioCera ?? null,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return mapColmena(nuevo);
}

export async function updateColmena(id: string, data: Partial<ColmenaInput>): Promise<ColmenaOut | undefined> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const updates: any = { actualizado_en: new Date().toISOString() };
  if (data.codigo !== undefined) updates.codigo = data.codigo;
  if (data.qrPayload !== undefined) updates.qr_payload = data.qrPayload ?? null;
  if (data.inventory !== undefined) updates.inventario = data.inventory;
  if (data.metrics !== undefined) updates.metricas_ultimas = data.metrics;
  if (data.ultimoCambioCera !== undefined) {
    updates.ultimo_cambio_cera = data.ultimoCambioCera ?? null;
  }

  const { data: row, error } = await sb
    .from('colmenas')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) return undefined;
  return mapColmena(row);
}

export async function deleteColmena(id: string): Promise<boolean> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const { error } = await sb.from('colmenas').delete().eq('id', id);
  if (error) return false;
  return true;
}
