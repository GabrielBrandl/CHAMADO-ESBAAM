"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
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
import { ROLE_LABELS } from "@/lib/constants";
import { formatDateShort } from "@/lib/utils";
import { PlusCircle } from "lucide-react";

type Usuario = {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  firstAccess: boolean;
  createdAt: string;
};

export default function AdminUsuariosPage() {
  const { toast } = useToast();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/usuarios");
      const data = await res.json();
      setUsuarios(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleActive(u: Usuario) {
    const res = await fetch(`/api/usuarios/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !u.active }),
    });
    if (!res.ok) {
      toast({ title: "Erro ao atualizar", variant: "destructive" });
      return;
    }
    toast({
      title: u.active ? "Usuário desativado" : "Usuário ativado",
    });
    load();
  }

  async function resetSenha(id: string) {
    const res = await fetch(`/api/usuarios/${id}/reset-senha`, {
      method: "POST",
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: "Erro", description: data.error, variant: "destructive" });
      return;
    }
    toast({ title: "Senha redefinida", description: data.message });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Usuários</h1>
          <p className="text-sm text-slate-500">
            Criar, editar e gerenciar contas
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/usuarios/novo">
            <PlusCircle className="mr-2 h-4 w-4" />
            Novo usuário
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lista de usuários</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-slate-500">Carregando...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>Nome</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Perfil</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usuarios.map((u, i) => (
                  <TableRow
                    key={u.id}
                    className={i % 2 === 1 ? "bg-slate-50/60" : undefined}
                  >
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{ROLE_LABELS[u.role] || u.role}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          u.active
                            ? "border-0 bg-green-100 text-green-800"
                            : "border-0 bg-gray-100 text-gray-700"
                        }
                      >
                        {u.active ? "Ativo" : "Inativo"}
                      </Badge>
                      {u.firstAccess && (
                        <Badge className="ml-1 border-0 bg-orange-100 text-orange-800">
                          1º acesso
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>{formatDateShort(u.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleActive(u)}
                        >
                          {u.active ? "Desativar" : "Ativar"}
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => resetSenha(u.id)}
                        >
                          Reset senha
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
