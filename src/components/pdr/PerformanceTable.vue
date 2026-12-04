<template>
  <div
    class="bg-white dark:bg-gray-900 rounded-sm shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden text-xs"
  >
    <!-- Header Section -->
    <div
      class="bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-3 flex justify-between items-center"
    >
      <h2 class="text-sm font-bold text-white tracking-wide">Part 1: Personal Qualities/Values</h2>
      <span class="px-2.5 py-0.5 bg-white/20 rounded-full text-white font-semibold">
        Weight: 30%
      </span>
    </div>

    <!-- Rating Table Area -->
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-100 dark:divide-gray-800">
        <thead class="bg-gray-50/70 dark:bg-gray-950">
          <tr>
            <th
              class="px-4 py-2 text-left font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/2"
            >
              Performance Factor
            </th>
            <th
              class="px-4 py-2 text-center font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4"
            >
              Employee Rating
            </th>
            <th
              v-if="showManagerColumn"
              class="px-4 py-2 text-center font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4"
            >
              Manager Rating
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
          <tr
            v-for="(factor, index) in performanceFactors"
            :key="index"
            class="hover:bg-gray-50/50 dark:hover:bg-gray-850/40 transition-colors"
          >
            <!-- Factor Details -->
            <td class="px-4 py-2">
              <div class="flex items-start gap-2">
                <span class="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 shrink-0"></span>
                <div>
                  <p class="font-medium text-gray-900 dark:text-gray-200">{{ factor.name }}</p>
                  <p
                    v-if="factor.description"
                    class="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5"
                  >
                    {{ factor.description }}
                  </p>
                </div>
              </div>
            </td>

            <!-- Employee Dropdown -->
            <td class="px-4 py-2">
              <select
                v-model="ratings[index].employeeRating"
                @change="$emit('update:modelValue', ratings)"
                :disabled="!canEditEmployee"
                class="w-full px-2 py-1 text-center font-semibold border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500 dark:bg-gray-800 dark:text-white disabled:bg-gray-50 dark:disabled:bg-gray-850 disabled:cursor-not-allowed"
                :class="getRatingClass(ratings[index].employeeRating)"
              >
                <option value="">Select</option>
                <option v-for="n in 7" :key="n" :value="n">
                  {{ n }} - {{ getRatingLabel(n) }}
                </option>
              </select>
            </td>

            <!-- Manager Dropdown -->
            <td v-if="showManagerColumn" class="px-4 py-2">
              <select
                v-model="ratings[index].managerRating"
                @change="$emit('update:modelValue', ratings)"
                :disabled="!canEditManager"
                class="w-full px-2 py-1 text-center font-semibold border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500 dark:bg-gray-800 dark:text-white disabled:bg-gray-50 dark:disabled:bg-gray-850 disabled:cursor-not-allowed"
                :class="getRatingClass(ratings[index].managerRating)"
              >
                <option value="">Select</option>
                <option v-for="n in 7" :key="n" :value="n">
                  {{ n }} - {{ getRatingLabel(n) }}
                </option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Remarks Forms -->
    <div
      class="p-4 bg-gray-50/50 dark:bg-gray-950/30 border-t border-gray-150 dark:border-gray-800 grid sm:grid-cols-2 gap-4"
    >
      <!-- Employee Feed -->
      <div>
        <label class="block font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
          Employee Remarks
        </label>
        <textarea
          v-model="employeeRemarks"
          @input="$emit('update:employeeRemarks', employeeRemarks)"
          :disabled="!canEditEmployee"
          rows="3"
          placeholder="Provide your overall remarks..."
          class="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500 dark:bg-gray-800 dark:text-white disabled:bg-gray-50 dark:disabled:bg-gray-850 disabled:cursor-not-allowed resize-none"
        ></textarea>
      </div>

      <!-- Manager Feed -->
      <div v-if="showManagerColumn">
        <label class="block font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
          Line Manager Remarks
        </label>
        <textarea
          v-model="managerRemarks"
          @input="$emit('update:managerRemarks', managerRemarks)"
          :disabled="!canEditManager"
          rows="3"
          placeholder="Provide manager remarks..."
          class="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500 dark:bg-gray-800 dark:text-white disabled:bg-gray-50 dark:disabled:bg-gray-850 disabled:cursor-not-allowed resize-none"
        ></textarea>
      </div>
    </div>

    <!-- Independent Employee / Manager / Combined Score Calculations -->
    <div
      class="px-4 py-4 bg-gradient-to-r from-purple-50/50 to-pink-50/50 dark:from-purple-950/10 dark:to-pink-950/10 border-t border-gray-150 dark:border-gray-800 space-y-3"
    >
      <!-- Employee Score -->
      <div class="rounded-lg border border-purple-200/80 dark:border-purple-900/50 bg-white/80 dark:bg-gray-900/50 overflow-hidden">
        <div class="px-3 py-2 bg-purple-50 dark:bg-purple-950/20 flex items-center justify-between">
          <p class="font-bold text-purple-800 dark:text-purple-300">Employee Score</p>
          <span class="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">30% quota</span>
        </div>
        <div class="grid grid-cols-3 divide-x divide-gray-100 dark:divide-gray-800/60 text-center py-3">
          <div>
            <p class="text-[11px] text-gray-500 dark:text-gray-400">Total Score</p>
            <p class="text-xl font-bold text-purple-600 dark:text-purple-400 my-0.5">
              {{ employeeTotalScore }}
              <span class="text-xs font-normal text-gray-400">/ {{ maxScore }}</span>
            </p>
          </div>
          <div>
            <p class="text-[11px] text-gray-500 dark:text-gray-400">Percentage</p>
            <p class="text-xl font-bold text-pink-600 dark:text-pink-400 my-0.5">
              {{ employeePercentage.toFixed(1) }}%
            </p>
          </div>
          <div>
            <p class="text-[11px] text-gray-500 dark:text-gray-400">Weighted Score</p>
            <p class="text-xl font-bold text-purple-600 dark:text-purple-400 my-0.5">
              {{ employeeWeightedScore.toFixed(2) }}
              <span class="text-xs font-normal text-gray-400">/ 30</span>
            </p>
          </div>
        </div>
      </div>

      <!-- Manager Score -->
      <div
        v-if="showManagerColumn"
        class="rounded-lg border border-indigo-200/80 dark:border-indigo-900/50 bg-white/80 dark:bg-gray-900/50 overflow-hidden"
      >
        <div class="px-3 py-2 bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-between">
          <p class="font-bold text-indigo-800 dark:text-indigo-300">Manager Score</p>
          <span class="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">30% quota</span>
        </div>
        <div class="grid grid-cols-3 divide-x divide-gray-100 dark:divide-gray-800/60 text-center py-3">
          <div>
            <p class="text-[11px] text-gray-500 dark:text-gray-400">Total Score</p>
            <p class="text-xl font-bold text-indigo-600 dark:text-indigo-400 my-0.5">
              <template v-if="hasManagerRatings">
                {{ managerTotalScore }}
                <span class="text-xs font-normal text-gray-400">/ {{ maxScore }}</span>
              </template>
              <template v-else>—</template>
            </p>
          </div>
          <div>
            <p class="text-[11px] text-gray-500 dark:text-gray-400">Percentage</p>
            <p class="text-xl font-bold text-indigo-600 dark:text-indigo-400 my-0.5">
              {{ hasManagerRatings ? `${managerPercentage.toFixed(1)}%` : '—' }}
            </p>
          </div>
          <div>
            <p class="text-[11px] text-gray-500 dark:text-gray-400">Weighted Score</p>
            <p class="text-xl font-bold text-indigo-600 dark:text-indigo-400 my-0.5">
              <template v-if="hasManagerRatings">
                {{ managerWeightedScore.toFixed(2) }}
                <span class="text-xs font-normal text-gray-400">/ 30</span>
              </template>
              <template v-else>—</template>
            </p>
          </div>
        </div>
      </div>

      <!-- Combined Section Score -->
      <div
        v-if="showManagerColumn && hasManagerRatings"
        class="rounded-lg border border-fuchsia-200 dark:border-fuchsia-900/50 bg-gradient-to-r from-fuchsia-50/80 to-purple-50/80 dark:from-fuchsia-950/20 dark:to-purple-950/20 p-3"
      >
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p class="font-bold text-gray-900 dark:text-white">Combined Personal Qualities</p>
            <p class="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
              Employee + Manager normalized back to a 100% scale.
            </p>
          </div>
          <div class="flex items-center gap-5 text-right">
            <div>
              <p class="text-[10px] uppercase font-bold tracking-wider text-gray-400">Combined Percentage</p>
              <p class="text-xl font-extrabold text-fuchsia-600 dark:text-fuchsia-400">{{ combinedPercentage.toFixed(1) }}%</p>
            </div>
            <div>
              <p class="text-[10px] uppercase font-bold tracking-wider text-gray-400">Combined 30% Score</p>
              <p class="text-xl font-extrabold text-purple-600 dark:text-purple-400">
                {{ combinedWeightedScore.toFixed(2) }} <span class="text-xs font-normal text-gray-400">/ 30</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  PDR_PERFORMANCE_FACTORS,
  calculateQualitySectionScores,
  getRatingClass,
  getRatingLabel,
} from '../../utils/pdrCalculations'

