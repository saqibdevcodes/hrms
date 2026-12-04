import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/utils/axios'

export interface LoanRecord {
  id: number
  employeeId: string
  amount: number
  tenure: number // in months
  reason: string
  status: 'Pending' | 'Approved' | 'Rejected'
  createdAt: string
  updatedAt: string
}

export const useLoanStore = defineStore('loan', {
  state: () => ({
    loanRecords: ref<LoanRecord[]>([]),
    isLoading: ref(false),
  }),

  actions: {
    async fetchLoanRecords() {
      const response = await api.get<LoanRecord[]>('/loans')
      this.loanRecords = response.data
    },

    async createLoanRecord(
      loanRecord: Omit<LoanRecord, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
    ) {
      const response = await api.post<LoanRecord>('/loans', loanRecord)
      this.loanRecords.push(response.data)
    },
  },

  getters: {
    loanStats: (state) => {
      const pending = state.loanRecords.filter((l) => l.status === 'Pending').length
      const approved = state.loanRecords.filter((l) => l.status === 'Approved').length
      const rejected = state.loanRecords.filter((l) => l.status === 'Rejected').length
      return { pending, approved, rejected }
    },
  },
})
