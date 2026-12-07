import api from '../utils/axios'
import type {
  PdrRecord,
  PdrRecordResponse,
  CreatePdrData,
  BulkPdrData,
  PdrCycle,
  CreatePdrCycleData,
  UpdatePdrAssignmentsData,
  PdrExportFilters,
  PdrExportPreview,
} from '../types/pdrTypes'

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  meta?: {
    timestamp: string
  }
}

export interface PdrStatistics {
  total: number
  completed: number
  pending: number
  pendingAtEmployee: number
  pendingAtManager: number
  pendingAtDirector: number
  pendingAtHR: number
  completionRate: string
}

export interface AssignableReviewer {
  id: string
  firstName: string
  lastName: string
  officialEmail?: string
  role?: string
  userRank?: string
}

export interface AssignableReviewersResponse {
  lineManagers: AssignableReviewer[]
  managingPartners: AssignableReviewer[]
}

export class PdrService {
  static async getPdrCycles(): Promise<{ success: boolean; data: PdrCycle[] }> {
    try {
      const response = await api.get<{ success: boolean; data: PdrCycle[] }>('/pdr/cycles')
      return response.data
    } catch (error) {
      console.error('Error fetching PDR cycles:', error)
      throw error
    }
  }

  static async createPdrCycle(data: CreatePdrCycleData): Promise<ApiResponse<PdrCycle>> {
    try {
      const response = await api.post<ApiResponse<PdrCycle>>('/pdr/cycles', data)
      return response.data
    } catch (error) {
      console.error('Error creating PDR cycle:', error)
      throw error
    }
  }

  /**
   * Fetch all PDR records with pagination and filtering
   */
  static async getPdrRecords(params?: {
    page?: number
    limit?: number
    status?: string
    cycle?: string
    section?: 'mine' | 'team' | 'all'
    includeSummary?: boolean
    department?: string
    search?: string
    companyId?: string
  }): Promise<PdrRecordResponse> {
    try {
      const response = await api.get<PdrRecordResponse>('/pdr', { params })
      return response.data
    } catch (error) {
      console.error('Error fetching PDR records:', error)
      throw error
    }
  }

  /**
   * Get single PDR by ID with all details
   */
  static async getPdrById(id: number): Promise<{ success: boolean; data: PdrRecord }> {
    try {
      const response = await api.get<{ success: boolean; data: PdrRecord }>(`/pdr/${id}`)
      return response.data
    } catch (error) {
      console.error('Error fetching PDR:', error)
      throw error
    }
  }

  /**
   * Create new PDR for a specific employee (HR only)
   */
  static async createPdr(data: CreatePdrData): Promise<ApiResponse<PdrRecord>> {
    try {
      const response = await api.post<ApiResponse<PdrRecord>>('/pdr', data)
      return response.data
    } catch (error) {
      console.error('Error creating PDR:', error)
      throw error
    }
  }

  /**
   * Create bulk PDRs (HR only)
   */
  static async createBulkPdrs(data: BulkPdrData): Promise<ApiResponse<any>> {
    try {
      const response = await api.post<ApiResponse<any>>('/pdr/bulk', data)
      return response.data
    } catch (error) {
      console.error('Error creating bulk PDRs:', error)
      throw error
    }
  }

  static async getAssignableReviewers(): Promise<ApiResponse<AssignableReviewersResponse>> {
    try {
      const response = await api.get<ApiResponse<AssignableReviewersResponse>>(
        '/pdr/assignable-reviewers',
      )
      return response.data
    } catch (error) {
      console.error('Error fetching assignable PDR reviewers:', error)
      throw error
    }
  }

  static async updatePdrAssignments(
    pdrId: number,
    data: UpdatePdrAssignmentsData,
  ): Promise<ApiResponse<PdrRecord>> {
    try {
      const response = await api.patch<ApiResponse<PdrRecord>>(`/pdr/${pdrId}/assignments`, data)
      return response.data
    } catch (error) {
      console.error('Error updating PDR assignments:', error)
      throw error
    }
  }

