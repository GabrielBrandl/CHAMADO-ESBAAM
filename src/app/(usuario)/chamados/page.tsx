import Link from "next/link";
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
import { Pagination } from "@/components/chamados/pagination";
import { PlusCircle } from "lucide-react";
import type { Status } from "@/types";
import { Suspense } from "react";

export default async function MeusChamadosPage({
  searchParams,
}: {
  searchParams: { page?: string; status?: string };
}) {
  const session = await auth();
  const page = Math.max(1, parseInt(searchParams.page || "1", 10));
  const status = searchParams.status as Status | undefined;

  const where = {
    solicitanteId: session!.user.id,
    ...(status ? { status } : {}),
  };

  const [total, chamados] = await Promise.all([
    prisma.chamado.count({ where }),
    prisma.chamado.findMany({
      where,
      include: { tecnico: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Meus Chamados</h1>
          <p className="text-sm text-slate-500">
            Acompanhe o status dos seus chamados de TI
          </p>
        </div>
        <Button asChild>
          <Link href="/chamados/novo">
            <PlusCircle className="mr-2 h-4 w-4" />
            Novo Chamado
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Filtros rápidos</CardTitle>
          <div className="flex flex-wrap gap-2 pt-2">
            {[
              { label: "Todos", value: "" },
              { label: "Abertos", value: "ABERTO" },
              { label: "Em Andamento", value: "EM_ANDAMENTO" },
              { label: "Resolvidos", value: "RESOLVIDO" },
            ].map((f) => (
              <Button
                key={f.value || "all"}
                variant={!status && !f.value ? "default" : status === f.value ? "default" : "outline"}
                size="sm"
                asChild
              >
                <Link href={f.value ? `/chamados?status=${f.value}` : "/chamados"}>
                  {f.label}
                </Link>
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Protocolo</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>Unidade</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Prioridade</TableHead>
                <TableHead>Abertura</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {chamados.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-slate-500">
                    Nenhum chamado encontrado.
                  </TableCell>
                </TableRow>
              )}
              {chamados.map((c, i) => (
                <TableRow
                  key={c.id}
                  className={i % 2 === 1 ? "bg-slate-50/60" : undefined}
                >
                  <TableCell>
                    <Link
                      href={`/chamados/${c.id}`}
                      className="font-medium text-esbaam-green hover:underline"
                    >
                      {c.protocolo}
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-[220px] truncate">{c.titulo}</TableCell>
                  <TableCell>{UNIDADE_LABELS[c.unidade]}</TableCell>
                  <TableCell>{TIPO_LABELS[c.tipo]}</TableCell>
                  <TableCell>
                    <StatusBadge status={c.status} />
                  </TableCell>
                  <TableCell>
                    <PrioridadeBadge prioridade={c.prioridade} />
                  </TableCell>
                  <TableCell>{formatDate(c.createdAt)}</TableCell>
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
