// PDR Status Engine - Frontend
// Handles status display, transitions, and permission logic

export enum PdrOverallStatus {
  // 1. Creation
  CREATED_BY_HR = 'CREATED_BY_HR',

  // 2-6. Employee Fill & Submit (with potential HR loop)
  EMPLOYEE_PENDING = 'EMPLOYEE_PENDING',
  EMPLOYEE_SUBMITTED_TO_HR = 'EMPLOYEE_SUBMITTED_TO_HR',
  HR_REVIEWING_EMPLOYEE = 'HR_REVIEWING_EMPLOYEE',
  HR_REVERTED_TO_EMPLOYEE = 'HR_REVERTED_TO_EMPLOYEE',
  HR_APPROVED_EMPLOYEE = 'HR_APPROVED_EMPLOYEE',

  // 7-11. Manager Fill & Submit (with potential HR loop)
  MANAGER_PENDING = 'MANAGER_PENDING',
  MANAGER_SUBMITTED_TO_HR = 'MANAGER_SUBMITTED_TO_HR',
  HR_REVIEWING_MANAGER = 'HR_REVIEWING_MANAGER',
  HR_REVERTED_TO_MANAGER = 'HR_REVERTED_TO_MANAGER',
  HR_APPROVED_MANAGER = 'HR_APPROVED_MANAGER',

  // 12-16. Employee Acknowledgment (with potential revert loop)
  EMPLOYEE_ACKNOWLEDGING = 'EMPLOYEE_ACKNOWLEDGING',
  EMPLOYEE_DISAGREED = 'EMPLOYEE_DISAGREED',
  EMPLOYEE_REVERT_TO_MANAGER = 'EMPLOYEE_REVERT_TO_MANAGER',
  MANAGER_REVISING = 'MANAGER_REVISING',
  EMPLOYEE_ACKNOWLEDGED = 'EMPLOYEE_ACKNOWLEDGED',

  // 17-19. Director Review & Completion
  DIRECTOR_REVIEWING = 'DIRECTOR_REVIEWING',
  DIRECTOR_REVIEWED = 'DIRECTOR_REVIEWED',
  COMPLETED = 'COMPLETED',
}

// Human-readable status labels
export const PDR_STATUS_LABELS: Record<PdrOverallStatus, string> = {
  [PdrOverallStatus.CREATED_BY_HR]: 'Created by HR - Awaiting Employee Action',
  [PdrOverallStatus.EMPLOYEE_PENDING]: 'Employee Pending',
  [PdrOverallStatus.EMPLOYEE_SUBMITTED_TO_HR]: 'Submitted to HR for Review',
  [PdrOverallStatus.HR_REVIEWING_EMPLOYEE]: 'HR Reviewing Employee Section',
  [PdrOverallStatus.HR_REVERTED_TO_EMPLOYEE]: 'Reverted to Employee',
  [PdrOverallStatus.HR_APPROVED_EMPLOYEE]: 'HR Approved - Pending Manager',
  [PdrOverallStatus.MANAGER_PENDING]: 'Manager Pending',
  [PdrOverallStatus.MANAGER_SUBMITTED_TO_HR]: 'Manager Submitted to HR',
  [PdrOverallStatus.HR_REVIEWING_MANAGER]: 'HR Reviewing Manager Section',
  [PdrOverallStatus.HR_REVERTED_TO_MANAGER]: 'Reverted to Manager',
  // [PdrOverallStatus.HR_APPROVED_MANAGER]: 'HR Approved - Pending Director Review',
  [PdrOverallStatus.HR_APPROVED_MANAGER]: 'HR Approved - Pending Managing Partner Review',
  [PdrOverallStatus.EMPLOYEE_ACKNOWLEDGING]: 'Employee Reviewing for Acknowledgment',
  [PdrOverallStatus.EMPLOYEE_DISAGREED]: 'Employee Disagreed with Assessment',
  [PdrOverallStatus.EMPLOYEE_REVERT_TO_MANAGER]: 'Sent Back to Manager',
  [PdrOverallStatus.MANAGER_REVISING]: 'Manager Revising',
  [PdrOverallStatus.EMPLOYEE_ACKNOWLEDGED]: 'Employee Acknowledged',
  // [PdrOverallStatus.DIRECTOR_REVIEWING]: 'Director Reviewing',
  [PdrOverallStatus.DIRECTOR_REVIEWING]: 'Managing Partner Reviewing',
  // [PdrOverallStatus.DIRECTOR_REVIEWED]: 'Director Reviewed - Pending Employee Acknowledgment',
  [PdrOverallStatus.DIRECTOR_REVIEWED]: 'Managing Partner Reviewed - Pending Employee Acknowledgment',
  [PdrOverallStatus.COMPLETED]: 'Completed',
}

