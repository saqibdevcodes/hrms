import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'

export interface PerformanceStats {
  excellent: number
  good: number
  needsImprovement: number
  avgRating: number
}

export interface PerformanceReview {
  id: number
  employeeName: string
  position: string
  reviewPeriod: string
  rating: number
  goalsMet: number
  totalGoals: number
  manager: string
  status: 'Completed' | 'In Progress' | 'Draft' | 'Overdue'
  feedback?: string
  dateCreated?: string
  dateCompleted?: string
}

export const usePerformanceStore = defineStore('performance', () => {
  const performanceReviews = ref<PerformanceReview[]>([
    {
      id: 1,
      employeeName: 'John Doe',
      position: 'Senior Developer',
      reviewPeriod: 'Q4 2023',
      rating: 5,
      goalsMet: 8,
      totalGoals: 10,
      manager: 'Sarah Wilson',
      status: 'Completed',
      feedback: 'Excellent performance, consistently delivers high-quality work.',
      dateCreated: '2023-10-01',
      dateCompleted: '2023-12-15',
    },
    {
      id: 2,
      employeeName: 'Jane Smith',
      position: 'UI/UX Designer',
      reviewPeriod: 'Q4 2023',
      rating: 4,
      goalsMet: 7,
      totalGoals: 8,
      manager: 'Michael Brown',
      status: 'Completed',
      feedback: 'Great design skills, good collaboration with team.',
      dateCreated: '2023-10-01',
      dateCompleted: '2023-12-10',
    },
    {
      id: 3,
      employeeName: 'Emily Johnson',
      position: 'Sales Manager',
      reviewPeriod: 'Q4 2023',
      rating: 5,
      goalsMet: 10,
      totalGoals: 10,
      manager: 'David Lee',
      status: 'Completed',
      feedback: 'Outstanding leadership and sales performance.',
      dateCreated: '2023-10-01',
      dateCompleted: '2023-12-20',
    },
    {
      id: 4,
      employeeName: 'Michael Brown',
      position: 'Marketing Specialist',
      reviewPeriod: 'Q1 2024',
      rating: 3,
      goalsMet: 5,
      totalGoals: 8,
      manager: 'Sarah Wilson',
      status: 'In Progress',
      feedback: 'Good progress, needs improvement in campaign execution.',
      dateCreated: '2024-01-01',
    },
    {
      id: 5,
      employeeName: 'Sarah Wilson',
      position: 'HR Manager',
      reviewPeriod: 'Q4 2023',
      rating: 4,
      goalsMet: 9,
      totalGoals: 10,
      manager: 'David Lee',
      status: 'Completed',
      feedback: 'Excellent HR leadership and team management.',
      dateCreated: '2023-10-01',
      dateCompleted: '2023-12-18',
    },
    {
      id: 6,
      employeeName: 'David Lee',
      position: 'Product Manager',
      reviewPeriod: 'Q1 2024',
      rating: 0,
      goalsMet: 0,
      totalGoals: 8,
      manager: 'Emily Johnson',
      status: 'Draft',
      dateCreated: '2024-01-01',
    },
    {
      id: 7,
      employeeName: 'Alex Chen',
      position: 'Junior Developer',
      reviewPeriod: 'Q4 2023',
      rating: 3,
      goalsMet: 6,
      totalGoals: 10,
      manager: 'John Doe',
      status: 'Completed',
      feedback: 'Good potential, needs more mentoring and practice.',
      dateCreated: '2023-10-01',
      dateCompleted: '2023-12-12',
    },
    {
      id: 8,
      employeeName: 'Lisa Wong',
      position: 'Data Analyst',
      reviewPeriod: 'Q1 2024',
      rating: 4,
      goalsMet: 7,
      totalGoals: 9,
      manager: 'Sarah Wilson',
      status: 'In Progress',
      feedback: 'Strong analytical skills, good attention to detail.',
      dateCreated: '2024-01-01',
    },
  ])

  const stats = computed<PerformanceStats>(() => {
    const completedReviews = performanceReviews.value.filter((r) => r.status === 'Completed')
    const excellent = completedReviews.filter((r) => r.rating >= 5).length
    const good = completedReviews.filter((r) => r.rating >= 4 && r.rating < 5).length
    const needsImprovement = completedReviews.filter((r) => r.rating < 4 && r.rating > 0).length

    const avgRating =
      completedReviews.length > 0
        ? parseFloat(
            (
              completedReviews.reduce((sum, r) => sum + r.rating, 0) / completedReviews.length
            ).toFixed(1),
          )
        : 0

    return {
      excellent,
      good,
      needsImprovement,
      avgRating,
    }
  })

  const getStatusClass = (status: PerformanceReview['status']): string => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
      case 'Draft':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
      case 'Overdue':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
    }
  }

  const completeReview = (id: number, rating: number, feedback: string) => {
    const review = performanceReviews.value.find((r) => r.id === id)
    if (review) {
      review.status = 'Completed'
      review.rating = rating
      review.feedback = feedback
      review.dateCompleted = new Date().toISOString().split('T')[0]
    }
  }

  const updateReviewProgress = (id: number, goalsMet: number, feedback?: string) => {
    const review = performanceReviews.value.find((r) => r.id === id)
    if (review) {
      review.goalsMet = goalsMet
      if (feedback) review.feedback = feedback
      if (review.status === 'Draft') review.status = 'In Progress'
    }
  }

  const createReview = (reviewData: Omit<PerformanceReview, 'id' | 'status' | 'dateCreated'>) => {
    const newReview: PerformanceReview = {
      ...reviewData,
      id: Math.max(...performanceReviews.value.map((r) => r.id)) + 1,
      status: 'Draft',
      dateCreated: new Date().toISOString().split('T')[0],
    }
    performanceReviews.value.push(newReview)
  }

  const getEmployeeReviews = (employeeName: string) => {
    return performanceReviews.value.filter((r) => r.employeeName === employeeName)
  }

  return {
    performanceReviews,
    stats,
    getStatusClass,
    completeReview,
    updateReviewProgress,
    createReview,
    getEmployeeReviews,
  }
})
