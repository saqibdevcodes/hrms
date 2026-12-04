<template>
  <component :is="activeLayout">
    <div class="mx-auto space-y-4 animate-fade-in">
      <section
        class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div class="flex items-center gap-2">
              <h1 class="text-base font-bold text-slate-800 dark:text-slate-100">
                Company Management
              </h1>
              <span
                class="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300"
              >
                Many-to-many employees
              </span>
            </div>
            <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Manage companies and assign each employee to one or more companies.
            </p>
          </div>

          <button
            type="button"
            class="inline-flex items-center justify-center gap-1.5 rounded-md bg-blue-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
            @click="openCreateModal"
          >
            <span class="text-base leading-none">+</span>
            Add Company
          </button>
        </div>
      </section>

      <section
        class="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div class="flex flex-col gap-3 border-b border-slate-200 p-3 dark:border-slate-800 sm:flex-row">
          <div class="relative flex-1">
            <input
              v-model="filters.search"
              type="search"
              placeholder="Search company name, email or description..."
              class="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:focus:ring-blue-900/40"
              @input="scheduleSearch"
            />
          </div>
          <select
            v-model="filters.isActive"
            class="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            @change="refreshFromFirstPage"
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        <AgGridVue
          :rowData="store.companies"
          :columnDefs="columnDefs"
          :defaultColDef="defaultColDef"
          :theme="isDarkMode ? darkTheme : themeQuartz"
          :loading="store.loading"
          :rowHeight="42"
          :headerHeight="40"
          :style="{ height: '470px' }"
          class="w-full text-xs"
        />

        <div
          class="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
        >
          <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Rows per page</span>
            <select
              v-model.number="filters.limit"
              class="rounded border border-slate-200 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-800"
              @change="refreshFromFirstPage"
            >
              <option v-for="size in [10, 20, 50, 100]" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
            <span>· {{ store.totalRecords }} companies</span>
          </div>

          <div class="flex items-center gap-2 text-xs">
            <button
              class="rounded border border-slate-200 px-2.5 py-1.5 text-slate-600 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              :disabled="filters.page <= 1 || store.loading"
              @click="goToPage(filters.page - 1)"
            >
              Previous
            </button>
            <span class="text-slate-500 dark:text-slate-400">
              Page {{ filters.page }} of {{ Math.max(1, store.totalPages) }}
            </span>
            <button
              class="rounded border border-slate-200 px-2.5 py-1.5 text-slate-600 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              :disabled="filters.page >= store.totalPages || store.loading"
              @click="goToPage(filters.page + 1)"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>

    <Teleport to="body">
      <div
        v-if="companyModalOpen"
        class="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
        @mousedown.self="closeCompanyModal"
      >
        <form
          class="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          @submit.prevent="submitCompany"
        >
          <div class="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div>
              <h2 class="text-sm font-bold text-slate-800 dark:text-slate-100">
                {{ editingCompany ? 'Edit Company' : 'Add Company' }}
              </h2>
              <p class="mt-0.5 text-xs text-slate-500">Company profile and contact information</p>
            </div>
            <button type="button" class="text-xl text-slate-400 hover:text-slate-700" @click="closeCompanyModal">
              ×
            </button>
          </div>

          <div class="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 md:grid-cols-2">
            <FormInfoNote guide="company" class="md:col-span-2" />
            <label class="space-y-1 md:col-span-2">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-300">Company name *</span>
              <input v-model="form.name" required maxlength="100" class="form-input" placeholder="e.g. iriscommunications" />
            </label>
            <label class="space-y-1">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-300">Email</span>
              <input v-model="form.email" type="email" class="form-input" placeholder="hr@company.com" />
            </label>
            <label class="space-y-1">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-300">Phone</span>
              <input v-model="form.phone" class="form-input" placeholder="+92 ..." />
            </label>
            <label class="space-y-1 md:col-span-2">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-300">Website</span>
              <input v-model="form.website" class="form-input" placeholder="https://company.com" />
            </label>
            <label class="space-y-1 md:col-span-2">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-300">Description</span>
              <textarea v-model="form.description" rows="3" maxlength="1000" class="form-input resize-none" />
            </label>
            <label class="space-y-1 md:col-span-2">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-300">Address</span>
              <textarea v-model="form.address" rows="2" maxlength="1000" class="form-input resize-none" />
            </label>
            <label v-if="editingCompany" class="flex items-center gap-2 md:col-span-2">
              <input v-model="form.isActive" type="checkbox" :disabled="editingCompany.isDefault" class="rounded border-slate-300" />
              <span class="text-xs text-slate-700 dark:text-slate-300">Company is active</span>
            </label>
          </div>

          <div class="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-800/50">
            <button type="button" class="secondary-btn" @click="closeCompanyModal">Cancel</button>
            <button type="submit" class="primary-btn" :disabled="store.saving">
              {{ store.saving ? 'Saving...' : editingCompany ? 'Save Changes' : 'Create Company' }}
            </button>
          </div>
        </form>
      </div>

      <div
        v-if="assignmentModalOpen && assignmentCompany"
        class="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
        @mousedown.self="closeAssignmentModal"
      >
        <div class="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          <div class="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div>
              <h2 class="text-sm font-bold text-slate-800 dark:text-slate-100">Assign Employees</h2>
              <p class="mt-0.5 text-xs text-slate-500">
                {{ assignmentCompany.name }} · {{ selectedEmployeeIds.size }} selected
              </p>
            </div>
            <button type="button" class="text-xl text-slate-400 hover:text-slate-700" @click="closeAssignmentModal">×</button>
          </div>

          <div class="space-y-3 border-b border-slate-200 p-4 dark:border-slate-800">
            <input
              v-model="employeeSearch"
              type="search"
              class="form-input"
              placeholder="Search employee name, ID, email or department..."
            />
            <div class="flex items-center justify-between text-xs">
              <span class="text-slate-500">{{ filteredEmployees.length }} employees shown</span>
              <div class="flex gap-3">
                <button type="button" class="font-semibold text-blue-600 hover:text-blue-700" @click="selectVisibleEmployees">
                  Select visible
                </button>
                <button type="button" class="font-semibold text-rose-500 hover:text-rose-600" @click="clearVisibleEmployees">
                  Clear visible
                </button>
              </div>
            </div>
          </div>

          <div class="min-h-[280px] flex-1 overflow-y-auto p-3">
            <div v-if="store.employeesLoading" class="flex h-48 items-center justify-center text-xs text-slate-500">
              Loading employees...
            </div>
            <div v-else-if="filteredEmployees.length === 0" class="flex h-48 items-center justify-center text-xs text-slate-500">
              No matching employees found.
            </div>
            <label
              v-for="employee in filteredEmployees"
              v-else
              :key="employee.id"
              class="mb-1 flex cursor-pointer items-center gap-3 rounded-md border border-transparent px-3 py-2.5 transition hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-800/60"
            >
              <input
                type="checkbox"
                class="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                :checked="selectedEmployeeIds.has(employee.id)"
                @change="toggleEmployee(employee.id)"
              />
              <div class="min-w-0 flex-1">
                <div class="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {{ employee.firstName }} {{ employee.lastName }}
                </div>
                <div class="truncate text-[11px] text-slate-500">
                  {{ employee.employeeId || 'No employee ID' }} · {{ employee.department || 'No department' }} · {{ employee.email }}
                </div>
              </div>
              <span v-if="!employee.isActive" class="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600">Inactive</span>
            </label>
          </div>

          <div class="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-800/50">
            <button type="button" class="secondary-btn" @click="closeAssignmentModal">Cancel</button>
            <button type="button" class="primary-btn" :disabled="store.saving" @click="saveAssignments">
              {{ store.saving ? 'Saving...' : `Save ${selectedEmployeeIds.size} Assignments` }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </component>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import { colorSchemeDarkBlue, themeQuartz } from 'ag-grid-community'
import Swal from 'sweetalert2'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import UserLayout from '@/components/layout/UserLayout.vue'
import { useTheme } from '@/components/layout/ThemeProvider.vue'
import { useAuthStore } from '@/stores/authStore'
import {
  useCompanyManagementStore,
  type Company,
  type CompanyForm,
} from '@/stores/companyManagement'

const authStore = useAuthStore()
const store = useCompanyManagementStore()
const { isDarkMode } = useTheme()
const darkTheme = themeQuartz.withPart(colorSchemeDarkBlue)

const activeLayout = computed(() =>
  authStore.isSuperAdmin ? SuperAdminLayout : authStore.isAdmin || authStore.isHR ? AdminLayout : UserLayout,
)

const filters = reactive({ page: 1, limit: 10, search: '', isActive: '' })
const companyModalOpen = ref(false)
const assignmentModalOpen = ref(false)
const editingCompany = ref<Company | null>(null)
const assignmentCompany = ref<Company | null>(null)
const employeeSearch = ref('')
const selectedEmployeeIds = ref(new Set<string>())
let searchTimer: ReturnType<typeof setTimeout> | undefined

const emptyForm = (): CompanyForm => ({
  name: '',
  description: '',
  email: '',
  phone: '',
  website: '',
  address: '',
  isActive: true,
})
const form = reactive<CompanyForm>(emptyForm())

const defaultColDef = { sortable: true, filter: true, resizable: true }
const columnDefs = [
  { headerName: 'Company', field: 'name', minWidth: 180, flex: 1.2 },
  {
    headerName: 'Type',
    field: 'isDefault',
    minWidth: 100,
    flex: 0.65,
    cellRenderer: (params: any) => (params.value ? 'Default' : 'Company'),
  },
  { headerName: 'Email', field: 'email', minWidth: 190, flex: 1.15, valueFormatter: (params: any) => params.value || '—' },
  { headerName: 'Phone', field: 'phone', minWidth: 130, flex: 0.8, valueFormatter: (params: any) => params.value || '—' },
  { headerName: 'Employees', field: '_count.employees', minWidth: 105, flex: 0.65 },
  { headerName: 'Departments', field: '_count.departments', minWidth: 115, flex: 0.7 },
  { headerName: 'Contracts', field: '_count.contractTypes', minWidth: 100, flex: 0.65 },
  { headerName: 'Shifts', field: '_count.shifts', minWidth: 85, flex: 0.55 },
  { headerName: 'Leave Policies', field: '_count.leavePolicies', minWidth: 120, flex: 0.75 },
  { headerName: 'PDRs', field: '_count.pdrs', minWidth: 80, flex: 0.5 },
  {
    headerName: 'Status',
    field: 'isActive',
    minWidth: 90,
    flex: 0.6,
    cellRenderer: (params: any) => (params.value ? 'Active' : 'Inactive'),
  },
  {
    headerName: 'Actions',
    field: 'actions',
    minWidth: 320,
    flex: 1.7,
    sortable: false,
    filter: false,
    cellRenderer: (params: any) => `
      <div class="flex h-full items-center gap-3 text-xs font-semibold">
        <button class="company-employees text-violet-600 hover:text-violet-700">Employees</button>
        <button class="company-edit text-blue-600 hover:text-blue-700">Edit</button>
        <button class="company-toggle ${params.data.isDefault ? 'cursor-not-allowed text-slate-300' : 'text-amber-600 hover:text-amber-700'}">${params.data.isActive ? 'Deactivate' : 'Activate'}</button>
        <button class="company-delete ${params.data.isDefault ? 'cursor-not-allowed text-slate-300' : 'text-rose-500 hover:text-rose-600'}">Delete</button>
      </div>`,
    onCellClicked: (params: any) => {
      const target = params.event.target as HTMLElement
      if (target.classList.contains('company-employees')) openAssignmentModal(params.data)
      if (target.classList.contains('company-edit')) openEditModal(params.data)
      if (target.classList.contains('company-toggle') && !params.data.isDefault) toggleStatus(params.data)
      if (target.classList.contains('company-delete') && !params.data.isDefault) removeCompany(params.data)
    },
  },
]

const filteredEmployees = computed(() => {
  const search = employeeSearch.value.trim().toLowerCase()
  if (!search) return store.employees
  return store.employees.filter((employee) =>
    [employee.firstName, employee.lastName, employee.employeeId, employee.email, employee.department]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(search)),
  )
})

