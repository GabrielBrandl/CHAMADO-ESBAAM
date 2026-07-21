import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { updateChamadoSchema } from "@/lib/validations";
import { STATUS_LABELS } from "@/lib/constants";
import { calcSlaLimite, isSlaEstourado } from "@/lib/sla";
import { emailStatusAlterado } from "@/lib/email";

type Params = { params: { id: string } };

async function canAccess(chamadoId: string, userId: string, role: string) {
  const chamado = await prisma.chamado.findUnique({
    where: { id: chamadoId },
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

  if (!chamado) return { chamado: null, allowed: false };
  if (role === "ADMIN" || role === "SUPORTE") return { chamado, allowed: true };
  if (chamado.solicitanteId === userId) return { chamado, allowed: true };
  return { chamado, allowed: false };
}

export async function GET(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const { chamado, allowed } = await canAccess(
    params.id,
    session.user.id,
    session.user.role
  );

  if (!chamado) {
    return NextResponse.json({ error: "Chamado não encontrado" }, { status: 404 });
  }
  if (!allowed) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }

  // Hide internal comments from USUARIO
  if (session.user.role === "USUARIO") {
    return NextResponse.json({
      ...chamado,
      comentarios: chamado.comentarios.filter((c) => !c.interno),
    });
  }

  return NextResponse.json(chamado);
}

export async function PATCH(req: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  if (session.user.role === "USUARIO") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updateChamadoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos" },
      { status: 400 }
    );
  }

  const existente = await prisma.chamado.findUnique({
    where: { id: params.id },
    include: { solicitante: true },
  });
  if (!existente) {
    return NextResponse.json({ error: "Chamado não encontrado" }, { status: 404 });
  }

  const data = parsed.data;
  const historicos: { autorId: string; acao: string; detalhes?: string }[] = [];
  const updateData: Record<string, unknown> = {};

  if (data.assumir) {
    updateData.tecnicoId = session.user.id;
    if (existente.status === "ABERTO") {
      updateData.status = "EM_ANDAMENTO";
    }
    historicos.push({
      autorId: session.user.id,
      acao: "Chamado assumido",
      detalhes: `${session.user.name} assumiu o atendimento`,
    });
  }

  if (data.tecnicoId !== undefined && !data.assumir) {
    updateData.tecnicoId = data.tecnicoId;
    if (data.tecnicoId) {
      const tecnico = await prisma.user.findUnique({
        where: { id: data.tecnicoId },
      });
      historicos.push({
        autorId: session.user.id,
        acao: "Técnico atribuído",
        detalhes: `Atribuído a ${tecnico?.name || data.tecnicoId}`,
      });
    } else {
      historicos.push({
        autorId: session.user.id,
        acao: "Técnico removido",
        detalhes: "Chamado sem técnico responsável",
      });
    }
  }

  if (data.prioridade && data.prioridade !== existente.prioridade) {
    updateData.prioridade = data.prioridade;
    updateData.slaLimite = calcSlaLimite(existente.createdAt, data.prioridade);
    historicos.push({
      autorId: session.user.id,
      acao: "Prioridade alterada",
      detalhes: `${existente.prioridade} → ${data.prioridade} (SLA recalculado)`,
    });
  }

  if (data.status && data.status !== existente.status) {
    updateData.status = data.status;
    if (data.status === "RESOLVIDO") {
      updateData.resolvidoEm = new Date();
      const limite = (updateData.slaLimite as Date) || existente.slaLimite;
      updateData.slaEstourado = isSlaEstourado(
        limite,
        "RESOLVIDO",
        updateData.resolvidoEm as Date
      );
    }
    if (data.status === "ABERTO") updateData.resolvidoEm = null;
    historicos.push({
      autorId: session.user.id,
      acao: "Status alterado",
      detalhes: `${STATUS_LABELS[existente.status]} → ${STATUS_LABELS[data.status]}`,
    });
  }

  if (data.observacao !== undefined) {
    updateData.observacao = data.observacao;
  }

  if (data.comentario) {
    historicos.push({
      autorId: session.user.id,
      acao: "Comentário / observação",
      detalhes: data.comentario,
    });
    await prisma.comentario.create({
      data: {
        chamadoId: params.id,
        autorId: session.user.id,
        autorNome: session.user.name,
        texto: data.comentario,
        interno: true,
      },
    });
  }

  const chamado = await prisma.$transaction(async (tx) => {
    await tx.chamado.update({
      where: { id: params.id },
      data: updateData,
    });

    for (const h of historicos) {
      await tx.historico.create({
        data: {
          chamadoId: params.id,
          autorId: h.autorId,
          acao: h.acao,
          detalhes: h.detalhes,
        },
      });
    }

    return tx.chamado.findUnique({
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
  });

  if (data.status && data.status !== existente.status) {
    const to =
      existente.emailContato ||
      existente.solicitante?.email ||
      null;
    if (to) {
      void emailStatusAlterado({
        to,
        nome: existente.nomesolicitante,
        protocolo: existente.protocolo,
        statusLabel: STATUS_LABELS[data.status] || data.status,
      });
    }
  }

  return NextResponse.json(chamado);
}
