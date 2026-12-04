<template>
  <component
    :is="
      authStore.isSuperAdmin
        ? SuperAdminLayout
        : authStore.isAdmin || authStore.isHR
          ? AdminLayout
          : UserLayout
    "
  >
    <!-- Full Width Wrapper -->
    <div class="w-full px-6 py-6 min-h-screen bg-gray-50/50 dark:bg-gray-900/20">

      <!-- Page Header -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 mb-6 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Notification Center</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage and view your real-time HRMS updates and team broadcasts.</p>
        </div>

        <!-- Global Mobile Actions (Hidden on desktop sidebar) -->
        <div class="flex items-center gap-2 lg:hidden">
          <button
            v-if="unreadCount > 0"
            @click="markAllAsRead"
            class="px-3 py-2 text-xs font-medium rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200"
          >
            Mark all read ({{ unreadCount }})
          </button>
          <button
            v-if="authStore.isAdmin || authStore.isHR"
            @click="showAnnouncementModal = true"
            class="px-3 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white"
          >
            Announce
          </button>
        </div>
      </div>

      <!-- Main Dashboard Grid Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

        <!-- LEFT COLUMN: Filters & Expansive Notification Feed (Spans 3 columns) -->
        <div class="lg:col-span-3 space-y-4">

          <!-- Filter Navigation Toolbar -->
          <div class="bg-white dark:bg-gray-800/80 border border-gray-200/80 dark:border-gray-800 p-1.5 rounded-xl flex items-center justify-between gap-4 flex-wrap shadow-sm">
            <div class="flex gap-1 overflow-x-auto no-scrollbar max-w-full">
              <button
                v-for="tab in filterTabs"
                :key="tab.key"
                @click="activeFilter = tab.key"
                class="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap"
                :class="activeFilter === tab.key
                  ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white font-semibold'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/50'"
              >
                <span>{{ tab.icon }}</span>
                <span>{{ tab.label }}</span>
                <span
                  v-if="tabCount(tab.key) > 0"
                  class="text-xs px-1.5 py-0.5 rounded-md"
                  :class="activeFilter === tab.key
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-900 text-gray-600 dark:text-gray-400'"
                >{{ tabCount(tab.key) }}</span>
              </button>
            </div>

            <!-- Counter Info inline -->
            <div v-if="!loading && notifications.length > 0" class="text-xs text-gray-400 dark:text-gray-500 px-2 hidden sm:block">
              Showing <span class="font-semibold text-gray-700 dark:text-gray-300">{{ filteredNotifications.length }}</span> results
            </div>
          </div>

          <!-- Notification Feed List -->
          <div class="space-y-2">

            <!-- Loading Skeleton Grid -->
            <div v-if="loading" class="space-y-2">
              <div v-for="i in 5" :key="i" class="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-800/60 p-4 rounded-xl flex gap-4 animate-pulse">
                <div class="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg"></div>
                <div class="flex-1 space-y-2">
                  <div class="h-4 bg-gray-100 dark:bg-gray-700 rounded w-1/4"></div>
                  <div class="h-3 bg-gray-100 dark:bg-gray-700 rounded w-1/2"></div>
                </div>
              </div>
            </div>

            <!-- Empty State -->
            <div
              v-else-if="filteredNotifications.length === 0"
              class="bg-white dark:bg-gray-800 border border-dashed border-gray-200 dark:border-gray-800 p-16 rounded-2xl text-center"
            >
              <div class="w-12 h-12 bg-gray-50 dark:bg-gray-900 rounded-xl flex items-center justify-center mx-auto mb-3 border border-gray-100 dark:border-gray-800">
                <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                </svg>
              </div>
              <h3 class="text-sm font-medium text-gray-900 dark:text-gray-200">Clear Inbox</h3>
              <p class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">No notifications match your active filter segment.</p>
            </div>

            <!-- List View Block -->
            <template v-else>
              <div
                v-for="notification in filteredNotifications"
                :key="notification.id"
                @click="handleNotificationClick(notification)"
                class="group relative bg-white dark:bg-gray-800/40 border rounded-xl transition-all duration-150 cursor-pointer p-4 flex gap-4 hover:bg-gray-50/50 dark:hover:bg-gray-800"
                :class="notification.isRead
                  ? 'border-gray-100 dark:border-gray-800/80 opacity-75'
                  : 'border-indigo-100 dark:border-indigo-950/40 bg-gradient-to-r from-indigo-50/10 via-transparent to-transparent'"
              >
                <!-- Left Accent Border Strip for Unread Items -->
                <div v-if="!notification.isRead" class="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600 rounded-l-xl"></div>

                <!-- Icon Base -->
                <div class="flex-shrink-0">
                  <div class="w-10 h-10 rounded-lg flex items-center justify-center text-base shadow-sm border border-gray-100 dark:border-transparent" :class="getIconBgClass(notification.type)">
                    {{ getNotificationIcon(notification.type) }}
                  </div>
                </div>

                <!-- Core Details Grid -->
                <div class="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-4 items-center">
                  <!-- Text Summary Column -->
                  <div class="md:col-span-3 min-w-0">
                    <p class="text-sm font-medium text-gray-900 dark:text-gray-100" :class="{ 'font-semibold text-indigo-950 dark:text-indigo-200': !notification.isRead }">
                      {{ notification.title }}
                    </p>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">
                      {{ notification.message }}
                    </p>
                  </div>

                  <!-- Badges / Metadata Alignment Column -->
                  <div class="flex items-center md:justify-end gap-2 flex-wrap text-xs md:text-right">
                    <span class="px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider" :class="getPriorityBadgeClasses(notification.priority)">
                      {{ notification.priority }}
                    </span>
                    <span class="text-gray-400 dark:text-gray-500 whitespace-nowrap text-[11px]">
                      {{ formatTimeAgo(notification.createdAt) }}
                    </span>
                  </div>
                </div>

                <!-- Interactive Floating Rows Operations -->
                <div class="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" @click.stop>
                  <button
                    v-if="!notification.isRead"
                    @click="toggleReadStatus(notification)"
                    class="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    title="Mark as read"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                    </svg>
                  </button>
                  <button
                    @click="deleteNotification(notification.id)"
                    class="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    title="Delete"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                  </button>
                </div>
              </div>
            </template>

            <!-- Load More Controls Pagination -->
            <div v-if="activeFilter === 'all' && !loading && hasMore" class="pt-4 flex flex-col items-center gap-1.5">
              <button
                @click="loadMore"
                :disabled="loadingMore"
                class="px-5 py-2 text-xs font-medium rounded-xl border bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm disabled:opacity-50"
              >
                {{ loadingMore ? 'Loading dataset...' : 'Load more items' }}
              </button>
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN: Control Panel Panel Sidebar (Spans 1 column on desktop) -->
        <div class="hidden lg:block space-y-4">

          <!-- Admin Actions Suite Box -->
          <div class="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-800 p-4 rounded-xl shadow-sm space-y-3">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-gray-400">Operations</h4>

            <div class="flex flex-col gap-2">
              <button
                v-if="unreadCount > 0"
                @click="markAllAsRead"
                class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 shadow-sm transition-colors"
              >
                Mark Feed Read ({{ unreadCount }})
              </button>

              <button
                v-if="authStore.isAdmin || authStore.isHR"
                @click="showAnnouncementModal = true"
                class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/>
                </svg>
                Create Announcement
              </button>
            </div>
          </div>

          <!-- Static Quick Metrics Summary Widget -->
          <div class="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-800 p-4 rounded-xl shadow-sm space-y-3">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-gray-400">Summary Statistics</h4>

            <div class="grid grid-cols-2 gap-2">
              <div class="bg-gray-50 dark:bg-gray-900/60 p-3 rounded-lg border dark:border-transparent">
                <div class="text-xl font-bold text-gray-900 dark:text-white">{{ notifications.length }}</div>
                <div class="text-[10px] uppercase font-semibold text-gray-400 mt-0.5">Total Rows</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-900/60 p-3 rounded-lg border dark:border-transparent">
                <div class="text-xl font-bold text-indigo-600 dark:text-indigo-400">{{ unreadCount }}</div>
                <div class="text-[10px] uppercase font-semibold text-gray-400 mt-0.5">Unread Logs</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>

    <!-- System Announcement Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showAnnouncementModal"
          class="fixed inset-0 z-[1000] flex items-center justify-center p-4"
          @click.self="closeAnnouncementModal"
        >
          <div class="absolute inset-0 bg-gray-900/50 backdrop-blur-sm dark:bg-black/60"></div>
          <div class="relative max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-6 border border-gray-100 dark:border-gray-800/80">
            <!-- Modal Header -->
            <div class="flex items-center justify-between mb-5">
              <div>
                <h3 class="text-base font-semibold text-gray-900 dark:text-white">Send Announcement</h3>
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Broadcast operational messages out onto your team feed.</p>
              </div>
              <button @click="closeAnnouncementModal" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-500 transition-colors">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <form @submit.prevent="sendAnnouncement" class="space-y-4">
              <FormInfoNote guide="announcement" />
              <div>
                <label class="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Title *</label>
                <input
                  v-model="announcementForm.title"
                  type="text"
                  required
                  maxlength="200"
                  class="w-full rounded-xl border border-gray-200 dark:border-gray-800 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:bg-gray-850 dark:text-white placeholder-gray-400 transition-all"
                  placeholder="e.g. System Maintenance Notice"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Message *</label>
                <textarea
                  v-model="announcementForm.message"
                  required
                  rows="4"
                  maxlength="1000"
                  class="w-full rounded-xl border border-gray-200 dark:border-gray-800 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:bg-gray-850 dark:text-white placeholder-gray-400 resize-none transition-all"
                  placeholder="Write announcement detail contents here..."
                ></textarea>
              </div>

              <div>
                <label class="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Target Audience</label>
                <select
                  v-model="announcementForm.targetRole"
                  class="w-full rounded-xl border border-gray-200 dark:border-gray-800 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:bg-gray-850 dark:text-white bg-white dark:bg-gray-850 transition-all"
                >
                  <option value="">All Users</option>
                  <option value="ADMIN">Administrators Only</option>
                  <option value="HR">HR Only</option>
                  <option value="EMPLOYEE">Employees Only</option>
                </select>
              </div>

              <div class="flex gap-3 pt-2">

                <button
                  type="button"
                  @click="closeAnnouncementModal"
                  class="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 rounded-xl transition-colors"
                >Cancel</button>
                <button
                  type="submit"
                  :disabled="announcementLoading"
                  class="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <svg v-if="announcementLoading" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </component>
