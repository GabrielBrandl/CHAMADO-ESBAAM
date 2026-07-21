import Link from "next/link";
import { prisma } from "@/lib/db";
import {
  STATUS_LABELS,
  TIPO_LABELS,
  UNIDADE_LABELS,
  PRIORIDADE_LABELS,
} from "@/lib/constants";
import {
  calcTempoAtendimento,
  formatDate,
  formatTempoAtendimento,
} from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/chamados/status-badge";
import { Download } from "lucide-react";

export default async function RelatoriosPage() {
  const chamados = await prisma.chamado.findMany({
    include: { tecnico: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Relatórios</h1>
          <p className="text-sm text-slate-500">
            Visualização em planilha dos chamados (últimos 100)
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href="/api/export?format=csv">
              <Download className="mr-2 h-4 w-4" />
              Exportar CSV
            </a>
          </Button>
          <Button asChild>
            <a href="/api/export?format=xlsx">
              <Download className="mr-2 h-4 w-4" />
              Exportar XLSX
            </a>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Relatório completo{" "}
            <Link
              href="/admin/chamados"
              className="ml-2 text-sm font-normal text-esbaam-green hover:underline"
            >
              (filtros avançados)
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-esbaam-green text-white hover:bg-esbaam-green">
                <TableHead className="text-white">Protocolo</TableHead>
                <TableHead className="text-white">Abertura</TableHead>
                <TableHead className="text-white">Solicitante</TableHead>
                <TableHead className="text-white">Setor</TableHead>
                <TableHead className="text-white">Unidade</TableHead>
                <TableHead className="text-white">Tipo</TableHead>
                <TableHead className="text-white">Prioridade</TableHead>
                <TableHead className="text-white">Status</TableHead>
                <TableHead className="text-white">Técnico</TableHead>
                <TableHead className="text-white">Resolução</TableHead>
                <TableHead className="text-white">Tempo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {chamados.map((c, i) => {
                const tempo = calcTempoAtendimento(c.createdAt, c.resolvidoEm);
                return (
                  <TableRow
                    key={c.id}
                    className={i % 2 === 1 ? "bg-slate-50/60" : undefined}
                  >
                    <TableCell className="font-medium">{c.protocolo}</TableCell>
                    <TableCell>{formatDate(c.createdAt)}</TableCell>
                    <TableCell>{c.nomesolicitante}</TableCell>
                    <TableCell>{c.setor}</TableCell>
                    <TableCell>{UNIDADE_LABELS[c.unidade]}</TableCell>
                    <TableCell>{TIPO_LABELS[c.tipo]}</TableCell>
                    <TableCell>
                      {PRIORIDADE_LABELS[c.prioridade]}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={c.status} />
                    </TableCell>
                    <TableCell>{c.tecnico?.name || "—"}</TableCell>
                    <TableCell>{formatDate(c.resolvidoEm)}</TableCell>
                    <TableCell>{formatTempoAtendimento(tempo)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <p className="mt-2 text-xs text-slate-500">
            Status exibidos: {Object.values(STATUS_LABELS).join(", ")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
