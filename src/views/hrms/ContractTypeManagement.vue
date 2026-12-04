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
      <!-- Modernized Header Card Section -->
      <div
        class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 mb-6"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <!-- Title Block -->
          <div>
            <h1 class="text-base font-bold text-slate-800 dark:text-slate-200">
              Contract Type Management
            </h1>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Manage company contract types and employment details
            </p>
          </div>

          <!-- Consolidated Action Buttons Bar -->
          <div class="flex flex-wrap items-center gap-2">
            <button
              @click="contractTypeManagementStore.openModal('add')"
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
              <span>Add Contract Type</span>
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
          :rowData="contractTypeManagementStore.contractTypes"
          :columnDefs="columnDefs"
          class="ag-theme-alpine w-full text-xs"
          :style="{ height: '420px' }"
          :rowHeight="38"
          :headerHeight="38"
          @grid-ready="onGridReady"
          :loading="contractTypeManagementStore.isLoading"
          :theme="isDarkMode ? myTheme : themeQuartz"
        />

        <!-- Compact Custom Pagination Bar -->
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
              <span class="font-medium"
                >{{ contractTypeManagementStore.totalRecords }} records</span
              >
            </span>
            <button
              @click="goToPage(1)"
              :disabled="filters.page === 1 || contractTypeManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="First page"
            >
              «
            </button>
            <button
              @click="goToPage(filters.page - 1)"
              :disabled="filters.page === 1 || contractTypeManagementStore.isLoading"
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
                :disabled="contractTypeManagementStore.isLoading"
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
              :disabled="filters.page >= totalPages || contractTypeManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Next page"
            >
              ›
            </button>
            <button
              @click="goToPage(totalPages)"
              :disabled="filters.page >= totalPages || contractTypeManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Last page"
            >
              »
            </button>
          </div>
        </div>
      </div>

      <!-- Create/Edit/View Modal -->
      <transition name="fade">
        <div
          v-if="contractTypeManagementStore.showModal"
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
                  contractTypeManagementStore.modalMode === 'add'
                    ? 'Create New Contract Type'
                    : contractTypeManagementStore.modalMode === 'edit'
                      ? 'Edit Contract Type'
                      : 'Contract Type Details'
                }}
              </h3>
              <button
                @click="contractTypeManagementStore.closeModal()"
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
              <FormInfoNote v-if="contractTypeManagementStore.modalMode !== 'view'" guide="contractType" />
              <form
                id="contractTypeForm"
                @submit.prevent="contractTypeManagementStore.submitForm()"
                class="space-y-4"
              >
                <div>
                  <label
                    class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                    >Contract Name *</label
                  >
                  <input
                    v-model="contractTypeManagementStore.formData.name"
                    type="text"
                    required
                    :disabled="contractTypeManagementStore.modalMode === 'view'"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    placeholder="e.g. Full-Time, Probation, Freelance"
                  />
                </div>

                <CompanyAssignmentField
                  v-model="contractTypeManagementStore.formData.companyIds"
                  :disabled="contractTypeManagementStore.modalMode === 'view'"
                />

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      for="contract-duration"
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Duration *</label
                    >
                    <input
                      id="contract-duration"
                      v-model.number="contractTypeManagementStore.formData.duration"
                      type="number"
                      inputmode="numeric"
                      min="1"
                      max="120"
                      step="1"
                      @beforeinput="restrictDurationInput"
                      @paste="restrictDurationPaste"
                      required
                      :disabled="contractTypeManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                      placeholder="e.g. 3"
                    />
                  </div>

                  <div>
                    <label
                      for="contract-duration-unit"
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Duration Unit *</label
                    >
                    <select
                      id="contract-duration-unit"
                      v-model="contractTypeManagementStore.formData.durationUnit"
                      required
                      :disabled="contractTypeManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    >
                      <option value="MONTH">Months</option>
                      <option value="YEAR">Years</option>
                    </select>
                  </div>

                  <div>
                    <label
                      class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                      >Status</label
                    >
                    <select
                      v-model="contractTypeManagementStore.formData.isActive"
                      :disabled="contractTypeManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    >
                      <option :value="true">Active</option>
                      <option :value="false">Inactive</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                    >Description *</label
                  >
                  <textarea
                    v-model="contractTypeManagementStore.formData.description"
                    rows="3"
                    required
                    :disabled="contractTypeManagementStore.modalMode === 'view'"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    placeholder="Enter short details about this contract layout..."
                  ></textarea>
                </div>
              </form>
            </div>

            <!-- Modal Sticky Footer Actions -->
            <div
              v-if="contractTypeManagementStore.modalMode !== 'view'"
              class="flex justify-end space-x-2.5 px-3 py-2 shrink-0"
            >
              <button
                type="button"
                @click="contractTypeManagementStore.closeModal()"
                class="inline-flex items-center gap-2 bg-rose-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="contractTypeForm"
                :disabled="contractTypeManagementStore.isLoading"
                class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <svg
                  v-if="contractTypeManagementStore.isLoading"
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
                  contractTypeManagementStore.isLoading
                    ? 'Saving...'
                    : contractTypeManagementStore.modalMode === 'add'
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
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { ref, reactive, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import UserLayout from '@/components/layout/UserLayout.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import { AgGridVue } from 'ag-grid-vue3'
import { useContractTypeManagementStore } from '@/stores/contractTypeManagement'
import { colorSchemeDarkBlue, themeQuartz } from 'ag-grid-community'
import { useTheme } from '../../components/layout/ThemeProvider.vue'
import CompanyAssignmentField from '@/components/hrms/CompanyAssignmentField.vue'

const authStore = useAuthStore()
const contractTypeManagementStore = useContractTypeManagementStore()
const myTheme = themeQuartz.withPart(colorSchemeDarkBlue)
const { isDarkMode } = useTheme()

const filters = reactive({
  page: 1,
  limit: 10,
  search: '',
  status: '' as string,
})
const columnDefs = ref([
  {
    headerName: 'Name',
    field: 'name',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-800 dark:text-gray-200">
        ${params.value}
      </div>`
    },
  },
  {
    headerName: 'Description',
    field: 'description',
    flex: 1.5,
    filter: true,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center overflow-hidden text-xs font-medium text-slate-600 dark:text-gray-400 truncate">
        ${params.value || '—'}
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
    headerName: 'Duration',
    field: 'duration',
    flex: 1,
    filter: true,
    valueFormatter: (params: any) => {
      if (params.value == null) return '—'
      const unit = params.data?.durationUnit === 'YEAR' ? 'year' : 'month'
      return `${params.value} ${unit}${params.value === 1 ? '' : 's'}`
    },
  },
  {
    headerName: 'Status',
    field: 'isActive',
    flex: 0.8,
    filter: true,
    cellRenderer: (params: any) => {
      const activeColor = params.value
        ? 'text-emerald-600 dark:text-emerald-400'
        : 'text-rose-500 dark:text-rose-400'
      return `<div class="h-full flex items-center text-xs font-medium ${activeColor}">
        ${params.value ? 'Active' : 'Inactive'}
      </div>`
    },
  },
  {
    headerName: 'Actions',
    field: 'actions',
    flex: 1.5,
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
          contractTypeManagementStore.openModal('view', params.data)
        if (target.classList.contains('action-btn-edit'))
          contractTypeManagementStore.openModal('edit', params.data)
        if (target.classList.contains('action-btn-toggle'))
          contractTypeManagementStore.toggleStatus(params.data)
        if (target.classList.contains('action-btn-delete'))
          contractTypeManagementStore.deleteContractType(params.data)
      }
    },
  },
])

const onGridReady = () => {}

const restrictDurationInput = (event: Event) => {
  const { data } = event as InputEvent
  if (data && /\D/.test(data)) event.preventDefault()
}

const restrictDurationPaste = (event: ClipboardEvent) => {
  if (/\D/.test(event.clipboardData?.getData('text') ?? '')) event.preventDefault()
}

const totalPages = computed(() =>
  Math.max(1, Math.ceil(contractTypeManagementStore.totalRecords / filters.limit)),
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
  if (page < 1 || page > totalPages.value || contractTypeManagementStore.isLoading) return
  filters.page = page
  await contractTypeManagementStore.fetchContractTypes(filters)
}

const onPageSizeChange = async () => {
  filters.page = 1
  await contractTypeManagementStore.fetchContractTypes(filters)
}

onMounted(() => {
  contractTypeManagementStore.fetchContractTypes(filters)
})
</script>
