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
      <!-- Modernized Compact Header Section -->
      <div
        class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 mb-6"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <!-- Title Block -->
          <div>
            <h1 class="text-base font-bold text-slate-800 dark:text-slate-200">
              Off Days Management
            </h1>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              {{
                authStore.isAdmin || authStore.isHR
                  ? 'Manage all organization-wide off days'
                  : 'View schedules and off days details'
              }}
            </p>
          </div>

          <!-- Action Button Bar -->
          <div class="flex flex-wrap items-center gap-2">
            <button
              v-if="authStore.isAdmin || authStore.isHR"
              @click="openAddModal()"
              class="inline-flex items-center px-2.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-xs font-bold text-white rounded-md transition-colors shadow-sm"
            >
              <span>Add Off Day</span>
            </button>
            <button
              v-if="authStore.isAdmin || authStore.isHR"
              @click="offDaysStore.generateOffSaturdays"
              class="inline-flex items-center px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-xs font-bold text-white rounded-md transition-colors shadow-sm"
            >
              <span>Generate Off Saturdays</span>
            </button>
            <button
              v-if="authStore.isAdmin || authStore.isHR"
              @click="openChartModal"
              class="inline-flex items-center px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white rounded-md transition-colors shadow-sm"
            >
              <span>View Chart & Email</span>
            </button>
            <button
              v-if="filters.search || filters.employee || filters.startDate || filters.endDate"
              @click="clearFilters"
              class="inline-flex items-center px-2.5 py-1.5 bg-slate-500 hover:bg-slate-600 text-xs font-bold text-white rounded-md transition-colors shadow-sm"
            >
              <span>Clear Filters</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Grid Data Wrapper Card -->
      <div
        class="bg-white dark:bg-slate-900 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <!-- Compact AgGridVue Configuration -->
        <AgGridVue
          :rowData="offDaysStore.offDays"
          :columnDefs="columnDefs"
          class="ag-theme-alpine w-full text-xs"
          :style="{ height: '440px' }"
          :rowHeight="38"
          :headerHeight="38"
          @grid-ready="onGridReady"
          :loading="offDaysStore.isLoading"
          :theme="isDarkMode ? myTheme : themeQuartz"
        />
      </div>
    </div>

    <!-- Custom Pagination Bar -->
    <div
      class="flex flex-wrap items-center justify-between gap-4 px-6 py-3 bg-slate-50/50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800"
    >
      <div class="flex items-center space-x-2.5">
        <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Rows per page</span>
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
          <strong class="text-slate-800 dark:text-white font-semibold">{{ filters.page }}</strong>
          of
          <strong class="text-slate-800 dark:text-white font-semibold">{{ totalPages }}</strong>
          &nbsp;·&nbsp;
          <span class="font-medium">{{ offDaysStore.total }} records</span>
        </span>
        <button
          @click="goToPage(1)"
          :disabled="filters.page === 1 || offDaysStore.isLoading"
          class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
          title="First page"
        >
          «
        </button>
        <button
          @click="goToPage(filters.page - 1)"
          :disabled="filters.page === 1 || offDaysStore.isLoading"
          class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
          title="Previous page"
        >
          ‹
        </button>

        <template v-for="p in visiblePages" :key="p">
          <span v-if="p === '...'" class="px-1 text-slate-400 dark:text-slate-600 text-xs">…</span>
          <button
            v-else
            @click="goToPage(p as number)"
            :disabled="offDaysStore.isLoading"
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
          :disabled="filters.page >= totalPages || offDaysStore.isLoading"
          class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
          title="Next page"
        >
          ›
        </button>
        <button
          @click="goToPage(totalPages)"
          :disabled="filters.page >= totalPages || offDaysStore.isLoading"
          class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
          title="Last page"
        >
          »
        </button>
      </div>
    </div>

    <!-- Add / Edit Modal Window -->
    <transition name="fade">
      <div
        v-if="offDaysStore.showModal"
        class="fixed inset-0 backdrop-blur-sm bg-slate-900/40 dark:bg-slate-950/60 flex items-center justify-center z-[999] p-2"
        @click.self="offDaysStore.closeModal"
      >
        <div
          class="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-md flex flex-col max-h-[90vh] overflow-hidden transform transition-all"
        >
          <!-- Modal Header -->
          <div
            class="flex items-center justify-between px-3 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0"
          >
            <h3 class="text-base font-bold text-slate-900 dark:text-white">
              {{ offDaysStore.isEditing ? 'Edit Off Day' : 'Add Off Day' }}
            </h3>
            <button
              @click="offDaysStore.closeModal"
              class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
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

          <!-- Modal Body Content -->
          <div class="p-3 overflow-y-auto space-y-4 flex-1">
            <form @submit.prevent="offDaysStore.submitForm" id="offDayForm" class="space-y-4">
              <FormInfoNote guide="offDay" />
              <div>
                <label
                  class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Date <span class="text-rose-500">*</span>
                </label>
                <input
                  v-model="offDaysStore.formData.date"
                  type="date"
                  required
                  @change="updateSelectedWeekday"
                  class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                />
                <p
                  v-if="offDaysStore.selectedWeekday"
                  class="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-medium"
                >
                  Selected day:
                  <span class="text-brand-600 dark:text-brand-400 font-bold">{{
                    offDaysStore.selectedWeekday
                  }}</span>
                </p>
              </div>

              <!-- Batch Date Range Option -->
              <div
                v-if="!offDaysStore.isEditing"
                class="border-t border-slate-100 dark:border-slate-800 pt-4"
              >
                <label class="flex items-center space-x-2.5 mb-2.5 cursor-pointer select-none">
                  <input
                    v-model="offDaysStore.useDateRange"
                    type="checkbox"
                    class="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-brand-500 h-4 w-4"
                  />
                  <span class="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Add multiple dates (date range)
                  </span>
                </label>

                <div v-if="offDaysStore.useDateRange" class="space-y-3 mt-3 animate-fade-in">
                  <div>
                    <label
                      class="block text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-1"
                      >End Date</label
                    >
                    <input
                      v-model="offDaysStore.formData.endDate"
                      type="date"
                      :min="offDaysStore.formData.date"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    />
                  </div>
                  <p
                    class="text-[11px] text-blue-600 dark:text-blue-400 font-medium leading-normal bg-blue-50/50 dark:bg-blue-950/20 p-2.5 rounded-lg border border-blue-100 dark:border-blue-950/20"
                  >
                    💡 This will systematically construct off days for all dates inclusive within
                    the designated timeline range.
                  </p>
                </div>
              </div>

              <div>
                <label
                  class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Reason <span class="text-rose-500">*</span>
                </label>
                <textarea
                  v-model="offDaysStore.formData.reason"
                  required
                  rows="3"
                  placeholder="Enter reason for off day..."
                  class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                ></textarea>
              </div>
            </form>
          </div>

          <!-- Sticky Footer Actions -->
          <div class="flex justify-end space-x-2.5 px-3 py-2 shrink-0">
            <button
              type="button"
              @click="offDaysStore.closeModal"
              class="inline-flex items-center gap-2 bg-rose-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="offDayForm"
              :disabled="offDaysStore.isLoading"
              class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
            >
              <svg
                v-if="offDaysStore.isLoading"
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
                offDaysStore.isLoading
                  ? 'Processing...'
                  : offDaysStore.isEditing
                    ? 'Update Off Day'
                    : 'Create Off Day'
              }}</span>
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Analytics & Email Operations Modal -->
    <transition name="fade">
      <div
        v-if="offDaysStore.showChartModal"
        class="fixed inset-0 backdrop-blur-sm bg-slate-900/40 dark:bg-slate-950/60 flex items-center justify-center z-[999] p-2"
        @click.self="offDaysStore.showChartModal = false"
      >
        <div
          class="relative w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-md flex flex-col max-h-[90vh] overflow-hidden transform transition-all"
        >
          <!-- Modal Header -->
          <div
            class="flex items-center justify-between px-3 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0"
          >
            <h3 class="text-base font-bold text-slate-900 dark:text-white">
              Off Days Analytics & Broadcast
            </h3>
            <button
              @click="offDaysStore.showChartModal = false"
              class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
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

          <!-- Modal Interior Body Grid -->
          <div class="p-3 overflow-y-auto space-y-5 flex-1 text-xs">
            <!-- Elegant Stats Metrics Row -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div
                class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-md flex flex-col justify-center"
              >
                <h5
                  class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500"
                >
                  Total Calendar Off Days
                </h5>
                <p class="text-lg font-black text-blue-600 dark:text-blue-400 mt-1">
                  {{ offDaysStore.total }}
                </p>
              </div>
              <div
                class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-md flex flex-col justify-center"
              >
                <h5
                  class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500"
                >
                  Scheduled This Month
                </h5>
                <p class="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-1">
                  {{ getOffDaysThisMonth() }}
                </p>
              </div>
              <div
                class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-md flex flex-col justify-center"
              >
                <h5
                  class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500"
                >
                  Upcoming Off Days
                </h5>
                <p class="text-lg font-black text-purple-600 dark:text-purple-400 mt-1">
                  {{ getUpcomingOffDays() }}
                </p>
              </div>
            </div>

            <!-- Email Setup Parameters Container -->
            <div class="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
              <!-- CC Option Toggle Layout -->
              <div
                class="bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800 p-3.5 rounded-md"
              >
                <div class="flex items-center justify-between">
                  <div>
                    <label class="block font-bold text-slate-700 dark:text-slate-300"
                      >CC (Carbon Copy)</label
                    >
                    <span class="text-[10px] text-slate-400 dark:text-slate-500"
                      >Visible additional recipients</span
                    >
                  </div>
                  <input
                    v-model="offDaysStore.ifCc"
                    type="checkbox"
                    class="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-brand-500 h-4 w-4 cursor-pointer"
                  />
                </div>
                <div v-if="offDaysStore.ifCc" class="mt-3 animate-fade-in">
                  <textarea
                    v-model="offDaysStore.emailData.cc"
                    rows="2"
                    placeholder="Enter CC email addresses (comma-separated)..."
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  ></textarea>
                </div>
              </div>

              <!-- BCC Option Toggle Layout -->
              <div
                class="bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800 p-3.5 rounded-md"
              >
                <div class="flex items-center justify-between">
                  <div>
                    <label class="block font-bold text-slate-700 dark:text-slate-300"
                      >BCC (Blind Carbon Copy)</label
                    >
                    <span class="text-[10px] text-slate-400 dark:text-slate-500"
                      >Hidden monitoring recipients</span
                    >
                  </div>
                  <input
                    v-model="offDaysStore.ifBcc"
                    type="checkbox"
                    class="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-brand-500 h-4 w-4 cursor-pointer"
                  />
                </div>
                <div v-if="offDaysStore.ifBcc" class="mt-3 animate-fade-in">
                  <textarea
                    v-model="offDaysStore.emailData.bcc"
                    rows="2"
                    placeholder="Enter BCC email addresses (comma-separated)..."
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  ></textarea>
                </div>
              </div>

              <!-- General Content Block -->
              <div class="space-y-3.5 pt-2">
                <div>
                  <label
                    class="block font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                    >Email Subject</label
                  >
                  <input
                    v-model="offDaysStore.emailData.subject"
                    type="text"
                    placeholder="Off Days Schedule Overview"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  />
                </div>
                <div>
                  <label
                    class="block font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                    >Email Message Payload</label
                  >
                  <textarea
                    v-model="offDaysStore.emailData.message"
                    rows="3"
                    placeholder="Enter custom message parameters to route alongside chart schema analytics..."
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- Action Interactive Footing Bar -->
          <div class="flex justify-end space-x-2.5 px-3 py-2 shrink-0">
            <button
              type="button"
              @click="offDaysStore.showChartModal = false"
              class="inline-flex items-center gap-2 bg-rose-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              @click="offDaysStore.sendChartToAllEmployees(offDaysStore.emailData)"
              :disabled="offDaysStore.isSendingEmail"
              class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
            >
              <svg
                v-if="offDaysStore.isSendingEmail"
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
                offDaysStore.isSendingEmail ? 'Broadcasting...' : 'Broadcast to Employees'
              }}</span>
            </button>
          </div>
        </div>
      </div>
    </transition>
  </component>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { reactive, onMounted, computed } from 'vue'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import { useAuthStore } from '../../stores/authStore'