interface Rating {
  employeeRating: number | string
  managerRating: number | string
}

interface Props {
  modelValue: Rating[]
  employeeRemarks: string
  managerRemarks?: string
  canEditEmployee: boolean
  canEditManager: boolean
  showManagerColumn: boolean
}

const props = defineProps<Props>()

defineEmits<{
  (e: 'update:modelValue', value: Rating[]): void
  (e: 'update:employeeRemarks', value: string): void
  (e: 'update:managerRemarks', value: string): void
}>()

const ratings = ref<Rating[]>(props.modelValue)
const employeeRemarks = ref(props.employeeRemarks)
const managerRemarks = ref(props.managerRemarks || '')

watch(
  () => props.modelValue,
  (newValue) => {
    ratings.value = newValue
  },
  { deep: true },
)

watch(
  () => props.employeeRemarks,
  (newValue) => {
    employeeRemarks.value = newValue
  },
)

watch(
  () => props.managerRemarks,
  (newValue) => {
    managerRemarks.value = newValue || ''
  },
)

const performanceFactors = PDR_PERFORMANCE_FACTORS

// All score calculations live in the shared pdrCalculations module so the
// details page, other views and the HR Excel export apply identical formulas.
const sectionScores = computed(() => calculateQualitySectionScores(ratings.value))

