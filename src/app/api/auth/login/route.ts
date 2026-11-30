import { NextResponse } from "next/server";
import { autenticarUsuario } from "@/lib/usuarios";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email y contraseña son obligatorios" },
        { status: 400 },
      );
    }

    const usuario = await autenticarUsuario(email, password);
    if (!usuario) {
      return NextResponse.json(
        {
          error:
            "Credenciales inválidas o tu usuario aún no ha sido activado",
        },
        { status: 401 },
      );
    }

    return NextResponse.json({
      success: true,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (err: any) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: err.message || "Error al iniciar sesión" },
      { status: 500 },
    );
  }
}
