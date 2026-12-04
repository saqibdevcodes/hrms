<template>
  <div
    class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
  >
    <div class="flex items-center justify-between mb-6">
      <h4 class="text-lg font-semibold text-gray-800 dark:text-white/90">Today's Attendance</h4>
      <div class="flex items-center space-x-3">
        <span class="text-sm text-gray-500 dark:text-gray-400">{{ getCurrentDate() }}</span>
      </div>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-green-50 rounded-lg dark:bg-green-900/20">
        <div
          class="flex items-center justify-center w-12 h-12 mx-auto mb-3 bg-green-100 rounded-full dark:bg-green-900/40"
        >
          <svg
            class="w-6 h-6 text-green-600 dark:text-green-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M5 13l4 4L19 7"
            ></path>
          </svg>
        </div>
        <h5 class="text-xl font-bold text-green-600 dark:text-green-400">
          {{
            dashboardStore.loading
              ? '...'
              : dashboardStore.dashboardStats.presentToday.toLocaleString()
          }}
        </h5>
        <p class="text-sm text-gray-600 dark:text-gray-300">Present</p>
      </div>

      <div class="text-center p-4 bg-red-50 rounded-lg dark:bg-red-900/20">
        <div
          class="flex items-center justify-center w-12 h-12 mx-auto mb-3 bg-red-100 rounded-full dark:bg-red-900/40"
        >
          <svg
            class="w-6 h-6 text-red-600 dark:text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            ></path>
          </svg>
        </div>
        <h5 class="text-xl font-bold text-red-600 dark:text-red-400">
          {{
            dashboardStore.loading
              ? '...'
              : Math.max(
                  0,
                  dashboardStore.dashboardStats.totalEmployees -
                    dashboardStore.dashboardStats.presentToday -
                    dashboardStore.dashboardStats.onLeave,
                ).toLocaleString()
          }}
        </h5>
        <p class="text-sm text-gray-600 dark:text-gray-300">Absent</p>
      </div>

      <div class="text-center p-4 bg-yellow-50 rounded-lg dark:bg-yellow-900/20">
        <div
          class="flex items-center justify-center w-12 h-12 mx-auto mb-3 bg-yellow-100 rounded-full dark:bg-yellow-900/40"
        >
          <svg
            class="w-6 h-6 text-yellow-600 dark:text-yellow-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
        </div>
        <h5 class="text-xl font-bold text-yellow-600 dark:text-yellow-400">
          {{
            dashboardStore.loading
              ? '...'
              : (dashboardStore.dashboardStats.presentToday * 0.05).toFixed(0)
          }}
        </h5>
        <p class="text-sm text-gray-600 dark:text-gray-300">Late</p>
      </div>

      <div class="text-center p-4 bg-blue-50 rounded-lg dark:bg-blue-900/20">
        <div
          class="flex items-center justify-center w-12 h-12 mx-auto mb-3 bg-blue-100 rounded-full dark:bg-blue-900/40"
        >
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
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            ></path>
          </svg>
        </div>
        <h5 class="text-xl font-bold text-blue-600 dark:text-blue-400">
          {{
            dashboardStore.loading ? '...' : dashboardStore.dashboardStats.onLeave.toLocaleString()
          }}
        </h5>
        <p class="text-sm text-gray-600 dark:text-gray-300">On Leave</p>
      </div>
    </div>

    <div class="pt-6 border-t border-gray-200 dark:border-gray-700">
      <div class="grid grid-cols-1 gap-4">
        <div>
          <div class="flex items-center justify-between text-sm mb-2">
            <span class="text-gray-500 dark:text-gray-400">Attendance Rate</span>
            <span class="font-semibold text-green-600 dark:text-green-400">
              {{ dashboardStore.loading ? '...' : `${attendanceRate}%` }}
            </span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
            <div
              class="bg-green-600 h-2 rounded-full"
              :style="{ width: `${attendanceRate}%` }"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDashboardStore } from '../../stores/dashboardStore'

const dashboardStore = useDashboardStore()

// Computed properties
const attendanceRate = computed(() => {
  if (dashboardStore.dashboardStats.totalEmployees === 0) return '0.0'
  const rate =
    (dashboardStore.dashboardStats.presentToday / dashboardStore.dashboardStats.totalEmployees) *
    100
  return rate.toFixed(1)
})

const getCurrentDate = () => {
  const today = new Date()
  return today.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
</script>
