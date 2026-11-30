"use client";

import { Search, List } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { HiveCardSupabase } from "@/components/hives/HiveCardSupabase";

interface ColmenaOut {
  id: string;
  code: string;
  apiaryId: string;
  qrPayload?: string;
  inventory: any;
  latestMetrics: any;
  lastWaxChangeDate?: string;
  createdAt: string;
  updatedAt: string;
}

export default function HivesPage() {
  const { user } = useAuth();
  const [hives, setHives] = useState<ColmenaOut[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetchColmenas();
  }, [user]);

  async function fetchColmenas() {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(
        `/api/colmenas?usuarioId=${encodeURIComponent(user!.id)}`,
        { cache: "no-store" },
      );
      if (!resp.ok) throw new Error("Error al cargar colmenas");
      const data = await resp.json();
      setHives(data.data || []);
    } catch (e: any) {
      setError(e.message || "Error al cargar colmenas");
    } finally {
      setLoading(false);
    }
  }

  const filtered = hives.filter(
    (h) =>
      h.code.toLowerCase().includes(query.toLowerCase()) ||
      h.apiaryId.toLowerCase().includes(query.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <p className="text-muted">Cargando colmenas…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-[5%] py-20 bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <Card padded className="p-8 sm:p-12 border border-cream/10 text-center">
          <h2 className="text-2xl font-extrabold text-cream">Debes iniciar sesión</h2>
          <p className="mt-2 text-muted">Inicia sesión para gestionar tus colmenas.</p>
          <Button variant="amber" size="default" asChild onClick={() => window.location.href="/login"}>
            Ir al login
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-cream/10 bg-ink/85 backdrop-blur px-[5%] py-4">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="font-extrabold tracking-tight text-cream">LaCajaAmbar</span>
          </Link>
          <Link href="/colmenares" className="text-sm font-medium text-muted hover:text-amber transition-colors">
            Colmenares
          </Link>
        </div>
      </header>

      <main className="flex-1 px-[5%] py-10 sm:py-16 max-w-6xl mx-auto bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <div className="flex flex-col gap-4">
          <div>
            <p className="font-mono text-[13px] uppercase tracking-[0.16em] text-amber">
              Colmenas
            </p>
            <h1 className="text-balance text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
              Todas las colmenas
            </h1>
            <p className="mt-2 text-muted leading-relaxed">
              Busca por código o gestiona el inventario de colmenas.
            </p>
          </div>

          <div className="relative mt-6">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <input
              type="text"
              placeholder="Buscar código (Ej. LC-001)…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 rounded-xl border border-cream/10 bg-card text-cream text-sm focus:outline-none focus:ring-2 focus:ring-amber`}
            />
          </div>

          {error && (
            <div className="p-4 rounded-lg border border-amber/20 bg-amber/5 text-amber text-sm">
              {error}
            </div>
          )}

          <Card padded={false} className="border border-cream/10">
            <CardHeader>
              <CardTitle className="text-sm">Listado ({filtered.length})</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-4">
                {filtered.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <p className="text-muted text-sm">No hay colmenas registradas.</p>
                  </div>
                ) : (
                  filtered.map((hive) => (
                    <HiveCardSupabase key={hive.id} hive={hive} />
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <div className="pt-8 flex items-center gap-2">
            <Link href="/colmenar/nuevo">
              <Button variant="amber" size="default" className="flex-1">
                <List size={20} strokeWidth={2.5} /> Nuevo Colmenar
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