</template>
<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import { useNotificationStore } from '../../stores/notificationStore'
import type { Notification } from '../../stores/notificationStore'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import SuperAdminLayout from '../../components/layout/SuperAdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'

const router = useRouter()
const authStore = useAuthStore()
const notificationStore = useNotificationStore()

// State
const showAnnouncementModal = ref(false)
const announcementLoading = ref(false)
const activeFilter = ref<string>('all')

const announcementForm = reactive({
  title: '',
  message: '',
  targetRole: '',
})

// Computed
const notifications = computed(() => notificationStore.notifications)
const unreadCount = computed(() => notificationStore.unreadCount)
const loading = computed(() => notificationStore.loading)
const hasMore = computed(() => notificationStore.hasMore)
const totalCount = computed(() => notificationStore.totalCount)
const currentPage = computed(() => notificationStore.currentPage)
const loadingMore = ref(false)

const filterTabs = [
  { key: 'all',     label: 'All',         icon: '🔔' },
  { key: 'unread',  label: 'Unread',      icon: '🔵' },
  { key: 'pdr',     label: 'PDR',         icon: '📋' },
  { key: 'leave',   label: 'Leave',       icon: '📝' },
  { key: 'payroll', label: 'Payroll',     icon: '💰' },
  { key: 'tickets', label: 'Tickets',     icon: '🎫' },
  { key: 'system',  label: 'System',      icon: '📢' },
]

