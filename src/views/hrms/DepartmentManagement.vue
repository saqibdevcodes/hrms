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
    <div class="mx-auto animate-fade-in space-y-2">
      <!-- Modernized Header Section -->
      <div
        class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 mb-6"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <!-- Title Block -->
          <div>
            <h1 class="text-base font-bold text-slate-800 dark:text-slate-200">
              Department Management
            </h1>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Manage company departments and organizational structure
            </p>
          </div>

          <!-- Consolidated Action Buttons Bar -->
          <div class="flex flex-wrap items-center gap-2">
            <button
              @click="departmentManagementStore.openCreateModal()"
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
              <span>Add Department</span>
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
          :rowData="departmentManagementStore.departments"
          :columnDefs="columnDefs"
          class="ag-theme-alpine w-full text-xs"
          :style="{ height: '420px' }"
          :rowHeight="38"
          :headerHeight="38"
          @grid-ready="onGridReady"
          :loading="departmentManagementStore.isLoading"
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
              <span class="font-medium">{{ departmentManagementStore.totalRecords }} records</span>
            </span>
            <button
              @click="goToPage(1)"
              :disabled="filters.page === 1 || departmentManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="First page"
            >
              «
            </button>
            <button
              @click="goToPage(filters.page - 1)"
              :disabled="filters.page === 1 || departmentManagementStore.isLoading"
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
                :disabled="departmentManagementStore.isLoading"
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
              :disabled="filters.page >= totalPages || departmentManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Next page"
            >
              ›
            </button>
            <button
              @click="goToPage(totalPages)"
              :disabled="filters.page >= totalPages || departmentManagementStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Last page"
            >
              »
            </button>
          </div>
        </div>
      </div>

      <!-- Create/Edit/View Modal (Kept clean as previously optimized) -->
      <!-- ... Rest of your modal remains exactly the same ... -->
      <!-- Create/Edit Modal -->
      <transition name="fade">
        <div
          v-if="departmentManagementStore.showModal"
          class="fixed inset-0 backdrop-blur-sm dark:bg-gray-900 bg-opacity-50 dark:bg-opacity-75 flex items-center justify-center z-[99999]"
        >
          <div
            class="relative mx-auto px-3 py-1 border shadow-lg rounded-md bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 max-h-[90vh] overflow-y-auto"
          >
            <div class="mt-2">
              <div class="flex items-center justify-between mb-2">
                <h3 class="text-lg font-medium text-gray-900 dark:text-white">
                  {{
                    departmentManagementStore.modalMode === 'create'
                      ? 'Create New Department'
                      : departmentManagementStore.modalMode === 'edit'
                        ? 'Edit Department'
                        : 'Department Details'
                  }}
                </h3>
                <button
                  @click="departmentManagementStore.closeModal()"
                  class="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
                >
                  <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <FormInfoNote v-if="departmentManagementStore.modalMode !== 'view'" guide="department" class="mb-3" />
              <form @submit.prevent="departmentManagementStore.submitForm()" class="space-y-2">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div class="md:col-span-2">
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                      >Department Name *</label
                    >
                    <input
                      v-model="departmentManagementStore.formData.name"
                      type="text"
                      required
                      :disabled="departmentManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                      placeholder="Enter department name"
                    />
                  </div>

                  <CompanyAssignmentField
                    v-model="departmentManagementStore.formData.companyIds"
                    class="md:col-span-2"
                    :disabled="departmentManagementStore.modalMode === 'view'"
                  />

                  <div class="w-full md:col-span-2">
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                      >Manager</label
                    >
                    <input
                      v-model="departmentManagementStore.formData.manager"
                      type="text"
                      :disabled="departmentManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                      placeholder="Department manager name"
                    />
                  </div>

                  <div class="md:col-span-2">
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                      >Description</label
                    >
                    <textarea
                      v-model="departmentManagementStore.formData.description"
                      rows="3"
                      :disabled="departmentManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                      placeholder="Department description"
                    ></textarea>
                  </div>

                  <div v-if="departmentManagementStore.modalMode !== 'create'">
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                      >Status</label
                    >
                    <select
                      v-model="departmentManagementStore.formData.isActive"
                      :disabled="departmentManagementStore.modalMode === 'view'"
                      class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                    >
                      <option :value="true">Active</option>
                      <option :value="false">Inactive</option>
                    </select>
                  </div>
                </div>

                <div
                  v-if="departmentManagementStore.modalMode !== 'view'"
                  class="flex justify-end items-center space-x-3 dark:border-gray-700 mb-2"
                >
                  <button
                    type="button"
                    @click="departmentManagementStore.closeModal()"
                    class="inline-flex items-center gap-2 bg-rose-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    :disabled="departmentManagementStore.isSubmitting"
                    class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
                  >
                    <svg
                      v-if="departmentManagementStore.isSubmitting"
                      class="animate-spin h-4 w-4"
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
                      departmentManagementStore.isSubmitting
                        ? 'Saving...'
                        : departmentManagementStore.modalMode === 'create'
                          ? 'Create Department'
                          : 'Update Department'
                    }}</span>
                  </button>
                </div>

                <!-- Department Details (View Mode) -->
                <div
                  v-if="
                    departmentManagementStore.modalMode === 'view' &&
                    departmentManagementStore.selectedDepartment
                  "
                  class="dark:border-gray-700 mb-2"
                >
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <h4 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Created Date
                      </h4>
                      <p class="text-sm text-gray-900 dark:text-gray-100">
                        {{
                          departmentManagementStore.formatDate(
                            departmentManagementStore.selectedDepartment.createdAt,
                          )
                        }}
                      </p>
                    </div>
                    <div>
                      <h4 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Last Updated
                      </h4>
                      <p class="text-sm text-gray-900 dark:text-gray-100">
                        {{
                          departmentManagementStore.formatDate(
                            departmentManagementStore.selectedDepartment.updatedAt,
                          )
                        }}
                      </p>
                    </div>
                    <div
                      v-if="
                        (departmentManagementStore.selectedDepartment as any).users &&
                        (departmentManagementStore.selectedDepartment as any).users.length > 0
                      "
                      class="md:col-span-2"
                    >
                      <h4 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Department Employees ({{
                          (departmentManagementStore.selectedDepartment as any).users.length
                        }})
                      </h4>
                      <div class="space-y-2 max-h-40 overflow-y-auto">
                        <div
                          v-for="user in (departmentManagementStore.selectedDepartment as any)
                            .users"
                          :key="user.id"
                          class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                        >
                          <div>
                            <p class="text-sm font-medium text-gray-900 dark:text-white">
                              {{ user.firstName }} {{ user.lastName }}
                            </p>
                            <p class="text-xs text-gray-500 dark:text-gray-400">{{ user.email }}</p>
                          </div>
                          <div v-if="user.employee" class="text-right">
                            <p class="text-xs text-gray-600 dark:text-gray-300">
                              {{ user.employee.employeeId }}
                            </p>
                            <p class="text-xs text-gray-500 dark:text-gray-400">
                              {{ user.employee.position }}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </component>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
