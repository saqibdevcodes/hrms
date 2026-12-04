<template>
  <div
    class="bg-white dark:bg-gray-800 rounded-md shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
  >
    <!-- Header -->
    <div class="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl font-bold text-white">Director's Overall PDR Assessment</h2>
          <p class="text-purple-100 text-sm mt-1">Final comprehensive review and comments</p>
        </div>
        <svg class="w-8 h-8 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          ></path>
        </svg>
      </div>
    </div>

    <!-- Content -->
    <div class="p-6">
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Overall Performance Assessment & Comments
            <span v-if="canEdit" class="text-red-500">*</span>
          </label>
          <textarea
            v-model="comment"
            @input="$emit('update:modelValue', comment)"
            :disabled="!canEdit"
            rows="8"
            :placeholder="getPlaceholder()"
            class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed resize-none"
            :class="{ 'border-red-500': canEdit && !comment }"
          ></textarea>
          <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Provide a comprehensive assessment covering both personal qualities and goal
            achievements, highlighting strengths, areas for improvement, and overall performance
            rating.
          </p>
        </div>

        <!-- Info Note for Director -->
        <div
          v-if="canEdit"
          class="flex items-start gap-2 p-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 rounded-lg"
        >
          <svg
            class="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
          <p class="text-sm text-purple-800 dark:text-purple-300">
            This overall assessment will be visible to the employee, line manager, and HR. Please
            provide constructive and comprehensive feedback on the employee's overall performance.
          </p>
        </div>

        <!-- Display Note for Viewers -->
        <div
          v-if="!canEdit && comment"
          class="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg"
        >
          <svg
            class="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
          <p class="text-sm text-blue-800 dark:text-blue-300">
            <strong>Director's Final Assessment:</strong> This is the final comprehensive evaluation
            from upper management covering the employee's overall performance during this review
            period.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

interface Props {
  modelValue: string
  canEdit: boolean
}

const props = defineProps<Props>()

defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const comment = ref(props.modelValue)

// Watch for prop changes
watch(
  () => props.modelValue,
  (newValue) => {
    comment.value = newValue
  },
)

const getPlaceholder = () => {
  if (props.canEdit) {
    return 'Provide a comprehensive overall assessment including:\n\n1. Summary of performance against personal qualities and goals\n2. Key strengths and achievements during this period\n3. Areas requiring development or improvement\n4. Overall performance rating and justification\n5. Forward-looking guidance and expectations'
  }
  return 'No assessment provided yet.'
}
</script>
