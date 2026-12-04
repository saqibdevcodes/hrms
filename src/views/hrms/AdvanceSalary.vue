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
        class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 mb-2"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <!-- Title Block -->
          <div>
            <h1 class="text-base font-bold text-slate-800 dark:text-slate-200">
              Advance Salary Management
            </h1>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              {{
                authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin
                  ? 'Manage all employee advance salary requests'
                  : 'View and manage your advance salary requests'
              }}
            </p>
          </div>

          <!-- Action Button Bar -->
          <div class="flex flex-wrap items-center gap-2">
            <button
              v-if="authStore.isEmployee"
              @click="advanceSalaryStore.showCreateModal = true"
              class="inline-flex items-center px-2.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-xs font-bold text-white rounded-md transition-colors shadow-sm"
            >
              <span>Request Advance Salary</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Modernized Statistics Cards Row -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-6 py-1 rounded-md shadow-sm flex justify-between items-center"
        >
          <h5 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Pending Requests
          </h5>
          <p class="text-xl font-black text-amber-600 dark:text-amber-400 mt-1">
            {{
              advanceSalaryStore.advanceSalaryRecords.filter(
                (r) => r.Status === 'Pending' || r.Status === 'PENDING',
              ).length
            }}
          </p>
        </div>
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-6 py-1 rounded-md shadow-sm flex justify-between items-center"
        >
          <h5 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Approved Requests
          </h5>
          <p class="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {{
              advanceSalaryStore.advanceSalaryRecords.filter(
                (r) => r.Status === 'Approved' || r.Status === 'APPROVED',
              ).length
            }}
          </p>
        </div>
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-6 py-1 rounded-md shadow-sm flex justify-between items-center"
        >
          <h5 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Rejected Requests
          </h5>
          <p class="text-xl font-black text-rose-600 dark:text-rose-400 mt-1">
            {{
              advanceSalaryStore.advanceSalaryRecords.filter(
                (r) => r.Status === 'Rejected' || r.Status === 'REJECTED',
              ).length
            }}
          </p>
        </div>
      </div>

      <!-- Data Table Wrapper -->
      <div
        class="bg-white dark:bg-slate-900 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <AgGridVue
          :rowData="advanceSalaryStore.advanceSalaryRecords"
          :columnDefs="authStore.isAdmin || authStore.isHR ? colomnDefsAdmin : columnDefs"
          class="ag-theme-alpine w-full text-xs"
          :style="{ height: '440px' }"
          :rowHeight="38"
          :headerHeight="38"
          :pagination="advanceSalaryStore.pagination"
          :paginationPageSize="advanceSalaryStore.paginationPageSize"
          :paginationPageSizeSelector="advanceSalaryStore.paginationPageSizeSelector"
          @grid-ready="onGridReady"
          @pagination-changed="onPaginationChanged"
          :loading="advanceSalaryStore.isLoading"
          :theme="isDarkMode ? myTheme : themeQuartz"
        />
      </div>
    </div>

    <!-- Add / Request Advance Salary Modal Window -->
    <transition name="fade">
      <div
        v-if="advanceSalaryStore.showCreateModal"
        class="fixed inset-0 backdrop-blur-sm bg-slate-900/40 dark:bg-slate-950/60 flex items-center justify-center z-50 p-4"
        @click.self="advanceSalaryStore.showCreateModal = false"
      >
        <div
          class="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl flex flex-col max-h-[90vh] overflow-hidden transform transition-all animate-slide-up"
        >
          <!-- Modal Header -->
          <div
            class="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0"
          >
            <h3 class="text-base font-bold text-slate-900 dark:text-white">
              Request Advance Salary
            </h3>
            <button
              @click="advanceSalaryStore.showCreateModal = false"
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

          <!-- Modal Form Content Body -->
          <div class="p-6 overflow-y-auto space-y-4 flex-1">
            <FormInfoNote guide="advanceSalary" />
            <form
              @submit.prevent="advanceSalaryStore.createAdvanceSalaryRequest(authStore.empData)"
              id="advanceSalaryForm"
              class="space-y-4"
            >
              <!-- Days Count Field -->
              <div>
                <label
                  class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  No. of Days <span class="text-rose-500">*</span>
                </label>
                <input
                  v-model="advanceSalaryStore.advanceSalaryForm.daysCount"
                  type="number"
                  min="1"
                  required
                  placeholder="Enter number of days"
                  class="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>

              <!-- Reason Field -->
              <div>
                <label
                  class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Reason <span class="text-rose-500">*</span>
                </label>
                <textarea
                  v-model="advanceSalaryStore.advanceSalaryForm.reason"
                  rows="3"
                  placeholder="Enter reason for advance salary request..."
                  required
                  class="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                ></textarea>
              </div>
            </form>
          </div>

          <!-- Sticky Action Footers -->
          <div
            class="flex justify-end space-x-2.5 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 shrink-0"
          >
            <button
              type="button"
              @click="advanceSalaryStore.showCreateModal = false"
              class="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-md text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="advanceSalaryForm"
              class="flex items-center space-x-1.5 bg-brand-600 text-white px-4 py-2 rounded-md text-xs font-bold hover:bg-brand-700 transition-all shadow-sm"
            >
              <span>Submit Request</span>
            </button>
          </div>
        </div>
      </div>
    </transition>
  </component>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { useAuthStore } from '@/stores'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import UserLayout from '@/components/layout/UserLayout.vue'
