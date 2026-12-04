<template>
  <component
    :is="
      authStore.isSuperAdmin
        ? SuperAdminLayout
        : authStore.isAdmin || authStore.isHR
          ? AdminLayout
          : UserLayout
    "
  >
    <div class="space-y-2">
      <!-- Modernized Header Section -->
      <div
        class="rounded-md border border-gray-150 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
      >
        <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <!-- Title Block -->
          <div>
            <h1 class="text-base font-bold text-gray-800 dark:text-gray-200">
              Employee Management
            </h1>
            <p class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              Manage employee records and information
            </p>
          </div>

          <!-- Debounced Search Bar -->
          <div class="relative flex-1 max-w-md my-1 lg:my-0">
            <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <svg
                class="h-4 w-4 text-gray-400 dark:text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              v-model="searchQuery"
              @input="onSearchInput"
              type="text"
              placeholder="Search by name, ID, department, position..."
              class="w-full rounded-md border border-gray-200 bg-gray-50/50 pl-9 pr-8 py-1.5 text-xs text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:placeholder-gray-500 dark:focus:bg-gray-900 transition-all"
            />
            <button
              v-if="searchQuery"
              @click="clearSearch"
              class="absolute inset-y-0 right-0 flex items-center pr-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              title="Clear search"
            >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- Consolidated Action Buttons Bar -->
          <div class="flex flex-wrap items-center gap-2">
            <!-- Export Selected Button -->
            <button
              v-if="employeeStore.selectedEmployees.length > 0"
              @click="employeeStore.handleExportSelected"
              class="inline-flex items-center px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-emerald-700 rounded-md transition-colors dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30"
            >
              <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                ></path>
              </svg>
              Export Selected ({{ employeeStore.selectedEmployees.length }})
            </button>

            <!-- Export All Button -->
            <button
              @click="employeeStore.handleExportAll"
              :disabled="employeeStore.isExporting"
              class="inline-flex items-center px-2.5 py-1.5 bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600 rounded-md hover:bg-gray-100 disabled:opacity-60 disabled:cursor-not-allowed transition-colors dark:bg-gray-800/40 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
            >
              <svg
                v-if="employeeStore.isExporting"
                class="animate-spin -ml-0.5 mr-1.5 h-3.5 w-3.5 text-gray-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <svg
                v-else
                class="w-4 h-4 mr-1.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                ></path>
              </svg>
              {{ employeeStore.isExporting ? 'Exporting...' : 'Export All' }}
            </button>

            <!-- Bulk Import Template Button -->
            <button
              @click="handleDownloadBulkTemplate"
              :disabled="isDownloadingTemplate"
              class="inline-flex items-center px-2.5 py-1.5 bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600 rounded-md hover:bg-gray-100 disabled:opacity-60 disabled:cursor-not-allowed transition-colors dark:bg-gray-800/40 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
              title="View instructions and download the bulk employee Excel template"
            >
              <svg
                v-if="isDownloadingTemplate"
                class="animate-spin -ml-0.5 mr-1.5 h-3.5 w-3.5 text-gray-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <svg
                v-else
                class="w-4 h-4 mr-1.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                ></path>
              </svg>
              {{ isDownloadingTemplate ? 'Generating...' : 'Bulk Import Template' }}
            </button>

            <!-- Hidden File Input & Upload Action -->
            <input
              ref="fileInput"
              type="file"
              accept=".xlsx,.xls"
              @change="handleFileSelect"
              class="hidden"
            />
            <button
              @click="fileInput?.click()"
              :disabled="isUploadingFile"
              class="inline-flex items-center px-2.5 py-1.5 bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600 rounded-md hover:bg-gray-100 disabled:opacity-60 disabled:cursor-not-allowed transition-colors dark:bg-gray-800/40 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
              title="Upload filled Excel file for bulk employee import"
            >
              <svg
                v-if="isUploadingFile"
                class="animate-spin -ml-0.5 mr-1.5 h-3.5 w-3.5 text-gray-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <svg
                v-else
                class="w-4 h-4 mr-1.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                ></path>
              </svg>
              {{ isUploadingFile ? 'Processing...' : 'Upload Bulk Import' }}
            </button>

            <!-- Primary Add Button -->
            <RouterLink to="/add-employee">
              <button
                class="inline-flex items-center px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white rounded-md transition-colors shadow-sm"
              >
                <PlusIcon class="w-4 h-4 mr-1" />
                Add Employee
              </button>
            </RouterLink>
          </div>
        </div>
      </div>

      <!-- Modern Flat Style Statistics Cards Grid -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
        <!-- Total Card -->
        <div
          class="flex items-center p-3 rounded-md border border-gray-100 bg-white dark:border-gray-800/60 dark:bg-gray-800/30"
        >
          <div
            class="p-2 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg"
          >
            <UserGroupIcon class="w-4 h-4" />
          </div>
          <div class="ml-3">
            <p
              class="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              Total
            </p>
            <p class="text-base font-bold text-gray-800 dark:text-gray-200 leading-none mt-0.5">
              {{ totalEmployees }}
            </p>
          </div>
        </div>

        <!-- Active Card -->
        <div
          class="flex items-center p-3 rounded-md border border-gray-100 bg-white dark:border-gray-800/60 dark:bg-gray-800/30"
        >
          <div
            class="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg"
          >
            <CheckIcon class="w-4 h-4" />
          </div>
          <div class="ml-3">
            <p
              class="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              Active
            </p>
            <p class="text-base font-bold text-gray-800 dark:text-gray-200 leading-none mt-0.5">
              {{ activeEmployees }}
            </p>
          </div>
        </div>

        <!-- On Leave Card -->
        <div
          class="flex items-center p-3 rounded-md border border-gray-100 bg-white dark:border-gray-800/60 dark:bg-gray-800/30"
        >
          <div
            class="p-2 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-lg"
          >
            <CalenderIcon class="w-4 h-4" />
          </div>
          <div class="ml-3">
            <p
              class="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              On Leave
            </p>
            <p class="text-base font-bold text-gray-800 dark:text-gray-200 leading-none mt-0.5">
              {{ onLeaveEmployees }}
            </p>
          </div>
        </div>

        <!-- New This Month Card -->
        <div
          class="flex items-center p-3 rounded-md border border-gray-100 bg-white dark:border-gray-800/60 dark:bg-gray-800/30"
        >
          <div
            class="p-2 bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 rounded-lg"
          >
            <UserCircleIcon class="w-4 h-4" />
          </div>
          <div class="ml-3">
            <p
              class="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider"
            >
              New This Month
            </p>
            <p class="text-base font-bold text-gray-800 dark:text-gray-200 leading-none mt-0.5">
              {{ newThisMonth }}
            </p>
          </div>
        </div>
      </div>

      <!-- Main Data Grid Section -->
      <div class="w-full overflow-hidden rounded-lg dark:border-gray-800 dark:bg-gray-900">
        <AgGridVue
          :rowData="employeeStore.employees"
          :columnDefs="columnDefs"
          class="ag-theme-alpine text-xs"
          :style="{ height: '500px', width: '100%' }"
          @grid-ready="gridReady"
          @selection-changed="onSelectionChanged"
          :loading="employeeStore.isLoading"
          :rowSelection="'multiple'"
          :suppressRowClickSelection="true"
          :gridOptions="gridOptions"
          :theme="isDarkMode ? myTheme : themeQuartz"
        />

        <!-- Streamlined Pagination Bar -->
        <div
          class="flex flex-wrap items-center justify-between gap-3 px-3 py-2 border-t border-gray-100 dark:border-gray-800 bg-gray-50/40 dark:bg-gray-900/40"
        >
          <div class="flex items-center space-x-2">
            <span class="text-xs text-gray-400 dark:text-gray-500">Rows per page:</span>
            <select
              v-model.number="employeeStore.filters.limit"
              @change="onPageSizeChange"
              class="text-xs border border-gray-200 dark:border-gray-700 rounded px-1.5 py-0.5 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option v-for="size in [10, 20, 50, 100]" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
          </div>
          <div class="flex items-center space-x-1">
            <span class="text-xs text-gray-400 dark:text-gray-500 mr-2">
              Page
              <strong class="text-gray-700 dark:text-gray-300 font-semibold">{{
                employeeStore.filters.page
              }}</strong>
              of
              <strong class="text-gray-700 dark:text-gray-300 font-semibold">{{
                totalPages
              }}</strong>
              &nbsp;·&nbsp; {{ employeeStore.totalRecords }} records
            </span>
            <button
              @click="goToPage(1)"
              :disabled="employeeStore.filters.page === 1 || employeeStore.isLoading"
              class="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed text-gray-500"
              title="First page"
            >
              «
            </button>
            <button
              @click="goToPage(employeeStore.filters.page - 1)"
              :disabled="employeeStore.filters.page === 1 || employeeStore.isLoading"
              class="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed text-gray-500"
              title="Previous page"
            >
              ‹
            </button>
            <template v-for="p in visiblePages" :key="p">
              <span v-if="p === '...'" class="px-1 text-gray-300 dark:text-gray-600">…</span>
              <button
                v-else
                @click="goToPage(p as number)"
                :disabled="employeeStore.isLoading"
                :class="[
                  'min-w-[1.75rem] h-6 px-1.5 rounded text-xs font-semibold transition-colors',
                  p === employeeStore.filters.page
                    ? 'bg-blue-600 text-white'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400',
                ]"
              >
                {{ p }}
              </button>
            </template>
            <button
              @click="goToPage(employeeStore.filters.page + 1)"
              :disabled="employeeStore.filters.page >= totalPages || employeeStore.isLoading"
              class="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed text-gray-500"
              title="Next page"
            >
              ›
            </button>
            <button
              @click="goToPage(totalPages)"
              :disabled="employeeStore.filters.page >= totalPages || employeeStore.isLoading"
              class="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed text-gray-500"
              title="Last page"
            >
              »
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Bulk Import Preview Modal Container -->
    <div
      v-if="employeeStore.showBulkImportPreview"
      class="fixed inset-0 bg-gray-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
      @click.self="closeBulkImportPreview"
    >
      <div
        class="bg-white dark:bg-gray-900 rounded-md shadow-2xl max-w-6xl w-full max-h-[85vh] border border-gray-150 dark:border-gray-800 overflow-hidden flex flex-col"
      >
        <!-- Modal Header -->
        <div
          class="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center"
        >
          <div>
            <h2 class="text-sm font-bold text-gray-800 dark:text-gray-200">Bulk Import Preview</h2>
            <p class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              Review rows before executing import updates.
            </p>
          </div>
          <button
            @click="closeBulkImportPreview"
            class="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <!-- Modal Context Statistics Info -->
        <div
          class="px-5 py-2.5 bg-gray-50/60 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-800 flex gap-6 text-center"
        >
          <div>
            <span class="text-xs font-bold text-blue-600">{{
              employeeStore.bulkImportData.length
            }}</span>
            <span class="text-[11px] text-gray-400 dark:text-gray-500 ml-1.5">Total Rows</span>
          </div>
          <div class="w-px h-3.5 bg-gray-200 dark:bg-gray-700 self-center"></div>
          <div>
            <span class="text-xs font-bold text-emerald-600">
              {{
                employeeStore.bulkImportData.length -
                Object.keys(employeeStore.bulkImportErrors).length
              }}
            </span>
            <span class="text-[11px] text-gray-400 dark:text-gray-500 ml-1.5">Valid Entries</span>
          </div>
          <div class="w-px h-3.5 bg-gray-200 dark:bg-gray-700 self-center"></div>
          <div>
            <span class="text-xs font-bold text-red-600">{{
              Object.keys(employeeStore.bulkImportErrors).length
            }}</span>
            <span class="text-[11px] text-gray-400 dark:text-gray-500 ml-1.5"
              >Errors Encountered</span
            >
          </div>
        </div>

        <!-- Table View Content -->
        <div class="flex-1 overflow-auto p-4">
          <div class="overflow-x-auto rounded-lg border border-gray-100 dark:border-gray-800">
            <table class="min-w-full divide-y divide-gray-100 dark:divide-gray-800 text-xs">
              <thead class="bg-gray-50 dark:bg-gray-900/80 sticky top-0">
                <tr>
                  <th class="px-3 py-2 text-left font-bold text-gray-500 dark:text-gray-400 w-12">
                    Row
                  </th>
                  <th class="px-3 py-2 text-left font-bold text-gray-500 dark:text-gray-400 w-24">
                    Status
                  </th>
                  <th class="px-3 py-2 text-left font-bold text-gray-500 dark:text-gray-400">
                    First Name
                  </th>
                  <th class="px-3 py-2 text-left font-bold text-gray-500 dark:text-gray-400">
                    Last Name
                  </th>
                  <th class="px-3 py-2 text-left font-bold text-gray-500 dark:text-gray-400">
                    Email
                  </th>
                  <th class="px-3 py-2 text-left font-bold text-gray-500 dark:text-gray-400">
                    Role
                  </th>
                  <th class="px-3 py-2 text-left font-bold text-gray-500 dark:text-gray-400">
                    Companies
                  </th>
                  <th class="px-3 py-2 text-left font-bold text-gray-500 dark:text-gray-400">
                    Department
                  </th>
                  <th class="px-3 py-2 text-left font-bold text-gray-500 dark:text-gray-400">
                    Errors
                  </th>
                </tr>
              </thead>
              <tbody
                class="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800"
              >
                <tr
                  v-for="(row, index) in employeeStore.bulkImportData"
                  :key="index"
                  :class="
                    employeeStore.bulkImportErrors[index] ? 'bg-red-50/30 dark:bg-red-950/10' : ''
                  "
                >
                  <td class="px-3 py-2 font-medium text-gray-400">
                    {{ row.__rowNumber || index + 2 }}
                  </td>
                  <td class="px-3 py-2 whitespace-nowrap">
                    <span
                      v-if="employeeStore.bulkImportErrors[index]"
                      class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400"
                      >Error</span
                    >
                    <span
                      v-else
                      class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400"
                      >Valid</span
                    >
                  </td>
                  <td class="px-3 py-2 text-gray-700 dark:text-gray-300">
                    {{ row['*First Name'] }}
                  </td>
                  <td class="px-3 py-2 text-gray-700 dark:text-gray-300">
                    {{ row['*Last Name'] }}
                  </td>
                  <td class="px-3 py-2 text-gray-500 dark:text-gray-400">
                    {{ row['*Email (Login Email)'] }}
                  </td>
                  <td class="px-3 py-2 text-gray-600 dark:text-gray-400">{{ row['*Role'] }}</td>
                  <td class="px-3 py-2 text-gray-600 dark:text-gray-400">
                    {{ row['*Companies (Comma-separated)'] }}
                  </td>
                  <td class="px-3 py-2 text-gray-600 dark:text-gray-400">
                    {{ row['*Department'] }}
                  </td>
                  <td class="px-3 py-2">
                    <div v-if="employeeStore.bulkImportErrors[index]" class="space-y-0.5">
                      <p
                        v-for="(error, errIndex) in employeeStore.bulkImportErrors[index]"
                        :key="errIndex"
                        class="text-red-600 dark:text-red-400 text-[11px]"
                      >
                        • {{ error }}
                      </p>
                    </div>
                    <span v-else class="text-gray-300 dark:text-gray-600 italic">None</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Modal Footer Actions -->
        <div
          class="p-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-900/60"
        >
          <button
            @click="closeBulkImportPreview"
            class="px-3 py-1.5 text-xs font-semibold text-gray-500 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            @click="handleStartImport"
            :disabled="
              Object.keys(employeeStore.bulkImportErrors).length > 0 ||
              employeeStore.isBulkImporting
            "
            class="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            <span v-if="employeeStore.isBulkImporting">Importing...</span>
            <span v-else>
              Import
              {{
                employeeStore.bulkImportData.length -
                Object.keys(employeeStore.bulkImportErrors).length
              }}
              Valid Entries
            </span>
          </button>
        </div>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import { useEmployeeStore } from '../../stores/employee'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import { PlusIcon, UserGroupIcon, CheckIcon, CalenderIcon, UserCircleIcon } from '../../icons'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import 'sweetalert2/src/sweetalert2.scss'
