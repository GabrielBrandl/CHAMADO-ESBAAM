import { z } from "zod";
import { passwordPolicySchema } from "@/lib/password-policy";

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "Senha obrigatória"),
});

export const trocarSenhaSchema = z
  .object({
    senhaAtual: z.string().min(1, "Senha atual obrigatória"),
    novaSenha: passwordPolicySchema,
    confirmarSenha: z.string().min(1, "Confirmação obrigatória"),
  })
  .refine((data) => data.novaSenha === data.confirmarSenha, {
    message: "As senhas não coincidem",
    path: ["confirmarSenha"],
  });

export const chamadoSchema = z.object({
  nomesolicitante: z.string().min(3, "Informe o nome completo"),
  emailContato: z.string().email("E-mail inválido").optional().or(z.literal("")),
  unidade: z.enum(["ADRIANOPOLIS", "CENTRO"]),
  setor: z.string().min(1, "Selecione o setor"),
  tipo: z.enum([
    "HARDWARE",
    "SOFTWARE",
    "REDE",
    "IMPRESSORA",
    "ACESSO_SENHA",
    "OUTROS",
  ]),
  prioridade: z.enum(["BAIXA", "MEDIA", "ALTA", "CRITICA"]).optional(),
  titulo: z.string().min(5, "Título deve ter ao menos 5 caracteres"),
  descricao: z.string().min(10, "Descrição deve ter ao menos 10 caracteres"),
  observacao: z.string().optional(),
});

export const chamadoPublicoSchema = chamadoSchema.extend({
  emailContato: z.string().email("E-mail de contato obrigatório"),
});

export const updateChamadoSchema = z.object({
  status: z
    .enum([
      "ABERTO",
      "EM_ANDAMENTO",
      "AGUARDANDO_USUARIO",
      "RESOLVIDO",
      "CANCELADO",
    ])
    .optional(),
  tecnicoId: z.string().nullable().optional(),
  prioridade: z.enum(["BAIXA", "MEDIA", "ALTA", "CRITICA"]).optional(),
  observacao: z.string().optional(),
  comentario: z.string().optional(),
  assumir: z.boolean().optional(),
});

export const comentarioSchema = z.object({
  texto: z.string().min(2, "Comentário muito curto"),
  interno: z.boolean().optional(),
});

export const avaliacaoSchema = z.object({
  nota: z.number().int().min(1).max(5),
  comentario: z.string().optional(),
});

export const usuarioSchema = z.object({
  name: z.string().min(3, "Nome obrigatório"),
  email: z.string().email("E-mail inválido"),
  role: z.enum(["ADMIN", "SUPORTE", "USUARIO"]),
  password: passwordPolicySchema.optional(),
  active: z.boolean().optional(),
});

export const faqSchema = z.object({
  pergunta: z.string().min(5),
  resposta: z.string().min(10),
  categoria: z.string().min(1),
  ordem: z.number().int().optional(),
  ativo: z.boolean().optional(),
});

export type ChamadoInput = z.infer<typeof chamadoSchema>;
export type UpdateChamadoInput = z.infer<typeof updateChamadoSchema>;
export type UsuarioInput = z.infer<typeof usuarioSchema>;
