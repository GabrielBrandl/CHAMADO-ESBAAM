import { STATUS_COLORS, STATUS_LABELS, PRIORIDADE_COLORS, PRIORIDADE_LABELS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      variant="outline"
      className={cn("border-0 font-medium", STATUS_COLORS[status] || "bg-gray-100")}
    >
      {STATUS_LABELS[status] || status}
    </Badge>
  );
}

export function PrioridadeBadge({ prioridade }: { prioridade: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-0 font-medium",
        PRIORIDADE_COLORS[prioridade] || "bg-gray-100"
      )}
    >
      {PRIORIDADE_LABELS[prioridade] || prioridade}
    </Badge>
  );
}
