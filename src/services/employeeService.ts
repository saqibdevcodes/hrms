import api from '../utils/axios'

export interface Employee {
  id: string
  employeeId: string | null
  firstName: string
  lastName: string
  email: string
  role: 'ADMIN' | 'HR' | 'MANAGER' | 'EMPLOYEE'
  status: 'ACTIVE' | 'INACTIVE'
  isActive: boolean
  position: string
  departmentEntity?: {
    id: string
    name: string
    description?: string
  }
  designation?: {
    id: string
    name: string
    description?: string
  }
  employmentType?: {
    id: string
    name: string
    description?: string
  }
  emergencyDetail?: unknown
  companyMemberships?: Array<{
    companyId: string
    company: {
      id: string
      name: string
      isDefault: boolean
      isActive: boolean
    }
  }>
  createdAt: string
  updatedAt: string
}

export interface Department {
  id: string
  name: string
  description?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count: {
    users: number
  }
  companyAssignments?: Array<{
    companyId: string
    company: { id: string; name: string; isDefault: boolean; isActive: boolean }
  }>
}

export interface DashboardStats {
  totalEmployees: number
  presentToday: number
  onLeave: number
  pendingRequests: number
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  meta?: {
    timestamp: string
  }
}

export interface EmployeeResponse {
  employees: Employee[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface DepartmentResponse {
  departments: Department[]
  pagination: {
    currentPage: number
    totalPages: number
    totalRecords: number
    limit: number
  }
}

export interface Designation {
  id: string
  name: string
  description?: string
  rank: number
  departmentId: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface EmploymentType {
  id: string
  name: string
  description?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ContractType {
  id: string
  name: string
  description?: string
  duration: number | null
  durationUnit: 'MONTH' | 'YEAR'
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Shift {
  id: string
  name: string
  startTime: string
  endTime: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface LeavePolicy {
  id: string
  name: string
  description?: string
  annualLeaves?: number
  sickLeaves?: number
  casualLeaves?: number
  maxDaysPerYear?: number
  carryForward?: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface DesignationResponse {
  designations: Designation[]
  pagination: {
    currentPage: number
    totalPages: number
    totalRecords: number
    limit: number
  }
}

export interface EmploymentTypeResponse {
  employmentTypes: EmploymentType[]
  pagination: {
    currentPage: number
    totalPages: number
    totalRecords: number
    limit: number
  }
}

export interface ContractTypeResponse {
  contractTypes: ContractType[]
  pagination: {
    currentPage: number
    totalPages: number
    totalRecords: number
    limit: number
  }
}

export interface ShiftResponse {
  shifts: Shift[]
  pagination: {
    currentPage: number
    totalPages: number
    totalRecords: number
    limit: number
  }
}

export interface LeavePolicyResponse {
  leavePolicies: LeavePolicy[]
  pagination: {
    currentPage: number
    totalPages: number
    totalRecords: number
    limit: number
  }
}

export interface EmployeeLeave {
  id: number
  userId: string
  annualLeaves: number
  sickLeaves: number
  casualLeaves: number
  leavePolicyId?: string
  datetime: string
  user: {
    id: string
    firstName: string
    lastName: string
    employeeId?: string
    department?: {
      id: string
      name: string
      description?: string
    }
  }
  leavePolicy?: LeavePolicy
}

export type LeaveType = 'ANNUAL' | 'SICK' | 'CASUAL'

export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED'

export interface LeaveRequest {
  id: string
  leaveType: LeaveType
  startDate: string
  endDate: string
  days: number
  reason: string
  status: RequestStatus
  comments?: string
  approvedByLineManager?: string
  approvedByHr?: string
  approvedAt?: string
  rejectedAt?: string
  createdAt: string
  updatedAt: string
  employeeId: string
  employee: {
    id: string
    firstName: string
    lastName: string
    employeeId?: string
    departmentEntity?: {
      id: string
      name: string
    }
    designation?: {
      id: string
      title: string
    }
  }
}

export interface LeaveRequestResponse {
  leaveRequests: LeaveRequest[]
  pagination: {
    currentPage: number
    totalPages: number
    totalRecords: number
    limit: number
  }
}

export interface LeaveRequestStats {
  pending: number
  approved: number
  rejected: number
  cancelled: number
  total: number
  onLeave: number
}

export interface CreateLeaveRequestData {
  leaveType: LeaveType
  startDate: string
  endDate: string
  reason: string
  comments?: string
}

export interface UpdateLeaveRequestData {
  leaveType?: LeaveType
  startDate?: string
  endDate?: string
  reason?: string
  comments?: string
}

export class EmployeeService {
  // Get all employees
  static async getEmployees(params?: {
    page?: number
    limit?: number
    search?: string
    department?: string
    status?: string
    sortBy?: string
    sortOrder?: string
  }): Promise<EmployeeResponse> {
    try {
      const response = await api.get<ApiResponse<EmployeeResponse>>('/employees', {
        params,
      })
      return response.data.data
    } catch (error) {
      console.error('Error fetching employees:', error)
      throw error
    }
  }

  // Get employee by ID
  static async getEmployeeById(id: string): Promise<Employee> {
    try {
      const response = await api.get<ApiResponse<Employee>>(`/employees/${id}`)
      return response.data.data
    } catch (error) {
      console.error('Error fetching employee:', error)
      throw error
    }
  }

  // Get all departments
  static async getDepartments(params?: {
    page?: number
    limit?: number
    search?: string
    isActive?: boolean
  }): Promise<DepartmentResponse> {
    try {
      const response = await api.get<ApiResponse<DepartmentResponse>>('/departments', {
        params,
      })
      return response.data.data
    } catch (error) {
      console.error('Error fetching departments:', error)
      throw error
    }
  }

  // Get dashboard statistics
  static async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await api.get<ApiResponse<{ stats: DashboardStats }>>('/dashboard')
      return response.data.data.stats
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      throw error
    }
  }

  // Get employee statistics by department
  static async getEmployeeStatsByDepartment(): Promise<
    {
      departmentName: string
      employeeCount: number
      percentage: number
      department: Department
    }[]
  > {
    try {
      // Get all employees and departments
      const [employeesData, departmentsData] = await Promise.all([
        this.getEmployees({ limit: 1000 }), // Get all employees
        this.getDepartments({ limit: 100, isActive: true }), // Get all active departments
      ])

      const employees = employeesData.employees
      const departments = departmentsData.departments

      // Calculate statistics per department
      const departmentStats = departments.map((department) => {
        const departmentEmployees = employees.filter(
          (emp) => emp.departmentEntity?.id === department.id,
        )
        const employeeCount = departmentEmployees.length
        const percentage = employees.length > 0 ? (employeeCount / employees.length) * 100 : 0

        return {
          departmentName: department.name,
          employeeCount,
          percentage: Math.round(percentage * 10) / 10, // Round to 1 decimal place
          department,
        }
      })

      // Sort by employee count descending
      return departmentStats.sort((a, b) => b.employeeCount - a.employeeCount)
    } catch (error) {
      console.error('Error calculating department statistics:', error)
      throw error
    }
  }

  // Get active vs inactive employees
  static async getEmployeeStatusStats(): Promise<{
    active: number
    inactive: number
    total: number
  }> {
    try {
      const employeesData = await this.getEmployees({ limit: 1000 })
      const employees = employeesData.employees

      const active = employees.filter((emp) => emp.status === 'ACTIVE').length
      const inactive = employees.filter((emp) => emp.status === 'INACTIVE').length

      return {
        active,
        inactive,
        total: employees.length,
      }
    } catch (error) {
      console.error('Error calculating employee status statistics:', error)
      throw error
    }
  }

  // Get all designations
  static async getDesignations(params?: {
    page?: number
    limit?: number
    search?: string
    isActive?: boolean
  }): Promise<DesignationResponse> {
    try {
      const response = await api.get<ApiResponse<DesignationResponse>>('/designations', {
        params,
      })
      return response.data.data
    } catch (error) {
      console.error('Error fetching designations:', error)
      throw error
    }
  }

  // Get all employment types
  static async getEmploymentTypes(params?: {
    page?: number
    limit?: number
    search?: string
    isActive?: boolean
  }): Promise<EmploymentTypeResponse> {
    try {
      const response = await api.get<ApiResponse<EmploymentTypeResponse>>('/employment-types', {
        params,
      })
      return response.data.data
    } catch (error) {
      console.error('Error fetching employment types:', error)
      throw error
    }
  }

  // Get all contract types
  static async getContractTypes(params?: {
    page?: number
    limit?: number
    search?: string
    isActive?: boolean
  }): Promise<ContractTypeResponse> {
    try {
      const response = await api.get<ApiResponse<ContractTypeResponse>>('/contract-types', {
        params,
      })
      return response.data.data
    } catch (error) {
      console.error('Error fetching contract types:', error)
      throw error
    }
  }

  // Get all shifts
  static async getShifts(params?: {
    page?: number
    limit?: number
    search?: string
    isActive?: boolean
  }): Promise<ShiftResponse> {
    try {
      const response = await api.get<ApiResponse<ShiftResponse>>('/shifts', {
        params,
      })
      return response.data.data
    } catch (error) {
      console.error('Error fetching shifts:', error)
      throw error
    }
  }

  // Get all leave policies
  static async getLeavePolicies(params?: {
    page?: number
    limit?: number
    search?: string
    isActive?: boolean
  }): Promise<LeavePolicyResponse> {
    try {
      const response = await api.get<ApiResponse<LeavePolicyResponse>>('/leave-policies', {
        params,
      })
      return response.data.data
    } catch (error) {
      console.error('Error fetching leave policies:', error)
      throw error
    }
  }

  // Get employee leave balance by user ID
  static async getEmployeeLeaveBalance(userId: string): Promise<EmployeeLeave> {
    try {
      const response = await api.get<ApiResponse<EmployeeLeave>>(`/employee-leaves/${userId}`)
      return response.data.data
    } catch (error) {
      console.error('Error fetching employee leave balance:', error)
      throw error
    }
  }

  // Get current user's leave balance
  static async getMyLeaveBalance(): Promise<EmployeeLeave | null> {
    try {
      // We'll need to get the current user's ID from the auth store
      // For now, we'll throw an error if user is not found
      const userInfo = await api.get<ApiResponse<{ id: string }>>('/auth/me')
      if (!userInfo.data.data?.id) {
        throw new Error('User not found')
      }

      return await this.getEmployeeLeaveBalance(userInfo.data.data.id)
    } catch (error) {
      console.error('Error fetching my leave balance:', error)
      return null
    }
  }

  // Reset leaves overall, per department, or per employee
  static async resetEmployeeLeaves(payload: {
    scope: 'ALL' | 'DEPARTMENTS' | 'EMPLOYEES' | 'COMBINED'
    departmentIds?: string[]
    userIds?: string[]
    resetMode: 'POLICY_DEFAULT' | 'CUSTOM'
    customLeaves?: {
      annualLeaves: number
      sickLeaves: number
      casualLeaves: number
    }
  }): Promise<ApiResponse<{ count: number; scope: string; resetMode: string; employees: any[] }>> {
    try {
      const response = await api.post<
        ApiResponse<{ count: number; scope: string; resetMode: string; employees: any[] }>
      >('/employee-leaves/reset', payload)
      return response.data
    } catch (error) {
      console.error('Error resetting employee leaves:', error)
      throw error
    }
  }

  // Get all leave requests
  static async getLeaveRequests(params?: {
    page?: number
    limit?: number
    search?: string
    status?: RequestStatus
    leaveType?: LeaveType
    employeeId?: string
    startDate?: string
    endDate?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
  }): Promise<LeaveRequestResponse> {
    try {
      const response = await api.get<ApiResponse<LeaveRequestResponse>>('/leave-requests', {
        params,
      })
      return response.data.data
    } catch (error) {
      console.error('Error fetching leave requests:', error)
      throw error
    }
  }

  // Get leave request by ID
  static async getLeaveRequestById(id: string): Promise<LeaveRequest> {
    try {
      const response = await api.get<ApiResponse<LeaveRequest>>(`/leave-requests/${id}`)
      return response.data.data
    } catch (error) {
      console.error('Error fetching leave request:', error)
      throw error
    }
  }

  // Create leave request
  static async createLeaveRequest(data: CreateLeaveRequestData): Promise<LeaveRequest> {
    try {
      const response = await api.post<ApiResponse<LeaveRequest>>('/leave-requests', data)
      return response.data.data
    } catch (error) {
      console.error('Error creating leave request:', error)
      throw error
    }
  }

  // Update leave request
  static async updateLeaveRequest(id: string, data: UpdateLeaveRequestData): Promise<LeaveRequest> {
    try {
      const response = await api.put<ApiResponse<LeaveRequest>>(`/leave-requests/${id}`, data)
      return response.data.data
    } catch (error) {
      console.error('Error updating leave request:', error)
      throw error
    }
  }

  // Delete leave request
  static async deleteLeaveRequest(id: string): Promise<void> {
    try {
      await api.delete(`/leave-requests/${id}`)
    } catch (error) {
      console.error('Error deleting leave request:', error)
      throw error
    }
  }

  // Approve leave request (HR/Admin only)
  static async approveLeaveRequest(id: string, comments?: string): Promise<LeaveRequest> {
    try {
      const response = await api.post<ApiResponse<LeaveRequest>>(`/leave-requests/${id}/approve`, {
        comments,
      })
      return response.data.data
    } catch (error) {
      console.error('Error approving leave request:', error)
      throw error
    }
  }

  // Reject leave request (HR/Admin only)
  static async rejectLeaveRequest(id: string, comments?: string): Promise<LeaveRequest> {
    try {
      const response = await api.post<ApiResponse<LeaveRequest>>(`/leave-requests/${id}/reject`, {
        comments,
      })
      return response.data.data
    } catch (error) {
      console.error('Error rejecting leave request:', error)
      throw error
    }
  }

  // Get leave request statistics
  static async getLeaveRequestStats(params?: {
    employeeId?: string
    startDate?: string
    endDate?: string
  }): Promise<LeaveRequestStats> {
    try {
      const response = await api.get<ApiResponse<LeaveRequestStats>>('/leave-requests/stats', {
        params,
      })
      return response.data.data
    } catch (error) {
      console.error('Error fetching leave request stats:', error)
      throw error
    }
  }

  // Get employee status statistics
  static async getEmployeeStatus(id?: string) {
    try {
      const response = await api.get(`/employees/employeeStatus/${id || ''}`)
      return response.data.data
    } catch (error) {
      console.error('Error fetching employee status:', error)
      throw error
    }
  }
}
