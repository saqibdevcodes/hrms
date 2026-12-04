<template>
  <div ref="rootEl" class="relative w-full">
    <!-- Selected Employee Pill View (When an employee is explicitly selected) -->
    <div
      v-if="selectedEmployee"
      class="flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-2 dark:border-indigo-800/80 dark:bg-indigo-950/40 transition-all duration-200 shadow-xs"
    >
      <div class="flex items-center gap-2.5 min-w-0 flex-1">
        <!-- Avatar -->
        <div class="relative shrink-0">
          <img
            v-if="getAvatarUrl(selectedEmployee.profilePicture)"
            :src="getAvatarUrl(selectedEmployee.profilePicture)"
            :alt="getFullName(selectedEmployee)"
            class="h-8 w-8 rounded-full object-cover ring-2 ring-indigo-400 dark:ring-indigo-600"
            @error="onAvatarError"
          />
          <div
            v-else
            class="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs"
            :style="{ background: getAvatarGradient(getFullName(selectedEmployee)) }"
          >
            {{ getInitials(getFullName(selectedEmployee)) }}
          </div>
          <span
            class="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900"
          />
        </div>

        <!-- Name and Badges -->
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="truncate text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {{ getFullName(selectedEmployee) }}
            </span>
            <span
              v-if="selectedEmployee.employeeId"
              class="inline-flex items-center rounded-md bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300"
            >
              #{{ selectedEmployee.employeeId }}
            </span>
          </div>
          <p class="truncate text-[11px] text-slate-500 dark:text-slate-400">
            {{ getEmployeeRoleDepartment(selectedEmployee) }}
            <span v-if="selectedEmployee.email" class="text-slate-400 dark:text-slate-500">
              • {{ selectedEmployee.email }}
            </span>
          </p>
        </div>
      </div>

      <!-- Clear / Deselect Button -->
      <button
        type="button"
        @click="clearSelection"
        class="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-red-500 dark:hover:bg-slate-800 dark:hover:text-red-400 transition"
        title="Remove employee filter"
      >
        <X class="h-4 w-4" />
      </button>
    </div>

    <!-- Free-form Typing Search Input -->
    <div
      v-else
      class="group relative flex w-full items-center rounded-lg border bg-white transition-all duration-200 dark:bg-slate-900"
      :class="[
        disabled
          ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60 dark:border-slate-800 dark:bg-slate-950'
          : isOpen
            ? 'border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400'
            : 'border-slate-300 hover:border-indigo-400 dark:border-slate-700 dark:hover:border-indigo-500',
      ]"
    >
      <!-- Search Icon -->
      <div
        class="pointer-events-none absolute left-3 flex items-center text-slate-400 transition-colors group-focus-within:text-indigo-500"
      >
        <Search class="h-4 w-4" />
      </div>

      <!-- Input Field -->
      <input
        ref="inputEl"
        v-model="searchQuery"
        type="text"
        :placeholder="placeholder"
        :disabled="disabled"
        @focus="handleFocus"
        @input="handleInput"
        @keydown="handleKeydown"
        class="w-full bg-transparent py-2 pl-9 pr-20 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
      />

      <!-- Right Action Items -->
      <div class="absolute right-2.5 flex items-center gap-1.5">
        <!-- Loading Spinner -->
        <span v-if="isLoading" class="animate-spin text-indigo-500">
          <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </span>

        <!-- Clear Button -->
        <button
          v-if="searchQuery"
          type="button"
          @click="clearInput"
          class="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-red-500 dark:hover:bg-slate-800 dark:hover:text-red-400 transition"
          title="Clear search"
        >
          <X class="h-3.5 w-3.5" />
        </button>

        <!-- Dropdown toggle chevron -->
        <button
          type="button"
          @click="toggleDropdown"
          class="rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition"
          title="Toggle employee suggestions"
        >
          <ChevronDown
            class="h-3.5 w-3.5 transition-transform duration-200"
            :class="isOpen ? 'rotate-180 text-indigo-500 dark:text-indigo-400' : ''"
          />
        </button>
      </div>
    </div>

    <!-- Teleported Suggestions Dropdown -->
    <teleport to="body">
      <transition
        enter-active-class="transition duration-150 ease-out"
        enter-from-class="scale-95 opacity-0"
        enter-to-class="scale-100 opacity-100"
        leave-active-class="transition duration-100 ease-in"
        leave-from-class="scale-100 opacity-100"
        leave-to-class="scale-95 opacity-0"
      >
        <div
          v-if="isOpen"
          ref="panelEl"
          class="fixed z-[999999] flex flex-col rounded-2xl border border-slate-200/90 bg-white/95 shadow-2xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 select-none overflow-hidden"
          :style="panelStyle"
          @click.stop
        >
          <!-- Suggestions Header -->
          <div
            class="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5 dark:border-slate-800 shrink-0 bg-slate-50/50 dark:bg-slate-900/50"
          >
            <div class="flex items-center gap-1.5">
              <Users class="h-3.5 w-3.5 text-indigo-500" />
              <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {{ searchQuery ? `Employees matching "${searchQuery}"` : 'Suggested Employees' }}
              </span>
            </div>
            <span
              v-if="filteredEmployees.length"
              class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {{ filteredEmployees.length }} {{ filteredEmployees.length === 1 ? 'employee' : 'employees' }}
            </span>
          </div>

          <!-- Suggestions List Body -->
          <div class="flex-1 overflow-y-auto p-1.5 custom-scrollbar min-h-0" role="listbox">
            <!-- Loading State -->
            <div
              v-if="isLoading && !employees.length"
              class="flex flex-col items-center justify-center py-6 text-slate-400"
            >
              <svg class="h-5 w-5 animate-spin text-indigo-500 mb-2" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <p class="text-xs">Loading employees...</p>
            </div>

            <!-- Empty State -->
            <div
              v-else-if="!filteredEmployees.length"
              class="flex flex-col items-center justify-center px-4 py-6 text-center text-slate-400"
            >
              <UserX class="h-8 w-8 text-slate-300 dark:text-slate-600 mb-2" />
              <p class="text-xs font-semibold text-slate-700 dark:text-slate-300">
                No matching employees found
              </p>
              <p class="text-[11px] text-slate-400 mt-1 max-w-[220px]">
                You can still search by "<span class="font-bold text-slate-600 dark:text-slate-300">{{ searchQuery }}</span>" as custom text.
              </p>
            </div>

            <!-- Employee Items -->
            <div
              v-for="(emp, index) in filteredEmployees"
              :key="emp.id"
              role="option"
              :aria-selected="activeIndex === index"
              @click="selectEmployee(emp)"
              @mouseenter="activeIndex = index"
              class="group/item flex items-center justify-between gap-3 rounded-xl p-2.5 transition-colors duration-150 cursor-pointer"
              :class="[
                activeIndex === index
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 ring-1 ring-indigo-200 dark:ring-indigo-800'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/60',
              ]"
            >
              <div class="flex items-center gap-3 min-w-0 flex-1">
                <!-- Avatar -->
                <div class="relative shrink-0">
                  <img
                    v-if="getAvatarUrl(emp.profilePicture)"
                    :src="getAvatarUrl(emp.profilePicture)"
                    :alt="getFullName(emp)"
                    class="h-9 w-9 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                    @error="onAvatarError"
                  />
                  <div
                    v-else
                    class="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs"
                    :style="{ background: getAvatarGradient(getFullName(emp)) }"
                  >
                    {{ getInitials(getFullName(emp)) }}
                  </div>
                  <span
                    class="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900"
                  />
                </div>

                <!-- Info -->
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2">
                    <span
                      class="truncate text-xs sm:text-sm font-bold"
                      :class="activeIndex === index ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'"
                    >
                      {{ getFullName(emp) }}
                    </span>
                    <span
                      v-if="emp.employeeId"
                      class="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      #{{ emp.employeeId }}
                    </span>
                  </div>

                  <p class="truncate text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {{ getEmployeeRoleDepartment(emp) }}
                  </p>

                  <p v-if="emp.email" class="truncate text-[10px] text-slate-400 dark:text-slate-500">
                    {{ emp.email }}
                  </p>
                </div>
              </div>

              <!-- Selection Indicator -->
              <span
                class="shrink-0 text-indigo-500 opacity-0 group-hover/item:opacity-100 transition-opacity"
                :class="activeIndex === index ? 'opacity-100' : ''"
              >
                <Check class="h-4 w-4" />
              </span>
            </div>
          </div>

          <!-- Dropdown Footer Shortcuts -->
          <div
            class="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-3 py-2 text-[10px] text-slate-400 dark:border-slate-800 dark:bg-slate-900/50 shrink-0"
          >
            <span>↑↓ to navigate • ↵ to select</span>
            <button
              type="button"
              @click="isOpen = false"
              class="font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            >
              Dismiss (Esc)
            </button>
          </div>
        </div>
      </transition>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { Search, Users, UserX, X, Check, ChevronDown } from 'lucide-vue-next'
