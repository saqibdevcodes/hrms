import api from '../utils/axios'

export interface ZKTecoDevice {
  id: string
  name: string
  ip: string
  port: number
  password?: string
  serialNumber?: string
  model?: string
  isActive: boolean
  status?: 'online' | 'offline'
  lastSeen?: string
  info?: Record<string, unknown>
}

export interface AttendanceData {
  id: string
  date: string
  checkIn: string | null
  checkOut: string | null
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY' | 'WORK_FROM_HOME'
  notes?: string
  employee: {
    id: string
    employeeId: string
    name: string
    email: string
  }
  createdAt: string
  updatedAt: string
}

export interface AttendanceStats {
  total: number
  present: number
  absent: number
  late: number
  halfDay: number
  workFromHome: number
  presentPercentage: string
  absentPercentage: string
  totalEmployees: number
  totalAttendanceRecords: number
  todaysAttendance: number
}

export interface AttendanceDayDetail {
  id?: string
  date: string
  checkIn: string | null
  checkOut: string | null
  status: string
  workingHours: string | null
  lateMinutes: number
  earlyOutMinutes: number
  checkInStatus: string | null
  checkOutStatus: string | null
  reason: string | null
  needsReason: boolean
  hasRecord: boolean
}

export interface EmployeeDashboardStats {
  today: AttendanceDayDetail
  selectedDate: AttendanceDayDetail | null
  month: {
    label: string
    year: number
    month: number
    present: number
    late: number
    absent: number
    earlyOut: number
    halfDay: number
    missingReasons: number
    hoursLogged: number
    totalRecords: number
  }
  leaves: {
    pendingRequests: number
  }
  shift: {
    id: string
    name: string
    startTime: string
    endTime: string
    breakTime: number | null
  } | null
}
export interface DepartmentOption {
  id: string
  name: string
}
export interface PaginatedResponse<T> {
  records: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
    totalRecords: number
    currentPage: number
  }
  departments?: DepartmentOption[]
}

class ZKTecoService {
  private baseURL = '/zkteco'

  // Device Management
  async getDevices(): Promise<{ devices: ZKTecoDevice[]; total: number }> {
    const response = await api.get(`${this.baseURL}/devices`)
    return response.data.data
  }

  async getDeviceStatus(deviceId: string): Promise<ZKTecoDevice> {
    const response = await api.get(`${this.baseURL}/devices/${deviceId}/status`)
    return response.data.data
  }

  async getDeviceInfo(deviceId: string): Promise<Record<string, unknown>> {
    const response = await api.get(`${this.baseURL}/devices/${deviceId}/info`)
    return response.data.data
  }

  async addDevice(
    device: Omit<ZKTecoDevice, 'isActive' | 'status' | 'lastSeen' | 'info'>,
  ): Promise<ZKTecoDevice> {
    const response = await api.post(`${this.baseURL}/devices`, device)
    return response.data.data
  }

  async removeDevice(deviceId: string): Promise<void> {
    await api.delete(`${this.baseURL}/devices/${deviceId}`)
  }

  // Employee Management
  async uploadEmployeeToDevice(data: {
    deviceId: string
    employeeId: string
    cardNumber?: string
  }): Promise<{ success: boolean; message: string }> {
    const response = await api.post(`${this.baseURL}/devices/upload-employee`, data)
    return response.data.data
  }

  async uploadAllEmployeesToDevice(
    deviceId: string,
  ): Promise<{ success: boolean; message: string; uploaded: number }> {
    const response = await api.post(`${this.baseURL}/devices/upload-all-employees`, {
      deviceId,
    })
    return response.data.data
  }

  // Attendance Data
  async syncAttendanceData(data?: {
    startDate?: string
    endDate?: string
    deviceId?: string
  }): Promise<{ success: boolean; message: string; synced: number }> {
    const response = await api.post(`${this.baseURL}/attendance/sync`, data || {})
    return response.data.data
  }

  async getAttendanceData(params?: {
    deviceId?: string
    startDate?: string
    endDate?: string
    allTime?: boolean
    employeeId?: string
    companyId?: string
    page?: number
    limit?: number
    forceFetch?: boolean

    // ✅ New filters
    search?: string
    departmentId?: string
    arrivalStatus?: string
    scope?: string
  }): Promise<PaginatedResponse<AttendanceData>> {
    console.log('🔗 ZKTeco Service - Fetching attendance with params:', params)

    const paramsWithCacheBust = {
      deviceId: params?.deviceId || undefined,
      startDate: params?.startDate || undefined,
      endDate: params?.endDate || undefined,
      allTime: params?.allTime || undefined,
      employeeId: params?.employeeId || undefined,
      companyId: params?.companyId || undefined,
      page: params?.page || undefined,
      limit: params?.limit || undefined,
      forceFetch: params?.forceFetch || undefined,

      // ✅ Send new filters to backend
      search: params?.search || undefined,
      departmentId: params?.departmentId || undefined,
      arrivalStatus: params?.arrivalStatus || undefined,
      scope: params?.scope || undefined,

      _t: Date.now(),
    }

    const response = await api.get(`${this.baseURL}/attendance/data`, {
      params: paramsWithCacheBust,
    })

    console.log('✅ ZKTeco Service - Response received:', {
      recordCount: response.data.data.records.length,
      pagination: response.data.data.pagination,
    })

    return response.data.data
  }

