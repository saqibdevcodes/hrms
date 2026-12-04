import { defineStore } from 'pinia'
import api from '@/utils/axios'

export interface Company {
  id: string
  name: string
  description: string | null
  email: string | null
  phone: string | null
  website: string | null
  address: string | null
  isDefault: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count: {
    employees: number
    departments: number
    contractTypes: number
    shifts: number
    leavePolicies: number
    employmentTypes: number
    pdrs: number
  }
}

export interface CompanyEmployeeOption {
  id: string
  employeeId: string | null
  firstName: string
  lastName: string
  email: string
  position: string | null
  department: string | null
  status: string
  isActive: boolean
  assigned: boolean
}

export interface CompanyForm {
  name: string
  description: string
  email: string
  phone: string
  website: string
  address: string
  isActive: boolean
}

export const useCompanyManagementStore = defineStore('companyManagement', {
  state: () => ({
    companies: [] as Company[],
    employees: [] as CompanyEmployeeOption[],
    loading: false,
    employeesLoading: false,
    saving: false,
    totalRecords: 0,
    currentPage: 1,
    totalPages: 1,
  }),
  actions: {
    async fetchCompanies(params: {
      page?: number
      limit?: number
      search?: string
      isActive?: string
    } = {}) {
      this.loading = true
      try {
        const response = await api.get('/companies', { params })
        this.companies = response.data.data.companies
        const pagination = response.data.data.pagination
        this.totalRecords = pagination.total
        this.currentPage = pagination.page
        this.totalPages = pagination.pages
      } finally {
        this.loading = false
      }
    },

    async saveCompany(form: CompanyForm, companyId?: string) {
      this.saving = true
      try {
        const payload = {
          name: form.name.trim(),
          description: form.description.trim() || null,
          email: form.email.trim() || null,
          phone: form.phone.trim() || null,
          website: form.website.trim() || null,
          address: form.address.trim() || null,
          ...(companyId && { isActive: form.isActive }),
        }
        const response = companyId
          ? await api.put(`/companies/${companyId}`, payload)
          : await api.post('/companies', payload)
        return response.data
      } finally {
        this.saving = false
      }
    },

    async deleteCompany(companyId: string) {
      return (await api.delete(`/companies/${companyId}`)).data
    },

    async toggleCompany(companyId: string) {
      return (await api.patch(`/companies/${companyId}/toggle`)).data
    },

    async fetchEmployeeOptions(companyId: string) {
      this.employeesLoading = true
      try {
        const response = await api.get('/companies/employee-options', {
          params: { companyId },
        })
        this.employees = response.data.data.employees
        return this.employees
      } finally {
        this.employeesLoading = false
      }
    },

    async replaceEmployees(companyId: string, employeeIds: string[]) {
      this.saving = true
      try {
        return (
          await api.put(`/companies/${companyId}/employees`, {
            employeeIds,
          })
        ).data
      } finally {
        this.saving = false
      }
    },
  },
})
