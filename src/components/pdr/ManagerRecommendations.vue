<template>
  <div
    class="bg-white dark:bg-gray-800 rounded-md shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
  >
    <!-- Header -->
    <div class="bg-gradient-to-r from-orange-600 to-red-600 px-6 py-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl font-bold text-white">Manager Recommendations</h2>
          <p class="text-orange-100 text-sm mt-1">Confidential - Not visible to employee</p>
        </div>
        <svg class="w-8 h-8 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          ></path>
        </svg>
      </div>
    </div>

    <!-- Content -->
    <div class="p-6 space-y-6">
      <!-- Training Required Section -->
      <div
        class="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-2 border-blue-200 dark:border-blue-700"
      >
        <div class="flex items-start gap-3">
          <div class="flex-shrink-0 mt-1">
            <svg
              class="w-6 h-6 text-blue-600 dark:text-blue-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              ></path>
            </svg>
          </div>
          <div class="flex-1">
            <label class="flex items-center gap-3 cursor-pointer mb-3">
              <input
                type="checkbox"
                v-model="trainingRequired"
                :disabled="!canEdit"
                class="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <span class="text-base font-semibold text-gray-900 dark:text-white">
                Training Required
              </span>
            </label>

            <div v-if="trainingRequired" class="mt-3">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Training Description <span class="text-red-500">*</span>
              </label>
              <textarea
                v-model="trainingDescription"
                :disabled="!canEdit"
                rows="4"
                placeholder="Describe the training needs, specific skills to develop, recommended courses or programs..."
                class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed resize-none"
                :class="{ 'border-red-500': trainingRequired && !trainingDescription }"
              ></textarea>
            </div>
          </div>
        </div>
      </div>

      <!-- Promotion Recommended Section -->
      <div
        class="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border-2 border-emerald-200 dark:border-emerald-700"
      >
        <div class="flex items-start gap-3">
          <div class="flex-shrink-0 mt-1">
            <svg
              class="w-6 h-6 text-emerald-600 dark:text-emerald-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              ></path>
            </svg>
          </div>
          <div class="flex-1">
            <label class="flex items-center gap-3 cursor-pointer mb-3">
              <input
                type="checkbox"
                v-model="promotionRecommended"
                :disabled="!canEdit"
                class="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <span class="text-base font-semibold text-gray-900 dark:text-white">
                Promotion Recommended
              </span>
            </label>

            <div v-if="promotionRecommended" class="mt-3">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Promotion Justification <span class="text-red-500">*</span>
              </label>
              <textarea
                v-model="promotionDescription"
                :disabled="!canEdit"
                rows="4"
                placeholder="Provide justification for promotion: achievements, competencies demonstrated, readiness for next level..."
                class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed resize-none"
                :class="{ 'border-red-500': promotionRecommended && !promotionDescription }"
              ></textarea>
            </div>
          </div>
        </div>
      </div>

      <!-- Info Note -->
      <div
        class="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700 rounded-lg"
      >
        <svg
          class="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          ></path>
        </svg>
        <p class="text-sm text-orange-800 dark:text-orange-300">
          <strong>Confidential:</strong> These recommendations are only visible to HR and
          management. They will not be shown to the employee.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. Define models for 2-way data binding (replaces props + emits + refs + watches)
const trainingRequired = defineModel<boolean>('trainingRequired', { required: true })
const trainingDescription = defineModel<string>('trainingDescription', { default: '' })
const promotionRecommended = defineModel<boolean>('promotionRecommended', { required: true })
const promotionDescription = defineModel<string>('promotionDescription', { default: '' })

// 2. Define regular non-model props
defineProps<{
  canEdit: boolean
}>()
</script>
