<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto animate-fade-in"
      @click.self="emit('close')"
    >
      <div
        class="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[92vh] my-auto"
        @keydown.esc="emit('close')"
      >
        <!-- Modal Header -->
        <div
          class="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-zinc-800/80 bg-slate-50/70 dark:bg-zinc-900/90"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold shadow-inner"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </div>
            <div>
              <h2 class="text-base font-bold text-slate-800 dark:text-zinc-100">
                Reset Employee Leave Balances
              </h2>
              <p class="text-xs text-slate-500 dark:text-zinc-400">
                Reset balances overall company-wide, per department, or per individual employee
              </p>
            </div>
          </div>

          <button
            @click="emit('close')"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            title="Close modal"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Modal Body (Scrollable) -->
        <div class="px-6 py-4 overflow-y-auto space-y-5 text-xs text-slate-700 dark:text-zinc-300">
          <!-- Step 1: Select Scope -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
              1. Select Reset Scope
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <!-- Scope: ALL -->
              <div
                @click="scope = 'ALL'"
                :class="
                  scope === 'ALL'
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 ring-2 ring-indigo-500/20 shadow-sm'
                    : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-800/40 hover:border-slate-300 dark:hover:border-zinc-700'
                "
                class="flex flex-col p-3 rounded-lg border cursor-pointer transition-all duration-150"
              >
                <div class="flex items-center justify-between mb-1.5">
                  <div class="flex items-center gap-2">
                    <span class="p-1 rounded bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                      </svg>
                    </span>
                    <span class="font-bold text-xs">Overall Company</span>
                  </div>
                  <input
                    type="radio"
                    name="scope"
                    value="ALL"
                    :checked="scope === 'ALL'"
                    class="accent-indigo-600"
                  />
                </div>
                <p class="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                  All active employees ({{ activeEmployees.length }})
                </p>
              </div>

              <!-- Scope: DEPARTMENTS -->
              <div
                @click="scope = 'DEPARTMENTS'"
                :class="
                  scope === 'DEPARTMENTS'
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 ring-2 ring-indigo-500/20 shadow-sm'
                    : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-800/40 hover:border-slate-300 dark:hover:border-zinc-700'
                "
                class="flex flex-col p-3 rounded-lg border cursor-pointer transition-all duration-150"
              >
                <div class="flex items-center justify-between mb-1.5">
                  <div class="flex items-center gap-2">
                    <span class="p-1 rounded bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </span>
                    <span class="font-bold text-xs">Per Department(s)</span>
                  </div>
                  <input
                    type="radio"
                    name="scope"
                    value="DEPARTMENTS"
                    :checked="scope === 'DEPARTMENTS'"
                    class="accent-indigo-600"
                  />
                </div>
                <p class="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                  Multi-select departments
                </p>
              </div>

              <!-- Scope: EMPLOYEES -->
              <div
                @click="scope = 'EMPLOYEES'"
                :class="
                  scope === 'EMPLOYEES'
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 ring-2 ring-indigo-500/20 shadow-sm'
                    : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-800/40 hover:border-slate-300 dark:hover:border-zinc-700'
                "
                class="flex flex-col p-3 rounded-lg border cursor-pointer transition-all duration-150"
              >
                <div class="flex items-center justify-between mb-1.5">
                  <div class="flex items-center gap-2">
                    <span class="p-1 rounded bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </span>
                    <span class="font-bold text-xs">Per Employee(s)</span>
                  </div>
                  <input
                    type="radio"
                    name="scope"
                    value="EMPLOYEES"
                    :checked="scope === 'EMPLOYEES'"
                    class="accent-indigo-600"
                  />
                </div>
                <p class="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                  Multi-select employees
                </p>
              </div>
            </div>
          </div>

          <!-- Section: Department Multi-Select (when scope is DEPARTMENTS) -->
          <div
            v-if="scope === 'DEPARTMENTS'"
            class="p-3.5 bg-slate-50/80 dark:bg-zinc-800/40 rounded-lg border border-slate-200 dark:border-zinc-800 space-y-3"
          >
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span class="font-bold text-slate-800 dark:text-zinc-200 text-xs">
                Select Departments ({{ selectedDepartmentIds.length }} selected):
              </span>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  @click="selectAllDepartments"
                  class="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Select All
                </button>
                <span class="text-slate-300 dark:text-zinc-600">•</span>
                <button
                  type="button"
                  @click="selectedDepartmentIds = []"
                  class="text-[11px] font-bold text-slate-500 hover:text-slate-700 dark:hover:text-zinc-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>

            <!-- Department Search -->
            <div class="relative">
              <input
                v-model="departmentSearch"
                type="text"
                placeholder="Search departments..."
                class="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <svg
                class="w-4 h-4 text-slate-400 absolute left-2.5 top-2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <!-- Department List -->
            <div class="max-h-48 overflow-y-auto space-y-1 pr-1 border border-slate-100 dark:border-zinc-800/60 rounded-md p-1.5 bg-white dark:bg-zinc-900/60">
              <div
                v-for="dept in filteredDepartments"
                :key="dept.id"
                @click="toggleDepartment(dept.id)"
                :class="
                  selectedDepartmentIds.includes(dept.id)
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-semibold'
                    : 'hover:bg-slate-50 dark:hover:bg-zinc-800/50 text-slate-700 dark:text-zinc-300'
                "
                class="flex items-center justify-between p-2 rounded cursor-pointer transition text-xs select-none"
              >
                <div class="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    :value="dept.id"
                    :checked="selectedDepartmentIds.includes(dept.id)"
                    @click.stop
                    @change="toggleDepartment(dept.id)"
                    class="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>{{ dept.name }}</span>
                </div>
                <span class="text-[11px] text-slate-400 dark:text-zinc-500">
                  {{ getDepartmentEmployeeCount(dept.id) }} employees
                </span>
              </div>
              <div
                v-if="filteredDepartments.length === 0"
                class="text-center py-4 text-xs text-slate-400 dark:text-zinc-500"
              >
                No departments match "{{ departmentSearch }}"
              </div>
            </div>
          </div>

          <!-- Section: Employee Multi-Select (when scope is EMPLOYEES) -->
          <div
            v-if="scope === 'EMPLOYEES'"
            class="p-3.5 bg-slate-50/80 dark:bg-zinc-800/40 rounded-lg border border-slate-200 dark:border-zinc-800 space-y-3"
          >
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span class="font-bold text-slate-800 dark:text-zinc-200 text-xs">
                Select Employees ({{ selectedUserIds.length }} selected):
              </span>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  @click="selectAllFilteredEmployees"
                  class="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Select All Filtered
                </button>
                <span class="text-slate-300 dark:text-zinc-600">•</span>
                <button
                  type="button"
                  @click="selectedUserIds = []"
                  class="text-[11px] font-bold text-slate-500 hover:text-slate-700 dark:hover:text-zinc-300 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>

            <!-- Employee Search -->
            <div class="relative">
              <input
                v-model="employeeSearch"
                type="text"
                placeholder="Search employee by name, ID, or department..."
                class="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <svg
                class="w-4 h-4 text-slate-400 absolute left-2.5 top-2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <!-- Employee List -->
            <div class="max-h-56 overflow-y-auto space-y-1 pr-1 border border-slate-100 dark:border-zinc-800/60 rounded-md p-1.5 bg-white dark:bg-zinc-900/60">
              <div
                v-for="emp in filteredEmployees"
                :key="emp.id"
                @click="toggleEmployee(emp.id)"
                :class="
                  selectedUserIds.includes(emp.id)
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-semibold'
                    : 'hover:bg-slate-50 dark:hover:bg-zinc-800/50 text-slate-700 dark:text-zinc-300'
                "
                class="flex items-center justify-between p-2 rounded cursor-pointer transition text-xs select-none"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    :value="emp.id"
                    :checked="selectedUserIds.includes(emp.id)"
                    @click.stop
                    @change="toggleEmployee(emp.id)"
                    class="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <div
                    class="w-6 h-6 rounded-full bg-slate-200 dark:bg-zinc-700 text-slate-700 dark:text-zinc-200 font-bold flex items-center justify-center text-[10px] shrink-0"
                  >
                    {{ (emp.firstName || '').charAt(0) }}{{ (emp.lastName || '').charAt(0) }}
                  </div>
                  <div class="truncate">
                    <span class="font-bold">{{ emp.firstName }} {{ emp.lastName }}</span>
                    <span class="text-slate-400 dark:text-zinc-500 ml-1.5 text-[11px]">
                      ({{ emp.employeeId || 'No ID' }})
                    </span>
                  </div>
                </div>
                <span
                  class="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 truncate max-w-[140px]"
                >
                  {{ emp.departmentEntity?.name || emp.department || 'Unassigned' }}
                </span>
              </div>
              <div
                v-if="filteredEmployees.length === 0"
                class="text-center py-4 text-xs text-slate-400 dark:text-zinc-500"
              >
                No employees match "{{ employeeSearch }}"
              </div>
            </div>
          </div>

          <!-- Step 2: Select Reset Mode & Values -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
              2. Choose Reset Mode
            </label>
            <div class="space-y-2">
              <!-- Mode: Policy Default -->
              <label
                @click="resetMode = 'POLICY_DEFAULT'"
                :class="
                  resetMode === 'POLICY_DEFAULT'
                    ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20'
                    : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-800/40'
                "
                class="flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition"
              >
                <input
                  type="radio"
                  name="resetMode"
                  value="POLICY_DEFAULT"
                  :checked="resetMode === 'POLICY_DEFAULT'"
                  class="mt-0.5 accent-indigo-600"
                />
                <div>
                  <div class="font-bold text-xs text-slate-800 dark:text-zinc-100">
                    Reset to Assigned Leave Policy Defaults (Recommended)
                  </div>
                  <p class="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                    Resets each employee's balances to their assigned leave policy entitlement (Standard Policy: Annual: 21, Sick: 10, Casual: 5).
                  </p>
                </div>
              </label>

              <!-- Mode: Custom Balance Allocation -->
              <label
                @click="resetMode = 'CUSTOM'"
                :class="
                  resetMode === 'CUSTOM'
                    ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20'
                    : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-800/40'
                "
                class="flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition"
              >
                <input
                  type="radio"
                  name="resetMode"
                  value="CUSTOM"
                  :checked="resetMode === 'CUSTOM'"
                  class="mt-0.5 accent-indigo-600"
                />
                <div class="flex-1">
                  <div class="font-bold text-xs text-slate-800 dark:text-zinc-100">
                    Set Custom Leave Quotas
                  </div>
                  <p class="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                    Specify custom numeric balances to assign directly across all targeted employees.
                  </p>

                  <!-- Custom Balance Inputs (shown if CUSTOM is active) -->
                  <div v-if="resetMode === 'CUSTOM'" class="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-slate-200/60 dark:border-zinc-700/60">
                    <div>
                      <label class="block text-[11px] font-bold text-blue-600 dark:text-blue-400 mb-1">
                        Annual Leaves
                      </label>
                      <input
                        v-model.number="customLeaves.annualLeaves"
                        type="number"
                        min="0"
                        max="365"
                        class="w-full px-2.5 py-1 text-xs rounded border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white font-bold"
                      />
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mb-1">
                        Sick Leaves
                      </label>
                      <input
                        v-model.number="customLeaves.sickLeaves"
                        type="number"
                        min="0"
                        max="365"
                        class="w-full px-2.5 py-1 text-xs rounded border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white font-bold"
                      />
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold text-amber-600 dark:text-amber-400 mb-1">
                        Casual Leaves
                      </label>
                      <input
                        v-model.number="customLeaves.casualLeaves"
                        type="number"
                        min="0"
                        max="365"
                        class="w-full px-2.5 py-1 text-xs rounded border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white font-bold"
                      />
                    </div>
                  </div>
                </div>
              </label>
            </div>
          </div>

          <!-- Impact Summary Banner -->
          <div
            class="p-3 rounded-lg border flex items-center justify-between gap-3"
            :class="
              targetEmployeeCount > 0
                ? 'bg-blue-50/70 border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/50 text-blue-800 dark:text-blue-300'
                : 'bg-amber-50/70 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/50 text-amber-800 dark:text-amber-300'
            "
          >
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span class="text-xs font-semibold">
                Impact:
                <strong>{{ targetEmployeeCount }} employee{{ targetEmployeeCount === 1 ? '' : 's' }}</strong>
                will have their leave balances reset to
                <span v-if="resetMode === 'POLICY_DEFAULT'">their assigned policy defaults.</span>
                <span v-else>
                  Annual: <strong>{{ customLeaves.annualLeaves }}</strong>, Sick: <strong>{{ customLeaves.sickLeaves }}</strong>, Casual: <strong>{{ customLeaves.casualLeaves }}</strong>.
                </span>
              </span>
            </div>
            <span
              v-if="targetEmployeeCount === 0"
              class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-200 shrink-0"
            >
              Selection Required
            </span>
          </div>
        </div>

        <!-- Modal Footer -->
        <div
          class="flex items-center justify-end gap-2 px-6 py-3.5 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/90"
        >
          <button
            type="button"
            @click="emit('close')"
            :disabled="isSubmitting"
            class="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-bold transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            @click="handleResetConfirmation"
            :disabled="isSubmitting || targetEmployeeCount === 0"
            class="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <svg
              v-if="isSubmitting"
              class="w-3.5 h-3.5 animate-spin"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>{{ isSubmitting ? 'Resetting Balances...' : 'Reset Leaves Now' }}</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Swal from 'sweetalert2'
