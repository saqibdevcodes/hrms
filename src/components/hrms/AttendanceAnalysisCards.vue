<template>
  <div
    class="rounded-md border border-gray-150 bg-white p-3.5 dark:border-gray-800 dark:bg-gray-900"
  >
    <!-- Header Row -->
    <div class="mb-3 flex items-center justify-between">
      <div>
        <h3 class="text-sm font-bold text-gray-800 dark:text-gray-200">Attendance Analysis</h3>
        <p class="text-xs text-gray-400 dark:text-gray-500">
          Present, absent, late, half day and WFH counts
        </p>
      </div>
      <button
        @click="attendanceStore.fetchDailyAnalysis()"
        :disabled="isLoading"
        class="rounded-md bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 px-2.5 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
      >
        {{ isLoading ? 'Loading...' : 'Refresh' }}
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="text-xs text-gray-400 p-2 text-center">
      Loading attendance analysis...
    </div>

    <!-- Cards Grid -->
    <!-- Cards Grid -->
    <div
      v-else-if="dailyAnalysis.length"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2"
    >
      <div
        v-for="day in dailyAnalysis"
        :key="day.date"
        class="flex flex-col justify-between p-2 rounded-lg border border-gray-100 bg-gray-50/50 dark:border-gray-800/60 dark:bg-gray-800/30"
      >
        <!-- Date -->
        <span class="text-xs font-semibold text-gray-700 dark:text-gray-300">
          {{ formatDate(day.date) }}
        </span>

        <!-- Metrics Stack -->
        <div class="mt-1.5 space-y-1">
          <!-- <div
            class="flex items-center justify-between text-[11px] text-gray-400 dark:text-gray-500"
          >
            <span>Total:</span>
            <span class="font-medium text-gray-700 dark:text-gray-300">
              {{ day.total }}
            </span>
          </div> -->

          <div
            class="flex items-center justify-between text-[11px] px-1 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400"
          >
            <span>Present:</span>
            <span class="font-bold">
              {{ day.present }}
              <span class="font-medium">({{ day.presentPercentage }}%)</span>
            </span>
          </div>

          <div
            class="flex items-center justify-between text-[11px] px-1 py-0.5 rounded bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400"
          >
            <span>Absent:</span>
            <span class="font-bold">
              {{ day.absent }}
              <span class="font-medium">({{ day.absentPercentage }}%)</span>
            </span>
          </div>

          <div
            class="flex items-center justify-between text-[11px] px-1 py-0.5 rounded bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400"
          >
            <span>Late:</span>
            <span class="font-bold">{{ day.late }}</span>
          </div>

          <div
            class="flex items-center justify-between text-[11px] px-1 py-0.5 rounded bg-orange-50 dark:bg-orange-950/20 text-orange-700 dark:text-orange-400"
          >
            <span>Half Day:</span>
            <span class="font-bold">{{ day.halfDay }}</span>
          </div>

          <!-- <div
            class="flex items-center justify-between text-[11px] px-1 py-0.5 rounded bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400"
          >
            <span>WFH:</span>
            <span class="font-bold">{{ day.workFromHome }}</span>
          </div> -->
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-xs text-gray-400 p-2 text-center">
      No daily attendance analysis available.
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAttendanceStore } from '@/stores/attendanceStore'

const attendanceStore = useAttendanceStore()

const dailyAnalysis = computed(() => attendanceStore.dailyAnalysis)
const isLoading = computed(() => attendanceStore.dailyAnalysisLoading)

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

onMounted(async () => {
  if (!attendanceStore.dailyAnalysis.length) {
    await attendanceStore.fetchDailyAnalysis()
  }
})
</script>
