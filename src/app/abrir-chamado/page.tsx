"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { SETORES, BRAND } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function AbrirChamadoPublicoPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [protocolo, setProtocolo] = useState<string | null>(null);
  const [unidade, setUnidade] = useState<"ADRIANOPOLIS" | "CENTRO" | "">("");
  const [anexo, setAnexo] = useState<File | null>(null);
  const [form, setForm] = useState({
    nomesolicitante: "",
    emailContato: "",
    setor: "",
    tipo: "",
    titulo: "",
    descricao: "",
    observacao: "",
  });

  const setores = useMemo(() => {
    if (!unidade) return [];
    return [...SETORES[unidade]];
  }, [unidade]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!unidade) return;
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries({ ...form, unidade }).forEach(([k, v]) => fd.append(k, v));
      if (anexo) fd.append("anexo", anexo);

      const res = await fetch("/api/publico/chamados", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Erro",
          description: data.error,
          variant: "destructive",
        });
        return;
      }
      setProtocolo(data.protocolo);
      toast({ title: "Chamado aberto!", description: data.protocolo });
    } finally {
      setLoading(false);
    }
  }

  if (protocolo) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-esbaam-green to-esbaam-green-dark p-4">
        <Card className="w-full max-w-lg text-center">
          <CardHeader>
            <CardTitle className="text-esbaam-green">Chamado registrado</CardTitle>
            <CardDescription>
              Guarde o protocolo abaixo. Um e-mail de confirmação será enviado
              se o SMTP estiver configurado.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="rounded-lg bg-slate-100 py-4 text-2xl font-bold tracking-wide text-esbaam-green-dark">
              {protocolo}
            </p>
            <div className="flex justify-center gap-2">
              <Button asChild variant="outline">
                <Link href="/login">Fazer login</Link>
              </Button>
              <Button asChild>
                <Link href="/abrir-chamado">Abrir outro</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-gradient-to-r from-esbaam-green to-esbaam-green-dark px-4 py-4 text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo variant="white" className="max-h-10" />
            <div className="hidden sm:block">
              <p className="text-sm font-semibold">{BRAND.product}</p>
              <p className="text-xs text-green-100">{BRAND.institution}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle
              variant="outline"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
            />
            <Button variant="secondary" size="sm" asChild>
              <Link href="/login">Entrar</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 p-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Abrir chamado (sem login)
          </h1>
          <p className="text-sm text-muted-foreground">
            Preencha os dados. Você receberá um protocolo para acompanhamento.
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Nome completo</Label>
                  <Input
                    required
                    value={form.nomesolicitante}
                    onChange={(e) =>
                      setForm({ ...form, nomesolicitante: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>E-mail de contato</Label>
                  <Input
                    type="email"
                    required
                    value={form.emailContato}
                    onChange={(e) =>
                      setForm({ ...form, emailContato: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Unidade</Label>
                  <Select
                    required
                    value={unidade}
                    onChange={(e) => {
                      setUnidade(e.target.value as "ADRIANOPOLIS" | "CENTRO");
                      setForm({ ...form, setor: "" });
                    }}
                  >
                    <option value="">Selecione...</option>
                    <option value="ADRIANOPOLIS">Adrianópolis</option>
                    <option value="CENTRO">Centro</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Setor</Label>
                  <Select
                    required
                    disabled={!unidade}
                    value={form.setor}
                    onChange={(e) => setForm({ ...form, setor: e.target.value })}
                  >
                    <option value="">Selecione...</option>
                    {setores.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select
                  required
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                >
                  <option value="">Selecione...</option>
                  <option value="HARDWARE">Hardware</option>
                  <option value="SOFTWARE">Software</option>
                  <option value="REDE">Rede</option>
                  <option value="IMPRESSORA">Impressora</option>
                  <option value="ACESSO_SENHA">Acesso/Senha</option>
                  <option value="OUTROS">Outros</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Título</Label>
                <Input
                  required
                  minLength={5}
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Textarea
                  required
                  minLength={10}
                  rows={5}
                  value={form.descricao}
                  onChange={(e) =>
                    setForm({ ...form, descricao: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Print / foto (opcional, máx. 5MB)</Label>
                <Input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setAnexo(e.target.files?.[0] || null)}
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Enviando..." : "Abrir chamado"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
