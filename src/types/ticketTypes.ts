export type TicketStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'WAITING_ON_REQUESTER'
  | 'ON_HOLD'
  | 'RESOLVED'
  | 'CLOSED'
  | 'CANCELLED'

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type TicketImpact = 'SINGLE_USER' | 'MULTIPLE_USERS' | 'DEPARTMENT' | 'COMPANY'

export interface TicketUser {
  id: string
  firstName: string
  lastName: string
  email: string
  officialEmail?: string | null
  employeeId?: string | null
  department?: string | null
  position?: string | null
  profilePicture?: string | null
  role?: string
  userRank?: string | null
}

export interface TicketCategory {
  id: string
  name: string
  slug: string
  description?: string | null
  color: string
  icon: string
  supportEmail?: string | null
  routingDepartment?: string | null
  firstResponseMinutes: number
  resolutionMinutes: number
  isActive: boolean
  sortOrder: number
  companyId?: string | null
}

export interface TicketAttachment {
  id: string
  fileName: string
  fileUrl: string
  mimeType: string
  fileSize: number
  createdAt: string
  uploadedBy?: TicketUser
}

export interface TicketComment {
  id: string
  body: string
  isInternal: boolean
  isEdited: boolean
  createdAt: string
  updatedAt: string
  author: TicketUser
  attachments: TicketAttachment[]
}

export interface TicketActivity {
  id: string
  action: string
  field?: string | null
  oldValue?: string | null
  newValue?: string | null
  metadata?: Record<string, unknown> | null
  createdAt: string
  actor?: TicketUser | null
}

export interface TicketWatcher {
  userId: string
  addedAt: string
  user: TicketUser
}

export interface TicketAssignee {
  userId: string
  assignedById?: string | null
  assignedAt: string
  user: TicketUser
  assignedBy?: TicketUser | null
}

export interface Ticket {
  id: string
  ticketNumber: string
  subject: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  impact: TicketImpact
  channel: string
  customCategory?: string | null
  contactPreference?: string | null
  firstResponseAt?: string | null
  responseDueAt?: string | null
  resolutionDueAt?: string | null
  resolvedAt?: string | null
  closedAt?: string | null
  reopenedAt?: string | null
  lastActivityAt: string
  resolutionSummary?: string | null
  rootCause?: string | null
  satisfactionRating?: number | null
  satisfactionComment?: string | null
  isEscalated: boolean
  createdAt: string
  updatedAt: string
  requesterId: string
  categoryId?: string | null
  companyId?: string | null
  requester: TicketUser
  assignees: TicketAssignee[]
  category?: TicketCategory | null
  company?: { id: string; name: string } | null
  comments?: TicketComment[]
  attachments?: TicketAttachment[]
  watchers?: TicketWatcher[]
  activities?: TicketActivity[]
  permissions?: { canManage: boolean; canAssign: boolean; canRate: boolean }
  _count?: { comments: number; attachments: number; assignees: number; watchers: number }
}

export interface TicketSummary {
  total: number
  open: number
  assignedToMe: number
  requestedByMe: number
  teamTickets: number
  unassigned: number
  overdue: number
  resolvedThisMonth: number
  avgFirstResponseMinutes: number
}

export interface TicketMeta {
  categories: TicketCategory[]
  assignableUsers: TicketUser[]
  agents: TicketUser[]
  companies: Array<{ id: string; name: string; isDefault: boolean }>
  statuses: TicketStatus[]
  priorities: TicketPriority[]
  impacts: TicketImpact[]
  canManage: boolean
  canAssign: boolean
  isLineManager: boolean
}

export interface TicketFilters {
  page: number
  limit: number
  scope: 'all' | 'mine' | 'assigned' | 'team' | 'watching' | 'unassigned'
  search: string
  status: string
  priority: string
  categoryId: string
  companyId: string
  assigneeId: string
  overdue: boolean
  sortBy: string
  sortOrder: 'asc' | 'desc'
}

export interface CreateTicketInput {
  subject: string
  description: string
  categoryId: string
  customCategory?: string
  priority: TicketPriority
  impact: TicketImpact
  contactPreference: string
  companyId?: string
  assigneeIds: string[]
  attachments: File[]
}
