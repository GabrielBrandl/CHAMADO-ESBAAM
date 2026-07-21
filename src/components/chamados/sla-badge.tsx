import { Badge } from "@/components/ui/badge";
import { formatSlaRestante, isSlaEstourado } from "@/lib/sla";
import { cn } from "@/lib/utils";
import { Clock, AlertTriangle } from "lucide-react";

export function SlaBadge({
  slaLimite,
  status,
  resolvidoEm,
}: {
  slaLimite: Date | string | null | undefined;
  status: string;
  resolvidoEm?: Date | string | null;
}) {
  if (!slaLimite) return null;
  const atrasado = isSlaEstourado(slaLimite, status, resolvidoEm);
  const label = formatSlaRestante(slaLimite, status);

  if (status === "RESOLVIDO" || status === "CANCELADO") {
    return (
      <Badge
        variant="outline"
        className={cn(
          "border-0 gap-1",
          atrasado ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
        )}
      >
        {atrasado ? (
          <AlertTriangle className="h-3 w-3" />
        ) : (
          <Clock className="h-3 w-3" />
        )}
        SLA {atrasado ? "estourado" : "no prazo"}
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "border-0 gap-1",
        atrasado ? "bg-red-100 text-red-800" : "bg-emerald-50 text-emerald-800"
      )}
    >
      {atrasado ? (
        <AlertTriangle className="h-3 w-3" />
      ) : (
        <Clock className="h-3 w-3" />
      )}
      {label}
    </Badge>
  );
}
