// utils/pdrCalculations.ts
//
// Shared PDR score calculations — single source of truth for the frontend.
//
// Used by PerformanceTable.vue, GoalsList.vue and PDRSummaryCard.vue so the
// PDR details page (and any other view) always applies the same formulas.
// The backend Excel export (api-hrms/src/utils/pdrCalculations.ts) implements
// the exact same formulas so exported workbooks always match this page:
//
//   Part 1 — Personal Qualities/Values, weight 30/100
//     max score            = 13 factors × 7 = 91
//     percentage           = total / 91 × 100
//     weighted score       = total / 91 × 30
//     combined percentage  = (employee total + manager total) / (91 × 2) × 100
//
//   Part 2 — Goals & Tasks, weight 70/100
//     max score            = number of goals × 7
//     percentage           = total / max × 100
//     weighted score       = total / max × 70
//     combined percentage  = (employee total + manager total) / (max × 2) × 100
//
//   Overall
//     employee overall     = part1 employee weighted + part2 employee weighted
//     manager overall      = part1 manager weighted + part2 manager weighted
//     combined overall %   = part1 combined weighted + part2 combined weighted

export const PDR_PART1_WEIGHT = 30
export const PDR_PART2_WEIGHT = 70
export const PDR_RATING_MAX = 7
export const PDR_QUALITY_FACTOR_COUNT = 13
export const PDR_PART1_MAX_SCORE = PDR_QUALITY_FACTOR_COUNT * PDR_RATING_MAX // 91

/** Part 1 factors in display order (matches the database rating columns). */
export const PDR_PERFORMANCE_FACTORS: { field: string; name: string; description: string }[] = [
  { field: 'communication', name: 'Communication Skills', description: 'Both Written & Oral Skills' },
  { field: 'innovation', name: 'Innovation', description: 'Creative thinking and problem-solving' },
  { field: 'work_ethics', name: 'Work Ethics & Attitude', description: 'Professional conduct and integrity' },
  { field: 'teamwork', name: 'Team Work', description: 'Collaboration and cooperation' },
  { field: 'maturity', name: 'Maturity', description: 'Emotional intelligence and composure' },
  { field: 'initiative', name: 'Initiative & Drive', description: 'Proactive approach and motivation' },
  { field: 'self_management', name: 'Self Management', description: 'Time management and organization' },
  { field: 'customer_focus', name: 'Customer Focus', description: 'External/Internal customer service' },
  {
    field: 'sense_of_responsibilities',
    name: 'Sense of Responsibility',
    description: 'Ownership and accountability',
  },
  { field: 'accountability', name: 'Accountability', description: 'Taking responsibility for outcomes' },
  { field: 'work_knowledge', name: 'Work Knowledge', description: 'Job-specific expertise and skills' },
  { field: 'attendance', name: 'Attendance & Punctuality', description: 'Reliability and timeliness' },
  {
    field: 'leadership',
    name: 'Leadership & Management Skills',
    description: 'If applicable to role',
  },
]

/** Database rating columns in the same order as PDR_PERFORMANCE_FACTORS. */
export const PDR_QUALITY_FIELDS = PDR_PERFORMANCE_FACTORS.map((factor) => factor.field)

/** Rating label for the 1-7 scale. */
export function getRatingLabel(rating: number | string | null | undefined): string {
  const value = Number(rating)
  if (!value) return ''
  const labels: Record<number, string> = {
    7: 'Outstanding',
    6: 'Excellent',
    5: 'Very Good',
    4: 'Good',
    3: 'Satisfactory',
    2: 'Needs Improvement',
    1: 'Unsatisfactory',
  }
  return labels[Math.round(value)] || ''
}

/** Color class used for rating selects/badges on the details page. */
export function getRatingClass(rating: number | string): string {
  const value = Number(rating)
  if (!value) return ''
  if (value >= 6)
    return 'bg-green-50/60 dark:bg-green-950/30 text-green-700 dark:text-green-400 border-green-300 dark:border-green-800'
  if (value >= 4)
    return 'bg-yellow-50/60 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-800'
  return 'bg-red-50/60 dark:bg-red-950/30 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800'
}

export interface PdrSectionRatingInput {
  employeeRating: number | string
  managerRating: number | string
}

export interface PdrSectionScores {
  maxScore: number
  hasManagerRatings: boolean
  employeeTotalScore: number
  employeePercentage: number
  employeeWeightedScore: number
  managerTotalScore: number
  managerPercentage: number
  managerWeightedScore: number
  combinedPercentage: number
  combinedWeightedScore: number
}

