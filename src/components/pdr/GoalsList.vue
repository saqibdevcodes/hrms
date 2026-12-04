<template>
  <div
    class="bg-white dark:bg-gray-800 rounded-sm shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
  >
    <!-- Header -->
    <div
      class="bg-gradient-to-r from-emerald-600 to-green-600 px-5 py-3.5 flex items-center justify-between"
    >
      <h2 class="text-lg font-bold text-white tracking-tight">
        Part 2: Review of Position Goals & Tasks
      </h2>
      <span
        class="px-2.5 py-0.5 bg-white/20 rounded-md text-white text-xs font-semibold backdrop-blur-sm"
      >
        Weightage: 70%
      </span>
    </div>

    <!-- Goals/Tasks List -->
    <div class="p-4 space-y-3">
      <TransitionGroup name="list">
        <div
          v-for="(goal, index) in goals"
          :key="goal.id"
          class="p-4 bg-gray-50 dark:bg-gray-900/40 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 transition-all duration-200"
        >
          <!-- Goal Row Header -->
          <div
            class="flex items-center justify-between border-b border-gray-200 dark:border-gray-700/60 pb-2 mb-3"
          >
            <h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Goal / Task #{{ index + 1 }}
            </h3>
            <button
              v-if="canManageGoals && goals.length > 1"
              @click="removeGoal(index)"
              class="text-gray-400 hover:text-red-500 dark:hover:text-red-400 p-1 rounded-md hover:bg-gray-200/50 dark:hover:bg-gray-800 transition-colors"
              title="Remove goal"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>

          <!-- Compact Input Layout -->
          <div class="grid lg:grid-cols-12 gap-4">
            <!-- Description -->
            <div class="lg:col-span-6">
              <label class="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
                Description <span class="text-red-500">*</span>
              </label>
              <textarea
                v-model="goal.description"
                @input="$emit('update:modelValue', [...goals])"
                :disabled="!canEditEmployee"
                rows="2"
                required
                placeholder="Describe the goal, expectations, and actual metrics achieved..."
                class="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed text-sm resize-none"
                :class="{
                  'border-red-400 focus:ring-red-500/20 focus:border-red-500':
                    !goal.description && canEditEmployee,
                }"
              ></textarea>
            </div>

            <!-- Ratings -->
            <div class="lg:col-span-6 grid sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1"
                  >Employee Rating</label
                >
                <select
                  v-model="goal.employeeRating"
                  @change="$emit('update:modelValue', [...goals])"
                  :disabled="!canEditEmployee"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500/20 text-sm font-medium dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                  :class="getRatingClass(goal.employeeRating)"
                >
                  <option value="">Select Rating</option>
                  <option v-for="n in 7" :key="n" :value="n">
                    {{ n }} - {{ getRatingLabel(n) }}
                  </option>
                </select>
              </div>

              <div v-if="showManagerColumn">
                <label class="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1"
                  >Manager Rating</label
                >
                <select
                  v-model="goal.managerRating"
                  @change="$emit('update:modelValue', [...goals])"
                  :disabled="!canEditManager"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500/20 text-sm font-medium dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                  :class="getRatingClass(goal.managerRating)"
                >
                  <option value="">Select Rating</option>
                  <option v-for="n in 7" :key="n" :value="n">
                    {{ n }} - {{ getRatingLabel(n) }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </TransitionGroup>

      <!-- Action Footer Buttons -->
      <button
        v-if="canManageGoals"
        @click="addGoal"
        class="w-full py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50/40 dark:hover:bg-emerald-900/10 transition-all flex items-center justify-center gap-1.5 text-sm font-medium"
      >
        <svg
          class="w-4 h-4"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Add Goal/Task
      </button>

      <div
        v-if="canEditManager && !canEditEmployee"
        class="p-3 bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/50 rounded-lg text-blue-700 dark:text-blue-300 text-xs flex items-start gap-2"
      >
        <svg
          class="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span
          ><strong>Manager Note:</strong> You are evaluating goals locked by the employee.
          Structural changes are disabled.</span
        >
      </div>
    </div>

    <!-- Overall Remarks Section -->
    <div
      class="p-4 bg-gray-50/50 dark:bg-gray-900/20 border-t border-gray-200 dark:border-gray-700 grid md:grid-cols-2 gap-4"
    >
      <div>
        <label
          class="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5"
        >
          Employee Remarks
        </label>
        <textarea
          v-model="employeeRemarks"
          @input="$emit('update:employeeRemarks', employeeRemarks)"
          :disabled="!canEditEmployee"
          rows="3"
          placeholder="Overall structural performance comments..."
          class="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500/20 dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed resize-none"
        ></textarea>
      </div>

      <div v-if="showManagerColumn">
        <label
          class="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5"
        >
          Line Manager Remarks
        </label>
        <textarea
          v-model="managerRemarks"
          @input="$emit('update:managerRemarks', managerRemarks)"
          :disabled="!canEditManager"
          rows="3"
          placeholder="Line manager performance summary assessment comments..."
          class="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500/20 dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed resize-none"
        ></textarea>
      </div>
    </div>

    <!-- Independent Employee / Manager / Combined Metrics -->
    <div class="px-4 py-4 bg-gray-50 dark:bg-gray-900/60 border-t border-gray-200 dark:border-gray-700 space-y-3">
      <!-- Employee Score -->
      <div class="rounded-lg border border-emerald-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-gray-800/60 overflow-hidden">
        <div class="px-3 py-2 bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-between">
          <p class="text-xs font-bold text-emerald-800 dark:text-emerald-300">Employee Score</p>
          <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">70% quota</span>
        </div>
        <div class="grid grid-cols-3 divide-x divide-gray-100 dark:divide-gray-700 text-center py-3">
          <div>
            <span class="block text-[10px] uppercase font-bold tracking-wider text-gray-400 dark:text-gray-500">Total Score</span>
            <span class="text-xl font-extrabold text-gray-800 dark:text-gray-200">
              {{ employeeTotalScore }} <span class="text-xs font-normal text-gray-400">/ {{ maxScore }}</span>
            </span>
          </div>
          <div>
            <span class="block text-[10px] uppercase font-bold tracking-wider text-gray-400 dark:text-gray-500">Percentage</span>
            <span class="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">{{ employeePercentage.toFixed(1) }}%</span>
          </div>
          <div>
            <span class="block text-[10px] uppercase font-bold tracking-wider text-gray-400 dark:text-gray-500">Weighted Score</span>
            <span class="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {{ employeeWeightedScore.toFixed(2) }} <span class="text-xs font-normal text-gray-400">/ 70</span>
            </span>
          </div>
        </div>
      </div>

      <!-- Manager Score -->
      <div
        v-if="showManagerColumn"
        class="rounded-lg border border-blue-200/80 dark:border-blue-900/50 bg-white/80 dark:bg-gray-800/60 overflow-hidden"
      >
        <div class="px-3 py-2 bg-blue-50 dark:bg-blue-950/20 flex items-center justify-between">
          <p class="text-xs font-bold text-blue-800 dark:text-blue-300">Manager Score</p>
          <span class="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">70% quota</span>
        </div>
        <div class="grid grid-cols-3 divide-x divide-gray-100 dark:divide-gray-700 text-center py-3">
          <div>
            <span class="block text-[10px] uppercase font-bold tracking-wider text-gray-400 dark:text-gray-500">Total Score</span>
            <span class="text-xl font-extrabold text-gray-800 dark:text-gray-200">
              <template v-if="hasManagerRatings">
                {{ managerTotalScore }} <span class="text-xs font-normal text-gray-400">/ {{ maxScore }}</span>
              </template>
              <template v-else>—</template>
            </span>
          </div>
          <div>
            <span class="block text-[10px] uppercase font-bold tracking-wider text-gray-400 dark:text-gray-500">Percentage</span>
            <span class="text-xl font-extrabold text-blue-600 dark:text-blue-400">
              {{ hasManagerRatings ? `${managerPercentage.toFixed(1)}%` : '—' }}
            </span>
          </div>
          <div>
            <span class="block text-[10px] uppercase font-bold tracking-wider text-gray-400 dark:text-gray-500">Weighted Score</span>
            <span class="text-xl font-extrabold text-blue-600 dark:text-blue-400">
              <template v-if="hasManagerRatings">
                {{ managerWeightedScore.toFixed(2) }} <span class="text-xs font-normal text-gray-400">/ 70</span>
              </template>
              <template v-else>—</template>
            </span>
          </div>
        </div>
      </div>

      <!-- Combined Goals Score -->
      <div
        v-if="showManagerColumn && hasManagerRatings"
        class="rounded-lg border border-teal-200 dark:border-teal-900/50 bg-gradient-to-r from-teal-50/80 to-emerald-50/80 dark:from-teal-950/20 dark:to-emerald-950/20 p-3"
      >
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p class="text-xs font-bold text-gray-900 dark:text-white">Combined Goals & Tasks</p>
            <p class="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
              Employee + Manager normalized back to a 100% scale.
            </p>
          </div>
          <div class="flex items-center gap-5 text-right">
            <div>
              <p class="text-[10px] uppercase font-bold tracking-wider text-gray-400">Combined Percentage</p>
              <p class="text-xl font-extrabold text-teal-600 dark:text-teal-400">{{ combinedPercentage.toFixed(1) }}%</p>
            </div>
            <div>
              <p class="text-[10px] uppercase font-bold tracking-wider text-gray-400">Combined 70% Score</p>
              <p class="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {{ combinedWeightedScore.toFixed(2) }} <span class="text-xs font-normal text-gray-400">/ 70</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="text-[11px] text-gray-400 dark:text-gray-500 italic text-right">
        Employee and Manager are calculated independently; combined results remain normalized to 100% before applying the 70% section weight.
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { calculateGoalsSectionScores, getRatingLabel } from '../../utils/pdrCalculations'

interface Goal {
  id: string | number
  description: string
  employeeRating: number | string
  managerRating: number | string
}

interface Props {
  modelValue: Goal[]
  employeeRemarks: string
  managerRemarks?: string
  canEdit?: boolean
  canEditEmployee: boolean
  canEditManager: boolean
  showManagerColumn: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: Goal[]): void
  (e: 'update:employeeRemarks', value: string): void
  (e: 'update:managerRemarks', value: string): void
}>()

