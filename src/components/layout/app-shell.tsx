import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AppSidebar } from "@/components/layout/sidebar";
import { redirect } from "next/navigation";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const abertosCount = await prisma.chamado.count({
    where: { status: "ABERTO" },
  });

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar user={session.user} abertosCount={abertosCount} />
      <main className="flex-1 overflow-x-hidden pt-16 lg:pt-0">
        <div className="mx-auto max-w-7xl p-4 md:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
