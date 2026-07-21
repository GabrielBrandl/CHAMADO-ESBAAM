"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { StatusBadge, PrioridadeBadge } from "@/components/chamados/status-badge";
import { HistoricoTimeline } from "@/components/chamados/historico-timeline";
import { useToast } from "@/hooks/use-toast";
import {
  TIPO_LABELS,
  UNIDADE_LABELS,
  STATUS_LABELS,
  PRIORIDADE_LABELS,
} from "@/lib/constants";
import {
  calcTempoAtendimento,
  formatDate,
  formatTempoAtendimento,
} from "@/lib/utils";
import { ArrowLeft, CheckCircle2, UserCheck } from "lucide-react";

type Chamado = {
  id: string;
  protocolo: string;
  titulo: string;
  descricao: string;
  observacao: string | null;
  status: string;
  prioridade: string;
  tipo: string;
  unidade: string;
  setor: string;
  nomesolicitante: string;
  createdAt: string;
  resolvidoEm: string | null;
  tecnico: { id: string; name: string } | null;
  historico: {
    id: string;
    acao: string;
    detalhes: string | null;
    createdAt: string;
    autor: { name: string };
  }[];
};

export default function SuporteChamadoPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [chamado, setChamado] = useState<Chamado | null>(null);
  const [status, setStatus] = useState("");
  const [prioridade, setPrioridade] = useState("");
  const [comentario, setComentario] = useState("");
  const [loading, setLoading] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  async function load() {
    const res = await fetch(`/api/chamados/${params.id}`);
    if (!res.ok) {
      toast({ title: "Erro ao carregar", variant: "destructive" });
      return;
    }
    const data = await res.json();
    setChamado(data);
    setStatus(data.status);
    setPrioridade(data.prioridade);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  async function patch(body: Record<string, unknown>, msg: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/chamados/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Erro",
          description: data.error,
          variant: "destructive",
        });
        return;
      }
    setChamado(data);
    setStatus(data.status);
    setPrioridade(data.prioridade);
    setComentario("");
    toast({ title: msg });
    router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (!chamado) {
    return <p className="text-slate-500">Carregando chamado...</p>;
  }

  const tempo = calcTempoAtendimento(chamado.createdAt, chamado.resolvidoEm);

  return (
    <div className="space-y-6">
      <Button variant="outline" size="sm" asChild>
        <Link href="/suporte">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Voltar à fila
        </Link>
      </Button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-esbaam-green">
            {chamado.protocolo}
          </p>
          <h1 className="text-2xl font-bold">{chamado.titulo}</h1>
          <p className="text-sm text-slate-500">
            {chamado.nomesolicitante} · {UNIDADE_LABELS[chamado.unidade]} ·{" "}
            {chamado.setor}
          </p>
        </div>
        <div className="flex gap-2">
          <StatusBadge status={chamado.status} />
          <PrioridadeBadge prioridade={chamado.prioridade} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="whitespace-pre-wrap">{chamado.descricao}</p>
              {chamado.observacao && (
                <p className="rounded-md bg-slate-50 p-3 text-slate-700">
                  <strong>Obs.:</strong> {chamado.observacao}
                </p>
              )}
              <div className="grid gap-2 sm:grid-cols-2">
                <p>
                  <span className="text-slate-500">Tipo:</span>{" "}
                  {TIPO_LABELS[chamado.tipo]}
                </p>
                <p>
                  <span className="text-slate-500">Técnico:</span>{" "}
                  {chamado.tecnico?.name || "Não atribuído"}
                </p>
                <p>
                  <span className="text-slate-500">Abertura:</span>{" "}
                  {formatDate(chamado.createdAt)}
                </p>
                <p>
                  <span className="text-slate-500">Tempo:</span>{" "}
                  {formatTempoAtendimento(tempo)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  disabled={loading}
                  onClick={() => patch({ assumir: true }, "Chamado assumido!")}
                >
                  <UserCheck className="mr-2 h-4 w-4" />
                  Pegar chamado
                </Button>
                <Button
                  variant="secondary"
                  disabled={loading}
                  onClick={() =>
                    patch(
                      { status: "RESOLVIDO" },
                      "Chamado marcado como resolvido!"
                    )
                  }
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Marcar como resolvido
                </Button>
                <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
                  <DialogTrigger asChild>
                    <Button variant="destructive" disabled={loading}>
                      Cancelar chamado
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Cancelar chamado?</DialogTitle>
                      <DialogDescription>
                        Esta ação alterará o status para Cancelado. Confirma?
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setCancelOpen(false)}
                      >
                        Voltar
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={async () => {
                          await patch(
                            { status: "CANCELADO" },
                            "Chamado cancelado"
                          );
                          setCancelOpen(false);
                        }}
                      >
                        Confirmar cancelamento
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="space-y-2">
                <Label>Alterar status</Label>
                <div className="flex gap-2">
                  <Select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    {Object.entries(STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </Select>
                  <Button
                    variant="outline"
                    disabled={loading || status === chamado.status}
                    onClick={() =>
                      patch({ status }, "Status atualizado!")
                    }
                  >
                    Salvar status
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Definir prioridade</Label>
                <div className="flex gap-2">
                  <Select
                    value={prioridade}
                    onChange={(e) => setPrioridade(e.target.value)}
                  >
                    {Object.entries(PRIORIDADE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </Select>
                  <Button
                    variant="outline"
                    disabled={loading || prioridade === chamado.prioridade}
                    onClick={() =>
                      patch({ prioridade }, "Prioridade atualizada!")
                    }
                  >
                    Salvar prioridade
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Resposta / observação interna</Label>
                <Textarea
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  rows={4}
                  placeholder="Descreva a ação realizada ou resposta ao usuário..."
                />
                <Button
                  disabled={loading || !comentario.trim()}
                  onClick={() =>
                    patch(
                      { comentario: comentario.trim() },
                      "Comentário adicionado!"
                    )
                  }
                >
                  Adicionar comentário
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Histórico</CardTitle>
          </CardHeader>
          <CardContent>
            <HistoricoTimeline items={chamado.historico} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
