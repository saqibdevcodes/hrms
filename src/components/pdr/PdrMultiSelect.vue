<template>
  <div ref="rootEl" class="relative">
    <!-- Trigger button -->
    <button
      type="button"
      :disabled="disabled"
      :aria-label="ariaLabel"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="open = !open"
      class="w-full flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-lg border transition-all text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      :class="[
        disabled
          ? 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 cursor-not-allowed opacity-60'
          : open
            ? 'bg-white dark:bg-gray-800 border-indigo-400 dark:border-indigo-500 ring-2 ring-indigo-100 dark:ring-indigo-900/40'
            : hasSelection
              ? 'bg-indigo-50/60 dark:bg-indigo-900/20 border-indigo-300 dark:border-indigo-700'
              : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600',
      ]"
    >
      <span class="min-w-0 flex-1 truncate" :class="hasSelection ? 'text-indigo-700 dark:text-indigo-300 font-medium' : 'text-gray-400 dark:text-gray-500'">
        {{ buttonLabel }}
      </span>
      <span
        v-if="modelValue.length"
        class="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold"
      >
        {{ modelValue.length }}
      </span>
      <svg
        class="w-4 h-4 text-gray-400 shrink-0 transition-transform" :class="open ? 'rotate-180' : ''"
        fill="none" stroke="currentColor" viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <!--
      Dropdown panel — teleported to <body> and positioned with fixed
      coordinates so the modal's scrollable content can never clip it.
      Flips above the trigger when there is not enough room below
      (placement logic: utils/dropdownPosition.ts).
    -->
    <teleport to="body">
      <transition
        enter-active-class="transition duration-100 ease-out"
        enter-from-class="scale-95 opacity-0"
        enter-to-class="scale-100 opacity-100"
        leave-active-class="transition duration-75 ease-in"
        leave-from-class="scale-100 opacity-100"
        leave-to-class="scale-95 opacity-0"
      >
        <div
          v-if="open"
          ref="panelEl"
          class="fixed z-[60] flex flex-col bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden"
          :style="panelStyle"
        >
        <!-- Search -->
        <div class="p-2 border-b border-gray-100 dark:border-gray-700 shrink-0">
          <div class="relative">
            <svg class="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              ref="searchInput"
              v-model="search"
              type="text"
              :placeholder="searchPlaceholder"
              class="w-full pl-8 pr-2 py-1.5 text-xs rounded-md bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-white placeholder-gray-400"
            />
          </div>
          <div class="flex items-center justify-between mt-1.5 px-0.5">
            <button
              type="button"
              class="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              @click="selectAllVisible"
            >
              Select all
            </button>
            <button
              type="button"
              class="text-[11px] font-semibold text-gray-400 hover:text-red-500"
              @click="clearSelection"
            >
              Clear
            </button>
          </div>
        </div>

        <!-- Options — scroll internally, capped by the panel maxHeight -->
        <div class="flex-1 min-h-0 overflow-y-auto py-1">
          <div v-if="filteredOptions.length === 0" class="px-3 py-4 text-center text-xs text-gray-400">
            No matching options
          </div>
          <label
            v-for="option in filteredOptions"
            :key="String(option.value)"
            class="flex items-start gap-2.5 px-3 py-1.5 hover:bg-indigo-50/60 dark:hover:bg-gray-700/50 cursor-pointer"
          >
            <input
              type="checkbox"
              :checked="isSelected(option.value)"
              class="mt-0.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 shrink-0"
              @change="toggle(option.value)"
            />
            <span class="min-w-0">
              <span class="block text-xs font-medium text-gray-800 dark:text-gray-200 truncate">
                {{ option.label }}
              </span>
              <span v-if="option.description" class="block text-[10px] text-gray-400 truncate">
                {{ option.description }}
              </span>
            </span>
            <span
              v-if="option.badge"
              class="ml-auto shrink-0 text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full"
              :class="option.badge === 'Active'
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'"
            >
              {{ option.badge }}
            </span>
          </label>
        </div>
        </div>
      </transition>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { computeDropdownPlacement } from '../../utils/dropdownPosition'

