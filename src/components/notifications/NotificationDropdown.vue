<template>
  <div class="relative" ref="dropdownRef">
    <!-- Notification Bell Button -->
    <button
      @click="toggleDropdown"
      class="relative p-2 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors"
      :class="{ 'text-blue-600 dark:text-blue-400': isOpen }"
    >
      <!-- Bell Icon -->
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
        ></path>
      </svg>

      <!-- Unread Count Badge -->
      <span
        v-if="unreadCount > 0"
        class="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-500 rounded-full min-w-[20px] h-5"
      >
        {{ unreadCount > 99 ? '99+' : unreadCount }}
      </span>

      <!-- Connection Status Indicator -->
      <span
        v-if="!isConnected"
        class="absolute -bottom-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-white dark:border-gray-800"
        title="Notifications disconnected"
      ></span>
    </button>

    <!-- Dropdown Menu -->
    <div
      v-if="isOpen"
      class="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 max-h-96 overflow-hidden"
    >
      <!-- Header -->
      <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h3>
          <div class="flex items-center space-x-2">
            <!-- Mark All Read Button -->
            <button
              v-if="unreadCount > 0"
              @click="markAllAsRead"
              class="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400"
            >
              Mark all read
            </button>
            <!-- Connection Status -->
            <div class="flex items-center space-x-1">
              <div
                class="w-2 h-2 rounded-full"
                :class="isConnected ? 'bg-green-500' : 'bg-orange-500'"
              ></div>
              <span class="text-xs text-gray-500 dark:text-gray-400">
                {{ isConnected ? 'Connected' : 'Disconnected' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Notifications List -->
      <div class="max-h-80 overflow-y-auto">
        <!-- Loading State -->
        <div v-if="loading" class="p-4">
          <div class="space-y-3">
            <div v-for="i in 3" :key="i" class="animate-pulse flex items-start space-x-3">
              <div class="w-10 h-10 bg-gray-300 rounded-full"></div>
              <div class="flex-1 space-y-2">
                <div class="h-4 bg-gray-300 rounded w-3/4"></div>
                <div class="h-3 bg-gray-300 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="recentNotifications.length === 0" class="p-8 text-center">
          <svg
            class="w-12 h-12 text-gray-400 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            ></path>
          </svg>
          <p class="text-gray-500 dark:text-gray-400">No notifications</p>
          <p class="text-sm text-gray-400 dark:text-gray-500 mt-1">You're all caught up!</p>
        </div>

        <!-- Notification Items -->
        <div v-else class="divide-y divide-gray-200 dark:divide-gray-700">
          <div
            v-for="notification in recentNotifications"
            :key="notification.id"
            @click="handleNotificationClick(notification)"
            class="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
            :class="{
              'bg-blue-50 dark:bg-blue-900/20': !notification.isRead,
              'opacity-75': notification.isRead,
            }"
          >
            <div class="flex items-start space-x-3">
              <!-- Notification Icon -->
              <div
                class="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white text-lg"
                :class="getNotificationBgColor(notification.type)"
              >
                {{ getNotificationIcon(notification.type) }}
              </div>

              <!-- Notification Content -->
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <p class="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {{ notification.title }}
                    </p>
                    <p class="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                      {{ notification.message }}
                    </p>
                    <div class="flex items-center justify-between mt-2">
                      <span class="text-xs text-gray-500 dark:text-gray-400">
                        {{ formatTimeAgo(notification.createdAt) }}
                      </span>
                      <span
                        class="text-xs font-medium"
                        :class="getPriorityColor(notification.priority)"
                      >
                        {{ notification.priority }}
                      </span>
                    </div>
                  </div>

                  <!-- Unread Indicator -->
                  <div
                    v-if="!notification.isRead"
                    class="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full ml-2"
                  ></div>
                </div>
              </div>

              <!-- Delete Button -->
              <button
                @click.stop="deleteNotification(notification.id)"
                class="flex-shrink-0 p-1 text-gray-400 hover:text-red-500 transition-colors"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clip-rule="evenodd"
                  ></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div
        v-if="recentNotifications.length > 0"
        class="px-4 py-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700"
      >
        <button
          @click="viewAllNotifications"
          class="w-full text-center text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 font-medium"
        >
          View All Notifications
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '../../stores/notificationStore'
import type { Notification } from '../../stores/notificationStore'

const router = useRouter()
const notificationStore = useNotificationStore()

// Component state
const isOpen = ref(false)
const dropdownRef = ref<HTMLElement>()

// Computed properties
const unreadCount = computed(() => notificationStore.unreadCount)
const recentNotifications = computed(() => notificationStore.recentNotifications)
const loading = computed(() => notificationStore.loading)
const isConnected = computed(() => notificationStore.isConnected)

// Methods
const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

const closeDropdown = () => {
  isOpen.value = false
}

const handleNotificationClick = async (notification: Notification) => {
  // Mark as read if not already read
  if (!notification.isRead) {
    await notificationStore.markAsRead(notification.id)
  }

  // Handle navigation based on notification type
  handleNotificationNavigation(notification)

  closeDropdown()
}

const handleNotificationNavigation = (notification: Notification) => {
  switch (notification.type) {
    case 'LEAVE_REQUEST_SUBMITTED':
    case 'LEAVE_REQUEST_APPROVED':
    case 'LEAVE_REQUEST_REJECTED':
      router.push('/leave-management')
      break
    case 'PAYROLL_PROCESSED':
      router.push('/payroll')
      break
    case 'PERFORMANCE_REVIEW_DUE':
      router.push('/performance')
      break
    case 'PDR_CREATION':
    case 'PDR_SUBMISSION':
    case 'PDR_REVIEW':
    case 'PDR_APPROVAL':
    case 'PDR_REJECTED':
      router.push('/employee-pdrs')
      break
    case 'TICKET_CREATED':
    case 'TICKET_ASSIGNED':
    case 'TICKET_UPDATED':
    case 'TICKET_COMMENT':
    case 'TICKET_RESOLVED':
    case 'TICKET_SLA_BREACHED':
      router.push({ path: '/tickets', query: notification.data?.ticketId ? { ticket: notification.data.ticketId } : {} })
      break
    case 'SYSTEM_ANNOUNCEMENT':
      // Stay on current page for announcements
      break
    default:
      router.push('/dashboard')
  }
}

const markAllAsRead = async () => {
  await notificationStore.markAllAsRead()
}

const deleteNotification = async (notificationId: string) => {
  await notificationStore.deleteNotification(notificationId)
}

const viewAllNotifications = () => {
  router.push('/notifications')
  closeDropdown()
}

const getNotificationIcon = (type: Notification['type']) => {
  return notificationStore.getNotificationIcon(type)
}

const getPriorityColor = (priority: Notification['priority']) => {
  return notificationStore.getPriorityColor(priority)
}

const formatTimeAgo = (dateString: string) => {
  return notificationStore.formatTimeAgo(dateString)
}

const getNotificationBgColor = (type: Notification['type']) => {
  const colorMap: Record<Notification['type'], string> = {
    LEAVE_REQUEST_SUBMITTED: 'bg-blue-500',
    LEAVE_REQUEST_APPROVED: 'bg-green-500',
    LEAVE_REQUEST_REJECTED: 'bg-red-500',
    PAYROLL_PROCESSED: 'bg-emerald-500',
    PERFORMANCE_REVIEW_DUE: 'bg-orange-500',
    ATTENDANCE_REMINDER: 'bg-yellow-500',
    SYSTEM_ANNOUNCEMENT: 'bg-purple-500',
    BIRTHDAY_REMINDER: 'bg-pink-500',
    WORK_ANNIVERSARY: 'bg-indigo-500',
    DOCUMENT_EXPIRY: 'bg-gray-500',
    TASK_ASSIGNED: 'bg-cyan-500',
    MEETING_SCHEDULED: 'bg-teal-500',
    PDR_CREATION: 'bg-violet-500',
    PDR_SUBMISSION: 'bg-violet-500',
    PDR_REVIEW: 'bg-violet-500',
    PDR_APPROVAL: 'bg-violet-500',
    PDR_REJECTED: 'bg-violet-500',
    TICKET_CREATED: 'bg-blue-500',
    TICKET_ASSIGNED: 'bg-indigo-500',
    TICKET_UPDATED: 'bg-sky-500',
    TICKET_COMMENT: 'bg-cyan-500',
    TICKET_RESOLVED: 'bg-emerald-500',
    TICKET_SLA_BREACHED: 'bg-red-500',
  }
  return colorMap[type] || 'bg-gray-500'
}

// Click outside handler
const handleClickOutside = (event: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    closeDropdown()
  }
}

// Lifecycle
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  // Initialize notifications when component mounts
  notificationStore.initialize()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
