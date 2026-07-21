import Link from "next/link";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardCharts } from "@/components/admin/dashboard-charts";
import {
  Ticket,
  Clock,
  CheckCircle2,
  AlertCircle,
  Star,
  AlertTriangle,
} from "lucide-react";

async function getMetrics() {
  const [
    porStatus,
    porUnidade,
    porTipo,
    avaliacoes,
    atrasados,
    recentes,
  ] = await Promise.all([
    prisma.chamado.groupBy({ by: ["status"], _count: true }),
    prisma.chamado.groupBy({ by: ["unidade"], _count: true }),
    prisma.chamado.groupBy({ by: ["tipo"], _count: true }),
    prisma.avaliacao.aggregate({ _avg: { nota: true }, _count: true }),
    prisma.chamado.count({
      where: {
        status: { notIn: ["RESOLVIDO", "CANCELADO"] },
        slaLimite: { lt: new Date() },
      },
    }),
    prisma.chamado.findMany({
      select: { createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
  ]);

  const dias: { dia: string; total: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const total = recentes.filter((c) => {
      const t = new Date(c.createdAt).getTime();
      return t >= d.getTime() && t < next.getTime();
    }).length;
    dias.push({
      dia: d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit" }),
      total,
    });
  }

  return {
    porStatus: porStatus.map((x) => ({ name: x.status, value: x._count })),
    porUnidade: porUnidade.map((x) => ({ name: x.unidade, value: x._count })),
    porTipo: porTipo.map((x) => ({ name: x.tipo, value: x._count })),
    volume7dias: dias,
    mediaAvaliacao: avaliacoes._avg.nota,
    totalAvaliacoes: avaliacoes._count,
    atrasados,
  };
}

export default async function AdminDashboardPage() {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [abertos, andamento, resolvidosHoje, resolvidos, metrics] =
    await Promise.all([
      prisma.chamado.count({ where: { status: "ABERTO" } }),
      prisma.chamado.count({ where: { status: "EM_ANDAMENTO" } }),
      prisma.chamado.count({
        where: { status: "RESOLVIDO", resolvidoEm: { gte: startOfDay } },
      }),
      prisma.chamado.findMany({
        where: { status: "RESOLVIDO", resolvidoEm: { not: null } },
        select: { createdAt: true, resolvidoEm: true },
        take: 200,
      }),
      getMetrics(),
    ]);

  let tempoMedioHoras = 0;
  if (resolvidos.length > 0) {
    const total = resolvidos.reduce((acc, c) => {
      const diff =
        (new Date(c.resolvidoEm!).getTime() - new Date(c.createdAt).getTime()) /
        (1000 * 60 * 60);
      return acc + diff;
    }, 0);
    tempoMedioHoras = Math.round(total / resolvidos.length);
  }

  const kpis = [
    {
      label: "Chamados abertos",
      value: abertos,
      icon: AlertCircle,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Em andamento",
      value: andamento,
      icon: Ticket,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
    },
    {
      label: "Resolvidos hoje",
      value: resolvidosHoje,
      icon: CheckCircle2,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Tempo médio (h)",
      value: tempoMedioHoras,
      icon: Clock,
      color: "text-esbaam-green",
      bg: "bg-green-50",
    },
    {
      label: "SLA atrasados",
      value: metrics.atrasados,
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Nota média",
      value: metrics.mediaAvaliacao
        ? Number(metrics.mediaAvaliacao).toFixed(1)
        : "—",
      icon: Star,
      color: "text-esbaam-yellow",
      bg: "bg-amber-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Admin</h1>
          <p className="text-sm text-slate-500">
            Visão geral do HelpDesk ESBAAM com métricas e gráficos
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/auditoria">Auditoria de login</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/faqs">Gerenciar FAQs</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/chamados">Ver chamados</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">
                  {k.label}
                </CardTitle>
                <div className={`rounded-lg p-2 ${k.bg}`}>
                  <Icon className={`h-4 w-4 ${k.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <p className={`text-3xl font-bold ${k.color}`}>{k.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <DashboardCharts metrics={metrics} />
    </div>
  );
}
