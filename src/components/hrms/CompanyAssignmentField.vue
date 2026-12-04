<template>
  <div>
    <label class="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
      Companies <span v-if="required" class="text-rose-500">*</span>
    </label>
    <div
      class="grid max-h-36 grid-cols-1 gap-2 overflow-y-auto rounded-sm border border-slate-200 bg-slate-50/60 p-2 sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-900/40"
    >
      <label
        v-for="company in activeCompanies"
        :key="company.id"
        class="flex items-center gap-2 rounded-sm border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        :class="disabled ? 'cursor-default opacity-75' : 'cursor-pointer hover:border-brand-300'"
      >
        <input
          type="checkbox"
          :checked="modelValue?.includes(company.id)"
          :disabled="disabled"
          class="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          @change="toggle(company.id, ($event.target as HTMLInputElement).checked)"
        />
        <span class="min-w-0 truncate font-medium">{{ company.name }}</span>
        <span
          v-if="company.isDefault"
          class="ml-auto rounded-full bg-brand-50 px-1.5 py-0.5 text-[9px] font-semibold text-brand-700"
        >
          Default
        </span>
      </label>
      <p v-if="activeCompanies.length === 0" class="text-xs text-slate-500">
        No active companies are available.
      </p>
    </div>
    <p v-if="required && (modelValue?.length ?? 0) === 0" class="mt-1 text-xs text-rose-600">
      Select at least one company.
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useCompanyManagementStore } from '@/stores/companyManagement'

const props = withDefaults(
  defineProps<{
    modelValue?: string[]
    disabled?: boolean
    required?: boolean
    autoSelectDefault?: boolean
  }>(),
  {
    disabled: false,
    required: true,
    autoSelectDefault: true,
  },
)

const emit = defineEmits<{ 'update:modelValue': [value: string[]] }>()
const companyStore = useCompanyManagementStore()

const activeCompanies = computed(() => companyStore.companies.filter((company) => company.isActive))

function ensureDefault() {
  if (!props.autoSelectDefault || (props.modelValue?.length ?? 0) > 0) return
  const defaultCompany = activeCompanies.value.find((company) => company.isDefault)
  if (defaultCompany) emit('update:modelValue', [defaultCompany.id])
}

function toggle(companyId: string, checked: boolean) {
  const current = props.modelValue ?? []
  const next = checked
    ? [...new Set([...current, companyId])]
    : current.filter((id) => id !== companyId)
  emit('update:modelValue', next)
}

watch(activeCompanies, ensureDefault, { immediate: true })

onMounted(async () => {
  if (companyStore.companies.length === 0) {
    await companyStore.fetchCompanies({ limit: -1, isActive: 'true' })
  }
  ensureDefault()
})
</script>
