import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.firstAccess) redirect("/trocar-senha");
  if (session.user.role === "ADMIN") redirect("/admin");
  if (session.user.role === "SUPORTE") redirect("/suporte/meus");
  redirect("/chamados");
}