export interface PdrMultiSelectOption {
  value: string | number
  label: string
  description?: string
  badge?: string
}

const props = withDefaults(
  defineProps<{
    modelValue: (string | number)[]
    options: PdrMultiSelectOption[]
    placeholder?: string
    searchPlaceholder?: string
    allLabel?: string
    disabled?: boolean
    /** Accessible name for the trigger button (visible label lives outside the component). */
    ariaLabel?: string
  }>(),
  {
    placeholder: 'Select…',
    searchPlaceholder: 'Search…',
    allLabel: 'All',
    disabled: false,
    ariaLabel: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: (string | number)[]): void
}>()

const open = ref(false)
const search = ref('')
const rootEl = ref<HTMLElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)
const panelEl = ref<HTMLElement | null>(null)
const panelStyle = ref<{ left: string; top: string; width: string; maxHeight: string }>()

const hasSelection = computed(() => props.modelValue.length > 0)

const buttonLabel = computed(() => {
  if (!hasSelection.value) return props.allLabel
  if (props.modelValue.length <= 2) {
    return props.modelValue
      .map((value) => props.options.find((option) => option.value === value)?.label ?? String(value))
      .join(', ')
  }
  return `${props.modelValue.length} selected`
})

const filteredOptions = computed(() => {
  const term = search.value.trim().toLowerCase()
  if (!term) return props.options
  return props.options.filter(
    (option) =>
      option.label.toLowerCase().includes(term) ||
      (option.description || '').toLowerCase().includes(term),
  )
})

function isSelected(value: string | number) {
  return props.modelValue.includes(value)
}

function toggle(value: string | number) {
  const next = isSelected(value)
    ? props.modelValue.filter((v) => v !== value)
    : [...props.modelValue, value]
  emit('update:modelValue', next)
}

function selectAllVisible() {
  const visibleValues = filteredOptions.value.map((option) => option.value)
  const merged = new Set([...props.modelValue, ...visibleValues])
  emit('update:modelValue', [...merged])
}

function clearSelection() {
  emit('update:modelValue', [])
  search.value = ''
}

/**
 * Places the fixed-position panel relative to the trigger's viewport rect.
 * Called on open (twice: pre-render for instant placement, then with the
 * measured panel height so it can flip upward) and whenever the viewport
 * or any scroll container moves while the panel is open.
 */
function positionPanel() {
  const trigger = rootEl.value
  if (!trigger || !open.value) return
  const rect = trigger.getBoundingClientRect()
  const placement = computeDropdownPlacement(
    { top: rect.top, bottom: rect.bottom },
    panelEl.value?.offsetHeight || 0,
    window.innerHeight,
  )
  panelStyle.value = {
    left: `${Math.round(rect.left)}px`,
    top: `${Math.round(placement.top)}px`,
    width: `${Math.round(rect.width)}px`,
    maxHeight: `${Math.round(placement.maxHeight)}px`,
  }
}

watch(open, async (isOpen) => {
  if (!isOpen) return
  positionPanel() // immediate placement (panel height not measured yet)
  await nextTick()
  positionPanel() // re-place with the real height — flips upward if needed
})

function onViewportChange() {
  positionPanel()
}

function onDocumentClick(event: MouseEvent) {
  if (!open.value || !rootEl.value) return
  const target = event.target as Node
  // The panel lives in a portal outside the trigger root — clicks inside it
  // are part of the control, not "outside".
  if (rootEl.value.contains(target) || panelEl.value?.contains(target)) return
  open.value = false
}

onMounted(() => {
  document.addEventListener('mousedown', onDocumentClick)
  window.addEventListener('resize', onViewportChange)
  // Capture phase so scrolling inside the modal's scrollable body also
  // repositions the panel while it is open.
  window.addEventListener('scroll', onViewportChange, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocumentClick)
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, true)
})
</script>
