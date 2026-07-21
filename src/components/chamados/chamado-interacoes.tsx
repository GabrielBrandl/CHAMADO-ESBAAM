"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Printer } from "lucide-react";
import { ComentariosPanel } from "@/components/chamados/comentarios-panel";
import { AvaliacaoForm } from "@/components/chamados/avaliacao-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

type Comentario = {
  id: string;
  texto: string;
  interno: boolean;
  autorNome: string;
  createdAt: string;
};

export function ChamadoInteracoes({
  chamadoId,
  status,
  isOwner,
  isStaff,
  hasAvaliacao,
  comentarios,
}: {
  chamadoId: string;
  status: string;
  isOwner: boolean;
  isStaff: boolean;
  hasAvaliacao: boolean;
  comentarios: Comentario[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);

  async function onUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("anexo", file);
      const res = await fetch(`/api/chamados/${chamadoId}/anexos`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: "Erro", description: data.error, variant: "destructive" });
        return;
      }
      toast({ title: "Anexo enviado" });
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6 border-t pt-6">
      <div>
        <h3 className="mb-3 text-sm font-semibold text-slate-800">
          Comentários
        </h3>
        <ComentariosPanel
          chamadoId={chamadoId}
          initial={comentarios}
          canInternal={isStaff}
          onAdded={() => router.refresh()}
        />
      </div>

      <div className="space-y-2">
        <Label>Adicionar anexo</Label>
        <Input
          type="file"
          accept="image/*,application/pdf"
          disabled={uploading}
          onChange={(e) => onUpload(e.target.files?.[0] || null)}
        />
      </div>

      {isOwner && status === "RESOLVIDO" && !hasAvaliacao && (
        <AvaliacaoForm
          chamadoId={chamadoId}
          onDone={() => router.refresh()}
        />
      )}
    </div>
  );
}

export function PrintButton() {
  return (
    <Button variant="outline" size="sm" onClick={() => window.print()}>
      <Printer className="mr-1 h-4 w-4" />
      Imprimir / PDF
    </Button>
  );
}
