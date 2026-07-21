import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { TIPO_LABELS, STATUS_LABELS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { SuporteFilaClient } from "@/components/suporte/suporte-fila";
import type { Prisma } from "@prisma/client";
import type { Status, TipoProblema, Unidade } from "@/types";

export default async function SuportePage({
  searchParams,
}: {
  searchParams: {
    status?: string;
    unidade?: string;
    tipo?: string;
  };
}) {
  const session = await auth();
  const status = searchParams.status as Status | undefined;
  const unidade = searchParams.unidade as Unidade | undefined;
  const tipo = searchParams.tipo as TipoProblema | undefined;

  const where: Prisma.ChamadoWhereInput = {
    ...(status ? { status } : { status: { not: "CANCELADO" } }),
    ...(unidade ? { unidade } : {}),
    ...(tipo ? { tipo } : {}),
  };

  const [chamados, abertos, andamento, meus] = await Promise.all([
    prisma.chamado.findMany({
      where,
      include: { tecnico: { select: { name: true } } },
      orderBy: [{ prioridade: "desc" }, { createdAt: "asc" }],
      take: 100,
    }),
    prisma.chamado.count({ where: { status: "ABERTO" } }),
    prisma.chamado.count({ where: { status: "EM_ANDAMENTO" } }),
    prisma.chamado.count({
      where: {
        tecnicoId: session!.user.id,
        status: { notIn: ["RESOLVIDO", "CANCELADO"] },
      },
    }),
  ]);

  const serialized = chamados.map((c) => ({
    id: c.id,
    protocolo: c.protocolo,
    titulo: c.titulo,
    status: c.status,
    prioridade: c.prioridade,
    tipo: c.tipo,
    unidade: c.unidade,
    setor: c.setor,
    nomesolicitante: c.nomesolicitante,
    createdAt: c.createdAt.toISOString(),
    resolvidoEm: c.resolvidoEm?.toISOString() || null,
    slaLimite: c.slaLimite?.toISOString() || null,
    tecnicoId: c.tecnicoId,
    tecnico: c.tecnico,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Fila de Suporte</h1>
          <p className="text-sm text-muted-foreground">
            Pegue um chamado para atendê-lo em{" "}
            <Link
              href="/suporte/meus"
              className="font-medium text-esbaam-green hover:underline"
            >
              Meus Chamados
            </Link>
          </p>
        </div>
        <Button asChild variant="secondary">
          <Link href="/suporte/meus">Meus Chamados ({meus})</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Abertos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {abertos}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Em andamento
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
              {andamento}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Comigo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-esbaam-green">{meus}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filtros</CardTitle>
          <form className="mt-3 grid gap-3 sm:grid-cols-4">
            <Select name="status" defaultValue={status || ""}>
              <option value="">Todos os status</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
            <Select name="unidade" defaultValue={unidade || ""}>
              <option value="">Todas as unidades</option>
              <option value="ADRIANOPOLIS">Adrianópolis</option>
              <option value="CENTRO">Centro</option>
            </Select>
            <Select name="tipo" defaultValue={tipo || ""}>
              <option value="">Todos os tipos</option>
              {Object.entries(TIPO_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
            <Button type="submit">Filtrar</Button>
          </form>
        </CardHeader>
      </Card>

      <SuporteFilaClient
        chamados={serialized}
        currentUserId={session!.user.id}
      />
    </div>
  );
}
