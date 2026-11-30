"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import { ChevronLeft, QrCode, ClipboardList, Thermometer } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HiveInspectionSliders } from "@/components/hives/HiveInspectionSliders";
import { MaintenanceLogList } from "@/components/hives/MaintenanceLogList";
import { QRCodeModal } from "@/components/hives/QRCodeModal";
import { getColmena } from "@/lib/colmenas";
import { getApiario } from "@/lib/apiarios";

export default function HiveDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [colmena, setColmena] = useState<any>(null);
  const [apiaryName, setApiaryName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showQR, setShowQR] = useState(false);
  const [activeTab, setActiveTab] = useState<"inspeccion" | "trabajos">("inspeccion");

  useEffect(() => {
    if (!user || !id) {
      setLoading(false);
      return;
    }
    fetchColmena();
  }, [user, id]);

  async function fetchColmena() {
    setLoading(true);
    setError(null);
    try {
      const c = await getColmena(id as string);
      if (!c) {
        setError("Colmena no encontrada");
        setLoading(false);
        return;
      }
      setColmena(c);
      // Obtener el nombre del colmenar
      if (c.apiaryId && user) {
        try {
          const apiario = await getApiario(c.apiaryId, user.id);
          if (apiario) setApiaryName(apiario.name);
        } catch {
          // No es crítico si falla
        }
      }
    } catch (e: any) {
      setError(e.message || "Error al cargar colmena");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <p className="text-muted">Cargando colmena…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-[5%] py-20 bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <Card padded className="p-8 sm:p-12 border border-cream/10 text-center">
          <h2 className="text-2xl font-extrabold text-cream">Debes iniciar sesión</h2>
          <p className="mt-2 text-muted">Inicia sesión para gestionar tus colmenas.</p>
          <Button variant="amber" size="default" asChild onClick={() => router.push("/login")}>
            Ir al login
          </Button>
        </Card>
      </div>
    );
  }

  if (!colmena) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-[5%] py-20 bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <Card padded className="p-8 sm:p-12 border border-cream/10 text-center">
          <h2 className="text-2xl font-extrabold text-cream">Colmena no encontrada</h2>
          <p className="mt-2 text-muted">No tienes acceso a esta colmena o no existe.</p>
          <Button variant="outline" size="default" asChild>
            <Link href="/colmenares">Volver a colmenares</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const tabs = [
    { key: "inspeccion", label: "Inspección", icon: Thermometer },
    { key: "trabajos", label: "Trabajos", icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-cream/10 bg-ink/85 backdrop-blur px-[5%] py-4">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/colmenares">
                <ChevronLeft size={16} strokeWidth={2} className="text-cream" />
                Volver
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowQR(true)}>
              <QrCode size={16} strokeWidth={2} className="text-cream" />
              Etiqueta QR
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-[5%] py-8 sm:py-12 max-w-6xl mx-auto bg-[#121212] bg-[url('/comb.svg')] bg-repeat bg-[length:80px_140px]">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-balance text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
              {colmena.code}
            </h1>
            <p className="mt-1 text-muted leading-relaxed">
              {colmena.inventory.hiveType} · {colmena.inventory.deepBoxes} piso{
                colmena.inventory.deepBoxes !== 1 ? "s" : ""
              }
              {colmena.inventory.honeySupers > 0 ? ` · ${colmena.inventory.honeySupers} alzas` : ""}
            </p>
            <p className="text-xs font-mono text-faint mt-2">{colmena.qrPayload}</p>
          </div>
        </div>

        <Card padded className="p-6 border border-cream/10 mb-6">
          <div className="flex flex-col gap-2">
            {tabs.map((tab) => (
              <Button
                key={tab.key}
                variant={activeTab === tab.key ? "amber" : "outline"}
                size="sm"
                onClick={() => setActiveTab(tab.key as "inspeccion" | "trabajos")}
                className="text-xs text-cream"
              >
                <tab.icon size={16} strokeWidth={2} /> {tab.label}
              </Button>
            ))}
          </div>
        </Card>

        {activeTab === "inspeccion" && (
          <HiveInspectionSliders
            hiveId={colmena.id}
            inventory={colmena.inventory}
            initialMetrics={colmena.latestMetrics}
            onSave={() => {}}
          />
        )}

        {activeTab === "trabajos" && (
          <MaintenanceLogList hiveId={colmena.id} />
        )}

        {showQR && (
          <QRCodeModal
            open
            onClose={() => setShowQR(false)}
            code={colmena.code}
            qrPayload={colmena.qrPayload || ""}
            apiaryName={apiaryName}
          />
        )}
      </main>
    </div>
  );
}