import { AgGridVue } from 'ag-grid-vue3'
import { colorSchemeDarkBlue, themeQuartz } from 'ag-grid-community'
import { useTheme } from '../../components/layout/ThemeProvider.vue'

const authStore = useAuthStore()
const employeeStore = useEmployeeStore()
const { isDarkMode } = useTheme()
const myTheme = themeQuartz.withPart(colorSchemeDarkBlue)

const searchQuery = ref(employeeStore.filters.search || '')
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null

const onSearchInput = () => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  searchDebounceTimer = setTimeout(() => {
    employeeStore.filters.search = searchQuery.value
    employeeStore.filters.page = 1
    employeeStore.fetchEmployees()
  }, 400)
}

const clearSearch = () => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  searchQuery.value = ''
  employeeStore.filters.search = ''
  employeeStore.filters.page = 1
  employeeStore.fetchEmployees()
}

import type { GridOptions } from 'ag-grid-community'

const gridOptions: GridOptions = {
  rowHeight: 48,
  headerHeight: 48,
  suppressCellFocus: true,
}

const columnDefs = ref([
  {
    headerName: '',
    field: 'selected',
    width: 50,
    sortable: false,
    filter: false,
    checkboxSelection: true,
    headerCheckboxSelection: true,
    showDisabledCheckboxes: true,
  },
  {
    headerName: 'Employee',
    width: 280,
    filter: 'agTextColumnFilter',
    valueGetter: (params: { data?: { firstName?: string; lastName?: string } }) => {
      const firstName = params.data?.firstName || ''
      const lastName = params.data?.lastName || ''
      return `${firstName} ${lastName}`.trim()
    },
    filterValueGetter: (params: {
      data?: { firstName?: string; lastName?: string; email?: string }
    }) => {
      const firstName = params.data?.firstName || ''
      const lastName = params.data?.lastName || ''
      const email = params.data?.email || ''
      return `${firstName} ${lastName} ${email}`.trim()
    },
    cellRenderer: (params: any) => {
      const img = employeeStore.getProfilePictureUrl(params.data.profilePicture || '')
      if (!img) {
        return `
          <div class="flex items-center gap-2.5 h-full">
            <div class="h-7 w-7 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-[11px] shrink-0">
              ${params.data.firstName?.charAt(0) || ''}${params.data.lastName?.charAt(0) || ''}
            </div>
            <div class="truncate leading-tight">
              <div class="text-xs font-semibold text-gray-700 dark:text-gray-200 truncate">
                ${params.data.firstName} ${params.data.lastName}
              </div>
              <div class="text-[10px] text-gray-400 dark:text-gray-500 truncate">
                ${params.data.email}
              </div>
            </div>
          </div>
        `
      }
      return `
        <div class="flex items-center gap-2.5 h-full">
          <img 
            src="${img}"
            onerror="this.src='/avatar.png'"
            class="h-7 w-7 rounded-full object-cover border border-gray-150 dark:border-gray-800 shrink-0"
          />
          <div class="truncate leading-tight">
            <div class="text-xs font-semibold text-gray-700 dark:text-gray-200 truncate">
              ${params.data.firstName} ${params.data.lastName}
            </div>
            <div class="text-[10px] text-gray-400 dark:text-gray-500 truncate">
              ${params.data.email}
            </div>
          </div>
        </div>
      `
    },
  },
  {
    headerName: 'Position',
    field: 'position',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) =>
      `<span class="text-[11px] text-gray-600 font-medium dark:bg-gray-800/40 dark:text-gray-400 dark:border-gray-700/60">${params.value ?? '-'}</span>`,
  },
  {
    headerName: 'Department',
    field: 'department',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) => `
      <div class="flex items-center h-full">
        <span class="text-[11px] text-gray-600 font-medium dark:bg-gray-800/40 dark:text-gray-400 dark:border-gray-700/60">
          ${params.value ?? '-'}
        </span>
      </div>
    `,
  },
  {
    headerName: 'Companies',
    minWidth: 180,
    flex: 1.2,
    filter: 'agTextColumnFilter',
    valueGetter: (params: any) =>
      params.data?.companyMemberships
        ?.map((membership: any) => membership.company?.name)
        .filter(Boolean)
        .join(', ') || '—',
    tooltipValueGetter: (params: any) => params.value,
  },
  {
    headerName: 'Employee ID',
    field: 'employeeId',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) =>
      `<span class="text-[11px] text-gray-600 font-medium dark:bg-gray-800/40 dark:text-gray-400 dark:border-gray-700/60">${params.value ?? '-'}</span>`,
  },
  {
    headerName: 'Status',
    field: 'status',
    width: 110,
    filter: true,
    cellRenderer: (params: any) => `
      <div class="flex items-center h-full">
       <span class="text-[11px] text-gray-600 font-bold  dark:text-gray-400 
          ${
            params.value === 'ACTIVE'
              ? '!text-emerald-700 dark:text-emerald-400 '
              : '!text-red-700 dark:text-red-400 '
          }">
          ${params.value}
        </span>
      </div>
    `,
  },
  {
    headerName: 'Actions',
    field: 'actions',
    width: 290,
    cellRenderer: (params: any) => {
      return `
      <div class="flex items-center gap-2 h-full">
    <button class="action-btn-export hover:text-gray-900 text-gray-600 text-[11px] font-semibold dark:text-gray-400">
  Export
</button>

<button class="action-btn-view hover:text-blue-900 text-blue-600 text-[11px] font-semibold dark:text-blue-400">
  View
</button>

<button class="action-btn-edit hover:text-amber-900 text-amber-600 text-[11px] font-semibold dark:text-amber-400">
  Edit
</button>

<button class="action-btn-toggle hover:text-gray-900 text-gray-600 text-[11px] font-semibold dark:text-gray-400">
  ${params.data.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
</button>

<button class="action-btn-delete hover:text-red-900 text-red-600 text-[11px] font-semibold dark:text-red-400">
  Delete
</button>
      </div>
    `
    },
    onCellClicked: (params: any) => {
      if (params.event.target.tagName === 'BUTTON') {
        const target = params.event.target.classList
        if (target.contains('action-btn-view')) {
          employeeStore.viewEmployee(params.data.id)
        }
        if (target.contains('action-btn-edit')) {
          employeeStore.editEmployee(params.data.id)
        }
        if (target.contains('action-btn-delete')) {
          employeeStore.deleteEmployee(params.data.id, params.data.firstName, params.data.lastName)
        }
        if (target.contains('action-btn-toggle')) {
          employeeStore.toggleEmployeeStatus(
            params.data.id,
            params.data.status,
            params.data.firstName,
            params.data.lastName,
          )
        }
        if (target.contains('action-btn-export')) {
          employeeStore.exportSingleEmployee(params.data)
        }
      }
    },
  },
])