/** Workflow order for status filter dropdowns */
export const PDR_STATUS_FILTER_ORDER: PdrOverallStatus[] = [
  PdrOverallStatus.CREATED_BY_HR,
  PdrOverallStatus.EMPLOYEE_PENDING,
  PdrOverallStatus.EMPLOYEE_SUBMITTED_TO_HR,
  PdrOverallStatus.HR_REVIEWING_EMPLOYEE,
  PdrOverallStatus.HR_REVERTED_TO_EMPLOYEE,
  PdrOverallStatus.HR_APPROVED_EMPLOYEE,
  PdrOverallStatus.MANAGER_PENDING,
  PdrOverallStatus.MANAGER_SUBMITTED_TO_HR,
  PdrOverallStatus.HR_REVIEWING_MANAGER,
  PdrOverallStatus.HR_REVERTED_TO_MANAGER,
  PdrOverallStatus.HR_APPROVED_MANAGER,
  PdrOverallStatus.DIRECTOR_REVIEWING,
  PdrOverallStatus.DIRECTOR_REVIEWED,
  PdrOverallStatus.EMPLOYEE_ACKNOWLEDGING,
  PdrOverallStatus.EMPLOYEE_DISAGREED,
  PdrOverallStatus.EMPLOYEE_REVERT_TO_MANAGER,
  PdrOverallStatus.MANAGER_REVISING,
  PdrOverallStatus.EMPLOYEE_ACKNOWLEDGED,
  PdrOverallStatus.COMPLETED,
]


export const PDR_STATUS_GROUPS: { label: string; value: string; statuses: PdrOverallStatus[] }[] = [
  {
    label: 'Pending - Employee',
    value: 'GROUP_EMPLOYEE_PENDING',
    statuses: [PdrOverallStatus.CREATED_BY_HR, PdrOverallStatus.EMPLOYEE_PENDING],
  },
  {
    label: 'With HR (Employee Review)',
    value: 'GROUP_HR_EMPLOYEE',
    statuses: [PdrOverallStatus.EMPLOYEE_SUBMITTED_TO_HR, PdrOverallStatus.HR_REVIEWING_EMPLOYEE],
  },
  {
    label: 'Reverted to Employee',
    value: 'GROUP_REVERTED_EMPLOYEE',
    statuses: [PdrOverallStatus.HR_REVERTED_TO_EMPLOYEE],
  },
  {
    label: 'Pending - Manager',
    value: 'GROUP_MANAGER_PENDING',
    statuses: [PdrOverallStatus.HR_APPROVED_EMPLOYEE, PdrOverallStatus.MANAGER_PENDING],
  },
  {
    label: 'With HR (Manager Review)',
    value: 'GROUP_HR_MANAGER',
    statuses: [PdrOverallStatus.MANAGER_SUBMITTED_TO_HR, PdrOverallStatus.HR_REVIEWING_MANAGER],
  },
  {
    label: 'Reverted to Manager',
    value: 'GROUP_REVERTED_MANAGER',
    statuses: [PdrOverallStatus.HR_REVERTED_TO_MANAGER],
  },


  {
    label: 'Managing Partner Review',
    value: 'GROUP_DIRECTOR',
    statuses: [PdrOverallStatus.HR_APPROVED_MANAGER, PdrOverallStatus.DIRECTOR_REVIEWING, PdrOverallStatus.DIRECTOR_REVIEWED],
  },

  // {
  //   label: 'Director Review',
  //   value: 'GROUP_DIRECTOR',
  //   statuses: [PdrOverallStatus.HR_APPROVED_MANAGER, PdrOverallStatus.DIRECTOR_REVIEWING, PdrOverallStatus.DIRECTOR_REVIEWED],
  // },
  {
    label: 'Employee Acknowledgment',
    value: 'GROUP_ACKNOWLEDGMENT',
    statuses: [
      PdrOverallStatus.EMPLOYEE_ACKNOWLEDGING,
      PdrOverallStatus.EMPLOYEE_DISAGREED,
      PdrOverallStatus.EMPLOYEE_REVERT_TO_MANAGER,
      PdrOverallStatus.MANAGER_REVISING,
      PdrOverallStatus.EMPLOYEE_ACKNOWLEDGED,
    ],
  },
  {
    label: 'Completed',
    value: 'GROUP_COMPLETED',
    statuses: [PdrOverallStatus.COMPLETED],
  },
]