  async getEmployeeDashboardStats(params?: { date?: string }): Promise<EmployeeDashboardStats> {
    const response = await api.get(`${this.baseURL}/attendance/emp-dashboard`, {
      params: { ...params, _t: Date.now() },
    })
    return response.data.data
  }

  async getAttendanceStats(params?: {
    startDate?: string
    endDate?: string
    departmentId?: string
    companyId?: string
  }): Promise<AttendanceStats> {
    // Add cache-busting timestamp to ensure fresh stats
    // Server already sends no-cache headers
    const paramsWithCacheBust = {
      ...params,
      _t: Date.now(),
    }

    const response = await api.get(`${this.baseURL}/attendance/stats`, {
      params: paramsWithCacheBust,
    })
    return response.data.data
  }

  // Fetch all attendance records directly from ZKTeco machine
  async fetchAllAttendanceFromMachine(
    deviceId: string,
    params?: {
      startDate?: string
      endDate?: string
      filter?: string
    },
  ): Promise<{
    deviceId: string
    totalRecords: number
    records: any[]
    fetchedAt: string
    note?: string
  }> {
    const response = await api.get(`${this.baseURL}/attendance/fetch-all-from-machine`, {
      params: { deviceId, ...params },
    })
    return response.data.data
  }

  // Get all ZKTeco raw attendance records from database
  async getAllZKTecoRecords(params?: {
    page?: number
    limit?: number
    employeeId?: string
    deviceId?: string
    checkType?: string
    startDate?: string
    endDate?: string
  }): Promise<PaginatedResponse<any>> {
    const response = await api.get(`${this.baseURL}/attendance/zkteco-records`, {
      params,
    })
    return response.data.data
  }

  // Get unmarked attendance report
  async getUnmarkedAttendance(params?: {
    startDate?: string
    endDate?: string
    allTime?: boolean
    date?: string
    companyId?: string
    departmentId?: string
    search?: string
    page?: number
    limit?: number
    scope?: string
    employeeId?: string
  }): Promise<{
    success: boolean
    summary: {
      date: string
      totalActiveEmployees: number
      markedCount: number
      unmarkedCount: number
      onLeaveCount: number
      unmarkedPercentage: number
    }
    pagination: {
      total: number
      page: number
      limit: number
      totalPages: number
    }
    data: any[]
  }> {
    const response = await api.get(`${this.baseURL}/attendance/unmarked`, { params })
    return response.data
  }

  // Send email reminders to unmarked employees
  async sendUnmarkedAttendanceReminders(data: {
    date?: string
    employeeIds?: string[]
    companyId?: string
  }): Promise<{ success: boolean; message: string; sentCount: number }> {
    const response = await api.post(`${this.baseURL}/attendance/send-unmarked-reminders`, data)
    return response.data
  }

  // Device Operations
  async clearDeviceAttendance(deviceId: string): Promise<void> {
    await api.post(`${this.baseURL}/devices/clear-attendance`, { deviceId })
  }

  // Manager Team Overview
  async getManagerTeamOverview(): Promise<{
    teamStats: {
      totalMembers: number
      present: number
      late: number
      absent: number
      onLeave: number
      pendingApprovals: number
    }
    subordinates: Array<{
      id: string
      name: string
      employeeId: string
      email: string
      department: string
      position: string
      status: string
      checkIn: string | null
      checkOut: string | null
      reason: string | null
    }>
    pendingLeaves: any[]
    pendingRegularisations: any[]
  }> {
    const response = await api.get(`${this.baseURL}/attendance/manager-team`, {
      params: { _t: Date.now() },
    })
    return response.data.data
  }

  // Monthly Attendance Policy Allowances & Deductions
  async getMonthlyAllowances(
    employeeId = 'me',
    month?: string,
  ): Promise<{
    month: string
    policy: {
      gracePeriodMinutes: number
      monthlyLateArrivalsAllowed: number
      lateArrivalThresholdMinutes: number
      monthlyEarlyOutAllowed: number
      earlyOutThresholdMinutes: number
      lateExceededDeduction: string
      earlyOutExceededDeduction: string
    }
    late: {
      total: number
      withinThreshold: number
      allowed: number
      used: number
      remaining: number
      exceeded: number
      deductionType: string
    }
    earlyOut: {
      total: number
      withinThreshold: number
      allowed: number
      used: number
      remaining: number
      exceeded: number
      deductionType: string
    }
    absentCount: number
    missingPunchCount: number
  }> {
    const params: Record<string, string | number> = { _t: Date.now() }
    if (month) params.month = month
    const response = await api.get(
      `/attendance-policy/monthly-allowances/${employeeId}`,
      { params },
    )
    return response.data.data
  }

  // SuperAdmin: Edit attendance record directly
  async superAdminEditAttendance(payload: {
    id?: string
    employeeId?: string
    date?: string
    checkInTime?: string | null
    checkOutTime?: string | null
    status?: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY' | 'WORK_FROM_HOME'
    notes?: string
    reason?: string | null
    totalHours?: number | string
  }): Promise<any> {
    const response = await api.put(`${this.baseURL}/attendance/superadmin-edit`, payload)
    return response.data
  }
}

export const zktecoService = new ZKTecoService()
export default zktecoService

