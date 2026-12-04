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
            <h1 class="text-base font-bold text-slate-800 dark:text-slate-200">
              Leave Policy Management
            </h1>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Manage leave policies and entitlements
            </p>
          </div>

          <!-- Consolidated Action Buttons Bar -->
          <div class="flex flex-wrap items-center gap-2">
            <!-- Reset Leaves (For HR, Admin, SuperAdmin) -->
            <button
              v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin"
              @click="showResetLeavesModal = true"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white rounded-md transition-colors shadow-sm cursor-pointer"
              title="Reset employee leaves overall, per department, or per employee"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Reset Leave Balances</span>
            </button>

            <button
              @click="leavePolicyStore.openModal('add')"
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
              <span>Add Leave Policy</span>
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
          :rowData="leavePolicyStore.leavePolicies"
          :columnDefs="columnDefs"
          class="ag-theme-alpine w-full text-xs"
          :style="{ height: '420px' }"
          :rowHeight="38"
          :headerHeight="38"
          @grid-ready="onGridReady"
          :loading="leavePolicyStore.isLoading"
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
              <span class="font-medium">{{ leavePolicyStore.totalRecords }} records</span>
            </span>
            <button
              @click="goToPage(1)"
              :disabled="filters.page === 1 || leavePolicyStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="First page"
            >
              «
            </button>
            <button
              @click="goToPage(filters.page - 1)"
              :disabled="filters.page === 1 || leavePolicyStore.isLoading"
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
                :disabled="leavePolicyStore.isLoading"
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
              :disabled="filters.page >= totalPages || leavePolicyStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Next page"
            >
              ›
            </button>
            <button
              @click="goToPage(totalPages)"
              :disabled="filters.page >= totalPages || leavePolicyStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Last page"
            >
              »
            </button>
          </div>
        </div>
      </div>

      <!-- Create/Edit/View Leave Policy Modal -->
      <transition name="fade">
        <div
          v-if="
            leavePolicyStore.showCreateModal ||
            leavePolicyStore.showEditModal ||
            leavePolicyStore.showViewModal
          "
          class="fixed inset-0 backdrop-blur-sm bg-slate-900/40 dark:bg-slate-950/60 flex items-center justify-center z-[999] p-2"
        >
          <div
            class="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-md flex flex-col max-h-[90vh] overflow-hidden transform transition-all"
          >
            <!-- Modal Header -->
            <div
              class="flex items-center justify-between px-3 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0"
            >
              <h3 class="text-base font-bold text-slate-900 dark:text-white">
                {{
                  leavePolicyStore.modalMode === 'add'
                    ? 'Create New Policy'
                    : leavePolicyStore.modalMode === 'edit'
                      ? 'Edit Leave Policy'
                      : 'Leave Policy Details'
                }}
              </h3>
              <button
                @click="leavePolicyStore.closeModal()"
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
            <div class="p-3 overflow-y-auto space-y-4 flex-1">
              <FormInfoNote v-if="leavePolicyStore.modalMode !== 'view'" guide="leavePolicy" />
              <form
                id="leavePolicyManagementForm"
                @submit.prevent="leavePolicyStore.createOrUpdateLeavePolicy()"
                class="space-y-4"
              >
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-up">
                  <div class="md:col-span-2">
                    <label
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Policy Name *</label
                    >
                    <input
                      v-model="leavePolicyStore.formData.name"
                      type="text"
                      required
                      :disabled="leavePolicyStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                      placeholder="e.g. Standard Corporate Policy"
                    />
                  </div>
                  <div>
                    <label
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Status</label
                    >
                    <select
                      v-model="leavePolicyStore.formData.isActive"
                      :disabled="leavePolicyStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    >
                      <option :value="true">Active</option>
                      <option :value="false">Inactive</option>
                    </select>
                  </div>
                </div>

                <CompanyAssignmentField
                  v-model="leavePolicyStore.formData.companyIds"
                  :disabled="leavePolicyStore.modalMode === 'view'"
                />

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Annual Leaves *</label
                    >
                    <input
                      v-model="leavePolicyStore.formData.annualLeaves"
                      type="number"
                      min="0"
                      max="365"
                      required
                      :disabled="leavePolicyStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                      placeholder="Days"
                    />
                  </div>

                  <div>
                    <label
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Sick Leaves *</label
                    >
                    <input
                      v-model="leavePolicyStore.formData.sickLeaves"
                      type="number"
                      min="0"
                      max="365"
                      required
                      :disabled="leavePolicyStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                      placeholder="Days"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Casual Leaves *</label
                    >
                    <input
                      v-model="leavePolicyStore.formData.casualLeaves"
                      type="number"
                      min="0"
                      max="365"
                      required
                      :disabled="leavePolicyStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                      placeholder="Days"
                    />
                  </div>
                </div>
              </form>
            </div>

            <!-- Modal Sticky Footer Actions -->
            <div
              v-if="leavePolicyStore.modalMode !== 'view'"
              class="flex justify-end space-x-2.5 px-3 py-2 shrink-0"
            >
              <button
                type="button"
                @click="leavePolicyStore.closeModal()"
                class="inline-flex items-center gap-2 bg-rose-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="leavePolicyManagementForm"
                :disabled="leavePolicyStore.isLoading"
                class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <svg
                  v-if="leavePolicyStore.isLoading"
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
                  leavePolicyStore.isLoading
                    ? 'Saving...'
                    : leavePolicyStore.modalMode === 'add'
                      ? 'Create'
                      : 'Save Changes'
                }}</span>
              </button>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <!-- Reset Leaves Modal -->
    <ResetLeavesModal
      v-if="showResetLeavesModal"
      @close="showResetLeavesModal = false"
      @success="handleResetSuccess"
    />
  </component>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { onMounted, reactive, computed, ref } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import UserLayout from '@/components/layout/UserLayout.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import { AgGridVue } from 'ag-grid-vue3'
