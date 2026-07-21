"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Ticket,
  Users,
  FileBarChart,
  PlusCircle,
  LogOut,
  Menu,
  X,
  Headphones,
  BookOpen,
  Shield,
  HelpCircle,
  ClipboardList,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandLogo } from "@/components/brand/logo";
import { BRAND } from "@/lib/constants";
import type { Role } from "@/types";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Role[];
  badge?: number;
};

export function AppSidebar({
  user,
  abertosCount = 0,
}: {
  user: { name: string; email: string; role: Role };
  abertosCount?: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const items: NavItem[] = [
    {
      href: "/chamados",
      label: "Meus Chamados",
      icon: Ticket,
      roles: ["USUARIO"],
    },
    {
      href: "/suporte/meus",
      label: "Meus Chamados",
      icon: ClipboardList,
      roles: ["SUPORTE", "ADMIN"],
    },
    {
      href: "/chamados/novo",
      label: "Novo Chamado",
      icon: PlusCircle,
      roles: ["USUARIO", "ADMIN", "SUPORTE"],
    },
    {
      href: "/base-conhecimento",
      label: "Base de Conhecimento",
      icon: BookOpen,
      roles: ["USUARIO", "ADMIN", "SUPORTE"],
    },
    {
      href: "/suporte",
      label: "Fila de Suporte",
      icon: Headphones,
      roles: ["SUPORTE", "ADMIN"],
      badge: abertosCount,
    },
    {
      href: "/admin",
      label: "Dashboard",
      icon: LayoutDashboard,
      roles: ["ADMIN"],
    },
    {
      href: "/admin/chamados",
      label: "Todos os Chamados",
      icon: Ticket,
      roles: ["ADMIN"],
    },
    {
      href: "/admin/usuarios",
      label: "Usuários",
      icon: Users,
      roles: ["ADMIN"],
    },
    {
      href: "/admin/relatorios",
      label: "Relatórios",
      icon: FileBarChart,
      roles: ["ADMIN"],
    },
    {
      href: "/admin/faqs",
      label: "Gerenciar FAQs",
      icon: HelpCircle,
      roles: ["ADMIN"],
    },
    {
      href: "/admin/auditoria",
      label: "Auditoria",
      icon: Shield,
      roles: ["ADMIN"],
    },
  ];

  const visible = items.filter((i) => i.roles.includes(user.role));

  const nav = (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-4 py-4">
        <BrandLogo variant="white" priority className="mx-auto" />
        <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-widest text-esbaam-yellow">
          {BRAND.product} · TI
        </p>
      </div>

      <div className="border-b border-white/10 px-5 py-4">
        <p className="truncate text-sm font-medium text-white">{user.name}</p>
        <p className="truncate text-xs text-green-100">{user.email}</p>
        <p className="mt-1 text-[10px] uppercase tracking-wide text-esbaam-yellow">
          {user.role}
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {visible.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/suporte" &&
              item.href !== "/admin" &&
              item.href !== "/chamados" &&
              pathname.startsWith(item.href)) ||
            (item.href === "/suporte" &&
              pathname === "/suporte");
          const Icon = item.icon;
          return (
            <Link
              key={item.href + item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-white/15 font-medium text-white"
                  : "text-green-50 hover:bg-white/10"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="rounded-full bg-esbaam-yellow px-2 py-0.5 text-[10px] font-bold text-esbaam-green-dark">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-green-100">Tema</span>
          <ThemeToggle className="text-green-50 hover:bg-white/10 hover:text-white" />
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 text-green-50 hover:bg-white/10 hover:text-white"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4" />
          Sair
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 bg-gradient-to-b from-esbaam-green to-esbaam-green-dark lg:block">
        {nav}
      </aside>

      <div className="fixed left-0 right-0 top-0 z-40 flex items-center justify-between bg-gradient-to-r from-esbaam-green to-esbaam-green-dark px-4 py-2 text-white lg:hidden">
        <div className="flex items-center gap-2">
          <BrandLogo variant="white" className="max-h-9 scale-90" />
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle className="text-white hover:bg-white/10" />
          <button onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-72 bg-gradient-to-b from-esbaam-green to-esbaam-green-dark shadow-xl">
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
