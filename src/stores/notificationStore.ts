import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from './authStore'
import api from '../utils/axios'

export interface Notification {
  id: string
  title: string
  message: string
  type:
    | 'LEAVE_REQUEST_SUBMITTED'
    | 'LEAVE_REQUEST_APPROVED'
    | 'LEAVE_REQUEST_REJECTED'
    | 'PAYROLL_PROCESSED'
    | 'PERFORMANCE_REVIEW_DUE'
    | 'ATTENDANCE_REMINDER'
    | 'SYSTEM_ANNOUNCEMENT'
    | 'BIRTHDAY_REMINDER'
    | 'WORK_ANNIVERSARY'
    | 'DOCUMENT_EXPIRY'
    | 'TASK_ASSIGNED'
    | 'MEETING_SCHEDULED'
    | 'PDR_CREATION'
    | 'PDR_SUBMISSION'
    | 'PDR_REVIEW'
    | 'PDR_APPROVAL'
    | 'PDR_REJECTED'
    | 'TICKET_CREATED'
    | 'TICKET_ASSIGNED'
    | 'TICKET_UPDATED'
    | 'TICKET_COMMENT'
    | 'TICKET_RESOLVED'
    | 'TICKET_SLA_BREACHED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  isRead: boolean
  data?: any
  createdAt: string
  readAt?: string
}

