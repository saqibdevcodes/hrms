<template>
  <div
    v-if="eventStore.showDetailModal && eventStore.selectedEvent"
    class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
  >
    <div
      class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
    >
      <!-- Modal Header -->
      <div
        class="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50"
      >
        <div class="flex items-center gap-3">
          <span
            class="px-2.5 py-1 text-xs font-bold uppercase rounded-md tracking-wider"
            :class="getStatusBadgeClass(eventStore.selectedEvent.status)"
          >
            {{ eventStore.selectedEvent.status }}
          </span>
          <h2 class="text-xl font-bold text-slate-900 dark:text-white truncate max-w-md">
            {{ eventStore.selectedEvent.title }}
          </h2>
        </div>

        <button
          @click="eventStore.showDetailModal = false"
          class="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Modal Body Tab Controls -->
      <div class="flex border-b border-slate-200 dark:border-slate-800 px-6 bg-white dark:bg-slate-900 text-xs font-semibold">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          class="py-3 px-4 border-b-2 transition-colors flex items-center gap-2 focus:outline-none"
          :class="
            activeTab === tab.id
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          "
        >
          {{ tab.name }}
          <span v-if="tab.count" class="px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px]">
            {{ tab.count }}
          </span>
        </button>
      </div>

      <!-- Tab Content Area -->
      <div class="p-6 overflow-y-auto flex-1 space-y-6">
        <!-- Tab 1: Overview & Location -->
        <div v-if="activeTab === 'overview'" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 space-y-1">
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Date & Duration</span>
              <div class="text-sm font-bold text-slate-800 dark:text-slate-200">
                {{ formatFullDateRange(eventStore.selectedEvent.eventDate, eventStore.selectedEvent.eventEndDate) }}
              </div>
              <div class="text-xs text-slate-500">
                {{ formatTime(eventStore.selectedEvent.startTime) }}
                <span v-if="eventStore.selectedEvent.endTime"> - {{ formatTime(eventStore.selectedEvent.endTime) }}</span>
              </div>
            </div>

            <div class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 space-y-1">
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Event Host</span>
              <div class="text-sm font-bold text-indigo-600 dark:text-indigo-400 truncate">
                🎤 {{ eventStore.selectedEvent.eventHostUser ? `${eventStore.selectedEvent.eventHostUser.firstName} ${eventStore.selectedEvent.eventHostUser.lastName}` : (eventStore.selectedEvent.customEventHostName || 'Not Specified') }}
              </div>
              <div class="text-xs text-slate-500 truncate" v-if="eventStore.selectedEvent.eventHostUser?.department">
                {{ eventStore.selectedEvent.eventHostUser.department }}
              </div>
            </div>

            <div class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 space-y-1">
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mode & Priority</span>
              <div class="flex items-center gap-2">
                <span class="text-sm font-bold text-slate-800 dark:text-slate-200">{{ eventStore.selectedEvent.mode }}</span>
                <span class="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                  {{ eventStore.selectedEvent.priority }}
                </span>
              </div>
              <div class="text-xs text-slate-500">
                {{ getEventTypesSummary(eventStore.selectedEvent) }}
              </div>
            </div>

            <div class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 space-y-1">
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Venue / Location</span>
              <div class="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
                <template v-if="eventStore.selectedEvent.mode === 'ONLINE'">
                  {{ eventStore.selectedEvent.onlinePlatform || 'Online Event' }}
                </template>
                <template v-else>
                  {{ eventStore.selectedEvent.venue?.name || eventStore.selectedEvent.customVenueName || 'No Venue Specified' }}
                </template>
              </div>
              <div class="text-xs text-slate-500 truncate">
                <a
                  v-if="eventStore.selectedEvent.meetingLink"
                  :href="eventStore.selectedEvent.meetingLink"
                  target="_blank"
                  class="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-bold"
                >
                  Join Virtual Meeting
                </a>
                <span v-else>{{ eventStore.selectedEvent.venue?.address || eventStore.selectedEvent.customVenueAddress || '—' }}</span>
              </div>
            </div>
          </div>

          <!-- Description -->
          <div class="space-y-2" v-if="eventStore.selectedEvent.description">
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Description</h4>
            <div class="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
              {{ eventStore.selectedEvent.description }}
            </div>
          </div>

          <!-- Cancellation Warning Banner -->
          <div
            v-if="eventStore.selectedEvent.status === 'CANCELLED'"
            class="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg text-xs space-y-1 text-rose-800 dark:text-rose-300"
          >
            <div class="font-bold flex items-center gap-2 text-sm">
              <svg class="w-4 h-4 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Event Cancelled
            </div>
            <p>Reason: <strong>{{ eventStore.selectedEvent.cancellationReason || 'No reason provided' }}</strong></p>
          </div>
        </div>

        <!-- Tab 2: Requirements -->
        <div v-if="activeTab === 'requirements'" class="space-y-4">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Department Requirements & Handlers</h4>
          <div v-if="!eventStore.selectedEvent.requirements || !eventStore.selectedEvent.requirements.length" class="text-center py-8 text-slate-400 text-xs">
            No specific department requirements defined for this event.
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="req in eventStore.selectedEvent.requirements"
              :key="req.id"
              class="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div class="space-y-1">
                <div class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span v-if="req.requirement?.parent" class="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                    {{ req.requirement.parent.name }} &rarr;
                  </span>
                  <span>{{ req.requirement?.name || req.customRequirement }}</span>
                </div>

                <div class="flex items-center gap-3 text-xs text-slate-500">
                  <span v-if="req.departmentName" class="px-2 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded">
                    Dept: {{ req.departmentName }}
                  </span>
                  <span v-if="req.assignedEmployee" class="text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1">
                    👤 Handler: {{ req.assignedEmployee.firstName }} {{ req.assignedEmployee.lastName }} ({{ req.assignedEmployee.department || 'Staff' }})
                  </span>
                </div>
              </div>

              <div v-if="req.quantity" class="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 text-xs font-bold rounded-full shrink-0">
                Qty: {{ req.quantity }} {{ req.unit || '' }}
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 3: Event Team & Acknowledgement Status -->
        <div v-if="activeTab === 'team'" class="space-y-4">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Assigned Team Members & RSVP Status</h4>
          </div>

          <div v-if="!eventStore.selectedEvent.assignees || !eventStore.selectedEvent.assignees.length" class="text-center py-8 text-slate-400 text-xs">
            No team members assigned yet.
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              v-for="ass in eventStore.selectedEvent.assignees"
              :key="ass.id"
              class="p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-lg flex items-center justify-between gap-3"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                  {{ getInitials(ass.employee ? `${ass.employee.firstName} ${ass.employee.lastName}` : ass.externalName) }}
                </div>
                <div class="min-w-0">
                  <div class="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {{ ass.employee ? `${ass.employee.firstName} ${ass.employee.lastName}` : ass.externalName }}
                  </div>
                  <div class="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                    {{ ass.responsibilityType }}
                  </div>
                  <div class="text-[11px] text-slate-400 truncate">
                    {{ ass.employee ? `Internal (${ass.employee.department || 'Staff'})` : 'External Contact' }}
                  </div>
                </div>
              </div>

              <!-- Acknowledgement Status Badge -->
              <div class="shrink-0 text-right">
                <span
                  class="px-2.5 py-1 text-[10px] font-bold uppercase rounded-full"
                  :class="getAckBadgeClass(ass.acknowledgementStatus)"
                >
                  {{ ass.acknowledgementStatus || 'PENDING' }}
                </span>
              </div>
            </div>
          </div>

          <!-- RSVP Acknowledgement Action Buttons for Logged-In Assigned User -->
          <div
            v-if="myAssignment"
            class="p-4 bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 rounded-xl space-y-3 mt-4"
          >
            <div class="flex items-center justify-between">
              <div>
                <span class="text-xs font-bold text-indigo-900 dark:text-indigo-200 uppercase tracking-wider">Your Assignment Status</span>
                <p class="text-xs text-indigo-700 dark:text-indigo-300">You are assigned as <strong>{{ myAssignment.responsibilityType }}</strong>. Please confirm your attendance.</p>
              </div>
              <span class="px-2.5 py-1 text-xs font-bold uppercase rounded-full" :class="getAckBadgeClass(myAssignment.acknowledgementStatus)">
                {{ myAssignment.acknowledgementStatus || 'PENDING' }}
              </span>
            </div>

            <div class="flex items-center gap-3 pt-2">
              <button
                @click="handleAcknowledge('ACCEPTED')"
                :disabled="eventStore.loading"
                class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5"
              >
                <span>✓ Accept & Confirm Attendance</span>
              </button>

              <button
                @click="handleAcknowledge('DECLINED')"
                :disabled="eventStore.loading"
                class="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5"
              >
                <span>✕ Decline Assignment</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Tab 4: Outsourcing -->
        <div v-if="activeTab === 'outsourcing'" class="space-y-4">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Outsourcing & Vendor Info</h4>
          <div v-if="!eventStore.selectedEvent.isOutsourced" class="p-6 text-center bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-lg text-slate-400 text-xs">
            This event is NOT outsourced. All activities are managed internally.
          </div>

          <div v-else class="space-y-4 bg-slate-50 dark:bg-slate-800/50 p-5 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span class="text-xs text-slate-400 font-semibold">Vendor / Company</span>
                <div class="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {{ eventStore.selectedEvent.vendorName || 'N/A' }}
                </div>
              </div>
              <div>
                <span class="text-xs text-slate-400 font-semibold">Contact Person</span>
                <div class="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {{ eventStore.selectedEvent.vendorContactPerson || 'N/A' }}
                </div>
              </div>
              <div>
                <span class="text-xs text-slate-400 font-semibold">Estimated Cost</span>
                <div class="text-sm font-black text-emerald-600 dark:text-emerald-400">
                  PKR {{ eventStore.selectedEvent.estimatedCost ? Number(eventStore.selectedEvent.estimatedCost).toLocaleString() : '0' }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 5: Checklist -->
        <div v-if="activeTab === 'checklist'" class="space-y-4">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Execution Checklist</h4>
            <span class="text-xs font-bold text-slate-600 dark:text-slate-300">
              {{ getCompletedChecklistCount(eventStore.selectedEvent.checklists) }} / {{ eventStore.selectedEvent.checklists?.length || 0 }} Done
            </span>
          </div>

          <div v-if="!eventStore.selectedEvent.checklists || !eventStore.selectedEvent.checklists.length" class="text-center py-8 text-slate-400 text-xs">
            No checklist items added.
          </div>

          <div v-else class="space-y-2">
            <div
              v-for="item in eventStore.selectedEvent.checklists"
              :key="item.id"
              class="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-lg flex items-center justify-between gap-3"
            >
              <label class="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                <input
                  type="checkbox"
                  :checked="item.completed"
                  @change="toggleChecklist(item.id, !item.completed)"
                  class="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                />
                <span
                  class="text-xs font-medium text-slate-800 dark:text-slate-200 truncate"
                  :class="{ 'line-through text-slate-400 dark:text-slate-500': item.completed }"
                >
                  {{ item.title }}
                </span>
              </label>

              <span v-if="item.completed" class="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold rounded">
                Completed
              </span>
            </div>
          </div>
        </div>

        <!-- Tab 6: Activity History Log -->
        <div v-if="activeTab === 'history'" class="space-y-4">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Activity History Log</h4>
          <div v-if="!eventStore.selectedEvent.activityLogs || !eventStore.selectedEvent.activityLogs.length" class="text-center py-8 text-slate-400 text-xs">
            No activity history recorded.
          </div>

          <div v-else class="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
            <div
              v-for="log in eventStore.selectedEvent.activityLogs"
              :key="log.id"
              class="relative pl-8 space-y-0.5"
            >
              <div class="absolute left-1.5 top-1.5 w-4 h-4 rounded-full bg-indigo-600 border-2 border-white dark:border-slate-900"></div>
              <div class="text-xs font-bold text-slate-800 dark:text-slate-200">
                {{ log.description }}
              </div>
              <div class="text-[11px] text-slate-400">
                {{ formatDate(log.createdAt) }} at {{ formatTime(log.createdAt) }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
        <div class="flex items-center gap-2">
          <button
            v-if="(authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin) && eventStore.selectedEvent.status !== 'CANCELLED'"
            @click="eventStore.openCancelModal(eventStore.selectedEvent.id)"
            class="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors"
          >
            Cancel Event
          </button>
        </div>

        <button
          @click="eventStore.showDetailModal = false"
          class="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEventStore } from '@/stores/eventStore'
import { useAuthStore } from '@/stores'

const eventStore = useEventStore()
const authStore = useAuthStore()

const activeTab = ref('overview')

const tabs = computed(() => [
  { id: 'overview', name: 'Overview' },
  { id: 'requirements', name: 'Requirements', count: eventStore.selectedEvent?.requirements?.length || 0 },
  { id: 'team', name: 'Event Team', count: eventStore.selectedEvent?.assignees?.length || 0 },
  { id: 'outsourcing', name: 'Outsourcing' },
  { id: 'checklist', name: 'Checklist', count: eventStore.selectedEvent?.checklists?.length || 0 },
  { id: 'history', name: 'Activity Log' },
])

const myAssignment = computed(() => {
  if (!eventStore.selectedEvent?.assignees || !authStore.currentUser?.id) return null
  return eventStore.selectedEvent.assignees.find((a: any) => a.employeeId === authStore.currentUser?.id)
})

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const formatFullDateRange = (startDateStr: string, endDateStr?: string) => {
  if (!startDateStr) return '—'
  const start = formatDate(startDateStr)
  if (!endDateStr || endDateStr === startDateStr) return start
  const end = formatDate(endDateStr)
  return `${start} to ${end}`
}

const formatTime = (timeStr: string) => {
  if (!timeStr) return '—'
  return new Date(timeStr).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getInitials = (name?: string) => {
  if (!name) return '?'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
}

const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case 'PENDING_APPROVAL':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-bold border border-amber-300 dark:border-amber-700'
    case 'SCHEDULED':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
    case 'IN_PROGRESS':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
    case 'COMPLETED':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
    case 'CANCELLED':
      return 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
    default:
      return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
  }
}

const getAckBadgeClass = (status?: string) => {
  switch (status) {
    case 'ACCEPTED':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 font-bold'
    case 'DECLINED':
      return 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300 font-bold'
    default:
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 font-bold'
  }
}

const getEventTypesSummary = (event: any) => {
  const types: string[] = []
  if (event.eventTypes && event.eventTypes.length) {
    event.eventTypes.forEach((et: any) => types.push(et.eventType.name))
  }
  if (event.customEventType) types.push(event.customEventType)
  return types.join(', ') || 'General Event'
}

const getCompletedChecklistCount = (checklists?: any[]) => {
  if (!checklists) return 0
  return checklists.filter((c) => c.completed).length
}

const toggleChecklist = (checklistId: string, completed: boolean) => {
  eventStore.toggleChecklistItem(checklistId, completed)
}

const handleAcknowledge = async (status: 'ACCEPTED' | 'DECLINED') => {
  if (!eventStore.selectedEvent) return
  await eventStore.acknowledgeAssignment(eventStore.selectedEvent.id, status)
}
</script>
