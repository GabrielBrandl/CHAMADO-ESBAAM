import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import type { Status, TipoProblema, Unidade } from "@/types";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gerarProtocolo } from "@/lib/protocolo";
import { chamadoSchema } from "@/lib/validations";
import { PAGE_SIZE } from "@/lib/constants";
import { calcSlaLimite } from "@/lib/sla";
import { emailChamadoAberto } from "@/lib/email";
import { saveUpload } from "@/lib/upload";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const status = searchParams.get("status") as Status | null;
  const unidade = searchParams.get("unidade") as Unidade | null;
  const tipo = searchParams.get("tipo") as TipoProblema | null;
  const setor = searchParams.get("setor");
  const tecnicoId = searchParams.get("tecnicoId");
  const dataInicio = searchParams.get("dataInicio");
  const dataFim = searchParams.get("dataFim");
  const sla = searchParams.get("sla");
  const q = searchParams.get("q");

  const where: Prisma.ChamadoWhereInput = {};

  if (session.user.role === "USUARIO") {
    where.solicitanteId = session.user.id;
  }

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

  if (sla === "atrasado") {
    where.AND = [
      { status: { notIn: ["RESOLVIDO", "CANCELADO"] } },
      { slaLimite: { lt: new Date() } },
    ];
  }

  if (q) {
    where.OR = [
      { protocolo: { contains: q } },
      { titulo: { contains: q } },
      { nomesolicitante: { contains: q } },
      { descricao: { contains: q } },
    ];
  }

  const [total, data] = await Promise.all([
    prisma.chamado.count({ where }),
    prisma.chamado.findMany({
      where,
      include: {
        solicitante: { select: { id: true, name: true, email: true } },
        tecnico: { select: { id: true, name: true, email: true } },
        avaliacao: true,
        _count: { select: { anexos: true, comentarios: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  return NextResponse.json({ data, total, page, pageSize: PAGE_SIZE });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const contentType = req.headers.get("content-type") || "";
  let body: Record<string, unknown> = {};
  let file: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const entries: [string, string][] = [];
    form.forEach((v, k) => {
      if (typeof v === "string") entries.push([k, v]);
    });
    body = Object.fromEntries(entries);
    const f = form.get("anexo");
    if (f instanceof File && f.size > 0) file = f;
  } else {
    body = await req.json();
  }

  const parsed = chamadoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos" },
      { status: 400 }
    );
  }

  const protocolo = await gerarProtocolo();
  const data = parsed.data;
  const now = new Date();
  const prioridade = "MEDIA";
  const slaLimite = calcSlaLimite(now, prioridade);

  const chamado = await prisma.chamado.create({
    data: {
      protocolo,
      titulo: data.titulo,
      descricao: data.descricao,
      tipo: data.tipo,
      prioridade,
      unidade: data.unidade,
      setor: data.setor,
      nomesolicitante: data.nomesolicitante,
      emailContato: data.emailContato || session.user.email,
      observacao: data.observacao || null,
      solicitanteId: session.user.id,
      slaLimite,
      historico: {
        create: {
          autorId: session.user.id,
          acao: "Chamado aberto",
          detalhes: `Protocolo ${protocolo} criado · SLA até ${slaLimite.toLocaleString("pt-BR")}`,
        },
      },
    },
    include: {
      solicitante: { select: { id: true, name: true, email: true } },
      tecnico: { select: { id: true, name: true, email: true } },
    },
  });

  if (file) {
    try {
      const saved = await saveUpload(file);
      await prisma.anexo.create({
        data: {
          chamadoId: chamado.id,
          uploaderId: session.user.id,
          ...saved,
        },
      });
      await prisma.historico.create({
        data: {
          chamadoId: chamado.id,
          autorId: session.user.id,
          acao: "Anexo adicionado",
          detalhes: saved.nomeOriginal,
        },
      });
    } catch (e) {
      console.error(e);
    }
  }

  const emailTo = data.emailContato || session.user.email;
  if (emailTo) {
    void emailChamadoAberto({
      to: emailTo,
      nome: data.nomesolicitante,
      protocolo,
      titulo: data.titulo,
    });
  }

  return NextResponse.json(chamado, { status: 201 });
}
