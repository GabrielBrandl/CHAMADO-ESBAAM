"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/constants";

export function PublicHeader() {
  return (
    <header className="bg-gradient-to-r from-esbaam-green to-esbaam-green-dark px-4 py-4 text-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandLogo variant="white" className="max-h-10" />
          <div className="hidden sm:block">
            <p className="text-sm font-semibold">{BRAND.product}</p>
            <p className="text-xs text-green-100">{BRAND.institution}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle
            variant="outline"
            className="border-white/30 bg-white/10 text-white hover:bg-white/20"
          />
          <Button variant="secondary" size="sm" asChild>
            <Link href="/abrir-chamado">Abrir chamado</Link>
          </Button>
          <Button
            size="sm"
            className="bg-white text-esbaam-green hover:bg-slate-100"
            asChild
          >
            <Link href="/login">Entrar</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
