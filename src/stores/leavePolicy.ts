import { defineStore } from 'pinia'
import api from '@/utils/axios'
import Swal from 'sweetalert2'

export interface LeavePolicy {
  id: string
  name: string
  description?: string
  maxDaysPerYear: number
  carryForward: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
  companyAssignments?: Array<{ companyId: string; company: { id: string; name: string } }>
}

export const useLeavePolicyStore = defineStore('leavePolicy', {
  state: () => ({
    isLoading: false,
    leavePolicies: [] as LeavePolicy[],
    modalMode: 'add' as 'add' | 'edit' | 'view',
    selectedPolicy: null as unknown as LeavePolicy | undefined,
    showCreateModal: false,
    showEditModal: false,
    showViewModal: false,
    pagination: true,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 20, 50, 100],
    totalRecords: 0,
    actionLoading: {} as Record<string, boolean>,
    statsLoading: false,
    formData: {
      name: '',
      annualLeaves: 0,
      sickLeaves: 0,
      casualLeaves: 0,
      isActive: true,
      companyIds: [] as string[],
    },
  }),
  actions: {
    async fetchLeavePolicies(filters?: { page?: number; limit?: number }) {
      this.isLoading = true
      try {
        const response = await api.get(
          `/leave-policies?page=${filters?.page}&limit=${filters?.limit}`,
        )
        this.leavePolicies = response.data.data.leavePolicies
        this.totalRecords = response.data.data.pagination?.total ?? this.leavePolicies.length
      } catch (error: any) {
        console.error('Error fetching leave policies:', error)
      } finally {
        this.isLoading = false
      }
    },
    async createOrUpdateLeavePolicy() {
      this.isLoading = true
      let response: any
      try {
        if (this.modalMode === 'edit' && this.selectedPolicy) {
          response = await api.put(`/leave-policies/${this.selectedPolicy.id}`, this.formData)
        } else {
          response = await api.post('/leave-policies', this.formData)
        }
        if (response.data.success) {
          Swal.fire({
            title: 'Success',
            text: response.data.message || 'Leave policy created successfully',
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#10b981',
          })
        }
        this.closeModal()
        await this.fetchLeavePolicies({ page: 1, limit: 10 })
      } catch (error: any) {
        console.error('Error creating leave policy:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to create leave policy',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isLoading = false
      }
    },

    openModal(mode: 'add' | 'edit' | 'view', policy?: any) {
      this.modalMode = mode
      this.selectedPolicy = policy

      if (mode === 'add') {
        Object.assign(this.formData, {
          name: '',
          annualLeaves: 0,
          sickLeaves: 0,
          casualLeaves: 0,
          isActive: true,
          companyIds: [],
        })
      } else if (policy) {
        Object.assign(this.formData, {
          name: policy.name,
          annualLeaves: policy.annualLeaves,
          sickLeaves: policy.sickLeaves,
          casualLeaves: policy.casualLeaves,
          isActive: policy.isActive,
          companyIds: policy.companyAssignments?.map((item: any) => item.companyId) || [],
        })
      }

      this.showCreateModal = true
    },

    closeModal() {
      this.showCreateModal = false
      this.selectedPolicy = undefined
    },

    async toggleStatus(policy: any) {
      const result = await Swal.fire({
        title: 'Confirm Status Change',
        text: `Do you want to ${policy.isActive ? 'deactivate' : 'activate'} "${policy.name}"?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: policy.isActive ? 'Yes, deactivate' : 'Yes, activate',
        cancelButtonText: 'Cancel',
        confirmButtonColor: policy.isActive ? '#ef4444' : '#10b981',
        cancelButtonColor: '#6b7280',
      })

      if (!result.isConfirmed) {
        return
      }

      try {
        await api.patch(`/leave-policies/${policy.id}/toggle`)
        Swal.fire({
          title: 'Success!',
          text: `Leave policy ${policy.isActive ? 'deactivated' : 'activated'} successfully!`,
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
          timer: 2000,
        })
        await this.fetchLeavePolicies({ page: 1, limit: 10 })
      } catch (error: any) {
        console.error('Error toggling leave policy status:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to update leave policy status',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isLoading = false
      }
    },

    async deleteLeavePolicy(policy: any) {
      if (policy._count?.users > 0) {
        Swal.fire({
          title: 'Cannot Delete',
          text: `Cannot delete leave policy. It has ${policy._count.users} employee(s) assigned.`,
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
        return
      }

      const result = await Swal.fire({
        title: 'Are you sure?',
        text: `Do you want to delete "${policy.name}"? This action cannot be undone.`,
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
        await api.delete(`/leave-policies/${policy.id}`)
        Swal.fire({
          title: 'Deleted!',
          text: 'Leave policy deleted successfully!',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
        })
        await this.fetchLeavePolicies({ page: 1, limit: 10 })
      } catch (error: any) {
        console.error('Error deleting leave policy:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to delete leave policy',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isLoading = false
      }
    },
  },
})
