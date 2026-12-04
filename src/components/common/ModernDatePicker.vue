<template>
  <div ref="rootEl" class="relative w-full">
    <!-- Trigger Input -->
    <div
      role="button"
      tabindex="0"
      :aria-label="ariaLabel || placeholder"
      :aria-expanded="open"
      @click="toggleOpen"
      @keydown.enter.prevent="toggleOpen"
      @keydown.space.prevent="toggleOpen"
      class="group relative flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2 text-sm transition-all duration-200 cursor-pointer select-none dark:bg-slate-900"
      :class="[
        disabled
          ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60 dark:border-slate-800 dark:bg-slate-950'
          : open
            ? 'border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400'
            : 'border-slate-300 hover:border-indigo-400 dark:border-slate-700 dark:hover:border-indigo-500',
      ]"
    >
      <!-- Left Calendar Icon -->
      <div class="flex items-center gap-2.5 min-w-0 flex-1">
        <span
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-400 dark:group-hover:bg-indigo-900/60"
        >
          <Calendar class="h-4 w-4" />
        </span>

        <!-- Display Value -->
        <span
          class="truncate text-xs sm:text-sm font-semibold"
          :class="modelValue ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'"
        >
          {{ displayFormattedDate || placeholder }}
        </span>
      </div>

      <!-- Right Controls -->
      <div class="flex items-center gap-1 shrink-0">
        <!-- Clear Button -->
        <button
          v-if="modelValue && !disabled"
          type="button"
          @click.stop="handleClear"
          class="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-red-500 dark:hover:bg-slate-800 dark:hover:text-red-400 transition-colors"
          title="Clear date"
        >
          <X class="h-3.5 w-3.5" />
        </button>

        <!-- Dropdown Arrow Indicator -->
        <ChevronDown
          class="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:text-slate-600 dark:group-hover:text-slate-300"
          :class="open ? 'rotate-180 text-indigo-500 dark:text-indigo-400' : ''"
        />
      </div>
    </div>

    <!-- Calendar Popover Panel Teleported to Body -->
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
          v-if="open"
          ref="panelEl"
          class="fixed z-[999999] w-[320px] rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-2xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 select-none"
          :style="panelStyle"
          @click.stop
        >
          <!-- Calendar Header -->
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <!-- Month & Year Title / Selector Trigger -->
            <button
              type="button"
              @click="cycleViewMode"
              class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-sm font-bold text-slate-800 hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800 transition"
              title="Click to change month or year"
            >
              <span>{{ currentViewTitle }}</span>
              <ChevronDown
                class="w-3.5 h-3.5 text-slate-400 transition-transform"
                :class="viewMode !== 'days' ? 'rotate-180' : ''"
              />
            </button>

            <!-- Navigation Chevrons -->
            <div class="flex items-center gap-1">
              <button
                type="button"
                @click="navigatePrev"
                :disabled="!canNavigatePrev"
                class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed dark:text-slate-300 dark:hover:bg-slate-800 transition"
                title="Previous"
              >
                <ChevronLeft class="h-4 w-4" />
              </button>
              <button
                type="button"
                @click="navigateNext"
                :disabled="!canNavigateNext"
                class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed dark:text-slate-300 dark:hover:bg-slate-800 transition"
                title="Next"
              >
                <ChevronRight class="h-4 w-4" />
              </button>
            </div>
          </div>

          <!-- View: Days Grid -->
          <div v-if="viewMode === 'days'" class="pt-3">
            <!-- Weekday Headers -->
            <div class="grid grid-cols-7 mb-1 text-center">
              <span
                v-for="day in weekDays"
                :key="day"
                class="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider py-1"
              >
                {{ day }}
              </span>
            </div>

            <!-- Days Matrix -->
            <div class="grid grid-cols-7 gap-1 text-center">
              <button
                v-for="(cell, index) in calendarDays"
                :key="index"
                type="button"
                @click="selectDay(cell)"
                :disabled="cell.disabled"
                class="relative flex h-8 w-8 mx-auto items-center justify-center rounded-xl text-xs font-semibold transition-all duration-150"
                :class="[
                  cell.disabled
                    ? 'opacity-20 cursor-not-allowed'
                    : cell.isSelected
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md shadow-blue-500/30 scale-105 ring-2 ring-blue-400/40'
                      : cell.isCurrentMonth
                        ? 'text-slate-800 hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-100 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-400'
                        : 'text-slate-300 hover:bg-slate-100 hover:text-slate-600 dark:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-400',
                  cell.isToday && !cell.isSelected
                    ? 'ring-1 ring-blue-500 text-blue-600 dark:text-blue-400 font-bold after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:rounded-full after:bg-blue-600 dark:after:bg-blue-400'
                    : '',
                ]"
              >
                {{ cell.dayNumber }}
              </button>
            </div>
          </div>

          <!-- View: Months Grid -->
          <div v-else-if="viewMode === 'months'" class="pt-3 grid grid-cols-3 gap-2">
            <button
              v-for="(mName, mIdx) in monthNames"
              :key="mName"
              type="button"
              @click="selectMonth(mIdx + 1)"
              :disabled="isMonthDisabled(mIdx + 1)"
              class="rounded-xl py-2.5 text-xs font-bold transition-all"
              :class="[
                isMonthDisabled(mIdx + 1)
                  ? 'opacity-25 cursor-not-allowed'
                  : currentMonth === mIdx + 1
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
              ]"
            >
              {{ mName }}
            </button>
          </div>

          <!-- View: Years Grid -->
          <div v-else-if="viewMode === 'years'" class="pt-3 grid grid-cols-3 gap-2 max-h-56 overflow-y-auto">
            <button
              v-for="yr in yearRange"
              :key="yr"
              type="button"
              @click="selectYear(yr)"
              :disabled="isYearDisabled(yr)"
              class="rounded-xl py-2.5 text-xs font-bold transition-all"
              :class="[
                isYearDisabled(yr)
                  ? 'opacity-25 cursor-not-allowed'
                  : currentYear === yr
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
              ]"
            >
              {{ yr }}
            </button>
          </div>

          <!-- Calendar Footer Toolbar -->
          <div class="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800 text-xs font-semibold">
            <div class="flex gap-2">
              <button
                type="button"
                @click="selectToday"
                :disabled="isDateDisabled(todayISO)"
                class="rounded-lg px-2.5 py-1 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                Today
              </button>
              <button
                v-if="modelValue"
                type="button"
                @click="handleClear"
                class="rounded-lg px-2.5 py-1 text-slate-500 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400 transition"
              >
                Clear
              </button>
            </div>

            <button
              type="button"
              @click="open = false"
              class="rounded-lg px-3 py-1 font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition"
            >
              Done
            </button>
          </div>
        </div>
      </transition>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { Calendar, ChevronLeft, ChevronRight, ChevronDown, X } from 'lucide-vue-next'
