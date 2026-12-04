<template>
  <div class="rounded-md border border-gray-150 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
    <!-- Header Block -->
    <div class="mb-3.5 flex items-center justify-between">
      <h4 class="text-sm font-bold text-gray-800 dark:text-gray-200">Recent Leave Requests</h4>
      <RouterLink
        to="/leave-management"
        class="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
      >
        View All
      </RouterLink>
    </div>

    <!-- AG Grid Container -->
    <div class="w-full overflow-hidden">
      <AgGridVue
        :rowData="dashboardStore.recentLeaveRequests"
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

const myTheme = themeQuartz.withPart(colorSchemeDarkBlue)

const columnDefs = [
  {
    headerName: 'Employee',
    flex: 1.2,
    cellRenderer: (params: any) => {
      if (!params.data?.employee) return ''
      // Replaced fragile indexing with clean, safe property accessors
      const emp = params.data.employee
      const firstName = emp.firstName || ''
      const lastName = emp.lastName || ''
      return `<div class="font-semibold text-gray-800 dark:text-gray-200">${firstName} ${lastName}</div>`
    },
  },
  {
    headerName: 'Leave Type',
    field: 'leaveType',
    width: 110,
    cellClass: 'text-gray-500 dark:text-gray-400 font-medium',
  },
  {
    headerName: 'Duration',
    flex: 1.4,
    cellRenderer: (params: any) => {
      if (!params.data?.startDate) return ''
      const start = new Date(params.data.startDate).toLocaleDateString()
      const end = new Date(params.data.endDate).toLocaleDateString()
      return `<div class="text-gray-500 dark:text-gray-400">${start} – ${end}</div>`
    },
  },
  {
    headerName: 'Days',
    field: 'days',
    width: 70,
    cellClass: 'text-gray-600 dark:text-gray-400 font-semibold text-center',
    headerClass: 'ag-right-aligned-header',
  },
  {
    headerName: 'Status',
    flex: 1,
    cellRenderer: (params: any) => {
      if (!params.data?.status) return ''
      const status = params.data.status.toLowerCase()

      // Dynamic mapping for colorful context indicators
      let statusClasses =
        'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
      if (status === 'approved' || status === 'accepted') {
        statusClasses =
          'bg-emerald-50 text-emerald-700 border-emerald-200/60 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
      } else if (status === 'pending') {
        statusClasses =
          'bg-amber-50 text-amber-700 border-amber-200/60 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30'
      } else if (status === 'rejected' || status === 'cancelled') {
        statusClasses =
          'bg-red-50 text-red-700 border-red-200/60 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30'
      }

      return `<div class="inline-flex items-center justify-center rounded border px-2 py-0.5 text-[11px] font-bold capitalize ${statusClasses}">
        ${status}
      </div>`
    },
  },
]

import type { GridOptions } from 'ag-grid-community'

const gridOptions: GridOptions = {
  rowHeight: 48,
  headerHeight: 48,
  suppressCellFocus: true,
  domLayout: 'autoHeight',
}
</script>

<style scoped>
/* Consistent borderless structure integration rules */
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
