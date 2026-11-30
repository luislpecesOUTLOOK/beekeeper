"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogIn, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";

export default function WelcomePage() {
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
              <Image
                src="/assets/logo-lacajaambar.png"
                alt="LaCajaAmbar"
                width={96}
                height={82}
                className="h-20 w-auto"
              />
              <p className="font-mono text-[13px] uppercase tracking-[0.16em] text-amber">
                BeeKeeper · Acceso
              </p>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
                Bienvenido
              </CardTitle>
              <p className="mt-2 leading-relaxed text-muted">
                Inicia sesión para gestionar tus colmenares y colmenas.
              </p>
            </div>

            <div className="grid gap-4">
              <Link href="/login" className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl border border-cream/10 hover:border-amber/50 transition-colors group">
                <LogIn size={32} strokeWidth={2} className="text-amber group-hover:text-cream transition-colors" />
                <span className="font-semibold text-cream">Iniciar sesión</span>
                <span className="text-xs text-faint">Acceder con tu cuenta</span>
              </Link>

              <Link href="/solicitar-acceso" className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl border border-cream/10 hover:border-amber/50 transition-colors group">
                <UserPlus size={32} strokeWidth={2} className="text-amber group-hover:text-cream transition-colors" />
                <span className="font-semibold text-cream">Solicitar acceso</span>
                <span className="text-xs text-faint">Crear nueva cuenta de usuario</span>
              </Link>
            </div>

            <div className="mt-8 p-4 rounded-lg border border-cream/5 bg-ink/30 text-center">
              <p className="text-xs text-faint">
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