import { computeDropdownPlacement } from '@/utils/dropdownPosition'

interface Props {
  modelValue?: string | null
  min?: string | null
  max?: string | null
  placeholder?: string
  disabled?: boolean
  ariaLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  min: '',
  max: '',
  placeholder: 'Select date',
  disabled: false,
  ariaLabel: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}>()

const rootEl = ref<HTMLElement | null>(null)
const panelEl = ref<HTMLElement | null>(null)
const open = ref(false)
const panelStyle = ref<Record<string, string>>({})

type ViewMode = 'days' | 'months' | 'years'
const viewMode = ref<ViewMode>('days')

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const weekDays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

// Date helper functions (Pure integers to avoid UTC/timezone offsets)
const padZero = (n: number) => String(n).padStart(2, '0')

const getTodayISO = (): string => {
  const d = new Date()
  return `${d.getFullYear()}-${padZero(d.getMonth() + 1)}-${padZero(d.getDate())}`
}

const todayISO = getTodayISO()

const parseISODate = (iso?: string | null) => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const [y, m, d] = iso.split('-').map(Number)
  return { year: y, month: m, day: d }
}

const formatISO = (year: number, month: number, day: number) => {
  return `${year}-${padZero(month)}-${padZero(day)}`
}

// Current viewed Month and Year in calendar
const initialDate = parseISODate(props.modelValue) || parseISODate(todayISO)!
const currentYear = ref(initialDate.year)
const currentMonth = ref(initialDate.month)

