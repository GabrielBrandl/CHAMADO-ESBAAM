import type { Prioridade } from "@/types";

/** Horas de SLA por prioridade */
export const SLA_HORAS: Record<Prioridade, number> = {
  CRITICA: 4,
  ALTA: 8,
  MEDIA: 24,
  BAIXA: 72,
};

export function calcSlaLimite(
  createdAt: Date,
  prioridade: string
): Date {
  const horas = SLA_HORAS[prioridade as Prioridade] ?? SLA_HORAS.MEDIA;
  return new Date(createdAt.getTime() + horas * 60 * 60 * 1000);
}

export function isSlaEstourado(
  slaLimite: Date | string | null | undefined,
  status: string,
  resolvidoEm?: Date | string | null
): boolean {
  if (!slaLimite) return false;
  if (status === "CANCELADO") return false;
  const limite = new Date(slaLimite);
  if (status === "RESOLVIDO" && resolvidoEm) {
    return new Date(resolvidoEm).getTime() > limite.getTime();
  }
  if (status === "RESOLVIDO") return false;
  return Date.now() > limite.getTime();
}

export function formatSlaRestante(
  slaLimite: Date | string | null | undefined,
  status: string
): string {
  if (!slaLimite || status === "RESOLVIDO" || status === "CANCELADO") {
    return "—";
  }
  const diff = new Date(slaLimite).getTime() - Date.now();
  if (diff < 0) {
    const atrasado = Math.abs(diff);
    const h = Math.floor(atrasado / (1000 * 60 * 60));
    return h < 1 ? "Atrasado <1h" : `Atrasado ${h}h`;
  }
  const h = Math.floor(diff / (1000 * 60 * 60));
  if (h < 1) return "< 1h restante";
  if (h < 24) return `${h}h restantes`;
  return `${Math.floor(h / 24)}d restantes`;
}
