<template>
  <div
    class="bg-white dark:bg-gray-900 rounded-sm shadow-sm border border-gray-150 dark:border-gray-800 overflow-hidden text-xs"
  >
    <!-- Unified Header -->
    <div
      class="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 flex justify-between items-center"
    >
      <h2 class="text-sm font-bold text-white tracking-wide">Employee & PDR Information</h2>
      <span
        :class="getStatusClass(pdrInfo?.status || '')"
        class="px-2.5 py-0.5 rounded-full font-semibold border border-white/10 shadow-sm"
      >
        {{ getStatusLabel(pdrInfo?.status || '') }}
      </span>
    </div>

    <!-- Content Grid -->
    <div
      class="p-3.5 grid sm:grid-cols-2 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 dark:divide-gray-800"
    >
      <!-- Left Column: Employee Info -->
      <div class="space-y-2">
        <h3
          class="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5 mb-1"
        >
          <svg
            class="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            ></path>
          </svg>
          Employee Details
        </h3>

        <div class="space-y-1.5 pr-1">
          <div
            class="flex justify-between items-center py-1 border-b border-gray-50 dark:border-gray-850/50"
          >
            <span class="font-medium text-gray-500 dark:text-gray-400">Name</span>
            <span class="font-semibold text-gray-900 dark:text-white text-right">{{
              employeeInfo?.name || 'N/A'
            }}</span>
          </div>
          <div
            class="flex justify-between items-center py-1 border-b border-gray-50 dark:border-gray-850/50"
          >
            <span class="font-medium text-gray-500 dark:text-gray-400">Employee ID</span>
            <span class="font-semibold text-gray-900 dark:text-white text-right">{{
              employeeInfo?.employeeId || 'N/A'
            }}</span>
          </div>
          <div
            class="flex justify-between items-center py-1 border-b border-gray-50 dark:border-gray-850/50"
          >
            <span class="font-medium text-gray-500 dark:text-gray-400">Department</span>
            <span class="font-semibold text-gray-900 dark:text-white text-right">{{
              employeeInfo?.department || 'N/A'
            }}</span>
          </div>
          <div
            class="flex justify-between items-center py-1 border-b border-gray-50 dark:border-gray-850/50"
          >
            <span class="font-medium text-gray-500 dark:text-gray-400">Designation</span>
            <span class="font-semibold text-gray-900 dark:text-white text-right">{{
              employeeInfo?.position || 'N/A'
            }}</span>
          </div>
          <div class="flex justify-between items-center py-1">
            <span class="font-medium text-gray-500 dark:text-gray-400">Joining Date</span>
            <span class="font-semibold text-gray-900 dark:text-white text-right">{{
              formatDate(employeeInfo?.joiningDate)
            }}</span>
          </div>
        </div>
      </div>

      <!-- Right Column: PDR Info -->
      <div class="space-y-2 pt-3 sm:pt-0 sm:pl-4">
        <h3
          class="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1.5 mb-1"
        >
          <svg
            class="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            ></path>
          </svg>
          PDR Progress
        </h3>

        <div class="space-y-1.5">
          <div
            class="flex justify-between items-center py-1 border-b border-gray-50 dark:border-gray-850/50"
          >
            <span class="font-medium text-gray-500 dark:text-gray-400">Cycle</span>
            <span class="font-semibold text-gray-900 dark:text-white text-right">{{
              pdrInfo?.cycle || 'N/A'
            }}</span>
          </div>
          <div
            class="flex justify-between items-center py-1 border-b border-gray-50 dark:border-gray-850/50"
          >
            <span class="font-medium text-gray-500 dark:text-gray-400">Timeline</span>
            <select
              v-if="isEmployee && canEditEmployee"
              v-model="localTimeline"
              class="font-semibold border border-gray-200 dark:border-gray-700 rounded px-2 py-0.5 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">Not specified</option>
              <option value="3 Months">3 Months</option>
              <option value="6 Months">6 Months</option>
              <option value="12 Months">12 Months</option>
            </select>
            <span v-else class="font-semibold text-gray-900 dark:text-white text-right">
              {{ getTimelineDisplay(pdrInfo?.timeline) }}
            </span>
          </div>
          <div
            class="flex justify-between items-center py-1 border-b border-gray-50 dark:border-gray-850/50"
          >
            <span class="font-medium text-gray-500 dark:text-gray-400">Line Manager</span>
            <span class="font-semibold text-gray-900 dark:text-white text-right">{{
              pdrInfo?.lineManagerName || 'Not assigned'
            }}</span>
          </div>
          <div class="flex justify-between items-center py-1">
            <span class="font-medium text-gray-500 dark:text-gray-400">Created Date</span>
            <span class="font-semibold text-gray-900 dark:text-white text-right">{{
              formatDate(pdrInfo?.createdDate)
            }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, ref, defineEmits, watch, type PropType } from 'vue'

interface EmployeeInfo {
  name: string
  employeeId: string
  department: string
  position: string
  joiningDate: string
}

interface PdrInfo {
  cycle: string
  status: string
  timeline?: string
  lineManagerName?: string
  createdDate: string
}

const props = defineProps({
  timeline: { type: String, default: '' },
  isEmployee: Boolean,
  isLineManager: Boolean,
  isHROrAdmin: Boolean,
  showManagerColumn: Boolean,
  canEditEmployee: Boolean,
  employeeInfo: {
    type: Object as PropType<EmployeeInfo>,
    default: () => ({}),
  },
  pdrInfo: {
    type: Object as PropType<PdrInfo>,
    default: () => ({}),
  },
})

const emit = defineEmits(['update:timeline'])

const localTimeline = ref(props.timeline)

watch(
  () => props.timeline,
  (newValue) => {
    localTimeline.value = newValue
  },
)

watch(localTimeline, (newValue) => {
  emit('update:timeline', newValue)
})

const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const getTimelineDisplay = (timeline?: string) => {
  if (!timeline) return 'Not specified'
  if (timeline.includes('Month')) return timeline
  return `${timeline} Months`
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    CREATED_BY_HR: 'Pending Employee',
    EMPLOYEE_PENDING: 'Employee Pending',
    EMPLOYEE_SUBMITTED_TO_HR: 'Submitted to HR',
    HR_REVIEWING_EMPLOYEE: 'HR Reviewing',
    HR_APPROVED_EMPLOYEE: 'Pending Manager',
    MANAGER_PENDING: 'Manager Pending',
    MANAGER_SUBMITTED_TO_HR: 'Submitted to HR',
    HR_APPROVED_MANAGER: 'Pending Acknowledgment',
    COMPLETED: 'Completed',
  }
  return labels[status] || status.replace(/_/g, ' ')
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    CREATED_BY_HR: 'bg-blue-500/20 text-blue-100',
    EMPLOYEE_PENDING: 'bg-yellow-500/20 text-yellow-100',
    EMPLOYEE_SUBMITTED_TO_HR: 'bg-purple-500/20 text-purple-100',
    HR_REVIEWING_EMPLOYEE: 'bg-indigo-500/20 text-indigo-100',
    HR_APPROVED_EMPLOYEE: 'bg-green-500/20 text-green-100',
    MANAGER_PENDING: 'bg-yellow-500/20 text-yellow-100',
    MANAGER_SUBMITTED_TO_HR: 'bg-purple-500/20 text-purple-100',
    HR_APPROVED_MANAGER: 'bg-green-500/20 text-green-100',
    COMPLETED: 'bg-emerald-500/20 text-emerald-100',
  }
  return classes[status] || 'bg-gray-500/20 text-gray-100'
}
</script>
