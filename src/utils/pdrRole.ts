// utils/pdrRole.ts
//
// Single source of truth for PDR responsibility resolution.
//
// The PDR row stores explicit per-PDR assignment snapshots:
//   pdr.linemanager_id — the assigned line manager
//   pdr.director_id    — the assigned director / managing partner
//
// Responsibility is scoped to THOSE fields only. A user's global
// `userRank` describes their organisational rank; it must never grant a
// role on a PDR that is not assigned to them (this was the root cause of
// users seeing the same PDR sometimes as a line-manager PDR and sometimes
// as a director PDR). HR/Admin override is a separate, role-based concern
// handled by the callers.
//
// Used identically by the listing (EmployeePdrs.vue), the fill/review page
// (PdrFill.vue) and the tests, so every surface resolves the same role.

export interface PdrAssignmentLike {
  userId: string
  linemanager_id?: string | null
  director_id?: string | null
}

export interface PdrActorLike {
  id: string
  role?: string | null
  userRank?: string | null
}

/**
 * Strict PDR-scoped role helpers (never rely on department/designation text).
 * D1: HR is strictly role === 'HR'.
 * D2 & D3: ADMIN and SUPERADMIN both have full PDR administrative access.
 */
export function isPdrHR(user: { role?: string | null } | null | undefined): boolean {
  return (user?.role || '').toUpperCase() === 'HR'
}

export function isPdrAdmin(user: { role?: string | null } | null | undefined): boolean {
  const role = (user?.role || '').toUpperCase()
  return role === 'ADMIN' || role === 'SUPERADMIN' || role === 'SUPER_ADMIN'
}

export function isPdrHRorAdmin(user: { role?: string | null } | null | undefined): boolean {
  return isPdrHR(user) || isPdrAdmin(user)
}

export type PdrResponsibility = 'employee' | 'lineManager' | 'director'

/** True only when the PDR's stored `linemanager_id` snapshot is this user. */
export function isAssignedLineManager(
  pdr: PdrAssignmentLike | null | undefined,
  userId: string | null | undefined,
): boolean {
  return !!pdr && !!userId && pdr.linemanager_id === userId
}

/** True only when the PDR's stored `director_id` snapshot is this user. */
export function isAssignedDirector(
  pdr: PdrAssignmentLike | null | undefined,
  userId: string | null | undefined,
): boolean {
  return !!pdr && !!userId && pdr.director_id === userId
}

/**
 * The one responsibility a user holds on a PDR, with an explicit
 * precedence for the case where the same person occupies several roles
 * (e.g. PDRs where linemanager_id === director_id):
 *
 *   employee → line manager → director
 *
 * `null` when the user has no assignment on the PDR (HR/Admin viewers are
 * not "assigned" — callers handle their review access separately).
 */
export function resolvePdrResponsibility(
  pdr: PdrAssignmentLike | null | undefined,
  user: PdrActorLike | null | undefined,
): PdrResponsibility | null {
  if (!pdr || !user) return null
  if (pdr.userId === user.id) return 'employee'
  if (isAssignedLineManager(pdr, user.id)) return 'lineManager'
  if (isAssignedDirector(pdr, user.id)) return 'director'
  return null
}

// ─── Listing layout resolution ────────────────────────────────────────────────

export type PdrListLayout = 'lineManager' | 'director' | 'plain'

export interface PdrListLayoutInput {
  isHR: boolean
  isAdmin: boolean
  /** The user's GLOBAL rank is LINE_MANAGER (drives the hierarchy tree data). */
  isRankLineManager: boolean
  /** The user's GLOBAL rank is DIRECTOR. */
  isRankDirector: boolean
  /** `directorPdrLists.lineManagerReviewPdrs.length` — PDRs assigned to the user as linemanager_id. */
  lineManagerReviewCount: number
  /** `directorPdrLists.directorReviewPdrs.length` — PDRs assigned to the user as director_id. */
  directorReviewCount: number
  /** Team records in the main list beyond the user's own (assignment-derived). */
  teamRecordCount: number
  /** `teamHierarchy` length (backend provides it for LINE_MANAGER-rank users). */
  hierarchyCount: number
}

/**
 * Which listing layout to render, decided by the user's ASSIGNMENTS —
 * never by rank alone. The line-manager layout shows every PDR where the
 * user is `linemanager_id` (via directorPdrLists.lineManagerReviewPdrs and,
 * for LINE_MANAGER-rank users, the team hierarchy); the director layout
 * covers users whose only assignments are `director_id`.
 */
export function resolvePdrListLayout(input: PdrListLayoutInput): PdrListLayout {
  if (input.isHR || input.isAdmin) return 'plain'
  const showLineManager =
    input.isRankLineManager ||
    input.lineManagerReviewCount > 0 ||
    input.teamRecordCount > 0 ||
    input.hierarchyCount > 0
  if (showLineManager) return 'lineManager'
  if (input.isRankDirector || input.directorReviewCount > 0) return 'director'
  return 'plain'
}
