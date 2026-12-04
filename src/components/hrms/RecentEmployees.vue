<template>
  <div class="rounded-md border border-gray-150 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
    <!-- Header Block -->
    <div class="mb-3.5 flex items-center justify-between">
      <h4 class="text-sm font-bold text-gray-800 dark:text-gray-200">Recent Employees</h4>
      <RouterLink
        to="/employees"
        class="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
      >
        View All
      </RouterLink>
    </div>

    <!-- AG Grid Container -->
    <div class="w-full overflow-hidden">
      <AgGridVue
        :rowData="dashboardStore.recentEmployees"
        :columnDefs="columnDefs"
        :gridOptions="gridOptions"
        :loading="dashboardStore.loading"
        :theme="isDarkMode ? myTheme : themeQuartz"
        class="ag-theme-alpine text-xs"
        style="height: 245px; width: 100%"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDashboardStore } from '../../stores/dashboardStore'
import { AgGridVue } from 'ag-grid-vue3'
import { colorSchemeDarkBlue, themeQuartz } from 'ag-grid-community'
import { useTheme } from '../layout/ThemeProvider.vue'

const dashboardStore = useDashboardStore()
const { isDarkMode } = useTheme()

// Customizing AG Grid theme variables to match borderless dashboard designs
const myTheme = themeQuartz.withPart(colorSchemeDarkBlue)

const columnDefs = [
  {
    headerName: 'Name',
    flex: 1.2,
    cellRenderer: (params: any) => {
      if (!params.data) return ''
      // Swapped the pill badge for clean text with a prominent weight alignment
      return `<div class="font-semibold text-gray-800 dark:text-gray-200">
        ${params.data.firstName || ''} ${params.data.lastName || ''}
      </div>`
    },
  },
  {
    headerName: 'Email',
    field: 'email',
    flex: 1.3,
    cellClass: 'text-gray-500 dark:text-gray-400',
  },
  {
    headerName: 'Phone',
    field: 'phone',
    flex: 1,
    cellClass: 'text-gray-500 dark:text-gray-400',
  },
  {
    headerName: 'Joined On',
    flex: 1,
    cellRenderer: (params: any) => {
      if (!params.data?.createdAt) return ''
      // Retained a clean, subtle neutral tag for the date badge marker
      return `<div class="inline-flex items-center rounded bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 px-1.5 py-0.5 text-[11px] font-medium text-gray-600 dark:text-gray-400">
        ${new Date(params.data.createdAt).toLocaleDateString()}
      </div>`
    },
  },
]

// Global layout definitions for AG Grid to remove bulkiness
const gridOptions = {
  rowHeight: 50,
  headerHeight: 50,
  suppressCellFocus: true,
  domLayout: 'autoHeight' as const,
}
</script>

<style scoped>
/* Optional clean overrides to match borderless dashboard card look */
:deep(.ag-root-wrapper) {
  border: none !important;
  background: transparent !important;
}
:deep(.ag-header) {
  background-color: transparent !important;
  border-bottom: 1px solid rgba(229, 231, 235, 0.6) !important;
}
.dark :deep(.ag-header) {
  border-bottom: 1px solid rgba(31, 41, 55, 0.6) !important;
}
:deep(.ag-row) {
  border-bottom: 1px solid rgba(229, 231, 235, 0.3) !important;
}
.dark :deep(.ag-row) {
  border-bottom: 1px solid rgba(31, 41, 55, 0.3) !important;
}
</style>
