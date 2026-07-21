export const SETORES = {
  ADRIANOPOLIS: [
    // Administração
    "Mantenedor",
    "Diretora Executiva",
    "Diretoria Geral",
    "Assessoria da Diretoria",
    "Secretaria das Coordenações de Curso",
    "Biblioteca",
    "Brinquedoteca",
    "Capelania",
    "CLINIVET – Clínica de Medicina Veterinária",
    "Clínica Escola de Psicologia",
    "Comunicação e Marketing",
    "Comercial",
    "Contabilidade",
    "Coordenação Acadêmica",
    "Coordenação Geral de Estágio",
    "Cobrança",
    "EAD – Ensino à Distância",
    "ENADE",
    "Extensão Acadêmica",
    "Extensão Curricularizada",
    "Financeiro – Contas a Receber",
    "Financeiro – Contas a Pagar",
    "Gerência Operacional / Almoxarifado / Compras",
    "Portaria",
    "Jurídico",
    "Laboratório de Anatomia",
    "Laboratório Multidisciplinar",
    "Núcleo de Apoio Pedagógico – NAP",
    "Núcleo de Prática Jurídica – NPJ",
    "PI – Procuradoria Institucional",
    "DP – Departamento Pessoal (RH)",
    "Sala dos Professores",
    "Tecnologia da Informação – TI",
    // Secretaria
    "Secretaria",
    "FIES",
    "Ouvidoria",
    "Pós-Graduação",
    "SED – Setor de Emissão de Diplomas",
    // Coordenação dos Cursos
    "Coord. Administração",
    "Coord. Ciências Biológicas",
    "Coord. Ciências Contábeis",
    "Coord. Direito",
    "Coord. Medicina Veterinária",
    "Coord. Matemática",
    "Coord. Pedagogia",
    "Coord. Psicologia",
    "Coord. Serviço Social",
    "Coord. Gestão de Recursos Humanos",
    "Coord. Gestão Financeira",
    "Coord. Análise e Desenvolvimento de Sistemas",
  ],
  CENTRO: [
    "Secretaria Acadêmica",
    "Financeiro",
    "Coordenações dos Cursos",
    "Sala dos Professores",
    "Gerência Operacional",
    "TI",
    "Diretoria",
    "Coordenação do Curso de Serviço Social",
    "Portaria",
    "Biblioteca",
    "Secretaria",
    "Secretaria (Rita)",
    "Secretaria (Joyci)",
  ],
} as const;

export const STATUS_LABELS: Record<string, string> = {
  ABERTO: "Aberto",
  EM_ANDAMENTO: "Em Andamento",
  AGUARDANDO_USUARIO: "Aguardando Usuário",
  RESOLVIDO: "Resolvido",
  CANCELADO: "Cancelado",
};

export const STATUS_COLORS: Record<string, string> = {
  ABERTO: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200",
  EM_ANDAMENTO:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200",
  AGUARDANDO_USUARIO:
    "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200",
  RESOLVIDO:
    "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
  CANCELADO: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
};

export const PRIORIDADE_LABELS: Record<string, string> = {
  BAIXA: "Baixa",
  MEDIA: "Média",
  ALTA: "Alta",
  CRITICA: "Crítica",
};

export const PRIORIDADE_COLORS: Record<string, string> = {
  BAIXA: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  MEDIA: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200",
  ALTA: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-200",
  CRITICA: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-200",
};

export const TIPO_LABELS: Record<string, string> = {
  HARDWARE: "Hardware",
  SOFTWARE: "Software",
  REDE: "Rede",
  IMPRESSORA: "Impressora",
  ACESSO_SENHA: "Acesso/Senha",
  OUTROS: "Outros",
};

export const UNIDADE_LABELS: Record<string, string> = {
  ADRIANOPOLIS: "Adrianópolis",
  CENTRO: "Centro",
};

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador",
  SUPORTE: "Suporte",
  USUARIO: "Usuário",
};

export const PAGE_SIZE = 20;

export const DEFAULT_PASSWORD = "Esbaam@2024";

export const BRAND = {
  name: "UNIESBAM",
  product: "HelpDesk",
  fullName: "UNIESBAM HelpDesk",
  institution: "Centro Universitário ESBAM",
  tagline: "Suporte de TI — UNIESBAM",
  logo: "/logo-uniesbam.png",
  green: "#2ea44f",
  greenDark: "#1e7a38",
  yellow: "#f9a825",
};

export const FAQ_CATEGORIES = [
  "Acesso e Senhas",
  "Rede e Internet",
  "Impressoras",
  "Hardware",
  "Software",
  "Geral",
] as const;
