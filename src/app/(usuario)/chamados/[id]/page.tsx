import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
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
import { StatusBadge, PrioridadeBadge } from "@/components/chamados/status-badge";
import { SlaBadge } from "@/components/chamados/sla-badge";
import { HistoricoTimeline } from "@/components/chamados/historico-timeline";
import { ChamadoInteracoes, PrintButton } from "@/components/chamados/chamado-interacoes";
import { ArrowLeft, Paperclip } from "lucide-react";

export default async function ChamadoDetalhePage({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();
  const chamado = await prisma.chamado.findUnique({
    where: { id: params.id },
    include: {
      solicitante: { select: { id: true, name: true, email: true } },
      tecnico: { select: { id: true, name: true, email: true } },
      historico: {
        include: { autor: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
      comentarios: {
        include: { autor: { select: { id: true, name: true } } },
        orderBy: { createdAt: "asc" },
      },
      anexos: true,
      avaliacao: true,
    },
  });

  if (!chamado) notFound();

  const isOwner = chamado.solicitanteId === session!.user.id;
  const isStaff =
    session!.user.role === "ADMIN" || session!.user.role === "SUPORTE";
  if (!isOwner && !isStaff) notFound();

  const tempo = calcTempoAtendimento(chamado.createdAt, chamado.resolvidoEm);
  const comentariosVisiveis =
    session!.user.role === "USUARIO"
      ? chamado.comentarios.filter((c) => !c.interno)
      : chamado.comentarios;

  return (
    <div className="space-y-6 print:space-y-3">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Button variant="outline" size="sm" asChild>
          <Link href="/chamados">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Voltar
          </Link>
        </Button>
        {isStaff && (
          <Button variant="secondary" size="sm" asChild>
            <Link href={`/suporte/chamados/${chamado.id}`}>
              Abrir no painel de suporte
            </Link>
          </Button>
        )}
        <PrintButton />
      </div>

      <div className="hidden print:block print:mb-4">
        <p className="text-lg font-bold text-esbaam-green">UNIESBAM HelpDesk</p>
        <p className="text-sm">Comprovante do chamado</p>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-esbaam-green">
            {chamado.protocolo}
          </p>
          <h1 className="text-2xl font-bold text-slate-900">{chamado.titulo}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={chamado.status} />
          <PrioridadeBadge prioridade={chamado.prioridade} />
          <SlaBadge
            slaLimite={chamado.slaLimite}
            status={chamado.status}
            resolvidoEm={chamado.resolvidoEm}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 print:col-span-3 print:shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Detalhes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs font-medium uppercase text-slate-500">
                Descrição
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">
                {chamado.descricao}
              </p>
            </div>
            {chamado.observacao && (
              <div>
                <p className="text-xs font-medium uppercase text-slate-500">
                  Observações
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">
                  {chamado.observacao}
                </p>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <Info label="Solicitante" value={chamado.nomesolicitante} />
              <Info label="Unidade" value={UNIDADE_LABELS[chamado.unidade]} />
              <Info label="Setor" value={chamado.setor} />
              <Info label="Tipo" value={TIPO_LABELS[chamado.tipo]} />
              <Info
                label="Prioridade"
                value={PRIORIDADE_LABELS[chamado.prioridade]}
              />
              <Info
                label="Técnico"
                value={chamado.tecnico?.name || "Não atribuído"}
              />
              <Info label="Abertura" value={formatDate(chamado.createdAt)} />
              <Info label="Resolução" value={formatDate(chamado.resolvidoEm)} />
              <Info
                label="Tempo de atendimento"
                value={formatTempoAtendimento(tempo)}
              />
              <Info
                label="SLA limite"
                value={formatDate(chamado.slaLimite)}
              />
            </div>

            {chamado.anexos.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium uppercase text-slate-500">
                  Anexos
                </p>
                <ul className="space-y-2">
                  {chamado.anexos.map((a) => (
                    <li key={a.id}>
                      <a
                        href={`/uploads/${a.nomeArquivo}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-esbaam-green hover:underline"
                      >
                        <Paperclip className="h-4 w-4" />
                        {a.nomeOriginal}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {chamado.avaliacao && (
              <div className="rounded-lg bg-amber-50 p-3 text-sm">
                <p className="font-medium">
                  Avaliação: {chamado.avaliacao.nota}/5
                </p>
                {chamado.avaliacao.comentario && (
                  <p className="mt-1 text-slate-600">
                    {chamado.avaliacao.comentario}
                  </p>
                )}
              </div>
            )}

            <div className="print:hidden">
              <ChamadoInteracoes
                chamadoId={chamado.id}
                status={chamado.status}
                isOwner={isOwner}
                isStaff={isStaff}
                hasAvaliacao={!!chamado.avaliacao}
                comentarios={comentariosVisiveis.map((c) => ({
                  id: c.id,
                  texto: c.texto,
                  interno: c.interno,
                  autorNome: c.autorNome,
                  createdAt: c.createdAt.toISOString(),
                }))}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="print:hidden">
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

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase text-slate-500">{label}</p>
      <p className="mt-0.5 text-sm text-slate-800">{value}</p>
    </div>
  );
}
