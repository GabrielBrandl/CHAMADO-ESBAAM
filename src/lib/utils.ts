import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { differenceInHours, format } from "date-fns";
import { ptBR } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  return format(new Date(date), "dd/MM/yyyy HH:mm", { locale: ptBR });
}

export function formatDateShort(date: Date | string | null | undefined) {
  if (!date) return "—";
  return format(new Date(date), "dd/MM/yyyy", { locale: ptBR });
}

export function calcTempoAtendimento(
  createdAt: Date | string,
  resolvidoEm: Date | string | null | undefined
): number | null {
  if (!resolvidoEm) return null;
  return differenceInHours(new Date(resolvidoEm), new Date(createdAt));
}

export function formatTempoAtendimento(hours: number | null): string {
  if (hours === null || hours === undefined) return "—";
  if (hours < 1) return "< 1h";
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  return rest > 0 ? `${days}d ${rest}h` : `${days}d`;
}
