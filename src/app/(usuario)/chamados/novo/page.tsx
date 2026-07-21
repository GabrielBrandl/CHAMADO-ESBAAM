"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { SETORES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function NovoChamadoPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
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

  useEffect(() => {
    if (session?.user?.name) {
      setForm((f) =>
        f.nomesolicitante ? f : { ...f, nomesolicitante: session.user.name }
      );
    }
    if (session?.user?.email) {
      setForm((f) =>
        f.emailContato ? f : { ...f, emailContato: session.user.email }
      );
    }
  }, [session?.user?.name, session?.user?.email]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!unidade) {
      toast({
        title: "Selecione a unidade",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries({ ...form, unidade }).forEach(([k, v]) => fd.append(k, v));
      if (anexo) fd.append("anexo", anexo);

      const res = await fetch("/api/chamados", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Erro",
          description: data.error || "Não foi possível abrir o chamado.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Chamado aberto!",
        description: `Protocolo ${data.protocolo}`,
      });
      router.push(`/chamados/${data.id}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Novo Chamado</h1>
        <p className="text-sm text-slate-500">
          Preencha os dados para abrir um chamado de TI
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados do chamado</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Seu nome completo</Label>
              <Input
                value={form.nomesolicitante}
                onChange={(e) =>
                  setForm({ ...form, nomesolicitante: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label>E-mail para notificações</Label>
              <Input
                type="email"
                value={form.emailContato}
                onChange={(e) =>
                  setForm({ ...form, emailContato: e.target.value })
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Unidade</Label>
                <Select
                  value={unidade}
                  onChange={(e) => {
                    setUnidade(e.target.value as "ADRIANOPOLIS" | "CENTRO");
                    setForm({ ...form, setor: "" });
                  }}
                  required
                >
                  <option value="">Selecione...</option>
                  <option value="ADRIANOPOLIS">Adrianópolis</option>
                  <option value="CENTRO">Centro</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Setor</Label>
                <Select
                  value={form.setor}
                  onChange={(e) => setForm({ ...form, setor: e.target.value })}
                  required
                  disabled={!unidade}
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
              <Label>Tipo do Problema</Label>
              <Select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                required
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
              <Label>Título breve do problema</Label>
              <Input
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                required
                minLength={5}
              />
            </div>

            <div className="space-y-2">
              <Label>Descrição detalhada</Label>
              <Textarea
                value={form.descricao}
                onChange={(e) =>
                  setForm({ ...form, descricao: e.target.value })
                }
                required
                minLength={10}
                rows={5}
              />
            </div>

            <div className="space-y-2">
              <Label>Observações (opcional)</Label>
              <Textarea
                value={form.observacao}
                onChange={(e) =>
                  setForm({ ...form, observacao: e.target.value })
                }
                rows={3}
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

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Abrindo..." : "Abrir chamado"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
