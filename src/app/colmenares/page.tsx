"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, AlertCircle, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ApiaryOut {
  id: string;
  name: string;
  location: string;
  regaCode?: string;
  notes?: string;
  hiveCount: number;
  createdAt: string;
  updatedAt: string;
}

export default function ApiariesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [apiaries, setApiaries] = useState<ApiaryOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetchApiaries();
  }, [user]);

  async function fetchApiaries() {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(
        `/api/apiarios?usuarioId=${encodeURIComponent(user!.id)}`,
        { cache: "no-store" },
      );
      if (!resp.ok) throw new Error("Error al cargar colmenares");
      const data = await resp.json();
      setApiaries(data.data || []);
    } catch (e: any) {
      setError(e.message || "Error al cargar colmenares");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(name: string, location: string, regaCode: string, notes: string) {
    if (!user) return;
    setError(null);
    try {
      const resp = await fetch("/api/apiarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuarioId: user.id,
          nombre: name,
          ubicacion: location,
          regaCode: regaCode || undefined,
          notes: notes || undefined,
        }),
      });
      if (!resp.ok) {
        const err = await resp.json();
        throw new Error(err.error || "Error al crear colmenar");
      }
      const data = await resp.json();
      setApiaries([...apiaries, data.data]);
      router.push(`/colmenares/${data.data.id}`);
    } catch (e: any) {
      setError(e.message || "Error al crear colmenar");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <p className="text-muted">Cargando colmenares…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-cream/10 bg-ink/85 backdrop-blur px-[5%] py-4">
          <div className="mx-auto max-w-6xl flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3">
              <span className="font-extrabold tracking-tight text-cream">LaCajaAmbar</span>
            </Link>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center px-[5%] py-20 bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
          <Card padded className="p-8 sm:p-12 border border-cream/10">
            <AlertCircle size={48} strokeWidth={2} className="text-amber mb-4" />
            <h2 className="text-2xl font-extrabold tracking-tight text-cream">Debes iniciar sesión</h2>
            <p className="mt-2 text-muted">Inicia sesión para gestionar tus colmenares.</p>
            <Button variant="amber" size="default" asChild onClick={() => router.push("/login")}>Ir al login</Button>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-cream/10 bg-ink/85 backdrop-blur px-[5%] py-4">
        <div className="mx-auto max-w-6xl flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <span className="font-extrabold tracking-tight text-cream">LaCajaAmbar</span>
          </Link>
          <span className="ml-auto text-xs text-faint">Sesión: {user.nombre}</span>
          <Button variant="outline" size="sm" onClick={() => {
            localStorage.removeItem("beekeeper:session");
            localStorage.removeItem("beekeeper:user");
            router.push("/");
          }}>
            <LogOut size={18} strokeWidth={2} className="mr-2" /> Cerrar sesión
          </Button>
        </div>
      </header>

      <main className="flex-1 px-[5%] py-10 sm:py-16 max-w-6xl mx-auto bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[13px] uppercase tracking-[0.16em] text-amber">
                Colmenares
              </p>
              <h1 className="text-balance text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
                Tus colmenares
              </h1>
              <p className="mt-2 text-muted leading-relaxed">
                Cada colmenar es tuyo y puede tener de 1 a N colmenas. Crea uno nuevo o selecciona uno existente.
              </p>
            </div>
            <Button variant="amber" size="default" onClick={() => setShowForm(true)}>
              <Plus size={20} strokeWidth={2.5} /> Nuevo colmenar
            </Button>
          </div>

          {error && (
            <div className="p-4 rounded-lg border border-amber/20 bg-amber/5 text-amber text-sm">
              {error}
            </div>
          )}

          <Card padded className="p-6">
            {apiaries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="text-muted text-sm">No hay colmenares registrados aún.</p>
                <Button variant="amber" size="default" className="mt-4" onClick={() => setShowForm(true)}>
                  Crear primer colmenar
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {apiaries.map((apiary) => (
                  <Link
                    key={apiary.id}
                    href={`/colmenares/${apiary.id}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-cream/10 bg-card/40 p-5 hover:border-amber transition-colors"
                  >
                    <div>
                      <h3 className="font-extrabold text-cream">{apiary.name}</h3>
                      <p className="text-sm text-muted">
                        {apiary.location}{apiary.regaCode ? ` · REGA: ${apiary.regaCode}` : ""}
                      </p>
                      <p className="mt-1 text-xs font-mono text-faint">
                        {apiary.hiveCount} colmena{apiary.hiveCount !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <span className="text-amber font-display font-bold">›</span>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </main>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/80 backdrop-blur">
          <div className="absolute inset-0" onClick={() => setShowForm(false)} aria-label="Cerrar" />
          <Card padded className="w-full max-w-md p-8 border border-cream/10 shadow-2xl">
            <h3 className="font-extrabold tracking-tight text-cream mb-6">Nuevo colmenar</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              handleCreate(
                formData.get("name") as string,
                formData.get("location") as string,
                formData.get("regaCode") as string,
                formData.get("notes") as string,
              );
              setShowForm(false);
            }} className="space-y-4">
              <div className="grid gap-1.5">
                <label htmlFor="cm-name" className="text-sm font-medium text-cream">Nombre del colmenar</label>
                <input id="cm-name" name="name" placeholder="Ej. Valle del Henares" required className="w-full rounded-xl bg-card px-4 py-3 text-cream placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber" />
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="cm-location" className="text-sm font-medium text-cream">Ubicación</label>
                <input id="cm-location" name="location" placeholder="Ej. Torrejón de Ardoz, Madrid" className="w-full rounded-xl bg-card px-4 py-3 text-cream placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber" />
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="cm-rega" className="text-sm font-medium text-cream">Código REGA (opcional)</label>
                <input id="cm-rega" name="regaCode" placeholder="Ej. REGA-28-00145" className="w-full rounded-xl bg-card px-4 py-3 text-cream font-mono placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber" />
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="cm-notes" className="text-sm font-medium text-cream">Notas</label>
                <textarea id="cm-notes" name="notes" rows={3} placeholder="Zona de encina y romero…" className="w-full rounded-xl bg-card px-4 py-3 text-cream font-mono placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber" />
              </div>
              <div className="flex gap-3 pt-6">
                <Button variant="outline" size="default" onClick={() => setShowForm(false)}>Cancelar</Button>
                <Button variant="amber" size="default" type="submit">Crear colmenar</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
