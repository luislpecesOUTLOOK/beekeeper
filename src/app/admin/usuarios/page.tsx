"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, User, Clock, AlertCircle, CheckCircle2, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { listarUsuarios, actualizarEstadoUsuario } from "@/lib/usuarios";

interface UsuarioRow {
  id: string;
  nombre: string;
  email: string;
  rol: string;
  estado: string;
  fechaSolicitud: string;
  fechaAprobacion?: string;
  aprobadoPor?: string;
}

export default function UsuariosAdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [usuarios, setUsuarios] = useState<UsuarioRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null); // id del usuario que se está procesando

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    if (user.rol !== "admin") {
      setError("Solo los administradores pueden acceder a esta página");
      setLoading(false);
      return;
    }
    cargarUsuarios();
  }, [user]);

  async function cargarUsuarios() {
    setLoading(true);
    setError(null);
    try {
      const datos = await listarUsuarios();
      setUsuarios(datos);
    } catch (e: any) {
      setError(e.message || "Error al cargar usuarios");
    } finally {
      setLoading(false);
    }
  }

  async function cambiarEstado(id: string, nuevoEstado: "activo" | "rechazado") {
    if (!user) return;
    setSaving(id);
    try {
      await actualizarEstadoUsuario(id, nuevoEstado, user.nombre);
      setUsuarios((prev) =>
        prev.map((u) =>
          u.id === id
            ? { ...u, estado: nuevoEstado, fechaAprobacion: nuevoEstado === "activo" ? new Date().toISOString() : u.fechaAprobacion, aprobadoPor: nuevoEstado === "activo" ? user.nombre : u.aprobadoPor }
            : u,
        ),
      );
    } catch (e: any) {
      setError(e.message || "Error al cambiar el estado del usuario");
    } finally {
      setSaving(null);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <p className="text-muted">Cargando usuarios…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-[5%] py-20 bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <Card padded className="p-8 sm:p-12 border border-cream/10 text-center">
          <h2 className="text-2xl font-extrabold text-cream">Debes iniciar sesión</h2>
          <p className="mt-2 text-muted">Inicia sesión para acceder al panel de administración.</p>
          <Button variant="amber" size="default" asChild onClick={() => router.push("/login")}>
            Ir al login
          </Button>
        </Card>
      </div>
    );
  }

  if (user.rol !== "admin") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-[5%] py-20 bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <Card padded className="p-8 sm:p-12 border border-cream/10 text-center">
          <AlertCircle size={48} strokeWidth={2} className="text-amber mb-4" />
          <h2 className="text-2xl font-extrabold text-cream">Acceso denegado</h2>
          <p className="mt-2 text-muted">Solo los administradores pueden acceder a esta página.</p>
          <Button variant="outline" size="default" asChild onClick={() => router.push("/colmenares")}>
            Volver a colmenares
          </Button>
        </Card>
      </div>
    );
  }

  const pendientes = usuarios.filter((u) => u.estado === "pendiente");
  const activos = usuarios.filter((u) => u.estado === "activo");
  const rechazados = usuarios.filter((u) => u.estado === "rechazado");

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-cream/10 bg-ink/85 backdrop-blur px-[5%] py-4">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Link href="/colmenares" className="flex items-center gap-2">
              <ShieldCheck size={20} strokeWidth={2} className="text-cream" />
              <span className="text-sm text-cream">Panel de Administración</span>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-faint">Usuario: {user.nombre}</span>
            <Button variant="outline" size="sm" onClick={() => {
              localStorage.removeItem("beekeeper:session");
              localStorage.removeItem("beekeeper:user");
              router.push("/");
            }}>
              Cerrar sesión
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-[5%] py-10 sm:py-16 max-w-6xl mx-auto bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <div className="flex flex-col gap-6">
          <div>
            <p className="font-mono text-[13px] uppercase tracking-[0.16em] text-amber">
              Gestión de Usuarios
            </p>
            <h1 className="text-balance text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
              Usuarios de BeeKeeper
            </h1>
            <p className="mt-2 text-muted leading-relaxed">
              Aprueba o rechaza las solicitudes de acceso de nuevos usuarios.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-lg border border-amber/20 bg-amber/5 text-amber text-sm">
              {error}
            </div>
          )}

          {/* Resumen */}
          <div className="grid gap-4 sm:grid-cols-3 mb-8">
            <Card padded className="p-6 border border-cream/10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted uppercase">Pendientes</p>
                  <p className="text-2xl font-extrabold text-amber">{pendientes.length}</p>
                </div>
                <User size={24} strokeWidth={2} className="text-amber" />
              </div>
            </Card>
            <Card padded className="p-6 border border-cream/10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted uppercase">Activos</p>
                  <p className="text-2xl font-extrabold text-green-500">{activos.length}</p>
                </div>
                <CheckCircle2 size={24} strokeWidth={2} className="text-green-500" />
              </div>
            </Card>
            <Card padded className="p-6 border border-cream/10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted uppercase">Rechazados</p>
                  <p className="text-2xl font-extrabold text-red-500">{rechazados.length}</p>
                </div>
                <X size={24} strokeWidth={2} className="text-red-500" />
              </div>
            </Card>
          </div>

          {/* Lista de usuarios pendientes */}
          <Card padded={false} className="border border-cream/10">
            <CardHeader>
              <CardTitle className="text-sm font-extrabold tracking-tight text-cream uppercase">
                Solicitudes Pendientes ({pendientes.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {pendientes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <CheckCircle2 size={32} strokeWidth={2} className="text-green-500 mb-4" />
                  <p className="text-muted text-sm">No hay solicitudes pendientes.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {pendientes.map((u) => (
                    <div key={u.id} className="flex items-center justify-between gap-4 p-4 rounded-lg border border-cream/10 bg-card/30">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-cream/10 flex items-center justify-center">
                          <User size={20} strokeWidth={2} className="text-faint" />
                        </div>
                        <div>
                          <p className="font-medium text-cream">{u.nombre}</p>
                          <p className="text-xs text-faint font-mono">{u.email}</p>
                          <p className="text-xs text-muted mt-1">
                            Solicitado: {new Date(u.fechaSolicitud).toLocaleDateString("es-ES")}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="amber"
                          size="sm"
                          onClick={() => cambiarEstado(u.id, "activo")}
                          disabled={saving === u.id}
                          className="flex-1"
                        >
                          {saving === u.id ? "Aprobando…" : "Aprobar"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => cambiarEstado(u.id, "rechazado")}
                          disabled={saving === u.id}
                          className="flex-1"
                        >
                          Rechazar
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Lista de usuarios activos y rechazados (colapsable opcionalmente) */}
          {activos.length > 0 && (
            <Card padded={false} className="border border-cream/10 mt-8">
              <CardHeader>
                <CardTitle className="text-sm font-extrabold tracking-tight text-cream uppercase">
                  Usuarios Activos ({activos.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  {activos.map((u) => (
                    <div key={u.id} className="flex items-center justify-between gap-4 p-3 rounded-lg border border-cream/5 bg-card/20">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                          <CheckCircle2 size={16} strokeWidth={2} className="text-green-500" />
                        </div>
                        <div>
                          <p className="font-medium text-cream">{u.nombre}</p>
                          <p className="text-xs text-faint font-mono">{u.email}</p>
                        </div>
                        <span className="px-2 py-1 rounded bg-green-500/10 text-green-500 text-xs font-medium">
                          Activo
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          {rechazados.length > 0 && (
            <Card padded={false} className="border border-cream/10 mt-8">
              <CardHeader>
                <CardTitle className="text-sm font-extrabold tracking-tight text-cream uppercase">
                  Usuarios Rechazados ({rechazados.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  {rechazados.map((u) => (
                    <div key={u.id} className="flex items-center justify-between gap-4 p-3 rounded-lg border border-cream/5 bg-card/20">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center">
                          <X size={16} strokeWidth={2} className="text-red-500" />
                        </div>
                        <div>
                          <p className="font-medium text-cream">{u.nombre}</p>
                          <p className="text-xs text-faint font-mono">{u.email}</p>
                        </div>
                        <span className="px-2 py-1 rounded bg-red-500/10 text-red-500 text-xs font-medium">
                          Rechazado
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
