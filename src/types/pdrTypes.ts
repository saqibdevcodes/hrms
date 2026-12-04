import type { User } from './userTypes'

export interface PdrRecord {
  id: number
  userId: string
  companyId: string
  company?: { id: string; name: string; isDefault?: boolean }
  creation_date: string
  pdr_cycle: string | null
  pdrCycleId?: number | null
  pdr_timeline: string | null
  linemanager_id: string | null
  director_id: string | null

  // Status fields
  overallStatus: string
  emp_status: string
  linemanager_status: string
  director_status: string
  hr_status: string

  // Tracking
  isCompleted: boolean
  completedAt: string | null
  lastModifiedBy: string | null
  lastModifiedAt: string
  employeePortalClosesAt?: string | null
  employeePortalClosedBy?: string | null
  createdAt: string
  updatedAt: string

  // Manager recommendations (confidential)
  training_required?: boolean | null
  training_description?: string | null
  promotion_recommended?: boolean | null
  promotion_description?: string | null

  // Director's overall comment
  director_overall_comment?: string | null

  employeeAccessDeadline?: string | null
  employeeAccessNoRestriction?: boolean
  hrEmployeeApprovalDeadline?: string | null
  hrEmployeeApprovalNoRestriction?: boolean
  managerAccessDeadline?: string | null
  managerAccessNoRestriction?: boolean
  hrManagerApprovalDeadline?: string | null
  hrManagerApprovalNoRestriction?: boolean
  directorReviewDeadline?: string | null
  directorReviewNoRestriction?: boolean
  employeeAcknowledgementDeadline?: string | null
  employeeAcknowledgementNoRestriction?: boolean

  // Relations
  user?: User
  linemanager?: User
  director?: User

  // PDR Content (optional, loaded when viewing details)
  comments?: PdrComment[]
  personalQualities?: PdrPersonalQuality[]
  goalsTasks?: PdrGoalsTask[]
  goalsTaskComments?: PdrGoalsTaskComment[]
  overallComments?: PdrOverallComment[]
  transitions?: PdrStatusTransition[]
}
export interface PdrHierarchyRecord {
  pdr: PdrRecord
  children?: PdrHierarchyRecord[]
}

export interface PdrComment {
  id: number
  pdr_id: number
  employee_type: string
  pdr_status_type: string
  description: string
  datetime: string
  commentType?: string // "GENERAL", "REVERT", "APPROVAL", "FEEDBACK"
  sentTo?: string
  isResolved?: boolean
  resolvedAt?: string | null
}

export interface PdrPersonalQuality {
  id: number
  pdr_id: number
  employee_type: string
  communication: number
  innovation: number
  work_ethics: number
  teamwork: number
  maturity: number
  initiative: number
  self_management: number
  customer_focus: number
  sense_of_responsibilities: number
  accountability: number
  work_knowledge: number
  attendance: number
  leadership: number
  comment: string
  datetime: string
  // Index signature for dynamic access to rating fields
  [key: string]: number | string
}

export interface PdrGoalsTask {
  id: number
  pdr_id: number
  task: string
  employee_self_rating: number
  linemanager_rating: number
  datetime: string
}

export interface PdrGoalsTaskComment {
  id: number
  pdr_id: number
  employee_type: string
  comment: string
  datetime: string
}

export interface PdrOverallComment {
  id: number
  pdr_id: number
  employee_type: string
  comment: string
  datetime: string
}

export interface PdrStatusTransition {
  id: number
  pdrId: number
  fromStatus: string
  toStatus: string
  changedBy: string
  changedByRole: string
  comment: string | null
  createdAt: string
}

export interface PdrOverallSummary {
  total: number
  completed: number
  pending: number
  inProgress: number
}

export interface PdrRecordResponse {
  data: PdrRecord[]

  pagination: {
    currentPage: number
    totalPages: number
    totalRecords: number
    limit: number
  }

  /** Present for HR / Admin / SuperAdmin — global counts, not paginated list scope */
  summary?: PdrOverallSummary

  teamHierarchy?: PdrHierarchyRecord[]

  /** Present for Director view */
  directorPdrLists?: DirectorPdrLists
}
export interface DirectorPdrLists {
  ownPdrs: PdrRecord[]
  directorReviewPdrs: PdrRecord[]
  lineManagerReviewPdrs: PdrRecord[]
}

export interface CreatePdrData {
  userId: string
  companyId: string
  pdrCycle: string
  pdrCycleId?: number
  linemanagerId?: string
  directorId?: string
  phaseDeadlines?: PdrPhaseDeadlines
}

export interface BulkPdrData {
  pdrCycle: string
  companyId: string
  pdrCycleId?: number
  departmentId?: string
  userIds?: string[]
  phaseDeadlines?: PdrPhaseDeadlines
}

export interface BulkClosePdrEmployeePortalData {
  pdrIds: number[]
  closeMode: 'NOW' | 'SCHEDULED'
  closesAt?: string
}

export interface BulkClosePdrEmployeePortalResult {
  updated: PdrRecord[]
  updatedCount: number
  skippedIds: number[]
  emailQueuedCount: number
  closesAt: string
  closeMode: 'NOW' | 'SCHEDULED'
}

export interface PdrCycle {
  id: number
  name: string
  description?: string | null
  startDate?: string | null
  endDate?: string | null
  isActive: boolean
  createdBy?: string | null
  createdAt: string
  updatedAt: string
}

export interface CreatePdrCycleData {
  name: string
  description?: string
  startDate?: string | null
  endDate?: string | null
}

export interface PdrPhaseDeadline {
  noRestriction: boolean
  deadline?: string | null
}

export interface PdrPhaseDeadlines {
  employeeAccess: PdrPhaseDeadline
  hrEmployeeApproval: PdrPhaseDeadline
  managerAccess: PdrPhaseDeadline
  hrManagerApproval: PdrPhaseDeadline
  directorReview: PdrPhaseDeadline
  employeeAcknowledgement: PdrPhaseDeadline
}

export interface PdrFilterParams {
  page?: number
  limit?: number
  status?: string
  cycle?: string
  search?: string
}

/** Filters for the HR/Admin PDR Excel export. */
export interface PdrExportFilters {
  companyIds?: string[]
  /** Department names (as displayed in the app). */
  departments?: string[]
  /** PDR cycle IDs. */
  cycleIds?: number[]
  /** Employee (user) IDs. Empty = everyone matching the other filters. */
  userIds?: string[]
  /** PDR overall statuses. Empty = all statuses. */
  statuses?: string[]
}

/** Response of POST /pdr/export/preview. */
export interface PdrExportPreview {
  pdrCount: number
  employeeCount: number
  completedCount: number
  /** Employee IDs with at least one matching PDR (dependent employee selector). */
  availableUserIds: string[]
}