const loadCompanies = async () => {
  try {
    await store.fetchCompanies(filters)
  } catch (error: any) {
    await showError(error, 'Failed to load companies')
  }
}
const refreshFromFirstPage = () => {
  filters.page = 1
  loadCompanies()
}
const scheduleSearch = () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(refreshFromFirstPage, 300)
}
const goToPage = (page: number) => {
  filters.page = page
  loadCompanies()
}

const resetForm = () => Object.assign(form, emptyForm())
const openCreateModal = () => {
  editingCompany.value = null
  resetForm()
  companyModalOpen.value = true
}
const openEditModal = (company: Company) => {
  editingCompany.value = company
  Object.assign(form, {
    name: company.name,
    description: company.description || '',
    email: company.email || '',
    phone: company.phone || '',
    website: company.website || '',
    address: company.address || '',
    isActive: company.isActive,
  })
  companyModalOpen.value = true
}
const closeCompanyModal = () => {
  companyModalOpen.value = false
  editingCompany.value = null
  resetForm()
}
const submitCompany = async () => {
  try {
    const response = await store.saveCompany(form, editingCompany.value?.id)
    closeCompanyModal()
    await loadCompanies()
    await Swal.fire({ icon: 'success', title: response.message, timer: 1300, showConfirmButton: false })
  } catch (error: any) {
    await showError(error, 'Failed to save company')
  }
}

