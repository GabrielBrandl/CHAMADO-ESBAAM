"use client";

import { useEffect, useState } from "react";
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
import { formatDate } from "@/lib/utils";

type Audit = {
  id: string;
  email: string;
  sucesso: boolean;
  motivo: string | null;
  ip: string | null;
  createdAt: string;
  user: { name: string; role: string } | null;
};

export default function AuditoriaPage() {
  const [data, setData] = useState<Audit[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetch("/api/auditoria")
      .then((r) => r.json())
      .then((j) => {
        setData(j.data || []);
        setTotal(j.total || 0);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Auditoria de login</h1>
        <p className="text-sm text-slate-500">
          {total} registros · tentativas de acesso ao sistema
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Últimos acessos</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Data</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Usuário</TableHead>
                <TableHead>Resultado</TableHead>
                <TableHead>Motivo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((a, i) => (
                <TableRow
                  key={a.id}
                  className={i % 2 === 1 ? "bg-slate-50/60" : undefined}
                >
                  <TableCell>{formatDate(a.createdAt)}</TableCell>
                  <TableCell>{a.email}</TableCell>
                  <TableCell>{a.user?.name || "—"}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        a.sucesso
                          ? "border-0 bg-green-100 text-green-800"
                          : "border-0 bg-red-100 text-red-800"
                      }
                    >
                      {a.sucesso ? "Sucesso" : "Falha"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">
                    {a.motivo || "—"}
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
