"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function AvaliacaoForm({
  chamadoId,
  onDone,
}: {
  chamadoId: string;
  onDone?: () => void;
}) {
  const { toast } = useToast();
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (nota < 1) {
      toast({ title: "Selecione uma nota", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/chamados/${chamadoId}/avaliacao`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nota, comentario }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Erro", description: data.error, variant: "destructive" });
        return;
      }
      toast({ title: "Obrigado pela avaliação!" });
      onDone?.();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-esbaam-yellow/40 bg-amber-50/50 p-4">
      <p className="text-sm font-semibold text-slate-800">
        Como foi o atendimento?
      </p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setNota(n)}
            className="p-1"
            aria-label={`${n} estrelas`}
          >
            <Star
              className={cn(
                "h-7 w-7",
                n <= nota
                  ? "fill-esbaam-yellow text-esbaam-yellow"
                  : "text-slate-300"
              )}
            />
          </button>
        ))}
      </div>
      <div className="space-y-2">
        <Label>Comentário (opcional)</Label>
        <Textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={2}
        />
      </div>
      <Button disabled={loading} onClick={submit}>
        Enviar avaliação
      </Button>
    </div>
  );
}