const toggleStatus = async (company: Company) => {
  try {
    const response = await store.toggleCompany(company.id)
    await loadCompanies()
    await Swal.fire({ icon: 'success', title: response.message, timer: 1200, showConfirmButton: false })
  } catch (error: any) {
    await showError(error, 'Failed to update company')
  }
}
const removeCompany = async (company: Company) => {
  const result = await Swal.fire({
    icon: 'warning',
    title: `Delete ${company.name}?`,
    text: 'Its employee assignments will be removed, but employee records will be kept.',
    showCancelButton: true,
    confirmButtonText: 'Delete company',
    confirmButtonColor: '#e11d48',
  })
  if (!result.isConfirmed) return
  try {
    const response = await store.deleteCompany(company.id)
    await loadCompanies()
    await Swal.fire({ icon: 'success', title: response.message, timer: 1200, showConfirmButton: false })
  } catch (error: any) {
    await showError(error, 'Failed to delete company')
  }
}

const openAssignmentModal = async (company: Company) => {
  assignmentCompany.value = company
  employeeSearch.value = ''
  selectedEmployeeIds.value = new Set()
  assignmentModalOpen.value = true
  try {
    const employees = await store.fetchEmployeeOptions(company.id)
    selectedEmployeeIds.value = new Set(employees.filter((employee) => employee.assigned).map((employee) => employee.id))
  } catch (error: any) {
    closeAssignmentModal()
    await showError(error, 'Failed to load employees')
  }
}
const closeAssignmentModal = () => {
  assignmentModalOpen.value = false
  assignmentCompany.value = null
  employeeSearch.value = ''
  selectedEmployeeIds.value = new Set()
}
const toggleEmployee = (employeeId: string) => {
  const next = new Set(selectedEmployeeIds.value)
  next.has(employeeId) ? next.delete(employeeId) : next.add(employeeId)
  selectedEmployeeIds.value = next
}
const selectVisibleEmployees = () => {
  const next = new Set(selectedEmployeeIds.value)
  filteredEmployees.value.forEach((employee) => next.add(employee.id))
  selectedEmployeeIds.value = next
}
const clearVisibleEmployees = () => {
  const next = new Set(selectedEmployeeIds.value)
  filteredEmployees.value.forEach((employee) => next.delete(employee.id))
  selectedEmployeeIds.value = next
}
const saveAssignments = async () => {
  if (!assignmentCompany.value) return
  try {
    const response = await store.replaceEmployees(assignmentCompany.value.id, [...selectedEmployeeIds.value])
    closeAssignmentModal()
    await loadCompanies()
    await Swal.fire({ icon: 'success', title: response.message, timer: 1300, showConfirmButton: false })
  } catch (error: any) {
    await showError(error, 'Failed to save employee assignments')
  }
}