export const resolveStatusFilter = (selectedValue: string): PdrOverallStatus[] | null => {
  if (!selectedValue) return null
  const group = PDR_STATUS_GROUPS.find(g => g.value === selectedValue)
  if (group) return group.statuses
  // fallback: treat as single exact status (backwards-compat)
  return [selectedValue as PdrOverallStatus]
}

export const PDR_STATUS_GROUP_OPTIONS = PDR_STATUS_GROUPS.map(g => ({
  value: g.value,
  label: g.label,
}))

export const PDR_STATUS_FILTER_OPTIONS = PDR_STATUS_FILTER_ORDER.map((value) => ({
  value,
  label: PDR_STATUS_LABELS[value],
}))

// Status badge colors
export const PDR_STATUS_COLORS: Record<PdrOverallStatus, string> = {
  [PdrOverallStatus.CREATED_BY_HR]:
    'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
  [PdrOverallStatus.EMPLOYEE_PENDING]:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
  [PdrOverallStatus.EMPLOYEE_SUBMITTED_TO_HR]:
    'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400',
  [PdrOverallStatus.HR_REVIEWING_EMPLOYEE]:
    'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-400',
  [PdrOverallStatus.HR_REVERTED_TO_EMPLOYEE]:
    'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400',
  [PdrOverallStatus.HR_APPROVED_EMPLOYEE]:
    'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
  [PdrOverallStatus.MANAGER_PENDING]:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
  [PdrOverallStatus.MANAGER_SUBMITTED_TO_HR]:
    'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400',
  [PdrOverallStatus.HR_REVIEWING_MANAGER]:
    'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-400',
  [PdrOverallStatus.HR_REVERTED_TO_MANAGER]:
    'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400',
  [PdrOverallStatus.HR_APPROVED_MANAGER]:
    'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
  [PdrOverallStatus.EMPLOYEE_ACKNOWLEDGING]:
    'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/20 dark:text-cyan-400',
  [PdrOverallStatus.EMPLOYEE_DISAGREED]:
    'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
  [PdrOverallStatus.EMPLOYEE_REVERT_TO_MANAGER]:
    'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400',
  [PdrOverallStatus.MANAGER_REVISING]:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
  [PdrOverallStatus.EMPLOYEE_ACKNOWLEDGED]:
    'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
  [PdrOverallStatus.DIRECTOR_REVIEWING]:
    'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400',
  [PdrOverallStatus.DIRECTOR_REVIEWED]:
    'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
  [PdrOverallStatus.COMPLETED]: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400',
}

export interface PdrActionPermission {
  canView: boolean
  canEdit: boolean
  canSubmit: boolean
  canApprove: boolean
  canRevert: boolean
  canAcknowledge: boolean
  canDisagree: boolean
  canReview: boolean
  canDelete: boolean
  nextAction?: string
  actionLabel?: string
}

/**
 * Determine what actions a user can perform on a PDR
 */
