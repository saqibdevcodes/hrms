import { defineStore } from 'pinia'
import api from '@/utils/axios'
import Swal from 'sweetalert2'
import type { Department } from '@/services/employeeService'

export const useDepartmentManagementStore = defineStore('departmentManagement', {
  state: () => ({
    departments: [] as Department[],
    isLoading: false,
    modalMode: 'create' as 'create' | 'edit' | 'view',
    isSubmitting: false,
    selectedDepartment: null as unknown as Department | undefined,
    showCreateModal: false,
    showEditModal: false,
    showViewModal: false,
    showModal: false,
    totalRecords: 0,
    totalPages: 0,
    currentPage: 1,
    pagination: true,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 20, 50, 100],
    formData: {
      name: '',
      description: '',
      manager: '',
      isActive: true,
      companyIds: [] as string[],
    },
  }),
  actions: {
    async fetchDepartments(filters?: { page?: number; limit?: number }) {
      this.isLoading = true
      try {
        const response = await api.get(
          `/departments?page=${filters?.page || 1}&limit=${filters?.limit || 10}`,
        )
        if (response.data.success) {
          this.departments = response.data.data.departments
          this.totalPages = response.data.data.pagination?.totalPages ?? 1
          this.currentPage = response.data.data.pagination?.page ?? 1
          this.totalRecords = response.data.data.pagination?.totalRecords ?? 0
        }
      } catch (error: any) {
        console.error('Error fetching departments:', error)
      } finally {
        this.isLoading = false
      }
    },
    resetForm() {
      this.formData = {
        name: '',
        description: '',
        manager: '',
        isActive: true,
        companyIds: [],
      }
    },
    async fetchDepartmentDetails(id: string) {
      try {
        const response = await api.get(`/departments/${id}`)
        if (response.data.success) {
          return response.data.data.department
        }
      } catch (error: any) {
        console.error('Error fetching department details:', error)
      }
      return null
    },
    openCreateModal() {
      this.resetForm()
      this.modalMode = 'create'
      this.showModal = true
    },
    editDepartment(department: any) {
      this.resetForm()
      this.formData = {
        name: department.name,
        description: department.description || '',
        manager: department.manager || '',
        isActive: department.isActive,
        companyIds: department.companyAssignments?.map((item: any) => item.companyId) || [],
      }
      this.selectedDepartment = department
      this.modalMode = 'edit'
      this.showModal = true
    },

    async viewDepartment(department: any) {
      // loading here
      Swal.fire({
        title: 'Loading department details...',
        icon: 'info',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading()
        },
      })
      try {
        const details = await this.fetchDepartmentDetails(department.id)
        if (details) {
          this.formData = {
            name: details.name,
            description: details.description || '',
            manager: details.manager || '',
            isActive: details.isActive,
            companyIds: details.companyAssignments?.map((item: any) => item.companyId) || [],
          }
          this.selectedDepartment = details
          this.modalMode = 'view'
          this.showModal = true
        }
      } catch (error: any) {
        console.error('Error fetching department details:', error)
        Swal.fire({
          title: 'Error fetching department details!',
          text: error.response?.data?.message || 'Failed to fetch department details',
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
      this.selectedDepartment = undefined
      this.resetForm()
    },
    async submitForm() {
      this.isSubmitting = true
      try {
        const payload = {
          name: this.formData.name,
          description: this.formData.description || null,
          manager: this.formData.manager || null,
          companyIds: this.formData.companyIds,
          ...(this.modalMode === 'edit' && { isActive: this.formData.isActive }),
        }

        let response
        if (this.modalMode === 'create') {
          response = await api.post('/departments', payload)
        } else {
          response = await api.put(`/departments/${this.selectedDepartment?.id}`, payload)
        }

        if (response.data.success) {
          Swal.fire({
            title:
              this.modalMode === 'create'
                ? 'Department created successfully!'
                : 'Department updated successfully!',
            icon: 'success',
            timer: 1200,
            showConfirmButton: false,
          })
          this.closeModal()
          this.fetchDepartments()
        }
      } catch (error: any) {
        Swal.fire({
          title: 'Error submitting form!',
          text: error.response?.data?.message || 'Failed to save department',
          icon: 'error',
          timer: 1200,
          showConfirmButton: false,
        })
        console.error('Error submitting form:', error)

        if (error.response?.data?.errors) {
          Swal.fire({
            title: 'Error submitting form!',
            text: error.response?.data?.message || 'Failed to save department',
            icon: 'error',
            timer: 1200,
            showConfirmButton: false,
          })
        }
      } finally {
        this.isSubmitting = false
      }
    },

    async toggleDepartmentStatus(department: any) {
      // confirm before toggling
      Swal.fire({
        title: 'Are you sure you want to toggle the status of this department?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, toggle it!',
        confirmButtonColor: '#d33',
        cancelButtonText: 'Cancel',
        cancelButtonColor: '#3085d6',
      }).then(async (result: any) => {
        if (result.isConfirmed) {
          // loading here
          Swal.fire({
            title: 'Toggling department status...',
            icon: 'info',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
              Swal.showLoading()
            },
          })
          try {
            const response = await api.patch(`/departments/${department.id}/toggle`)
            if (response.data.success) {
              Swal.fire({
                title: response.data.message,
                icon: 'success',
                timer: 1200,
                showConfirmButton: false,
              })
            }
            // Swal.close()
            await this.fetchDepartments({ page: 1, limit: 10 })
          } catch (error: any) {
            console.error('Error toggling department status:', error)
            Swal.fire({
              title: 'Error toggling department status!',
              text: error.response?.data?.message || 'Failed to update department status',
              icon: 'error',
              timer: 1200,
              showConfirmButton: false,
            })
            Swal.close()
          }
        }
      })
    },

    async deleteDepartment(department: any) {
      if (department._count?.users > 0) {
        Swal.fire({
          title: 'Cannot delete department with assigned employees',
          icon: 'error',
          timer: 1200,
          showConfirmButton: false,
        })
        return
      }

      Swal.fire({
        title: `Are you sure you want to delete "${department.name}"? This action cannot be undone.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        confirmButtonColor: '#d33',
        cancelButtonText: 'Cancel',
        cancelButtonColor: '#3085d6',
      }).then(async (result: any) => {
        // loading here
        Swal.fire({
          title: 'Deleting department...',
          icon: 'info',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading()
          },
        })
        if (result.isConfirmed) {
          try {
            const response = await api.delete(`/departments/${department.id}`)
            if (response.data.success) {
              Swal.fire({
                title: 'Department deleted successfully!',
                icon: 'success',
                timer: 1200,
                showConfirmButton: false,
              })
              Swal.close()
              await this.fetchDepartments({ page: 1, limit: 10 })
            }
          } catch (error: any) {
            console.error('Error deleting department:', error)
            Swal.fire({
              title: 'Error deleting department!',
              text: error.response?.data?.message || 'Failed to delete department',
              icon: 'error',
              timer: 1200,
              showConfirmButton: false,
            })
            Swal.close()
          }
        }
      })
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
  },
})
