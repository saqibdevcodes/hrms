<template>
  <teleport to="body">
    <transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm"
        @click.self="close"
      >
        <div
          class="bg-white dark:bg-gray-900 w-full sm:max-w-3xl md:max-w-5xl lg:max-w-6xl max-h-[92vh] rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl flex flex-col overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Export PDR data"
        >
          <!-- ── Header ── -->
          <div class="flex items-start justify-between gap-4 bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5">
            <div class="flex items-center gap-3.5 min-w-0">
              <div class="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <svg class="w-5.5 h-5.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M4 5.5A1.5 1.5 0 015.5 4h13A1.5 1.5 0 0120 5.5v13a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 18.5v-13zM4 9.5h16M9.5 9.5V20"
                  />
                </svg>
              </div>
              <div class="min-w-0">
                <h2 class="text-lg sm:text-xl font-bold text-white leading-tight">Export PDR Data</h2>
                <p class="text-xs sm:text-sm text-white/80 mt-0.5">
                  Select the performance records you want to include in the Excel report.
                </p>
              </div>
            </div>
            <button
              type="button"
              class="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 transition-colors shrink-0"
              aria-label="Close"
              :disabled="exporting"
              @click="close"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- ── Body ── -->
          <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            <!-- Loading options -->
            <div v-if="loadingOptions" class="py-10 text-center">
              <svg class="animate-spin w-7 h-7 text-indigo-500 mx-auto" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <p class="mt-3 text-sm text-gray-400">Loading filters…</p>
            </div>

            <template v-else>
              <!-- Filters: Companies / Department / PDR Cycle / Status -->
              <div class="grid gap-4 md:grid-cols-2">
                <!-- Companies (shown only when several exist) -->
                <div v-if="companyOptions.length > 1">
                  <label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    Companies
                  </label>
                  <PdrMultiSelect
                    v-model="selectedCompanyIds"
                    :options="companyOptions"
                    all-label="All companies"
                    search-placeholder="Search companies…"
                    aria-label="Filter by companies"
                  />
                </div>

                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    Department
                  </label>
                  <PdrMultiSelect
                    v-model="selectedDepartments"
                    :options="departmentOptions"
                    all-label="All departments"
                    search-placeholder="Search departments…"
                    aria-label="Filter by department"
                  />
                </div>

                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    PDR Cycle
                  </label>
                  <PdrMultiSelect
                    v-model="selectedCycleIds"
                    :options="cycleOptions"
                    all-label="All cycles"
                    search-placeholder="Search cycles…"
                    aria-label="Filter by PDR cycle"
                  />
                </div>

                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    Status
                  </label>
                  <PdrMultiSelect
                    v-model="selectedStatusGroups"
                    :options="statusGroupOptions"
                    all-label="All statuses"
                    search-placeholder="Search statuses…"
                    aria-label="Filter by workflow status"
                  />
                  <p class="mt-1 text-[10px] text-gray-400">
                    Workflow stage groups, e.g. “With HR”, “Completed”.
                  </p>
                </div>
              </div>

              <!-- Employees — full width for comfortable scanning -->
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Employees
                  </label>
                  <span class="text-[10px] text-gray-400 font-medium">
                    {{ employeeOptionsLabel }}
                  </span>
                </div>
                <PdrMultiSelect
                  v-model="selectedUserIds"
                  :options="employeeOptions"
                  all-label="All employees matching the filters"
                  search-placeholder="Search name, employee ID, email…"
                  aria-label="Filter by employees"
                />
                <p v-if="!selectedUserIds.length" class="mt-1 text-[10px] text-gray-400">
                  Leave empty to export every employee matching the selected departments, cycles and statuses.
                </p>
              </div>

              <!-- Preview summary: compact statistic cards -->
              <div role="status" aria-live="polite">
                <label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                  Export Preview
                </label>

                <div v-if="previewLoading" class="flex items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40 px-4 py-3.5 text-sm text-gray-500 dark:text-gray-400">
                  <svg class="animate-spin w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Counting matching PDR records…
                </div>

                <div v-else-if="previewError" class="rounded-xl border border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20 px-4 py-3.5">
                  <p class="text-sm font-semibold text-red-600 dark:text-red-400">{{ previewError }}</p>
                </div>

                <template v-else-if="preview">
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div class="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 dark:border-indigo-900/40 dark:bg-indigo-950/20 px-4 py-3">
                      <div class="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center shrink-0">
                        <svg class="w-4 h-4 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-1.13a4 4 0 10-4-4 4 4 0 004 4zm6-4a4 4 0 11-4-4" />
                        </svg>
                      </div>
                      <div class="min-w-0">
                        <p class="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 leading-none">
                          {{ preview.employeeCount }}
                        </p>
                        <p class="mt-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 truncate">
                          Employee{{ preview.employeeCount === 1 ? '' : 's' }}
                        </p>
                      </div>
                    </div>
                    <div class="flex items-center gap-3 rounded-xl border border-violet-100 bg-violet-50/70 dark:border-violet-900/40 dark:bg-violet-950/20 px-4 py-3">
                      <div class="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-900/50 flex items-center justify-center shrink-0">
                        <svg class="w-4 h-4 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div class="min-w-0">
                        <p class="text-2xl font-extrabold text-violet-600 dark:text-violet-400 leading-none">
                          {{ preview.pdrCount }}
                        </p>
                        <p class="mt-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 truncate">
                          PDR Record{{ preview.pdrCount === 1 ? '' : 's' }}
                        </p>
                      </div>
                    </div>
                    <div class="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 dark:border-emerald-900/40 dark:bg-emerald-950/20 px-4 py-3">
                      <div class="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center shrink-0">
                        <svg class="w-4 h-4 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div class="min-w-0">
                        <p class="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 leading-none">
                          {{ preview.completedCount }}
                        </p>
                        <p class="mt-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 truncate">
                          Completed
                        </p>
                      </div>
                    </div>
                  </div>
                  <p class="mt-2 text-[11px] text-gray-500 dark:text-gray-400">
                    <span v-if="preview.pdrCount === 0" class="text-red-500 dark:text-red-400 font-semibold">
                      No PDR records match the selected filters — adjust the filters to enable the export.
                    </span>
                    <span v-else>
                      The workbook includes one summary row per PDR, every criterion rating and the final
                      performance band — exactly as shown on the PDR details page.
                    </span>
                  </p>
                </template>
              </div>
            </template>
          </div>

          <!-- ── Footer ── -->
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/40">
            <p class="text-[11px] text-gray-500 dark:text-gray-400">
              <span v-if="activeFilterSummary">{{ activeFilterSummary }}</span>
              <span v-else>Exporting all PDR records you have access to.</span>
            </p>
            <div class="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                class="px-4 py-2 text-sm font-semibold rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors bg-white dark:bg-gray-900"
                :disabled="exporting"
                @click="close"
              >
                Cancel
              </button>
              <button
                type="button"
                class="inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold rounded-lg text-white transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                :class="canExport
                  ? 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800'
                  : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'"
                :disabled="!canExport"
                :aria-busy="exporting"
                @click="handleExport"
              >
                <svg v-if="exporting" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                </svg>
                {{ exporting ? 'Exporting…' : 'Export Excel' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import Swal from 'sweetalert2'
import api from '../../utils/axios'
import { PdrService } from '../../services/pdrService'
import { useDepartmentManagementStore } from '../../stores/departmentManagment'
import { useCompanyManagementStore } from '../../stores/companyManagement'
import {
  PDR_STATUS_GROUP_OPTIONS,
  resolveStatusFilter,
} from '../../utils/pdrStatusEngine'
import type { PdrCycle, PdrExportPreview } from '../../types/pdrTypes'
import PdrMultiSelect, { type PdrMultiSelectOption } from './PdrMultiSelect.vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const departmentStore = useDepartmentManagementStore()
const companyStore = useCompanyManagementStore()

// ── Filter state ──────────────────────────────────────────────
const loadingOptions = ref(false)
const selectedCompanyIds = ref<(string | number)[]>([])
const selectedDepartments = ref<(string | number)[]>([])
const selectedCycleIds = ref<(string | number)[]>([])
const selectedStatusGroups = ref<(string | number)[]>([])
const selectedUserIds = ref<(string | number)[]>([])

// Reference data
const cycles = ref<PdrCycle[]>([])
const employees = ref<ExportEmployee[]>([])
const availableUserIds = ref<string[]>([])

interface ExportEmployee {
  id: string
  firstName: string
  lastName: string
  employeeId: string | null
  department: string | null
  officialEmail?: string | null
  email?: string
}

interface DepartmentOption {
  name: string
  companyAssignments?: { companyId: string }[]
}

interface CompanyOption {
  id: string
  name: string
  isActive?: boolean
}

// ── Preview state ─────────────────────────────────────────────
const preview = ref<PdrExportPreview | null>(null)
const previewLoading = ref(false)
const previewError = ref<string | null>(null)
const exporting = ref(false)

let previewTimer: ReturnType<typeof setTimeout> | undefined
let previewRequestSeq = 0

// ── Options ───────────────────────────────────────────────────
const companyOptions = computed<PdrMultiSelectOption[]>(() =>
  (companyStore.companies as CompanyOption[]).map((company) => ({
    value: company.id,
    label: company.name,
    badge: company.isActive ? 'Active' : 'Inactive',
  })),
)

const departmentOptions = computed<PdrMultiSelectOption[]>(() => {
  const departments = selectedCompanyIds.value.length
    ? (departmentStore.departments as DepartmentOption[]).filter((department) =>
        (department.companyAssignments || []).some((assignment) =>
          selectedCompanyIds.value.includes(assignment.companyId),
        ),
      )
    : (departmentStore.departments as DepartmentOption[])
  return departments.map((department) => ({
    value: department.name,
    label: department.name,
  }))
})

const cycleOptions = computed<PdrMultiSelectOption[]>(() =>
  cycles.value.map((cycle) => ({
    value: cycle.id,
    label: cycle.name,
    description: formatCycleRange(cycle),
    badge: cycle.isActive ? 'Active' : 'Inactive',
  })),
)

const statusGroupOptions = computed<PdrMultiSelectOption[]>(() =>
  PDR_STATUS_GROUP_OPTIONS.map((group) => ({
    value: group.value,
    label: group.label,
  })),
)

/** Employee options respect the department, cycle and status filters. */
const employeeOptions = computed<PdrMultiSelectOption[]>(() => {
  const departmentNames = new Set(selectedDepartments.value.map(String))
  const availableIds =
    availableUserIds.value.length > 0 ? new Set(availableUserIds.value) : null

  return employees.value
    .filter((employee) => {
      if (departmentNames.size > 0 && (!employee.department || !departmentNames.has(employee.department)))
        return false
      if (availableIds && !availableIds.has(employee.id)) return false
      return true
    })
    .map((employee) => ({
      value: employee.id,
      label: `${employee.firstName} ${employee.lastName}`.trim(),
      description:
        [employee.employeeId, employee.department].filter(Boolean).join(' • ') ||
        employee.officialEmail ||
        employee.email,
    }))
})

const employeeOptionsLabel = computed(() => {
  const total = employeeOptions.value.length
  if (!selectedDepartments.value.length && !availableUserIds.value.length && !selectedCompanyIds.value.length) {
    return `${total} employee${total === 1 ? '' : 's'} with system access`
  }
  return `${total} employee${total === 1 ? '' : 's'} match the current filters`
})

function formatCycleRange(cycle: PdrCycle): string {
  const parts: string[] = []
  if (cycle.startDate) parts.push(new Date(cycle.startDate).toLocaleDateString())
  if (cycle.endDate) parts.push(new Date(cycle.endDate).toLocaleDateString())
  return parts.length ? parts.join(' – ') : cycle.description || 'No dates set'
}

// ── Filter payload ────────────────────────────────────────────
const resolvedStatuses = computed<string[]>(() => {
  const statuses: string[] = []
  for (const groupValue of selectedStatusGroups.value) {
    const resolved = resolveStatusFilter(String(groupValue))
    if (resolved) statuses.push(...resolved)
  }
  return [...new Set(statuses)]
})

function buildFilters() {
  return {
    companyIds: selectedCompanyIds.value.map(String),
    departments: selectedDepartments.value.map(String),
    cycleIds: selectedCycleIds.value.map(Number),
    userIds: selectedUserIds.value.map(String),
    statuses: resolvedStatuses.value,
  }
}

const activeFilterSummary = computed(() => {
  const parts: string[] = []
  if (selectedCompanyIds.value.length)
    parts.push(`${selectedCompanyIds.value.length} compan${selectedCompanyIds.value.length === 1 ? 'y' : 'ies'}`)
  if (selectedDepartments.value.length)
    parts.push(`${selectedDepartments.value.length} department${selectedDepartments.value.length === 1 ? '' : 's'}`)
  if (selectedCycleIds.value.length)
    parts.push(`${selectedCycleIds.value.length} cycle${selectedCycleIds.value.length === 1 ? '' : 's'}`)
  if (selectedStatusGroups.value.length) parts.push(`${selectedStatusGroups.value.length} status group(s)`)
  if (selectedUserIds.value.length)
    parts.push(`${selectedUserIds.value.length} employee${selectedUserIds.value.length === 1 ? '' : 's'}`)
  return parts.length ? `Scope: ${parts.join(' • ')}` : ''
})

const canExport = computed(
  () => !exporting.value && !previewLoading.value && !!preview.value && preview.value.pdrCount > 0,
)

// ── Data loading & previewing ─────────────────────────────────
async function loadOptions() {
  loadingOptions.value = true
  try {
    const [, cyclesResult] = await Promise.allSettled([
      departmentStore.departments.length
        ? Promise.resolve()
        : departmentStore.fetchDepartments({ page: 1, limit: -1 }),
      PdrService.getPdrCycles(),
      companyStore.companies.length
        ? Promise.resolve()
        : companyStore.fetchCompanies({ limit: -1, isActive: 'true' }),
    ])

    if (cyclesResult.status === 'fulfilled') {
      cycles.value = (cyclesResult.value.data || []).filter((c) => c.id > 0)
      if (!selectedCycleIds.value.length && cycles.value.length > 0) {
        selectedCycleIds.value = [cycles.value[0].id]
      }
    }

    const response = await api.get('/employees/has-system-access', {
      params: { limit: 1000, sortBy: 'firstName', sortOrder: 'asc' },
    })
    if (response.data.success) {
      employees.value = response.data.data.employees || []
    }
  } catch (error) {
    console.error('Error loading export filter options:', error)
    previewError.value = 'Failed to load filter options. Please close and reopen the dialog.'
  } finally {
    loadingOptions.value = false
  }
}

function schedulePreview() {
  if (previewTimer) clearTimeout(previewTimer)
  previewTimer = setTimeout(() => {
    void runPreview()
  }, 350)
}

// Serialized export criteria of the last (or in-flight) preview request.
// Requests are only issued when this actually changes, so a response can
// never retrigger itself: request → state → render → request is impossible.
let lastRequestedPayload: string | null = null

function payloadSignature(): string {
  return JSON.stringify(buildFilters())
}

async function runPreview(force = false) {
  // Root loop guard: skip when the export criteria are unchanged.
  const signature = payloadSignature()
  if (!force && signature === lastRequestedPayload) return
  lastRequestedPayload = signature

  const seq = ++previewRequestSeq
  previewLoading.value = true
  previewError.value = null
  try {
    const response = await PdrService.previewPdrExport(buildFilters())
    if (seq !== previewRequestSeq) return // stale response
    preview.value = response.data
    availableUserIds.value = response.data.availableUserIds || []

    // Drop selected employees that no longer match the filters.
    // Only reassign when something was actually removed — `.filter()` on an
    // unchanged selection returns a new array reference which would fire the
    // selectedUserIds watcher and request the preview again (the loop).
    if (availableUserIds.value.length && selectedUserIds.value.length) {
      const available = new Set(availableUserIds.value)
      const kept = selectedUserIds.value.filter((id) => available.has(String(id)))
      if (kept.length !== selectedUserIds.value.length) {
        selectedUserIds.value = kept
      }
    }
  } catch (error) {
    if (seq !== previewRequestSeq) return
    // Allow a retry when the user next touches a filter.
    lastRequestedPayload = null
    preview.value = null
    availableUserIds.value = []
    const apiError = error as { response?: { data?: { message?: string } }; message?: string }
    previewError.value =
      apiError?.response?.data?.message ||
      apiError?.message ||
      'Failed to count matching PDR records.'
  } finally {
    if (seq === previewRequestSeq) previewLoading.value = false
  }
}

// ── Export ────────────────────────────────────────────────────
async function handleExport() {
  if (!canExport.value || !preview.value) return

  exporting.value = true
  try {
    const { filename } = await PdrService.exportPdrs(buildFilters())
    await Swal.fire({
      icon: 'success',
      title: 'Export ready!',
      html: `<strong>${filename}</strong><br/><span style="font-size:0.85rem;color:#6B7280">${preview.value.pdrCount} PDR record(s) • ${preview.value.employeeCount} employee(s)</span>`,
      confirmButtonColor: '#4F46E5',
      timer: 4000,
      timerProgressBar: true,
    })
    close()
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to export PDR data. Please try again.'
    await Swal.fire({
      icon: 'error',
      title: 'Export failed',
      text: message,
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    exporting.value = false
  }
}

function close() {
  if (exporting.value) return
  emit('close')
}

function resetState() {
  selectedCompanyIds.value = []
  selectedDepartments.value = []
  selectedCycleIds.value = []
  selectedStatusGroups.value = []
  selectedUserIds.value = []
  preview.value = null
  previewError.value = null
  availableUserIds.value = []
  // Fresh open must always fetch one initial preview, even if the previous
  // session ended with the identical (e.g. default) filter payload.
  lastRequestedPayload = null
}

// ── Lifecycle ─────────────────────────────────────────────────
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      resetState()
      // Load filter options, then fetch the initial preview exactly once.
      loadOptions().then(() => runPreview(true))
    } else {
      if (previewTimer) clearTimeout(previewTimer)
    }
  },
  { immediate: true },
)

// Refresh the preview only when the actual export criteria change. The
// payload-signature guard in runPreview makes this loop-proof: even if this
// watcher fires spuriously, an unchanged payload never issues a request.
watch(
  [selectedCompanyIds, selectedDepartments, selectedCycleIds, selectedStatusGroups, selectedUserIds],
  () => {
    if (props.open && !loadingOptions.value) schedulePreview()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  if (previewTimer) clearTimeout(previewTimer)
})
</script>