import api from '@/utils/axios'
import { computeDropdownPlacement } from '@/utils/dropdownPosition'

interface EmployeeOption {
  id: string
  firstName?: string
  lastName?: string
  name?: string
  fullName?: string
  employeeId?: string
  email?: string
  position?: string
  department?: any
  departmentEntity?: any
  designation?: any
  profilePicture?: string
  companyMemberships?: any[]
  [key: string]: any
}

interface Props {
  modelValue?: string
  companyId?: string
  placeholder?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  companyId: '',
  placeholder: 'Search name, email, employee ID...',
  disabled: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'select', employee: EmployeeOption): void
  (e: 'clear'): void
}>()

const rootEl = ref<HTMLElement | null>(null)
const panelEl = ref<HTMLElement | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)

const isOpen = ref(false)
const isLoading = ref(false)
const activeIndex = ref(0)
const panelStyle = ref<Record<string, string>>({})

const searchQuery = ref(props.modelValue || '')
const selectedEmployee = ref<EmployeeOption | null>(null)
const employees = ref<EmployeeOption[]>([])

// Synchronize modelValue from parent
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal !== searchQuery.value && !selectedEmployee.value) {
      searchQuery.value = newVal || ''
    }
    if (!newVal) {
      selectedEmployee.value = null
    }
  },
)

