import { prisma } from "@/lib/db";

/**
 * Gera protocolo no formato ESBTI-YYYYMM-XXXX (sequencial por mês)
 */
export async function gerarProtocolo(): Promise<string> {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const prefix = `ESBTI-${year}${month}-`;

  const ultimo = await prisma.chamado.findFirst({
    where: { protocolo: { startsWith: prefix } },
    orderBy: { protocolo: "desc" },
    select: { protocolo: true },
  });

  let sequencial = 1;
  if (ultimo?.protocolo) {
    const parte = ultimo.protocolo.split("-").pop();
    sequencial = (parseInt(parte || "0", 10) || 0) + 1;
  }

  return `${prefix}${String(sequencial).padStart(4, "0")}`;
}