const goals = ref<Goal[]>(props.modelValue)
const employeeRemarks = ref(props.employeeRemarks)
const managerRemarks = ref(props.managerRemarks || '')

const canManageGoals = computed(() => props.canEditEmployee)

watch(
  () => props.modelValue,
  (newValue) => {
    goals.value = newValue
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

const getRatingClass = (rating: number | string) => {
  const value = Number(rating)
  if (!value) return ''
  if (value >= 6)
    return 'bg-green-50 dark:bg-green-900/20 border-green-500 text-green-700 dark:text-green-300'
  if (value >= 4)
    return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500 text-yellow-700 dark:text-yellow-300'
  return 'bg-red-50 dark:bg-red-900/20 border-red-500 text-red-700 dark:text-red-300'
}

// All score calculations live in the shared pdrCalculations module so the
// details page, other views and the HR Excel export apply identical formulas.
const sectionScores = computed(() => calculateGoalsSectionScores(goals.value))

const maxScore = computed(() => sectionScores.value.maxScore)

// Employee goals are always scored independently.
const employeeTotalScore = computed(() => sectionScores.value.employeeTotalScore)

const employeePercentage = computed(() => sectionScores.value.employeePercentage)

const employeeWeightedScore = computed(() => sectionScores.value.employeeWeightedScore)

// Manager goals are scored independently against the same maximum.
const hasManagerRatings = computed(() => sectionScores.value.hasManagerRatings)

const managerTotalScore = computed(() => sectionScores.value.managerTotalScore)

const managerPercentage = computed(() => sectionScores.value.managerPercentage)

const managerWeightedScore = computed(() => sectionScores.value.managerWeightedScore)

// Combined result is normalized to 100% using both complete score capacities.
const combinedPercentage = computed(() => sectionScores.value.combinedPercentage)

const combinedWeightedScore = computed(() => sectionScores.value.combinedWeightedScore)

// Legacy values are retained to avoid breaking any existing references outside this page.
const totalScore = computed(() => {
  return goals.value.reduce((sum, goal) => {
    const value =
      goal.managerRating !== '' && goal.managerRating !== undefined
        ? Number(goal.managerRating)
        : Number(goal.employeeRating) || 0
    return sum + value
  }, 0)
})

const percentage = computed(() =>
  maxScore.value > 0 ? (totalScore.value / maxScore.value) * 100 : 0,
)

const weightedScore = computed(() =>
  maxScore.value > 0 ? (totalScore.value / maxScore.value) * 70 : 0,
)

const addGoal = () => {
  const newGoal: Goal = {
    id: `goal-${Date.now()}`,
    description: '',
    employeeRating: '',
    managerRating: '',
  }
  goals.value = [...goals.value, newGoal]
  emit('update:modelValue', goals.value)
}

const removeGoal = (index: number) => {
  if (confirm('Are you sure you want to remove this goal/task?')) {
    const updated = [...goals.value]
    updated.splice(index, 1)
    goals.value = updated
    emit('update:modelValue', goals.value)
  }
}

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

<style scoped>
.list-enter-active,
.list-leave-active {
  transition: all 0.2s ease-out;
}
.list-enter-from {
  opacity: 0;
  transform: scale(0.98) translateY(-4px);
}
.list-leave-to {
  opacity: 0;
  transform: scale(0.98) translateY(4px);
}
</style>
