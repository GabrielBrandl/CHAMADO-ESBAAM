import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { saveUpload } from "@/lib/upload";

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

  const form = await req.formData();
  const file = form.get("anexo");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Arquivo obrigatório" }, { status: 400 });
  }

  try {
    const saved = await saveUpload(file);
    const anexo = await prisma.anexo.create({
      data: {
        chamadoId: params.id,
        uploaderId: session.user.id,
        ...saved,
      },
    });
    await prisma.historico.create({
      data: {
        chamadoId: params.id,
        autorId: session.user.id,
        acao: "Anexo adicionado",
        detalhes: saved.nomeOriginal,
      },
    });
    return NextResponse.json(anexo, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Falha no upload" },
      { status: 400 }
    );
  }
}
