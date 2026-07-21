"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BookOpen, Headphones, TicketPlus, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { BrandLogo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

type Portal = "usuario" | "equipe";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [portal, setPortal] = useState<Portal>("usuario");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function switchPortal(next: Portal) {
    setPortal(next);
    setEmail("");
    setPassword("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const check = await fetch("/api/auth/rate-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const checkData = await check.json();
      if (!check.ok) {
        toast({
          title: "Bloqueado temporariamente",
          description: checkData.error,
          variant: "destructive",
        });
        return;
      }

      const res = await signIn("credentials", {
        email,
        password,
        portal,
        redirect: false,
      });
      if (res?.error) {
        toast({
          title: "Falha no login",
          description:
            portal === "usuario"
              ? "E-mail/senha inválidos ou esta conta não é de usuário."
              : "E-mail/senha inválidos ou esta conta não é de suporte/admin.",
          variant: "destructive",
        });
        return;
      }
      toast({ title: "Bem-vindo!", description: "Login realizado com sucesso." });
      router.push(searchParams.get("callbackUrl") || "/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-esbaam-green via-esbaam-green-dark to-slate-900 p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(249,168,37,0.15),_transparent_50%)]" />
      <div className="absolute right-4 top-4 z-20">
        <ThemeToggle
          variant="outline"
          className="border-white/30 bg-white/10 text-white hover:bg-white/20"
        />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl">
        <div className="mb-5 space-y-3 text-center">
          <div className="mx-auto flex justify-center">
            <BrandLogo />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-esbaam-green-dark">
              HelpDesk
            </h1>
            <p className="text-sm text-slate-500">
              Sistema de chamados de TI — UNIESBAM
            </p>
          </div>
        </div>

        {/* Abas */}
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => switchPortal("usuario")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
              portal === "usuario"
                ? "bg-white text-esbaam-green-dark shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            <User className="h-4 w-4" />
            Usuário
          </button>
          <button
            type="button"
            onClick={() => switchPortal("equipe")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
              portal === "equipe"
                ? "bg-white text-esbaam-green-dark shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            <Headphones className="h-4 w-4" />
            Suporte / Admin
          </button>
        </div>

        <p className="mb-4 text-center text-xs text-slate-500">
          {portal === "usuario"
            ? "Acesso para solicitantes abrirem e acompanharem chamados."
            : "Acesso restrito à equipe de TI (suporte e administradores)."}
        </p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-700">
              E-mail
            </Label>
            <Input
              id="email"
              type="email"
              placeholder={
                portal === "usuario"
                  ? "seu.email@esbaam.edu.br"
                  : "suporte@esbaam.edu.br"
              }
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="border-slate-300 bg-white text-slate-900"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-slate-700">
              Senha
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="border-slate-300 bg-white text-slate-900"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading
              ? "Entrando..."
              : portal === "usuario"
                ? "Entrar como usuário"
                : "Entrar na equipe de TI"}
          </Button>
        </form>

        {portal === "usuario" && (
          <div className="mt-6 grid gap-2 border-t border-slate-200 pt-4">
            <Button
              variant="outline"
              asChild
              className="w-full justify-start border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
            >
              <Link href="/abrir-chamado">
                <TicketPlus className="mr-2 h-4 w-4" />
                Abrir chamado sem login
              </Link>
            </Button>
            <Button
              variant="ghost"
              asChild
              className="w-full justify-start text-slate-700 hover:bg-slate-100"
            >
              <Link href="/base-conhecimento">
                <BookOpen className="mr-2 h-4 w-4" />
                Base de conhecimento
              </Link>
            </Button>
          </div>
        )}

        {portal === "equipe" && (
          <p className="mt-6 border-t border-slate-200 pt-4 text-center text-xs text-slate-500">
            Em caso de problemas de acesso, contate o administrador do sistema.
          </p>
        )}

        {portal === "usuario" && (
          <p className="mt-4 text-center text-xs text-slate-500">
            Em caso de problemas de acesso, contate a TI.
          </p>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-esbaam-green text-white">
          Carregando...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