import { OffDay } from '../../stores/offDays'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import { AgGridVue } from 'ag-grid-vue3'
import { colorSchemeDarkBlue, themeQuartz } from 'ag-grid-community'
import { useTheme } from '../../components/layout/ThemeProvider.vue'

const authStore = useAuthStore()
const offDaysStore = OffDay()
const myTheme = themeQuartz.withPart(colorSchemeDarkBlue)
const { isDarkMode } = useTheme()

const filters = reactive({
  search: '',
  employee: '',
  startDate: '',
  endDate: '',
  page: 1,
  limit: 10,
})

const totalPages = computed(() => Math.max(1, Math.ceil(offDaysStore.total / filters.limit)))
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
  if (page < 1 || page > totalPages.value || offDaysStore.isLoading) return
  filters.page = page
  await offDaysStore.fetchOffDays(filters)
}

const openAddModal = () => {
  offDaysStore.isEditing = false
  offDaysStore.editingId = ''
  offDaysStore.formData.date = ''
  offDaysStore.formData.reason = ''
  offDaysStore.showModal = true
}

const openEditModal = (offDay: any) => {
  offDaysStore.isEditing = true
  offDaysStore.editingId = offDay.id
  offDaysStore.formData.date = offDay.date.split('T')[0]
  offDaysStore.formData.reason = offDay.reason
  offDaysStore.showModal = true
}