let gridApi: any = null

const gridReady = (params: any) => {
  gridApi = params.api
}

const onSelectionChanged = () => {
  if (!gridApi) return
  const selectedRows = gridApi.getSelectedRows()
  employeeStore.selectedEmployees = selectedRows.map((row: any) => row.id)
}

const totalPages = computed(() =>
  Math.max(1, Math.ceil(employeeStore.totalRecords / employeeStore.filters.limit)),
)

const visiblePages = computed<(number | '...')[]>(() => {
  const total = totalPages.value
  const current = employeeStore.filters.page
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages: (number | '...')[] = [1]
  if (current > 3) pages.push('...')
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) pages.push(p)
  if (current < total - 2) pages.push('...')
  pages.push(total)
  return pages
})

const goToPage = async (page: number) => {
  if (page < 1 || page > totalPages.value || employeeStore.isLoading) return
  employeeStore.filters.page = page
  await employeeStore.fetchEmployees()
}

const onPageSizeChange = async () => {
  employeeStore.filters.page = 1
  await employeeStore.fetchEmployees()
}

// Stats metrics
const totalEmployees = computed(() => employeeStore.totalRecords)
const activeEmployees = computed(
  () => employeeStore.employees.filter((emp) => emp.status === 'ACTIVE').length,
)
const onLeaveEmployees = computed(
  () => employeeStore.employees.filter((emp) => emp.status === 'ON_LEAVE').length,
)
const newThisMonth = computed(() => Math.floor(employeeStore.employees.length * 0.1))

