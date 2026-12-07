<template>
  <component :is="AdminLayout">
    <div class="space-y-5">

      <!-- Page Header -->
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            @click="router.back()"
            class="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <ChevronLeft class="h-4 w-4" />
          </button>
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white">Create PDRs</h1>
            <p class="text-sm text-slate-500 dark:text-slate-400">Select a cycle, employees, and set phase deadlines.</p>
          </div>
        </div>
      </div>

      <FormInfoNote guide="pdrCreate" />
      <div class="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div class="space-y-5">

          <!-- Step 1: Cycle -->
          <section class="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div class="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">1</div>
              <div class="flex-1">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Select Company & PDR Cycle</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400">Choose the company scope and review cycle.</p>
              </div>
              <Calendar class="h-4 w-4 text-slate-400" />
            </div>
            <div class="p-5">
              <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div class="flex-1">
                  <label class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Company <span class="text-red-500">*</span>
                  </label>
                  <select
                    v-model="selectedCompanyId"
                    class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="">— Select a company —</option>
                    <option v-for="company in companies" :key="company.id" :value="company.id">
                      {{ company.name }}
                    </option>
                  </select>
                </div>
                <div class="flex-1">
                  <label class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    PDR Cycle <span class="text-red-500">*</span>
                  </label>
                  <select
                    v-model.number="selectedCycleId"
                    class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option :value="0">— Select a cycle —</option>
                    <option v-for="cycle in cycles" :key="cycle.id" :value="cycle.id">
                      {{ cycle.name }}
                    </option>
                  </select>
                </div>
                <button
                  @click="showCycleModal = true"
                  class="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-950/70"
                >
                  <Plus class="h-4 w-4" />
                  New Cycle
                </button>
              </div>

              <Transition enter-active-class="transition duration-150 ease-out" enter-from-class="opacity-0 -translate-y-1" enter-to-class="opacity-100 translate-y-0">
                <div
                  v-if="selectedCycle"
                  class="mt-4 grid gap-4 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 p-4 dark:from-indigo-950/30 dark:to-violet-950/30 sm:grid-cols-3"
                >
                  <div>
                    <p class="text-xs font-semibold uppercase tracking-wide text-indigo-500">Cycle Name</p>
                    <p class="mt-1 font-semibold text-slate-900 dark:text-white">{{ selectedCycle.name }}</p>
                  </div>
                  <div>
                    <p class="text-xs font-semibold uppercase tracking-wide text-indigo-500">Start</p>
                    <p class="mt-1 text-sm text-slate-700 dark:text-slate-200">{{ formatDateOnly(selectedCycle.startDate) }}</p>
                  </div>
                  <div>
                    <p class="text-xs font-semibold uppercase tracking-wide text-indigo-500">End</p>
                    <p class="mt-1 text-sm text-slate-700 dark:text-slate-200">{{ formatDateOnly(selectedCycle.endDate) }}</p>
                  </div>
                </div>
              </Transition>
            </div>
          </section>

          <!-- Step 2: Employees -->
          <section class="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div class="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">2</div>
              <div class="flex-1">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Select Employees</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400">Only selected employees will receive PDRs.</p>
              </div>
              <Users class="h-4 w-4 text-slate-400" />
            </div>
            <div class="p-5">
              <div class="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div class="flex gap-2">
                  <div class="relative">
                    <Search class="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      v-model="employeeSearch"
                      type="search"
                      placeholder="Search employees…"
                      class="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 sm:w-56"
                    />
                  </div>
                  <select
                    v-model="departmentFilter"
                    class="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="">All departments</option>
                    <option v-for="dept in companyDepartments" :key="dept.id" :value="dept.id">{{ dept.name }}</option>
                  </select>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-slate-400">{{ filteredEmployees.length }} shown · <span class="font-semibold text-indigo-600">{{ selectedEmployeeIds.length }} selected</span></span>
                  <button @click="selectVisibleEmployees" class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Select all</button>
                  <button @click="clearSelectedEmployees" class="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Clear</button>
                </div>
              </div>

              <div class="max-h-[420px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <label
                  v-for="employee in filteredEmployees"
                  :key="employee.id"
                  class="flex cursor-pointer items-center gap-3 border-b border-slate-100 px-4 py-2.5 last:border-b-0 dark:border-slate-800"
                  :class="selectedEmployeeIds.includes(employee.id)
                    ? 'bg-indigo-50 dark:bg-indigo-950/20'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'"
                >
                  <input
                    type="checkbox"
                    :checked="selectedEmployeeIds.includes(employee.id)"
                    class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    @change="toggleEmployee(employee.id, ($event.target as HTMLInputElement).checked)"
                  />
                  <div
                    class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    :class="avatarColor(employee.firstName || '')"
                  >
                    {{ initials(employee) }}
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {{ employee.firstName }} {{ employee.lastName }}
                    </p>
                    <p class="truncate text-xs text-slate-400">
                      {{ employee.employeeId || 'No ID' }} · {{ employee.officialEmail || employee.email || 'No email' }}
                    </p>
                  </div>
                  <span class="hidden shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400 md:inline-flex">
                    {{ employee.departmentEntity?.name || employee.department || '—' }}
                  </span>
                </label>
                <div v-if="filteredEmployees.length === 0" class="p-10 text-center text-sm text-slate-400">
                  No employees match the current filters.
                </div>
              </div>
            </div>
          </section>

          <!-- Step 3: Phase Deadlines -->
          <section class="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div class="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">3</div>
              <div class="flex-1">
                <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Phase Deadlines</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400">Set a deadline for each phase, or leave it unrestricted.</p>
              </div>
              <Clock class="h-4 w-4 text-slate-400" />
            </div>
            <div class="divide-y divide-slate-100 dark:divide-slate-800">
              <div
                v-for="(stage, idx) in deadlineStages"
                :key="stage.key"
                class="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start"
                :class="!phaseDeadlines[stage.key].noRestriction ? 'bg-slate-50/60 dark:bg-slate-800/20' : ''"
              >
                <!-- Phase badge + info -->
                <div class="flex flex-1 items-start gap-3">
                  <div
                    class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1"
                    :class="[PHASE_COLORS[stage.key].bg, PHASE_COLORS[stage.key].text, PHASE_COLORS[stage.key].ring]"
                  >
                    {{ idx + 1 }}
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ stage.title }}</p>
                    <p class="mt-0.5 text-xs text-slate-400">{{ stage.description }}</p>
                  </div>
                </div>

                <!-- Controls -->
                <div class="flex shrink-0 flex-col items-end gap-2 sm:w-72">
                  <label class="flex cursor-pointer items-center gap-2 self-end">
                    <span class="text-xs text-slate-500 dark:text-slate-400">No restriction</span>
                    <div class="relative">
                      <input
                        v-model="phaseDeadlines[stage.key].noRestriction"
                        type="checkbox"
                        class="sr-only"
                      />
                      <div
                        class="h-5 w-9 rounded-full transition-colors duration-200"
                        :class="phaseDeadlines[stage.key].noRestriction ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-600'"
                        @click="phaseDeadlines[stage.key].noRestriction = !phaseDeadlines[stage.key].noRestriction"
                      >
                        <div
                          class="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform duration-200"
                          :class="phaseDeadlines[stage.key].noRestriction ? 'translate-x-4' : 'translate-x-0.5'"
                        ></div>
                      </div>
                    </div>
                  </label>
                  <div class="w-full">
                    <input
                      v-model="phaseDeadlines[stage.key].deadline"
                      :disabled="phaseDeadlines[stage.key].noRestriction"
                      type="datetime-local"
                      :min="getPhaseMin(idx)"
                      class="h-9 w-full rounded-lg border px-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                      :class="deadlineErrors[stage.key]
                        ? 'border-red-400 bg-red-50 text-red-800 dark:bg-red-950/20 dark:text-red-300'
                        : 'border-slate-300 bg-white text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100'"
                    />
                    <p v-if="deadlineErrors[stage.key]" class="mt-1 text-xs text-red-500">
                      {{ deadlineErrors[stage.key] }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

        </div>

        <!-- Sidebar -->
        <aside class="space-y-4">
          <section class="sticky top-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

            <!-- Stats -->
            <div class="grid grid-cols-2 divide-x divide-slate-100 border-b border-slate-100 dark:divide-slate-800 dark:border-slate-800">
              <div class="p-4 text-center">
                <p class="text-2xl font-bold text-indigo-600">{{ selectedEmployeeIds.length }}</p>
                <p class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Employees</p>
              </div>
              <div class="p-4 text-center">
                <p class="text-2xl font-bold text-violet-600">{{ restrictedStageCount }}</p>
                <p class="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Restricted phases</p>
              </div>
            </div>

            <!-- Selected employees list -->
            <div class="p-4">
              <p class="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Selected employees</p>
              <div class="max-h-64 space-y-1.5 overflow-auto">
                <div
                  v-for="employee in selectedEmployees"
                  :key="employee.id"
                  class="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <div
                    class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    :class="avatarColor(employee.firstName || '')"
                  >
                    {{ initials(employee) }}
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-xs font-medium text-slate-900 dark:text-white">
                      {{ employee.firstName }} {{ employee.lastName }}
                    </p>
                    <p class="truncate text-xs text-slate-400">{{ employee.employeeId || employee.officialEmail }}</p>
                  </div>
                  <button
                    @click="toggleEmployee(employee.id, false)"
                    class="shrink-0 rounded p-0.5 text-slate-300 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                    title="Remove"
                  >
                    <X class="h-3.5 w-3.5" />
                  </button>
                </div>
                <div v-if="selectedEmployees.length === 0" class="rounded-lg bg-slate-50 p-4 text-center text-xs text-slate-400 dark:bg-slate-800/50">
                  No employees selected yet.
                </div>
              </div>
            </div>

            <!-- Submit -->
            <div class="border-t border-slate-100 p-4 dark:border-slate-800">
              <button
                @click="handleSubmit"
                :disabled="loading || !isFormValid"
                class="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-sm font-semibold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle class="h-4 w-4" />
                {{ loading ? 'Creating PDRs…' : submitLabel }}
              </button>
              <p v-if="!isFormValid && selectedEmployeeIds.length > 0" class="mt-2 text-center text-xs text-slate-400">
                Complete all steps to enable creation.
              </p>
            </div>
          </section>

          <!-- Last Result -->
          <section
            v-if="bulkResults"
            class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 class="text-xs font-semibold uppercase tracking-wide text-slate-400">Last Result</h2>
            <div class="mt-3 space-y-1.5">
              <div class="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 dark:bg-emerald-950/20">
                <span class="text-xs font-medium text-emerald-700 dark:text-emerald-400">Created</span>
                <span class="font-bold text-emerald-700 dark:text-emerald-400">{{ bulkResults.created?.length || 0 }}</span>
              </div>
              <div v-if="bulkResults.skipped?.length" class="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 dark:bg-amber-950/20">
                <span class="text-xs font-medium text-amber-700 dark:text-amber-400">Skipped</span>
                <span class="font-bold text-amber-700 dark:text-amber-400">{{ bulkResults.skipped.length }}</span>
              </div>
              <div v-if="bulkResults.errors?.length" class="flex items-center justify-between rounded-lg bg-red-50 px-3 py-2 dark:bg-red-950/20">
                <span class="text-xs font-medium text-red-700 dark:text-red-400">Errors</span>
                <span class="font-bold text-red-700 dark:text-red-400">{{ bulkResults.errors.length }}</span>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <!-- New Cycle Modal -->
      <Teleport to="body">
        <div
          v-if="showCycleModal"
          class="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          @click.self="showCycleModal = false"
        >
          <div class="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
            <div class="flex items-start justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-800">
              <div>
                <h2 class="text-base font-bold text-slate-900 dark:text-white">New PDR Cycle</h2>
                <p class="mt-0.5 text-sm text-slate-500">Create a reusable cycle for future PDRs.</p>
              </div>
              <button
                @click="showCycleModal = false"
                class="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X class="h-5 w-5" />
              </button>
            </div>

            <div class="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
              <FormInfoNote guide="pdrCycle" />
              <div>
                <label class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Cycle name <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="cycleForm.name"
                  type="text"
                  placeholder="e.g., 2026 Annual Review"
                  class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Description</label>
                <textarea
                  v-model="cycleForm.description"
                  rows="2"
                  placeholder="Optional description…"
                  class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div class="grid gap-3 sm:grid-cols-2">
                <div>
                  <label class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Start date</label>
                  <input
                    v-model="cycleForm.startDate"
                    type="datetime-local"
                    class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">End date</label>
                  <input
                    v-model="cycleForm.endDate"
                    type="datetime-local"
                    class="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>

            <div class="flex justify-end gap-2 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
              <button
                @click="showCycleModal = false"
                class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                @click="createCycle"
                :disabled="cycleSaving || !cycleForm.name.trim()"
                class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {{ cycleSaving ? 'Creating…' : 'Create Cycle' }}
              </button>
            </div>
          </div>
        </div>
      </Teleport>

    </div>
  </component>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import Swal from 'sweetalert2'
import { Calendar, CheckCircle, ChevronLeft, Clock, Plus, Search, Users, X } from 'lucide-vue-next'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import { usePdrStore } from '../../stores/pdrStore'
import api from '../../utils/axios'
import type { PdrPhaseDeadlines } from '../../types/pdrTypes'

type EmployeeOption = {
  id: string
  employeeId?: string | null
  firstName: string
  lastName: string
  email?: string | null
  officialEmail?: string | null
  department?: string | null
  departmentId?: string | null
  departmentEntity?: { id?: string; name?: string } | null
  companyMemberships?: Array<{ companyId: string }>
}

type CompanyOption = { id: string; name: string; isDefault: boolean; isActive: boolean }

type DeadlineKey = keyof PdrPhaseDeadlines

const router = useRouter()
const pdrStore = usePdrStore()

const loading = ref(false)
const cycleSaving = ref(false)
const employees = ref<EmployeeOption[]>([])
const departments = ref<any[]>([])
const companies = ref<CompanyOption[]>([])
const selectedCompanyId = ref('')
const selectedEmployeeIds = ref<string[]>([])
const selectedCycleId = ref(0)
const employeeSearch = ref('')
const departmentFilter = ref('')
const bulkResults = ref<any>(null)
const showCycleModal = ref(false)

const cycleForm = reactive({
  name: '',
  description: '',
  startDate: '',
  endDate: '',
})

const deadlineStages: { key: DeadlineKey; title: string; description: string }[] = [
  {
    key: 'employeeAccess',
    title: 'Employee filling',
    description: 'Employee can open and complete self-assessment until this deadline.',
  },
  {
    key: 'hrEmployeeApproval',
    title: 'HR review of employee section',
    description: 'HR approval or revert window after employee submission.',
  },
  {
    key: 'managerAccess',
    title: 'Manager filling',
    description: 'Assigned line manager can complete the employee assessment.',
  },
  {
    key: 'hrManagerApproval',
    title: 'HR review of manager section',
    description: 'HR approval or revert window after manager submission.',
  },
  {
    key: 'directorReview',
    title: 'Managing Partner review',
    description: 'Assigned managing partner can add final review.',
  },
  {
    key: 'employeeAcknowledgement',
    title: 'Employee acknowledgement',
    description: 'Employee acknowledges after manager or managing partner review.',
  },
]

const phaseDeadlines = reactive<PdrPhaseDeadlines>({
  employeeAccess: { noRestriction: true, deadline: '' },
  hrEmployeeApproval: { noRestriction: true, deadline: '' },
  managerAccess: { noRestriction: true, deadline: '' },
  hrManagerApproval: { noRestriction: true, deadline: '' },
  directorReview: { noRestriction: true, deadline: '' },
  employeeAcknowledgement: { noRestriction: true, deadline: '' },
})

const cycles = computed(() => pdrStore.cycles.filter((cycle) => cycle.id > 0))
const selectedCycle = computed(() => cycles.value.find((cycle) => cycle.id === selectedCycleId.value))
const companyDepartments = computed(() =>
  departments.value.filter((department) =>
    department.companyAssignments?.some(
      (assignment: any) => assignment.companyId === selectedCompanyId.value,
    ),
  ),
)

const filteredEmployees = computed(() => {
  const query = employeeSearch.value.trim().toLowerCase()
  return employees.value.filter((employee) => {
    const departmentId = employee.departmentId || employee.departmentEntity?.id || ''
    const matchesCompany = employee.companyMemberships?.some(
      (membership) => membership.companyId === selectedCompanyId.value,
    )
    const matchesDepartment = !departmentFilter.value || departmentId === departmentFilter.value
    const haystack = [
      employee.firstName,
      employee.lastName,
      employee.employeeId,
      employee.officialEmail,
      employee.email,
      employee.departmentEntity?.name,
      employee.department,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return Boolean(selectedCompanyId.value && matchesCompany && matchesDepartment && (!query || haystack.includes(query)))
  })
})

const selectedEmployees = computed(() =>
  selectedEmployeeIds.value
    .map((id) => employees.value.find((employee) => employee.id === id))
    .filter(Boolean) as EmployeeOption[],
)

const restrictedStageCount = computed(
  () => deadlineStages.filter((stage) => !phaseDeadlines[stage.key].noRestriction).length,
)

const isFormValid = computed(() => {
  if (!selectedCycle.value) return false
  if (!selectedCompanyId.value) return false
  if (selectedEmployeeIds.value.length === 0) return false
  if (Object.keys(deadlineErrors.value).length > 0) return false
  return deadlineStages.every((stage) => {
    const config = phaseDeadlines[stage.key]
    return config.noRestriction || Boolean(config.deadline)
  })
})

const submitLabel = computed(() =>
  selectedEmployeeIds.value.length === 1 ? 'Create 1 PDR' : `Create ${selectedEmployeeIds.value.length} PDRs`,
)

function initials(employee: EmployeeOption) {
  return `${employee.firstName?.[0] || ''}${employee.lastName?.[0] || ''}`.toUpperCase() || 'U'
}

const AVATAR_COLORS = [
  'bg-indigo-500', 'bg-violet-500', 'bg-blue-500', 'bg-emerald-500',
  'bg-amber-500', 'bg-rose-500', 'bg-pink-500', 'bg-teal-500', 'bg-cyan-500', 'bg-orange-500',
]
function avatarColor(name: string): string {
  const code = (name || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return AVATAR_COLORS[code % AVATAR_COLORS.length]
}

const PHASE_COLORS: Record<string, { bg: string; text: string; ring: string }> = {
  employeeAccess:          { bg: 'bg-indigo-100 dark:bg-indigo-900/30',  text: 'text-indigo-700 dark:text-indigo-300',  ring: 'ring-indigo-200 dark:ring-indigo-700' },
  hrEmployeeApproval:      { bg: 'bg-violet-100 dark:bg-violet-900/30',  text: 'text-violet-700 dark:text-violet-300',  ring: 'ring-violet-200 dark:ring-violet-700' },
  managerAccess:           { bg: 'bg-blue-100 dark:bg-blue-900/30',      text: 'text-blue-700 dark:text-blue-300',      ring: 'ring-blue-200 dark:ring-blue-700' },
  hrManagerApproval:       { bg: 'bg-purple-100 dark:bg-purple-900/30',  text: 'text-purple-700 dark:text-purple-300',  ring: 'ring-purple-200 dark:ring-purple-700' },
  directorReview:          { bg: 'bg-amber-100 dark:bg-amber-900/30',    text: 'text-amber-700 dark:text-amber-300',    ring: 'ring-amber-200 dark:ring-amber-700' },
  employeeAcknowledgement: { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-300', ring: 'ring-emerald-200 dark:ring-emerald-700' },
}

function formatDateOnly(value?: string | null) {
  if (!value) return 'Not set'
  return new Date(value).toLocaleDateString()
}

function toIsoOrNull(value?: string | null) {
  if (!value) return null
  return new Date(value).toISOString()
}

const nowLocal = computed(() => {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
})

function getPhaseMin(stageIdx: number): string {
  for (let i = stageIdx - 1; i >= 0; i--) {
    const key = deadlineStages[i].key
    const config = phaseDeadlines[key]
    if (!config.noRestriction && config.deadline) return config.deadline
  }
  return nowLocal.value
}

const deadlineErrors = computed<Partial<Record<DeadlineKey, string>>>(() => {
  const now = new Date()
  const errors: Partial<Record<DeadlineKey, string>> = {}
  let prevDeadline: Date | null = null
  for (const stage of deadlineStages) {
    const config = phaseDeadlines[stage.key]
    if (config.noRestriction || !config.deadline) { prevDeadline = null; continue }
    const d = new Date(config.deadline)
    if (d < now) {
      errors[stage.key] = 'Deadline cannot be in the past'
    } else if (prevDeadline && d < prevDeadline) {
      errors[stage.key] = 'Must be after the previous restricted phase deadline'
    }
    prevDeadline = d
  }
  return errors
})

// When a phase deadline changes to a later date, reset any subsequent phases that are now out of order
function cascadeResetAfter(changedIdx: number) {
  const changedConfig = phaseDeadlines[deadlineStages[changedIdx].key]
  if (changedConfig.noRestriction || !changedConfig.deadline) return
  const changedDate = new Date(changedConfig.deadline)
  for (let j = changedIdx + 1; j < deadlineStages.length; j++) {
    const nextKey = deadlineStages[j].key
    const nextConfig = phaseDeadlines[nextKey]
    if (!nextConfig.noRestriction && nextConfig.deadline && new Date(nextConfig.deadline) < changedDate) {
      phaseDeadlines[nextKey].deadline = ''
    }
  }
}

deadlineStages.forEach((stage, idx) => {
  watch(() => phaseDeadlines[stage.key].deadline, () => cascadeResetAfter(idx))
  watch(() => phaseDeadlines[stage.key].noRestriction, (nowNoRestriction) => {
    // When a phase is unchecked (restriction enabled), cascade-reset subsequent phases
    if (!nowNoRestriction) cascadeResetAfter(idx)
  })
})

function buildPhaseDeadlines(): PdrPhaseDeadlines {
  return deadlineStages.reduce((acc, stage) => {
    const config = phaseDeadlines[stage.key]
    acc[stage.key] = {
      noRestriction: config.noRestriction,
      deadline: config.noRestriction ? null : toIsoOrNull(config.deadline),
    }
    return acc
  }, {} as PdrPhaseDeadlines)
}

function toggleEmployee(employeeId: string, checked: boolean) {
  if (checked && !selectedEmployeeIds.value.includes(employeeId)) {
    selectedEmployeeIds.value.push(employeeId)
  }
  if (!checked) {
    selectedEmployeeIds.value = selectedEmployeeIds.value.filter((id) => id !== employeeId)
  }
}

function selectVisibleEmployees() {
  const ids = new Set(selectedEmployeeIds.value)
  filteredEmployees.value.forEach((employee) => ids.add(employee.id))
  selectedEmployeeIds.value = Array.from(ids)
}

function clearSelectedEmployees() {
  selectedEmployeeIds.value = []
}

async function fetchEmployees() {
  const response = await api.get('/employees/has-system-access', {
    params: { limit: 1000, sortBy: 'firstName', sortOrder: 'asc' },
  })
  if (response.data.success) {
    employees.value = response.data.data.employees || []
  }
}

async function fetchDepartments() {
  const response = await api.get('/departments', {params: {limit: -1}})
  if (response.data.success) {
    departments.value = response.data.data?.departments || response.data.data || []
  }
}

async function fetchCompanies() {
  const response = await api.get('/companies', { params: { limit: -1, isActive: true } })
  if (response.data.success) {
    companies.value = response.data.data.companies || []
    selectedCompanyId.value = companies.value.find((company) => company.isDefault)?.id || ''
  }
}

async function createCycle() {
  cycleSaving.value = true
  try {
    const cycle = await pdrStore.createPdrCycle({
      name: cycleForm.name,
      description: cycleForm.description,
      startDate: cycleForm.startDate ? new Date(cycleForm.startDate).toISOString() : null,
      endDate: cycleForm.endDate ? new Date(cycleForm.endDate).toISOString() : null,
    })
    selectedCycleId.value = cycle.id
    showCycleModal.value = false
    cycleForm.name = ''
    cycleForm.description = ''
    cycleForm.startDate = ''
    cycleForm.endDate = ''
  } catch (err: any) {
    await Swal.fire({
      icon: 'error',
      title: 'Cycle not created',
      text: err.response?.data?.message || err.message || 'Failed to create PDR cycle.',
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    cycleSaving.value = false
  }
}

async function handleSubmit() {
  if (!isFormValid.value || !selectedCycle.value) return

  const result = await Swal.fire({
    icon: 'question',
    title: 'Create PDRs?',
    text: `Create PDRs for ${selectedEmployeeIds.value.length} selected employee(s) in ${selectedCycle.value.name}?`,
    showCancelButton: true,
    confirmButtonColor: '#4F46E5',
    cancelButtonColor: '#6B7280',
    confirmButtonText: 'Create',
  })

  if (!result.isConfirmed) return

  loading.value = true
  bulkResults.value = null
  try {
    const created = await pdrStore.createBulkPdrs({
      companyId: selectedCompanyId.value,
      pdrCycle: selectedCycle.value.name,
      pdrCycleId: selectedCycle.value.id,
      userIds: selectedEmployeeIds.value,
      phaseDeadlines: buildPhaseDeadlines(),
    })

    bulkResults.value = created
    await Swal.fire({
      icon: 'success',
      title: 'PDRs created',
      html: `
        <p>Created: ${created.created?.length || 0}</p>
        ${created.skipped?.length ? `<p>Skipped: ${created.skipped.length}</p>` : ''}
        ${created.errors?.length ? `<p>Errors: ${created.errors.length}</p>` : ''}
      `,
      confirmButtonColor: '#4F46E5',
    })
    router.push('/employee-pdrs')
  } catch (err: any) {
    await Swal.fire({
      icon: 'error',
      title: 'PDR creation failed',
      text: err.response?.data?.message || err.message || 'Failed to create PDRs.',
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await Promise.all([pdrStore.fetchPdrCycles(), fetchEmployees(), fetchDepartments(), fetchCompanies()])
  if (!selectedCycleId.value && cycles.value.length > 0) {
    selectedCycleId.value = cycles.value[0].id
  }
})

watch(selectedCompanyId, () => {
  selectedEmployeeIds.value = []
  departmentFilter.value = ''
})
</script>
