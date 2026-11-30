"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const field =
  "w-full rounded-xl bg-card px-4 py-3 text-cream placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const resp = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || "Credenciales inválidas");
        setLoading(false);
        return;
      }

      // Crear sesión en localStorage (misma forma que el auth actual)
      const sesion = {
        id: data.usuario.id,
        nombre: data.usuario.nombre,
        email: data.usuario.email,
        rol: data.usuario.rol,
      };
      localStorage.setItem("beekeeper:session", JSON.stringify(sesion));
      // Mantener retrocompatibilidad con el AuthProvider actual
      localStorage.setItem("beekeeper:user", JSON.stringify(sesion));

      router.push("/colmenares");
    } catch {
      setError("Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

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
              <LogIn size={48} strokeWidth={2} className="text-amber" />
              <CardTitle className="text-2xl font-extrabold tracking-tight text-cream">
                Iniciar sesión
              </CardTitle>
              <p className="text-muted text-sm">
                Accede a BeeKeeper para gestionar tus colmenares y colmenas.
              </p>
            </div>

            <form onSubmit={onSubmit} className="grid gap-5">
              <div className="grid gap-1.5">
                <label htmlFor="login-email" className="text-sm font-medium text-cream">
                  Correo electrónico
                </label>
                <Input
                  id="login-email"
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
                <label htmlFor="login-password" className="text-sm font-medium text-cream">
                  Contraseña
                </label>
                <Input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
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
                {loading ? "Entrando…" : "Iniciar sesión"}
              </Button>
            </form>

            <div className="mt-6 border-t border-cream/10 pt-6">
              <p className="text-xs text-faint text-center">
                ¿No tienes acceso?{" "}
                <Link
                  href="/solicitar-acceso"
                  className="text-amber hover:underline"
                >
                  Solicita acceso aquí
                </Link>
              </p>
              <p className="text-xs text-faint text-center mt-2">
                Usuario de prueba&nbsp;
                <span className="font-mono text-cream">admin@lacajaambar.local</span>{" "}
                /{" "}
                <span className="font-mono text-cream">admin123</span>
              </p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
