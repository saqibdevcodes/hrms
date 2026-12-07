// src/stores/pdrStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { PdrService } from '@/services/pdrService'
import type {
  PdrRecord,
  PdrRecordResponse,
  PdrOverallSummary,
  CreatePdrData,
  BulkPdrData,
  UpdatePdrAssignmentsData,
  PdrHierarchyRecord,
  PdrCycle,
  CreatePdrCycleData,
} from '@/types/pdrTypes'

export const usePdrStore = defineStore('pdr', () => {
  // --- State ---
  const records = ref<PdrRecord[]>([])
  const hierarichalRecords = ref<PdrHierarchyRecord[]>([])
  const selected = ref<PdrRecord | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const directorPdrLists = ref({
    ownPdrs: [] as PdrRecord[],
    directorReviewPdrs: [] as PdrRecord[],
    lineManagerReviewPdrs: [] as PdrRecord[],
  })
  const pagination = ref<PdrRecordResponse['pagination']>({
    currentPage: 1,
    totalPages: 0,
    totalRecords: 0,
    limit: 100,
  })
  const summary = ref<PdrOverallSummary | null>(null)
  const cycles = ref<PdrCycle[]>([])

  async function fetchPdrCycles() {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.getPdrCycles()
      cycles.value = res.data
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to fetch PDR cycles'
      console.error('Error fetching PDR cycles:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function createPdrCycle(data: CreatePdrCycleData) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.createPdrCycle(data)
      cycles.value = [res.data, ...cycles.value]
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to create PDR cycle'
      console.error('Error creating PDR cycle:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Fetch PDRs with pagination and filters
   */
  async function fetchPdrs(params?: {
    page?: number
    limit?: number
    status?: string
    cycle?: string
    section?: 'mine' | 'team' | 'all'
    includeSummary?: boolean
    department?: string
    search?: string
    companyId?: string
  }) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.getPdrRecords(params)
      records.value = res.data
      directorPdrLists.value = res.directorPdrLists ?? {
        ownPdrs: [],
        directorReviewPdrs: [],
        lineManagerReviewPdrs: [],
      }

      hierarichalRecords.value = res.teamHierarchy ?? []
      pagination.value = res.pagination
      summary.value = res.summary ?? null
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to fetch PDR records'
      console.error('Error fetching PDRs:', err)
    } finally {
      loading.value = false
    }
  }

  /**
   * Fetch single PDR by ID with full details
   */
  async function fetchPdrById(id: number) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.getPdrById(id)
      selected.value = res.data
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to fetch PDR'
      console.error('Error fetching PDR:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Create new PDR
   */
  async function createPdr(data: CreatePdrData) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.createPdr(data)
      // Refresh the list after creation
      await fetchPdrs()
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to create PDR'
      console.error('Error creating PDR:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Create bulk PDRs
   */
  async function createBulkPdrs(data: BulkPdrData) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.createBulkPdrs(data)
      // Refresh the list after creation
      await fetchPdrs()
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to create bulk PDRs'
      console.error('Error creating bulk PDRs:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updatePdrAssignments(pdrId: number, data: UpdatePdrAssignmentsData) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.updatePdrAssignments(pdrId, data)
      if (res.data) {
        const idx = records.value.findIndex((r) => r.id === pdrId)
        if (idx !== -1) {
          records.value[idx] = { ...records.value[idx], ...res.data }
        }
        if (selected.value?.id === pdrId) {
          selected.value = { ...selected.value, ...res.data }
        }
      }
      return res
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to update assignments'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Start filling PDR
   */
  async function startFilling(pdrId: number, comment?: string) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.startFilling(pdrId, comment)
      // Update the selected PDR if it's the one being edited
      if (selected.value?.id === pdrId) {
        selected.value = res.data
      }
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to start filling PDR'
      console.error('Error starting PDR:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Submit PDR
   */
  async function submitPdr(pdrId: number, comment?: string) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.submitPdr(pdrId, comment)
      if (selected.value?.id === pdrId) {
        selected.value = res.data
      }
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to submit PDR'
      console.error('Error submitting PDR:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * HR Approve PDR
   */
  async function approvePdr(pdrId: number, comment?: string) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.approvePdr(pdrId, comment)
      if (selected.value?.id === pdrId) {
        selected.value = res.data
      }
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to approve PDR'
      console.error('Error approving PDR:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * HR Revert PDR
   */
  async function revertPdr(pdrId: number, message: string, comment?: string) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.revertPdr(pdrId, message, comment)
      if (selected.value?.id === pdrId) {
        selected.value = res.data
      }
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to revert PDR'
      console.error('Error reverting PDR:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Employee Acknowledge PDR
   */
  async function acknowledgePdr(pdrId: number, disagree: boolean = false, comment?: string) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.acknowledgePdr(pdrId, disagree, comment)
      if (selected.value?.id === pdrId) {
        selected.value = res.data
      }
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to acknowledge PDR'
      console.error('Error acknowledging PDR:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Director Review PDR
   */
  async function directorReview(pdrId: number, comment?: string) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.directorReview(pdrId, comment)
      if (selected.value?.id === pdrId) {
        selected.value = res.data
      }
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to submit director review'
      console.error('Error in director review:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Update PDR content
   */
  async function updatePdrContent(pdrId: number, data: any) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.updatePdrContent(pdrId, data)
      return res.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to update PDR content'
      console.error('Error updating PDR content:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Delete PDR
   */
  async function deletePdr(pdrId: number) {
    loading.value = true
    error.value = null
    try {
      await PdrService.deletePdr(pdrId)
      // Remove from records array
      records.value = records.value.filter((pdr) => pdr.id !== pdrId)
      // Clear selected if it was the deleted PDR
      if (selected.value?.id === pdrId) {
        selected.value = null
      }
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to delete PDR'
      console.error('Error deleting PDR:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Clear selected PDR
   */
  function clearSelected() {
    selected.value = null
  }

  /**
   * Clear error
   */
  function clearError() {
    error.value = null
  }

  /**
   * Save PDR form data
   */
  async function savePdrFormData(pdrId: number, formData: any) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.savePdrFormData(pdrId, formData)
      // Optionally refresh the PDR data after saving
      if (selected.value?.id === pdrId) {
        await fetchPdrById(pdrId)
      }
      return res
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to save PDR form data'
      console.error('Error saving PDR form data:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Resolve/mark a comment as addressed
   */
  async function resolveComment(commentId: number) {
    try {
      await PdrService.resolveComment(commentId)
    } catch (err: any) {
      console.error('Error resolving comment:', err)
      // Don't throw error, just log it - this shouldn't block submission
    }
  }



  async function updatePdrDeadlines(pdrId: number, data: any) {
    loading.value = true
    error.value = null
    try {
      const res = await PdrService.updatePdrDeadlines(pdrId, data)
      // Update the record in the list if present
      const idx = records.value.findIndex(r => r.id === pdrId)
      if (idx !== -1 && res.data) {
        records.value[idx] = { ...records.value[idx], ...res.data }
      }
      return res
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Failed to update deadlines'
      throw err
    } finally {
      loading.value = false
    }
  }




  return {
    // state
    records,
    selected,
    loading,
    error,
    pagination,
    summary,
    cycles,
    hierarichalRecords,
    directorPdrLists,
    // actions
    fetchPdrs,
    fetchPdrCycles,
    createPdrCycle,
    fetchPdrById,
    createPdr,
    createBulkPdrs,
    updatePdrAssignments,
    startFilling,
    submitPdr,
    approvePdr,
    revertPdr,
    acknowledgePdr,
    directorReview,
    updatePdrContent,
    deletePdr,
    savePdrFormData,
    resolveComment,
    updatePdrDeadlines,
    clearSelected,
    clearError,
  }
})
