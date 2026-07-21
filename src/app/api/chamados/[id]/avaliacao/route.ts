import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { avaliacaoSchema } from "@/lib/validations";

type Params = { params: { id: string } };

export async function POST(req: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const chamado = await prisma.chamado.findUnique({
    where: { id: params.id },
    include: { avaliacao: true },
  });
  if (!chamado) {
    return NextResponse.json({ error: "Chamado não encontrado" }, { status: 404 });
  }
  if (chamado.solicitanteId !== session.user.id && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }
  if (chamado.status !== "RESOLVIDO") {
    return NextResponse.json(
      { error: "Só é possível avaliar chamados resolvidos" },
      { status: 400 }
    );
  }
  if (chamado.avaliacao) {
    return NextResponse.json({ error: "Chamado já avaliado" }, { status: 400 });
  }

  const body = await req.json();
  const parsed = avaliacaoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos" },
      { status: 400 }
    );
  }

  const avaliacao = await prisma.$transaction(async (tx) => {
    const a = await tx.avaliacao.create({
      data: {
        chamadoId: params.id,
        autorId: session.user.id,
        nota: parsed.data.nota,
        comentario: parsed.data.comentario || null,
      },
    });
    await tx.historico.create({
      data: {
        chamadoId: params.id,
        autorId: session.user.id,
        acao: "Avaliação registrada",
        detalhes: `Nota ${parsed.data.nota}/5${
          parsed.data.comentario ? ` — ${parsed.data.comentario}` : ""
        }`,
      },
    });
    return a;
  });

  return NextResponse.json(avaliacao, { status: 201 });
}
