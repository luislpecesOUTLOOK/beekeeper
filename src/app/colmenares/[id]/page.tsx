"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, ChevronLeft, ShieldAlert, List, AlertCircle, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";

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

export default function ApiaryDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [apiary, setApiary] = useState<ApiaryOut | null>(null);
  const [colmenas, setColmenas] = useState<ColmenaOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!user || !id) {
      setLoading(false);
      return;
    }
    fetchApiary();
    fetchColmenas();
  }, [user, id]);

  async function fetchApiary() {
    try {
      const resp = await fetch(
        `/api/apiarios?id=${encodeURIComponent(id as string)}&usuarioId=${encodeURIComponent(user!.id)}`,
        { cache: "no-store" },
      );
      if (!resp.ok) throw new Error("Error al cargar colmenar");
      const data = await resp.json();
      setApiary(data.data || null);
    } catch (e: any) {
      setError(e.message || "Error al cargar colmenar");
    }
  }

  async function fetchColmenas() {
    try {
      const resp = await fetch(
        `/api/colmenas?apiarioId=${encodeURIComponent(id as string)}&usuarioId=${encodeURIComponent(user!.id)}`,
        { cache: "no-store" },
      );
      if (!resp.ok) throw new Error("Error al cargar colmenas");
      const data = await resp.json();
      setColmenas(data.data || []);
    } catch (e: any) {
      setError(e.message || "Error al cargar colmenas");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateColmena(codigo: string, inventory: any, metrics?: any) {
    if (!user || !id) return;
    setError(null);
    try {
      const resp = await fetch("/api/colmenas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiarioId: id,
          usuarioId: user.id,
          codigo,
          qrPayload: `https://beekeeper.lacajaambar.es/hive/${codigo}`,
          inventory,
          metrics: metrics || {},
          ultimoCambioCera: undefined,
        }),
      });
      if (!resp.ok) {
        const err = await resp.json();
        throw new Error(err.error || "Error al crear colmena");
      }
      const data = await resp.json();
      setColmenas([...colmenas, data.data]);
      setShowForm(false);
    } catch (e: any) {
      setError(e.message || "Error al crear colmena");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <p className="text-muted">Cargando colmenar…</p>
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

  if (!apiary) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-[5%] py-20 bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <Card padded className="p-8 sm:p-12 border border-cream/10 text-center">
          <ShieldAlert size={48} strokeWidth={2} className="text-amber mb-4" />
          <h2 className="text-2xl font-extrabold tracking-tight text-cream">Colmenar no encontrado</h2>
          <p className="mt-2 text-muted">No tienes acceso a este colmenar o no existe.</p>
          <Button variant="outline" size="default" asChild onClick={() => router.push("/colmenares")}>
            Volver a colmenares
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-cream/10 bg-ink/85 backdrop-blur px-[5%] py-4">
        <div className="mx-auto max-w-6xl flex items-center gap-3">
          <Link href="/colmenares" className="flex items-center gap-2">
            <ChevronLeft size={20} strokeWidth={2} className="text-cream" />
            <span className="text-sm text-cream">Volver a colmenares</span>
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
          {/* Header del colmenar */}
          <Card padded className="p-6 border border-cream/10 bg-card/30">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[13px] uppercase tracking-[0.16em] text-amber">
                  Colmenar
                </p>
                <h1 className="text-balance text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
                  {apiary.name}
                </h1>
                {apiary.location && (
                  <p className="mt-1 text-sm text-muted">{apiary.location}</p>
                )}
                {apiary.regaCode && (
                  <p className="mt-1 text-xs font-mono text-faint">REGA: {apiary.regaCode}</p>
                )}
                <p className="mt-2 text-xs text-faint">
                  {apiary.hiveCount} colmena{apiary.hiveCount !== 1 ? "s" : ""} registrada{apiary.hiveCount !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="amber" size="default" onClick={() => setShowForm(true)}>
                  <Plus size={20} strokeWidth={2.5} /> Nueva colmena
                </Button>
                <Button variant="outline" size="default" asChild>
                  <Link href={`/colmenares/${apiary.id}/qrcode`}>Imprimir QR</Link>
                </Button>
              </div>
            </div>
          </Card>

          {error && (
            <div className="p-4 rounded-lg border border-amber/20 bg-amber/5 text-amber text-sm">
              {error}
            </div>
          )}

          {/* Lista de colmenas */}
          <Card padded className="p-6 border border-cream/10">
            <CardHeader>
              <CardTitle className="text-sm font-extrabold tracking-tight text-cream uppercase">
                Colmenas ({colmenas.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {colmenas.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <ShieldAlert size={32} strokeWidth={2} className="text-faint mb-4" />
                  <p className="text-muted text-sm">No hay colmenas registradas aún.</p>
                  <Button variant="amber" size="default" className="mt-4" onClick={() => setShowForm(true)}>
                    Agregar primera colmena
                  </Button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {colmenas.map((colmena) => (
                    <Link
                      key={colmena.id}
                      href={`/hives/${colmena.id}`}
                      className="rounded-xl border border-cream/10 bg-card/30 p-5 hover:border-amber transition-colors group"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-mono font-bold text-amber uppercase">
                              {colmena.code}
                            </span>
                            <span className="text-xs text-faint">COLMENA</span>
                          </div>
                          <h3 className="font-extrabold text-cream text-sm">{colmena.inventory?.hiveType || "Sin tipo"}</h3>
                          <p className="mt-1 text-xs text-muted">
                            {colmena.inventory?.deepBoxes || 0} caja{colmena.inventory?.deepBoxes !== 1 ? "s" : ""} profunda{colmena.inventory?.deepBoxes !== 1 ? "s" : ""}
                            {colmena.inventory?.honeySupers && colmena.inventory.honeySupers > 0 ? `, ${colmena.inventory.honeySupers} melar{colmena.inventory.honeySupers !== 1 ? "es" : ""}` : ""}
                          </p>
                        </div>
                        <List size={18} strokeWidth={2} className="text-faint group-hover:text-amber" />
                      </div>
                      <div className="mt-4 pt-4 border-t border-cream/5">
                        <div className="space-y-1 text-xs">
                          {colmena.latestMetrics && (
                            <>
                              <div className="flex justify-between text-faint">
                                <span>Abejas:</span>
                                <span className="text-cream">{colmena.latestMetrics.beeCoveragePercent || 0}%</span>
                              </div>
                              <div className="flex justify-between text-faint">
                                <span>Cría:</span>
                                <span className="text-cream">{colmena.latestMetrics.broodFrames || 0}</span>
                              </div>
                              <div className="flex justify-between text-faint">
                                <span>Miel:</span>
                                <span className="text-cream">{colmena.latestMetrics.honeyFrames || 0}</span>
                              </div>
                              <div className="flex justify-between text-faint">
                                <span>Reina:</span>
                                <span className="text-cream">{colmena.latestMetrics.queenSpotted ? "Vista" : "No vista"}</span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Formulario para crear colmena */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/80 backdrop-blur">
          <div className="absolute inset-0" onClick={() => setShowForm(false)} aria-label="Cerrar" />
          <Card padded className="w-full max-w-md p-8 border border-cream/10 shadow-2xl">
            <h3 className="font-extrabold tracking-tight text-cream mb-6">Nueva colmena</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              const inventory = {
                hiveType: (formData.get("hiveType") as string) || "Langstroth",
                deepBoxes: parseInt(formData.get("deepBoxes") as string) || 1,
                honeySupers: parseInt(formData.get("honeySupers") as string) || 1,
                framesPerBox: parseInt(formData.get("framesPerBox") as string) || 10,
                totalFrames: parseInt(formData.get("totalFrames") as string) || 10,
                boxMaterial: (formData.get("boxMaterial") as string) || "Madera de pino",
                baseType: (formData.get("baseType") as string) || "Sanitaria / fondo ventilado",
                feederType: (formData.get("feederType") as string) || "Ninguno",
              };
              handleCreateColmena(
                formData.get("codigo") as string,
                inventory,
              );
            }} className="space-y-4">
              <div className="grid gap-1.5">
                <label htmlFor="ch-codigo" className="text-sm font-medium text-cream">Código de colmena</label>
                <input id="ch-codigo" name="codigo" placeholder="Ej. LC-001" required className="w-full rounded-xl bg-card px-4 py-3 text-cream placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber" />
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="ch-type" className="text-sm font-medium text-cream">Tipo de colmena</label>
                <select id="ch-type" name="hiveType" className="w-full rounded-xl bg-card px-4 py-3 text-cream placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber">
                  <option value="Langstroth">Langstroth</option>
                  <option value="Perfección">Perfección</option>
                  <option value="Dadant">Dadant</option>
                  <option value="Industrial">Industrial</option>
                </select>
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="ch-deep" className="text-sm font-medium text-cream">Cajas profundas</label>
                <input id="ch-deep" name="deepBoxes" type="number" value="1" min="1" className="w-full rounded-xl bg-card px-4 py-3 text-cream placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber" />
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="ch-supers" className="text-sm font-medium text-cream">Melareras</label>
                <input id="ch-supers" name="honeySupers" type="number" value="1" min="0" className="w-full rounded-xl bg-card px-4 py-3 text-cream placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber" />
              </div>
              <div className="flex gap-3 pt-6">
                <Button variant="outline" size="default" onClick={() => setShowForm(false)}>Cancelar</Button>
                <Button variant="amber" size="default" type="submit">Crear colmena</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
