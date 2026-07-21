import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { DEFAULT_PASSWORD } from "@/lib/constants";

type Params = { params: { id: string } };

export async function POST(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }

  const hash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  try {
    await prisma.user.update({
      where: { id: params.id },
      data: { password: hash, firstAccess: true },
    });
    return NextResponse.json({
      ok: true,
      message: `Senha redefinida para ${DEFAULT_PASSWORD}`,
    });
  } catch {
    return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });
  }
}
