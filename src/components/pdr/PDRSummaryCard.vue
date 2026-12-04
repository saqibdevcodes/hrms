<template>
  <div
    class="bg-white dark:bg-gray-800 rounded-md shadow-lg border-2 border-indigo-200 dark:border-indigo-800 overflow-hidden"
  >
    <!-- Header -->
    <div class="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-6 py-4">
      <h2 class="text-xl font-bold text-white flex items-center">
        <svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
        Overall Performance Summary
      </h2>
      <p class="text-xs text-white/80 mt-1">
        Personal Qualities 30% + Goals & Tasks 70% = 100%
      </p>
    </div>

    <div class="p-6 space-y-5">
      <!-- Employee / Manager overall scores -->
      <div class="grid md:grid-cols-2 gap-4">
        <!-- Employee Overall -->
        <div
          class="p-5 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border border-purple-200 dark:border-purple-800"
        >
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-purple-900 dark:text-purple-300">Employee Overall Score</h3>
            <span class="px-2 py-1 bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300 text-xs rounded-full font-medium">
              out of 100
            </span>
          </div>
          <p class="text-4xl font-extrabold text-purple-600 dark:text-purple-400">
            {{ employeeOverallScore.toFixed(2) }}
          </p>
          <div class="mt-3 pt-3 border-t border-purple-200/70 dark:border-purple-800/50 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span class="block text-gray-500 dark:text-gray-400">Personal Qualities</span>
              <span class="font-bold text-gray-900 dark:text-white">{{ part1EmployeeWeighted.toFixed(2) }} / 30</span>
            </div>
            <div>
              <span class="block text-gray-500 dark:text-gray-400">Goals & Tasks</span>
              <span class="font-bold text-gray-900 dark:text-white">{{ part2EmployeeWeighted.toFixed(2) }} / 70</span>
            </div>
          </div>
        </div>

        <!-- Manager Overall -->
        <div
          v-if="showManager"
          class="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800"
        >
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-blue-900 dark:text-blue-300">Manager Overall Score</h3>
            <span class="px-2 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300 text-xs rounded-full font-medium">
              out of 100
            </span>
          </div>
          <p class="text-4xl font-extrabold text-blue-600 dark:text-blue-400">
            {{ managerOverallScore.toFixed(2) }}
          </p>
          <div class="mt-3 pt-3 border-t border-blue-200/70 dark:border-blue-800/50 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span class="block text-gray-500 dark:text-gray-400">Personal Qualities</span>
              <span class="font-bold text-gray-900 dark:text-white">{{ part1ManagerWeighted.toFixed(2) }} / 30</span>
            </div>
            <div>
              <span class="block text-gray-500 dark:text-gray-400">Goals & Tasks</span>
              <span class="font-bold text-gray-900 dark:text-white">{{ part2ManagerWeighted.toFixed(2) }} / 70</span>
            </div>
          </div>
        </div>

        <!-- Pending Manager Placeholder -->
        <div
          v-else
          class="p-5 bg-gray-50 dark:bg-gray-900/40 rounded-lg border border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center text-center"
        >
          <div>
            <p class="text-sm font-bold text-gray-600 dark:text-gray-300">Manager Overall Score</p>
            <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Available after the manager begins the assessment.
            </p>
          </div>
        </div>
      </div>

      <!-- Final Combined Overall Percentage -->
      <div
        v-if="showManager"
        class="p-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-md text-white text-center"
      >
        <p class="text-sm uppercase tracking-wider mb-2 opacity-90">Overall Percentage</p>
        <p class="text-5xl font-bold mb-2">{{ combinedOverallScore.toFixed(2) }}%</p>
        <p class="text-sm opacity-90 mb-4">out of 100%</p>
        <div class="pt-4 border-t border-white/20 flex items-center justify-center gap-2">
          <span class="text-sm">Performance Rating:</span>
          <span class="px-3 py-1 bg-white/20 rounded-full text-sm font-semibold">
            {{ getPerformanceRating(combinedOverallScore) }}
          </span>
        </div>
      </div>

      <!-- Employee-only stage indicator -->
      <div
        v-else
        class="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-500 text-sm text-blue-900 dark:text-blue-300"
      >
        <strong>Current stage:</strong> Employee overall score is available. The final combined overall percentage will appear once manager ratings are available.
      </div>

      <!-- Performance Indicator -->
      <div v-if="showManager">
        <div class="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
          <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
        </div>
        <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
          <div
            :class="getProgressBarClass(combinedOverallScore)"
            class="h-4 rounded-full transition-all duration-500 ease-out flex items-center justify-end pr-2"
            :style="{ width: `${Math.min(100, Math.max(0, combinedOverallScore))}%` }"
          >
            <span class="text-xs font-bold text-white">{{ combinedOverallScore.toFixed(1) }}%</span>
          </div>
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
          Combined Performance Achievement Indicator
        </p>
      </div>

      <!-- Formula Note -->
      <div class="p-4 bg-gray-50 dark:bg-gray-900/30 rounded-lg border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400">
        <strong class="text-gray-800 dark:text-gray-200">Calculation:</strong>
        Employee Overall = Employee Personal Qualities weighted score (30%) + Employee Goals weighted score (70%).
        Manager Overall is calculated the same way. Final Overall Percentage is the normalized combination of Employee and Manager results and remains out of 100%.
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getPerformanceRating, getProgressBarClass } from '../../utils/pdrCalculations'

interface Props {
  part1EmployeeWeighted: number
  part1ManagerWeighted: number
  part1CombinedWeighted: number
  part2EmployeeWeighted: number
  part2ManagerWeighted: number
  part2CombinedWeighted: number
  showManager: boolean
}

const props = defineProps<Props>()

const employeeOverallScore = computed(
  () => props.part1EmployeeWeighted + props.part2EmployeeWeighted,
)

const managerOverallScore = computed(
  () => props.part1ManagerWeighted + props.part2ManagerWeighted,
)

// Both expressions are mathematically equivalent when each section is normalized as specified.
// Using combined section contributions keeps the final result tied directly to the 30% + 70% structure.
const combinedOverallScore = computed(
  () => props.part1CombinedWeighted + props.part2CombinedWeighted,
)

// Performance label + progress bar styling come from the shared
// pdrCalculations module (single source shared with the HR Excel export).
</script>
