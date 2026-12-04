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
              Employment Type Management
            </h1>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Manage employment types and work arrangements
            </p>
          </div>

          <!-- Consolidated Action Buttons Bar -->
          <div class="flex flex-wrap items-center gap-2">
            <button
              @click="employmentTypeManagementStore.openCreateModal()"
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
              <span>Add Employment Type</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Grid Data Wrapper -->
      <div
        class="bg-white dark:bg-slate-900 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <!-- Modernized Compact AgGridVue Configuration -->
        <AgGridVue
          :rowData="employmentTypeManagementStore.employmentTypes"
          :columnDefs="columnDefs"
          class="ag-theme-alpine w-full text-xs"
          :style="{ height: '420px' }"
          :rowHeight="38"
          :headerHeight="38"
          @grid-ready="onGridReady"
          :loading="employmentTypeManagementStore.isLoading"
          :theme="isDarkMode ? myTheme : themeQuartz"
        />

        <!-- Custom Pagination Bar -->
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
                >{{ employmentTypeManagementStore.totalRecords }} records</span
              >
            </span>
            <button
              @click="goToPage(1)"
              :disabled="filters.page === 1 || employmentTypeManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="First page"
            >
              «
            </button>
            <button
              @click="goToPage(filters.page - 1)"
              :disabled="filters.page === 1 || employmentTypeManagementStore.isLoading"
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
                :disabled="employmentTypeManagementStore.isLoading"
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
              :disabled="filters.page >= totalPages || employmentTypeManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Next page"
            >
              ›
            </button>
            <button
              @click="goToPage(totalPages)"
              :disabled="filters.page >= totalPages || employmentTypeManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Last page"
            >
              »
            </button>
          </div>
        </div>
      </div>

      <!-- Create/Edit Modal -->
      <transition name="fade">
        <div
          v-if="employmentTypeManagementStore.showModal"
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
                  employmentTypeManagementStore.modalMode === 'add'
                    ? 'Create New Employment Type'
                    : employmentTypeManagementStore.modalMode === 'edit'
                      ? 'Edit Employment Type'
                      : 'Employment Type Details'
                }}
              </h3>
              <button
                @click="employmentTypeManagementStore.closeModal()"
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
              <FormInfoNote v-if="employmentTypeManagementStore.modalMode !== 'view'" guide="employmentType" />
              <form
                id="empTypeForm"
                @submit.prevent="employmentTypeManagementStore.submitForm()"
                class="space-y-4"
              >
                <div>
                  <label
                    class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                    >Employment Type Name *</label
                  >
                  <input
                    v-model="employmentTypeManagementStore.formData.name"
                    type="text"
                    required
                    :disabled="employmentTypeManagementStore.modalMode === 'view'"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    placeholder="Enter employment type name"
                  />
                  <span
                    v-if="employmentTypeManagementStore.formErrors.name"
                    class="text-xs text-rose-500 mt-1 block"
                    >{{ employmentTypeManagementStore.formErrors.name }}</span
                  >
                </div>

                <CompanyAssignmentField
                  v-model="employmentTypeManagementStore.formData.companyIds"
                  :disabled="employmentTypeManagementStore.modalMode === 'view'"
                />

                <div v-if="employmentTypeManagementStore.modalMode !== 'add'">
                  <label
                    class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                    >Status</label
                  >
                  <select
                    v-model="employmentTypeManagementStore.formData.isActive"
                    :disabled="employmentTypeManagementStore.modalMode === 'view'"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  >
                    <option :value="true">Active</option>
                    <option :value="false">Inactive</option>
                  </select>
                </div>

                <div>
                  <label
                    class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                    >Description</label
                  >
                  <textarea
                    v-model="employmentTypeManagementStore.formData.description"
                    rows="3"
                    :disabled="employmentTypeManagementStore.modalMode === 'view'"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    placeholder="Employment type description"
                  ></textarea>
                </div>

                <!-- Employment Type Details (View Mode Only) -->
                <div
                  v-if="
                    employmentTypeManagementStore.modalMode === 'view' &&
                    employmentTypeManagementStore.selectedEmploymentType
                  "
                  class="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-5"
                >
                  <div
                    class="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-md text-xs"
                  >
                    <div>
                      <h4
                        class="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-0.5"
                      >
                        Created Date
                      </h4>
                      <p class="font-semibold text-slate-800 dark:text-slate-200">
                        {{
                          employmentTypeManagementStore.formatDate(
                            employmentTypeManagementStore.selectedEmploymentType.createdAt,
                          )
                        }}
                      </p>
                    </div>
                    <div>
                      <h4
                        class="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-0.5"
                      >
                        Last Updated
                      </h4>
                      <p class="font-semibold text-slate-800 dark:text-slate-200">
                        {{
                          employmentTypeManagementStore.formatDate(
                            employmentTypeManagementStore.selectedEmploymentType.updatedAt,
                          )
                        }}
                      </p>
                    </div>
                  </div>

                  <div
                    v-if="
                      (employmentTypeManagementStore.selectedEmploymentType as any)?.employees &&
                      (employmentTypeManagementStore.selectedEmploymentType as any).employees
                        .length > 0
                    "
                    class="space-y-2"
                  >
                    <h4
                      class="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400"
                    >
                      Employees with this Employment Type ({{
                        (employmentTypeManagementStore.selectedEmploymentType as any).employees
                          .length
                      }})
                    </h4>
                    <div class="space-y-2 max-h-44 overflow-y-auto pr-1">
                      <div
                        v-for="employee in (
                          employmentTypeManagementStore.selectedEmploymentType as any
                        ).employees"
                        :key="employee.id"
                        class="flex items-center justify-between p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 rounded-md"
                      >
                        <div>
                          <p class="text-xs font-bold text-slate-900 dark:text-white">
                            {{ employee.user.firstName }} {{ employee.user.lastName }}
                          </p>
                          <p class="text-[11px] text-slate-400 mt-0.5">{{ employee.user.email }}</p>
                        </div>
                        <div class="text-right">
                          <p class="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                            {{ employee.position }}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            <!-- Modal Sticky Footer Actions -->
            <div
              v-if="employmentTypeManagementStore.modalMode !== 'view'"
              class="flex justify-end space-x-2.5 px-3 py-2 shrink-0"
            >
              <button
                type="button"
                @click="employmentTypeManagementStore.closeModal()"
                class="inline-flex items-center gap-2 bg-rose-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="empTypeForm"
                :disabled="employmentTypeManagementStore.isSubmitting"
                class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <svg
                  v-if="employmentTypeManagementStore.isSubmitting"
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
                  employmentTypeManagementStore.isSubmitting
                    ? 'Saving...'
                    : employmentTypeManagementStore.modalMode === 'add'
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
import { ref, onMounted, reactive, computed } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import { useEmploymentTypeManagementStore } from '@/stores/employementTypeManagement'
import { AgGridVue } from 'ag-grid-vue3'
import { colorSchemeDarkBlue, themeQuartz } from 'ag-grid-community'
import { useTheme } from '../../components/layout/ThemeProvider.vue'
import CompanyAssignmentField from '@/components/hrms/CompanyAssignmentField.vue'