// ... Core state imports remain identical ...
import { reactive, computed, onMounted, ref } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import { AgGridVue } from 'ag-grid-vue3'
import { useDepartmentManagementStore } from '@/stores/departmentManagment'
import { colorSchemeDarkBlue, themeQuartz } from 'ag-grid-community'
import { useTheme } from '../../components/layout/ThemeProvider.vue'
import CompanyAssignmentField from '@/components/hrms/CompanyAssignmentField.vue'

const authStore = useAuthStore()
const departmentManagementStore = useDepartmentManagementStore()
const myTheme = themeQuartz.withPart(colorSchemeDarkBlue)
const { isDarkMode } = useTheme()


// Compact Definition configuration map
const columnDefs = [
  {
    headerName: 'Department Name',
    field: 'name',
    flex: 1.1,
    filter: true,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-800 dark:text-gray-200">
        ${params.value}
      </div>`
    },
  },
  {
    headerName: 'Manager',
    field: 'manager',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) =>
      `<div class="h-full flex items-center text-xs font-medium text-slate-700 dark:text-gray-300">
        ${params.value || '—'}
      </div>`,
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
          departmentManagementStore.viewDepartment(params.data)
        if (target.classList.contains('action-btn-edit'))
          departmentManagementStore.editDepartment(params.data)
        if (target.classList.contains('action-btn-toggle'))
          departmentManagementStore.toggleDepartmentStatus(params.data)
        if (target.classList.contains('action-btn-delete'))
          departmentManagementStore.deleteDepartment(params.data)
      }
    },
  },
]

const onGridReady = () => {}
const filters = reactive({ page: 1, limit: 10 })
// ... rest of script pagination mechanics remains unchanged ...
const totalPages = computed(() =>
  Math.max(1, Math.ceil(departmentManagementStore.totalRecords / filters.limit)),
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
  if (page < 1 || page > totalPages.value || departmentManagementStore.isLoading) return
  filters.page = page
  await departmentManagementStore.fetchDepartments(filters)
}
const onPageSizeChange = async () => {
  filters.page = 1
  await departmentManagementStore.fetchDepartments(filters)
}
onMounted(() => {
  departmentManagementStore.fetchDepartments(filters)
})
</script>
