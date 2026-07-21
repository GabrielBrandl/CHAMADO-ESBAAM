"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/utils";

type Comentario = {
  id: string;
  texto: string;
  interno: boolean;
  autorNome: string;
  createdAt: string;
};

export function ComentariosPanel({
  chamadoId,
  initial,
  canInternal,
  onAdded,
}: {
  chamadoId: string;
  initial: Comentario[];
  canInternal?: boolean;
  onAdded?: () => void;
}) {
  const { toast } = useToast();
  const [texto, setTexto] = useState("");
  const [interno, setInterno] = useState(false);
  const [items, setItems] = useState(initial);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!texto.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/chamados/${chamadoId}/comentarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: texto.trim(), interno }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Erro", description: data.error, variant: "destructive" });
        return;
      }
      setItems((prev) => [...prev, data]);
      setTexto("");
      toast({ title: "Comentário enviado" });
      onAdded?.();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {items.length === 0 && (
          <p className="text-sm text-slate-500">Nenhum comentário ainda.</p>
        )}
        {items.map((c) => (
          <div
            key={c.id}
            className={`rounded-lg p-3 text-sm ${
              c.interno ? "bg-amber-50 border border-amber-100" : "bg-slate-50"
            }`}
          >
            <div className="flex justify-between gap-2">
              <p className="font-medium">
                {c.autorNome}
                {c.interno && (
                  <span className="ml-2 text-xs text-amber-700">(interno)</span>
                )}
              </p>
              <span className="text-xs text-slate-500">
                {formatDate(c.createdAt)}
              </span>
            </div>
            <p className="mt-1 whitespace-pre-wrap text-slate-700">{c.texto}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2 border-t pt-4">
        <Label>Novo comentário</Label>
        <Textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={3}
          placeholder="Escreva uma mensagem..."
        />
        {canInternal && (
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={interno}
              onChange={(e) => setInterno(e.target.checked)}
            />
            Observação interna (não visível ao solicitante)
          </label>
        )}
        <Button disabled={loading || !texto.trim()} onClick={submit}>
          Enviar
        </Button>
      </div>
    </div>
  );
}