export function getPdrPermissions(
  status: PdrOverallStatus,
  userRole: string,
  userRank: string | undefined,
  pdrUserId: string,
  currentUserId: string,
  pdrLineManagerId?: string,
  pdrDirectorId?: string,
): PdrActionPermission {
  const isHR = userRole === 'HR' // HR role only (ADMIN excluded for actions)
  const isAdmin = userRole === 'ADMIN' // ADMIN role
  const isEmployee = pdrUserId === currentUserId
  // isLineManager is only true when user is actually the line manager of this specific PDR
  // This allows HR with LINE_MANAGER rank to fill manager sections for subordinate PDRs
  const isLineManager = pdrLineManagerId === currentUserId
  // PDR-assignment-scoped: a global DIRECTOR rank must NOT grant director
  // permissions on a PDR assigned to someone else (same rule as the backend
  // phase guard and utils/pdrRole.ts). HR keeps its explicit isHR branches.
  const isDirector = pdrDirectorId === currentUserId
  void userRank // retained in the signature for API compatibility

  const permissions: PdrActionPermission = {
    canView: false,
    canEdit: false,
    canSubmit: false,
    canApprove: false,
    canRevert: false,
    canAcknowledge: false,
    canDisagree: false,
    canReview: false,
    canDelete: false,
  }

  // View permissions - ADMIN can view all, HR can view all, employees/managers/directors can view their own
  permissions.canView = isHR || isAdmin || isEmployee || isLineManager || isDirector

  // Delete permissions (HR only, not completed - ADMIN cannot delete)
  permissions.canDelete = isHR && status !== PdrOverallStatus.COMPLETED

  // Status-specific permissions
  // Note: ADMIN has no action permissions (view only)
  // For HR with LINE_MANAGER rank viewing their own PDR: prioritize employee permissions over manager permissions
  switch (status) {
    case PdrOverallStatus.CREATED_BY_HR:
      if (isEmployee) {
        // HR with LINE_MANAGER rank can fill their own PDR as employee
        permissions.canEdit = true
        permissions.nextAction = 'start-filling'
        permissions.actionLabel = 'Start Filling'
      }
      break

    case PdrOverallStatus.EMPLOYEE_PENDING:
      if (isEmployee) {
        // HR with LINE_MANAGER rank can fill their own PDR as employee
        permissions.canEdit = true
        permissions.canSubmit = true
        permissions.nextAction = 'submit'
        permissions.actionLabel = 'Submit to HR'
      }
      break

    case PdrOverallStatus.HR_REVERTED_TO_EMPLOYEE:
      if (isEmployee) {
        // HR with LINE_MANAGER rank can fill their own PDR as employee
        permissions.canEdit = true
        permissions.canSubmit = true
        permissions.nextAction = 'submit'
        permissions.actionLabel = 'Resubmit to HR'
      }
      break

    case PdrOverallStatus.EMPLOYEE_SUBMITTED_TO_HR:
    case PdrOverallStatus.HR_REVIEWING_EMPLOYEE:
      if (isHR) {
        // Only HR can approve/revert (not ADMIN)
        permissions.canApprove = true
        permissions.canRevert = true
        permissions.actionLabel = 'Approve or Revert'
      }
      break

    case PdrOverallStatus.HR_APPROVED_EMPLOYEE:
      if (isLineManager) {
        // Manager can fill manager section (including HR with LINE_MANAGER rank for subordinate PDRs)
        permissions.canEdit = true
        permissions.nextAction = 'start-filling'
        permissions.actionLabel = 'Start Filling'
      }
      break

    case PdrOverallStatus.MANAGER_PENDING:
    case PdrOverallStatus.MANAGER_REVISING:
      if (isLineManager) {
        // Manager can fill manager section (including HR with LINE_MANAGER rank for subordinate PDRs)
        permissions.canEdit = true
        permissions.canSubmit = true
        permissions.nextAction = 'submit'
        permissions.actionLabel = 'Submit to HR'
      }
      break

    case PdrOverallStatus.HR_REVERTED_TO_MANAGER:
      if (isLineManager) {
        // Manager can fill manager section (including HR with LINE_MANAGER rank for subordinate PDRs)
        permissions.canEdit = true
        permissions.canSubmit = true
        permissions.nextAction = 'submit'
        permissions.actionLabel = 'Resubmit to HR'
      }
      break

    case PdrOverallStatus.MANAGER_SUBMITTED_TO_HR:
    case PdrOverallStatus.HR_REVIEWING_MANAGER:
      if (isHR) {
        // Only HR can approve/revert (not ADMIN)
        permissions.canApprove = true
        permissions.canRevert = true
        permissions.actionLabel = 'Approve or Revert'
      }
      break

    case PdrOverallStatus.HR_APPROVED_MANAGER:
      if (isDirector || isHR) {
        permissions.canReview = true
        permissions.nextAction = 'director-review'
        permissions.actionLabel = 'Start Director Review'
      }
      break

    case PdrOverallStatus.EMPLOYEE_ACKNOWLEDGING:
      if (isEmployee) {
        permissions.canAcknowledge = true
        permissions.canDisagree = true
        permissions.actionLabel = 'Acknowledge or Disagree'
      }
      break

    case PdrOverallStatus.EMPLOYEE_DISAGREED:
      if (isHR) {
        // Only HR can handle disagreements (not ADMIN)
        permissions.nextAction = 'revert-to-manager'
        permissions.actionLabel = 'Send to Manager'
      }
      break

    case PdrOverallStatus.EMPLOYEE_ACKNOWLEDGED:
      if (isHR) {
        permissions.canApprove = true
        permissions.nextAction = 'approve'
        permissions.actionLabel = 'Mark as Completed'
      }
      break

    case PdrOverallStatus.DIRECTOR_REVIEWING:
      if (isDirector) {
        permissions.canEdit = true
        permissions.canSubmit = true
        permissions.nextAction = 'director-review'
        permissions.actionLabel = 'Submit Review'
      }
      break

    case PdrOverallStatus.DIRECTOR_REVIEWED:
      if (isEmployee) {
        permissions.canAcknowledge = true
        permissions.actionLabel = 'Acknowledge & Complete'
      } else if (isHR) {
        // HR can still mark as completed when employee is unavailable
        permissions.canApprove = true
        permissions.nextAction = 'approve'
        permissions.actionLabel = 'Mark as Completed'
      }
      break

    case PdrOverallStatus.COMPLETED:
      // No actions allowed on completed PDRs
      break
  }

  return permissions
}

