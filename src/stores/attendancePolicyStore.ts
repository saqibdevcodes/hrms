import { defineStore } from 'pinia'
import api from '@/utils/axios'
import Swal from 'sweetalert2'

export interface AttendancePolicy {
  id: string
  policyName: string
  scopeDescription: string | null
  gracePeriodMinutes: number
  monthlyLateArrivalsAllowed: number
  lateArrivalThresholdMinutes: number
  monthlyEarlyOutAllowed: number
  earlyOutThresholdMinutes: number
  lateExceededDeduction: string
  earlyOutExceededDeduction: string
  missingBothPunchesAction: string
  missingOnePunchAction: string
  deductSalaryOnUnjustifiedAbsent: boolean
  mandatoryBiometric: boolean
  allowedBiometricMethods: string
  trackHeadAndRegionalOffices: boolean
  regularisationDeadlineDays: number
  regularisationNotifyHR: boolean
  regularisationNotifyIT: boolean
  regularisationNotifyHOD: boolean
  regularisationNotifyLineManager: boolean
  hrEmails: string
  itEmails: string
  allowTechnicalIssueRegularisation: boolean
  allowFieldWorkRegularisation: boolean
  isActive: boolean
  updatedAt: string
}

export interface DepartmentShiftTiming {
  id: string
  name: string
  departmentId: string | null
  department?: { id: string; name: string; manager?: string }
  category: string
  monThuStart: string
  monThuEnd: string
  friStart: string
  friEnd: string
  satStart: string
  satEnd: string
  satWorkingType: string
  sunWorkingType: string
  notes: string | null
  isActive: boolean
}

export interface RegularisationRecord {
  id: string
  attendanceId: string
  employeeId?: string
  employee?: {
    id: string
    employeeId: string
    firstName: string
    lastName: string
    email: string
    department: string
  }
  reason: string
  reasonDetails?: string
  regularisationType?: string
  fieldAddress?: string
  taskDetail?: string
  projectName?: string
  status: string
  datetime: string
  reasonComment?: string
  reviewedBy?: string
  reviewedAt?: string
}

