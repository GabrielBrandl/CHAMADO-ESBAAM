import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { comentarioSchema } from "@/lib/validations";

type Params = { params: { id: string } };

export async function POST(req: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const chamado = await prisma.chamado.findUnique({ where: { id: params.id } });
  if (!chamado) {
    return NextResponse.json({ error: "Chamado não encontrado" }, { status: 404 });
  }

  const isStaff =
    session.user.role === "ADMIN" || session.user.role === "SUPORTE";
  const isOwner = chamado.solicitanteId === session.user.id;

  if (!isStaff && !isOwner) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = comentarioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos" },
      { status: 400 }
    );
  }

  const interno = isStaff ? !!parsed.data.interno : false;

  const comentario = await prisma.$transaction(async (tx) => {
    const c = await tx.comentario.create({
      data: {
        chamadoId: params.id,
        autorId: session.user.id,
        autorNome: session.user.name,
        texto: parsed.data.texto,
        interno,
      },
      include: { autor: { select: { id: true, name: true } } },
    });

    await tx.historico.create({
      data: {
        chamadoId: params.id,
        autorId: session.user.id,
        acao: interno ? "Observação interna" : "Comentário do usuário",
        detalhes: parsed.data.texto,
      },
    });

    // If user replies while waiting, move back to EM_ANDAMENTO
    if (
      isOwner &&
      !isStaff &&
      chamado.status === "AGUARDANDO_USUARIO"
    ) {
      await tx.chamado.update({
        where: { id: params.id },
        data: { status: "EM_ANDAMENTO" },
      });
      await tx.historico.create({
        data: {
          chamadoId: params.id,
          autorId: session.user.id,
          acao: "Status alterado",
          detalhes: "Aguardando Usuário → Em Andamento (resposta do solicitante)",
        },
      });
    }

    return c;
  });

  return NextResponse.json(comentario, { status: 201 });
}