import { onMounted, reactive } from 'vue'
import { useAdvanceSalaryStore } from '@/stores/advanceSalary'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import { AgGridVue } from 'ag-grid-vue3'
import { colorSchemeDarkBlue, themeQuartz } from 'ag-grid-community'
import { useTheme } from '../../components/layout/ThemeProvider.vue'

const authStore = useAuthStore()
const advanceSalaryStore = useAdvanceSalaryStore()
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

const columnDefs = [
  {
    headerName: 'Sr. No.',
    width: 80,
    cellRenderer: (params: any) => {
      return `
        <div class="h-full flex items-center text-xs font-medium text-slate-500 dark:text-gray-400">
          ${params.node.rowIndex + 1}
        </div>
      `
    },
  },
  {
    headerName: 'No. of Days',
    field: 'daysCount',
    width: 130,
    filter: true,
    cellRenderer: (params: any) => {
      return `
        <div class="h-full flex items-center text-xs font-semibold text-slate-700 dark:text-gray-300">
          ${params.value || 0} Days
        </div>
      `
    },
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
    width: 160,
    filter: true,
    cellRenderer: (params: any) => {
      const dateStr = new Date(params.value).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
      return `
        <div class="h-full flex items-center text-xs font-medium text-slate-500 dark:text-gray-400">
          ${dateStr}
        </div>
      `
    },
  },
  {
    headerName: 'Status',
    field: 'Status',
    width: 130,
    filter: true,
    cellRenderer: (params: any) => {
      const val = (params.value || '').toUpperCase()
      let textColor = 'text-slate-600 dark:text-gray-400'

      if (val === 'APPROVED') {
        textColor = 'text-emerald-600 dark:text-emerald-400'
      } else if (val === 'REJECTED') {
        textColor = 'text-rose-500 dark:text-rose-400'
      } else if (val === 'PENDING') {
        textColor = 'text-amber-600 dark:text-amber-400'
      }

      return `
        <div class="h-full flex items-center text-xs font-bold tracking-wide uppercase ${textColor}">
          ${params.value || ''}
        </div>
      `
    },
  },
]

const colomnDefsAdmin = [
  ...columnDefs,
  {
    headerName: 'Actions',
    field: 'actions',
    width: 180,
    cellRenderer: () => {
      return `
        <div class="h-full flex items-center gap-3 text-xs font-medium">
          <button id="btn-approve" class="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors cursor-pointer">Approve</button>
          <button id="btn-reject" class="text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 transition-colors cursor-pointer">Reject</button>
        </div>
      `
    },
    onCellClicked: (params: any) => {
      const targetId = (params.event.target as HTMLElement).id
      if (targetId === 'btn-approve') {
        advanceSalaryStore.handleApprove(params.data.id)
      } else if (targetId === 'btn-reject') {
        advanceSalaryStore.handleReject(params.data.id)
      }
    },
  },
]

const onGridReady = () => {}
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
    if (authStore.isAdmin || authStore.isHR) {
      await advanceSalaryStore.fetchAdvanceSalary(filters)
    } else if (authStore.isEmployee) {
      await advanceSalaryStore.fetchAdvanceSalaryById(authStore.empData)
    }
  } finally {
    isFetching = false
  }
}

onMounted(async () => {
  if (authStore.isAdmin || authStore.isHR) {
    await advanceSalaryStore.fetchAdvanceSalary(filters)
  } else if (authStore.isEmployee) {
    await advanceSalaryStore.fetchAdvanceSalaryById(authStore.empData)
  }
})
</script>