  /**
   * Start filling PDR
   */
  static async startFilling(pdrId: number, comment?: string): Promise<ApiResponse<PdrRecord>> {
    try {
      const response = await api.post<ApiResponse<PdrRecord>>(`/pdr/${pdrId}/start-filling`, {
        comment,
      })
      return response.data
    } catch (error) {
      console.error('Error starting PDR filling:', error)
      throw error
    }
  }

  /**
   * Submit PDR (Employee or Manager)
   */
  static async submitPdr(pdrId: number, comment?: string): Promise<ApiResponse<PdrRecord>> {
    try {
      const response = await api.post<ApiResponse<PdrRecord>>(`/pdr/${pdrId}/submit`, {
        comment,
      })
      return response.data
    } catch (error) {
      console.error('Error submitting PDR:', error)
      throw error
    }
  }

  /**
   * HR Approve PDR
   */
  static async approvePdr(pdrId: number, comment?: string): Promise<ApiResponse<PdrRecord>> {
    try {
      const response = await api.post<ApiResponse<PdrRecord>>(`/pdr/${pdrId}/approve`, {
        comment,
      })
      return response.data
    } catch (error) {
      console.error('Error approving PDR:', error)
      throw error
    }
  }

  /**
   * HR Revert PDR
   */
  static async revertPdr(
    pdrId: number,
    message: string,
    comment?: string,
  ): Promise<ApiResponse<PdrRecord>> {
    try {
      const response = await api.post<ApiResponse<PdrRecord>>(`/pdr/${pdrId}/revert`, {
        message,
        comment,
      })
      return response.data
    } catch (error) {
      console.error('Error reverting PDR:', error)
      throw error
    }
  }

  /**
   * Employee Acknowledge PDR
   */
  static async acknowledgePdr(
    pdrId: number,
    disagree: boolean = false,
    comment?: string,
  ): Promise<ApiResponse<PdrRecord>> {
    try {
      const response = await api.post<ApiResponse<PdrRecord>>(`/pdr/${pdrId}/acknowledge`, {
        disagree,
        comment,
      })
      return response.data
    } catch (error) {
      console.error('Error acknowledging PDR:', error)
      throw error
    }
  }

  /**
   * Director Review PDR
   */
  static async directorReview(pdrId: number, comment?: string): Promise<ApiResponse<PdrRecord>> {
    try {
      const response = await api.post<ApiResponse<PdrRecord>>(`/pdr/${pdrId}/director-review`, {
        comment,
      })
      return response.data
    } catch (error) {
      console.error('Error submitting director review:', error)
      throw error
    }
  }

  /**
   * Update PDR content
   */
  static async updatePdrContent(
    pdrId: number,
    data: {
      personalQualities?: any
      goalsTasks?: any[]
      comments?: string
      overallComments?: string
    },
  ): Promise<ApiResponse<any>> {
    try {
      const response = await api.put<ApiResponse<any>>(`/pdr/${pdrId}/content`, data)
      return response.data
    } catch (error) {
      console.error('Error updating PDR content:', error)
      throw error
    }
  }

  /**
   * Save PDR form data (Part 1 and Part 2)
   */
  static async savePdrFormData(
    pdrId: number,
    data: {
      employeeType?: string
      part1?: {
        ratings: {
          communication: number
          innovation: number
          work_ethics: number
          teamwork: number
          maturity: number
          initiative: number
          self_management: number
          customer_focus: number
          sense_of_responsibilities: number
          accountability: number
          work_knowledge: number
          attendance: number
          leadership: number
        }
        employeeRemarks: string
        managerRemarks?: string
      }
      part2?: {
        goals: {
          id?: number
          task: string
          employee_self_rating: number
          linemanager_rating: number
        }[]
        employeeRemarks?: string
        managerRemarks?: string
      }
      managerRecommendations?: {
        trainingRequired: boolean
        trainingDescription?: string
        promotionRecommended: boolean
        promotionDescription?: string
      }
      directorOverallComment?: string
      pdr_timeline?: string
      expectedLastModifiedAt?: string
    },
  ): Promise<ApiResponse<any>> {
    try {
      const response = await api.post<ApiResponse<any>>(`/pdr/${pdrId}/save-form`, data)
      return response.data
    } catch (error) {
      console.error('Error saving PDR form data:', error)
      throw error
    }
  }

