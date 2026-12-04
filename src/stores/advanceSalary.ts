import { defineStore } from 'pinia'
import api from '@/utils/axios'
import { useAuthStore } from './authStore'
import Swal from 'sweetalert2'

export interface AdvanceSalaryRecord {
  id: number
  employeeId: string
  daysCount: number
  reason: string
  Status: 'Pending' | 'Approved' | 'Rejected' | 'APPROVED' | 'PENDING' | 'REJECTED'
  createdAt: string
  updatedAt: string
}

export const useAdvanceSalaryStore = defineStore('advanceSalary', {
  state: () => ({
    test: 0,
    showCreateModal: false,
    advanceSalaryRecords: [] as AdvanceSalaryRecord[],
    advanceSalaryForm: {
      daysCount: 0,
      reason: null,
      employeeId: '',
    },
    filters: {
      search: '',
      status: '',
      sortBy: 'createdAt',
    },
    pagination: true,
    paginationPageSize: 10,
    paginationPageSizeSelector: [1, 10, 20, 50, 100],
    isLoading: false,
  }),

  actions: {
    async fetchAdvanceSalary(filters?: { page?: number; limit?: number }) {
      //fetch here through api
      this.isLoading = true
      const response = await api.get(`/advanceSalary?page=${filters?.page}&limit=${filters?.limit}`)
      console.log('response from fetch advance salary ', response.data)
      this.advanceSalaryRecords = response.data.data
      this.isLoading = false
    },
    async createAdvanceSalaryRequest(employeeId: string = useAuthStore().currentUser?.id || '') {
      try {
        this.isLoading = true
        this.advanceSalaryForm = { ...this.advanceSalaryForm, employeeId }
        const response = await api.post('/advanceSalary', this.advanceSalaryForm)
        console.log('response from advance salary request create', response.data)
        if (response.status === 200) {
          this.showCreateModal = false
          this.resetAdvanceSalaryForm()
          this.fetchAdvSalary()
        } else {
          console.log('ERROR: Check createAdvanceSalaryRequest')
        }
      } catch (error) {
        console.error(`ERROR: Check createAdvanceSalaryRequest`, error)
      } finally {
        this.isLoading = false
      }
    },
    async fetchAdvanceSalaryById(id: string) {
      try {
        this.isLoading = true
        const response = await api.get(`/advanceSalary/${id}`)
        this.advanceSalaryRecords = response.data.data
        console.log('Data for the specific user advance salary', response.data)
      } catch (error) {
        console.error(`ERROR: fetchAdvanceSalaryById(${id})`, error)
      } finally {
        this.isLoading = false
      }
    },
    resetAdvanceSalaryForm() {
      this.advanceSalaryForm.daysCount = 0
      this.advanceSalaryForm.reason = null
    },
    async updateStatus(id: number, status: string) {
      //update the status here
      this.isLoading = true
      const response = await api.put(`/advanceSalary/${id}`, {
        status: status,
      })
      console.log(response.data)
      this.fetchAdvSalary()
      this.isLoading = false
    },
    fetchAdvSalary() {
      this.isLoading = true
      if (useAuthStore().isAdmin || useAuthStore().isHR) {
        this.fetchAdvanceSalary()
      } else {
        this.fetchAdvanceSalaryById(useAuthStore().empData)
      }
      this.isLoading = false
    },
    async handleApprove(id: number) {
      this.isLoading = true
      const result = await Swal.fire({
        title: 'Approve Request?',
        text: 'Do you want to approve this advance salary request?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes, approve',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#6b7280',
      })

      if (!result.isConfirmed) return

      try {
        await this.updateStatus(id, 'Approved')
        Swal.fire({
          title: 'Approved!',
          text: 'Advance salary request approved successfully!',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
          timer: 2000,
        })
      } catch (error: any) {
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to approve request',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isLoading = false
      }
    },

    async handleReject(id: number) {
      this.isLoading = true
      const result = await Swal.fire({
        title: 'Reject Request?',
        text: 'Do you want to reject this advance salary request?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, reject',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
      })

      if (!result.isConfirmed) return

      try {
        await this.updateStatus(id, 'Rejected')
        Swal.fire({
          title: 'Rejected!',
          text: 'Advance salary request rejected successfully!',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
          timer: 2000,
        })
      } catch (error: any) {
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to reject request',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isLoading = false
      }
    },
  },

  getters: {
    maxDaysAllow() {
      return new Date().getDate()
    },
  },
})