// File uploaded reference parameters
const fileInput = ref<HTMLInputElement | null>(null)
const isUploadingFile = ref(false)

const handleFileSelect = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  isUploadingFile.value = true
  try {
    const Swal = (await import('sweetalert2')).default

    Swal.fire({
      title: 'Processing file...',
      text: 'Please wait while we parse the Excel file',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading()
      },
    })

    const data = (await employeeStore.parseBulkImportFile(file)) as any[]
    employeeStore.bulkImportData = data

    await employeeStore.validateBulkImportData(data)
    Swal.close()

    employeeStore.showBulkImportPreview = true

    const totalRows = data.length
    const errorCount = Object.keys(employeeStore.bulkImportErrors).length
    const validCount = totalRows - errorCount

    Swal.fire({
      title: 'File checked',
      html: `
        <div class="text-left text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <p class="mb-2 font-bold text-gray-700 dark:text-gray-200">Validation summary:</p>
          <p>✅ Valid rows: <span class="font-bold text-emerald-600">${validCount}</span></p>
          <p>❌ Rows needing correction: <span class="font-bold text-red-600">${errorCount}</span></p>
          <p>📋 Total rows checked: <span class="font-bold text-gray-700 dark:text-gray-300">${totalRows}</span></p>
        </div>
      `,
      icon: errorCount > 0 ? 'warning' : 'success',
      confirmButtonText: 'View Preview',
      confirmButtonColor: '#2563eb',
    })
  } catch (error: any) {
    const Swal = (await import('sweetalert2')).default
    Swal.fire({
      title: 'Could not validate this file',
      text: employeeStore.getBulkImportErrorMessage(error),
      icon: 'error',
      confirmButtonColor: '#dc2626',
    })
  } finally {
    isUploadingFile.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}