const showError = (error: any, fallback: string) =>
  Swal.fire({
    icon: 'error',
    title: fallback,
    text: error?.response?.data?.message || error?.response?.data?.errors?.[0]?.msg || fallback,
  })

onMounted(loadCompanies)
onBeforeUnmount(() => searchTimer && clearTimeout(searchTimer))
</script>

<style scoped>
.form-input {
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  background: #fff;
  padding: 0.5rem 0.75rem;
  color: #334155;
  font-size: 0.75rem;
  outline: none;
  transition: border-color 150ms, box-shadow 150ms;
}
.form-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px #dbeafe;
}
:global(.dark) .form-input {
  border-color: #334155;
  background: #1e293b;
  color: #e2e8f0;
}
.primary-btn {
  border-radius: 0.375rem;
  background: #2563eb;
  padding: 0.5rem 1rem;
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  transition: background 150ms, opacity 150ms;
}
.primary-btn:hover:not(:disabled) {
  background: #1d4ed8;
}
.primary-btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
.secondary-btn {
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  background: #fff;
  padding: 0.5rem 1rem;
  color: #475569;
  font-size: 0.75rem;
  font-weight: 600;
  transition: background 150ms;
}
.secondary-btn:hover {
  background: #f8fafc;
}
:global(.dark) .secondary-btn {
  border-color: #334155;
  background: #1e293b;
  color: #cbd5e1;
}
</style>
