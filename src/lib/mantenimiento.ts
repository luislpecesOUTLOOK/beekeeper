import { supabaseAdmin } from '@/lib/supabase';
import type { MaintenanceLog } from '@/lib/store';

export type LogDB = {
  id: string;
  colmena_id: string;
  fecha: string;
  cera_reemplazada: boolean;
  marcos_cera_reemplazados?: number | null;
  alimentacion_aplicada?: string | null;
  tratamiento_aplicado?: string | null;
  observaciones?: string | null;
  creado_en: string;
};

export interface LogInput {
  colmenaId: string;
  fecha: string;
  ceraReemplazada?: boolean;
  marcosCeraReemplazados?: number;
  alimentacionAplicada?: string;
  tratamientoAplicado?: string;
  observaciones?: string;
}

export interface LogOut extends MaintenanceLog {}

function mapLog(row: LogDB): LogOut {
  return {
    id: row.id,
    hiveId: row.colmena_id,
    date: row.fecha,
    waxReplacedDate: row.cera_reemplazada ? row.fecha : undefined,
    waxFramesReplacedCount: row.marcos_cera_reemplazados ?? undefined,
    feedingApplied: row.alimentacion_aplicada ?? undefined,
    treatmentApplied: row.tratamiento_aplicado ?? undefined,
    observations: row.observaciones ?? undefined,
  };
}

export async function listLogs(colmenaId: string): Promise<LogOut[]> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const { data, error } = await sb
    .from('mantenimiento_logs')
    .select('*')
    .eq('colmena_id', colmenaId)
    .order('fecha', { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []).map(mapLog);
}

export async function createLog(data: LogInput): Promise<LogOut> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const { data: nuevo, error } = await sb
    .from('mantenimiento_logs')
    .insert({
      colmena_id: data.colmenaId,
      fecha: data.fecha,
      cera_reemplazada: data.ceraReemplazada ?? false,
      marcos_cera_reemplazados: data.marcosCeraReemplazados ?? null,
      alimentacion_aplicada: data.alimentacionAplicada ?? null,
      tratamiento_aplicado: data.tratamientoAplicado ?? null,
      observaciones: data.observaciones ?? null,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return mapLog(nuevo);
}

export async function deleteLog(id: string): Promise<boolean> {
  if (!supabaseAdmin) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY no configurada');
  }
  const sb: any = supabaseAdmin;
  const { error } = await sb.from('mantenimiento_logs').delete().eq('id', id);
  if (error) return false;
  return true;
}
