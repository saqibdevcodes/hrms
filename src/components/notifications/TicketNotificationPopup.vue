<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed right-3 top-3 z-[100000] flex w-[calc(100vw-1.5rem)] max-w-sm flex-col gap-2 sm:right-5 sm:top-20"
      aria-live="polite"
      aria-label="Ticket notifications"
    >
      <TransitionGroup name="ticket-popup">
        <article
          v-for="popup in popups"
          :key="popup.id"
          class="pointer-events-auto relative overflow-hidden rounded-xl border bg-white shadow-2xl shadow-slate-900/15 dark:bg-slate-900"
          :class="popupClasses(popup)"
          :role="popup.priority === 'URGENT' ? 'alert' : 'status'"
        >
          <div class="flex items-start gap-3 p-4">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" :class="iconClasses(popup)">
              <component :is="popupIcon(popup)" class="h-5 w-5" aria-hidden="true" />
            </span>

            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2">
                <span class="text-[9px] font-bold uppercase tracking-[0.13em]" :class="labelClasses(popup)">{{ popupLabel(popup) }}</span>
                <span v-if="popup.data?.ticketNumber" class="truncate text-[9px] font-semibold text-slate-400">{{ popup.data.ticketNumber }}</span>
              </div>
              <h3 class="mt-1 text-sm font-bold leading-snug text-slate-900 dark:text-white">{{ popup.title }}</h3>
              <p class="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">{{ popup.message }}</p>
              <div class="mt-3 flex items-center gap-2">
                <button class="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-[10px] font-bold text-white transition hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-blue-600 dark:hover:bg-blue-500" type="button" @click="openTicket(popup)">
                  Open ticket
                  <ArrowUpRight class="h-3 w-3" />
                </button>
                <button class="rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200" type="button" @click="dismiss(popup.id)">Dismiss</button>
              </div>
            </div>

            <button class="-mr-1 -mt-1 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:hover:bg-slate-800" type="button" aria-label="Dismiss notification" @click="dismiss(popup.id)">
              <X class="h-4 w-4" />
            </button>
          </div>
          <div class="h-0.5 origin-left animate-ticket-popup-progress" :class="progressClasses(popup)" :style="{ animationDuration: `${popupLifetime(popup)}ms` }"></div>
        </article>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  AlertTriangle,
  ArrowUpRight,
  CircleCheck,
  LifeBuoy,
  MessageSquare,
  RefreshCw,
  UserCheck,
  X,
} from 'lucide-vue-next'
import { useNotificationStore, type Notification } from '@/stores/notificationStore'

const TICKET_TYPES = new Set<Notification['type']>([
  'TICKET_CREATED',
  'TICKET_ASSIGNED',
  'TICKET_UPDATED',
  'TICKET_COMMENT',
  'TICKET_RESOLVED',
  'TICKET_SLA_BREACHED',
])

const router = useRouter()
const notificationStore = useNotificationStore()
const popups = ref<Notification[]>([])
const timers = new Map<string, ReturnType<typeof setTimeout>>()

watch(
  () => notificationStore.latestRealtimeNotification,
  (notification) => {
    if (!notification || !TICKET_TYPES.has(notification.type)) return
    if (popups.value.some((popup) => popup.id === notification.id)) return
    popups.value = [notification, ...popups.value].slice(0, 4)
    const removedIds = new Set(popups.value.map((popup) => popup.id))
    for (const id of timers.keys()) {
      if (!removedIds.has(id)) clearPopupTimer(id)
    }
    timers.set(notification.id, setTimeout(() => dismiss(notification.id), popupLifetime(notification)))
  },
)

function popupLifetime(notification: Notification) {
  return notification.priority === 'URGENT' ? 15000 : notification.priority === 'HIGH' ? 10000 : 7000
}

function clearPopupTimer(id: string) {
  const timer = timers.get(id)
  if (timer) clearTimeout(timer)
  timers.delete(id)
}

function dismiss(id: string) {
  clearPopupTimer(id)
  popups.value = popups.value.filter((popup) => popup.id !== id)
}

async function openTicket(notification: Notification) {
  dismiss(notification.id)
  if (!notification.isRead) void notificationStore.markAsRead(notification.id)
  await router.push({
    path: '/tickets',
    query: notification.data?.ticketId ? { ticket: String(notification.data.ticketId) } : {},
  })
}

function popupIcon(notification: Notification) {
  const icons: Partial<Record<Notification['type'], unknown>> = {
    TICKET_CREATED: LifeBuoy,
    TICKET_ASSIGNED: UserCheck,
    TICKET_UPDATED: RefreshCw,
    TICKET_COMMENT: MessageSquare,
    TICKET_RESOLVED: CircleCheck,
    TICKET_SLA_BREACHED: AlertTriangle,
  }
  return icons[notification.type] || LifeBuoy
}

function popupLabel(notification: Notification) {
  const labels: Partial<Record<Notification['type'], string>> = {
    TICKET_CREATED: 'New ticket',
    TICKET_ASSIGNED: 'Assignment',
    TICKET_UPDATED: 'Ticket update',
    TICKET_COMMENT: 'New reply',
    TICKET_RESOLVED: 'Resolved',
    TICKET_SLA_BREACHED: 'SLA alert',
  }
  return labels[notification.type] || 'Ticket notification'
}

function popupClasses(notification: Notification) {
  if (notification.type === 'TICKET_SLA_BREACHED') return 'border-red-200 dark:border-red-900/70'
  if (notification.type === 'TICKET_RESOLVED') return 'border-emerald-200 dark:border-emerald-900/70'
  return 'border-blue-200 dark:border-blue-900/70'
}

function iconClasses(notification: Notification) {
  if (notification.type === 'TICKET_SLA_BREACHED') return 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300'
  if (notification.type === 'TICKET_RESOLVED') return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300'
  if (notification.type === 'TICKET_ASSIGNED') return 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300'
  return 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300'
}

function labelClasses(notification: Notification) {
  if (notification.type === 'TICKET_SLA_BREACHED') return 'text-red-600 dark:text-red-300'
  if (notification.type === 'TICKET_RESOLVED') return 'text-emerald-600 dark:text-emerald-300'
  return 'text-blue-600 dark:text-blue-300'
}

function progressClasses(notification: Notification) {
  if (notification.type === 'TICKET_SLA_BREACHED') return 'bg-red-500'
  if (notification.type === 'TICKET_RESOLVED') return 'bg-emerald-500'
  return 'bg-blue-500'
}

onBeforeUnmount(() => {
  for (const timer of timers.values()) clearTimeout(timer)
  timers.clear()
})
</script>

<style scoped>
.ticket-popup-enter-active,
.ticket-popup-leave-active { transition: opacity 180ms ease, transform 180ms ease; }
.ticket-popup-enter-from,
.ticket-popup-leave-to { opacity: 0; transform: translateX(1rem) scale(.98); }
.ticket-popup-move { transition: transform 180ms ease; }
@keyframes ticket-popup-progress { from { transform: scaleX(1); } to { transform: scaleX(0); } }
.animate-ticket-popup-progress { animation-name: ticket-popup-progress; animation-timing-function: linear; animation-fill-mode: forwards; }
@media (prefers-reduced-motion: reduce) {
  .ticket-popup-enter-active,
  .ticket-popup-leave-active,
  .ticket-popup-move { transition: none; }
  .animate-ticket-popup-progress { animation: none; }
}
</style>