import api from '@/utils/axios'
import { EmployeeService } from '@/services/employeeService'

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'success'): void
}>()

// State
const scope = ref<'ALL' | 'DEPARTMENTS' | 'EMPLOYEES'>('ALL')
const resetMode = ref<'POLICY_DEFAULT' | 'CUSTOM'>('POLICY_DEFAULT')
const customLeaves = ref({
  annualLeaves: 21,
  sickLeaves: 10,
  casualLeaves: 5,
})

const isSubmitting = ref(false)
const isLoadingData = ref(false)

// Lists
const departments = ref<any[]>([])
const employees = ref<any[]>([])

// Multi-select state
const selectedDepartmentIds = ref<string[]>([])
const selectedUserIds = ref<string[]>([])

// Searches
const departmentSearch = ref('')
const employeeSearch = ref('')

// Computed filters
const activeEmployees = computed(() => {
  return employees.value.filter((e) => e.isActive !== false && e.status !== 'INACTIVE')
})

const filteredDepartments = computed(() => {
  const query = departmentSearch.value.trim().toLowerCase()
  if (!query) return departments.value
  return departments.value.filter(
    (d) =>
      d.name?.toLowerCase().includes(query) ||
      d.description?.toLowerCase().includes(query)
  )
})

const filteredEmployees = computed(() => {
  const query = employeeSearch.value.trim().toLowerCase()
  if (!query) return activeEmployees.value
  return activeEmployees.value.filter((emp) => {
    const fullName = `${emp.firstName || ''} ${emp.lastName || ''}`.toLowerCase()
    const empId = (emp.employeeId || '').toLowerCase()
    const dept = (emp.departmentEntity?.name || emp.department || '').toLowerCase()
    return fullName.includes(query) || empId.includes(query) || dept.includes(query)
  })
})

