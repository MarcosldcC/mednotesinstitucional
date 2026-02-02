/**
 * Passos do tutorial de onboarding do Painel Administrativo MedNotes.
 * Exibido na primeira visita do usuário após o login.
 */

export const TUTORIAL_STORAGE_KEY = "mednotes-tutorial-completed"

export type TutorialStep = {
  target: string
  content: string
  title: string
  placement?: "top" | "bottom" | "left" | "right"
  disableBeacon?: boolean
}

export const tutorialSteps: TutorialStep[] = [
  {
    target: "[data-tour='main-content']",
    title: "Bem-vindo ao Painel MedNotes!",
    content:
      "Este guia vai apresentar todas as funcionalidades do sistema. Você pode pular o tutorial a qualquer momento clicando em 'Pular tutorial'.",
    placement: "bottom",
    disableBeacon: true,
  },
  {
    target: "[data-tour='sidebar']",
    title: "Menu Principal",
    content:
      "Aqui você navega entre todas as seções do painel. Clique em qualquer item para acessar Dashboard, Usuários, Algoritmos, Modo Plantão e muito mais.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-dashboard']",
    title: "Dashboard",
    content:
      "Visão geral com métricas em tempo real: usuários ativos, simulações concluídas, gráficos por plano e atividade semanal.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-usuarios']",
    title: "Usuários",
    content:
      "Gerencie todos os usuários da plataforma: bloqueie/desbloqueie, envie emails, vincule a instituições, filtre por plano e exporte em CSV.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-algoritmos']",
    title: "Algoritmos",
    content:
      "Crie e edite algoritmos clínicos com fluxograma, casos clínicos, flashcards e upload de PDF. Controle status: rascunho, em análise ou publicado.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-modo-plantao']",
    title: "Modo Plantão",
    content:
      "Casos clínicos rápidos para decisão em tempo real. Crie cenários com perguntas, sinais vitais e feedback. Tempo limite de 3 minutos por caso.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-saude-tempo-real']",
    title: "Saúde em Tempo Real",
    content:
      "Notícias de saúde e dados epidemiológicos (surtos) por região. Os usuários recebem alertas conforme sua localização.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-marketplace']",
    title: "Marketplace",
    content:
      "Produtos à venda: equipamentos, cursos, livros. KPIs organizacionais e de vendas. Gerencie produtos, categorias e status.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-planos']",
    title: "Planos",
    content:
      "Configure planos de assinatura: Free, Premium, Institucional. Defina benefícios, preços e visualize quantos usuários estão em cada plano.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-instituicoes']",
    title: "Instituições",
    content:
      "Hospitais, faculdades e clínicas com plano institucional. CRUD completo, CNPJ, contato. Vincule usuários às instituições.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-cupons']",
    title: "Cupons",
    content:
      "Códigos promocionais para planos e marketplace. Defina tipo (percentual ou valor fixo), validade, uso máximo e aplique por região.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-financeiro']",
    title: "Financeiro",
    content:
      "Receitas, despesas e métricas financeiras. Gráficos de evolução, receita por fonte. Exporte transações em CSV.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-notificacoes']",
    title: "Notificações",
    content:
      "Envie notificações push para os usuários. Defina título, mensagem, público-alvo. Salve rascunhos ou envie para análise.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-suporte']",
    title: "Suporte",
    content:
      "Gerencie o FAQ com categorias. Adicione perguntas e respostas, filtre por categoria. Os usuários consultam pelo app.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-marketing']",
    title: "Site de Marketing",
    content:
      "Edite o conteúdo do site institucional: hero, funcionalidades, depoimentos, CTAs. Tudo passa por fluxo de aprovação.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-auditoria']",
    title: "Auditoria",
    content:
      "Curadoria de conteúdo (algoritmos, planos, notificações, marketing), logs de auditoria, tokens de API e logs do app. Exporte em CSV.",
    placement: "right",
  },
  {
    target: "[data-tour='sidebar-sair']",
    title: "Sair",
    content:
      "Clique aqui para sair do painel e retornar à tela de login. Sua sessão será encerrada com segurança.",
    placement: "top",
  },
  {
    target: "[data-tour='topbar-search']",
    title: "Busca Global",
    content:
      "Busque rapidamente em todo o sistema. Use para encontrar usuários, algoritmos, produtos e mais.",
    placement: "bottom",
  },
  {
    target: "[data-tour='topbar-user']",
    title: "Seu Perfil",
    content:
      "Aqui aparece seu nome. Em breve: acesso ao perfil e configurações da conta.",
    placement: "bottom",
  },
  {
    target: "[data-tour='topbar-notifications']",
    title: "Notificações",
    content:
      "Sino de notificações. Novos avisos do sistema aparecem aqui em tempo real.",
    placement: "bottom",
  },
  {
    target: "[data-tour='topbar-logout']",
    title: "Sair do Sistema",
    content:
      "Botão para encerrar a sessão e voltar ao login. Use quando terminar de usar o painel.",
    placement: "bottom",
  },
  {
    target: "[data-tour='main-content']",
    title: "Tutorial Concluído!",
    content:
      "Você conheceu todas as áreas do painel. Acesse qualquer seção pelo menu à esquerda. Boa gestão!",
    placement: "bottom",
    disableBeacon: true,
  },
]
