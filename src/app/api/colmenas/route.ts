import { NextResponse } from 'next/server';
import { listColmenas, listColmenasPorUsuario, createColmena } from '@/lib/colmenas';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const apiarioId = searchParams.get('apiarioId');
    const usuarioId = searchParams.get('usuarioId');
    if (!usuarioId) {
      return NextResponse.json({ error: 'usuarioId es requerido' }, { status: 400 });
    }
    if (apiarioId) {
      const colmenas = await listColmenas(apiarioId, usuarioId);
      return NextResponse.json({ success: true, data: colmenas });
    }
    const colmenas = await listColmenasPorUsuario(usuarioId);
    return NextResponse.json({ success: true, data: colmenas });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Error al listar colmenas' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { apiarioId, usuarioId, codigo, qrPayload, inventory, metrics, ultimoCambioCera } = body;
    if (!apiarioId || !usuarioId || !codigo || !inventory) {
      return NextResponse.json({ error: 'apiarioId, usuarioId, codigo e inventory son requeridos' }, { status: 400 });
    }
    const colmena = await createColmena(apiarioId, usuarioId, {
      codigo,
      qrPayload,
      inventory,
      metrics,
      ultimoCambioCera,
    });
    return NextResponse.json({ success: true, data: colmena });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Error al crear colmena' }, { status: 400 });
  }
}
