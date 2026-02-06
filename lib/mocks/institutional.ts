// MedNotes Institutional Mock Data
// Dados agregados para visão institucional

export interface InstitutionalMetrics {
  totalLinkedStudents: number
  activeStudents: number
  activeStudentsChange: number
  engagementRate: number
  engagementRateChange: number
  averageStudyTime: number // horas por semana
  averageStudyTimeChange: number
  totalGroups: number
  totalClasses: number
}

export interface LinkedStudentGroup {
  groupId: string
  groupName: string
  totalStudents: number
  activeStudents: number
  averageStudyTime: number
  engagementRate: number
}

export interface Group {
  id: string
  name: string
  type: "group" | "class"
  description?: string
  createdAt: string
  totalStudents: number
  activeStudents: number
  averageEngagement: number
  averageStudyTime: number
}

export interface EngagementDataPoint {
  date: string
  engagementRate: number
  activeStudents: number
  averageStudyTime: number
}

export interface ContentAnalysis {
  discipline: string
  area: string
  studyCount: number
  engagementRate: number
  trend: "up" | "down" | "stable"
}

export interface Alert {
  id: string
  type: "low_engagement" | "group_alert" | "pattern_change"
  title: string
  message: string
  severity: "low" | "medium" | "high"
  createdAt: string
  read: boolean
  groupId?: string
}

export interface Report {
  id: string
  type: "monthly" | "custom"
  period: string
  generatedAt: string
  downloadUrl?: string
}

export interface Invitation {
  id: string
  email: string
  groupId?: string
  status: "pending" | "accepted" | "expired" | "cancelled"
  sentAt: string
  expiresAt: string
}

export interface Communication {
  id: string
  title: string
  message: string
  targetType: "all" | "group"
  targetId?: string
  sentAt: string
  scheduledFor?: string
  sentVia: "email" | "system"
}

export interface StudentRegistration {
  id: string
  name: string
  email: string
  cpf?: string
  registrationNumber?: string
  groupId?: string
  status: "pending" | "approved" | "rejected"
  submittedAt: string
  approvedAt?: string
  rejectionReason?: string
}

export interface Payment {
  id: string
  amount: number
  status: "pending" | "paid" | "overdue" | "cancelled"
  dueDate: string
  paidAt?: string
  invoiceUrl?: string
  period: string
}

export interface Subscription {
  status: "active" | "expired" | "cancelled" | "pending"
  plan: string
  startDate: string
  endDate: string
  autoRenew: boolean
  nextBillingDate?: string
}

export interface SavedCard {
  id: string
  last4: string
  brand: "visa" | "mastercard" | "elo" | "amex"
  name: string
  expiryMonth: string
  expiryYear: string
  isDefault: boolean
}

export type PaymentMethod = "pix" | "card" | "saved_card"

// Mock Data
export const mockInstitutionalMetrics: InstitutionalMetrics = {
  totalLinkedStudents: 245,
  activeStudents: 198,
  activeStudentsChange: 8.2,
  engagementRate: 72.5,
  engagementRateChange: 5.3,
  averageStudyTime: 12.5,
  averageStudyTimeChange: 3.1,
  totalGroups: 8,
  totalClasses: 12,
}

export const mockLinkedStudentGroups: LinkedStudentGroup[] = [
  {
    groupId: "1",
    groupName: "Turma 2024.1",
    totalStudents: 45,
    activeStudents: 38,
    averageStudyTime: 14.2,
    engagementRate: 78.5,
  },
  {
    groupId: "2",
    groupName: "Turma 2024.2",
    totalStudents: 42,
    activeStudents: 35,
    averageStudyTime: 13.8,
    engagementRate: 75.2,
  },
  {
    groupId: "3",
    groupName: "Turma Eletiva - Cardiologia",
    totalStudents: 28,
    activeStudents: 24,
    averageStudyTime: 16.5,
    engagementRate: 82.1,
  },
  {
    groupId: "4",
    groupName: "Turma 2023.2",
    totalStudents: 38,
    activeStudents: 30,
    averageStudyTime: 11.2,
    engagementRate: 68.4,
  },
]

