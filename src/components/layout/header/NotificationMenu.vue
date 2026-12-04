<template>
  <div class="relative" ref="dropdownRef">
    <!-- Notification Bell Button -->
    <button
      @click="toggleDropdown"
      class="relative flex items-center justify-center text-gray-500 transition-colors bg-white border border-gray-200 rounded-full hover:text-dark-900 h-11 w-11 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
      :class="{ 'text-blue-600 dark:text-blue-400': isOpen }"
    >
      <!-- Bell Icon -->
      <svg
        class="fill-current"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M10.75 2.29248C10.75 1.87827 10.4143 1.54248 10 1.54248C9.58583 1.54248 9.25004 1.87827 9.25004 2.29248V2.83613C6.08266 3.20733 3.62504 5.9004 3.62504 9.16748V14.4591H3.33337C2.91916 14.4591 2.58337 14.7949 2.58337 15.2091C2.58337 15.6234 2.91916 15.9591 3.33337 15.9591H4.37504H15.625H16.6667C17.0809 15.9591 17.4167 15.6234 17.4167 15.2091C17.4167 14.7949 17.0809 14.4591 16.6667 14.4591H16.375V9.16748C16.375 5.9004 13.9174 3.20733 10.75 2.83613V2.29248ZM14.875 14.4591V9.16748C14.875 6.47509 12.6924 4.29248 10 4.29248C7.30765 4.29248 5.12504 6.47509 5.12504 9.16748V14.4591H14.875ZM8.00004 17.7085C8.00004 18.1228 8.33583 18.4585 8.75004 18.4585H11.25C11.6643 18.4585 12 18.1228 12 17.7085C12 17.2943 11.6643 16.9585 11.25 16.9585H8.75004C8.33583 16.9585 8.00004 17.2943 8.00004 17.7085Z"
          fill=""
        />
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
      class="absolute -right-[240px] mt-[17px] flex h-[480px] w-[350px] flex-col rounded-2xl border border-gray-200 bg-white shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark sm:w-[361px] lg:right-0 overflow-hidden"
    >
      <!-- Header -->
      <div
        class="flex items-center justify-between pb-3 mb-3 border-b border-gray-100 dark:border-gray-800 p-3"
      >
        <div>
          <h5 class="text-lg font-semibold text-gray-800 dark:text-white/90">Notifications</h5>
          <div class="flex items-center space-x-2 mt-1">
            <!-- Connection Status -->
            <div class="flex items-center space-x-1">
              <div
                class="w-2 h-2 rounded-full"
                :class="isConnected ? 'bg-green-500' : 'bg-orange-500'"
              ></div>
              <span class="text-xs text-gray-500 dark:text-gray-400">
                {{ isConnected ? 'Live' : 'Offline' }}
              </span>
            </div>
            <!-- Unread Count -->
            <span v-if="unreadCount > 0" class="text-xs text-blue-600 dark:text-blue-400">
              {{ unreadCount }} unread
            </span>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <!-- Mark All Read Button -->
          <button
            v-if="unreadCount > 0"
            @click="markAllAsRead"
            class="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400"
          >
            Mark all read
          </button>
          <button @click="closeDropdown" class="text-gray-500 dark:text-gray-400">
            <svg
              class="fill-current"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M6.21967 7.28131C5.92678 6.98841 5.92678 6.51354 6.21967 6.22065C6.51256 5.92775 6.98744 5.92775 7.28033 6.22065L11.999 10.9393L16.7176 6.22078C17.0105 5.92789 17.4854 5.92788 17.7782 6.22078C18.0711 6.51367 18.0711 6.98855 17.7782 7.28144L13.0597 12L17.7782 16.7186C18.0711 17.0115 18.0711 17.4863 17.7782 17.7792C17.4854 18.0721 17.0105 18.0721 16.7176 17.7792L11.999 13.0607L7.28033 17.7794C6.98744 18.0722 6.51256 18.0722 6.21967 17.7794C5.92678 17.4865 5.92678 17.0116 6.21967 16.7187L10.9384 12L6.21967 7.28131Z"
                fill=""
              />
            </svg>
          </button>
        </div>
      </div>

      <!-- Notifications List -->
      <div class="flex-1 overflow-y-auto custom-scrollbar">
        <!-- Loading State -->
        <div v-if="loading" class="p-3">
          <div class="space-y-3">
            <div v-for="i in 3" :key="i" class="animate-pulse flex items-start space-x-3 p-3">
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
          <p class="text-gray-500 dark:text-gray-400 text-sm">No notifications</p>
          <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">You're all caught up!</p>
        </div>

        <!-- Notification Items -->
        <ul v-else class="flex flex-col">
          <li
            v-for="notification in recentNotifications"
            :key="notification.id"
            @click="handleNotificationClick(notification)"
            class="cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
            :class="{
              'bg-blue-50 dark:bg-blue-900/20': !notification.isRead,
              'opacity-75': notification.isRead,
            }"
          >
            <div class="flex gap-3 border-b border-gray-100 p-3 px-4 py-3 dark:border-gray-800">
              <!-- Notification Icon -->
              <span class="relative block w-10 h-10 rounded-full max-w-10 flex-shrink-0">
                <div
                  class="w-full h-full rounded-full flex items-center justify-center text-white text-sm"
                  :class="getNotificationBgColor(notification.type)"
                >
                  {{ getNotificationIcon(notification.type) }}
                </div>
                <!-- Unread Indicator -->
                <span
                  v-if="!notification.isRead"
                  class="absolute -bottom-0.5 -right-0.5 z-10 h-3 w-3 rounded-full bg-blue-500 border border-white dark:border-gray-900"
                ></span>
              </span>

              <!-- Notification Content -->
              <span class="block flex-1 min-w-0">
                <span class="mb-1.5 block text-theme-sm text-gray-500 dark:text-gray-400">
                  <span class="font-medium text-gray-800 dark:text-white/90">
                    {{ notification.title }}
                  </span>
                </span>
                <span class="block text-xs text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">
                  {{ notification.message }}
                </span>
                <span
                  class="flex items-center gap-2 text-gray-500 text-theme-xs dark:text-gray-400"
                >
                  <span
                    class="px-1.5 py-0.5 rounded text-xs"
                    :class="getPriorityBadgeClasses(notification.priority)"
                  >
                    {{ notification.priority }}
                  </span>
                  <span class="w-1 h-1 bg-gray-400 rounded-full"></span>
                  <span>{{ formatTimeAgo(notification.createdAt) }}</span>
                </span>
              </span>

              <!-- Delete Button -->
              <button
                @click.stop="deleteNotification(notification.id)"
                class="flex-shrink-0 p-1 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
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
          </li>
        </ul>
      </div>

      <!-- Footer -->
      <div class="p-3 border-t border-gray-100 dark:border-gray-800">
        <router-link
          to="/notifications"
          class="flex justify-center rounded-lg border border-gray-300 bg-white p-3 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200 transition-colors"
          @click="closeDropdown"
        >
          View All Notifications
        </router-link>
      </div>
    </div>
    <!-- Dropdown End -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { RouterLink } from 'vue-router'
import { useNotificationStore } from '../../../stores/notificationStore'
import type { Notification } from '../../../stores/notificationStore'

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

const getNotificationIcon = (type: Notification['type']) => {
  return notificationStore.getNotificationIcon(type)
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

const getPriorityBadgeClasses = (priority: Notification['priority']) => {
  const classMap = {
    LOW: 'bg-gray-100 text-gray-600',
    MEDIUM: 'bg-blue-100 text-blue-600',
    HIGH: 'bg-orange-100 text-orange-600',
    URGENT: 'bg-red-100 text-red-600',
  }
  return classMap[priority] || classMap.MEDIUM
}

// Click outside handler
const handleClickOutside = (event: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    closeDropdown()
  }
}

// Lifecycle
onMounted(async () => {
  document.addEventListener('click', handleClickOutside)
  // Initialize notifications when component mounts
  await notificationStore.initialize()

  // Also fetch notifications directly to ensure they're loaded
  console.log('🔄 NotificationMenu: Fetching notifications directly...')
  await notificationStore.fetchNotifications()
  await notificationStore.fetchUnreadCount()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #4b5563;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #6b7280;
}
</style>
