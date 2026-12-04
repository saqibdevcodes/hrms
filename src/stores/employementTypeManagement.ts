import { defineStore } from 'pinia'
import api from '@/utils/axios'
import Swal from 'sweetalert2'

export interface EmploymentType {
  id: string
  name: string
  description?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  companyIds?: string[]
  companyAssignments?: Array<{ companyId: string; company: { id: string; name: string } }>
}

export const useEmploymentTypeManagementStore = defineStore('employmentTypeManagement', {
  state: () => ({
    employmentTypes: [] as EmploymentType[],
    isLoading: false,
    isSubmitting: false,
    showModal: false,
    modalMode: 'add' as 'add' | 'edit' | 'view',
    formData: {
      name: '',
      description: '',
      isActive: true,
      companyIds: [] as string[],
    } as Partial<EmploymentType>,
    formErrors: {} as Record<string, string>,
    statusFilter: '' as string,
    searchQuery: '' as string,
    selectedEmploymentType: null as EmploymentType | null,
    totalRecords: 0,
    totalPages: 0,
    currentPage: 1,
    pagination: true,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 20, 50, 100],
  }),
  actions: {
    // Helper functions
    formatDate(dateString: string) {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    },

    resetForm() {
      this.formData = {
        name: '',
        description: '',
        isActive: true,
        companyIds: [],
      }
      this.formErrors = {}
    },

    // API functions
    async fetchEmploymentTypes(filters?: { page?: number; limit?: number }) {
      this.isLoading = true
      try {
        const response = await api.get(
          `/employment-types?page=${filters?.page || 1}&limit=${filters?.limit || 10}`,
        )
        if (response.data.success) {
          this.employmentTypes = response.data.data.employmentTypes
          this.totalPages = response.data.data.pagination?.totalPages ?? 1
          this.currentPage = response.data.data.pagination?.page ?? 1
          this.totalRecords = response.data.data.pagination?.totalRecords ?? 0
        }
      } catch (error: any) {
        console.error('Error fetching employment types:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to fetch employment types',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isLoading = false
      }
    },

    async fetchEmploymentTypeDetails(id: string) {
      console.log(id)
      try {
        const response = await api.get(`/employment-types/${id}`)
        if (response.data.success) {
          return response.data.data
        }
      } catch (error: any) {
        console.error('Error fetching employment type details:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to fetch employment type details',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      }
      return null
    },

    // Modal functions
    openCreateModal() {
      this.modalMode = 'add'
      this.showModal = true
    },

    editEmploymentType(employmentType: any) {
      this.resetForm()
      this.formData.name = employmentType.name
      this.formData.description = employmentType.description || ''
      this.formData.isActive = employmentType.isActive
      this.formData.companyIds =
        employmentType.companyAssignments?.map((item: any) => item.companyId) || []
      this.selectedEmploymentType = employmentType
      this.modalMode = 'edit'
      this.showModal = true
    },

    async viewEmploymentType(employmentType: any) {
      this.resetForm()
      const details = await this.fetchEmploymentTypeDetails(employmentType.id)
      if (details) {
        this.formData.name = details.name
        this.formData.description = details.description || ''
        this.formData.isActive = details.isActive
        this.formData.companyIds =
          details.companyAssignments?.map((item: any) => item.companyId) || []
        this.selectedEmploymentType = details
        this.modalMode = 'view'
        this.showModal = true
      }
    },
    closeModal() {
      this.showModal = false
      this.selectedEmploymentType = null
      this.resetForm()
    },

    // CRUD operations
    async submitForm() {
      this.isSubmitting = true
      Object.keys(this.formErrors).forEach((key) => delete this.formErrors[key])

      try {
        const payload = {
          name: this.formData.name,
          description: this.formData.description || null,
          companyIds: this.formData.companyIds,
          ...(this.modalMode === 'edit' && { isActive: this.formData.isActive }),
        }

        let response
        if (this.modalMode === 'add') {
          response = await api.post('/employment-types', payload)
        } else if (this.modalMode === 'edit' && this.selectedEmploymentType) {
          response = await api.put(`/employment-types/${this.selectedEmploymentType.id}`, payload)
        }

        if (response && response.data.success) {
          this.closeModal()
          await Swal.fire({
            title: 'Success!',
            text:
              this.modalMode === 'add'
                ? 'Employment type created successfully!'
                : 'Employment type updated successfully!',
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#10b981',
            timer: 2000,
          })
          this.fetchEmploymentTypes()
        }
      } catch (error: any) {
        console.error('Error submitting form:', error)

        if (error.response?.data?.errors) {
          error.response.data.errors.forEach((err: { field: string; message: string }) => {
            this.formErrors[err.field] = err.message
          })
          Swal.fire({
            title: 'Validation Error',
            text: 'Please check the form for errors',
            icon: 'error',
            confirmButtonText: 'OK',
            confirmButtonColor: '#ef4444',
          })
        } else {
          Swal.fire({
            title: 'Error',
            text: error.response?.data?.message || 'Failed to save employment type',
            icon: 'error',
            confirmButtonText: 'OK',
            confirmButtonColor: '#ef4444',
          })
        }
      } finally {
        this.isSubmitting = false
      }
    },

    async toggleEmploymentTypeStatus(employmentType: any) {
      const result = await Swal.fire({
        title: 'Confirm Status Change',
        text: `Do you want to ${employmentType.isActive ? 'deactivate' : 'activate'} "${employmentType.name}"?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: employmentType.isActive ? 'Yes, deactivate' : 'Yes, activate',
        cancelButtonText: 'Cancel',
        confirmButtonColor: employmentType.isActive ? '#ef4444' : '#10b981',
        cancelButtonColor: '#6b7280',
      })

      if (!result.isConfirmed) {
        return
      }

      try {
        const response = await api.patch(`/employment-types/${employmentType.id}/toggle`)
        if (response.data.success) {
          Swal.fire({
            title: 'Success!',
            text: response.data.message,
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#10b981',
            timer: 2000,
          })
          this.fetchEmploymentTypes()
        }
      } catch (error: any) {
        console.error('Error toggling employment type status:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to update employment type status',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      }
    },

    async deleteEmploymentType(employmentType: any) {
      if (employmentType._count?.employees > 0) {
        Swal.fire({
          title: 'Cannot Delete',
          text: 'Cannot delete employment type with assigned employees',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
        return
      }

      const result = await Swal.fire({
        title: 'Are you sure?',
        text: `Do you want to delete "${employmentType.name}"? This action cannot be undone.`,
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
        const response = await api.delete(`/employment-types/${employmentType.id}`)
        if (response.data.success) {
          Swal.fire({
            title: 'Deleted!',
            text: 'Employment type deleted successfully!',
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#10b981',
          })
          this.fetchEmploymentTypes()
        }
      } catch (error: any) {
        console.error('Error deleting employment type:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to delete employment type',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      }
    },
  },
})