const handleStartImport = async () => {
  const Swal = (await import('sweetalert2')).default

  const errorCount = Object.keys(employeeStore.bulkImportErrors).length
  if (errorCount > 0) {
    Swal.fire({
      title: 'Please correct the highlighted rows',
      text: `${errorCount} row${errorCount === 1 ? ' has' : 's have'} errors. Follow the correction shown for each row, then upload the file again.`,
      icon: 'error',
      confirmButtonColor: '#dc2626',
    })
    return
  }

  const result = await Swal.fire({
    title: 'Confirm employee import',
    html: `<p class="text-xs text-gray-500">Import <strong>${employeeStore.bulkImportData.length}</strong> validated employee record${employeeStore.bulkImportData.length === 1 ? '' : 's'}?</p>`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Import Employees',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#059669',
    cancelButtonColor: '#4b5563',
  })

  if (!result.isConfirmed) return

  Swal.fire({
    title: 'Importing employees...',
    html: `
      <div class="p-1.5">
        <div class="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-3 overflow-hidden">
          <div id="progress-bar" class="bg-blue-600 h-full rounded-full transition-all duration-200" style="width: 0%"></div>
        </div>
        <p id="progress-text" class="mt-2 text-xs font-medium text-gray-400 dark:text-gray-500">Preparing employee records...</p>
      </div>
    `,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
  })

  const progressInterval = setInterval(() => {
    const progress = employeeStore.bulkImportProgress
    const percentage = progress.total > 0 ? (progress.current / progress.total) * 100 : 0
    const progressBar = document.getElementById('progress-bar')
    const progressText = document.getElementById('progress-text')

    if (progressBar) progressBar.style.width = `${percentage}%`
    if (progressText) {
      progressText.textContent = `Completed: ${progress.current}/${progress.total} (Success: ${progress.success} | Failed: ${progress.failed})`
    }
  }, 100)

  try {
    const results = await employeeStore.processBulkImport()
    clearInterval(progressInterval)

    const success = results.filter((r) => r.success).length
    const failed = results.filter((r) => !r.success).length
    const failedRows = results
      .filter((row) => !row.success)
      .slice(0, 10)
      .map(
        (row) =>
          `<li><strong>Excel row ${escapeHtml(row.row)}:</strong> ${escapeHtml(row.error)}</li>`,
      )
      .join('')

    employeeStore.showBulkImportPreview = false

    Swal.fire({
      title: 'Employee import completed',
      html: `
        <div class="text-left text-xs text-gray-500 space-y-1">
          <p>✅ Successfully imported: <span class="font-bold text-emerald-600">${success}</span></p>
          <p>❌ Could not be imported: <span class="font-bold text-red-500">${failed}</span></p>
          ${failedRows ? `<ul class="mt-3 max-h-40 overflow-auto space-y-1 text-red-600">${failedRows}</ul>` : ''}
        </div>
      `,
      icon: failed > 0 ? 'warning' : 'success',
      confirmButtonColor: '#059669',
    })

    await employeeStore.fetchEmployees()
    employeeStore.resetBulkImport()
  } catch (error: any) {
    clearInterval(progressInterval)
    Swal.fire({
      title: 'Import could not finish',
      text: employeeStore.getBulkImportErrorMessage(error),
      icon: 'error',
      confirmButtonColor: '#dc2626',
    })
  }
}

