import { NextResponse } from 'next/server';
import { listApiarios, createApiario } from '@/lib/apiarios';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const usuarioId = searchParams.get('usuarioId');
    if (!usuarioId) {
      return NextResponse.json({ error: 'usuarioId es requerido' }, { status: 400 });
    }
    const apiarios = await listApiarios(usuarioId);
    return NextResponse.json({ success: true, data: apiarios });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Error al listar apiarios' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { usuarioId, nombre, ubicacion, regaCode, notas } = body;
    if (!usuarioId || !nombre) {
      return NextResponse.json({ error: 'usuarioId y nombre son requeridos' }, { status: 400 });
    }
    const apiario = await createApiario(usuarioId, { nombre, ubicacion, regaCode, notas });
    return NextResponse.json({ success: true, data: apiario });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Error al crear apiario' }, { status: 400 });
  }
}
