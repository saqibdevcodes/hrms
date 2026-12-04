import { defineStore } from 'pinia'
import api from '@/utils/axios'
import Swal from 'sweetalert2'

export interface Designation {
  id: string
  title: string
  description: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface selectedDesignation {
  id: string
  title: string
  users: any[]
  description: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export const useDesignationManagementStore = defineStore('designationManagement', {
  state: () => ({
    designations: [] as Designation[],
    isLoading: false,
    modalMode: 'create' as 'create' | 'edit' | 'view',
    isSubmitting: false,
    selectedDesignation: null as unknown as selectedDesignation | undefined,
    showCreateModal: false,
    showEditModal: false,
    showViewModal: false,
    showModal: false,
    formData: {
      title: '',
      description: '',
      level: 2,
      department: '',
      isActive: true,
    },
    availableDepartments: [] as string[],
    allDepartments: [] as any[],

    totalRecords: 0,
    totalPages: 0,
    currentPage: 1,
    pagination: true,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 20, 50, 100],
  }),
  actions: {
    async fetchDesignations(filters?: { page?: number; limit?: number }) {
      this.isLoading = true
      try {
        const response = await api.get(
          `/designations?page=${filters?.page || 1}&limit=${filters?.limit || 10}`,
        )
        console.log(response.data.data)

        if (response.data.success) {
          this.designations = response.data.data.designations
          this.totalPages = response.data.data.pagination?.totalPages ?? 1
          this.currentPage = response.data.data.pagination?.page ?? 1
          this.totalRecords = response.data.data.pagination?.totalRecords ?? 0
        }
      } catch (error: any) {
        console.error('Error fetching designations:', error)
      } finally {
        this.isLoading = false
      }
    },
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
        title: '',
        description: '',
        level: 2,
        department: '',
        isActive: true,
      }
    },
    async fetchDepartments() {
      try {
        const response = await api.get('/designations/departments')
        if (response.data.success) {
          this.availableDepartments = response.data.data.departments
        }
      } catch (error: any) {
        console.error('Error fetching departments:', error)
      }
    },
    async fetchAllDepartments() {
      try {
        const response = await api.get('/departments?limit=100&isActive=true')
        if (response.data.success) {
          this.allDepartments = response.data.data.departments
        }
      } catch (error: any) {
        console.error('Error fetching all departments:', error)
      }
    },

    async fetchDesignationDetails(id: string) {
      try {
        const response = await api.get(`/designations/${id}`)
        if (response.data.success) {
          return response.data.data.designation
        }
      } catch (error: any) {
        console.error('Error fetching designation details:', error)
      }
      return null
    },

    // Modal functions
    openCreateModal() {
      this.resetForm()
      this.modalMode = 'create'
      this.showModal = true
    },
    editDesignation(designation: any) {
      this.resetForm()
      Object.assign(this.formData, {
        title: designation.title,
        description: designation.description || '',
        level: 2,
        department: designation.department || '',
        isActive: designation.isActive,
      })
      this.selectedDesignation = designation
      this.modalMode = 'edit'
      this.showModal = true
    },
    async viewDesignation(designation: any) {
      // loading here
      Swal.fire({
        title: 'Loading designation details...',
        icon: 'info',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading()
        },
      })
      try {
        const details = await this.fetchDesignationDetails(designation.id)
        if (details) {
          this.formData = {
            title: details.title,
            description: details.description || '',
            level: 2,
            department: details.department || '',
            isActive: details.isActive,
          }
          this.selectedDesignation = details
          this.modalMode = 'view'
          this.showModal = true
        }
      } catch (error: any) {
        console.error('Error fetching designation details:', error)
        Swal.fire({
          title: 'Error fetching designation details!',
          text: error.response?.data?.message || 'Failed to fetch designation details',
          icon: 'error',
          timer: 1200,
          showConfirmButton: false,
        })
        Swal.close()
      } finally {
        Swal.close()
      }
    },