const escapeHtml = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')

const closeBulkImportPreview = () => {
  employeeStore.showBulkImportPreview = false
  employeeStore.resetBulkImport()
}

const isDownloadingTemplate = ref(false)
const handleDownloadBulkTemplate = async () => {
  if (isDownloadingTemplate.value) return

  const Swal = (await import('sweetalert2')).default
  const guideResult = await Swal.fire({
    title: 'How to use the bulk employee template',
    html: `
      <div class="text-left text-sm text-gray-600 space-y-4">
        <p class="text-gray-700">
          Follow these steps to prepare an employee file that HRMS can import successfully.
        </p>

        <div class="rounded-lg border border-blue-200 bg-blue-50 p-3">
          <p class="font-semibold text-blue-900">1. Download a fresh template</p>
          <p class="mt-1 text-xs text-blue-800">
            It contains the current active companies, departments, designations, shifts, policies, and other dropdown values from HRMS.
          </p>
        </div>

        <div>
          <p class="font-semibold text-gray-800">2. Complete “Employee Data Entry”</p>
          <ul class="mt-2 list-disc space-y-1 pl-5 text-xs">
            <li>Keep this as the first sheet and do not rename, remove, or duplicate its column headers.</li>
            <li>Add one employee per row. The John Doe row is only an example and is ignored if unchanged.</li>
            <li>Click any dropdown cell to see its tooltip, then select a value from the dropdown.</li>
            <li>Select Company first, then choose employment options available to that company.</li>
          </ul>
        </div>

        <div>
          <p class="font-semibold text-gray-800">3. Follow the color guide</p>
          <div class="mt-2 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
            <div class="rounded border border-red-200 bg-red-50 px-3 py-2 text-red-800">
              <span class="font-semibold">Red/orange + *</span><br />Required
            </div>
            <div class="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-amber-800">
              <span class="font-semibold">Amber</span><br />Conditionally required
            </div>
            <div class="rounded border border-blue-200 bg-blue-50 px-3 py-2 text-blue-800">
              <span class="font-semibold">Blue</span><br />Optional
            </div>
          </div>
        </div>

        <div>
          <p class="font-semibold text-gray-800">4. Important checks before upload</p>
          <ul class="mt-2 list-disc space-y-1 pl-5 text-xs">
            <li>Login Email and CNIC must be unique in the file and HRMS.</li>
            <li>Use YYYY-MM-DD for dates and +92-321-1234567 for phone numbers.</li>
            <li>Personal Address must contain at least 5 characters.</li>
            <li>Read the “Field Guide” sheet whenever you are unsure about a field.</li>
            <li>Save the completed file as .xlsx, then click “Bulk Upload” to validate it.</li>
          </ul>
        </div>
      </div>
    `,
    icon: 'info',
    width: 720,
    showCancelButton: true,
    confirmButtonText: 'Download Template',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#2563eb',
    cancelButtonColor: '#6b7280',
    reverseButtons: true,
    focusConfirm: true,
  })

  if (!guideResult.isConfirmed) return

  isDownloadingTemplate.value = true
  try {
    await employeeStore.downloadBulkImportTemplate()
    Swal.fire({
      title: 'Template downloaded',
      html: `
        <div class="text-left text-xs text-gray-500 max-w-sm space-y-1">
          <p class="mb-2">Your template contains the latest HRMS dropdown information.</p>
          <p>Open “Employee Data Entry”, click a field to view its tooltip, and use “Field Guide” whenever you need more detail.</p>
        </div>
      `,
      icon: 'success',
      confirmButtonText: 'Understood',
      confirmButtonColor: '#059669',
    })
  } catch (error: any) {
    console.error('Failed to generate bulk employee template:', error)
    Swal.fire({
      title: 'Template could not be generated',
      text: employeeStore.getBulkImportErrorMessage(error),
      icon: 'error',
      confirmButtonColor: '#dc2626',
    })
  } finally {
    isDownloadingTemplate.value = false
  }
}

onMounted(() => {
  employeeStore.fetchEmployees()
})
</script>