import { useLeavePolicyStore } from '@/stores/leavePolicy'
import { colorSchemeDarkBlue, themeQuartz } from 'ag-grid-community'
import { useTheme } from '../../components/layout/ThemeProvider.vue'
import CompanyAssignmentField from '@/components/hrms/CompanyAssignmentField.vue'
import ResetLeavesModal from '@/components/hrms/ResetLeavesModal.vue'

const authStore = useAuthStore()
const leavePolicyStore = useLeavePolicyStore()
const myTheme = themeQuartz.withPart(colorSchemeDarkBlue)
const { isDarkMode } = useTheme()

const showResetLeavesModal = ref(false)

const handleResetSuccess = () => {
  leavePolicyStore.fetchLeavePolicies()
}

const filters = reactive({
  page: 1,
  limit: 10,
  search: '',
  isActive: true,
})

const onGridReady = () => {}

const totalPages = computed(() =>
  Math.max(1, Math.ceil(leavePolicyStore.totalRecords / filters.limit)),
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
  if (page < 1 || page > totalPages.value || leavePolicyStore.isLoading) return
  filters.page = page
  await leavePolicyStore.fetchLeavePolicies(filters)
}

const onPageSizeChange = async () => {
  filters.page = 1
  await leavePolicyStore.fetchLeavePolicies(filters)
}

const columnDefs = ref([
  {
    headerName: 'Name',
    field: 'name',
    flex: 1.2,
    filter: true,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-semibold text-slate-800 dark:text-gray-200">
        ${params.value}
      </div>`
    },
  },
  {
    headerName: 'Annual Leaves',
    field: 'annualLeaves',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-700 dark:text-gray-300">
        ${params.value} days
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
    headerName: 'Sick Leaves',
    field: 'sickLeaves',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-700 dark:text-gray-300">
        ${params.value} days
      </div>`
    },
  },
  {
    headerName: 'Casual Leaves',
    field: 'casualLeaves',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-700 dark:text-gray-300">
        ${params.value} days
      </div>`
    },
  },

  {
    headerName: 'Employees',
    field: '_count.users',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-600 dark:text-gray-400">
        ${params.value || 0}
      </div>`
    },
  },
  {
    headerName: 'Status',
    field: 'isActive',
    flex: 0.9,
    filter: true,
    cellRenderer: (params: any) => {
      const activeColor = params.data.isActive
        ? 'text-emerald-600 dark:text-emerald-400'
        : 'text-rose-500 dark:text-rose-400'
      return `<div class="h-full flex items-center text-xs font-semibold ${activeColor}">
        ${params.data.isActive ? 'Active' : 'Inactive'}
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
          leavePolicyStore.openModal('view', params.data)
        if (target.classList.contains('action-btn-edit'))
          leavePolicyStore.openModal('edit', params.data)
        if (target.classList.contains('action-btn-toggle'))
          leavePolicyStore.toggleStatus(params.data)
        if (target.classList.contains('action-btn-delete'))
          leavePolicyStore.deleteLeavePolicy(params.data)
      }
    },
  },
])

onMounted(() => {
  leavePolicyStore.fetchLeavePolicies(filters)
})
</script>
