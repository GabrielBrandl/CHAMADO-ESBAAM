import { AppShell } from "@/components/layout/app-shell";

export default function ChamadosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
