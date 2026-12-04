import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { EmployeeService } from '../services/employeeService'
import type {
  DashboardStats,
  Employee,
  Department,
  Designation,
  EmploymentType,
  ContractType,
  Shift,
  LeavePolicy,
  LeaveRequest,
} from '../services/employeeService'
import { useAuthStore } from './authStore'

export interface DashboardData {
  employees: Employee[]
  departments: Department[]
  dashboardStats: DashboardStats
  departmentStats: {
    departmentName: string
    employeeCount: number
    percentage: number
    department: Department
  }[]
  recentEmployees: Employee[]
  recentLeaveRequests: LeaveRequest[]
}

export const useDashboardStore = defineStore('dashboard', () => {
  // State
  const loading = ref(false)
  const error = ref<string | null>(null)
  const lastFetched = ref<Date | null>(null)

  // Data
  const employees = ref<Employee[]>([])
  const departments = ref<Department[]>([])
  const designations = ref<Designation[]>([])
  const employmentTypes = ref<EmploymentType[]>([])
  const contractTypes = ref<ContractType[]>([])
  const shifts = ref<Shift[]>([])
  const leavePolicies = ref<LeavePolicy[]>([])
  const dashboardStats = ref<DashboardStats>({
    totalEmployees: 0,
    presentToday: 0,
    onLeave: 0,
    pendingRequests: 0,
  })
  const recentEmployees = ref<Employee[]>([])
  const recentLeaveRequests = ref<LeaveRequest[]>([])

  // Computed values
  const employeeStatusStats = computed(() => {
    const active = employees.value.filter((emp) => emp.status === 'ACTIVE').length
    const inactive = employees.value.filter((emp) => emp.status === 'INACTIVE').length
    return {
      active,
      inactive,
      total: employees.value.length,
    }
  })

  const employeeStatus = ref({})

  const departmentStats = computed(() => {
    if (departments.value.length === 0 || employees.value.length === 0) {
      return []
    }

    const stats = departments.value.map((department) => {
      const departmentEmployees = employees.value.filter(
        (emp) => emp.departmentEntity?.id === department.id,
      )
      const employeeCount = departmentEmployees.length
      const percentage =
        employees.value.length > 0 ? (employeeCount / employees.value.length) * 100 : 0

      return {
        departmentName: department.name,
        employeeCount,
        percentage: Math.round(percentage * 10) / 10,
        department,
      }
    })

    // Sort by employee count descending
    return stats.sort((a, b) => b.employeeCount - a.employeeCount)
  })

  const activeEmployeeCount = computed(() => employeeStatusStats.value.active)
  const totalEmployeeCount = computed(() => employeeStatusStats.value.total)
  const departmentCount = computed(() => departments.value.length)
  const designationCount = computed(() => designations.value.length)
  const employmentTypeCount = computed(() => employmentTypes.value.length)
  const contractTypeCount = computed(() => contractTypes.value.length)
  const shiftCount = computed(() => shifts.value.length)
  const leavePolicyCount = computed(() => leavePolicies.value.length)

  // Check if data needs refresh (cache for 5 minutes)
  const needsRefresh = computed(() => {
    if (!lastFetched.value) return true
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
    return lastFetched.value < fiveMinutesAgo
  })

  // Actions
  const fetchDashboardData = async (force = false) => {
    // Skip if data is fresh and not forced
    if (!force && !needsRefresh.value && employees.value.length > 0) {
      return
    }

    if (loading.value) {
      // If already loading, wait for it to complete
      return new Promise((resolve) => {
        const checkLoading = () => {
          if (!loading.value) {
            resolve(undefined)
          } else {
            setTimeout(checkLoading, 100)
          }
        }
        checkLoading()
      })
    }

    try {
      loading.value = true
      error.value = null

      // Fetch all data in parallel
      const [
        employeesData,
        departmentsData,
        statsData,
        designationsData,
        employmentTypesData,
        contractTypesData,
        shiftsData,
        leavePoliciesData,
        recentEmployeesData,
        recentLeaveRequestsData,
      ] = await Promise.all([
        EmployeeService.getEmployees({ limit: 1000 }),
        EmployeeService.getDepartments({ limit: 100, isActive: true }),
        EmployeeService.getDashboardStats(),
        EmployeeService.getDesignations({ limit: 100, isActive: true }),
        EmployeeService.getEmploymentTypes({ limit: 100, isActive: true }),
        EmployeeService.getContractTypes({ limit: 100, isActive: true }),
        EmployeeService.getShifts({ limit: 100, isActive: true }),
        EmployeeService.getLeavePolicies({ limit: 100, isActive: true }),
        EmployeeService.getEmployees({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
        EmployeeService.getLeaveRequests({ limit: 5, sortOrder: 'desc' }),
      ])

      // Update state
      employees.value = employeesData.employees
      departments.value = departmentsData.departments
      designations.value = designationsData.designations
      employmentTypes.value = employmentTypesData.employmentTypes
      contractTypes.value = contractTypesData.contractTypes
      shifts.value = shiftsData.shifts
      leavePolicies.value = leavePoliciesData.leavePolicies
      dashboardStats.value = statsData
      recentEmployees.value = recentEmployeesData.employees
      recentLeaveRequests.value = recentLeaveRequestsData.leaveRequests
      lastFetched.value = new Date()
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      error.value = err instanceof Error ? err.message : 'Failed to fetch dashboard data'

      // Set fallback data if no data exists
      if (employees.value.length === 0) {
        setFallbackData()
      }
    } finally {
      loading.value = false
    }
  }

  const setFallbackData = () => {
    employees.value = []
    recentEmployees.value = []
    recentLeaveRequests.value = []
    departments.value = [
      {
        id: '1',
        name: 'Engineering',
        description: 'Software & DevOps',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _count: { users: 45 },
      },
      {
        id: '2',
        name: 'Sales',
        description: 'Client Relations',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _count: { users: 28 },
      },
      {
        id: '3',
        name: 'Marketing',
        description: 'Digital & Content',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _count: { users: 18 },
      },
    ]
    designations.value = []
    employmentTypes.value = []
    contractTypes.value = []
    shifts.value = []
    leavePolicies.value = []
    dashboardStats.value = {
      totalEmployees: 156,
      presentToday: 142,
      onLeave: 8,
      pendingRequests: 12,
    }
  }

  const refreshData = () => fetchDashboardData(true)

  const clearCache = () => {
    employees.value = []
    departments.value = []
    designations.value = []
    employmentTypes.value = []
    contractTypes.value = []
    shifts.value = []
    leavePolicies.value = []
    dashboardStats.value = {
      totalEmployees: 0,
      presentToday: 0,
      onLeave: 0,
      pendingRequests: 0,
    }
    lastFetched.value = null
  }

  const fetchEmployeeStatus = async () => {
    try {
      loading.value = true
      error.value = null
      const res = await EmployeeService.getEmployeeStatus(useAuthStore().currentUser?.id || '')
      employeeStatus.value = res.data
    } catch (err) {
      console.error('Error fetching employee status:', err)
      error.value = err instanceof Error ? err.message : 'Failed to fetch employee status'
    } finally {
      loading.value = false
    }
  }

  return {
    // State
    loading,
    error,
    lastFetched,

    // Data
    employees,
    departments,
    designations,
    employmentTypes,
    contractTypes,
    shifts,
    leavePolicies,
    dashboardStats,
    recentEmployees,
    recentLeaveRequests,

    // Computed
    employeeStatusStats,
    departmentStats,
    activeEmployeeCount,
    totalEmployeeCount,
    departmentCount,
    designationCount,
    employmentTypeCount,
    contractTypeCount,
    shiftCount,
    leavePolicyCount,
    needsRefresh,

    // Actions
    fetchDashboardData,
    refreshData,
    clearCache,
    fetchEmployeeStatus,
  }
})
