/**
 * Conteúdo editável do site de marketing (landing page).
 * O admin salva em localStorage; o site público lê daqui para exibir.
 * Para produção, substitua por API/CMS.
 */

"use client"

import { useState, useEffect } from "react"

export const MARKETING_STORAGE_KEY = "mednotes-marketing-content"

// ============ HOME ============
export type HeroContent = {
  title: string
  subtitle: string
  ctaPrimary: string
  ctaSecondary: string
}

export type PillarContent = { title: string; description: string; icon: string; enabled?: boolean }
export type StepContent = { number: number; title: string; description: string; enabled?: boolean }
export type TestimonialContent = { name: string; role: string; content: string; avatar: string; enabled?: boolean }

export type ConhecaAppContent = {
  title: string
  subtitle: string
}

export type ParceirosContent = {
  title: string
}

export type CtaFinalContent = {
  title: string
  subtitle: string
  ctaButtonPrimary: string
  ctaButtonSecondary: string
  ctaLinkText: string
}

// ============ FUNCIONALIDADES ============
export type FeatureContent = {
  title: string
  description: string
  bullets: string[]
  enabled?: boolean
}

// ============ PLANOS ============
export type PlanContent = {
  name: string
  priceMonthly: string
  priceYearly: string
  benefits: string[]
  badge?: string
  ctaText: string
  enabled?: boolean
}

export type PlanFaqContent = {
  question: string
  answer: string
  enabled?: boolean
}

// ============ SOBRE NÓS ============
export type ValorContent = {
  title: string
  description: string
  enabled?: boolean
}

export type TeamMemberContent = {
  initials: string
  name: string
  role: string
  specialty: string
  avatar: string
  enabled?: boolean
}

// ============ FOOTER ============
export type FooterLink = { label: string; href: string; enabled?: boolean }

export type FooterContent = {
  brandTitle: string
  brandSubtitle: string
  productSectionTitle: string
  productLinks: FooterLink[]
  empresaSectionTitle: string
  empresaLinks: FooterLink[]
  legalSectionTitle: string
  legalLinks: FooterLink[]
  instagramUrl: string
  linkedinUrl: string
  copyright: string
}

// ============ CONTATO ============
export type ContactContent = {
  sectionTitle: string
  sectionSubtitle: string
  email: string
  telefone: string
  endereco: string
  formNameLabel: string
  formEmailLabel: string
  formSubjectLabel: string
  formMessageLabel: string
  formSubmitLabel: string
}

/** Visibilidade de cada seção no site (true = exibir, false = ocultar) */
export type SectionVisibility = {
  hero: boolean
  pillars: boolean
  steps: boolean
  conhecaApp: boolean
  testimonials: boolean
  parceiros: boolean
  ctaFinal: boolean
  funcionalidades: boolean
  planos: boolean
  sobreHistoria: boolean
  sobreValores: boolean
  sobreEquipe: boolean
  contato: boolean
  footer: boolean
}

export const defaultSectionVisibility: SectionVisibility = {
  hero: true,
  pillars: true,
  steps: true,
  conhecaApp: true,
  testimonials: true,
  parceiros: true,
  ctaFinal: true,
  funcionalidades: true,
  planos: true,
  sobreHistoria: true,
  sobreValores: true,
  sobreEquipe: true,
  contato: true,
  footer: true,
}

// ============ FULL MARKETING CONTENT ============
export type MarketingContent = {
  /** Seções visíveis no site público */
  sectionsVisible: SectionVisibility

  // Home
  hero: HeroContent
  pillarsTitle: string
  pillarsSubtitle: string
  pillars: PillarContent[]
  stepsTitle: string
  steps: StepContent[]
  conhecaApp: ConhecaAppContent
  testimonialsTitle: string
  testimonialsSubtitle: string
  testimonials: TestimonialContent[]
  parceiros: ParceirosContent
  ctaFinal: CtaFinalContent
  footer: FooterContent

  // Funcionalidades
  funcionalidadesTitle: string
  funcionalidadesSubtitle: string
  features: FeatureContent[]

  // Planos
  planosTitle: string
  planosSubtitle: string
  planToggleMonthly: string
  planToggleYearly: string
  planBadgePopular: string
  planosEmBreve: string
  plans: PlanContent[]
  planosFaqs: PlanFaqContent[]

  // Sobre Nós
  sobreTitle: string
  sobreHistoriaTitle: string
  sobreHistoriaParagraphs: string[]
  sobreValoresTitle: string
  valores: ValorContent[]
  sobreEquipeTitle: string
  equipe: TeamMemberContent[]

  // Contato
  contato: ContactContent
}

