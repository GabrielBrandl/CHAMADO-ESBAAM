import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PAGE_SIZE, TIPO_LABELS, UNIDADE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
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
import { Pagination } from "@/components/chamados/pagination";
import { Headphones } from "lucide-react";
import type { Status } from "@/types";

export default async function MeusAtendimentosPage({
  searchParams,
}: {
  searchParams: { page?: string; status?: string };
}) {
  const session = await auth();
  const page = Math.max(1, parseInt(searchParams.page || "1", 10));
  const status = searchParams.status as Status | undefined;

  const where = {
    tecnicoId: session!.user.id,
    ...(status ? { status } : { status: { not: "CANCELADO" } }),
  };

  const [total, chamados] = await Promise.all([
    prisma.chamado.count({ where }),
    prisma.chamado.findMany({
      where,
      orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Meus Chamados</h1>
          <p className="text-sm text-muted-foreground">
            Chamados que você pegou — avance as etapas do atendimento
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/suporte">
            <Headphones className="mr-2 h-4 w-4" />
            Ir para a fila
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Filtros</CardTitle>
          <div className="flex flex-wrap gap-2 pt-2">
            {[
              { label: "Ativos", value: "" },
              { label: "Em Andamento", value: "EM_ANDAMENTO" },
              { label: "Aguardando", value: "AGUARDANDO_USUARIO" },
              { label: "Resolvidos", value: "RESOLVIDO" },
            ].map((f) => (
              <Button
                key={f.value || "all"}
                variant={
                  (!status && !f.value) || status === f.value
                    ? "default"
                    : "outline"
                }
                size="sm"
                asChild
              >
                <Link
                  href={
                    f.value
                      ? `/suporte/meus?status=${f.value}`
                      : "/suporte/meus"
                  }
                >
                  {f.label}
                </Link>
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Protocolo</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>Solicitante</TableHead>
                <TableHead>Unidade</TableHead>
                <TableHead>Status / SLA</TableHead>
                <TableHead>Prioridade</TableHead>
                <TableHead>Atualizado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {chamados.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-10 text-center text-muted-foreground"
                  >
                    Você ainda não pegou nenhum chamado.{" "}
                    <Link
                      href="/suporte"
                      className="text-esbaam-green hover:underline"
                    >
                      Ver fila
                    </Link>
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
                  <TableCell className="max-w-[220px] truncate">
                    {c.titulo}
                  </TableCell>
                  <TableCell>{c.nomesolicitante}</TableCell>
                  <TableCell>
                    <div>{UNIDADE_LABELS[c.unidade]}</div>
                    <div className="text-xs text-muted-foreground">
                      {TIPO_LABELS[c.tipo]}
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
                  <TableCell>{formatDate(c.updatedAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Suspense>
            <Pagination total={total} page={page} pageSize={PAGE_SIZE} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