/**
 * Get status label with optional abbreviation
 */
export function getStatusLabel(status: PdrOverallStatus, abbreviated = false): string {
  const label = PDR_STATUS_LABELS[status] || status

  if (abbreviated && label.length > 30) {
    // Return shortened version for table display
    const parts = label.split(' - ')
    return parts[parts.length - 1]
  }

  return label
}

/**
 * Get status badge CSS classes
 */
export function getStatusBadgeClass(status: PdrOverallStatus): string {
  const baseClasses = 'px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full'
  const colorClasses = PDR_STATUS_COLORS[status] || 'bg-gray-100 text-gray-800'
  return `${baseClasses} ${colorClasses}`
}

/**
 * Get progress percentage based on status
 */
export function getPdrProgress(status: PdrOverallStatus): number {
  const progressMap: Record<PdrOverallStatus, number> = {
    [PdrOverallStatus.CREATED_BY_HR]: 5,
    [PdrOverallStatus.EMPLOYEE_PENDING]: 15,
    [PdrOverallStatus.EMPLOYEE_SUBMITTED_TO_HR]: 25,
    [PdrOverallStatus.HR_REVIEWING_EMPLOYEE]: 30,
    [PdrOverallStatus.HR_REVERTED_TO_EMPLOYEE]: 20,
    [PdrOverallStatus.HR_APPROVED_EMPLOYEE]: 35,
    [PdrOverallStatus.MANAGER_PENDING]: 45,
    [PdrOverallStatus.MANAGER_SUBMITTED_TO_HR]: 55,
    [PdrOverallStatus.HR_REVIEWING_MANAGER]: 60,
    [PdrOverallStatus.HR_REVERTED_TO_MANAGER]: 50,
    [PdrOverallStatus.HR_APPROVED_MANAGER]: 65,
    [PdrOverallStatus.EMPLOYEE_ACKNOWLEDGING]: 70,
    [PdrOverallStatus.EMPLOYEE_DISAGREED]: 68,
    [PdrOverallStatus.EMPLOYEE_REVERT_TO_MANAGER]: 66,
    [PdrOverallStatus.MANAGER_REVISING]: 64,
    [PdrOverallStatus.EMPLOYEE_ACKNOWLEDGED]: 75,
    [PdrOverallStatus.DIRECTOR_REVIEWING]: 85,
    [PdrOverallStatus.DIRECTOR_REVIEWED]: 95,
    [PdrOverallStatus.COMPLETED]: 100,
  }

  return progressMap[status] || 0
}

/**
 * Get timeline steps for visual progress
 */