const PDR_TYPES: Notification['type'][] = ['PDR_CREATION', 'PDR_SUBMISSION', 'PDR_REVIEW', 'PDR_APPROVAL', 'PDR_REJECTED']
const LEAVE_TYPES: Notification['type'][] = ['LEAVE_REQUEST_SUBMITTED', 'LEAVE_REQUEST_APPROVED', 'LEAVE_REQUEST_REJECTED']
const TICKET_TYPES: Notification['type'][] = ['TICKET_CREATED', 'TICKET_ASSIGNED', 'TICKET_UPDATED', 'TICKET_COMMENT', 'TICKET_RESOLVED', 'TICKET_SLA_BREACHED']

const filteredNotifications = computed(() => {
  const all = notifications.value
  switch (activeFilter.value) {
    case 'unread':  return all.filter(n => !n.isRead)
    case 'pdr':     return all.filter(n => PDR_TYPES.includes(n.type))
    case 'leave':   return all.filter(n => LEAVE_TYPES.includes(n.type))
    case 'payroll': return all.filter(n => n.type === 'PAYROLL_PROCESSED')
    case 'tickets': return all.filter(n => TICKET_TYPES.includes(n.type))
    case 'system':  return all.filter(n => n.type === 'SYSTEM_ANNOUNCEMENT')
    default:        return all
  }
})