export interface NotificationResponse {
  notifications: Notification[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export const useNotificationStore = defineStore('notification', () => {
  // State
  const notifications = ref<Notification[]>([])
  const unreadCount = ref(0)
  const isConnected = ref(false)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const latestRealtimeNotification = ref<Notification | null>(null)

  // Pagination state
  const currentPage = ref(1)
  const totalPages = ref(1)
  const totalCount = ref(0)
  const pageSize = ref(20)

  // Socket instance
  const socket = ref<Socket | null>(null)

  // Computed
  const unreadNotifications = computed(() => notifications.value.filter((n) => !n.isRead))

  const recentNotifications = computed(() => {
    console.log(
      '🔄 Computing recentNotifications, total notifications:',
      notifications.value.length,
    )
    console.log('📋 All notifications:', notifications.value)
    return notifications.value.slice(0, 5)
  })

  const notificationsByType = computed(() => {
    const grouped: Record<string, Notification[]> = {}
    notifications.value.forEach((notification) => {
      if (!grouped[notification.type]) {
        grouped[notification.type] = []
      }
      grouped[notification.type].push(notification)
    })
    return grouped
  })

  // Actions
  const connect = async () => {
    const authStore = useAuthStore()

    if (!authStore.token || socket.value?.connected) {
      console.log('❌ Cannot connect: No token or already connected')
      return
    }

    try {
      const socketUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
      console.log('🔗 Connecting to:', socketUrl)

      socket.value = io(socketUrl, {
        auth: {
          token: authStore.token,
        },
        transports: ['websocket', 'polling'],
      })

      socket.value.on('connect', () => {
        isConnected.value = true
        error.value = null
      })

      socket.value.on('connected', (data) => {
        fetchNotifications()
        fetchUnreadCount()
      })

      socket.value.on('disconnect', () => {
        console.log('Disconnected from notification service')
        isConnected.value = false
      })

      socket.value.on('connect_error', (err) => {
        error.value = err.message
        isConnected.value = false
      })

      // Listen for new notifications
      socket.value.on('notification:new', (notification: Notification) => {
        if (notifications.value.some((item) => item.id === notification.id)) return
        notifications.value.unshift(notification)
        unreadCount.value++
        latestRealtimeNotification.value = notification

        // Show browser notification if permission granted
        showBrowserNotification(notification)
      })

      // Listen for notification read confirmations
      socket.value.on('notification:read:success', ({ notificationId }) => {
        const notification = notifications.value.find((n) => n.id === notificationId)
        if (notification) {
          notification.isRead = true
          notification.readAt = new Date().toISOString()
          unreadCount.value = Math.max(0, unreadCount.value - 1)
        }
      })

      socket.value.on('notifications:mark-all-read:success', () => {
        notifications.value.forEach((notification) => {
          notification.isRead = true
          notification.readAt = new Date().toISOString()
        })
        unreadCount.value = 0
      })

      socket.value.on('notifications:unread-count', ({ count }) => {
        unreadCount.value = count
      })

      socket.value.on('notifications:recent', ({ notifications: recentNotifs }) => {
        notifications.value = recentNotifs
      })
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Connection failed'
    }
  }

  const disconnect = () => {
    if (socket.value) {
      socket.value.disconnect()
      socket.value = null
    }
    isConnected.value = false
  }

  const fetchNotifications = async (options?: {
    page?: number
    limit?: number
    isRead?: boolean
    type?: string
  }) => {
    try {
      console.log('📥 Fetching notifications...', options)
      loading.value = true
      const params = new URLSearchParams()

      if (options?.page) params.append('page', options.page.toString())
      if (options?.limit) params.append('limit', options.limit.toString())
      if (options?.isRead !== undefined) params.append('isRead', options.isRead.toString())
      if (options?.type) params.append('type', options.type)

      const response = await api.get<{
        success: boolean
        data: NotificationResponse
      }>(`/notifications?${params.toString()}`)
      if (response.data.success) {
        const page = options?.page ?? 1
        if (page > 1) {
          // Append to existing notifications for "load more"
          notifications.value.push(...response.data.data.notifications)
        } else {
          notifications.value = response.data.data.notifications
        }
        // Store pagination metadata
        currentPage.value = response.data.data.pagination.page
        totalPages.value = response.data.data.pagination.totalPages
        totalCount.value = response.data.data.pagination.total
        pageSize.value = response.data.data.pagination.limit
      }
    } catch (err) {
      error.value = 'Failed to fetch notifications'
    } finally {
      loading.value = false
    }
  }

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get<{
        success: boolean
        data: { count: number }
      }>('/notifications/unread-count')

      if (response.data.success) {
        unreadCount.value = response.data.data.count
      }
    } catch (err) {
      console.log('err', err)
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      // Optimistically update UI
      const notification = notifications.value.find((n) => n.id === notificationId)
      if (notification && !notification.isRead) {
        notification.isRead = true
        notification.readAt = new Date().toISOString()
        unreadCount.value = Math.max(0, unreadCount.value - 1)
      }

      // Send to server
      await api.put(`/notifications/${notificationId}/read`)

      // Also emit via socket for real-time confirmation
      if (socket.value?.connected) {
        socket.value.emit('notification:read', notificationId)
      }

      // Refetch unread count to ensure sync with server
      await fetchUnreadCount()
    } catch (err) {
      console.log('err', err)
      // Revert optimistic update
      const notification = notifications.value.find((n) => n.id === notificationId)
      if (notification) {
        notification.isRead = false
        notification.readAt = undefined
        unreadCount.value++
      }
    }
  }

  const markAllAsRead = async () => {
    try {
      // Optimistically update UI
      const unreadNotifs = notifications.value.filter((n) => !n.isRead)
      unreadNotifs.forEach((notification) => {
        notification.isRead = true
        notification.readAt = new Date().toISOString()
      })
      unreadCount.value = 0

      // Send to server
      await api.put('/notifications/mark-all-read')

      // Also emit via socket for real-time confirmation
      if (socket.value?.connected) {
        socket.value.emit('notifications:mark-all-read')
      }

      // Refetch unread count to ensure sync with server
      await fetchUnreadCount()
    } catch (err) {
      console.log('err', err)
      // Revert optimistic update
      await fetchNotifications()
      await fetchUnreadCount()
    }
  }

  const deleteNotification = async (notificationId: string) => {
    try {
      // Optimistically remove from UI
      const index = notifications.value.findIndex((n) => n.id === notificationId)
      const notification = notifications.value[index]

      if (index !== -1) {
        notifications.value.splice(index, 1)
        if (!notification.isRead) {
          unreadCount.value = Math.max(0, unreadCount.value - 1)
        }
      }

      // Send to server
      await api.delete(`/notifications/${notificationId}`)

      // Refetch unread count to ensure sync with server
      await fetchUnreadCount()
    } catch (err) {
      console.log('err', err)
      // Revert optimistic update
      await fetchNotifications()
      await fetchUnreadCount()
    }
  }

  const sendSystemAnnouncement = async (data: {
    title: string
    message: string
    targetRole?: string
  }) => {
    try {
      await api.post('/notifications/system-announcement', data)
    } catch (err) {
      console.log('err', err)
      throw err
    }
  }

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      return permission === 'granted'
    }
    return false
  }

  const showBrowserNotification = (notification: Notification) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: notification.id,
        requireInteraction: notification.priority === 'URGENT' || notification.priority === 'HIGH',
      })

      browserNotification.onclick = () => {
        window.focus()
        markAsRead(notification.id)
        browserNotification.close()
      }

      // Auto-close after 5 seconds for non-urgent notifications
      if (notification.priority !== 'URGENT') {
        setTimeout(() => {
          browserNotification.close()
        }, 5000)
      }
    }
  }

  const getNotificationIcon = (type: Notification['type']) => {
    const iconMap: Record<Notification['type'], string> = {
      LEAVE_REQUEST_SUBMITTED: '📝',
      LEAVE_REQUEST_APPROVED: '✅',
      LEAVE_REQUEST_REJECTED: '❌',
      PAYROLL_PROCESSED: '💰',
      PERFORMANCE_REVIEW_DUE: '📊',
      ATTENDANCE_REMINDER: '⏰',
      SYSTEM_ANNOUNCEMENT: '📢',
      BIRTHDAY_REMINDER: '🎂',
      WORK_ANNIVERSARY: '🎉',
      DOCUMENT_EXPIRY: '📄',
      TASK_ASSIGNED: '📋',
      MEETING_SCHEDULED: '📅',
      PDR_CREATION: '🆕',
      PDR_SUBMISSION: '📤',
      PDR_REVIEW: '🔍',
      PDR_APPROVAL: '🏆',
      PDR_REJECTED: '↩️',
      TICKET_CREATED: '🎫',
      TICKET_ASSIGNED: '👤',
      TICKET_UPDATED: '🔄',
      TICKET_COMMENT: '💬',
      TICKET_RESOLVED: '✅',
      TICKET_SLA_BREACHED: '🚨',
    }
    return iconMap[type] || '📬'
  }

  const getPriorityColor = (priority: Notification['priority']) => {
    const colorMap = {
      LOW: 'text-gray-500',
      MEDIUM: 'text-blue-500',
      HIGH: 'text-orange-500',
      URGENT: 'text-red-500',
    }
    return colorMap[priority] || 'text-gray-500'
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) {
      return 'Just now'
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60)
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600)
      return `${hours} hour${hours > 1 ? 's' : ''} ago`
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400)
      return `${days} day${days > 1 ? 's' : ''} ago`
    } else {
      return date.toLocaleDateString()
    }
  }

  // Initialize notifications when store is created
  const initialize = async () => {
    await requestNotificationPermission()
    await connect()
  }

  // Cleanup when store is destroyed
  const cleanup = () => {
    disconnect()
  }

  return {
    // State
    notifications,
    unreadCount,
    isConnected,
    loading,
    error,
    latestRealtimeNotification,

    // Pagination
    currentPage,
    totalPages,
    totalCount,
    pageSize,
    hasMore: computed(() => currentPage.value < totalPages.value),

    // Computed
    unreadNotifications,
    recentNotifications,
    notificationsByType,

    // Actions
    connect,
    disconnect,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    sendSystemAnnouncement,
    requestNotificationPermission,
    showBrowserNotification,
    initialize,
    cleanup,

    // Utilities
    getNotificationIcon,
    getPriorityColor,
    formatTimeAgo,
  }
})
