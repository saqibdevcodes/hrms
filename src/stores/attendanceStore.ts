import { defineStore, acceptHMRUpdate } from 'pinia'
import zktecoService, { type AttendanceData, type AttendanceStats } from '../services/zktecoService'
import { io, type Socket } from 'socket.io-client'
import { useAuthStore } from './authStore'
import api from '../utils/axios'
import Swal from 'sweetalert2'
import Cookies from 'js-cookie'

export interface AttendanceStatsSummary {
  present: number
  absent: number
  late: number
  total: number
  workFromHome: number
  halfDay: number
  todaysAttendance: number
  totalAttendanceRecords: number
  totalEmployees: number
}

export interface DailyAttendanceAnalysis {
  date: string
  total: number
  present: number
  absent: number
  late: number
  halfDay: number
  workFromHome: number
  presentPercentage: string
  absentPercentage: string
}

export interface AttendanceRecord {
  id: number
  employeeName: string
  employeeId: string
  date: string
  checkIn: string | null
  checkOut: string | null
  status: 'Present' | 'Absent' | 'Late'
  employee: {
    shift: {
      name: string
    }
  }
  workingHours: string | null
  lateMinutes: number | null
  earlyOutMinutes: number | null
  checkInStatus: string | null
  checkOutStatus: string | null
  reason?: string
}

