import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import type { Prisma } from "@prisma/client";
import type { Status, TipoProblema, Unidade } from "@/types";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  STATUS_LABELS,
  TIPO_LABELS,
  UNIDADE_LABELS,
  PRIORIDADE_LABELS,
} from "@/lib/constants";
import { calcTempoAtendimento, formatDate } from "@/lib/utils";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") || "xlsx";
  const status = searchParams.get("status") as Status | null;
  const unidade = searchParams.get("unidade") as Unidade | null;
  const tipo = searchParams.get("tipo") as TipoProblema | null;
  const setor = searchParams.get("setor");
  const tecnicoId = searchParams.get("tecnicoId");
  const dataInicio = searchParams.get("dataInicio");
  const dataFim = searchParams.get("dataFim");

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

  const chamados = await prisma.chamado.findMany({
    where,
    include: {
      tecnico: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const rows = chamados.map((c) => {
    const tempo = calcTempoAtendimento(c.createdAt, c.resolvidoEm);
    return {
      protocolo: c.protocolo,
      dataAbertura: formatDate(c.createdAt),
      solicitante: c.nomesolicitante,
      setor: c.setor,
      unidade: UNIDADE_LABELS[c.unidade] || c.unidade,
      tipo: TIPO_LABELS[c.tipo] || c.tipo,
      prioridade: PRIORIDADE_LABELS[c.prioridade] || c.prioridade,
      descricao: c.descricao,
      status: STATUS_LABELS[c.status] || c.status,
      tecnico: c.tecnico?.name || "—",
      dataResolucao: formatDate(c.resolvidoEm),
      observacoes: c.observacao || "",
      tempoAtendimento: tempo !== null ? String(tempo) : "—",
    };
  });

  const headers = [
    "Protocolo",
    "Data Abertura",
    "Nome Solicitante",
    "Setor",
    "Unidade",
    "Tipo",
    "Prioridade",
    "Descrição",
    "Status",
    "Técnico Responsável",
    "Data Resolução",
    "Observações",
    "Tempo Atendimento (horas)",
  ];

  if (format === "csv") {
    const escape = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      headers.join(","),
      ...rows.map((r) =>
        [
          r.protocolo,
          r.dataAbertura,
          r.solicitante,
          r.setor,
          r.unidade,
          r.tipo,
          r.prioridade,
          r.descricao,
          r.status,
          r.tecnico,
          r.dataResolucao,
          r.observacoes,
          r.tempoAtendimento,
        ]
          .map(escape)
          .join(",")
      ),
    ];
    const csv = "\uFEFF" + lines.join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="chamados-esbaam.csv"`,
      },
    });
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "UNIESBAM HelpDesk";
  const sheet = workbook.addWorksheet("Chamados");
  sheet.columns = headers.map((h) => ({ header: h, key: h, width: 22 }));
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF2EA44F" },
  };
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };

  rows.forEach((r) => {
    sheet.addRow([
      r.protocolo,
      r.dataAbertura,
      r.solicitante,
      r.setor,
      r.unidade,
      r.tipo,
      r.prioridade,
      r.descricao,
      r.status,
      r.tecnico,
      r.dataResolucao,
      r.observacoes,
      r.tempoAtendimento,
    ]);
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="chamados-esbaam.xlsx"`,
    },
  });
}
