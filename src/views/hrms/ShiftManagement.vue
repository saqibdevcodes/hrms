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
    <div class="mx-auto animate-fade-in">
      <!-- Modernized Header Section -->
      <div
        class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 mb-6"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <!-- Title Block -->
          <div>
            <h1 class="text-base font-bold text-slate-800 dark:text-slate-200">Shift Management</h1>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Manage work shifts and operational company schedules
            </p>
          </div>

          <!-- Consolidated Action Buttons Bar -->
          <div class="flex flex-wrap items-center gap-2">
            <button
              @click="shiftManagementStore.openModal('add')"
              class="inline-flex items-center px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white rounded-md transition-colors shadow-sm"
            >
              <svg
                class="h-4 w-4 mr-1 stroke-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span>Add Shift</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Grid Data Wrapper Card -->
      <div
        class="bg-white dark:bg-slate-900 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <!-- Modernized Compact AgGridVue Configuration -->
        <AgGridVue
          :rowData="shiftManagementStore.shifts"
          :columnDefs="columnDefs"
          class="ag-theme-alpine w-full text-xs"
          :style="{ height: '420px' }"
          :rowHeight="38"
          :headerHeight="38"
          @grid-ready="onGridReady"
          :loading="shiftManagementStore.isLoading"
          :theme="isDarkMode ? myTheme : themeQuartz"
        />

        <!-- Custom Compact Pagination Bar -->
        <div
          class="flex flex-wrap items-center justify-between gap-4 px-6 py-3 bg-slate-50/50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800"
        >
          <div class="flex items-center space-x-2.5">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400"
              >Rows per page</span
            >
            <select
              v-model.number="filters.limit"
              @change="onPageSizeChange"
              class="text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
            >
              <option v-for="size in [10, 20, 50, 100]" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
          </div>

          <div class="flex items-center space-x-1.5">
            <span class="text-xs text-slate-500 dark:text-slate-400 mr-2">
              Page
              <strong class="text-slate-800 dark:text-white font-semibold">{{
                filters.page
              }}</strong>
              of
              <strong class="text-slate-800 dark:text-white font-semibold">{{ totalPages }}</strong>
              &nbsp;·&nbsp;
              <span class="font-medium">{{ shiftManagementStore.totalRecords }} records</span>
            </span>
            <button
              @click="goToPage(1)"
              :disabled="filters.page === 1 || shiftManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="First page"
            >
              «
            </button>
            <button
              @click="goToPage(filters.page - 1)"
              :disabled="filters.page === 1 || shiftManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Previous page"
            >
              ‹
            </button>

            <template v-for="p in visiblePages" :key="p">
              <span v-if="p === '...'" class="px-1 text-slate-400 dark:text-slate-600 text-xs"
                >…</span
              >
              <button
                v-else
                @click="goToPage(p as number)"
                :disabled="shiftManagementStore.isLoading"
                :class="[
                  'min-w-[1.75rem] h-7 px-1.5 rounded-lg text-xs font-bold transition-all',
                  p === filters.page
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/20'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300',
                ]"
              >
                {{ p }}
              </button>
            </template>

            <button
              @click="goToPage(filters.page + 1)"
              :disabled="filters.page >= totalPages || shiftManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Next page"
            >
              ›
            </button>
            <button
              @click="goToPage(totalPages)"
              :disabled="filters.page >= totalPages || shiftManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Last page"
            >
              »
            </button>
          </div>
        </div>
      </div>

      <!-- Create/Edit/View Shift Modal -->
      <transition name="fade">
        <div
          v-if="shiftManagementStore.showModal"
          class="fixed inset-0 backdrop-blur-sm bg-slate-900/40 dark:bg-slate-950/60 flex items-center justify-center z-[999] p-2"
        >
          <div
            class="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-md flex flex-col max-h-[90vh] overflow-hidden transform transition-all"
          >
            <!-- Modal Header -->
            <div
              class="flex items-center justify-between px-3 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0"
            >
              <h3 class="text-base font-bold text-slate-900 dark:text-white">
                {{
                  shiftManagementStore.modalMode === 'add'
                    ? 'Create New Shift'
                    : shiftManagementStore.modalMode === 'edit'
                      ? 'Edit Shift'
                      : 'Shift Details'
                }}
              </h3>
              <button
                @click="shiftManagementStore.closeModal()"
                class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <!-- Modal Dynamic Content Body -->
            <div
              class="p-4 overflow-y-auto min-h-0 flex-1 grid grid-cols-1 md:grid-cols-2 gap-5 items-start"
            >
              <details
                class="group rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800/70 dark:bg-amber-950/20 md:col-start-2 md:row-start-1"
              >
                <summary
                  class="flex cursor-pointer list-none items-center gap-2 rounded-lg p-3 text-amber-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:text-amber-100 [&::-webkit-details-marker]:hidden"
                >
                  <NotebookPen class="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span id="shift-timing-guide-title" class="flex-1 text-xs font-bold">
                    Shift timing notepad
                  </span>
                  <ChevronDown
                    class="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div class="px-3 pb-3">
                  <p class="mt-1 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                    Use these rules while entering the shift times. Check-in is the employee's arrival
                    punch; checkout is their leaving punch.
                  </p>

                  <dl class="mt-3 divide-y divide-amber-200/80 dark:divide-amber-800/60">
                    <div class="pb-3">
                      <dt class="text-xs font-bold text-slate-900 dark:text-slate-100">Start Time</dt>
                      <dd
                        id="shift-start-time-help"
                        class="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        The latest time an employee can check in without being late. Checking in after
                        this time, even by <strong>1 second</strong>, is marked <strong>late</strong>.
                      </dd>
                      <dd
                        class="mt-2 rounded border border-amber-200 bg-white/70 px-2 py-1.5 text-xs leading-relaxed text-amber-950 dark:border-amber-800/70 dark:bg-slate-900/50 dark:text-amber-100"
                      >
                        <strong>Example:</strong> If Start Time is 9:00 AM, a check-in at 9:00:01 AM
                        is late.
                      </dd>
                    </div>
                    <div class="py-3">
                      <dt class="text-xs font-bold text-slate-900 dark:text-slate-100">End Time</dt>
                      <dd
                        id="shift-end-time-help"
                        class="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        The expected checkout time. Checking out <strong>before</strong> this time is
                        marked as <strong>early out</strong>.
                      </dd>
                    </div>
                    <div class="py-3">
                      <dt class="text-xs font-bold text-slate-900 dark:text-slate-100">
                        Half Day Start
                      </dt>
                      <dd
                        id="shift-half-day-help"
                        class="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        Checking <strong>in after</strong> this time is considered
                        <strong>half-day leave</strong>.
                      </dd>
                    </div>
                    <div class="py-3">
                      <dt class="text-xs font-bold text-slate-900 dark:text-slate-100">
                        Full Day Start
                      </dt>
                      <dd
                        id="shift-full-day-help"
                        class="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        Checking <strong>in after</strong> this time is considered
                        <strong>full-day leave</strong>.
                      </dd>
                    </div>
                    <div class="pt-3">
                      <dt class="text-xs font-bold text-slate-900 dark:text-slate-100">
                        Early Out Time
                      </dt>
                      <dd
                        id="shift-early-out-help"
                        class="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        Checking <strong>out before</strong> this time is considered
                        <strong>half-day leave</strong>. Use this cutoff to specify when leaving early
                        counts as half-day leave.
                      </dd>
                    </div>
                  </dl>
                </div>
              </details>

              <form
                id="shiftManagementForm"
                @submit.prevent="shiftManagementStore.submitForm()"
                class="space-y-4 min-w-0 md:col-start-1 md:row-start-1"
              >
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-up">
                  <div class="md:col-span-2">
                    <label
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Shift Name *</label
                    >
                    <input
                      v-model="shiftManagementStore.formData.name"
                      type="text"
                      required
                      :disabled="shiftManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                      placeholder="e.g. Morning Shift, Evening Shift"
                    />
                  </div>
                  <div>
                    <label
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Status</label
                    >
                    <select
                      v-model="shiftManagementStore.formData.isActive"
                      :disabled="shiftManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    >
                      <option :value="true">Active</option>
                      <option :value="false">Inactive</option>
                    </select>
                  </div>
                </div>

                <CompanyAssignmentField
                  v-model="shiftManagementStore.formData.companyIds"
                  :disabled="shiftManagementStore.modalMode === 'view'"
                />

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      for="shift-start-time"
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Start Time *</label
                    >
                    <input
                      id="shift-start-time"
                      aria-describedby="shift-start-time-help"
                      v-model="shiftManagementStore.formData.startTime"
                      type="time"
                      required
                      :disabled="shiftManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    />
                  </div>

                  <div>
                    <label
                      for="shift-end-time"
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >End Time *</label
                    >
                    <input
                      id="shift-end-time"
                      aria-describedby="shift-end-time-help"
                      v-model="shiftManagementStore.formData.endTime"
                      type="time"
                      required
                      :disabled="shiftManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      for="shift-half-day-start"
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Half Day Start *</label
                    >
                    <input
                      id="shift-half-day-start"
                      aria-describedby="shift-half-day-help"
                      v-model="shiftManagementStore.formData.halfDayStart"
                      type="time"
                      required
                      :disabled="shiftManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    />
                  </div>

                  <div>
                    <label
                      for="shift-full-day-start"
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Full Day Start *</label
                    >
                    <input
                      id="shift-full-day-start"
                      aria-describedby="shift-full-day-help"
                      v-model="shiftManagementStore.formData.fullDayStart"
                      type="time"
                      required
                      :disabled="shiftManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    />
                  </div>

                  <div>
                    <label
                      for="shift-early-out"
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Early Out Time *</label
                    >
                    <input
                      id="shift-early-out"
                      aria-describedby="shift-early-out-help"
                      v-model="shiftManagementStore.formData.earlyOut"
                      type="time"
                      required
                      :disabled="shiftManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                    >Break Time (Minutes)</label
                  >
                  <input
                    v-model="shiftManagementStore.formData.breakTime"
                    type="number"
                    min="0"
                    max="480"
                    :disabled="shiftManagementStore.modalMode === 'view'"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    placeholder="Enter break duration"
                  />
                </div>
              </form>
            </div>

            <!-- Modal Sticky Footer Actions -->
            <div
              v-if="shiftManagementStore.modalMode !== 'view'"
              class="flex justify-end space-x-2.5 px-3 py-2 shrink-0"
            >
              <button
                type="button"
                @click="shiftManagementStore.closeModal()"
                class="inline-flex items-center gap-2 bg-rose-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="shiftManagementForm"
                :disabled="shiftManagementStore.isLoading"
                class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <svg
                  v-if="shiftManagementStore.isLoading"
                  class="animate-spin h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                  ></circle>
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span>{{
                  shiftManagementStore.isLoading
                    ? 'Saving...'
                    : shiftManagementStore.modalMode === 'add'
                      ? 'Create'
                      : 'Save Changes'
                }}</span>
              </button>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </component>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { NotebookPen, ChevronDown } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/authStore'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import UserLayout from '@/components/layout/UserLayout.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import { AgGridVue } from 'ag-grid-vue3'