const maxScore = computed(() => sectionScores.value.maxScore)

// Employee is always calculated independently against the full section maximum.
const employeeTotalScore = computed(() => sectionScores.value.employeeTotalScore)

const employeePercentage = computed(() => sectionScores.value.employeePercentage)

const employeeWeightedScore = computed(() => sectionScores.value.employeeWeightedScore)

// Manager is calculated independently against the same section maximum.
const hasManagerRatings = computed(() => sectionScores.value.hasManagerRatings)

const managerTotalScore = computed(() => sectionScores.value.managerTotalScore)

const managerPercentage = computed(() => sectionScores.value.managerPercentage)

const managerWeightedScore = computed(() => sectionScores.value.managerWeightedScore)

// Combined result keeps Employee + Manager on a true 0-100% scale:
// (employee total + manager total) / (2 * maximum score) * 100.
const combinedPercentage = computed(() => sectionScores.value.combinedPercentage)

const combinedWeightedScore = computed(() => sectionScores.value.combinedWeightedScore)

// Legacy values are retained so any existing parent/reference code outside this page is not broken.
const totalScore = computed(() => {
  return ratings.value.reduce((sum, rating) => {
    const value =
      props.canEditManager && rating.managerRating
        ? Number(rating.managerRating)
        : Number(rating.employeeRating) || 0
    return sum + value
  }, 0)
})

const percentage = computed(() =>
  maxScore.value > 0 ? (totalScore.value / maxScore.value) * 100 : 0,
)

const weightedScore = computed(() =>
  maxScore.value > 0 ? (totalScore.value / maxScore.value) * 30 : 0,
)

defineExpose({
  // New independent calculations
  maxScore,
  employeeTotalScore,
  employeePercentage,
  employeeWeightedScore,
  hasManagerRatings,
  managerTotalScore,
  managerPercentage,
  managerWeightedScore,
  combinedPercentage,
  combinedWeightedScore,
  // Existing names kept for backwards compatibility
  totalScore,
  weightedScore,
  percentage,
})
</script>
