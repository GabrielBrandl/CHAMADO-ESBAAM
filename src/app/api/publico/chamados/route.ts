import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { gerarProtocolo } from "@/lib/protocolo";
import { chamadoPublicoSchema } from "@/lib/validations";
import { calcSlaLimite } from "@/lib/sla";
import { emailChamadoAberto } from "@/lib/email";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { saveUpload } from "@/lib/upload";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(`publico:${ip}`, 5, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: `Muitas tentativas. Aguarde ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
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

  const parsed = chamadoPublicoSchema.safeParse(body);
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
      emailContato: data.emailContato,
      observacao: data.observacao || null,
      publico: true,
      solicitanteId: null,
      slaLimite,
      historico: {
        create: {
          acao: "Chamado aberto (público)",
          detalhes: `Protocolo ${protocolo} · ${data.emailContato}`,
        },
      },
    },
  });

  if (file) {
    try {
      const saved = await saveUpload(file);
      await prisma.anexo.create({
        data: { chamadoId: chamado.id, ...saved },
      });
    } catch {
      /* ignore upload errors for public */
    }
  }

  void emailChamadoAberto({
    to: data.emailContato,
    nome: data.nomesolicitante,
    protocolo,
    titulo: data.titulo,
  });

  return NextResponse.json(
    {
      protocolo: chamado.protocolo,
      id: chamado.id,
      message: "Chamado aberto com sucesso. Guarde o protocolo.",
    },
    { status: 201 }
  );
}
