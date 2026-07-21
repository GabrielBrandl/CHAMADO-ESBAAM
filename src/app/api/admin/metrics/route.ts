import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }

  const [
    porStatus,
    porUnidade,
    porTipo,
    porPrioridade,
    avaliacoes,
    atrasados,
    recentes,
  ] = await Promise.all([
    prisma.chamado.groupBy({ by: ["status"], _count: true }),
    prisma.chamado.groupBy({ by: ["unidade"], _count: true }),
    prisma.chamado.groupBy({ by: ["tipo"], _count: true }),
    prisma.chamado.groupBy({ by: ["prioridade"], _count: true }),
    prisma.avaliacao.aggregate({
      _avg: { nota: true },
      _count: true,
    }),
    prisma.chamado.count({
      where: {
        status: { notIn: ["RESOLVIDO", "CANCELADO"] },
        slaLimite: { lt: new Date() },
      },
    }),
    prisma.chamado.findMany({
      select: { createdAt: true, status: true },
      orderBy: { createdAt: "desc" },
      take: 90,
    }),
  ]);

  // Last 7 days volume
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

  return NextResponse.json({
    porStatus: porStatus.map((x) => ({ name: x.status, value: x._count })),
    porUnidade: porUnidade.map((x) => ({ name: x.unidade, value: x._count })),
    porTipo: porTipo.map((x) => ({ name: x.tipo, value: x._count })),
    porPrioridade: porPrioridade.map((x) => ({
      name: x.prioridade,
      value: x._count,
    })),
    mediaAvaliacao: avaliacoes._avg.nota,
    totalAvaliacoes: avaliacoes._count,
    atrasados,
    volume7dias: dias,
  });
}