  /**
   * Delete PDR (HR only)
   */
  static async deletePdr(pdrId: number): Promise<ApiResponse<any>> {
    try {
      const response = await api.delete<ApiResponse<any>>(`/pdr/${pdrId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting PDR:', error)
      throw error
    }
  }

  /**
   * Resolve/mark a revert comment as addressed
   */
  static async resolveComment(commentId: number): Promise<ApiResponse<any>> {
    try {
      const response = await api.patch<ApiResponse<any>>(`/pdr/comment/${commentId}/resolve`)
      return response.data
    } catch (error) {
      console.error('Error resolving comment:', error)
      throw error
    }
  }

  /**
   * Get PDR statistics for dashboard
   */
  static async getPdrStatistics(params?: {
    cycle?: string
    departmentId?: string
    companyId?: string
  }): Promise<{ success: boolean; data: PdrStatistics }> {
    try {
      const response = await api.get<{ success: boolean; data: PdrStatistics }>('/pdr/statistics', {
        params,
      })
      return response.data
    } catch (error) {
      console.error('Error fetching PDR statistics:', error)
      throw error
    }
  }

  /**
   * Preview the PDR export size for the selected filters
   * (employees / PDR record counts shown in the export dialog).
   */
  static async previewPdrExport(
    filters: PdrExportFilters,
  ): Promise<{ success: boolean; data: PdrExportPreview }> {
    try {
      const response = await api.post<{ success: boolean; data: PdrExportPreview }>(
        '/pdr/export/preview',
        filters,
      )
      return response.data
    } catch (error) {
      console.error('Error previewing PDR export:', error)
      throw error
    }
  }

  /**
   * Export PDR records as a professional Excel workbook (HR/Admin only).
   * Downloads the returned file and uses the server-provided filename.
   */
  static async exportPdrs(filters: PdrExportFilters): Promise<{ filename: string }> {
    try {
      const response = await api.post('/pdr/export', filters, {
        responseType: 'blob',

        // No frontend timeout for a potentially large export
        timeout: 0,
      })

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      })

      const contentDisposition = response.headers['content-disposition']
      const filenameMatch = contentDisposition?.match(/filename="?([^";]+)"?/)

      const filename =
        filenameMatch?.[1] ||
        `PDR_Export_${new Date().toISOString().slice(0, 10)}.xlsx`

      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      return { filename }
    } catch (error) {
      // Blob error responses hide the JSON body — unwrap it for a clear message
      const axiosError = error as {
        response?: { data?: { message?: string } | Blob }
        message?: string
      }
      let message = axiosError?.message || 'Failed to export PDR data'
      if (axiosError?.response?.data instanceof Blob) {
        try {
          const parsed = JSON.parse(await axiosError.response.data.text()) as { message?: string }
          if (parsed?.message) message = parsed.message
        } catch {
          /* keep fallback message */
        }
      } else if (axiosError?.response?.data?.message) {
        message = axiosError.response.data.message
      }
      console.error('Error exporting PDR data:', error)
      throw new Error(message)
    }
  }


  static async updatePdrDeadlines(
    pdrId: number,
    data: {
      pdr_timeline?: string | null
      phaseDeadlines?: {
        employeeAccess:          { noRestriction: boolean; deadline?: string | null }
        hrEmployeeApproval:      { noRestriction: boolean; deadline?: string | null }
        managerAccess:           { noRestriction: boolean; deadline?: string | null }
        hrManagerApproval:       { noRestriction: boolean; deadline?: string | null }
        directorReview:          { noRestriction: boolean; deadline?: string | null }
        employeeAcknowledgement: { noRestriction: boolean; deadline?: string | null }
      }
    },
  ): Promise<ApiResponse<any>> {
    try {
      const response = await api.patch<ApiResponse<any>>(`/pdr/${pdrId}/deadlines`, data)
      return response.data
    } catch (error) {
      console.error('Error updating PDR deadlines:', error)
      throw error
    }
  }



}