// When company changes, filter or reload
watch(
  () => props.companyId,
  () => {
    // If selected employee doesn't belong to newly selected company, clear
    if (selectedEmployee.value && props.companyId) {
      const matchCompany = selectedEmployee.value.companyMemberships?.some(
        (m: any) => m.companyId === props.companyId,
      )
      if (!matchCompany) {
        clearSelection()
      }
    }
  },
)

const getFullName = (emp: EmployeeOption): string => {
  if (emp.fullName) return emp.fullName
  const f = emp.firstName || ''
  const l = emp.lastName || ''
  const full = `${f} ${l}`.trim()
  return full || emp.name || emp.email || 'Employee'
}

const getEmployeeRoleDepartment = (emp: EmployeeOption): string => {
  const deptName =
    emp.departmentEntity?.name ||
    emp.department?.name ||
    (typeof emp.department === 'string' ? emp.department : '') ||
    ''
  const roleName = emp.designation?.title || emp.position || ''

  if (roleName && deptName) return `${roleName} • ${deptName}`
  return roleName || deptName || 'Team Member'
}

const getAvatarUrl = (profilePicture?: string): string => {
  if (!profilePicture) return ''
  if (profilePicture.startsWith('http://') || profilePicture.startsWith('https://')) {
    return profilePicture
  }
  const baseUrl = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:3000'
  return `${baseUrl}${profilePicture}`
}

const onAvatarError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.style.display = 'none'
}

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/)
  if (!parts.length || !parts[0]) return 'EM'
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

// Generate pleasing pastel avatar gradient based on name hash
const getAvatarGradient = (name: string): string => {
  const gradients = [
    'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
    'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
    'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
    'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return gradients[Math.abs(hash) % gradients.length]
}

// Filtered suggestions based on search query and companyId
const filteredEmployees = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  const cId = props.companyId

  let list = employees.value

  // Company filter if specified
  if (cId) {
    list = list.filter((emp) =>
      emp.companyMemberships?.some((m: any) => m.companyId === cId),
    )
  }

  if (!q) {
    return list.slice(0, 15)
  }

  return list
    .filter((emp) => {
      const fn = (emp.firstName || '').toLowerCase()
      const ln = (emp.lastName || '').toLowerCase()
      const full = getFullName(emp).toLowerCase()
      const empId = (emp.employeeId || '').toLowerCase()
      const email = (emp.email || '').toLowerCase()
      const dept = getEmployeeRoleDepartment(emp).toLowerCase()

      return (
        full.includes(q) ||
        fn.includes(q) ||
        ln.includes(q) ||
        empId.includes(q) ||
        email.includes(q) ||
        dept.includes(q)
      )
    })
    .slice(0, 20)
})