const getDepartmentEmployeeCount = (deptId: string) => {
  return activeEmployees.value.filter(
    (e) => e.departmentId === deptId || e.departmentEntity?.id === deptId
  ).length
}

// Compute total number of affected employees based on active selection
const targetEmployeeCount = computed(() => {
  if (scope.value === 'ALL') {
    return activeEmployees.value.length
  }
  if (scope.value === 'DEPARTMENTS') {
    if (selectedDepartmentIds.value.length === 0) return 0
    return activeEmployees.value.filter((e) =>
      selectedDepartmentIds.value.includes(e.departmentId) ||
      selectedDepartmentIds.value.includes(e.departmentEntity?.id) ||
      selectedDepartmentIds.value.includes(e.department)
    ).length
  }
  if (scope.value === 'EMPLOYEES') {
    return selectedUserIds.value.length
  }
  return 0
})

// Toggle selection helpers
const toggleDepartment = (deptId: string) => {
  const idx = selectedDepartmentIds.value.indexOf(deptId)
  if (idx > -1) {
    selectedDepartmentIds.value.splice(idx, 1)
  } else {
    selectedDepartmentIds.value.push(deptId)
  }
}

const selectAllDepartments = () => {
  selectedDepartmentIds.value = departments.value.map((d) => d.id)
}