const getWeekdayName = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { weekday: 'long' })
}

const updateSelectedWeekday = () => {
  if (offDaysStore.formData.date) {
    offDaysStore.selectedWeekday = getWeekdayName(offDaysStore.formData.date)
  }
}

const clearFilters = () => {
  filters.search = ''
  filters.employee = ''
  filters.startDate = ''
  filters.endDate = ''
  filters.page = 1
  offDaysStore.fetchOffDays(filters)
}

const getOffDaysThisMonth = () => {
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  return offDaysStore.offDays.filter((offDay: any) => {
    const date = new Date(offDay.date)
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear
  }).length
}

const getUpcomingOffDays = () => {
  const now = new Date()
  return offDaysStore.offDays.filter((offDay: any) => {
    const date = new Date(offDay.date)
    return date > now
  }).length
}

const openChartModal = () => {
  offDaysStore.showChartModal = true
}

let isFetching = false

const onPaginationChanged = async (params: any) => {
  if (!params.api || isFetching) return

  const currentPage = params.api.paginationGetCurrentPage() + 1
  const pageSize = params.api.paginationGetPageSize()

  if (currentPage === filters.page && pageSize === filters.limit) return

  isFetching = true
  try {
    filters.page = currentPage
    filters.limit = pageSize
    await offDaysStore.fetchOffDays(filters)
  } finally {
    isFetching = false
  }
}

