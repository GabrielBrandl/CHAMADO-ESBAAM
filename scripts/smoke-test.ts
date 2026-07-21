/**
 * Smoke tests do ESBAAM HelpDesk (API + regras + DB).
 * Uso: npx tsx scripts/smoke-test.ts
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();
const BASE = process.env.TEST_BASE_URL || "http://localhost:3000";

const SLA_HORAS: Record<string, number> = {
  CRITICA: 4,
  ALTA: 8,
  MEDIA: 24,
  BAIXA: 72,
};

let passed = 0;
let failed = 0;

function ok(name: string) {
  passed++;
  console.log(`  ✓ ${name}`);
}

function fail(name: string, err: unknown) {
  failed++;
  console.error(`  ✗ ${name}`);
  console.error(`    ${err instanceof Error ? err.message : String(err)}`);
}

async function assert(name: string, fn: () => Promise<void> | void) {
  try {
    await fn();
    ok(name);
  } catch (e) {
    fail(name, e);
  }
}

function calcSlaLimite(createdAt: Date, prioridade: string) {
  const horas = SLA_HORAS[prioridade] ?? 24;
  return new Date(createdAt.getTime() + horas * 60 * 60 * 1000);
}

function passwordOk(pwd: string) {
  return (
    pwd.length >= 8 &&
    /[A-Z]/.test(pwd) &&
    /[a-z]/.test(pwd) &&
    /[0-9]/.test(pwd) &&
    /[^A-Za-z0-9]/.test(pwd)
  );
}

async function main() {
  console.log("\n=== Smoke tests ESBAAM HelpDesk ===\n");
  console.log(`Base URL: ${BASE}\n`);

  console.log("1) Regras de negócio");
  await assert("SLA crítica = 4h", () => {
    if (SLA_HORAS.CRITICA !== 4) throw new Error("esperado 4");
  });
  await assert("SLA média = 24h", () => {
    if (SLA_HORAS.MEDIA !== 24) throw new Error("esperado 24");
  });
  await assert("calcSlaLimite ALTA = +8h", () => {
    const start = new Date("2026-01-01T10:00:00Z");
    const lim = calcSlaLimite(start, "ALTA");
    const diff = (lim.getTime() - start.getTime()) / 3600000;
    if (diff !== 8) throw new Error(`esperado 8h, got ${diff}`);
  });
  await assert("senha fraca rejeitada", () => {
    if (passwordOk("123456")) throw new Error("aceitou fraca");
  });
  await assert("senha Admin@2024 aceita", () => {
    if (!passwordOk("Admin@2024")) throw new Error("rejeitou forte");
  });

  console.log("\n2) Banco de dados");
  await assert("Prisma conecta", async () => {
    await prisma.$queryRaw`SELECT 1`;
  });
  await assert("usuários seed >= 3", async () => {
    const n = await prisma.user.count();
    if (n < 3) throw new Error(`só ${n}`);
  });
  await assert("admin / Admin@2024 válido", async () => {
    const u = await prisma.user.findUnique({
      where: { email: "admin@esbaam.edu.br" },
    });
    if (!u) throw new Error("admin ausente");
    if (!(await bcrypt.compare("Admin@2024", u.password))) {
      throw new Error("senha inválida");
    }
  });
  await assert("suporte1 role SUPORTE", async () => {
    const u = await prisma.user.findUnique({
      where: { email: "suporte1@esbaam.edu.br" },
    });
    if (!u || u.role !== "SUPORTE") throw new Error("suporte inválido");
  });
  await assert("FAQs ativas >= 1", async () => {
    const n = await prisma.faq.count({ where: { ativo: true } });
    if (n < 1) throw new Error("sem FAQs");
  });
  await assert("logo PNG válida em public/", () => {
    const p = path.join(process.cwd(), "public", "logo-uniesbam.png");
    if (!fs.existsSync(p)) throw new Error("arquivo ausente");
    const buf = fs.readFileSync(p);
    if (buf[0] !== 0x89 || buf[1] !== 0x50) throw new Error("não é PNG");
  });

  console.log("\n3) HTTP (servidor local)");
  await assert("GET /login = 200", async () => {
    const res = await fetch(`${BASE}/login`);
    if (!res.ok) throw new Error(`status ${res.status}`);
  });
  await assert("GET /logo-uniesbam.png = PNG 200", async () => {
    const res = await fetch(`${BASE}/logo-uniesbam.png`);
    if (!res.ok) throw new Error(`status ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf[0] !== 0x89 || buf[1] !== 0x50) {
      throw new Error("não retornou PNG (middleware?)");
    }
  });
  await assert("GET /abrir-chamado = 200", async () => {
    const res = await fetch(`${BASE}/abrir-chamado`);
    if (!res.ok) throw new Error(`status ${res.status}`);
  });
  await assert("GET /base-conhecimento = 200", async () => {
    const res = await fetch(`${BASE}/base-conhecimento`);
    if (!res.ok) throw new Error(`status ${res.status}`);
  });
  await assert("GET /api/faqs = array", async () => {
    const res = await fetch(`${BASE}/api/faqs`);
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("não é array");
  });
  await assert("POST público cria protocolo ESBTI-", async () => {
    const res = await fetch(`${BASE}/api/publico/chamados`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nomesolicitante: "Teste Smoke",
        emailContato: "smoke@test.com",
        unidade: "ADRIANOPOLIS",
        setor: "Biblioteca",
        tipo: "SOFTWARE",
        titulo: "Teste automatizado smoke",
        descricao: "Descrição detalhada do teste smoke automatizado.",
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `status ${res.status}`);
    if (!String(data.protocolo).startsWith("ESBTI-")) {
      throw new Error(`protocolo inválido: ${data.protocolo}`);
    }
    const chamado = await prisma.chamado.findUnique({
      where: { id: data.id },
    });
    if (!chamado) throw new Error("chamado não persistiu");
    if (chamado.prioridade !== "MEDIA") {
      throw new Error(`prioridade default deveria ser MEDIA, got ${chamado.prioridade}`);
    }
    await prisma.historico.deleteMany({ where: { chamadoId: data.id } });
    await prisma.anexo.deleteMany({ where: { chamadoId: data.id } });
    await prisma.comentario.deleteMany({ where: { chamadoId: data.id } });
    await prisma.avaliacao.deleteMany({ where: { chamadoId: data.id } });
    await prisma.chamado.delete({ where: { id: data.id } });
  });
  await assert("/api/chamados sem auth bloqueado", async () => {
    const res = await fetch(`${BASE}/api/chamados`, { redirect: "manual" });
    if (res.status === 200) throw new Error("aberto sem auth");
  });
  await assert("/api/export sem auth bloqueado", async () => {
    const res = await fetch(`${BASE}/api/export?format=csv`, {
      redirect: "manual",
    });
    if (res.status === 200) throw new Error("export aberto");
  });
  await assert("/admin sem auth redireciona", async () => {
    const res = await fetch(`${BASE}/admin`, { redirect: "manual" });
    if (res.status === 200) throw new Error("admin aberto");
  });

  console.log("\n=== Resultado ===");
  console.log(`Passou: ${passed}`);
  console.log(`Falhou: ${failed}\n`);

  await prisma.$disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