const toggleEmployee = (empId: string) => {
  const idx = selectedUserIds.value.indexOf(empId)
  if (idx > -1) {
    selectedUserIds.value.splice(idx, 1)
  } else {
    selectedUserIds.value.push(empId)
  }
}

const selectAllFilteredEmployees = () => {
  const filteredIds = filteredEmployees.value.map((e) => e.id)
  const combined = new Set([...selectedUserIds.value, ...filteredIds])
  selectedUserIds.value = Array.from(combined)
}

// Fetch departments and employees on mount
const loadMetadata = async () => {
  isLoadingData.value = true
  try {
    const [deptRes, empRes] = await Promise.all([
      api.get('/departments?limit=200'),
      api.get('/employees?limit=1000'),
    ])

    if (deptRes.data?.data?.departments) {
      departments.value = deptRes.data.data.departments
    } else if (Array.isArray(deptRes.data?.data)) {
      departments.value = deptRes.data.data
    }

    if (empRes.data?.data?.employees) {
      employees.value = empRes.data.data.employees
    } else if (Array.isArray(empRes.data?.data)) {
      employees.value = empRes.data.data
    }
  } catch (error) {
    console.error('Failed to load departments/employees for leave reset modal:', error)
  } finally {
    isLoadingData.value = false
  }
}