export interface ZKTecoAttendanceRecord {
  id: string
  employeeId: string
  timestamp: string
  checkType: 'check_in' | 'check_out'
  deviceId: string
  verifyType: number
  employee?: {
    id: string
    name: string

    employeeNumber: string
  }
}
export const useAttendanceStore = defineStore('attendance', {
  state: () => ({
    stats: {
      present: 0,
      absent: 0,
      late: 0,
      total: 0,
      workFromHome: 0,
      halfDay: 0,
      todaysAttendance: 0,
      totalAttendanceRecords: 0,
      totalEmployees: 0,
    } as AttendanceStatsSummary,
    dailyAnalysis: [] as DailyAttendanceAnalysis[],
    dailyAnalysisLoading: false,
    filters: {
      page: 1,
      limit: 100,
      search: '',
      companyId: '',
      departmentId: '',
      arrivalStatus: '',
      startDate: '',
      endDate: '',
      allTime: false,
      employeeId: '',
      scope: '' as 'personal' | 'team' | 'company' | '',
    },
    paginations: {
      currentPage: 1,
    },
    pagination: true,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 20, 50, 100, 500, 1000, 5000, 10000],
    zktecoStats: null as AttendanceStats | null,
    zktecoAttendance: [] as AttendanceData[],
    loading: false,
    error: null as string | null,
    socket: null as Socket | null,
    isConnected: false,
    liveRefreshTimer: null as ReturnType<typeof setTimeout> | null,
    liveUpdates: [] as any[], // Store recent live updates for notifications
    departments: [] as Array<{ id: string; name: string }>,
    showLateReasonModal: false,
    selectedRecord: null as any,
    isEditingReason: false,
    isSubmittingReason: false,
    isSendingReminders: false,
    lateReasonForm: {
      details: '',
      reason: '',
    },
    isSyncing: false,
    isRequestingReason: false,
    attendanceRecords: [] as AttendanceRecord[],
    allAttendanceRecords: [] as AttendanceRecord[],
    zktecoRecords: [] as ZKTecoAttendanceRecord[],
    totalRecords: 0,
    uniqueUsers: 0,
    deviceCount: 0,
    selectedDepartment: '',
    unmarkedSummary: null as any,
    unmarkedList: [] as any[],
    unmarkedLoading: false,
    unmarkedSendingReminders: false,
    unmarkedFilters: {
      date: '',
      departmentId: '',
      search: '',
      page: 1,
      limit: 50,
    },
    unmarkedPagination: {
      total: 0,
      page: 1,
      limit: 50,
      totalPages: 1,
    },
    activeTab: 'all' as 'all' | 'unmarked',
  }),
  actions: {
    connectRealtimeAttendance() {
      if (this.socket?.connected) return

      const token = Cookies.get('auth_token')
      if (!token) return

      const configuredUrl =
        import.meta.env.VITE_API_BASE_URL ||
        import.meta.env.VITE_API_URL ||
        'http://localhost:3000'
      const socketUrl = configuredUrl.replace(/\/api\/v1\/?$/, '')

      this.socket = io(socketUrl, {
        auth: { token },
        transports: ['websocket', 'polling'],
      })

      this.socket.on('connect', () => {
        this.isConnected = true
      })

      this.socket.on('disconnect', () => {
        this.isConnected = false
      })

      this.socket.on('connect_error', () => {
        this.isConnected = false
      })

      this.socket.on('attendance:live_update', (attendanceUpdate: any) => {
        this.handleLiveAttendanceUpdate(attendanceUpdate)
      })

      this.socket.on('attendance:personal_update', () => {
        this.scheduleRealtimeRefresh()
      })
    },

    disconnectRealtimeAttendance() {
      if (this.liveRefreshTimer) {
        clearTimeout(this.liveRefreshTimer)
        this.liveRefreshTimer = null
      }

      this.socket?.removeAllListeners()
      this.socket?.disconnect()
      this.socket = null
      this.isConnected = false
    },

    scheduleRealtimeRefresh() {
      if (this.liveRefreshTimer) clearTimeout(this.liveRefreshTimer)

      this.liveRefreshTimer = setTimeout(async () => {
        this.liveRefreshTimer = null

        try {
          await Promise.all([
            this.fetchAttendanceRecords(),
            this.fetchUnmarkedAttendance(),
            this.fetchZKTecoStats(),
          ])
        } catch (error) {
          this.error = error instanceof Error ? error.message : 'Failed to refresh live attendance'
        }
      }, 250)
    },

    getStatusClass(status: AttendanceRecord['status']): string {
      switch (status) {
        case 'Present':
          return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
        case 'Absent':
          return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
        case 'Late':
          return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
        default:
          return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
      }
    },

    async fetchZKTecoStats(params?: {
      startDate?: string
      endDate?: string
      departmentId?: string
      companyId?: string
    }) {
      try {
        this.loading = true

        // Pakistan local date YYYY-MM-DD
        const today = new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString().split('T')[0]

        const finalParams = {
          startDate: params?.startDate ?? today,
          endDate: params?.endDate ?? today,
          departmentId: (params?.departmentId ?? this.filters.departmentId) || undefined,
          companyId: (params?.companyId ?? this.filters.companyId) || undefined,
        }

        this.zktecoStats = await zktecoService.getAttendanceStats(finalParams)

        // Update local dashboard stats only for today's data
        if (finalParams.startDate === today && finalParams.endDate === today) {
          this.stats.present = Number(this.zktecoStats.present) || 0
          this.stats.absent = Number(this.zktecoStats.absent) || 0
          this.stats.late = Number(this.zktecoStats.late) || 0
          this.stats.total = Number(this.zktecoStats.total) || 0
          this.stats.workFromHome = Number(this.zktecoStats.workFromHome) || 0
          this.stats.halfDay = Number(this.zktecoStats.halfDay) || 0
          this.stats.todaysAttendance = Number(this.zktecoStats.todaysAttendance) || 0
          this.stats.totalAttendanceRecords = Number(this.zktecoStats.totalAttendanceRecords) || 0
          this.stats.totalEmployees = Number(this.zktecoStats.totalEmployees) || 0
        }
      } catch (err) {
        this.error = err instanceof Error ? err.message : 'Failed to fetch attendance stats'
      } finally {
        this.loading = false
      }
    },

    // Fetch ZKTeco attendance data (with cache-busting for fresh data)
    async fetchZKTecoAttendance(params?: {
      deviceId?: string
      startDate?: string
      endDate?: string
      allTime?: boolean
      employeeId?: string
      companyId?: string
      page?: number
      limit?: number
      forceFetch?: boolean

      // ✅ new filters
      search?: string
      departmentId?: string
      arrivalStatus?: string
      scope?: string
    }) {
      try {
        this.loading = true
        this.error = null

        const response = await zktecoService.getAttendanceData({
          deviceId: params?.deviceId,
          startDate: params?.startDate,
          endDate: params?.endDate,
          allTime: params?.allTime,
          employeeId: params?.employeeId,
          companyId: params?.companyId,
          page: params?.page,
          limit: params?.limit,
          forceFetch: params?.forceFetch,

          search: params?.search,
          departmentId: params?.departmentId,
          arrivalStatus: params?.arrivalStatus,
          scope: params?.scope || this.filters.scope || undefined,
        })

        this.zktecoAttendance = response.records

        return response
      } catch (err) {
        this.error = err instanceof Error ? err.message : 'Failed to fetch attendance data'

        throw err
      } finally {
        this.loading = false
      }
    },

    async fetchUnmarkedAttendance(params?: { scope?: string }) {
      this.unmarkedLoading = true
      try {
        const res = await zktecoService.getUnmarkedAttendance({
          startDate: this.filters.startDate || undefined,
          endDate: this.filters.endDate || undefined,
          allTime: this.filters.allTime || undefined,
          companyId: this.filters.companyId || undefined,
          departmentId: this.filters.departmentId || undefined,
          search: this.filters.search || undefined,
          scope: params?.scope || this.filters.scope || undefined,
          limit: (params?.scope || this.filters.scope) === 'personal' ? -1 : 5000,
        })
        if (res.success) {
          this.unmarkedSummary = res.summary
          this.unmarkedList = res.data
          this.unmarkedPagination = res.pagination
        }
      } catch (err: any) {
        console.error('Failed to fetch unmarked attendance:', err)
      } finally {
        this.unmarkedLoading = false
      }
    },

    async sendUnmarkedReminders(employeeIds?: string[]) {
      const isSingle = Boolean(employeeIds && employeeIds.length > 0)
      const confirmMessage = isSingle
        ? 'Are you sure you want to send an attendance reminder email to this employee?'
        : 'Are you sure you want to send attendance reminder emails to ALL unmarked employees?'

      const result = await Swal.fire({
        title: 'Send Attendance Reminder?',
        text: confirmMessage,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Yes, Send Reminder',
        cancelButtonText: 'Cancel',
      })

      if (!result.isConfirmed) {
        return
      }

      this.unmarkedSendingReminders = true
      try {
        const res = await zktecoService.sendUnmarkedAttendanceReminders({
          date: this.unmarkedFilters.date || undefined,
          employeeIds,
          companyId: this.filters.companyId || undefined,
        })
        if (res.success) {
          Swal.fire({
            icon: 'success',
            title: 'Reminders Queued',
            text: res.message || 'Reminders queued for background dispatch.',
            timer: 3000,
          })
        }
      } catch (err: any) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.response?.data?.message || 'Failed to send reminders.',
        })
      } finally {
        this.unmarkedSendingReminders = false
      }
    },

    async syncZKTecoData(data?: { startDate?: string; endDate?: string; deviceId?: string }) {
      try {
        this.loading = true
        this.error = null
        await zktecoService.syncAttendanceData(data)
        // Refresh data after sync
        await this.fetchZKTecoStats()
        await this.fetchZKTecoAttendance()
      } catch (err) {
        this.error =
          err instanceof Error ? err.message : ('Failed to sync attendance data' as string)
        throw err
      } finally {
        this.loading = false
      }
    },

    // Fetch all attendance records directly from machine
    async fetchAllAttendanceFromMachine(
      deviceId: string,
      params?: {
        startDate?: string
        endDate?: string
        filter?: string
      },
    ) {
      this.loading = true
      this.error = null

      try {
        const response = await zktecoService.fetchAllAttendanceFromMachine(deviceId, params)

        // Transform the machine records
        if (response && response.records) {
          this.zktecoRecords = response.records.map((record: any) => ({
            id: record.id || Math.random().toString(), // Generate temp ID for display
            employeeId: record.employeeId,
            timestamp: record.timestamp,
            checkType: record.checkType,
            deviceId: record.deviceId,
            verifyType: record.verifyType,
            employee: record.employee || {
              id: record.employeeId,
              name: `Employee ${record.employeeId}`,
              employeeNumber: record.employeeId,
            }, // Default name
          }))

          // Process records into daily attendance summaries
          this.processAttendanceRecords()

          // Update stats
          this.totalRecords = response.totalRecords || 0
          this.uniqueUsers = new Set(this.zktecoRecords.map((r) => r.employeeId)).size
          this.deviceCount = new Set(this.zktecoRecords.map((r) => r.deviceId)).size
        }

        return response
      } catch (err) {
        this.error =
          err instanceof Error ? err.message : ('Failed to fetch attendance from machine' as string)
        console.error('Error fetching attendance from machine:', err)
        throw err
      } finally {
        this.loading = false
      }
    },

    // Fetch all ZKTeco records from database
    async fetchAllZKTecoRecords(params?: {
      page?: number
      limit?: number
      employeeId?: string
      deviceId?: string
      checkType?: string
      startDate?: string
      endDate?: string
    }) {
      this.loading = true
      this.error = null

      try {
        const response = await zktecoService.getAllZKTecoRecords(params)

        if (response && response.records) {
          this.zktecoRecords = response.records.map((record: any) => ({
            id: record.id,
            employeeId: record.employeeId,
            timestamp: record.timestamp,
            checkType: record.checkType,
            deviceId: record.deviceId,
            verifyType: record.verifyType,
            processed: record.processed,
            processingError: record.processingError,
            employee: record.employee,
            createdAt: record.createdAt,
            updatedAt: record.updatedAt,
          }))

          // Process records into daily attendance summaries
          this.processAttendanceRecords()

          // Update stats
          this.totalRecords = response.pagination?.total || 0
          this.uniqueUsers = new Set(this.zktecoRecords.map((r) => r.employeeId)).size
          this.deviceCount = new Set(this.zktecoRecords.map((r) => r.deviceId)).size
        }

        return response
      } catch (err) {
        this.error =
          err instanceof Error ? err.message : ('Failed to fetch ZKTeco records' as string)
        console.error('Error fetching ZKTeco records:', err)
        throw err
      } finally {
        this.loading = false
      }
    },

    // Fetch real attendance records from backend with pagination
    async fetchAttendanceRecords(params?: {
      employeeId?: string
      forceFetch?: boolean
      search?: string
      companyId?: string
      departmentId?: string
      arrivalStatus?: string
      startDate?: string
      endDate?: string
      scope?: string
    }) {
      this.loading = true
      this.error = null

      try {
        console.log('🔄 Fetching attendance records with params:', params)

        if (params?.forceFetch) {
          console.log('⚡ FORCE FETCH ENABLED - Will bypass 3-day delay and show all records')
        }

        // Combine personal records and missing days before paginating in the view.
        const personal = (params?.scope || this.filters.scope) === 'personal'
        const response = await this.fetchZKTecoAttendance({
          page: personal ? 1 : this.filters.page,
          limit: personal ? -1 : this.filters.limit,
          employeeId: params?.employeeId ?? (this.filters.employeeId || undefined),
          forceFetch: params?.forceFetch,

          search: this.filters.search,
          companyId: params?.companyId ?? this.filters.companyId,
          departmentId: this.filters.departmentId,
          arrivalStatus: this.filters.arrivalStatus,
          startDate: this.filters.startDate,
          endDate: this.filters.endDate,
          allTime: this.filters.allTime,
          scope: params?.scope || this.filters.scope || undefined,
        })

        if (response && response.records) {
          const formatLocalTime = (isoString: string | null): string | null => {
            if (!isoString) return null

            const localTimeString = isoString.replace('Z', '')
            const date = new Date(localTimeString)

            return date.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            })
          }
          this.departments = response.departments || []

          this.attendanceRecords = response.records.map((record: any) => {
            return {
              id: record.id,

              employeeName:
                record.employee?.name ||
                `${record.employee?.firstName || ''} ${record.employee?.lastName || ''}`.trim() ||
                `Employee ${record.employee?.employeeId}`,

              employeeId: record.employee?.employeeId || 'Unknown',

              departmentName:
                record.employee?.department?.name || record.employee?.departmentName || 'N/A',

              date: record.date
                ? typeof record.date === 'string' && record.date.includes('T')
                  ? record.date.split('T')[0]
                  : new Date(record.date).toISOString().split('T')[0]
                : '—',

              checkIn: formatLocalTime(record.checkIn),
              checkOut: formatLocalTime(record.checkOut),

              status: record.status || 'Present',

              // ✅ backend status for dropdown filter/table
              arrivalStatus:
                record.arrivalStatus ||
                record.overallStatus ||
                record.zktecoRecords?.[0]?.overallStatus ||
                record.checkInStatus ||
                'N/A',

              employee: record.employee,

              workingHours: record.workingHours,
              lateMinutes: record.lateMinutes,
              earlyOutMinutes: record.earlyOutMinutes,
              checkInStatus: record.checkInStatus,
              checkOutStatus: record.checkOutStatus,
              reason: record.reason,
            }
          })

          if (response.pagination) {
            this.totalRecords = response.pagination.total || response.pagination.totalRecords || 0

            if (!personal) {
              this.filters.page =
                response.pagination.currentPage || response.pagination.page || this.filters.page
              this.filters.limit = response.pagination.limit || this.filters.limit
            }
          }
        }

        return response
      } catch (err) {
        this.error = err instanceof Error ? err.message : 'Failed to fetch attendance records'

        console.error('Error fetching attendance records:', err)
        throw err
      } finally {
        this.loading = false
      }
    },

    // Process ZKTeco records into daily attendance summaries
    processAttendanceRecords() {
      const processedRecords = new Map<string, AttendanceRecord>()

      // Group records by employee and date
      this.zktecoRecords.forEach((record) => {
        // Handle both timestamp (ZKTeco records) and date (Attendance records)
        let date: string
        try {
          if (record.timestamp) {
            date = new Date(record.timestamp).toISOString().split('T')[0]
          } else {
            console.warn('Record has no valid date field:', record)
            return
          }
        } catch (error) {
          console.warn('Invalid date in record:', record, error)
          return
        }
        const key = `${record.employeeId}-${date}`

        if (record.employee) {
          if (!processedRecords.has(key)) {
            processedRecords.set(key, {
              id: Math.random(),
              employeeName: record.employee
                ? `${record.employee.name}`
                : `User ${record.employeeId}`,
              employeeId: record.employeeId,
              date: date,
              checkIn: null,
              checkOut: null,
              status: 'Absent' as const,
              employee: {
                shift: {
                  name: 'Default Shift',
                },
              },
              workingHours: null,
              lateMinutes: null,
              earlyOutMinutes: null,
              checkInStatus: null,
              checkOutStatus: null,
            })
          }

          const existing = processedRecords.get(key) as AttendanceRecord

          // Handle ZKTeco raw records (they have checkType and timestamp)
          if (record.checkType && record.timestamp) {
            const time = new Date(record.timestamp).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })

            if (record.checkType === 'check_in') {
              if (!existing.checkIn) {
                existing.checkIn = time
                existing.status = 'Present'
              }
            } else if (record.checkType === 'check_out') {
              existing.checkOut = time
              if (existing.status === 'Absent') {
                existing.status = 'Present'
              }
            }

            // Determine if late (assuming 9:00 AM is the standard time)
            if (record.checkType === 'check_in') {
              const checkInTime = new Date(record.timestamp)
              const standardTime = new Date(`${date} 09:00:00`)
              if (checkInTime > standardTime) {
                existing.status = 'Late'
              }
            }
          }
        }
      })

      // Sort records once after all processing is complete
      this.attendanceRecords = Array.from(processedRecords.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      )
    },

    handleLiveAttendanceUpdate(attendanceUpdate: any) {
      const selectedCompanyId = this.filters.companyId
      const employeeCompanies = attendanceUpdate.employee?.companies || []

      if (
        selectedCompanyId &&
        employeeCompanies.length > 0 &&
        !employeeCompanies.some((company: any) => company.id === selectedCompanyId)
      ) {
        return
      }

      this.liveUpdates.unshift({
        ...attendanceUpdate,
        timestamp: new Date().toISOString(),
      })

      // Keep only last 50 live updates
      if (this.liveUpdates.length > 50) {
        this.liveUpdates = this.liveUpdates.slice(0, 50)
      }

      // Re-read the API record instead of constructing it from the socket
      // payload so company/date/department filters and calculated statuses stay exact.
      this.scheduleRealtimeRefresh()
    },

    updateStatsFromRecords() {
      const today = new Date().toISOString().split('T')[0]
      const todayRecords = this.attendanceRecords.filter((record) => record.date === today)

      this.stats.present = todayRecords.filter((r) => r.status === 'Present').length
      this.stats.absent = todayRecords.filter((r) => r.status === 'Absent').length
      this.stats.late = todayRecords.filter((r) => r.status === 'Late').length
    },

    async refreshData() {
      try {
        await this.fetchAttendanceRecords()
        await this.fetchUnmarkedAttendance()
        this.allAttendanceRecords = [...this.attendanceRecords]
        await this.fetchZKTecoStats()
        await this.fetchDailyAnalysis()
        this.updateStatsFromRecords()
        console.log('✅ Data refreshed successfully')
      } catch (error) {
        console.error('Error refreshing data:', error)
      }
    },
    async fetchDailyAnalysis(days = 7) {
      try {
        this.dailyAnalysisLoading = true
        const dateList: string[] = []
        const today = new Date()
        const formatLocalDate = (date: Date): string => {
          const year = date.getFullYear()
          const month = String(date.getMonth() + 1).padStart(2, '0')
          const day = String(date.getDate()).padStart(2, '0')
          return `${year}-${month}-${day}`
        }

        for (let i = 0; i < days; i++) {
          const date = new Date(today)
          date.setDate(today.getDate() - i)
          dateList.push(formatLocalDate(date))
        }

        const dailyStats = await Promise.all(
          dateList.map(async (date) => {
            const stats = await zktecoService.getAttendanceStats({
              startDate: date,
              endDate: date,
              companyId: this.filters.companyId || undefined,
              departmentId: this.filters.departmentId || undefined,
            })
            return {
              date,
              present: Number(stats.present) || 0,
              absent: Number(stats.absent) || 0,
              late: Number(stats.late) || 0,
              total: Number(stats.total) || 0,
              halfDay: Number(stats.halfDay) || 0,
              workFromHome: Number(stats.workFromHome) || 0,
              presentPercentage:
                stats.total > 0
                  ? ((Number(stats.present) / Number(stats.total)) * 100).toFixed(2)
                  : '0.00',
              absentPercentage:
                stats.total > 0
                  ? ((Number(stats.absent) / Number(stats.total)) * 100).toFixed(2)
                  : '0.00',
            }
          }),
        )

        this.dailyAnalysis = dailyStats
      } catch (err) {
        this.error =
          err instanceof Error ? err.message : 'Failed to fetch daily attendance analysis'
      } finally {
        this.dailyAnalysisLoading = false
      }
    },
    // Fetch departments that have attendance records
    async fetchDepartments() {
      try {
        try {
          const deptResponse = await api.get('/departments', {
            params: {
              limit: -1,
              isActive: true,
              companyId: this.filters.companyId || undefined,
            },
          })
          if (deptResponse.data.success && deptResponse.data.data) {
            const payload = deptResponse.data.data
            const deptData = Array.isArray(payload) ? payload : payload.departments || []
            if (deptData.length > 0) {
              this.departments = [...deptData].sort((a: any, b: any) =>
                a.name.localeCompare(b.name),
              )
              return
            }
          }
        } catch (deptError) {
          // Continue to fallback
        }

        // Fallback: Extract departments from attendance records if departments endpoint fails
        try {
          const response = await api.get('/zkteco/attendance/data', {
            params: {
              page: 1,
              limit: 50,
              companyId: this.filters.companyId || undefined,
            },
          })

          if (response.data.success && response.data.data.records) {
            const uniqueDepartments = new Map<string, { id: string; name: string }>()

            response.data.data.records.forEach((record: any) => {
              // Try departmentEntity first (new structure)
              if (record.employee?.departmentEntity) {
                const dept = record.employee.departmentEntity
                if (!uniqueDepartments.has(dept.id)) {
                  uniqueDepartments.set(dept.id, {
                    id: dept.id,
                    name: dept.name,
                  })
                }
              }
              // Fallback to department string (old structure)
              else if (record.employee?.department) {
                const deptName = record.employee.department
                // Create a pseudo-id from the name
                const pseudoId = `dept_${deptName.toLowerCase().replace(/\s+/g, '_')}`
                if (!uniqueDepartments.has(pseudoId)) {
                  uniqueDepartments.set(pseudoId, {
                    id: pseudoId,
                    name: deptName,
                  })
                }
              }
            })

            this.departments = Array.from(uniqueDepartments.values()).sort((a, b) =>
              a.name.localeCompare(b.name),
            )
          }
        } catch (attendanceError) {
          console.error('Error extracting departments from attendance:', attendanceError)
        }
      } catch (error) {
        console.error('Error in fetchDepartments:', error)
      }
    },

    formatStatus(status: string) {
      if (!status) return ''
      const s = String(status).toUpperCase()
      switch (s) {
        case 'PRESENT':
        case 'ON_TIME_ARRIVAL':
        case 'ON_TIME_LEAVE':
          return 'On Time'
        case 'LATE':
          return 'Late'
        case 'ABSENT':
          return 'Absent'
        case 'HALF_DAY':
        case 'HALF_DAY_LEAVE':
          return 'Half Day Leave'
        case 'FULL_DAY_LEAVE':
          return 'Leave'
        case 'EARLY_OUT':
          return 'Early Out'
        case 'WORK_FROM_HOME':
        case 'WFH':
          return 'Work From Home'
        default:
          return status.replace(/_/g, ' ')
      }
    },

    formatStatusColor(status: string) {
      // Common Tailwind classes for standard prominent pills/badges
      const baseClasses =
        'inline-flex items-center px-2.5 py-1 text-xs font-bold rounded-md tracking-wide uppercase'

      const s = String(status || '').toUpperCase()

      switch (s) {
        case 'PRESENT':
        case 'ON_TIME_ARRIVAL':
        case 'ON_TIME_LEAVE':
          return `<span class="${baseClasses} bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
            On Time
          </span>`
        case 'LATE':
          return `<span class="${baseClasses} bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
            Late
          </span>`
        case 'ABSENT':
          return `<span class="${baseClasses} bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
            Absent
          </span>`
        case 'HALF_DAY':
        case 'HALF_DAY_LEAVE':
          return `<span class="${baseClasses} bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300">
            Half Day Leave
          </span>`
        case 'FULL_DAY_LEAVE':
          return `<span class="${baseClasses} bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300">
            Leave
          </span>`
        case 'EARLY_OUT':
          return `<span class="${baseClasses} bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
            Early Out
          </span>`
        case 'WORK_FROM_HOME':
        case 'WFH':
          return `<span class="${baseClasses} bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
            Work From Home
          </span>`
        default:
          return `<span class="${baseClasses} bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">
            ${status.replace(/_/g, ' ')}
          </span>`
      }
    },

    async exportToExcel(params?: {
      startDate?: string
      endDate?: string
      companyId?: string
      departmentIds?: string[]
      arrivalStatuses?: string[]
      search?: string
      includeSummary?: boolean
      includeReasons?: boolean
      includeZktecoLogs?: boolean
      includeWfh?: boolean
      includeUnmarked?: boolean
    }) {
      try {
        this.loading = true
        this.error = null

        const startDate = params?.startDate || this.filters.startDate
        const endDate = params?.endDate || this.filters.endDate || startDate

        const response = await api.get('/zkteco/attendance/export', {
          params: {
            startDate,
            endDate,
            companyId: params?.companyId || this.filters.companyId || undefined,

            departmentIds: params?.departmentIds?.length
              ? params.departmentIds.join(',')
              : undefined,

            arrivalStatuses: params?.arrivalStatuses?.length
              ? params.arrivalStatuses.join(',')
              : undefined,

            search: params?.search || undefined,

            includeSummary: params?.includeSummary ?? true,
            includeReasons: params?.includeReasons ?? true,
            includeZktecoLogs: params?.includeZktecoLogs ?? false,
            includeWfh: params?.includeWfh ?? true,
            includeUnmarked: params?.includeUnmarked ?? true,

            _t: Date.now(),
          },
          responseType: 'blob',

          // no frontend timeout for export
          timeout: 0,
        })

        const blob = new Blob([response.data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        })

        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')

        const contentDisposition = response.headers['content-disposition']
        const filenameMatch = contentDisposition?.match(/filename="?([^";]+)"?/)

        let filename =
          filenameMatch?.[1]?.replace(/^["']|["']$/g, '').trim() ||
          `Attendance_Report_${startDate || 'latest'}_to_${endDate || 'latest'}.xlsx`

        // Clean up any trailing quotes or invalid characters and ensure proper .xlsx extension
        filename = filename.replace(/["'*?:<>|\\]/g, '').trim()
        if (!filename.toLowerCase().endsWith('.xlsx')) {
          filename = `${filename.replace(/\.+$/, '')}.xlsx`
        }

        link.href = url
        link.download = filename
        document.body.appendChild(link)
        link.click()

        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        Swal.fire({
          title: 'Success!',
          text: 'Attendance report exported successfully.',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
        })
      } catch (error) {
        console.error('❌ Error exporting attendance report:', error)

        this.error = error instanceof Error ? error.message : 'Failed to export attendance report'

        Swal.fire({
          title: 'Export Failed',
          text: this.error,
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.loading = false
      }
    },

    // Late Reason Functions
    openLateReasonModal(record: any, mode: 'view' | 'edit' = 'view') {
      this.selectedRecord = record
      const rawReason = String(record?.reason || '').trim()

      let details = rawReason

      if (rawReason.startsWith('[Official Work]')) {
        details = rawReason.replace('[Official Work]', '').trim()
      } else if (rawReason.startsWith('Official Work:')) {
        details = rawReason.replace('Official Work:', '').trim()
      } else if (rawReason.startsWith('[Personal Work]')) {
        details = rawReason.replace('[Personal Work]', '').trim()
      } else if (rawReason.startsWith('Personal Work:')) {
        details = rawReason.replace('Personal Work:', '').trim()
      }

      this.lateReasonForm.details = details
      this.lateReasonForm.reason = details
      this.isEditingReason = mode === 'edit'
      this.showLateReasonModal = true
    },

    closeLateReasonModal() {
      this.showLateReasonModal = false
      this.selectedRecord = null
      this.lateReasonForm.details = ''
      this.lateReasonForm.reason = ''
      this.isEditingReason = false
    },

    async submitLateReason() {
      if (!this.selectedRecord) return

      const details = (this.lateReasonForm.details || '').trim()

      if (!details || details.length < 5) {
        Swal.fire({
          title: 'Reason Required',
          text: 'Please provide reason details with at least 5 characters.',
          icon: 'warning',
          confirmButtonColor: '#ef4444',
        })
        return
      }

      const fullReason = details
      this.lateReasonForm.reason = fullReason

      try {
        this.isSubmittingReason = true

        const isUnmarked =
          this.selectedRecord.isUnmarkedRecord ||
          String(this.selectedRecord.id || '').startsWith('unmarked-')

        const hasExistingReason =
          !isUnmarked &&
          this.selectedRecord.reason &&
          String(this.selectedRecord.reason).length > 0

        let response
        if (hasExistingReason) {
          // Update existing reason
          response = await api.put(`/zkteco/attendance/late-reason/${this.selectedRecord.id}`, {
            reason: fullReason,
          })
        } else {
          // Add new reason (works for both existing records and unmarked record ID)
          response = await api.post(`/zkteco/attendance/late-reason`, {
            recordId: this.selectedRecord.id,
            reason: fullReason,
          })
        }

        if (response.data.success) {
          // Update the record in the store
          const recordIndex = this.attendanceRecords.findIndex(
            (r: any) => r.id === this.selectedRecord.id,
          )
          if (recordIndex !== -1) {
            this.attendanceRecords[recordIndex].reason = fullReason
          }

          // Update in allAttendanceRecords too
          const allRecordIndex = this.allAttendanceRecords.findIndex(
            (r: any) => r.id === this.selectedRecord.id,
          )
          if (allRecordIndex !== -1) {
            this.allAttendanceRecords[allRecordIndex].reason = fullReason
          }

          // Refresh records to reflect the new attendance reason
          await Promise.allSettled([
            this.fetchAttendanceRecords(),
            this.fetchUnmarkedAttendance(),
          ])

          Swal.fire({
            title: 'Success!',
            text: hasExistingReason
              ? 'Reason updated successfully!'
              : 'Reason submitted successfully!',
            icon: 'success',
            confirmButtonColor: '#10b981',
            timer: 2000,
          })

          this.closeLateReasonModal()
        }
      } catch (error: any) {
        console.error('Error submitting late reason:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to submit reason. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isSubmittingReason = false
      }
    },

    // Send Late Reason Reminders (queued via BullMQ)
    async sendLateReasonReminders(authStore: any) {
      if (!authStore.isAdmin && !authStore.isHR) {
        Swal.fire({
          title: 'Access Denied',
          text: 'Only HR and Admin can send reminders.',
          icon: 'warning',
          confirmButtonColor: '#ef4444',
        })
        return
      }

      const today = new Date().toISOString().split('T')[0]
      const monthStart = new Date()
      monthStart.setDate(1)
      const defaultFrom = monthStart.toISOString().split('T')[0]

      const toggleDateRange = (disabled: boolean) => {
        const fromEl = document.getElementById('reminderFromDate') as HTMLInputElement | null
        const toEl = document.getElementById('reminderToDate') as HTMLInputElement | null
        if (fromEl) fromEl.disabled = disabled
        if (toEl) toEl.disabled = disabled
      }

      const result = await Swal.fire({
        title: 'Send Attendance Reminders',
        html: `
          <p class="text-sm text-gray-600 mb-4 text-left">
            Queue reminder emails for employees with pending attendance reasons (late check-in, early check-out, missing punch).
          </p>
          <label class="flex items-center gap-2 text-sm text-left mb-4 cursor-pointer">
            <input type="checkbox" id="sendAllReasons" class="rounded border-gray-300" />
            <span>Send to <strong>all</strong> pending reasons (ignore date range)</span>
          </label>
          <div id="reminderDateRange" class="text-left space-y-3">
            <div>
              <label class="block text-xs font-medium text-gray-600 mb-1">From date</label>
              <input type="date" id="reminderFromDate" value="${defaultFrom}"
                class="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-600 mb-1">To date</label>
              <input type="date" id="reminderToDate" value="${today}"
                class="w-full border border-gray-300 rounded px-3 py-2 text-sm" />
            </div>
          </div>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Queue Reminders',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#f97316',
        cancelButtonColor: '#6b7280',
        didOpen: () => {
          const sendAllEl = document.getElementById('sendAllReasons') as HTMLInputElement
          sendAllEl?.addEventListener('change', () => {
            toggleDateRange(sendAllEl.checked)
          })
        },
        preConfirm: () => {
          const sendAll = (document.getElementById('sendAllReasons') as HTMLInputElement).checked
          const fromDate = (document.getElementById('reminderFromDate') as HTMLInputElement).value
          const toDate = (document.getElementById('reminderToDate') as HTMLInputElement).value

          if (!sendAll) {
            if (!fromDate || !toDate) {
              Swal.showValidationMessage('Please select both from and to dates')
              return false
            }
            if (fromDate > toDate) {
              Swal.showValidationMessage('From date must be on or before to date')
              return false
            }
          }

          return { sendAll, fromDate, toDate }
        },
      })

      if (!result.isConfirmed || !result.value) return

      const { sendAll, fromDate, toDate } = result.value as {
        sendAll: boolean
        fromDate: string
        toDate: string
      }

      try {
        this.isSendingReminders = true

        Swal.fire({
          title: 'Queueing Reminders...',
          html: '<p>Adding reminder emails to the queue.</p>',
          icon: 'info',
          allowOutsideClick: false,
          allowEscapeKey: false,
          showConfirmButton: false,
          didOpen: () => {
            Swal.showLoading()
          },
        })

        const response = await api.post('/zkteco/attendance/late-reason-reminders', {
          sendAll,
          fromDate: sendAll ? undefined : fromDate,
          toDate: sendAll ? undefined : toDate,
          companyId: this.filters.companyId || undefined,
        })

        if (response.data.success) {
          const {
            employeesQueued,
            remindersQueued,
            records,
            sendAll: allPending,
          } = response.data.data

          if (employeesQueued === 0) {
            Swal.fire({
              title: 'No Reminders Needed',
              text: allPending
                ? 'No employees have pending attendance reasons.'
                : 'No pending reasons found in the selected date range.',
              icon: 'info',
              confirmButtonColor: '#10b981',
            })
          } else {
            const employeeList = records
              .slice(0, 10)
              .map((r: any) => `<li>${r.employeeName} — ${r.recordCount} record(s)</li>`)
              .join('')

            const moreEmployees =
              records.length > 10
                ? `<p class="text-xs text-gray-500 mt-2">...and ${records.length - 10} more employee(s)</p>`
                : ''

            const rangeNote = allPending
              ? '<p class="text-xs text-gray-500">Scope: all pending reasons</p>'
              : `<p class="text-xs text-gray-500">Scope: ${fromDate} to ${toDate}</p>`

            Swal.fire({
              title: 'Reminders Queued!',
              html: `
                <div class="text-left">
                  <div class="mb-4">
                    <p class="text-green-600 font-semibold">✅ Queued for ${employeesQueued} employee${employeesQueued !== 1 ? 's' : ''}</p>
                    <p class="text-sm text-gray-600">${remindersQueued} attendance record(s)</p>
                    ${rangeNote}
                    <p class="text-xs text-amber-600 mt-2">Emails are sent by the background worker. Ensure <code>npm run email-worker</code> is running.</p>
                  </div>
                  <div class="bg-gray-50 p-3 rounded">
                    <p class="text-sm font-semibold mb-2">Employees queued:</p>
                    <ul class="text-xs space-y-1 list-disc list-inside max-h-48 overflow-y-auto">
                      ${employeeList}
                    </ul>
                    ${moreEmployees}
                  </div>
                </div>
              `,
              icon: 'success',
              confirmButtonColor: '#10b981',
              width: '600px',
            })
          }
        }
      } catch (error: any) {
        console.error('Error sending reminders:', error)

        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to queue reminders. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isSendingReminders = false
      }
    },

    async forceFinalizeStaging() {
      if (!useAuthStore().isSuperAdmin) {
        console.error('Only SuperAdmin can force finalize')
        return
      }

      try {
        console.log('📡 Calling force finalize endpoint: /zkteco/attendance/force-finalize-all')
        console.log('ℹ️  Force-finalized records will be visible to all users immediately')
        console.log('⏳ This may take a while for large datasets...')

        // Server already sends no-cache headers, no need to send from client
        // Increase timeout to 5 minutes for large datasets
        const response = await api.post(
          '/zkteco/attendance/force-finalize-all',
          {},
          {
            timeout: 300000, // 5 minutes (300,000ms)
          },
        )

        console.log('✅ Force finalize response:', response.data)
        console.log(`✅ Finalized ${response.data.data.finalized} records`)

        return response.data
      } catch (error) {
        console.error('❌ Error force finalizing:', error)
        if ((error as any).code === 'ECONNABORTED') {
          throw new Error(
            'Operation timed out. The dataset might be too large. Please try again or contact support.',
          )
        }
        throw error
      }
    },

    // This is only needed to see records that haven't been finalized yet
    async forceFetchAttendance() {
      if (!useAuthStore().isSuperAdmin) {
        console.error('Only SuperAdmin can force fetch attendance')
        return
      }

      try {
        await this.fetchAttendanceRecords({
          forceFetch: true, // Shows ALL records regardless of finalization status
        })
      } catch (error) {
        console.error('Error force fetching attendance:', error)
        throw error
      }
    },

    async forceSyncAttendance() {
      if (!useAuthStore().isSuperAdmin) {
        console.error('❌ Only SuperAdmin can force sync')
        Swal.fire({
          title: 'Access Denied',
          text: 'Only SuperAdmin can force sync attendance',
          icon: 'warning',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
        return
      }

      this.isSyncing = true
      try {
        console.log('🚀 Starting Force Sync Process...')
        console.log('ℹ️  After sync, records will be visible to ALL users (HR/Admin/Employee)')
        console.log('─'.repeat(50))

        // Step 1: Force Finalize
        console.log('🔄 Step 1/2: Finalizing staging records...')
        const finalizeResult = await this.forceFinalizeStaging()

        if (finalizeResult && finalizeResult.data) {
          console.log(`✅ Step 1 Complete: Finalized ${finalizeResult.data.finalized} records`)

          // Step 2: Force Fetch
          console.log('🔄 Step 2/2: Fetching all attendance records...')
          await this.forceFetchAttendance()
          this.allAttendanceRecords = [...this.attendanceRecords]

          // Success message
          Swal.fire({
            title: 'Force Sync Completed!',
            html: `
            <div class="text-left">
              <p><strong>📋 Finalized:</strong> ${finalizeResult.data.finalized} records</p>
              <p><strong>❌ Errors:</strong> ${finalizeResult.data.errors || 0}</p>
              <p><strong>📊 Loaded:</strong> ${this.attendanceRecords.length} records</p>
              <br>
              <p class="text-green-600">🎉 These records are now visible to ALL users!</p>
            </div>
          `,
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#10b981',
          })
        } else {
          throw new Error('Invalid response from force finalize')
        }
      } catch (error) {
        console.error('❌ Error force syncing:', error)
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to force sync attendance'
        Swal.fire({
          title: 'Force Sync Failed!',
          text: errorMessage,
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isSyncing = false
      }
    },

    async requestReason(record: any) {
      if (!useAuthStore().isAdmin && !useAuthStore().isHR) {
        Swal.fire({
          title: 'Access Denied',
          text: 'Only HR and Admin can request reason',
          icon: 'warning',
          confirmButtonColor: '#ef4444',
        })
        return
      }

      try {
        this.isRequestingReason = true

        // Show loading message
        Swal.fire({
          title: 'Sending Email...',
          text: 'Please wait while we send the reason request email to the employee.',
          icon: 'info',
          allowOutsideClick: false,
          allowEscapeKey: false,
          showConfirmButton: false,
          didOpen: () => {
            Swal.showLoading()
          },
        })

        // Increase timeout to 60 seconds for email operations
        const response = await api.post(
          '/zkteco/attendance/request-reason',
          {
            record: record,
          },
          {
            timeout: 60000, // 60 seconds
          },
        )

        if (response.data.success) {
          Swal.fire({
            title: 'Email Sent!',
            html: `
              <div class="text-left">
                <p>✅ Reason request email has been sent successfully to:</p>
                <p class="mt-2"><strong>${record.employeeName}</strong></p>
                <p class="text-sm text-gray-600">${record.employee?.email || 'N/A'}</p>
                <p class="mt-3 text-sm">The employee will receive an email with details about their attendance on ${record.date}.</p>
              </div>
            `,
            icon: 'success',
            confirmButtonColor: '#10b981',
          })
        }
      } catch (error: any) {
        console.error('Error requesting reason:', error)

        let errorMessage = 'Failed to request reason. Please try again.'

        if (error.code === 'ECONNABORTED') {
          errorMessage =
            'Request timed out. The email might still be processing. Please check again in a moment.'
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message
        }

        Swal.fire({
          title: 'Error',
          text: errorMessage,
          icon: 'error',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isRequestingReason = false
      }
    },

    resetFilters() {
      this.filters = {
        ...this.filters,

        page: 1,
        limit: this.filters.limit || 50,

        search: '',
        companyId: '',
        departmentId: '',
        arrivalStatus: '',
        startDate: '',
        endDate: '',
        allTime: false,
      }

      // If you are using this separate variable in your store
      this.selectedDepartment = ''
    },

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
    }) {
      const response = await zktecoService.superAdminEditAttendance(payload)
      if (response && response.success) {
        await Promise.allSettled([
          this.fetchAttendanceRecords(),
          this.fetchUnmarkedAttendance(),
          this.fetchZKTecoStats(),
        ])
      }
      return response
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAttendanceStore, import.meta.hot))
}