// Synchronize viewed month/year when external modelValue changes
watch(
  () => props.modelValue,
  (newVal) => {
    const parsed = parseISODate(newVal)
    if (parsed) {
      currentYear.value = parsed.year
      currentMonth.value = parsed.month
    }
  },
)

const currentViewTitle = computed(() => {
  if (viewMode.value === 'days') {
    return `${monthNames[currentMonth.value - 1]} ${currentYear.value}`
  } else if (viewMode.value === 'months') {
    return `${currentYear.value} (Months)`
  } else {
    return 'Select Year'
  }
})

const displayFormattedDate = computed(() => {
  if (!props.modelValue) return ''
  const parsed = parseISODate(props.modelValue)
  if (!parsed) return props.modelValue
  const monthAbbr = monthNames[parsed.month - 1].substring(0, 3)
  return `${padZero(parsed.day)} ${monthAbbr} ${parsed.year}`
})

const yearRange = computed(() => {
  const parsedMax = parseISODate(props.max)
  const maxYear = parsedMax ? parsedMax.year : new Date().getFullYear() + 2
  const parsedMin = parseISODate(props.min)
  const minYear = parsedMin ? parsedMin.year : maxYear - 12
  const years: number[] = []
  for (let y = maxYear; y >= minYear; y--) {
    years.push(y)
  }
  return years
})

function cycleViewMode() {
  if (viewMode.value === 'days') {
    viewMode.value = 'months'
  } else if (viewMode.value === 'months') {
    viewMode.value = 'years'
  } else {
    viewMode.value = 'days'
  }
}

function selectMonth(m: number) {
  currentMonth.value = m
  viewMode.value = 'days'
}

function selectYear(y: number) {
  currentYear.value = y
  viewMode.value = 'days'
}

function isDateDisabled(dateStr: string): boolean {
  if (props.max && dateStr > props.max) return true
  if (props.min && dateStr < props.min) return true
  return false
}

function isMonthDisabled(m: number): boolean {
  const firstDay = formatISO(currentYear.value, m, 1)
  const lastDay = formatISO(currentYear.value, m, new Date(currentYear.value, m, 0).getDate())
  if (props.max && firstDay > props.max) return true
  if (props.min && lastDay < props.min) return true
  return false
}

function isYearDisabled(y: number): boolean {
  const firstDay = `${y}-01-01`
  const lastDay = `${y}-12-31`
  if (props.max && firstDay > props.max) return true
  if (props.min && lastDay < props.min) return true
  return false
}

const canNavigatePrev = computed(() => {
  if (!props.min) return true
  let prevY = currentYear.value
  let prevM = currentMonth.value - 1
  if (prevM < 1) {
    prevM = 12
    prevY--
  }
  const lastDayOfPrevMonth = formatISO(prevY, prevM, new Date(prevY, prevM, 0).getDate())
  return lastDayOfPrevMonth >= props.min
})

const canNavigateNext = computed(() => {
  if (!props.max) return true
  let nextY = currentYear.value
  let nextM = currentMonth.value + 1
  if (nextM > 12) {
    nextM = 1
    nextY++
  }
  const firstDayOfNextMonth = formatISO(nextY, nextM, 1)
  return firstDayOfNextMonth <= props.max
})

function navigatePrev() {
  if (viewMode.value === 'days') {
    if (currentMonth.value === 1) {
      currentMonth.value = 12
      currentYear.value--
    } else {
      currentMonth.value--
    }
  } else {
    currentYear.value--
  }
}

function navigateNext() {
  if (viewMode.value === 'days') {
    if (currentMonth.value === 12) {
      currentMonth.value = 1
      currentYear.value++
    } else {
      currentMonth.value++
    }
  } else {
    currentYear.value++
  }
}

interface CalendarCell {
  dayNumber: number
  dateStr: string
  isCurrentMonth: boolean
  isToday: boolean
  isSelected: boolean
  disabled: boolean
}

