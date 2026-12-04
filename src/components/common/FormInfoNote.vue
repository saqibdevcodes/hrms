<template>
  <details
    :key="guide"
    :open="isOpen"
    @toggle="onToggle"
    class="group min-w-0 rounded-lg border border-amber-200 bg-amber-50 text-slate-700 dark:border-amber-800/70 dark:bg-amber-950/20 dark:text-slate-300"
  >
    <summary
      class="flex cursor-pointer list-none items-center gap-2 rounded-lg px-3 py-2.5 text-amber-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:text-amber-100 [&::-webkit-details-marker]:hidden"
    >
      <NotebookPen class="h-4 w-4 shrink-0" aria-hidden="true" />
      <span class="flex-1 text-xs font-bold">{{ content.title }}</span>
      <ChevronDown
        class="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
        aria-hidden="true"
      />
    </summary>
    <div class="space-y-2.5 px-3 pb-3 text-xs leading-relaxed">
      <p>{{ content.intro }}</p>
      <dl class="space-y-2">
        <div v-for="item in content.items" :key="item.label">
          <dt class="font-semibold text-slate-900 dark:text-slate-100">{{ item.label }}</dt>
          <dd>{{ item.text }}</dd>
        </div>
      </dl>
    </div>
  </details>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ChevronDown, NotebookPen } from 'lucide-vue-next'
import { formGuides, type FormGuideKey } from '@/content/formGuides'

const props = withDefaults(
  defineProps<{
    guide: FormGuideKey
    defaultOpen?: boolean
  }>(),
  {
    defaultOpen: false,
  }
)

const isOpen = ref(props.defaultOpen)

watch(
  () => props.defaultOpen,
  (val) => {
    isOpen.value = val
  }
)

watch(
  () => props.guide,
  () => {
    isOpen.value = props.defaultOpen
  }
)

function onToggle(e: Event) {
  isOpen.value = (e.target as HTMLDetailsElement).open
}

const content = computed(() => formGuides[props.guide])
</script>
