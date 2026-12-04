<template>
  <div class="rounded-md border border-gray-150 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
    <!-- Header Block -->
    <div class="mb-4 flex items-center justify-between gap-3">
      <div>
        <h3 class="text-base font-bold text-gray-800 dark:text-gray-200">
          Department-wise Employee Strength
        </h3>
        <p class="text-xs text-gray-400 dark:text-gray-500">
          Distribution of employees across active departments
        </p>
      </div>
      <div
        class="inline-flex items-center rounded-md bg-gray-50 border border-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-600 dark:bg-gray-800/40 dark:border-gray-700 dark:text-gray-400"
      >
        Total: {{ totalEmployeesAcrossDepartments }}
      </div>
    </div>

    <!-- Chart Block -->
    <div v-if="chartSeries[0].data.length > 0" class="max-w-full overflow-x-auto custom-scrollbar">
      <!-- Increased height slightly to handle the full list of departments nicely -->
      <div class="min-w-[620px]">
        <VueApexCharts type="bar" height="340" :options="chartOptions" :series="chartSeries" />
      </div>
    </div>

    <!-- Empty Block -->
    <div
      v-else
      class="rounded-lg border border-dashed border-gray-200 dark:border-gray-800 px-4 py-8 text-center text-xs text-gray-400 dark:text-gray-500"
    >
      No department data available yet.
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VueApexCharts from 'vue3-apexcharts'
import { useDashboardStore } from '../../stores/dashboardStore'

const dashboardStore = useDashboardStore()

const departmentStrengthData = computed(() => {
  if (dashboardStore.departmentStats.length > 0) {
    return dashboardStore.departmentStats
      .map((item) => ({
        name: item.departmentName,
        count: item.employeeCount,
      }))
      .filter((item) => item.count > 0)
  }

  return dashboardStore.departments
    .map((department) => ({
      name: department.name,
      count: department._count?.users ?? 0,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
})

const chartCategories = computed(() => departmentStrengthData.value.map((item) => item.name))

const chartSeries = computed(() => [
  {
    name: 'Employees',
    data: departmentStrengthData.value.map((item) => item.count),
  },
])

const totalEmployeesAcrossDepartments = computed(() =>
  departmentStrengthData.value.reduce((total, item) => total + item.count, 0).toLocaleString(),
)

const chartOptions = computed(() => ({
  chart: {
    type: 'bar',
    fontFamily: 'Outfit, sans-serif',
    toolbar: { show: false },
  },
  colors: ['#465FFF'],
  plotOptions: {
    bar: {
      horizontal: true,
      borderRadius: 4,
      borderRadiusApplication: 'end',
      barHeight: '60%', // Increased from 45% to make individual bars thicker and clearer
    },
  },
  dataLabels: {
    enabled: true,
    textAnchor: 'start',
    offsetX: 10,
    formatter: (value: number) => value.toString(),
    style: {
      fontSize: '11px',
      fontWeight: 600,
      colors: [document.documentElement.classList.contains('dark') ? '#fff' : '#111827'],
    },
  },
  theme: {
    mode: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  },
  legend: { show: false },
  xaxis: {
    categories: chartCategories.value,
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: {
      style: {
        fontSize: '11px',
        colors: '#9ca3af',
      },
    },
  },
  yaxis: {
    labels: {
      style: {
        fontSize: '11px',
        colors: '#9ca3af',
      },
    },
  },
  grid: {
    borderColor: document.documentElement.classList.contains('dark') ? '#1f2937' : '#f3f4f6',
    strokeDashArray: 4,
    xaxis: {
      lines: { show: true },
    },
    yaxis: {
      lines: { show: false },
    },
    padding: {
      top: 5,
      right: 30, // Extra right-side buffer so high values don't overflow the grid box
      bottom: 5,
      left: 10,
    },
  },
  tooltip: {
    theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
    y: {
      formatter: (value: number) => `${value} employee${value === 1 ? '' : 's'}`,
    },
  },
}))
</script>
