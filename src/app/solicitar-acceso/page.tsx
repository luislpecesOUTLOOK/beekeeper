"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Lock, User, AlertCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const field =
  "w-full rounded-xl bg-card px-4 py-3 text-cream placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber";

export default function SolicitarAccesoPage() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const resp = await fetch("/api/auth/solicitar-acceso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, email, password }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || "Error al solicitar acceso");
        setLoading(false);
        return;
      }

      setSuccess(data.mensaje || "Solicitud enviada. Pendiente de aprobación.");
      setNombre("");
      setEmail("");
      setPassword("");
    } catch {
      setError("Error al solicitar acceso");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-cream/10 bg-ink/85 backdrop-blur px-[5%] py-4">
          <div className="mx-auto max-w-6xl flex items-center gap-3">
            <Link href="/">
              <span className="font-extrabold tracking-tight text-cream">LaCajaAmbar</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-[5%] py-20 bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
          <div className="mx-auto max-w-md">
            <Card padded className="p-8 sm:p-12 border border-cream/10">
              <div className="flex flex-col items-center gap-4 text-center">
                <Send size={48} strokeWidth={2} className="text-amber" />
                <CardTitle className="text-2xl font-extrabold tracking-tight text-cream">
                  Solicitud enviada
                </CardTitle>
                <p className="text-muted text-sm">{success}</p>
                <Link
                  href="/login"
                  className="mt-6 inline-flex items-center gap-2 text-amber hover:underline"
                >
                  Ir al inicio de sesión
                </Link>
              </div>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-cream/10 bg-ink/85 backdrop-blur px-[5%] py-4">
        <div className="mx-auto max-w-6xl flex items-center gap-3">
          <Link href="/">
            <span className="font-extrabold tracking-tight text-cream">LaCajaAmbar</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-[5%] py-20 bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <div className="mx-auto max-w-md">
          <Card padded className="p-8 sm:p-12 border border-cream/10">
            <div className="flex flex-col items-center gap-2 mb-8">
              <User size={48} strokeWidth={2} className="text-amber" />
              <CardTitle className="text-2xl font-extrabold tracking-tight text-cream">
                Solicitar acceso
              </CardTitle>
              <p className="text-muted text-sm">
                Completa tus datos para crear una cuenta de BeeKeeper. Quedará
                pendiente de aprobación por un administrador.
              </p>
            </div>

            <form onSubmit={onSubmit} className="grid gap-5">
              <div className="grid gap-1.5">
                <label htmlFor="nombre" className="text-sm font-medium text-cream">
                  Nombre completo
                </label>
                <Input
                  id="nombre"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Juan Pérez"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className={field}
                />
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="email" className="text-sm font-medium text-cream">
                  Correo electrónico
                </label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="tucorreo@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={field}
                />
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="password" className="text-sm font-medium text-cream">
                  Contraseña
                </label>
                <Input
                  id="password"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="········"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={field}
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-sm text-amber">
                  <AlertCircle size={16} strokeWidth={2} />
                  {error}
                </div>
              )}

              <Button type="submit" variant="amber" size="default" disabled={loading} className="w-full">
                {loading ? "Enviando…" : "Solicitar acceso"}
              </Button>
            </form>

            <div className="mt-6 border-t border-cream/10 pt-6">
              <p className="text-xs text-faint text-center">
                Ya tienes acceso?{" "}
                <Link
                  href="/login"
                  className="text-amber hover:underline"
                >
                  Inicia sesión aquí
                </Link>
              </p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
