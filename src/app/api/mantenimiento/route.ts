import { NextResponse } from 'next/server';
import { listLogs, createLog } from '@/lib/mantenimiento';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const colmenaId = searchParams.get('colmenaId');
    if (!colmenaId) {
      return NextResponse.json({ error: 'colmenaId es requerido' }, { status: 400 });
    }
    const logs = await listLogs(colmenaId);
    return NextResponse.json({ success: true, data: logs });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Error al listar logs' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { colmenaId, fecha, ceraReemplazada, marcosCeraReemplazados, alimentacionAplicada, tratamientoAplicado, observaciones } = body;
    if (!colmenaId || !fecha) {
      return NextResponse.json({ error: 'colmenaId y fecha son requeridos' }, { status: 400 });
    }
    const log = await createLog({
      colmenaId,
      fecha,
      ceraReemplazada,
      marcosCeraReemplazados,
      alimentacionAplicada,
      tratamientoAplicado,
      observaciones,
    });
    return NextResponse.json({ success: true, data: log });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Error al crear log' }, { status: 400 });
  }
}
