import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { auth } from "@/lib/auth";
import { AppShell } from "@/components/layout/app-shell";
import { PublicHeader } from "@/components/layout/public-header";

async function FaqContent({ showPublicHeader }: { showPublicHeader: boolean }) {
  const faqs = await prisma.faq.findMany({
    where: { ativo: true },
    orderBy: [{ categoria: "asc" }, { ordem: "asc" }],
  });

  const grouped: Record<string, (typeof faqs)[number][]> = {};
  for (const f of faqs) {
    if (!grouped[f.categoria]) grouped[f.categoria] = [];
    grouped[f.categoria].push(f);
  }

  return (
    <div className={showPublicHeader ? "min-h-screen bg-background" : ""}>
      {showPublicHeader && <PublicHeader />}

      <div
        className={
          showPublicHeader ? "mx-auto max-w-4xl p-4 py-8" : "space-y-6"
        }
      >
        <div className="mb-6 flex items-center gap-3">
          <BookOpen className="h-7 w-7 text-esbaam-green" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Base de conhecimento
            </h1>
            <p className="text-sm text-muted-foreground">
              Perguntas frequentes e soluções rápidas
            </p>
          </div>
        </div>

        {Object.keys(grouped).length === 0 && (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              Nenhuma FAQ publicada ainda.
            </CardContent>
          </Card>
        )}

        <div className="space-y-6">
          {Object.entries(grouped).map(([cat, items]) => (
            <Card key={cat}>
              <CardHeader>
                <CardTitle className="text-base text-esbaam-green">
                  {cat}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map((f) => (
                  <details
                    key={f.id}
                    className="group rounded-lg border border-border bg-card p-4"
                  >
                    <summary className="cursor-pointer font-medium text-foreground">
                      {f.pergunta}
                    </summary>
                    <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                      {f.resposta}
                    </p>
                  </details>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function BaseConhecimentoPage() {
  const session = await auth();
  if (session?.user) {
    return (
      <AppShell>
        <FaqContent showPublicHeader={false} />
      </AppShell>
    );
  }
  return <FaqContent showPublicHeader />;
}