export const useAttendancePolicyStore = defineStore('attendancePolicy', {
  state: () => ({
    policy: null as AttendancePolicy | null,
    departmentTimings: [] as DepartmentShiftTiming[],
    regularisations: [] as RegularisationRecord[],
    regularisationPagination: {
      page: 1,
      limit: 20,
      total: 0,
      pages: 1,
    },
    allowanceSummary: null as any,
    isLoading: false,
    isSaving: false,
    timingModalOpen: false,
    timingModalMode: 'create' as 'create' | 'edit',
    selectedTiming: null as DepartmentShiftTiming | null,
    regularisationModalOpen: false,
    selectedRegularisation: null as RegularisationRecord | null,
    reviewModalOpen: false,
  }),

  actions: {
    /**
     * Fetch active attendance policy
     */
    async fetchPolicy() {
      this.isLoading = true
      try {
        const response = await api.get('/attendance-policy')
        if (response.data?.success) {
          this.policy = response.data.data
        }
      } catch (error: any) {
        console.error('Error fetching attendance policy:', error)
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to load attendance policy',
        })
      } finally {
        this.isLoading = false
      }
    },

    /**
     * Update attendance policy
     */
    async updatePolicy(data: Partial<AttendancePolicy>) {
      this.isSaving = true
      try {
        const response = await api.put('/attendance-policy', data)
        if (response.data?.success) {
          this.policy = response.data.data
          Swal.fire({
            icon: 'success',
            title: 'Policy Updated!',
            text: 'Attendance policy and grace period settings updated successfully.',
            timer: 2000,
            showConfirmButton: false,
          })
          return true
        }
      } catch (error: any) {
        console.error('Error updating attendance policy:', error)
        Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: error.response?.data?.message || 'Failed to update attendance policy',
        })
        return false
      } finally {
        this.isSaving = false
      }
    },

    /**
     * Restore default Iris Communications policy
     */
    async restoreDefaults() {
      const confirm = await Swal.fire({
        title: 'Restore Default Policy?',
        text: 'This will reset grace period (15 mins), allowances (3 late, 1 early out), and missing punch rules to standard Iris Communications attendance policy.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, Restore Defaults',
      })

      if (!confirm.isConfirmed) return false

      this.isSaving = true
      try {
        const response = await api.post('/attendance-policy/restore-defaults')
        if (response.data?.success) {
          this.policy = response.data.data
          await this.fetchDepartmentTimings()
          Swal.fire({
            icon: 'success',
            title: 'Defaults Restored',
            text: 'Attendance policy has been reset to official Iris Communications standards.',
            timer: 2000,
            showConfirmButton: false,
          })
          return true
        }
      } catch (error: any) {
        console.error('Error restoring defaults:', error)
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to restore default policy',
        })
        return false
      } finally {
        this.isSaving = false
      }
    },

    /**
     * Fetch all department shift timings
     */
    async fetchDepartmentTimings() {
      try {
        const response = await api.get('/attendance-policy/department-timings')
        if (response.data?.success) {
          this.departmentTimings = response.data.data
        }
      } catch (error: any) {
        console.error('Error fetching department timings:', error)
      }
    },

    /**
     * Create Department Timing
     */
    async createDepartmentTiming(data: any) {
      this.isSaving = true
      try {
        const response = await api.post('/attendance-policy/department-timings', data)
        if (response.data?.success) {
          await this.fetchDepartmentTimings()
          this.timingModalOpen = false
          Swal.fire({
            icon: 'success',
            title: 'Timing Created',
            text: 'Department shift timing has been created successfully.',
            timer: 2000,
            showConfirmButton: false,
          })
          return true
        }
      } catch (error: any) {
        console.error('Error creating department timing:', error)
        Swal.fire({
          icon: 'error',
          title: 'Creation Failed',
          text: error.response?.data?.message || 'Failed to create department timing',
        })
        return false
      } finally {
        this.isSaving = false
      }
    },

    /**
     * Update Department Timing
     */
    async updateDepartmentTiming(id: string, data: any) {
      this.isSaving = true
      try {
        const response = await api.put(`/attendance-policy/department-timings/${id}`, data)
        if (response.data?.success) {
          await this.fetchDepartmentTimings()
          this.timingModalOpen = false
          Swal.fire({
            icon: 'success',
            title: 'Timing Updated',
            text: 'Department shift timing has been updated successfully.',
            timer: 2000,
            showConfirmButton: false,
          })
          return true
        }
      } catch (error: any) {
        console.error('Error updating department timing:', error)
        Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: error.response?.data?.message || 'Failed to update department timing',
        })
        return false
      } finally {
        this.isSaving = false
      }
    },

    /**
     * Delete Department Timing
     */
    async deleteDepartmentTiming(id: string) {
      const confirm = await Swal.fire({
        title: 'Delete Department Timing?',
        text: 'Are you sure you want to remove this department timing schedule?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, Delete',
      })

      if (!confirm.isConfirmed) return false

      try {
        const response = await api.delete(`/attendance-policy/department-timings/${id}`)
        if (response.data?.success) {
          await this.fetchDepartmentTimings()
          Swal.fire({
            icon: 'success',
            title: 'Deleted',
            text: 'Department shift timing removed.',
            timer: 1500,
            showConfirmButton: false,
          })
          return true
        }
      } catch (error: any) {
        console.error('Error deleting department timing:', error)
        Swal.fire({
          icon: 'error',
          title: 'Delete Failed',
          text: error.response?.data?.message || 'Failed to delete department timing',
        })
        return false
      }
    },

    /**
     * Fetch Regularisations list
     */
    async fetchRegularisations(filters?: {
      status?: string
      regularisationType?: string
      employeeId?: string
      page?: number
      limit?: number
    }) {
      this.isLoading = true
      try {
        const params = new URLSearchParams()
        if (filters?.status) params.append('status', filters.status)
        if (filters?.regularisationType) params.append('regularisationType', filters.regularisationType)
        if (filters?.employeeId) params.append('employeeId', filters.employeeId)
        if (filters?.page) params.append('page', String(filters.page))
        if (filters?.limit) params.append('limit', String(filters.limit))

        const response = await api.get(`/attendance-policy/regularisations?${params.toString()}`)
        if (response.data?.success) {
          this.regularisations = response.data.data.records
          this.regularisationPagination = response.data.data.pagination
        }
      } catch (error: any) {
        console.error('Error fetching regularisations:', error)
      } finally {
        this.isLoading = false
      }
    },

    /**
     * Submit Regularisation request
     */
    async submitRegularisation(data: {
      attendanceId?: string
      employeeId?: string
      date: string | Date
      regularisationType: string
      reason: string
      reasonDetails?: string
      fieldAddress?: string
      taskDetail?: string
      projectName?: string
      projectManager?: string
    }) {
      this.isSaving = true
      try {
        const response = await api.post('/attendance-policy/regularisations', data)
        if (response.data?.success) {
          Swal.fire({
            icon: 'success',
            title: 'Regularisation Submitted',
            text: response.data.message || 'Notification dispatched to HR, IT Executive, HOD, and Line Manager.',
          })
          this.regularisationModalOpen = false
          await this.fetchRegularisations()
          return true
        }
      } catch (error: any) {
        console.error('Error submitting regularisation:', error)
        Swal.fire({
          icon: 'error',
          title: 'Submission Failed',
          text: error.response?.data?.message || 'Failed to submit regularisation',
        })
        return false
      } finally {
        this.isSaving = false
      }
    },

    /**
     * Review Regularisation (Approve/Reject)
     */
    async reviewRegularisation(id: string, status: 'APPROVED' | 'REJECTED', comments?: string) {
      this.isSaving = true
      try {
        const response = await api.put(`/attendance-policy/regularisations/${id}/review`, {
          status,
          comments,
        })
        if (response.data?.success) {
          Swal.fire({
            icon: 'success',
            title: `Regularisation ${status}`,
            text: response.data.message,
            timer: 2000,
            showConfirmButton: false,
          })
          this.reviewModalOpen = false
          await this.fetchRegularisations()
          return true
        }
      } catch (error: any) {
        console.error('Error reviewing regularisation:', error)
        Swal.fire({
          icon: 'error',
          title: 'Review Failed',
          text: error.response?.data?.message || 'Failed to review regularisation',
        })
        return false
      } finally {
        this.isSaving = false
      }
    },

    /**
     * Fetch monthly allowance calculation for an employee
     */
    async fetchMonthlyAllowances(employeeId: string, month?: string) {
      try {
        const params = month ? `?month=${month}` : ''
        const response = await api.get(`/attendance-policy/monthly-allowances/${employeeId}${params}`)
        if (response.data?.success) {
          this.allowanceSummary = response.data.data
          return response.data.data
        }
      } catch (error: any) {
        console.error('Error fetching monthly allowances:', error)
        return null
      }
    },
  },
})
