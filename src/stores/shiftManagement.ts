import { defineStore } from 'pinia'
import api from '@/utils/axios'
import Swal from 'sweetalert2'

export interface Shift {
  id: string
  name: string
  startTime: string
  endTime: string
  breakTime: number
  halfDayStart: string
  fullDayStart: string
  earlyOut: string
  isActive: boolean
  companyIds?: string[]
  companyAssignments?: Array<{ companyId: string; company: { id: string; name: string } }>
}

export const useShiftManagementStore = defineStore('shiftManagement', {
  state: () => ({
    shifts: [] as Shift[],
    isLoading: false,
    modalMode: 'add' as 'add' | 'edit' | 'view',
    selectedShift: null as unknown as Shift | undefined,
    showCreateModal: false,
    showEditModal: false,
    showViewModal: false,
    showModal: false,
    formData: {} as Shift,
    totalRecords: 0,
    totalPages: 0,
    currentPage: 1,
    pagination: true,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 20, 50, 100],
  }),
  actions: {
    async fetchShifts(filters?: { page?: number; limit?: number }) {
      this.isLoading = true
      try {
        const response = await api.get(`/shifts?page=${filters?.page}&limit=${filters?.limit}`)
        this.shifts = response.data.data.shifts
        this.totalRecords = response.data.data.pagination?.total ?? this.shifts.length
        this.totalPages = response.data.data.pagination?.pages ?? 1
        this.currentPage = response.data.data.pagination?.page ?? 1
      } catch (error: any) {
        console.error('Error fetching shifts:', error)
      } finally {
        this.isLoading = false
      }
    },
    formatTime(timeString: string) {
      if (!timeString) return 'N/A'
      const date = new Date(timeString)
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    },
    openModal(mode: 'add' | 'edit' | 'view', shift?: any) {
      this.modalMode = mode
      this.selectedShift = shift

      if (mode === 'add') {
        Object.assign(this.formData, {
          name: '',
          startTime: '',
          endTime: '',
          earlyOut: '',
          halfDayStart: '',
          fullDayStart: '',
          breakTime: null,
          isActive: true,
          companyIds: [],
        })
      } else if (shift) {
        Object.assign(this.formData, {
          name: shift.name,
          startTime: shift.startTime
            ? new Date(shift.startTime).toTimeString().substring(0, 5)
            : '',
          endTime: shift.endTime ? new Date(shift.endTime).toTimeString().substring(0, 5) : '',
          earlyOut: shift.earlyOut ? new Date(shift.earlyOut).toTimeString().substring(0, 5) : '',
          halfDayStart: shift.halfDayStart
            ? new Date(shift.halfDayStart).toTimeString().substring(0, 5)
            : '',
          fullDayStart: shift.fullDayStart
            ? new Date(shift.fullDayStart).toTimeString().substring(0, 5)
            : '',
          breakTime: shift.breakTime,
          isActive: shift.isActive,
          companyIds: shift.companyAssignments?.map((item: any) => item.companyId) || [],
        })
      }

      this.showModal = true
    },

    closeModal() {
      this.showModal = false
      this.selectedShift = undefined
    },
    async toggleStatus(shift: any) {
      const result = await Swal.fire({
        title: 'Confirm Status Change',
        text: `Do you want to ${shift.isActive ? 'deactivate' : 'activate'} "${shift.name}"?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: shift.isActive ? 'Yes, deactivate' : 'Yes, activate',
        cancelButtonText: 'Cancel',
        confirmButtonColor: shift.isActive ? '#ef4444' : '#10b981',
        cancelButtonColor: '#6b7280',
      })

      if (!result.isConfirmed) {
        return
      }

      try {
        await api.patch(`/shifts/${shift.id}/toggle`)
        Swal.fire({
          title: 'Success!',
          text: `Shift ${shift.isActive ? 'deactivated' : 'activated'} successfully!`,
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
          timer: 2000,
        })
        await this.fetchShifts({ page: 1, limit: 10 })
      } catch (error: any) {
        console.error('Error toggling shift status:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to update shift status',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      }
    },

    async deleteShift(shift: any) {
      if (shift._count?.users > 0) {
        Swal.fire({
          title: 'Cannot Delete',
          text: `Cannot delete shift. It has ${shift._count.users} employee(s) assigned.`,
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
        return
      }

      const result = await Swal.fire({
        title: 'Are you sure?',
        text: `Do you want to delete "${shift.name}"? This action cannot be undone.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
      })

      if (!result.isConfirmed) {
        return
      }

      try {
        await api.delete(`/shifts/${shift.id}`)
        Swal.fire({
          title: 'Deleted!',
          text: 'Shift deleted successfully!',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
        })
        await this.fetchShifts({ page: 1, limit: 10 })
      } catch (error: any) {
        console.error('Error deleting shift:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to delete shift',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      }
    },

    async submitForm() {
      this.isLoading = true
      try {
        console.log('Submitting form with data:', this.formData)

        const payload = {
          ...this.formData,
          startTime: this.formData.startTime ? this.parseTimeToISO(this.formData.startTime) : null,
          endTime: this.formData.endTime ? this.parseTimeToISO(this.formData.endTime) : null,
          earlyOut: this.formData.earlyOut ? this.parseTimeToISO(this.formData.earlyOut) : null,
          halfDayStart: this.formData.halfDayStart
            ? this.parseTimeToISO(this.formData.halfDayStart)
            : null,
          fullDayStart: this.formData.fullDayStart
            ? this.parseTimeToISO(this.formData.fullDayStart)
            : null,
          breakTime: this.formData.breakTime ?? null,
        }

        if (!payload.breakTime) {
          payload.breakTime = 0
        }

        if (this.modalMode === 'add') {
          await api.post('/shifts', payload)
        } else if (this.modalMode === 'edit' && this.selectedShift) {
          await api.put(`/shifts/${this.selectedShift.id}`, payload)
        }

        this.closeModal()
        await Swal.fire({
          title: 'Success!',
          text:
            this.modalMode === 'add'
              ? 'Shift created successfully!'
              : 'Shift updated successfully!',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
          timer: 2000,
        })
        await this.fetchShifts({ page: 1, limit: 10 })
      } catch (error: any) {
        console.error('Error saving shift:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to save shift',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isLoading = false
      }
    },
    parseTimeToISO(time: string) {
      // Convert "09:30" into a local Date object on 1970-01-01
      const [hours, minutes] = time.split(':').map(Number)
      const date = new Date()
      date.setHours(hours, minutes, 0, 0)
      date.setFullYear(1970, 0, 1) // Ensure consistent date reference
      return date.toISOString()
    },
  },
})