const tabCount = (key: string) => {
  switch (key) {
    case 'all':     return notifications.value.length
    case 'unread':  return unreadCount.value
    case 'pdr':     return notifications.value.filter(n => PDR_TYPES.includes(n.type)).length
    case 'leave':   return notifications.value.filter(n => LEAVE_TYPES.includes(n.type)).length
    case 'payroll': return notifications.value.filter(n => n.type === 'PAYROLL_PROCESSED').length
    case 'tickets': return notifications.value.filter(n => TICKET_TYPES.includes(n.type)).length
    case 'system':  return notifications.value.filter(n => n.type === 'SYSTEM_ANNOUNCEMENT').length
    default: return 0
  }
}

// Navigation
const handleNotificationClick = async (notification: Notification) => {
  if (!notification.isRead) {
    await notificationStore.markAsRead(notification.id)
  }
  handleNotificationNavigation(notification)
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
    default:
      break
  }
}

const toggleReadStatus = async (notification: Notification) => {
  if (!notification.isRead) {
    await notificationStore.markAsRead(notification.id)
  }
}

const deleteNotification = async (notificationId: string) => {
  if (confirm('Delete this notification?')) {
    await notificationStore.deleteNotification(notificationId)
  }
}

const markAllAsRead = async () => {
  await notificationStore.markAllAsRead()
}

const sendAnnouncement = async () => {
  try {
    announcementLoading.value = true
    await notificationStore.sendSystemAnnouncement({
      title: announcementForm.title,
      message: announcementForm.message,
      targetRole: announcementForm.targetRole || undefined,
    })
    closeAnnouncementModal()
    await fetchNotifications()
  } catch (error) {
    console.error('Error sending announcement:', error)
    alert('Failed to send announcement. Please try again.')
  } finally {
    announcementLoading.value = false
  }
}

const closeAnnouncementModal = () => {
  showAnnouncementModal.value = false
  announcementForm.title = ''
  announcementForm.message = ''
  announcementForm.targetRole = ''
}

// Utilities
const getNotificationIcon = (type: Notification['type']) => {
  return notificationStore.getNotificationIcon(type)
}

