import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

type Status =
  | "ABERTO"
  | "EM_ANDAMENTO"
  | "AGUARDANDO_USUARIO"
  | "RESOLVIDO"
  | "CANCELADO";
type TipoProblema =
  | "HARDWARE"
  | "SOFTWARE"
  | "REDE"
  | "IMPRESSORA"
  | "ACESSO_SENHA"
  | "OUTROS";
type Prioridade = "BAIXA" | "MEDIA" | "ALTA" | "CRITICA";
type Unidade = "ADRIANOPOLIS" | "CENTRO";

const SLA_HORAS: Record<Prioridade, number> = {
  CRITICA: 4,
  ALTA: 8,
  MEDIA: 24,
  BAIXA: 72,
};

const prisma = new PrismaClient();

async function main() {
  await prisma.avaliacao.deleteMany();
  await prisma.anexo.deleteMany();
  await prisma.comentario.deleteMany();
  await prisma.historico.deleteMany();
  await prisma.chamado.deleteMany();
  await prisma.loginAudit.deleteMany();
  await prisma.faq.deleteMany();
  await prisma.user.deleteMany();

  const hash = async (pwd: string) => bcrypt.hash(pwd, 10);

  const admin = await prisma.user.create({
    data: {
      name: "Administrador TI",
      email: "admin@esbaam.edu.br",
      password: await hash("Admin@2024"),
      role: "ADMIN",
      firstAccess: false,
    },
  });

  const suporte1 = await prisma.user.create({
    data: {
      name: "Carlos Suporte",
      email: "suporte1@esbaam.edu.br",
      password: await hash("Suporte@2024"),
      role: "SUPORTE",
      firstAccess: false,
    },
  });

  const suporte2 = await prisma.user.create({
    data: {
      name: "Ana Suporte",
      email: "suporte2@esbaam.edu.br",
      password: await hash("Suporte@2024"),
      role: "SUPORTE",
      firstAccess: false,
    },
  });

  const usuarios = await Promise.all([
    prisma.user.create({
      data: {
        name: "Maria Silva",
        email: "maria.silva@esbaam.edu.br",
        password: await hash("Usuario@2024"),
        role: "USUARIO",
        firstAccess: false,
      },
    }),
    prisma.user.create({
      data: {
        name: "João Santos",
        email: "joao.santos@esbaam.edu.br",
        password: await hash("Usuario@2024"),
        role: "USUARIO",
        firstAccess: false,
      },
    }),
    prisma.user.create({
      data: {
        name: "Patricia Oliveira",
        email: "patricia.oliveira@esbaam.edu.br",
        password: await hash("Usuario@2024"),
        role: "USUARIO",
        firstAccess: false,
      },
    }),
    prisma.user.create({
      data: {
        name: "Roberto Lima",
        email: "roberto.lima@esbaam.edu.br",
        password: await hash("Usuario@2024"),
        role: "USUARIO",
        firstAccess: false,
      },
    }),
    prisma.user.create({
      data: {
        name: "Fernanda Costa",
        email: "fernanda.costa@esbaam.edu.br",
        password: await hash("Usuario@2024"),
        role: "USUARIO",
        firstAccess: true,
      },
    }),
  ]);

  const now = new Date();
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;

  type SeedChamado = {
    seq: number;
    titulo: string;
    descricao: string;
    tipo: TipoProblema;
    status: Status;
    prioridade: Prioridade;
    unidade: Unidade;
    setor: string;
    solicitanteIdx: number;
    tecnicoId?: string;
    diasAtras: number;
    resolvido?: boolean;
  };

  const seeds: SeedChamado[] = [
    {
      seq: 1,
      titulo: "Computador não liga",
      descricao: "O computador da secretaria não liga após queda de energia.",
      tipo: "HARDWARE",
      status: "ABERTO",
      prioridade: "ALTA",
      unidade: "ADRIANOPOLIS",
      setor: "Secretaria",
      solicitanteIdx: 0,
      diasAtras: 0,
    },
    {
      seq: 2,
      titulo: "Impressora sem papel / erro",
      descricao: "Impressora da biblioteca apresenta erro de papel atolado.",
      tipo: "IMPRESSORA",
      status: "EM_ANDAMENTO",
      prioridade: "MEDIA",
      unidade: "ADRIANOPOLIS",
      setor: "Biblioteca",
      solicitanteIdx: 1,
      tecnicoId: suporte1.id,
      diasAtras: 1,
    },
    {
      seq: 3,
      titulo: "Sem acesso à internet",
      descricao: "Sala dos professores sem conexão de rede.",
      tipo: "REDE",
      status: "AGUARDANDO_USUARIO",
      prioridade: "CRITICA",
      unidade: "CENTRO",
      setor: "Sala dos Professores",
      solicitanteIdx: 2,
      tecnicoId: suporte2.id,
      diasAtras: 2,
    },
    {
      seq: 4,
      titulo: "Reset de senha do e-mail",
      descricao: "Solicito redefinição da senha do e-mail institucional.",
      tipo: "ACESSO_SENHA",
      status: "RESOLVIDO",
      prioridade: "BAIXA",
      unidade: "ADRIANOPOLIS",
      setor: "DP – Departamento Pessoal (RH)",
      solicitanteIdx: 3,
      tecnicoId: suporte1.id,
      diasAtras: 5,
      resolvido: true,
    },
    {
      seq: 5,
      titulo: "Software acadêmico travando",
      descricao: "Sistema acadêmico fecha sozinho ao gerar relatórios.",
      tipo: "SOFTWARE",
      status: "ABERTO",
      prioridade: "ALTA",
      unidade: "ADRIANOPOLIS",
      setor: "Coordenação Acadêmica",
      solicitanteIdx: 0,
      diasAtras: 0,
    },
    {
      seq: 6,
      titulo: "Projetor sem imagem",
      descricao: "Projetor da sala de aula não exibe imagem do notebook.",
      tipo: "HARDWARE",
      status: "EM_ANDAMENTO",
      prioridade: "MEDIA",
      unidade: "CENTRO",
      setor: "Coordenações dos Cursos",
      solicitanteIdx: 1,
      tecnicoId: suporte2.id,
      diasAtras: 1,
    },
    {
      seq: 7,
      titulo: "Instalação do Office",
      descricao: "Necessário instalar pacote Office no computador novo.",
      tipo: "SOFTWARE",
      status: "RESOLVIDO",
      prioridade: "BAIXA",
      unidade: "ADRIANOPOLIS",
      setor: "Financeiro – Contas a Pagar",
      solicitanteIdx: 2,
      tecnicoId: suporte1.id,
      diasAtras: 7,
      resolvido: true,
    },
    {
      seq: 8,
      titulo: "Mouse e teclado sem resposta",
      descricao: "Periféricos USB sem funcionamento no laboratório.",
      tipo: "HARDWARE",
      status: "CANCELADO",
      prioridade: "BAIXA",
      unidade: "ADRIANOPOLIS",
      setor: "Laboratório Multidisciplinar",
      solicitanteIdx: 3,
      diasAtras: 10,
    },
    {
      seq: 9,
      titulo: "VPN institucional",
      descricao: "Não consigo conectar na VPN para acesso remoto.",
      tipo: "REDE",
      status: "ABERTO",
      prioridade: "MEDIA",
      unidade: "ADRIANOPOLIS",
      setor: "Tecnologia da Informação – TI",
      solicitanteIdx: 4,
      diasAtras: 0,
    },
    {
      seq: 10,
      titulo: "Outros — ponto eletrônico",
      descricao: "Relógio de ponto não registra biometria.",
      tipo: "OUTROS",
      status: "EM_ANDAMENTO",
      prioridade: "ALTA",
      unidade: "CENTRO",
      setor: "Portaria",
      solicitanteIdx: 0,
      tecnicoId: suporte2.id,
      diasAtras: 3,
    },
  ];

  for (const s of seeds) {
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - s.diasAtras);
    const resolvidoEm = s.resolvido
      ? new Date(createdAt.getTime() + 1000 * 60 * 60 * 8)
      : null;
    const slaLimite = new Date(
      createdAt.getTime() + SLA_HORAS[s.prioridade] * 60 * 60 * 1000
    );

    const protocolo = `ESBTI-${ym}-${String(s.seq).padStart(4, "0")}`;
    const solicitante = usuarios[s.solicitanteIdx];

    await prisma.chamado.create({
      data: {
        protocolo,
        titulo: s.titulo,
        descricao: s.descricao,
        tipo: s.tipo,
        status: s.status,
        prioridade: s.prioridade,
        unidade: s.unidade,
        setor: s.setor,
        nomesolicitante: solicitante.name,
        emailContato: solicitante.email,
        solicitanteId: solicitante.id,
        tecnicoId: s.tecnicoId || null,
        createdAt,
        resolvidoEm,
        slaLimite,
        slaEstourado: !!(
          resolvidoEm && resolvidoEm.getTime() > slaLimite.getTime()
        ),
        historico: {
          create: [
            {
              autorId: solicitante.id,
              acao: "Chamado aberto",
              detalhes: `Protocolo ${protocolo} criado`,
              createdAt,
            },
            ...(s.tecnicoId
              ? [
                  {
                    autorId: s.tecnicoId,
                    acao: "Chamado assumido",
                    detalhes: "Técnico iniciou o atendimento",
                    createdAt: new Date(createdAt.getTime() + 3600000),
                  },
                ]
              : []),
            ...(s.resolvido
              ? [
                  {
                    autorId: s.tecnicoId || admin.id,
                    acao: "Status alterado",
                    detalhes: "Em Andamento → Resolvido",
                    createdAt: resolvidoEm!,
                  },
                ]
              : []),
          ],
        },
      },
    });
  }

  await prisma.faq.createMany({
    data: [
      {
        categoria: "Acesso e Senhas",
        ordem: 1,
        pergunta: "Como resetar a senha do e-mail institucional?",
        resposta:
          "Abra um chamado do tipo Acesso/Senha informando seu nome completo e matrícula. O setor de TI redefinirá a senha e enviará instruções por e-mail alternativo.",
      },
      {
        categoria: "Rede e Internet",
        ordem: 1,
        pergunta: "Wi-Fi da faculdade não conecta. O que fazer?",
        resposta:
          "1) Esqueça a rede e reconecte.\n2) Confira se o dispositivo está atualizado.\n3) Se persistir, abra um chamado de Rede informando o bloco/sala.",
      },
      {
        categoria: "Impressoras",
        ordem: 1,
        pergunta: "A impressora está com papel atolado.",
        resposta:
          "Desligue a impressora, remova o papel com cuidado e religue. Se o erro continuar, abra um chamado de Impressora com o setor e o modelo do equipamento.",
      },
      {
        categoria: "Hardware",
        ordem: 1,
        pergunta: "Computador não liga.",
        resposta:
          "Verifique o cabo de energia e o estabilizador. Teste outra tomada. Se não resolver, abra um chamado de Hardware com o patrimônio (etiqueta) do equipamento.",
      },
      {
        categoria: "Software",
        ordem: 1,
        pergunta: "Sistema acadêmico está lento ou fora do ar.",
        resposta:
          "Confirme se outros sites abrem normalmente. Se só o sistema falhar, abra um chamado de Software com horário do problema e print da tela de erro.",
      },
      {
        categoria: "Geral",
        ordem: 1,
        pergunta: "Como acompanhar meu chamado?",
        resposta:
          "Faça login no UNIESBAM HelpDesk e acesse Meus Chamados. Chamados abertos sem login geram um protocolo (ESBTI-AAAAMM-XXXX) enviado por e-mail.",
      },
    ],
  });

  console.log("Seed concluído!");
  console.log("Admin: admin@esbaam.edu.br / Admin@2024");
  console.log("Suporte: suporte1@esbaam.edu.br / Suporte@2024");
  console.log("Usuário: maria.silva@esbaam.edu.br / Usuario@2024");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