const authStore = useAuthStore()
const employmentTypeManagementStore = useEmploymentTypeManagementStore()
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
    headerName: 'Employees',
    field: '_count.users',
    flex: 0.7,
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
    flex: 0.7,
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
    flex: 1.4,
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
          employmentTypeManagementStore.viewEmploymentType(params.data)
        if (target.classList.contains('action-btn-edit'))
          employmentTypeManagementStore.editEmploymentType(params.data)
        if (target.classList.contains('action-btn-toggle'))
          employmentTypeManagementStore.toggleEmploymentTypeStatus(params.data)
        if (target.classList.contains('action-btn-delete'))
          employmentTypeManagementStore.deleteEmploymentType(params.data)
      }
    },
  },
])

const onGridReady = () => {}

const totalPages = computed(() =>
  Math.max(1, Math.ceil(employmentTypeManagementStore.totalRecords / filters.limit)),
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
  if (page < 1 || page > totalPages.value || employmentTypeManagementStore.isLoading) return
  filters.page = page
  await employmentTypeManagementStore.fetchEmploymentTypes(filters)
}

const onPageSizeChange = async () => {
  filters.page = 1
  await employmentTypeManagementStore.fetchEmploymentTypes(filters)
}

onMounted(() => {
  employmentTypeManagementStore.fetchEmploymentTypes(filters)
})
</script>