const getIconBgClass = (type: Notification['type']): string => {
  const map: Record<Notification['type'], string> = {
    LEAVE_REQUEST_SUBMITTED: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600',
    LEAVE_REQUEST_APPROVED:  'bg-green-100 dark:bg-green-900/40 text-green-600',
    LEAVE_REQUEST_REJECTED:  'bg-red-100 dark:bg-red-900/40 text-red-600',
    PAYROLL_PROCESSED:       'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600',
    PERFORMANCE_REVIEW_DUE:  'bg-orange-100 dark:bg-orange-900/40 text-orange-600',
    ATTENDANCE_REMINDER:     'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600',
    SYSTEM_ANNOUNCEMENT:     'bg-purple-100 dark:bg-purple-900/40 text-purple-600',
    BIRTHDAY_REMINDER:       'bg-pink-100 dark:bg-pink-900/40 text-pink-600',
    WORK_ANNIVERSARY:        'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600',
    DOCUMENT_EXPIRY:         'bg-gray-100 dark:bg-gray-700 text-gray-600',
    TASK_ASSIGNED:           'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-600',
    MEETING_SCHEDULED:       'bg-teal-100 dark:bg-teal-900/40 text-teal-600',
    PDR_CREATION:            'bg-violet-100 dark:bg-violet-900/40 text-violet-600',
    PDR_SUBMISSION:          'bg-violet-100 dark:bg-violet-900/40 text-violet-600',
    PDR_REVIEW:              'bg-violet-100 dark:bg-violet-900/40 text-violet-600',
    PDR_APPROVAL:            'bg-violet-100 dark:bg-violet-900/40 text-violet-600',
    PDR_REJECTED:            'bg-violet-100 dark:bg-violet-900/40 text-violet-600',
    TICKET_CREATED:          'bg-blue-100 dark:bg-blue-900/40 text-blue-600',
    TICKET_ASSIGNED:         'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600',
    TICKET_UPDATED:          'bg-sky-100 dark:bg-sky-900/40 text-sky-600',
    TICKET_COMMENT:          'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-600',
    TICKET_RESOLVED:         'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600',
    TICKET_SLA_BREACHED:     'bg-red-100 dark:bg-red-900/40 text-red-600',
  }
  return map[type] || 'bg-gray-100 dark:bg-gray-700 text-gray-600'
}

const formatTimeAgo = (dateString: string) => {
  return notificationStore.formatTimeAgo(dateString)
}

const getPriorityBadgeClasses = (priority: Notification['priority']) => {
  const classMap: Record<Notification['priority'], string> = {
    LOW:    'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    MEDIUM: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    HIGH:   'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    URGENT: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  }
  return classMap[priority] || classMap.MEDIUM
}

const formatNotificationType = (type: Notification['type']): string => {
  const typeMap: Record<Notification['type'], string> = {
    LEAVE_REQUEST_SUBMITTED: 'Leave',
    LEAVE_REQUEST_APPROVED:  'Leave',
    LEAVE_REQUEST_REJECTED:  'Leave',
    PAYROLL_PROCESSED:       'Payroll',
    PERFORMANCE_REVIEW_DUE:  'Performance',
    ATTENDANCE_REMINDER:     'Attendance',
    SYSTEM_ANNOUNCEMENT:     'Announcement',
    BIRTHDAY_REMINDER:       'Birthday',
    WORK_ANNIVERSARY:        'Anniversary',
    DOCUMENT_EXPIRY:         'Document',
    TASK_ASSIGNED:           'Task',
    MEETING_SCHEDULED:       'Meeting',
    PDR_CREATION:            'PDR',
    PDR_SUBMISSION:          'PDR',
    PDR_REVIEW:              'PDR',
    PDR_APPROVAL:            'PDR',
    PDR_REJECTED:            'PDR',
    TICKET_CREATED:          'Ticket',
    TICKET_ASSIGNED:         'Ticket',
    TICKET_UPDATED:          'Ticket',
    TICKET_COMMENT:          'Ticket',
    TICKET_RESOLVED:         'Ticket',
    TICKET_SLA_BREACHED:     'Ticket SLA',
  }
  return typeMap[type] || type
}

// Lifecycle
const PAGE_SIZE = 20

const fetchNotifications = async () => {
  await notificationStore.fetchNotifications({ page: 1, limit: PAGE_SIZE })
}

const loadMore = async () => {
  if (!hasMore.value || loadingMore.value) return
  loadingMore.value = true
  await notificationStore.fetchNotifications({ page: currentPage.value + 1, limit: PAGE_SIZE })
  loadingMore.value = false
}

onMounted(() => {
  fetchNotifications()
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
