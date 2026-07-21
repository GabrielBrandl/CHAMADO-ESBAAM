"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutGrid, List, Hand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge, PrioridadeBadge } from "@/components/chamados/status-badge";
import { SlaBadge } from "@/components/chamados/sla-badge";
import { useToast } from "@/hooks/use-toast";
import {
  STATUS_LABELS,
  TIPO_LABELS,
  UNIDADE_LABELS,
} from "@/lib/constants";
import { formatDate, cn } from "@/lib/utils";

export type FilaChamado = {
  id: string;
  protocolo: string;
  titulo: string;
  status: string;
  prioridade: string;
  tipo: string;
  unidade: string;
  setor: string;
  nomesolicitante: string;
  createdAt: string;
  resolvidoEm: string | null;
  slaLimite: string | null;
  tecnicoId: string | null;
  tecnico: { name: string } | null;
};

const KANBAN_COLS = [
  "ABERTO",
  "EM_ANDAMENTO",
  "AGUARDANDO_USUARIO",
  "RESOLVIDO",
] as const;

export function SuporteFilaClient({
  chamados,
  currentUserId,
}: {
  chamados: FilaChamado[];
  currentUserId: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [view, setView] = useState<"lista" | "kanban">("lista");
  const [pending, startTransition] = useTransition();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("suporte-fila-view");
    if (saved === "lista" || saved === "kanban") setView(saved);
  }, []);

  function changeView(next: "lista" | "kanban") {
    setView(next);
    localStorage.setItem("suporte-fila-view", next);
  }

  const grouped = useMemo(() => {
    const map: Record<string, FilaChamado[]> = {};
    for (const col of KANBAN_COLS) map[col] = [];
    for (const c of chamados) {
      if (map[c.status]) map[c.status].push(c);
      else if (c.status !== "CANCELADO") {
        (map.ABERTO ||= []).push(c);
      }
    }
    return map;
  }, [chamados]);

  async function pegarChamado(id: string) {
    setLoadingId(id);
    try {
      const res = await fetch(`/api/chamados/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assumir: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Não foi possível pegar o chamado",
          description: data.error,
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Chamado assumido!",
        description: "Ele está em Meus Chamados.",
      });
      startTransition(() => {
        router.push(`/suporte/meus`);
        router.refresh();
      });
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Visualização da fila — escolha lista ou kanban
        </p>
        <div className="inline-flex rounded-lg border border-border bg-card p-1">
          <Button
            size="sm"
            variant={view === "lista" ? "default" : "ghost"}
            onClick={() => changeView("lista")}
            className="gap-1.5"
          >
            <List className="h-4 w-4" />
            Lista
          </Button>
          <Button
            size="sm"
            variant={view === "kanban" ? "default" : "ghost"}
            onClick={() => changeView("kanban")}
            className="gap-1.5"
          >
            <LayoutGrid className="h-4 w-4" />
            Kanban
          </Button>
        </div>
      </div>

      {view === "lista" ? (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Protocolo</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead>Unidade / Setor</TableHead>
                  <TableHead>Status / SLA</TableHead>
                  <TableHead>Prioridade</TableHead>
                  <TableHead>Técnico</TableHead>
                  <TableHead>Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {chamados.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-10 text-center text-muted-foreground"
                    >
                      Nenhum chamado na fila.
                    </TableCell>
                  </TableRow>
                )}
                {chamados.map((c, i) => (
                  <TableRow
                    key={c.id}
                    className={i % 2 === 1 ? "bg-muted/30" : undefined}
                  >
                    <TableCell>
                      <Link
                        href={`/suporte/chamados/${c.id}`}
                        className="font-medium text-esbaam-green hover:underline"
                      >
                        {c.protocolo}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {c.titulo}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {UNIDADE_LABELS[c.unidade]}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {c.setor}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <StatusBadge status={c.status} />
                        <SlaBadge
                          slaLimite={c.slaLimite}
                          status={c.status}
                          resolvidoEm={c.resolvidoEm}
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <PrioridadeBadge prioridade={c.prioridade} />
                    </TableCell>
                    <TableCell>{c.tecnico?.name || "—"}</TableCell>
                    <TableCell>
                      {!c.tecnicoId || c.tecnicoId !== currentUserId ? (
                        <Button
                          size="sm"
                          disabled={pending || loadingId === c.id}
                          onClick={() => pegarChamado(c.id)}
                        >
                          <Hand className="mr-1 h-3.5 w-3.5" />
                          Pegar
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/suporte/chamados/${c.id}`}>Abrir</Link>
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {KANBAN_COLS.map((col) => (
            <div
              key={col}
              className="flex min-h-[320px] flex-col rounded-xl border border-border bg-muted/40"
            >
              <div className="flex items-center justify-between border-b border-border px-3 py-3">
                <h3 className="text-sm font-semibold">
                  {STATUS_LABELS[col]}
                </h3>
                <span className="rounded-full bg-card px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {grouped[col]?.length || 0}
                </span>
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto p-2">
                {(grouped[col] || []).map((c) => (
                  <Card
                    key={c.id}
                    className={cn(
                      "border-border shadow-sm transition hover:border-esbaam-green/40"
                    )}
                  >
                    <CardHeader className="space-y-2 p-3 pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/suporte/chamados/${c.id}`}
                          className="text-xs font-semibold text-esbaam-green hover:underline"
                        >
                          {c.protocolo}
                        </Link>
                        <PrioridadeBadge prioridade={c.prioridade} />
                      </div>
                      <CardTitle className="line-clamp-2 text-sm font-medium leading-snug">
                        {c.titulo}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 p-3 pt-0">
                      <p className="text-xs text-muted-foreground">
                        {UNIDADE_LABELS[c.unidade]} · {c.setor}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {TIPO_LABELS[c.tipo]} · {formatDate(c.createdAt)}
                      </p>
                      <SlaBadge
                        slaLimite={c.slaLimite}
                        status={c.status}
                        resolvidoEm={c.resolvidoEm}
                      />
                      <div className="pt-1">
                        {!c.tecnicoId || c.tecnicoId !== currentUserId ? (
                          <Button
                            size="sm"
                            className="w-full"
                            disabled={pending || loadingId === c.id}
                            onClick={() => pegarChamado(c.id)}
                          >
                            <Hand className="mr-1 h-3.5 w-3.5" />
                            Pegar chamado
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full"
                            asChild
                          >
                            <Link href={`/suporte/chamados/${c.id}`}>
                              Continuar
                            </Link>
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {(grouped[col] || []).length === 0 && (
                  <p className="px-2 py-6 text-center text-xs text-muted-foreground">
                    Vazio
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