export const mockGroups: Group[] = [
  {
    id: "1",
    name: "Turma 2024.1",
    type: "class",
    description: "Turma do primeiro semestre de 2024",
    createdAt: "2024-01-15",
    totalStudents: 45,
    activeStudents: 38,
    averageEngagement: 78.5,
    averageStudyTime: 14.2,
  },
  {
    id: "2",
    name: "Turma 2024.2",
    type: "class",
    description: "Turma do segundo semestre de 2024",
    createdAt: "2024-07-01",
    totalStudents: 42,
    activeStudents: 35,
    averageEngagement: 75.2,
    averageStudyTime: 13.8,
  },
  {
    id: "3",
    name: "Turma Eletiva - Cardiologia",
    type: "class",
    description: "Turma eletiva focada em estudos de cardiologia",
    createdAt: "2024-02-10",
    totalStudents: 28,
    activeStudents: 24,
    averageEngagement: 82.1,
    averageStudyTime: 16.5,
  },
  {
    id: "4",
    name: "Turma 2023.2",
    type: "class",
    description: "Turma do segundo semestre de 2023",
    createdAt: "2023-07-01",
    totalStudents: 38,
    activeStudents: 30,
    averageEngagement: 68.4,
    averageStudyTime: 11.2,
  },
  {
    id: "5",
    name: "Turma Eletiva - Emergência",
    type: "class",
    description: "Turma eletiva focada em medicina de emergência",
    createdAt: "2024-03-05",
    totalStudents: 22,
    activeStudents: 19,
    averageEngagement: 79.3,
    averageStudyTime: 15.8,
  },
]

export const mockEngagementData: EngagementDataPoint[] = [
  { date: "2024-01-01", engagementRate: 65.2, activeStudents: 180, averageStudyTime: 10.5 },
  { date: "2024-01-08", engagementRate: 68.5, activeStudents: 185, averageStudyTime: 11.2 },
  { date: "2024-01-15", engagementRate: 70.1, activeStudents: 190, averageStudyTime: 11.8 },
  { date: "2024-01-22", engagementRate: 72.3, activeStudents: 195, averageStudyTime: 12.3 },
  { date: "2024-01-29", engagementRate: 72.5, activeStudents: 198, averageStudyTime: 12.5 },
]

export const mockContentAnalysis: ContentAnalysis[] = [
  { discipline: "Cardiologia", area: "Clínica Médica", studyCount: 1245, engagementRate: 85.2, trend: "up" },
  { discipline: "Emergência", area: "Clínica Médica", studyCount: 1120, engagementRate: 82.5, trend: "up" },
  { discipline: "Pneumologia", area: "Clínica Médica", studyCount: 980, engagementRate: 78.3, trend: "stable" },
  { discipline: "Neurologia", area: "Clínica Médica", studyCount: 875, engagementRate: 75.1, trend: "down" },
  { discipline: "Gastroenterologia", area: "Clínica Médica", studyCount: 720, engagementRate: 72.8, trend: "up" },
  { discipline: "Nefrologia", area: "Clínica Médica", studyCount: 650, engagementRate: 70.5, trend: "stable" },
  { discipline: "Endocrinologia", area: "Clínica Médica", studyCount: 580, engagementRate: 68.2, trend: "down" },
  { discipline: "Pediatria", area: "Especialidades", studyCount: 520, engagementRate: 65.8, trend: "up" },
  { discipline: "Obstetrícia", area: "Especialidades", studyCount: 480, engagementRate: 63.5, trend: "stable" },
  { discipline: "Cirurgia Geral", area: "Cirurgia", studyCount: 420, engagementRate: 61.2, trend: "down" },
]

export const mockAlerts: Alert[] = [
  {
    id: "1",
    type: "low_engagement",
    title: "Queda de engajamento detectada",
    message: "A turma 'Turma 2023.2' apresentou queda de 15% no engajamento na última semana.",
    severity: "medium",
    createdAt: "2024-01-28T10:30:00",
    read: false,
    groupId: "4",
  },
  {
    id: "2",
    type: "group_alert",
    title: "Turma com baixo engajamento",
    message: "A turma 'Turma 2023.2' está abaixo da média institucional de engajamento.",
    severity: "low",
    createdAt: "2024-01-27T14:20:00",
    read: false,
    groupId: "4",
  },
  {
    id: "3",
    type: "pattern_change",
    title: "Mudança no padrão de estudo",
    message: "Detectado aumento significativo no tempo de estudo próximo a avaliações.",
    severity: "low",
    createdAt: "2024-01-26T09:15:00",
    read: true,
  },
]

export const mockReports: Report[] = [
  {
    id: "1",
    type: "monthly",
    period: "Janeiro 2024",
    generatedAt: "2024-02-01T08:00:00",
  },
  {
    id: "2",
    type: "monthly",
    period: "Dezembro 2023",
    generatedAt: "2024-01-01T08:00:00",
  },
  {
    id: "3",
    type: "custom",
    period: "1º Trimestre 2024",
    generatedAt: "2024-04-01T08:00:00",
  },
]

