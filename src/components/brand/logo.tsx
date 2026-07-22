"use client";

import { cn } from "@/lib/utils";

type LogoProps = {
  variant?: "full" | "icon" | "white";
  className?: string;
  priority?: boolean;
};

const LOGO_SRC = "/logo-uniesbam.png";
const LOGO_LIGHT_SRC = "/logo-uniesbam-light.png";

/**
 * Logo oficial UNIESBAM — usada em login, sidebar e páginas públicas.
 * `white` = versão com subtítulo claro, sem fundo (para fundos verdes/escuros).
 */
export function BrandLogo({ variant = "full", className }: LogoProps) {
  const src = variant === "white" ? LOGO_LIGHT_SRC : LOGO_SRC;

  if (variant === "icon") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={LOGO_SRC}
        alt="UNIESBAM"
        width={40}
        height={40}
        className={cn("h-10 w-10 object-contain", className)}
      />
    );
  }

  return (
    <div className={cn("flex items-center justify-center", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="UNIESBAM — Centro Universitário ESBAM"
        width={280}
        height={80}
        className={cn(
          "h-auto w-auto object-contain",
          variant === "white"
            ? "max-h-14 max-w-[220px]"
            : "max-h-20 max-w-[280px]"
        )}
      />
    </div>
  );
}
