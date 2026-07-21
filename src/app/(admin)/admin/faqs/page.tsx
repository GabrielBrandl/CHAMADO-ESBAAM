"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { FAQ_CATEGORIES } from "@/lib/constants";

type Faq = {
  id: string;
  pergunta: string;
  resposta: string;
  categoria: string;
  ordem: number;
  ativo: boolean;
};

export default function AdminFaqsPage() {
  const { toast } = useToast();
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [form, setForm] = useState({
    pergunta: "",
    resposta: "",
    categoria: "Geral",
    ordem: 0,
  });

  async function load() {
    const res = await fetch("/api/faqs?all=1");
    setFaqs(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: "Erro", description: data.error, variant: "destructive" });
      return;
    }
    toast({ title: "FAQ criada" });
    setForm({ pergunta: "", resposta: "", categoria: "Geral", ordem: 0 });
    load();
  }

  async function toggle(f: Faq) {
    await fetch(`/api/faqs/${f.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ativo: !f.ativo }),
    });
    load();
  }

  async function remove(id: string) {
    await fetch(`/api/faqs/${id}`, { method: "DELETE" });
    toast({ title: "FAQ removida" });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Gerenciar FAQs</h1>
        <p className="text-sm text-slate-500">Base de conhecimento pública</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Nova FAQ</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={create} className="space-y-3">
            <div className="space-y-2">
              <Label>Pergunta</Label>
              <Input
                required
                value={form.pergunta}
                onChange={(e) => setForm({ ...form, pergunta: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Resposta</Label>
              <Textarea
                required
                rows={4}
                value={form.resposta}
                onChange={(e) => setForm({ ...form, resposta: e.target.value })}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select
                  value={form.categoria}
                  onChange={(e) =>
                    setForm({ ...form, categoria: e.target.value })
                  }
                >
                  {FAQ_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Ordem</Label>
                <Input
                  type="number"
                  value={form.ordem}
                  onChange={(e) =>
                    setForm({ ...form, ordem: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <Button type="submit">Publicar FAQ</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Pergunta</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {faqs.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="max-w-md">{f.pergunta}</TableCell>
                  <TableCell>{f.categoria}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        f.ativo
                          ? "border-0 bg-green-100 text-green-800"
                          : "border-0 bg-gray-100 text-gray-700"
                      }
                    >
                      {f.ativo ? "Ativa" : "Inativa"}
                    </Badge>
                  </TableCell>
                  <TableCell className="space-x-2">
                    <Button size="sm" variant="outline" onClick={() => toggle(f)}>
                      {f.ativo ? "Desativar" : "Ativar"}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => remove(f.id)}
                    >
                      Excluir
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