const columnDefs = [
  {
    headerName: 'Sr. No.',
    cellRenderer: (params: any) => {
      return `
        <div class="h-full flex items-center text-xs font-medium text-slate-500 dark:text-gray-400">
          ${params.node.rowIndex + 1}
        </div>
      `
    },
    width: 80,
  },
  {
    headerName: 'Date & Day',
    field: 'date',
    cellRenderer: (params: any) => {
      const formattedDate = new Date(params.value).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
      return `
        <div class="h-full flex items-center text-xs font-semibold text-slate-700 dark:text-gray-300">
          ${formattedDate}
        </div>
      `
    },
    width: 260,
    filter: true,
  },
  {
    headerName: 'Reason',
    field: 'reason',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) => {
      return `
        <div class="h-full flex items-center overflow-hidden text-xs font-medium text-slate-600 dark:text-gray-400 truncate">
          <span class="truncate max-w-full" title="${params.value || ''}">
            ${params.value || ''}
          </span>
        </div>
      `
    },
  },
  {
    headerName: 'Created At',
    field: 'createdAt',
    cellRenderer: (params: any) => {
      const formattedDate = new Date(params.value).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
      return `
        <div class="h-full flex items-center text-xs font-medium text-slate-500 dark:text-gray-400">
          ${formattedDate}
        </div>
      `
    },
    width: 160,
    filter: true,
  },
  {
    headerName: 'Actions',
    field: 'actions',
    width: 160,
    cellRenderer: () => {
      return `
        <div class="h-full flex items-center gap-3 text-xs font-medium">
          <button id="btn-edit" class="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors cursor-pointer">Edit</button>
          <button id="btn-delete" class="text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 transition-colors cursor-pointer">Delete</button>
        </div>
      `
    },
    onCellClicked: (params: any) => {
      const targetId = (params.event.target as HTMLElement).id
      if (targetId === 'btn-edit') {
        openEditModal(params.data)
      } else if (targetId === 'btn-delete') {
        offDaysStore.deleteOffDayConfirmation(params.data.id)
      }
    },
  },
]

const onGridReady = () => {}
const onPageSizeChange = async () => {
  filters.page = 1
  await offDaysStore.fetchOffDays(filters)
}

onMounted(() => {
  offDaysStore.fetchOffDays(filters)
})
</script>
