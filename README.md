# ESBAAM HelpDesk

Sistema de abertura e gestão de chamados de TI da Faculdade ESBAAM.

## Stack

- **Next.js 14** (App Router) + TypeScript
- **Prisma** + SQLite (dev) / PostgreSQL (produção)
- **NextAuth.js v5** (JWT)
- **Tailwind CSS** + componentes estilo shadcn/ui
- **ExcelJS** (exportação XLSX) · **Recharts** (gráficos) · **Nodemailer** (e-mail)

## Instalação

```bash
npm install
cp .env.example .env
npx prisma db push
npx prisma db seed
npm run dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

## Contas de demonstração

| Perfil  | E-mail                    | Senha        |
|---------|---------------------------|--------------|
| Admin   | admin@esbaam.edu.br       | Admin@2024   |
| Suporte | suporte1@esbaam.edu.br    | Suporte@2024 |
| Usuário | maria.silva@esbaam.edu.br | Usuario@2024 |

## Funcionalidades

- Anexos (imagem/PDF) nos chamados
- Comentários do usuário e observações internas
- Avaliação 1–5 após resolução
- SLA por prioridade (Crítica 4h · Alta 8h · Média 24h · Baixa 72h)
- E-mail de abertura/status (SMTP opcional)
- Abertura pública sem login (`/abrir-chamado`)
- Base de conhecimento / FAQs
- Dashboard com gráficos
- Auditoria de login
- Política de senha forte + expiração (90 dias)
- Rate limit no login e no formulário público
- Impressão / PDF do chamado
- Branding institucional ESBAAM

## Variáveis de ambiente

Veja `.env.example`. Para e-mail, configure `SMTP_*`. Sem SMTP, as mensagens são apenas logadas no console em desenvolvimento.

## Produção (PostgreSQL)

1. Em `prisma/schema.prisma`, altere `provider` para `postgresql`
2. Defina `DATABASE_URL` com a connection string
3. `npx prisma db push` (ou migrate) + seed se necessário
4. Defina `AUTH_SECRET` / `NEXTAUTH_SECRET` fortes
5. Faça backup regular do banco

## Scripts

```bash
npm run dev
npm run build
npm run db:setup
```
