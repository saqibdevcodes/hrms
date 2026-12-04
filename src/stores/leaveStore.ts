import type {
  LeaveRequestResponse,
  LeaveType,
  RequestStatus,
  LeaveRequestStats,
  CreateLeaveRequestData,
  UpdateLeaveRequestData,
  LeaveRequest,
} from '@/services/employeeService'
import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'
import { EmployeeService } from '../services/employeeService'
import Swal from 'sweetalert2'

export interface LeaveStats {
  pending: number
  approved: number
  rejected: number
  onLeave: number
}

export const useLeaveStore = defineStore('leave', () => {
  const stats = ref<LeaveRequestStats>({
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    total: 0,
    onLeave: 0,
  })

  const isLoading = ref(false)
  const leaveRequests = ref<LeaveRequest[]>([])
  const pagination = ref<{
    currentPage: number
    totalPages: number
    totalRecords: number
    limit: number
  }>({
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
    limit: 10
  })
  const paginationPageSize = ref(10)
  const actionLoading = ref<Record<string, boolean>>({})
  const statsLoading = ref(false)
  const showCreateModal = ref(false)
  const showEditModal = ref(false)
  const showViewModal = ref(false)
  const selectedRequest = ref<LeaveRequest | null>(null)
  // Reactive data
  const loading = ref(false)
  const formLoading = ref(false)

  // Form data
  const leaveForm = reactive<CreateLeaveRequestData & { id?: string }>({
    leaveType: '' as LeaveType,
    startDate: '',
    endDate: '',
    reason: '',
    comments: '',
  })

  const filters = reactive({
    search: '',
    status: '',
    leaveType: '',
    dateFrom: '',
    dateTo: '',
    sortBy: 'createdAt',
    sortOrder: 'desc' as 'asc' | 'desc',
    page: 1,
    limit: 10,
  })
  const paginationPageSizeSelector = ref([10, 20, 50, 100])

  // methods

  const getStatusClass = (status: LeaveRequest['status']): string => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
      case 'REJECTED':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
    }
  }

  const fetchStats = async () => {
    try {
      statsLoading.value = true
      stats.value = await EmployeeService.getLeaveRequestStats()
    } catch (error) {
      console.error('Error fetching leave request stats:', error)
    } finally {
      statsLoading.value = false
    }
  }

  const approveRequest = async (id: string) => {
    try {
      actionLoading.value[id] = true
      await EmployeeService.approveLeaveRequest(id, 'Approved by HR')
      Swal.fire({
        title: 'Approved!',
        text: 'Leave request approved successfully!',
        icon: 'success',
        confirmButtonText: 'OK',
        confirmButtonColor: '#10b981',
        timer: 2000,
      })
      await Promise.all([fetchLeaveRequests(), fetchStats()])
    } catch (error: any) {
      console.error('Error approving leave request:', error)
      Swal.fire({
        title: 'Error',
        text: error.response?.data?.message || 'Failed to approve leave request. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#ef4444',
      })
    } finally {
      actionLoading.value[id] = false
    }
  }

  const rejectRequest = async (id: string) => {
    const result = await Swal.fire({
      title: 'Reject Leave Request',
      input: 'textarea',
      inputLabel: 'Please provide a reason for rejection:',
      inputPlaceholder: 'Enter rejection reason...',
      inputAttributes: {
        'aria-label': 'Rejection reason',
      },
      showCancelButton: true,
      confirmButtonText: 'Reject',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      inputValidator: (value) => {
        if (!value) {
          return 'You need to provide a reason!'
        }
      },
    })

    if (!result.isConfirmed || !result.value) return

    try {
      actionLoading.value[id] = true
      await EmployeeService.rejectLeaveRequest(id, result.value)
      Swal.fire({
        title: 'Rejected!',
        text: 'Leave request rejected successfully!',
        icon: 'success',
        confirmButtonText: 'OK',
        confirmButtonColor: '#10b981',
        timer: 2000,
      })
      await Promise.all([fetchLeaveRequests(), fetchStats()])
    } catch (error: any) {
      console.error('Error rejecting leave request:', error)
      Swal.fire({
        title: 'Error',
        text: error.response?.data?.message || 'Failed to reject leave request. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#ef4444',
      })
    } finally {
      actionLoading.value[id] = false
    }
  }

  const deleteRequest = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this leave request? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
    })

    if (!result.isConfirmed) return

    try {
      actionLoading.value[id] = true
      await EmployeeService.deleteLeaveRequest(id)
      Swal.fire({
        title: 'Deleted!',
        text: 'Leave request deleted successfully!',
        icon: 'success',
        confirmButtonText: 'OK',
        confirmButtonColor: '#10b981',
        timer: 2000,
      })
      await Promise.all([fetchLeaveRequests(), fetchStats()])
    } catch (error: any) {
      console.error('Error deleting leave request:', error)
      Swal.fire({
        title: 'Error',
        text: error.response?.data?.message || 'Failed to delete leave request. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#ef4444',
      })
    } finally {
      actionLoading.value[id] = false
    }
  }

  const editRequest = (request: LeaveRequest) => {
    leaveForm.id = request.id.toString()
    leaveForm.leaveType = request.leaveType as LeaveType
    leaveForm.startDate = request.startDate.split('T')[0]
    leaveForm.endDate = request.endDate.split('T')[0]
    leaveForm.reason = request.reason || ('' as string)
    leaveForm.comments = ''
    showEditModal.value = true
  }

  const submitLeaveRequest = async () => {
    try {
      formLoading.value = true

      if (showEditModal.value && leaveForm.id) {
        // Update existing request
        const updateData: UpdateLeaveRequestData = {
          leaveType: leaveForm.leaveType,
          startDate: leaveForm.startDate,
          endDate: leaveForm.endDate,
          reason: leaveForm.reason,
          comments: leaveForm.comments || undefined,
        }
        await EmployeeService.updateLeaveRequest(leaveForm.id, updateData)
      } else {
        // Create new request
        const createData: CreateLeaveRequestData = {
          leaveType: leaveForm.leaveType,
          startDate: leaveForm.startDate,
          endDate: leaveForm.endDate,
          reason: leaveForm.reason,
          comments: leaveForm.comments || undefined,
        }
        await EmployeeService.createLeaveRequest(createData)
      }

      closeModal()
      await Swal.fire({
        title: 'Success!',
        text: showEditModal.value
          ? 'Leave request updated successfully!'
          : 'Leave request submitted successfully!',
        icon: 'success',
        confirmButtonText: 'OK',
        confirmButtonColor: '#10b981',
        timer: 2000,
      })
      await Promise.all([fetchLeaveRequests(), fetchStats()])
    } catch (error: any) {
      console.error('Error submitting leave request:', error)
      Swal.fire({
        title: 'Error',
        text: error.response?.data?.message || 'Failed to submit leave request. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#ef4444',
      })
    } finally {
      formLoading.value = false
    }
  }

  const viewRequest = (request: LeaveRequest) => {
    selectedRequest.value = request
    showViewModal.value = true
  }

  const updateStats = () => {
    stats.value.pending = leaveRequests.value.filter((r) => r.status === 'PENDING').length
    stats.value.approved = leaveRequests.value.filter((r) => r.status === 'APPROVED').length
    stats.value.rejected = leaveRequests.value.filter((r) => r.status === 'REJECTED').length

    // Calculate currently on leave
    const today = new Date()
    stats.value.onLeave = leaveRequests.value.filter((r) => {
      if (r.status !== 'APPROVED') return false
      const start = new Date(r.startDate)
      const end = new Date(r.endDate)
      return today >= start && today <= end
    }).length
  }
  const fetchLeaveRequests = async () => {
    try {
      isLoading.value = true
      const response: LeaveRequestResponse = await EmployeeService.getLeaveRequests({
        page: filters.page,
        limit: filters.limit,
        search: filters.search || undefined,
        status: (filters.status as RequestStatus) || undefined,
        leaveType: (filters.leaveType as LeaveType) || undefined,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      })
      leaveRequests.value = response.leaveRequests
      pagination.value = response.pagination
    } catch (error) {
      console.error('Error fetching leave requests:', error)
    } finally {
      isLoading.value = false
    }
  }
  const closeModal = () => {
    showCreateModal.value = false
    showEditModal.value = false

    // Reset form
    leaveForm.id = undefined
    leaveForm.leaveType = '' as LeaveType
    leaveForm.startDate = ''
    leaveForm.endDate = ''
    leaveForm.reason = ''
    leaveForm.comments = ''
  }
  const formatDateTime = (dateString: string): string => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }
  const formatLeaveType = (type: string) => {
    return type.replace('_', ' ').toUpperCase()
  }
  return {
    stats,
    isLoading,
    leaveRequests,
    pagination,
    paginationPageSize,
    paginationPageSizeSelector,
    editRequest,
    showEditModal,
    showViewModal,
    selectedRequest,
    leaveForm,
    filters,
    showCreateModal,
    formLoading,
    statsLoading,
    formatLeaveType,
    closeModal,
    getStatusClass,
    fetchLeaveRequests,
    approveRequest,
    rejectRequest,
    submitLeaveRequest,
    updateStats,
    deleteRequest,
    fetchStats,
    formatDateTime,
    viewRequest,
  }
})
