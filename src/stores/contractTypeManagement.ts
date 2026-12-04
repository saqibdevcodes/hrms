import { defineStore } from 'pinia'
import api from '@/utils/axios'
import Swal from 'sweetalert2'

export interface ContractType {
  id: string
  name: string
  description?: string
  isActive: boolean
  duration: number | null
  durationUnit: 'MONTH' | 'YEAR'
  createdAt: string
  updatedAt: string
  companyIds?: string[]
  companyAssignments?: Array<{ companyId: string; company: { id: string; name: string } }>
}

type ContractTypeForm = Pick<ContractType, 'name' | 'description' | 'isActive' | 'durationUnit'> & {
  duration: number | ''
  companyIds: string[]
}

export const useContractTypeManagementStore = defineStore('contractTypeManagement', {
  state: () => ({
    contractTypes: [],
    isLoading: false,
    showModal: false,
    modalMode: 'add' as 'add' | 'edit' | 'view',
    formData: {
      name: '',
      description: '',
      duration: '',
      durationUnit: 'MONTH',
      isActive: true,
      companyIds: [],
    } as ContractTypeForm,
    statusFilter: '' as string,
    searchQuery: '' as string,
    selectedContractType: null as unknown as ContractType | undefined,
    totalRecords: 0,
    totalPages: 0,
    currentPage: 1,
    pagination: true,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 20, 50, 100],
  }),
  actions: {
    async fetchContractTypes(filters?: { page?: number; limit?: number }) {
      this.isLoading = true
      try {
        const response = await api.get(
          `/contract-types?page=${filters?.page}&limit=${filters?.limit}`,
        )
        this.contractTypes = response.data.data.contractTypes
        this.totalRecords = response.data.data.pagination?.total ?? this.contractTypes.length
        this.totalPages = response.data.data.pagination?.pages ?? 1
        this.currentPage = response.data.data.pagination?.page ?? 1
      } catch (error: any) {
        console.error('Error fetching contract types:', error)
      } finally {
        this.isLoading = false
      }
    },
    openModal(mode: 'add' | 'edit' | 'view', contractType?: any) {
      this.modalMode = mode
      this.selectedContractType = contractType

      if (mode === 'add') {
        Object.assign(this.formData, {
          name: '',
          description: '',
          duration: '',
          durationUnit: 'MONTH',
          isActive: true,
          companyIds: [],
        })
      } else if (contractType) {
        Object.assign(this.formData, {
          name: contractType.name,
          description: contractType.description,
          duration: contractType.duration ?? '',
          durationUnit: contractType.durationUnit ?? 'MONTH',
          isActive: contractType.isActive,
          companyIds: contractType.companyAssignments?.map((item: any) => item.companyId) || [],
        })
      }

      this.showModal = true
    },

    closeModal() {
      this.showModal = false
      this.selectedContractType = undefined
    },

    async submitForm() {
      const { duration, durationUnit } = this.formData
      if (
        typeof duration !== 'number' ||
        !Number.isInteger(duration) ||
        duration < 1 ||
        duration > 120 ||
        !['MONTH', 'YEAR'].includes(durationUnit)
      ) {
        await Swal.fire({
          title: 'Invalid duration',
          text: 'Enter a whole number between 1 and 120 and select Months or Years.',
          icon: 'error',
        })
        return
      }

      this.isLoading = true
      try {
        const payload = {
          ...this.formData,
        }

        if (this.modalMode === 'add') {
          await api.post('/contract-types', payload)
        } else if (this.modalMode === 'edit' && this.selectedContractType) {
          await api.put(`/contract-types/${this.selectedContractType.id}`, payload)
        }

        this.closeModal()
        await Swal.fire({
          title: 'Success!',
          text:
            this.modalMode === 'add'
              ? 'Contract type created successfully!'
              : 'Contract type updated successfully!',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
          timer: 2000,
        })
        await this.fetchContractTypes({ page: 1, limit: 10 })
      } catch (error: any) {
        console.error('Error saving contract type:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to save contract type',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      } finally {
        this.isLoading = false
      }
    },

    async toggleStatus(contractType: any) {
      const result = await Swal.fire({
        title: 'Confirm Status Change',
        text: `Do you want to ${contractType.isActive ? 'deactivate' : 'activate'} "${contractType.name}"?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: contractType.isActive ? 'Yes, deactivate' : 'Yes, activate',
        cancelButtonText: 'Cancel',
        confirmButtonColor: contractType.isActive ? '#ef4444' : '#10b981',
        cancelButtonColor: '#6b7280',
      })

      if (!result.isConfirmed) {
        return
      }

      try {
        await api.patch(`/contract-types/${contractType.id}/toggle`)
        Swal.fire({
          title: 'Success!',
          text: `Contract type ${contractType.isActive ? 'deactivated' : 'activated'} successfully!`,
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
          timer: 2000,
        })
        await this.fetchContractTypes({ page: 1, limit: 10 })
      } catch (error: any) {
        console.error('Error toggling contract type status:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to update contract type status',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
      }
    },

    async deleteContractType(contractType: any) {
      if (contractType._count?.users > 0) {
        Swal.fire({
          title: 'Cannot Delete',
          text: `Cannot delete contract type. It has ${contractType._count.users} employee(s) assigned.`,
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
        return
      }

      const result = await Swal.fire({
        title: 'Are you sure?',
        text: `Do you want to delete "${contractType.name}"? This action cannot be undone.`,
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
        await api.delete(`/contract-types/${contractType.id}`)
        Swal.fire({
          title: 'Deleted!',
          text: 'Contract type deleted successfully!',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
        })
        await this.fetchContractTypes({ page: 1, limit: 10 })
      } catch (error: any) {
        console.error('Error deleting contract type:', error)
        Swal.fire({
          title: 'Error',
          text: error.response?.data?.message || 'Failed to delete contract type',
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