// Confirmation and submission
const handleResetConfirmation = async () => {
  if (targetEmployeeCount.value === 0) {
    Swal.fire({
      icon: 'warning',
      title: 'No Employees Selected',
      text: 'Please select at least one department or employee to reset.',
    })
    return
  }

  const scopeLabel =
    scope.value === 'ALL'
      ? 'ALL active employees company-wide'
      : scope.value === 'DEPARTMENTS'
      ? `${selectedDepartmentIds.value.length} selected department(s)`
      : `${selectedUserIds.value.length} selected employee(s)`

  const modeLabel =
    resetMode.value === 'POLICY_DEFAULT'
      ? 'assigned policy defaults (Standard: 21 Annual, 10 Sick, 5 Casual)'
      : `custom allocation (Annual: ${customLeaves.value.annualLeaves}, Sick: ${customLeaves.value.sickLeaves}, Casual: ${customLeaves.value.casualLeaves})`

  const confirmResult = await Swal.fire({
    title: 'Confirm Leave Reset',
    html: `
      <div class="text-left text-sm space-y-2">
        <p>Are you sure you want to reset leave balances?</p>
        <div class="p-3 bg-slate-50 dark:bg-zinc-800 rounded border border-slate-200 dark:border-zinc-700 space-y-1">
          <div>• <strong>Target Scope:</strong> ${scopeLabel}</div>
          <div>• <strong>Employees Affected:</strong> ${targetEmployeeCount.value}</div>
          <div>• <strong>Balance Mode:</strong> ${modeLabel}</div>
        </div>
        <p class="text-xs text-rose-600 font-semibold mt-2">
          ⚠️ This action will overwrite the current remaining leave balance for these employees.
        </p>
      </div>
    `,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#4f46e5',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'Yes, Reset Balances',
    cancelButtonText: 'Cancel',
  })

  if (!confirmResult.isConfirmed) return

  isSubmitting.value = true
  try {
    const payload: any = {
      scope: scope.value,
      resetMode: resetMode.value,
    }

    if (scope.value === 'DEPARTMENTS') {
      payload.departmentIds = selectedDepartmentIds.value
    } else if (scope.value === 'EMPLOYEES') {
      payload.userIds = selectedUserIds.value
    }

    if (resetMode.value === 'CUSTOM') {
      payload.customLeaves = {
        annualLeaves: customLeaves.value.annualLeaves,
        sickLeaves: customLeaves.value.sickLeaves,
        casualLeaves: customLeaves.value.casualLeaves,
      }
    }

    const response = await EmployeeService.resetEmployeeLeaves(payload)

    await Swal.fire({
      icon: 'success',
      title: 'Leaves Reset Successfully',
      text: response.message || `Leave balances were reset for ${response.data?.count || targetEmployeeCount.value} employees.`,
      confirmButtonColor: '#4f46e5',
    })

    emit('success')
    emit('close')
  } catch (error: any) {
    console.error('Leave reset error:', error)
    Swal.fire({
      icon: 'error',
      title: 'Failed to Reset Leaves',
      text: error.response?.data?.message || error.message || 'An error occurred while resetting leaves.',
    })
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
  loadMetadata()
})
</script>