import { useShiftManagementStore } from '@/stores/shiftManagement'
import { colorSchemeDarkBlue, themeQuartz } from 'ag-grid-community'
import { useTheme } from '../../components/layout/ThemeProvider.vue'
import CompanyAssignmentField from '@/components/hrms/CompanyAssignmentField.vue'

const authStore = useAuthStore()
const shiftManagementStore = useShiftManagementStore()
const myTheme = themeQuartz.withPart(colorSchemeDarkBlue)
const { isDarkMode } = useTheme()

const filters = reactive({
  page: 1,
  limit: 10,
  search: '',
  isActive: true,
})

const columnDefs = ref([
  {
    headerName: 'Name',
    field: 'name',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-semibold text-slate-800 dark:text-gray-200">
        ${params.value}
      </div>`
    },
  },
  {
    headerName: 'Time',
    field: 'startTime',
    flex: 1,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-700 dark:text-gray-300">
        ${shiftManagementStore.formatTime(params.value)}
      </div>`
    },
  },
  {
    headerName: 'Companies',
    minWidth: 170,
    flex: 1.1,
    filter: true,
    valueGetter: (params: any) =>
      params.data?.companyAssignments?.map((item: any) => item.company?.name).join(', ') || '—',
  },
  {
    headerName: 'Break',
    field: 'breakTime',
    flex: 1,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-600 dark:text-gray-400">
        ${params.value ? `${params.value} mins` : 'N/A'}
      </div>`
    },
  },
  {
    headerName: 'Half Day Start',
    field: 'halfDayStart',
    flex: 1,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-600 dark:text-gray-400">
        ${shiftManagementStore.formatTime(params.value)}
      </div>`
    },
  },
  {
    headerName: 'Full Day Start',
    field: 'fullDayStart',
    flex: 1,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-600 dark:text-gray-400">
        ${shiftManagementStore.formatTime(params.value)}
      </div>`
    },
  },
  {
    headerName: 'Early Out',
    field: 'earlyOut',
    flex: 1,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-600 dark:text-gray-400">
        ${shiftManagementStore.formatTime(params.value)}
      </div>`
    },
  },
  {
    headerName: 'Status',
    field: 'isActive',
    flex: 0.9,
    cellRenderer: (params: any) => {
      const activeColor = params.value
        ? 'text-emerald-600 dark:text-emerald-400'
        : 'text-rose-500 dark:text-rose-400'
      return `<div class="h-full flex items-center text-xs font-semibold ${activeColor}">
        ${params.value ? 'Active' : 'Inactive'}
      </div>`
    },
  },
  {
    headerName: 'Actions',
    field: 'actions',
    flex: 1.8,
    cellRenderer: (params: any) => {
      const toggleColor = params.data.isActive
        ? 'text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300'
        : 'text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300'

      return `
      <div class="flex items-center gap-3 h-full text-xs font-medium">
        <button class="action-btn-view text-slate-600 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer">View</button>
        <button class="action-btn-edit text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors cursor-pointer">Edit</button>
        <button class="action-btn-toggle ${toggleColor} transition-colors cursor-pointer">${params.data.isActive ? 'Deactivate' : 'Activate'}</button>
        <button class="action-btn-delete text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 transition-colors cursor-pointer">Delete</button>
      </div>
      `
    },
    onCellClicked: (params: any) => {
      const target = params.event.target as HTMLElement
      if (target.tagName === 'BUTTON') {
        if (target.classList.contains('action-btn-view'))
          shiftManagementStore.openModal('view', params.data)
        if (target.classList.contains('action-btn-edit'))
          shiftManagementStore.openModal('edit', params.data)
        if (target.classList.contains('action-btn-toggle'))
          shiftManagementStore.toggleStatus(params.data)
        if (target.classList.contains('action-btn-delete'))
          shiftManagementStore.deleteShift(params.data)
      }
    },
  },
])

const onGridReady = () => {}

const totalPages = computed(() =>
  Math.max(1, Math.ceil(shiftManagementStore.totalRecords / filters.limit)),
)

const visiblePages = computed<(number | '...')[]>(() => {
  const total = totalPages.value
  const current = filters.page
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages: (number | '...')[] = [1]
  if (current > 3) pages.push('...')
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) pages.push(p)
  if (current < total - 2) pages.push('...')
  pages.push(total)
  return pages
})

const goToPage = async (page: number) => {
  if (page < 1 || page > totalPages.value || shiftManagementStore.isLoading) return
  filters.page = page
  await shiftManagementStore.fetchShifts(filters)
}

const onPageSizeChange = async () => {
  filters.page = 1
  await shiftManagementStore.fetchShifts(filters)
}

onMounted(() => {
  shiftManagementStore.fetchShifts(filters)
})
</script>
