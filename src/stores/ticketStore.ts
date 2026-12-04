import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import api from '../utils/axios'
import type {
  CreateTicketInput,
  Ticket,
  TicketFilters,
  TicketMeta,
  TicketStatus,
  TicketSummary,
} from '../types/ticketTypes'

const emptySummary = (): TicketSummary => ({
  total: 0,
  open: 0,
  assignedToMe: 0,
  requestedByMe: 0,
  teamTickets: 0,
  unassigned: 0,
  overdue: 0,
  resolvedThisMonth: 0,
  avgFirstResponseMinutes: 0,
})

const emptyMeta = (): TicketMeta => ({
  categories: [],
  assignableUsers: [],
  agents: [],
  companies: [],
  statuses: [],
  priorities: [],
  impacts: [],
  canManage: false,
  canAssign: true,
  isLineManager: false,
})

export const useTicketStore = defineStore('tickets', () => {
  const tickets = ref<Ticket[]>([])
  const selectedTicket = ref<Ticket | null>(null)
  const summary = ref<TicketSummary>(emptySummary())
  const meta = ref<TicketMeta>(emptyMeta())
  const loading = ref(false)
  const detailLoading = ref(false)
  const saving = ref(false)
  const error = ref<string | null>(null)
  const pagination = ref({ page: 1, limit: 20, total: 0, totalPages: 0, hasNext: false, hasPrev: false })

  const hasTickets = computed(() => tickets.value.length > 0)

  const captureError = (err: any, fallback: string) => {
    const message = err?.response?.data?.message || err?.message || fallback
    error.value = message
    return new Error(message)
  }

  const fetchTickets = async (filters: TicketFilters) => {
    loading.value = true
    error.value = null
    try {
      const params: Record<string, string | number | boolean> = {
        page: filters.page,
        limit: filters.limit,
        scope: filters.scope,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      }
      if (filters.search.trim()) params.search = filters.search.trim()
      if (filters.status) params.status = filters.status
      if (filters.priority) params.priority = filters.priority
      if (filters.categoryId) params.categoryId = filters.categoryId
      if (filters.companyId) params.companyId = filters.companyId
      if (filters.assigneeId) params.assigneeId = filters.assigneeId
      if (filters.overdue) params.overdue = true
      const response = await api.get('/tickets', { params })
      tickets.value = response.data.data.tickets
      pagination.value = response.data.data.pagination
      return tickets.value
    } catch (err) {
      tickets.value = []
      throw captureError(err, 'Failed to load tickets')
    } finally {
      loading.value = false
    }
  }

  const fetchSummary = async () => {
    try {
      const response = await api.get('/tickets/summary')
      summary.value = response.data.data
      return summary.value
    } catch (err) {
      throw captureError(err, 'Failed to load ticket summary')
    }
  }

  const fetchMeta = async (companyId?: string) => {
    try {
      const response = await api.get('/tickets/meta', { params: companyId ? { companyId } : {} })
      meta.value = response.data.data
      return meta.value
    } catch (err) {
      throw captureError(err, 'Failed to load ticket options')
    }
  }

  const fetchTicket = async (ticketId: string) => {
    detailLoading.value = true
    error.value = null
    try {
      const response = await api.get(`/tickets/${ticketId}`)
      selectedTicket.value = response.data.data
      const index = tickets.value.findIndex((ticket) => ticket.id === ticketId)
      if (index >= 0) tickets.value[index] = { ...tickets.value[index], ...selectedTicket.value }
      return selectedTicket.value
    } catch (err) {
      throw captureError(err, 'Failed to load ticket')
    } finally {
      detailLoading.value = false
    }
  }

  const createTicket = async (input: CreateTicketInput) => {
    saving.value = true
    error.value = null
    try {
      const form = new FormData()
      form.append('subject', input.subject)
      form.append('description', input.description)
      form.append('categoryId', input.categoryId)
      form.append('priority', input.priority)
      form.append('impact', input.impact)
      form.append('contactPreference', input.contactPreference)
      if (input.customCategory) form.append('customCategory', input.customCategory)
      if (input.companyId) form.append('companyId', input.companyId)
      if (input.assigneeIds.length) form.append('assigneeIds', JSON.stringify(input.assigneeIds))
      input.attachments.forEach((file) => form.append('attachments', file))
      const response = await api.post('/tickets', form)
      tickets.value.unshift(response.data.data)
      return response.data
    } catch (err) {
      throw captureError(err, 'Failed to create ticket')
    } finally {
      saving.value = false
    }
  }

  const updateTicket = async (ticketId: string, payload: Record<string, unknown>) => {
    saving.value = true
    try {
      const response = await api.patch(`/tickets/${ticketId}`, payload)
      selectedTicket.value = response.data.data
      return response.data
    } catch (err) {
      throw captureError(err, 'Failed to update ticket')
    } finally {
      saving.value = false
    }
  }

  const assignTicket = async (ticketId: string, assigneeIds: string[]) => {
    saving.value = true
    try {
      const response = await api.post(`/tickets/${ticketId}/assign`, { assigneeIds })
      selectedTicket.value = response.data.data
      return response.data
    } catch (err) {
      throw captureError(err, 'Failed to assign ticket')
    } finally {
      saving.value = false
    }
  }

  const changeStatus = async (
    ticketId: string,
    status: TicketStatus,
    resolutionSummary?: string,
    rootCause?: string,
  ) => {
    saving.value = true
    try {
      const response = await api.post(`/tickets/${ticketId}/status`, {
        status,
        resolutionSummary,
        rootCause,
      })
      selectedTicket.value = response.data.data
      return response.data
    } catch (err) {
      throw captureError(err, 'Failed to update status')
    } finally {
      saving.value = false
    }
  }

  const addComment = async (ticketId: string, body: string, isInternal: boolean, attachments: File[]) => {
    saving.value = true
    try {
      const form = new FormData()
      form.append('body', body)
      form.append('isInternal', String(isInternal))
      attachments.forEach((file) => form.append('attachments', file))
      const response = await api.post(`/tickets/${ticketId}/comments`, form)
      selectedTicket.value = response.data.data.ticket
      return response.data
    } catch (err) {
      throw captureError(err, 'Failed to add reply')
    } finally {
      saving.value = false
    }
  }

  const setWatching = async (ticketId: string, userId: string, watching: boolean) => {
    saving.value = true
    try {
      const response = watching
        ? await api.post(`/tickets/${ticketId}/watchers`, { userId })
        : await api.delete(`/tickets/${ticketId}/watchers/${userId}`)
      selectedTicket.value = response.data.data
      return response.data
    } catch (err) {
      throw captureError(err, 'Failed to update watchers')
    } finally {
      saving.value = false
    }
  }

  const rateTicket = async (ticketId: string, rating: number, comment: string) => {
    saving.value = true
    try {
      const response = await api.post(`/tickets/${ticketId}/rating`, { rating, comment })
      selectedTicket.value = response.data.data
      return response.data
    } catch (err) {
      throw captureError(err, 'Failed to save feedback')
    } finally {
      saving.value = false
    }
  }

  const clearSelected = () => {
    selectedTicket.value = null
  }

  return {
    tickets,
    selectedTicket,
    summary,
    meta,
    pagination,
    loading,
    detailLoading,
    saving,
    error,
    hasTickets,
    fetchTickets,
    fetchSummary,
    fetchMeta,
    fetchTicket,
    createTicket,
    updateTicket,
    assignTicket,
    changeStatus,
    addComment,
    setWatching,
    rateTicket,
    clearSelected,
  }
})
