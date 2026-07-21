import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/db";
import {
  PAGE_SIZE,
  STATUS_LABELS,
  TIPO_LABELS,
  UNIDADE_LABELS,
  SETORES,
} from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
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
import { Download } from "lucide-react";
import type { Prisma } from "@prisma/client";
import type { Status, TipoProblema, Unidade } from "@/types";

export default async function AdminChamadosPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const page = Math.max(1, parseInt(searchParams.page || "1", 10));
  const status = searchParams.status as Status | undefined;
  const unidade = searchParams.unidade as Unidade | undefined;
  const tipo = searchParams.tipo as TipoProblema | undefined;
  const setor = searchParams.setor;
  const tecnicoId = searchParams.tecnicoId;
  const dataInicio = searchParams.dataInicio;
  const dataFim = searchParams.dataFim;
  const q = searchParams.q;

  const where: Prisma.ChamadoWhereInput = {};
  if (status) where.status = status;
  if (unidade) where.unidade = unidade;
  if (tipo) where.tipo = tipo;
  if (setor) where.setor = setor;
  if (tecnicoId) where.tecnicoId = tecnicoId;
  if (dataInicio || dataFim) {
    where.createdAt = {};
    if (dataInicio) where.createdAt.gte = new Date(dataInicio);
    if (dataFim) {
      const end = new Date(dataFim);
      end.setHours(23, 59, 59, 999);
      where.createdAt.lte = end;
    }
  }
  if (q) {
    where.OR = [
      { protocolo: { contains: q } },
      { titulo: { contains: q } },
      { nomesolicitante: { contains: q } },
    ];
  }

  const [total, chamados, tecnicos] = await Promise.all([
    prisma.chamado.count({ where }),
    prisma.chamado.findMany({
      where,
      include: { tecnico: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.user.findMany({
      where: { role: { in: ["SUPORTE", "ADMIN"] }, active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const exportQs = new URLSearchParams();
  Object.entries(searchParams).forEach(([k, v]) => {
    if (v && k !== "page") exportQs.set(k, v);
  });

  const allSetores = Array.from(
    new Set([...SETORES.ADRIANOPOLIS, ...SETORES.CENTRO])
  ).sort();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Todos os Chamados</h1>
          <p className="text-sm text-slate-500">
            Filtros avançados e exportação
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href={`/api/export?format=csv&${exportQs.toString()}`}>
              <Download className="mr-2 h-4 w-4" />
              CSV
            </a>
          </Button>
          <Button asChild>
            <a href={`/api/export?format=xlsx&${exportQs.toString()}`}>
              <Download className="mr-2 h-4 w-4" />
              XLSX
            </a>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filtros</CardTitle>
          <form className="mt-3 grid gap-3 md:grid-cols-3 lg:grid-cols-4">
            <Input
              name="q"
              placeholder="Buscar protocolo, título..."
              defaultValue={q || ""}
            />
            <Select name="status" defaultValue={status || ""}>
              <option value="">Status</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
            <Select name="unidade" defaultValue={unidade || ""}>
              <option value="">Unidade</option>
              <option value="ADRIANOPOLIS">Adrianópolis</option>
              <option value="CENTRO">Centro</option>
            </Select>
            <Select name="tipo" defaultValue={tipo || ""}>
              <option value="">Tipo</option>
              {Object.entries(TIPO_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
            <Select name="setor" defaultValue={setor || ""}>
              <option value="">Setor</option>
              {allSetores.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
            <Select name="tecnicoId" defaultValue={tecnicoId || ""}>
              <option value="">Técnico</option>
              {tecnicos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
            <Input
              type="date"
              name="dataInicio"
              defaultValue={dataInicio || ""}
            />
            <Input type="date" name="dataFim" defaultValue={dataFim || ""} />
            <Button type="submit" className="md:col-span-3 lg:col-span-4">
              Aplicar filtros
            </Button>
          </form>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Protocolo</TableHead>
                <TableHead>Solicitante</TableHead>
                <TableHead>Unidade / Setor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Prioridade</TableHead>
                <TableHead>Técnico</TableHead>
                <TableHead>Abertura</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {chamados.map((c, i) => (
                <TableRow
                  key={c.id}
                  className={i % 2 === 1 ? "bg-slate-50/60" : undefined}
                >
                  <TableCell>
                    <Link
                      href={`/suporte/chamados/${c.id}`}
                      className="font-medium text-esbaam-green hover:underline"
                    >
                      {c.protocolo}
                    </Link>
                  </TableCell>
                  <TableCell>{c.nomesolicitante}</TableCell>
                  <TableCell>
                    <div>{UNIDADE_LABELS[c.unidade]}</div>
                    <div className="text-xs text-slate-500">{c.setor}</div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={c.status} />
                  </TableCell>
                  <TableCell>
                    <PrioridadeBadge prioridade={c.prioridade} />
                  </TableCell>
                  <TableCell>{c.tecnico?.name || "—"}</TableCell>
                  <TableCell>{formatDate(c.createdAt)}</TableCell>
                </TableRow>
              ))}
              {chamados.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-10 text-center text-slate-500"
                  >
                    Nenhum chamado encontrado.
                  </TableCell>
                </TableRow>
              )}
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