async function fetchEmployees() {
  if (employees.value.length > 0) return
  isLoading.value = true
  try {
    const response = await api.get('/employees', {
      params: {
        limit: 1000,
        page: 1,
        sortBy: 'firstName',
        sortOrder: 'asc',
      },
    })

    const payload = response.data?.data
    const dataList = Array.isArray(payload) ? payload : payload?.employees || []
    employees.value = dataList

    // If initial modelValue matched an employee exactly, associate it
    if (props.modelValue) {
      const match = dataList.find(
        (e: EmployeeOption) =>
          e.employeeId === props.modelValue ||
          getFullName(e).toLowerCase() === props.modelValue.toLowerCase(),
      )
      if (match) {
        selectedEmployee.value = match
      }
    }
  } catch (err) {
    console.error('Failed to load employee list:', err)
  } finally {
    isLoading.value = false
  }
}

function handleFocus() {
  if (props.disabled) return
  isOpen.value = true
  activeIndex.value = 0
  void fetchEmployees()
  positionPanel()
}

function handleInput() {
  if (props.disabled) return
  isOpen.value = true
  activeIndex.value = 0
  emit('update:modelValue', searchQuery.value)
  positionPanel()
}

function toggleDropdown() {
  if (props.disabled) return
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    void fetchEmployees()
    positionPanel()
    nextTick(() => inputEl.value?.focus())
  }
}

function selectEmployee(emp: EmployeeOption) {
  selectedEmployee.value = emp
  const fullName = getFullName(emp)
  // We send the full name (or employeeId) as the search value
  searchQuery.value = fullName
  emit('update:modelValue', fullName)
  emit('select', emp)
  isOpen.value = false
}

function clearSelection() {
  selectedEmployee.value = null
  searchQuery.value = ''
  emit('update:modelValue', '')
  emit('clear')
  nextTick(() => inputEl.value?.focus())
}

function clearInput() {
  searchQuery.value = ''
  selectedEmployee.value = null
  emit('update:modelValue', '')
  emit('clear')
  nextTick(() => inputEl.value?.focus())
}

function handleKeydown(event: KeyboardEvent) {
  if (!isOpen.value) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      isOpen.value = true
      return
    }
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (filteredEmployees.value.length) {
      activeIndex.value = (activeIndex.value + 1) % filteredEmployees.value.length
    }
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (filteredEmployees.value.length) {
      activeIndex.value =
        (activeIndex.value - 1 + filteredEmployees.value.length) %
        filteredEmployees.value.length
    }
  } else if (event.key === 'Enter') {
    event.preventDefault()
    if (
      isOpen.value &&
      filteredEmployees.value.length > 0 &&
      activeIndex.value >= 0 &&
      activeIndex.value < filteredEmployees.value.length
    ) {
      selectEmployee(filteredEmployees.value[activeIndex.value])
    } else {
      isOpen.value = false
    }
  } else if (event.key === 'Escape') {
    isOpen.value = false
  }
}

function positionPanel() {
  const trigger = rootEl.value
  if (!trigger || !isOpen.value) return
  const rect = trigger.getBoundingClientRect()
  const placement = computeDropdownPlacement(
    { top: rect.top, bottom: rect.bottom },
    panelEl.value?.offsetHeight || 320,
    window.innerHeight,
  )

  panelStyle.value = {
    left: `${Math.round(rect.left)}px`,
    top: `${Math.round(placement.top)}px`,
    width: `${Math.round(rect.width)}px`,
    maxHeight: `${Math.round(placement.maxHeight)}px`,
  }
}

watch(isOpen, async (val) => {
  if (!val) return
  positionPanel()
  await nextTick()
  positionPanel()
})

function onDocumentClick(event: MouseEvent) {
  if (!isOpen.value || !rootEl.value) return
  const target = event.target as Node
  if (rootEl.value.contains(target) || panelEl.value?.contains(target)) return
  isOpen.value = false
}

function onDocumentKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onDocumentKeydown)
  window.addEventListener('resize', positionPanel, { passive: true })
  window.addEventListener('scroll', positionPanel, { passive: true })
  void fetchEmployees()
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onDocumentKeydown)
  window.removeEventListener('resize', positionPanel)
  window.removeEventListener('scroll', positionPanel)
})
</script>