// Defaults para links do footer (reutilizáveis)
const defaultProductLinks: FooterLink[] = [
  { label: "Funcionalidades", href: "#funcionalidades" },
  { label: "Planos", href: "#planos" },
  { label: "Como Funciona", href: "#como-funciona" },
]
const defaultEmpresaLinks: FooterLink[] = [
  { label: "Sobre Nós", href: "#sobre" },
  { label: "Contato", href: "#contato" },
  { label: "Depoimentos", href: "#depoimentos" },
  { label: "Parceiros", href: "#parceiros" },
]
const defaultLegalLinks: FooterLink[] = [
  { label: "Termos de Uso", href: "/termos" },
  { label: "Privacidade", href: "/privacidade" },
]

// ============ DEFAULTS ============
export const defaultMarketingContent: MarketingContent = {
  sectionsVisible: defaultSectionVisibility,

  hero: {
    title: "Inteligência Clínica Baseada em Evidências",
    subtitle:
      "Acesso rápido a protocolos, modo plantão, marketplace e dados de saúde em tempo real. Tudo que você precisa para decisões clínicas assertivas.",
    ctaPrimary: "Em breve nas lojas",
    ctaSecondary: "Ver Planos",
  },
  pillarsTitle: "Os 4 Pilares do MedNotes",
  pillarsSubtitle: "Uma plataforma completa para sua jornada médica",
  pillars: [
    {
      title: "Casos Clínicos",
      description:
        "Aprenda com casos reais e teste seus conhecimentos em cenários clínicos simulados.",
      icon: "book",
    },
    {
      title: "Modo Plantão",
      description:
        "Decisões rápidas baseadas em evidências para o dia a dia na emergência.",
      icon: "zap",
    },
    {
      title: "Marketplace MedNotes",
      description:
        "Encontre equipamentos, cursos e recursos selecionados para sua carreira.",
      icon: "shopping-bag",
    },
    {
      title: "Saúde em Tempo Real",
      description: "Dados epidemiológicos atualizados para decisões informadas.",
      icon: "activity",
    },
  ],
  stepsTitle: "Como Funciona",
  steps: [
    { number: 1, title: "Baixe o App", description: "Disponível para iOS e Android gratuitamente." },
    { number: 2, title: "Crie sua Conta", description: "Cadastre-se em segundos com seu email." },
    {
      number: 3,
      title: "Explore o Conteúdo",
      description: "Acesse algoritmos, simulações e muito mais.",
    },
    {
      number: 4,
      title: "Evolua na Carreira",
      description: "Acompanhe seu progresso e conquiste rankings.",
    },
  ],
  conhecaApp: {
    title: "Conheça o App",
    subtitle:
      "Interface intuitiva e moderna para sua prática clínica",
  },
  testimonialsTitle: "O Que Dizem os Médicos",
  testimonialsSubtitle: "Milhares de profissionais já confiam no MedNotes",
  testimonials: [
    {
      name: "Dr. Rafael Martins",
      role: "Médico Emergencista",
      content:
        '"O MedNotes revolucionou minha prática no PS. Tenho acesso rápido a protocolos atualizados sempre que preciso."',
      avatar: "/placeholder-user.jpg",
    },
    {
      name: "Dra. Camila Souza",
      role: "Residente de Clínica Médica",
      content:
        '"As simulações são incríveis! Me ajudaram muito na preparação para os plantões."',
      avatar: "/placeholder-user.jpg",
    },
    {
      name: "Dr. Bruno Almeida",
      role: "Cardiologista",
      content:
        '"Recomendo para todos os colegas. O conteúdo é de alta qualidade e sempre atualizado."',
      avatar: "/placeholder-user.jpg",
    },
  ],
  parceiros: { title: "Parceiros" },
  ctaFinal: {
    title: "Pronto para Evoluir sua Prática?",
    subtitle:
      "Junte-se a milhares de médicos que já utilizam o MedNotes para tomar decisões clínicas mais assertivas e baseadas em evidências.",
    ctaButtonPrimary: "Em breve nas lojas",
    ctaButtonSecondary: "Ver Planos",
    ctaLinkText: "Entre em contato",
  },
  footer: {
    brandTitle: "MedNotes",
    brandSubtitle: "Inteligência clínica baseada em evidências para profissionais de saúde.",
    productSectionTitle: "Produto",
    productLinks: defaultProductLinks,
    empresaSectionTitle: "Empresa",
    empresaLinks: defaultEmpresaLinks,
    legalSectionTitle: "Legal",
    legalLinks: defaultLegalLinks,
    instagramUrl: "https://instagram.com/mednotes",
    linkedinUrl: "https://linkedin.com/company/mednotes",
    copyright: "© 2026 MedNotes. Todos os direitos reservados.",
  },

  // Funcionalidades
  funcionalidadesTitle: "Funcionalidades",
  funcionalidadesSubtitle: "Conheça tudo que o MedNotes oferece para impulsionar sua carreira médica",
  features: [
    {
      title: "Biblioteca de Algoritmos",
      description: "Acesso a centenas de algoritmos clínicos atualizados e baseados em evidências.",
      bullets: [
        "Protocolos de emergência",
        "Fluxogramas interativos",
        "Busca por sintoma ou diagnóstico",
        "Atualizações em tempo real",
      ],
    },
    {
      title: "Simulações Clínicas",
      description: "Aprenda com casos reais e teste seus conhecimentos em cenários simulados.",
      bullets: [
        "Casos de diferentes especialidades",
        "Feedback imediato",
        "Níveis de dificuldade",
        "Acompanhamento de progresso",
      ],
    },
    {
      title: "Modo Plantão",
      description: "Decisões rápidas para os momentos mais críticos no seu plantão.",
      bullets: [
        "Interface simplificada",
        "Acesso em 3 cliques",
        "Doses e cálculos rápidos",
        "Checklists de emergência",
      ],
    },
    {
      title: "Flashcards Inteligentes",
      description: "Memorize conceitos importantes com nosso sistema de repetição espaçada.",
      bullets: [
        "Algoritmo de memorização",
        "Cards personalizados",
        "Integrado aos algoritmos",
        "Estatísticas de aprendizado",
      ],
    },
    {
      title: "Marketplace",
      description: "Encontre equipamentos, cursos e recursos selecionados para sua carreira.",
      bullets: [
        "Produtos verificados",
        "Cursos especializados",
        "Livros recomendados",
        "Descontos exclusivos",
      ],
    },
    {
      title: "Saúde em Tempo Real",
      description: "Dados epidemiológicos atualizados para decisões informadas.",
      bullets: [
        "Dados do Ministério da Saúde",
        "Alertas epidemiológicos",
        "Mapas de incidência",
        "Tendências e previsões",
      ],
    },
    {
      title: "Rankings e Gamificação",
      description: "Acompanhe seu progresso e compare com outros profissionais.",
      bullets: [
        "Ranking mundial e local",
        "Sistema de experiência",
        "Conquistas desbloqueáveis",
        "Desafios semanais",
      ],
    },
    {
      title: "Histórico de Estudos",
      description: "Acompanhe todo seu progresso de aprendizado na plataforma.",
      bullets: [
        "Tempo de estudo",
        "Algoritmos visualizados",
        "Simulações completadas",
        "Metas personalizadas",
      ],
    },
    {
      title: "Modo Eco",
      description: "Economize bateria enquanto estuda com nossa interface otimizada.",
      bullets: [
        "Menor consumo de energia",
        "Tema escuro automático",
        "Sustentabilidade digital",
        "Economia de dados",
      ],
    },
    {
      title: "Notificações Inteligentes",
      description: "Receba atualizações relevantes sem interrupções desnecessárias.",
      bullets: [
        "Alertas personalizados",
        "Novas atualizações de conteúdo",
        "Lembretes de estudo",
        "Modo silencioso",
      ],
    },
    {
      title: "Licença Institucional",
      description: "Ideal para hospitais, faculdades e equipes médicas.",
      bullets: [
        "Gestão de equipes",
        "Relatórios de uso",
        "Customização de conteúdo",
        "Suporte dedicado",
      ],
    },
    {
      title: "Dashboard de Performance",
      description: "Visualize seu desempenho e identifique áreas de melhoria.",
      bullets: [
        "Gráficos interativos",
        "Comparativo temporal",
        "Áreas fortes e fracas",
        "Recomendações de estudo",
      ],
    },
  ],

  // Planos
  planosTitle: "Escolha seu Plano",
  planosSubtitle: "Encontre o plano ideal para sua jornada médica",
  planToggleMonthly: "Mensal",
  planToggleYearly: "Anual -20%",
  planBadgePopular: "Mais Popular",
  planosEmBreve: "Em breve nas lojas",
  plans: [
    {
      name: "Premium",
      priceMonthly: "R$39,90",
      priceYearly: "/mês",
      benefits: [
        "Acesso a todos os algoritmos",
        "Modo Plantão ilimitado",
        "Simulações exclusivas",
        "Suporte prioritário",
        "Sem anúncios",
      ],
      badge: "Mais Popular",
      ctaText: "Em breve nas lojas",
    },
    {
      name: "Institucional",
      priceMonthly: "Preço personalizado",
      priceYearly: "",
      benefits: [
        "Licença para equipes",
        "Dashboard de gestão",
        "Relatórios de uso",
        "Suporte dedicado",
        "Customização",
      ],
      ctaText: "Entrar em Contato",
    },
  ],
  planosFaqs: [
    {
      question: "Posso trocar de plano?",
      answer:
        "Sim! Você pode fazer upgrade ou downgrade a qualquer momento. O valor será calculado proporcionalmente.",
    },
    {
      question: "Como funciona o plano institucional?",
      answer:
        "O plano institucional é personalizado para sua equipe ou instituição. Entre em contato para uma proposta.",
    },
    {
      question: "Tem garantia?",
      answer: "Oferecemos 7 dias de garantia incondicional em todos os planos pagos.",
    },
  ],

  // Sobre Nós
  sobreTitle: "Sobre Nós",
  sobreHistoriaTitle: "Nossa História",
  sobreHistoriaParagraphs: [
    "O MedNotes nasceu da frustração de médicos residentes que não encontravam uma ferramenta adequada para consultar protocolos durante seus plantões. Em 2022, um grupo de médicos e desenvolvedores se uniu para criar a solução que eles mesmos gostariam de ter.",
    "Desde então, crescemos para uma comunidade de mais de 50.000 profissionais de saúde em todo o Brasil, com conteúdo revisado por especialistas e atualizado constantemente.",
    "Nosso compromisso é com a qualidade da informação médica e com o impacto positivo na vida dos pacientes através de decisões clínicas mais assertivas.",
  ],
  sobreValoresTitle: "Nossos Valores",
  valores: [
    {
      title: "Missão",
      description:
        "Democratizar o acesso a informação médica de qualidade, ajudando profissionais de saúde a tomarem decisões mais assertivas e baseadas em evidências.",
    },
    {
      title: "Impacto",
      description:
        "Cada decisão clínica informada pode salvar vidas. Nosso objetivo é impactar positivamente milhões de pacientes através dos profissionais que usam nossa plataforma.",
    },
    {
      title: "Comunidade",
      description:
        "Construímos uma comunidade de profissionais comprometidos com a excelência. Juntos, compartilhamos conhecimento e evoluímos constantemente.",
    },
    {
      title: "Modo Eco",
      description:
        "Acreditamos na sustentabilidade digital. Nosso Modo Eco reduz o consumo de energia e dados, contribuindo para um futuro mais verde.",
    },
  ],
  sobreEquipeTitle: "Nossa Equipe",
  equipe: [
    {
      initials: "DLF",
      name: "Dr. Lucas Ferreira",
      role: "CEO & Co-fundador",
      specialty: "Medicina de Emergência",
      avatar: "",
    },
    {
      initials: "DBA",
      name: "Dra. Beatriz Almeida",
      role: "CMO & Co-fundadora",
      specialty: "Cardiologia",
      avatar: "",
    },
    {
      initials: "AS",
      name: "André Santos",
      role: "CTO",
      specialty: "Engenharia de Software",
      avatar: "",
    },
    {
      initials: "DMC",
      name: "Dra. Marina Costa",
      role: "Head de Conteúdo",
      specialty: "Clínica Médica",
      avatar: "",
    },
  ],

  // Contato
  contato: {
    sectionTitle: "Contato",
    sectionSubtitle: "Fale conosco. Estamos aqui para ajudar!",
    email: "contato@mednotes.app",
    telefone: "(11) 99999-9999",
    endereco: "São Paulo, SP - Brasil",
    formNameLabel: "Nome",
    formEmailLabel: "Email",
    formSubjectLabel: "Assunto",
    formMessageLabel: "Mensagem",
    formSubmitLabel: "Enviar Mensagem",
  },
}

// ============ HELPERS ============
export function getMarketingContentFromStorage(): MarketingContent | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(MARKETING_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<MarketingContent>
    const merged = { ...defaultMarketingContent, ...parsed }
    // Garantir que sectionsVisible exista e tenha todas as chaves
    merged.sectionsVisible = {
      ...defaultSectionVisibility,
      ...(parsed?.sectionsVisible ?? {}),
    }
    return merged as MarketingContent
  } catch {
    return null
  }
}

/** Hook para o site público: lê conteúdo salvo pelo admin (localStorage) ou usa o padrão */
export function useMarketingContent(): MarketingContent {
  const [content, setContent] = useState<MarketingContent>(defaultMarketingContent)
  useEffect(() => {
    const saved = getMarketingContentFromStorage()
    if (saved) setContent(saved)
  }, [])
  return content
}