export const mockInvitations: Invitation[] = [
  {
    id: "1",
    email: "aluno1@faculdade.edu.br",
    groupId: "1",
    status: "pending",
    sentAt: "2024-01-28T10:00:00",
    expiresAt: "2024-02-04T10:00:00",
  },
  {
    id: "2",
    email: "aluno2@faculdade.edu.br",
    groupId: "1",
    status: "accepted",
    sentAt: "2024-01-25T14:30:00",
    expiresAt: "2024-02-01T14:30:00",
  },
  {
    id: "3",
    email: "aluno3@faculdade.edu.br",
    status: "expired",
    sentAt: "2024-01-20T09:00:00",
    expiresAt: "2024-01-27T09:00:00",
  },
]

export const mockCommunications: Communication[] = [
  {
    id: "1",
    title: "Bem-vindos ao MedNotes",
    message: "A coordenação acadêmica dá as boas-vindas a todos os alunos vinculados. Aproveitem a plataforma!",
    targetType: "all",
    sentAt: "2024-01-15T08:00:00",
    sentVia: "email",
  },
  {
    id: "2",
    title: "Lembrete: Avaliação de Cardiologia",
    message: "Lembramos que a avaliação de Cardiologia está agendada para próxima semana.",
    targetType: "group",
    targetId: "3",
    sentAt: "2024-01-28T10:00:00",
    sentVia: "email",
  },
]

export const mockStudentRegistrations: StudentRegistration[] = [
  {
    id: "1",
    name: "João Silva",
    email: "joao.silva@faculdade.edu.br",
    cpf: "123.456.789-00",
    registrationNumber: "2024001",
    groupId: "1",
    status: "pending",
    submittedAt: "2024-01-28T10:00:00",
  },
  {
    id: "2",
    name: "Maria Santos",
    email: "maria.santos@faculdade.edu.br",
    cpf: "987.654.321-00",
    registrationNumber: "2024002",
    groupId: "1",
    status: "approved",
    submittedAt: "2024-01-25T14:30:00",
    approvedAt: "2024-01-26T09:00:00",
  },
  {
    id: "3",
    name: "Pedro Oliveira",
    email: "pedro.oliveira@faculdade.edu.br",
    registrationNumber: "2024003",
    groupId: "2",
    status: "rejected",
    submittedAt: "2024-01-20T09:00:00",
    rejectionReason: "Email já cadastrado no sistema",
  },
]

export const mockPayments: Payment[] = [
  {
    id: "1",
    amount: 2500.00,
    status: "paid",
    dueDate: "2024-01-10",
    paidAt: "2024-01-08T10:30:00",
    invoiceUrl: "/invoices/2024-01.pdf",
    period: "Janeiro 2024",
  },
  {
    id: "2",
    amount: 2500.00,
    status: "paid",
    dueDate: "2024-02-10",
    paidAt: "2024-02-05T14:20:00",
    invoiceUrl: "/invoices/2024-02.pdf",
    period: "Fevereiro 2024",
  },
  {
    id: "3",
    amount: 2500.00,
    status: "pending",
    dueDate: "2024-03-10",
    period: "Março 2024",
  },
]

export const mockSubscription: Subscription = {
  status: "active",
  plan: "Plano Institucional",
  startDate: "2024-01-01",
  endDate: "2024-12-31",
  autoRenew: true,
  nextBillingDate: "2024-03-10",
}

export const mockSavedCards: SavedCard[] = [
  {
    id: "1",
    last4: "1234",
    brand: "visa",
    name: "João Silva",
    expiryMonth: "12",
    expiryYear: "2025",
    isDefault: true,
  },
  {
    id: "2",
    last4: "5678",
    brand: "mastercard",
    name: "João Silva",
    expiryMonth: "06",
    expiryYear: "2026",
    isDefault: false,
  },
]

// Dados para gráficos
export const mockEngagementOverTime = mockEngagementData.map((d) => ({
  date: d.date,
  engajamento: d.engagementRate,
  alunosAtivos: d.activeStudents,
}))

export const mockStudyPatternsByHour = [
  { hour: "00-02", studyTime: 45 },
  { hour: "02-04", studyTime: 12 },
  { hour: "04-06", studyTime: 8 },
  { hour: "06-08", studyTime: 125 },
  { hour: "08-10", studyTime: 320 },
  { hour: "10-12", studyTime: 280 },
  { hour: "12-14", studyTime: 180 },
  { hour: "14-16", studyTime: 350 },
  { hour: "16-18", studyTime: 420 },
  { hour: "18-20", studyTime: 580 },
  { hour: "20-22", studyTime: 650 },
  { hour: "22-00", studyTime: 380 },
]

export const mockGroupComparison = mockGroups.map((g) => ({
  name: g.name,
  engajamento: g.averageEngagement,
  tempoMedio: g.averageStudyTime,
  alunosAtivos: g.activeStudents,
}))