    closeModal() {
      this.showModal = false
      this.selectedDesignation = undefined
      this.resetForm()
    },

    // CRUD operations
    async submitForm() {
      this.isSubmitting = true

      try {
        const payload = {
          title: this.formData.title,
          description: this.formData.description || null,
          level: 2,
          department: this.formData.department || null,
          ...(this.modalMode === 'edit' && { isActive: this.formData.isActive }),
        }

        let response
        if (this.modalMode === 'create') {
          // loading here
          Swal.fire({
            title: 'Creating designation...',
            icon: 'info',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
              Swal.showLoading()
            },
          })
          response = await api.post('/designations', payload)
          Swal.close()
        } else {
          // loading here
          Swal.fire({
            title: 'Updating designation...',
            icon: 'info',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
              Swal.showLoading()
            },
          })
          response = await api.put(`/designations/${this.selectedDesignation?.id}`, payload)
          Swal.close()
        }

        if (response.data.success) {
          Swal.fire({
            title:
              this.modalMode === 'create'
                ? 'Designation created successfully!'
                : 'Designation updated successfully!',
            icon: 'success',
            timer: 1200,
            showConfirmButton: false,
          })
          this.closeModal()
          this.fetchDesignations()
          this.fetchDepartments() // Refresh departments list
        }
      } catch (error: any) {
        console.error('Error submitting form:', error)

        Swal.fire({
          title: 'Error submitting form!',
          text: error.response?.data?.message || 'Failed to save designation',
          icon: 'error',
          timer: 1200,
          showConfirmButton: false,
        })
      } finally {
        this.isSubmitting = false
      }
    },

    async toggleDesignationStatus(designation: any) {
      // loading here
      Swal.fire({
        title: 'Toggling designation status...',
        icon: 'info',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading()
        },
      })
      try {
        const response = await api.patch(`/designations/${designation.id}/toggle`)
        if (response.data.success) {
          Swal.fire({
            title: response.data.message,
            icon: 'success',
            timer: 1200,
            showConfirmButton: false,
          })
        }
        await this.fetchDesignations({ page: 1, limit: 10 })
      } catch (error: any) {
        console.error('Error toggling designation status:', error)
        Swal.fire({
          title: 'Error toggling designation status!',
          text: error.response?.data?.message || 'Failed to update designation status',
          icon: 'error',
          timer: 1200,
          showConfirmButton: false,
        })
        Swal.close()
      } finally {
        Swal.close()
      }
    },

    async deleteDesignation(designation: any) {
      if (designation._count?.users > 0) {
        Swal.fire({
          title: 'Cannot delete designation with assigned employees',
          icon: 'error',
          timer: 1200,
          showConfirmButton: false,
        })
        return
      }

      Swal.fire({
        title: `Are you sure you want to delete "${designation.title}"? This action cannot be undone.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        confirmButtonColor: '#d33',
        cancelButtonText: 'Cancel',
        cancelButtonColor: '#3085d6',
      }).then(async (result: any) => {
        if (result.isConfirmed) {
          // loading here
          Swal.fire({
            title: 'Deleting designation...',
            icon: 'info',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
              Swal.showLoading()
            },
          })
          try {
            const response = await api.delete(`/designations/${designation.id}`)
            if (response.data.success) {
              Swal.fire({
                title: 'Designation deleted successfully!',
                icon: 'success',
                timer: 1200,
                showConfirmButton: false,
              })
              Swal.close()
              await this.fetchDesignations({ page: 1, limit: 10 })
            }
          } catch (error: any) {
            console.error('Error deleting designation:', error)
            Swal.fire({
              title: 'Error deleting designation!',
              text: error.response?.data?.message || 'Failed to delete designation',
              icon: 'error',
              timer: 1200,
              showConfirmButton: false,
            })
            Swal.close()
          }
        }
      })
    },
  },
})
