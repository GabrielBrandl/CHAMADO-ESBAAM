import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { faqSchema } from "@/lib/validations";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const all = searchParams.get("all") === "1";
  const session = await auth();

  const where =
    all && session?.user?.role === "ADMIN" ? {} : { ativo: true };

  const faqs = await prisma.faq.findMany({
    where,
    orderBy: [{ categoria: "asc" }, { ordem: "asc" }, { pergunta: "asc" }],
  });

  return NextResponse.json(faqs);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = faqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos" },
      { status: 400 }
    );
  }

  const faq = await prisma.faq.create({
    data: {
      ...parsed.data,
      ordem: parsed.data.ordem ?? 0,
      ativo: parsed.data.ativo ?? true,
      autorId: session.user.id,
    },
  });

  return NextResponse.json(faq, { status: 201 });
}