/**
 * Section scoring engine shared by Part 1 (weight 30) and Part 2 (weight 70).
 * Unfilled ratings are empty strings / null / undefined; a stored 0 in
 * Part 2 counts as unfilled because the details page loads it back as empty.
 */
export function calculateSectionScores(
  items: PdrSectionRatingInput[],
  weight: number,
  options: { zeroMeansUnfilled?: boolean } = {},
): PdrSectionScores {
  const zeroMeansUnfilled = options.zeroMeansUnfilled ?? true
  const normalize = (value: number | string): number | null => {
    if (value === '' || value === null || value === undefined) return null
    const num = Number(value)
    if (Number.isNaN(num)) return null
    if (zeroMeansUnfilled && num === 0) return null
    return num
  }

  const maxScore = items.length * PDR_RATING_MAX

  const employeeTotalScore = items.reduce(
    (sum, item) => sum + (Number(item.employeeRating) || 0),
    0,
  )

  const hasManagerRatings = items.some((item) => {
    if (!zeroMeansUnfilled) {
      return item.managerRating !== '' && item.managerRating !== null && item.managerRating !== undefined
    }
    return normalize(item.managerRating) !== null
  })

  const managerTotalScore = items.reduce(
    (sum, item) => sum + (Number(item.managerRating) || 0),
    0,
  )

  const employeePercentage = maxScore > 0 ? (employeeTotalScore / maxScore) * 100 : 0
  const employeeWeightedScore = maxScore > 0 ? (employeeTotalScore / maxScore) * weight : 0
  const managerPercentage = maxScore > 0 ? (managerTotalScore / maxScore) * 100 : 0
  const managerWeightedScore = maxScore > 0 ? (managerTotalScore / maxScore) * weight : 0

  const combinedPercentage =
    hasManagerRatings && maxScore > 0
      ? ((employeeTotalScore + managerTotalScore) / (maxScore * 2)) * 100
      : 0
  const combinedWeightedScore = hasManagerRatings ? (combinedPercentage / 100) * weight : 0

  return {
    maxScore,
    hasManagerRatings,
    employeeTotalScore,
    employeePercentage,
    employeeWeightedScore,
    managerTotalScore,
    managerPercentage,
    managerWeightedScore,
    combinedPercentage,
    combinedWeightedScore,
  }
}

/**
 * Part 1 — Personal Qualities. A persisted manager record counts as
 * "manager rated" even when a stored value is 0 (matches details page).
 */
export function calculateQualitySectionScores(
  ratings: { employeeRating: number | string; managerRating: number | string }[],
): PdrSectionScores {
  return calculateSectionScores(ratings, PDR_PART1_WEIGHT, { zeroMeansUnfilled: false })
}

/** Part 2 — Goals & Tasks. A 0 rating loads back as "not rated". */
export function calculateGoalsSectionScores(
  goals: { employeeRating: number | string; managerRating: number | string }[],
): PdrSectionScores {
  return calculateSectionScores(goals, PDR_PART2_WEIGHT, { zeroMeansUnfilled: true })
}

export interface PdrPerformanceBand {
  label: string
  range: string
}

/** Performance bands shown on the PDR details page (RatingScaleDialog). */
export function getPerformanceBand(score: number): PdrPerformanceBand {
  if (score >= 90) return { label: 'Outstanding', range: '90 - 100' }
  if (score >= 75) return { label: 'Excellent', range: '75 - 89.99' }
  if (score >= 60) return { label: 'Very Good', range: '60 - 74.99' }
  if (score >= 50) return { label: 'Good', range: '50 - 59.99' }
  if (score >= 40) return { label: 'Satisfactory', range: '40 - 49.99' }
  if (score >= 25) return { label: 'Needs Improvement', range: '25 - 39.99' }
  return { label: 'Unsatisfactory', range: 'Below 25' }
}

/** Performance label for an overall score (PDRSummaryCard.getPerformanceRating). */
export function getPerformanceRating(score: number): string {
  return getPerformanceBand(score).label
}

/** Progress bar gradient for an overall score (PDRSummaryCard.getProgressBarClass). */
export function getProgressBarClass(score: number): string {
  if (score >= 90) return 'bg-gradient-to-r from-emerald-500 to-green-600'
  if (score >= 75) return 'bg-gradient-to-r from-green-500 to-lime-600'
  if (score >= 60) return 'bg-gradient-to-r from-lime-500 to-yellow-500'
  if (score >= 50) return 'bg-gradient-to-r from-yellow-500 to-amber-500'
  if (score >= 40) return 'bg-gradient-to-r from-amber-500 to-orange-500'
  if (score >= 25) return 'bg-gradient-to-r from-orange-500 to-red-500'
  return 'bg-gradient-to-r from-red-600 to-rose-700'
}