const calendarDays = computed(() => {
  const year = currentYear.value
  const month = currentMonth.value
  const cells: CalendarCell[] = []

  const totalDaysInMonth = new Date(year, month, 0).getDate()
  // Day of week for 1st day of month (0 = Sun, 1 = Mon, ..., 6 = Sat)
  const firstDayOfWeekIndex = (new Date(year, month - 1, 1).getDay() + 6) % 7 // Monday = 0

  // Leading days from previous month
  const prevMonthTotalDays = new Date(year, month - 1, 0).getDate()
  for (let i = firstDayOfWeekIndex - 1; i >= 0; i--) {
    const day = prevMonthTotalDays - i
    const prevM = month === 1 ? 12 : month - 1
    const prevY = month === 1 ? year - 1 : year
    const dStr = formatISO(prevY, prevM, day)
    cells.push({
      dayNumber: day,
      dateStr: dStr,
      isCurrentMonth: false,
      isToday: dStr === todayISO,
      isSelected: dStr === props.modelValue,
      disabled: isDateDisabled(dStr),
    })
  }

  // Days of current month
  for (let day = 1; day <= totalDaysInMonth; day++) {
    const dStr = formatISO(year, month, day)
    cells.push({
      dayNumber: day,
      dateStr: dStr,
      isCurrentMonth: true,
      isToday: dStr === todayISO,
      isSelected: dStr === props.modelValue,
      disabled: isDateDisabled(dStr),
    })
  }

  // Trailing days from next month to complete the grid (up to 35 or 42)
  const remaining = (7 - (cells.length % 7)) % 7
  for (let day = 1; day <= remaining; day++) {
    const nextM = month === 12 ? 1 : month + 1
    const nextY = month === 12 ? year + 1 : year
    const dStr = formatISO(nextY, nextM, day)
    cells.push({
      dayNumber: day,
      dateStr: dStr,
      isCurrentMonth: false,
      isToday: dStr === todayISO,
      isSelected: dStr === props.modelValue,
      disabled: isDateDisabled(dStr),
    })
  }

  return cells
})

function selectDay(cell: CalendarCell) {
  if (cell.disabled) return
  emit('update:modelValue', cell.dateStr)
  emit('change', cell.dateStr)
  open.value = false
}

function selectToday() {
  if (isDateDisabled(todayISO)) return
  emit('update:modelValue', todayISO)
  emit('change', todayISO)
  const parsed = parseISODate(todayISO)
  if (parsed) {
    currentYear.value = parsed.year
    currentMonth.value = parsed.month
  }
  open.value = false
}

function handleClear() {
  emit('update:modelValue', '')
  emit('change', '')
}

function toggleOpen() {
  if (props.disabled) return
  open.value = !open.value
  if (open.value) {
    viewMode.value = 'days'
    const parsed = parseISODate(props.modelValue) || parseISODate(todayISO)!
    currentYear.value = parsed.year
    currentMonth.value = parsed.month
  }
}

function positionPanel() {
  const trigger = rootEl.value
  if (!trigger || !open.value) return
  const rect = trigger.getBoundingClientRect()
  const placement = computeDropdownPlacement(
    { top: rect.top, bottom: rect.bottom },
    panelEl.value?.offsetHeight || 360,
    window.innerHeight,
  )

  panelStyle.value = {
    left: `${Math.max(12, Math.min(window.innerWidth - 332, rect.left))}px`,
    top: `${Math.round(placement.top)}px`,
  }
}

watch(open, async (isOpen) => {
  if (!isOpen) return
  positionPanel()
  await nextTick()
  positionPanel()
})

function onDocumentClick(event: MouseEvent) {
  if (!open.value || !rootEl.value) return
  const target = event.target as Node
  if (rootEl.value.contains(target) || panelEl.value?.contains(target)) return
  open.value = false
}

function onDocumentKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    open.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onDocumentKeydown)
  window.addEventListener('resize', positionPanel, { passive: true })
  window.addEventListener('scroll', positionPanel, { passive: true })
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onDocumentKeydown)
  window.removeEventListener('resize', positionPanel)
  window.removeEventListener('scroll', positionPanel)
})
</script>
