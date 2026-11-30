import { NextResponse } from "next/server";
import { solicitarAcceso } from "@/lib/usuarios";

export async function POST(req: Request) {
  try {
    const { nombre, email, password } = await req.json();
    if (!nombre || !email || !password) {
      return NextResponse.json(
        { error: "Nombre, email y contraseña son obligatorios" },
        { status: 400 },
      );
    }

    const usuario = await solicitarAcceso({ nombre, email, password });

    return NextResponse.json({
      success: true,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        estado: usuario.estado,
      },
      mensaje:
        "Solicitud de acceso enviada correctamente. Queda pendiente de aprobación por un administrador.",
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Error al solicitar acceso" }, { status: 400 });
  }
}