export function getPdrTimelineSteps(currentStatus: PdrOverallStatus) {
  return [
    {
      label: 'Created',
      statuses: [PdrOverallStatus.CREATED_BY_HR],
      completed: true,
    },
    {
      label: 'Employee Fill',
      statuses: [
        PdrOverallStatus.EMPLOYEE_PENDING,
        PdrOverallStatus.EMPLOYEE_SUBMITTED_TO_HR,
        PdrOverallStatus.HR_REVIEWING_EMPLOYEE,
        PdrOverallStatus.HR_REVERTED_TO_EMPLOYEE,
        PdrOverallStatus.HR_APPROVED_EMPLOYEE,
      ],
      completed: [
        PdrOverallStatus.HR_APPROVED_EMPLOYEE,
        PdrOverallStatus.MANAGER_PENDING,
        PdrOverallStatus.MANAGER_SUBMITTED_TO_HR,
        PdrOverallStatus.HR_REVIEWING_MANAGER,
        PdrOverallStatus.HR_APPROVED_MANAGER,
        PdrOverallStatus.EMPLOYEE_ACKNOWLEDGING,
        PdrOverallStatus.EMPLOYEE_ACKNOWLEDGED,
        PdrOverallStatus.DIRECTOR_REVIEWING,
        PdrOverallStatus.DIRECTOR_REVIEWED,
        PdrOverallStatus.COMPLETED,
      ].includes(currentStatus),
      current: [
        PdrOverallStatus.EMPLOYEE_PENDING,
        PdrOverallStatus.EMPLOYEE_SUBMITTED_TO_HR,
        PdrOverallStatus.HR_REVIEWING_EMPLOYEE,
        PdrOverallStatus.HR_REVERTED_TO_EMPLOYEE,
      ].includes(currentStatus),
    },
    {
      label: 'Manager Review',
      statuses: [
        PdrOverallStatus.MANAGER_PENDING,
        PdrOverallStatus.MANAGER_SUBMITTED_TO_HR,
        PdrOverallStatus.HR_REVIEWING_MANAGER,
        PdrOverallStatus.HR_REVERTED_TO_MANAGER,
        PdrOverallStatus.HR_APPROVED_MANAGER,
      ],
      completed: [
        PdrOverallStatus.HR_APPROVED_MANAGER,
        PdrOverallStatus.EMPLOYEE_ACKNOWLEDGING,
        PdrOverallStatus.EMPLOYEE_ACKNOWLEDGED,
        PdrOverallStatus.DIRECTOR_REVIEWING,
        PdrOverallStatus.DIRECTOR_REVIEWED,
        PdrOverallStatus.COMPLETED,
      ].includes(currentStatus),
      current: [
        PdrOverallStatus.MANAGER_PENDING,
        PdrOverallStatus.MANAGER_SUBMITTED_TO_HR,
        PdrOverallStatus.HR_REVIEWING_MANAGER,
        PdrOverallStatus.HR_REVERTED_TO_MANAGER,
      ].includes(currentStatus),
    },
    {
      label: 'Employee Acknowledgment',
      statuses: [
        PdrOverallStatus.EMPLOYEE_ACKNOWLEDGING,
        PdrOverallStatus.EMPLOYEE_DISAGREED,
        PdrOverallStatus.EMPLOYEE_ACKNOWLEDGED,
      ],
      completed: [
        PdrOverallStatus.EMPLOYEE_ACKNOWLEDGED,
        PdrOverallStatus.DIRECTOR_REVIEWING,
        PdrOverallStatus.DIRECTOR_REVIEWED,
        PdrOverallStatus.COMPLETED,
      ].includes(currentStatus),
      current: [
        PdrOverallStatus.EMPLOYEE_ACKNOWLEDGING,
        PdrOverallStatus.EMPLOYEE_DISAGREED,
      ].includes(currentStatus),
    },
    {
      label: 'Director Review',
      statuses: [PdrOverallStatus.DIRECTOR_REVIEWING, PdrOverallStatus.DIRECTOR_REVIEWED],
      completed: [PdrOverallStatus.DIRECTOR_REVIEWED, PdrOverallStatus.COMPLETED].includes(
        currentStatus,
      ),
      current: [PdrOverallStatus.DIRECTOR_REVIEWING].includes(currentStatus),
    },
    {
      label: 'Completed',
      statuses: [PdrOverallStatus.COMPLETED],
      completed: currentStatus === PdrOverallStatus.COMPLETED,
      current: false,
    },
  ]
}
