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
    <div class="mx-auto animate-fade-in">
      <!-- Modernized Compact Header Section -->
      <div
        class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 mb-2"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <!-- Title Block -->
          <div>
            <h1 class="text-base font-bold text-slate-800 dark:text-slate-200">
              {{ getAttendanceTitle() }}
            </h1>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              {{ getAttendanceSubtitle() }}
            </p>
          </div>

          <!-- Scope Switcher for Line Managers and HR/Admin -->
          <div class="flex items-center gap-2">
            <!-- Line Manager Toggle: My Attendance vs Team Attendance -->
            <div
              v-if="authStore.isManager && !authStore.isAdmin && !authStore.isSuperAdmin"
              class="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-md border border-slate-200 dark:border-slate-700"
            >
              <button
                @click="handleScopeChange('personal')"
                :class="
                  attendanceScope === 'personal'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                "
                class="px-2.5 py-1 text-xs rounded transition-all flex items-center gap-1.5"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                <span>My Attendance</span>
              </button>
              <button
                @click="handleScopeChange('team')"
                :class="
                  attendanceScope === 'team'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                "
                class="px-2.5 py-1 text-xs rounded transition-all flex items-center gap-1.5"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                <span>My Team Attendance</span>
              </button>
            </div>

            <!-- HR / Admin Toggle: Company Operations vs My Attendance -->
            <div
              v-else-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin"
              class="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-md border border-slate-200 dark:border-slate-700"
            >
              <button
                @click="handleScopeChange('company')"
                :class="
                  attendanceScope === 'company'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                "
                class="px-2.5 py-1 text-xs rounded transition-all flex items-center gap-1.5"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                <span>All Records</span>
              </button>
              <button
                @click="handleScopeChange('personal')"
                :class="
                  attendanceScope === 'personal'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                "
                class="px-2.5 py-1 text-xs rounded transition-all flex items-center gap-1.5"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                <span>My Attendance</span>
              </button>
            </div>
          </div>

          <!-- Consolidated Action Buttons Bar -->
          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-2">
              <button
                v-if="authStore.isAdmin || authStore.isHR"
                @click="attendanceStore.sendUnmarkedReminders()"
                :disabled="
                  attendanceStore.unmarkedSendingReminders || !attendanceStore.unmarkedList.length
                "
                class="inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-rose-600 to-red-600 px-4 py-2 text-xs font-bold text-white shadow-md transition-all hover:from-rose-700 hover:to-red-700 disabled:opacity-50 whitespace-nowrap"
              >
                <svg
                  v-if="attendanceStore.unmarkedSendingReminders"
                  class="h-4 w-4 animate-spin text-white"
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
                <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <span>{{
                  attendanceStore.unmarkedSendingReminders
                    ? 'Sending Email Reminders...'
                    : 'Send Reminders to All Unmarked'
                }}</span>
              </button>
            </div>
            <button
              @click="showAttendanceRecordsModal = !showAttendanceRecordsModal"
              v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-yellow-600 to-red-600 hover:from-yellow-700 hover:to-red-700 disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed text-xs font-bold text-white rounded-md transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <span>Toggle Attendace Records</span>
            </button>

            <button
              @click="openExportModal"
              :disabled="attendanceStore.loading"
              v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed text-xs font-bold text-white rounded-md transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <span>Attendance Report</span>
            </button>

            <button
              @click="showPolicyModal = true"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-xs font-bold text-white rounded-md transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer"
              title="View official Iris Communications attendance policy, shift timings, grace period, and flowcharts"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <span>Attendance Policy &amp; Rules</span>
            </button>

            <router-link
              v-if="authStore.isSuperAdmin"
              to="/attendance-policy-settings"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-md transition"
              title="Configure backend attendance policy settings engine (Super Admin Only)"
            >
              <span>⚙️ Settings</span>
            </router-link>

            <button
              @click="attendanceStore.refreshData()"
              class="inline-flex items-center px-2.5 py-1.5 bg-green-200 hover:bg-green-400 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 rounded-md transition-colors"
            >
              <span>{{ attendanceStore.loading ? 'Loading...' : 'Refresh' }}</span>
            </button>

            <!-- Export to Excel Button -->
            <!-- <button
              @click="attendanceStore.exportToExcel()"
              class="inline-flex items-center px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white rounded-md transition-colors shadow-sm"
              title="Export current view to Excel"
            >
              <svg
                class="h-4 w-4 mr-1 stroke-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span>Export Excel</span>
            </button> -->

            <!-- Send Late Reason Reminders (HR/Admin Only) -->
            <button
              v-if="authStore.isAdmin || authStore.isHR"
              @click="attendanceStore.sendLateReasonReminders(authStore)"
              :disabled="attendanceStore.isSendingReminders"
              class="text-sm bg-orange-600 text-white px-3 py-1 font-semibold rounded-md hover:bg-orange-700 flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed"
              :title="'Send email reminders to employees with late arrivals and no reason'"
            >
              <svg
                v-if="attendanceStore.isSendingReminders"
                class="animate-spin h-4 w-4"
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
                class="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <span>{{
                attendanceStore.isSendingReminders ? 'Sending...' : 'Send Reminders'
              }}</span>
            </button>

            <!-- Force Sync Button (SuperAdmin Only) -->
            <button
              v-if="authStore.isSuperAdmin"
              @click="attendanceStore.forceSyncAttendance()"
              :disabled="attendanceStore.isSyncing"
              class="inline-flex items-center px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white rounded-md disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors shadow-sm"
              title="Finalizes staging records - makes them visible to all users immediately!"
            >
              <svg
                v-if="attendanceStore.isSyncing"
                class="animate-spin h-3.5 w-3.5 mr-1"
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
                class="h-4 w-4 mr-1 stroke-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                ></path>
              </svg>
              <span>{{ attendanceStore.isSyncing ? 'Syncing...' : 'Force Sync' }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Balanced Stats Summary Row -->
      <div
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 mb-2"
      >
        <!-- Total Records -->
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-2 rounded-md shadow-sm flex justify-between items-center"
        >
          <div>
            <h5
              class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500"
            >
              Total Records
            </h5>
            <p class="text-[11px] text-slate-400 dark:text-slate-500">Backend result</p>
          </div>
          <p class="text-xl font-black text-blue-600 dark:text-blue-400">
            {{ computedStats.total }}
          </p>
        </div>

        <!-- Present -->
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-2 rounded-md shadow-sm flex justify-between items-center"
        >
          <div>
            <h5
              class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500"
            >
              Present
            </h5>
            <p class="text-[11px] text-slate-400 dark:text-slate-500">Attendance</p>
          </div>
          <p class="text-xl font-black text-emerald-600 dark:text-emerald-400">
            {{ computedStats.present }}
          </p>
        </div>

        <!-- Absent -->
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-2 rounded-md shadow-sm flex justify-between items-center"
        >
          <div>
            <h5
              class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500"
            >
              Absent
            </h5>
            <p class="text-[11px] text-slate-400 dark:text-slate-500">Not marked</p>
          </div>
          <p class="text-xl font-black text-rose-600 dark:text-rose-400">
            {{ computedStats.absent }}
          </p>
        </div>

        <!-- Unmarked Card -->
        <div
          @click="scrollToUnmarkedSection"
          class="bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 px-5 py-2 rounded-md shadow-sm flex justify-between items-center cursor-pointer hover:border-rose-400 transition-all"
          title="Click to view Unmarked Attendance Report below"
        >
          <div>
            <div class="flex items-center gap-1.5">
              <h5
                class="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300"
              >
                Unmarked
              </h5>
              <span
                v-if="computedStats.unmarked > 0"
                class="w-2 h-2 rounded-full bg-rose-500 animate-ping"
              ></span>
            </div>
            <p class="text-[11px] text-rose-500 dark:text-rose-400">Missing punch</p>
          </div>
          <p class="text-xl font-black text-rose-600 dark:text-rose-400">
            {{ computedStats.unmarked }}
          </p>
        </div>

        <!-- Late -->
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-2 rounded-md shadow-sm flex justify-between items-center"
        >
          <div>
            <h5
              class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500"
            >
              Late Arrivals
            </h5>
            <p class="text-[11px] text-slate-400 dark:text-slate-500">After grace time</p>
          </div>
          <p class="text-xl font-black text-amber-500 dark:text-amber-400">
            {{ computedStats.late }}
          </p>
        </div>

        <!-- Work From Home -->
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-2 rounded-md shadow-sm flex justify-between items-center"
        >
          <div>
            <h5
              class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500"
            >
              Work From Home
            </h5>
            <p class="text-[11px] text-slate-400 dark:text-slate-500">WFH records</p>
          </div>
          <p class="text-xl font-black text-violet-600 dark:text-violet-400">
            {{ computedStats.wfh }}
          </p>
        </div>
      </div>

      <!-- Analysis Section -->
      <Transition name="fade-in">
        <div
          class="mb-2"
          v-if="
            showAttendanceRecordsModal &&
            (authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin)
          "
        >
          <AttendanceAnalysisCards />
        </div>
      </Transition>

      <div class="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <!-- Overall Search -->
        <div v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin">
          <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
            Search Employee
          </label>
          <input
            v-model="searchText"
            @input="handleSearchDebounce"
            type="text"
            placeholder="Search name, email, employee ID..."
            class="w-full rounded-md border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>

        <!-- Company Filter -->
        <div v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin">
          <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
            Company
          </label>
          <select
            v-model="attendanceStore.filters.companyId"
            @change="handleCompanyChange"
            class="w-full rounded-md border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="">All Companies</option>
            <option v-for="company in companyStore.companies" :key="company.id" :value="company.id">
              {{ company.name }}{{ company.isDefault ? ' (Default)' : '' }}
            </option>
          </select>
        </div>

        <!-- Department Filter -->
        <div v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin">
          <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
            Department
          </label>
          <select
            v-model="attendanceStore.filters.departmentId"
            @change="applyFilters"
            class="w-full rounded-md border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="">All Departments</option>
            <option
              v-for="department in attendanceStore.departments"
              :key="department.id"
              :value="department.id"
            >
              {{ department.name }}
            </option>
          </select>
        </div>

        <!-- Arrival Status Filter -->
        <div v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin">
          <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
            Attendance Status
          </label>
          <select
            v-model="attendanceStore.filters.arrivalStatus"
            @change="applyFilters"
            class="w-full rounded-md border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="">All Status</option>
            <option value="ON_TIME">On Time</option>
            <option value="LATE_ARRIVAL">Late Arrival</option>
            <option value="HALF_DAY_ARRIVAL">Half Day Arrival</option>
          </select>
        </div>

        <!-- Start Date -->
        <div>
          <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
            Start Date
          </label>

          <div
            class="group relative flex items-center rounded-md border border-slate-300 bg-white shadow-sm transition-all duration-200 hover:border-blue-400 hover:shadow-md focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900"
          >
            <div
              class="pointer-events-none absolute left-3 text-slate-400 group-focus-within:text-blue-500"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3M5 11h14M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z"
                />
              </svg>
            </div>

            <input
              v-model="attendanceStore.filters.startDate"
              @click="openDatePicker"
              @change="applyCustomDateRange"
              type="date"
              class="date-input w-full cursor-pointer rounded-md bg-transparent py-1 pl-9 pr-9 text-sm font-semibold text-slate-700 outline-none dark:text-slate-200"
            />

            <button
              v-if="attendanceStore.filters.startDate"
              type="button"
              @click.stop="clearStartDate"
              class="absolute right-2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Clear start date"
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
        </div>

        <!-- End Date -->
        <div>
          <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
            End Date
          </label>

          <div
            class="group relative flex items-center rounded-md border border-slate-300 bg-white shadow-sm transition-all duration-200 hover:border-indigo-400 hover:shadow-md focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900"
          >
            <div
              class="pointer-events-none absolute left-3 text-slate-400 group-focus-within:text-indigo-500"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3M5 11h14M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z"
                />
              </svg>
            </div>

            <input
              v-model="attendanceStore.filters.endDate"
              @click="openDatePicker"
              @change="applyCustomDateRange"
              type="date"
              class="date-input w-full cursor-pointer rounded-md bg-transparent py-1 pl-9 pr-9 text-sm font-semibold text-slate-700 outline-none dark:text-slate-200"
            />

            <button
              v-if="attendanceStore.filters.endDate"
              type="button"
              @click.stop="clearEndDate"
              class="absolute right-2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Clear end date"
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
        </div>
      </div>
      <div
        v-if="isEmployeeAttendance"
        class="mb-3 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Attendance date range"
      >
        <button
          v-for="preset in attendanceDatePresets"
          :key="preset.value"
          type="button"
          :aria-pressed="selectedDatePreset === preset.value"
          :disabled="attendanceStore.loading || attendanceStore.unmarkedLoading"
          @click="applyDatePreset(preset.value)"
          class="rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 disabled:opacity-50"
          :class="selectedDatePreset === preset.value
            ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'"
        >
          {{ preset.label }}
        </button>
      </div>
      <!-- Report Info Bar -->
      <div
        class="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 font-bold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
          >
            Data Date: {{ attendanceDateLabel }}
          </span>

          <span
            v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin"
            class="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 font-bold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300"
          >
            Company: {{ selectedCompanyName }}
          </span>

          <span
            class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          >
            Showing: {{ showingFrom }} - {{ showingTo }}
          </span>

          <span
            class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          >
            Total: {{ totalBackendRecords }} records
          </span>

          <span
            class="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            Current Grid: {{ currentGridRows }} rows
          </span>

          <span
            v-if="attendanceStore.unmarkedSummary?.unmarkedCount"
            class="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-1 font-bold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
          >
            Unmarked: {{ attendanceStore.unmarkedSummary.unmarkedCount }}
          </span>
        </div>

        <div class="text-[11px] font-medium text-slate-400 dark:text-slate-500 space-x-2">
          <button
            v-if="filtersApplied"
            @click="resetFilters"
            class="inline-flex items-center px-2.5 py-1.5 bg-red-600 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-white dark:text-slate-200 rounded-md transition-colors"
          >
            Reset Filters
          </button>
          <span> Max per page: {{ maxRowsPerPage }} records </span>
        </div>
      </div>

      <!-- Single Primary Table Card Wrapper -->
      <div
        id="main-table-container"
        class="bg-white dark:bg-slate-900 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <!-- Single Unified AgGridVue Configuration -->
        <AgGridVue
          :rowData="visibleAttendanceRecords"
          :columnDefs="columnDefs"
          :style="{ height: '520px' }"
          :rowHeight="38"
          :headerHeight="38"
          :loading="attendanceStore.loading || attendanceStore.unmarkedLoading"
          @grid-ready="onGridReady"
          :theme="isDarkMode ? myTheme : themeAlpine.withPart(colorSchemeLightCold)"
          class="w-full text-xs font-semibold tracking-wider"
        />

        <!-- Custom Compact Pagination Bar -->
        <div
          class="flex flex-wrap items-center justify-between gap-4 px-6 py-3 bg-slate-50/50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800"
        >
          <div class="flex items-center space-x-2.5">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400"
              >Rows per page</span
            >
            <select
              v-model.number="attendanceStore.filters.limit"
              @change="onPageSizeChange"
              class="text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
            >
              <option v-for="size in pageSizeOptions" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
          </div>

          <div class="flex items-center space-x-1.5">
            <span class="text-xs text-slate-500 dark:text-slate-400 mr-2">
              Page
              <strong class="text-slate-800 dark:text-white font-semibold">{{
                attendanceStore.filters.page
              }}</strong>
              of
              <strong class="text-slate-800 dark:text-white font-semibold">{{ totalPages }}</strong>
              &nbsp;·&nbsp;
              <span class="font-medium">{{ totalBackendRecords }} records</span>
            </span>
            <button
              @click="goToPage(1)"
              :disabled="attendanceStore.filters.page === 1 || attendanceStore.loading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="First page"
            >
              «
            </button>
            <button
              @click="goToPage(attendanceStore.filters.page - 1)"
              :disabled="attendanceStore.filters.page === 1 || attendanceStore.loading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Previous page"
            >
              ‹
            </button>

            <template v-for="p in visiblePages" :key="p">
              <span v-if="p === '...'" class="px-1 text-slate-400 dark:text-slate-600 text-xs"
                >…</span
              >
              <button
                v-else
                @click="goToPage(p as number)"
                :disabled="attendanceStore.loading"
                :class="[
                  'min-w-[1.75rem] h-7 px-1.5 rounded-lg text-xs font-bold transition-all',
                  p === attendanceStore.filters.page
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/20'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300',
                ]"
              >
                {{ p }}
              </button>
            </template>

            <button
              @click="goToPage(attendanceStore.filters.page + 1)"
              :disabled="attendanceStore.filters.page >= totalPages || attendanceStore.loading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Next page"
            >
              ›
            </button>
            <button
              @click="goToPage(totalPages)"
              :disabled="attendanceStore.filters.page >= totalPages || attendanceStore.loading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Last page"
            >
              »
            </button>
          </div>
        </div>
      </div>

      <!-- Late Reason Modal (Teleported to body so headers and layouts go behind the modal backdrop) -->
      <Teleport to="body">
        <transition name="fade">
          <div
            v-if="attendanceStore.showLateReasonModal"
            class="fixed inset-0 backdrop-blur-sm bg-slate-900/75 dark:bg-slate-950/80 flex items-center justify-center z-[99999] p-4 overflow-y-auto animate-fade-in"
            @click.self="attendanceStore.closeLateReasonModal()"
            @keydown.esc="attendanceStore.closeLateReasonModal()"
          >
            <div
              class="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl flex flex-col max-h-[90vh] overflow-hidden transform transition-all animate-slide-up my-auto"
            >
            <!-- Modal Header -->
            <div
              class="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0"
            >
              <h3 class="text-base font-bold text-slate-900 dark:text-white">
                {{
                  attendanceStore.isEditingReason
                    ? attendanceStore.selectedRecord?.reason
                      ? 'Edit Reason'
                      : 'Add Reason'
                    : 'View Reason'
                }}
              </h3>
              <button
                @click="attendanceStore.closeLateReasonModal()"
                class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <!-- Modal Dynamic Content Body -->
            <div class="p-6 overflow-y-auto space-y-4 flex-1">
              <FormInfoNote v-if="attendanceStore.isEditingReason" guide="attendanceReason" />
              <!-- Employee Metadata Panel -->
              <div
                class="bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-3.5 rounded-md text-xs"
              >
                <div class="font-bold text-slate-800 dark:text-slate-200 text-sm">
                  {{ attendanceStore.selectedRecord?.employeeName }}
                </div>
                <div class="text-slate-400 dark:text-slate-500 mt-2 space-y-1 font-medium">
                  <div>
                    Date:
                    <span class="text-slate-600 dark:text-slate-300 font-semibold">{{
                      attendanceStore.selectedRecord?.date
                    }}</span>
                  </div>
                  <div v-if="attendanceStore.selectedRecord?.checkInStatus">
                    Check In:
                    <span class="text-slate-600 dark:text-slate-300 font-semibold">{{
                      attendanceStore.formatStatus(attendanceStore.selectedRecord.checkInStatus)
                    }}</span>
                  </div>
                  <div v-if="attendanceStore.selectedRecord?.checkOutStatus">
                    Check Out:
                    <span class="text-slate-600 dark:text-slate-300 font-semibold">{{
                      attendanceStore.formatStatus(attendanceStore.selectedRecord.checkOutStatus)
                    }}</span>
                  </div>
                  <div v-if="attendanceStore.selectedRecord?.status">
                    Overall Status:
                    <span class="text-slate-600 dark:text-slate-300 font-semibold">{{
                      attendanceStore.formatStatus(attendanceStore.selectedRecord.status)
                    }}</span>
                  </div>
                </div>
              </div>

              <!-- Reason Input / Display -->
              <div
                v-if="attendanceStore.selectedRecord?.reason && !attendanceStore.isEditingReason"
                class="space-y-2.5"
              >
                <div class="flex items-center justify-between">
                  <label
                    class="block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                    >Reason Provided</label
                  >
                  <span
                    class="px-2.5 py-0.5 rounded text-[11px] font-bold border flex items-center gap-1 bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800"
                  >
                    <span>📝</span>
                    <span>Reason</span>
                  </span>
                </div>

                <div
                  class="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 p-3.5 rounded-lg"
                >
                  <p class="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {{ getReasonDetails(attendanceStore.selectedRecord.reason) }}
                  </p>
                </div>

                <button
                  v-if="
                    authStore.isSuperAdmin ||
                    authStore.isAdmin ||
                    authStore.isHR ||
                    authStore.currentUser?.id === attendanceStore.selectedRecord?.employee?.id
                  "
                  @click="attendanceStore.isEditingReason = true"
                  class="mt-2 text-xs font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                  <span>Edit Reason</span>
                </button>
              </div>

              <form
                v-else
                @submit.prevent="attendanceStore.submitLateReason()"
                id="lateReasonForm"
                class="space-y-4"
              >
                <!-- Reason / Justification Input -->
                <div>
                  <label
                    class="block text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Reason / Justification <span class="text-rose-500">*</span>
                  </label>
                  <textarea
                    v-model="attendanceStore.lateReasonForm.details"
                    required
                    rows="4"
                    minlength="5"
                    maxlength="500"
                    placeholder="Please provide the reason for your late arrival or attendance irregularity (e.g. Traffic congestion, client meeting, emergency)..."
                    class="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                  ></textarea>
                  <div class="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-medium">
                    <span>Minimum 5 characters</span>
                    <span>{{ attendanceStore.lateReasonForm.details?.length || 0 }}/500</span>
                  </div>
                </div>
              </form>
            </div>

            <!-- Sticky Footer actions -->
            <div
              v-if="attendanceStore.isEditingReason || !attendanceStore.selectedRecord?.reason"
              class="flex justify-end space-x-2.5 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 shrink-0"
            >
              <button
                type="button"
                @click="attendanceStore.closeLateReasonModal()"
                class="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-md text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="lateReasonForm"
                :disabled="attendanceStore.isSubmittingReason"
                class="flex items-center space-x-1.5 bg-brand-600 text-white px-4 py-2 rounded-md text-xs font-bold hover:bg-brand-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <svg
                  v-if="attendanceStore.isSubmittingReason"
                  class="animate-spin h-3.5 w-3.5"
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
                <span>{{
                  attendanceStore.isSubmittingReason ? 'Submitting...' : 'Submit Reason'
                }}</span>
              </button>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>

      <!-- Unmarked / Missing Attendance Report Section (Placed at the END of the Page) -->
    </div>
  </component>
  <Transition name="modal-fade">
    <div
      v-if="visible"
      class="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      @click.self="visible = false"
    >
      <div
        class="w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-slate-950"
      >
        <!-- Header -->
        <div
          class="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800"
        >
          <div>
            <h2 class="text-base font-black text-slate-900 dark:text-white">
              Export Attendance Report
            </h2>
            <p class="text-xs text-slate-400">Select filters and export Excel file.</p>
          </div>

          <button
            type="button"
            @click="visible = false"
            class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            ✕
          </button>
        </div>

        <!-- Body -->
        <div class="max-h-[80vh] overflow-y-auto p-5">
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <!-- Company -->
            <div class="md:col-span-2">
              <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                Company
              </label>
              <select
                v-model="exportForm.companyId"
                @change="handleExportCompanyChange"
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="">All Companies</option>
                <option
                  v-for="company in companyStore.companies"
                  :key="company.id"
                  :value="company.id"
                >
                  {{ company.name }}{{ company.isDefault ? ' (Default)' : '' }}
                </option>
              </select>
            </div>

            <!-- Year -->
            <div>
              <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                Year
              </label>
              <select
                v-model="exportSelectedYear"
                @change="applyExportMonthYear"
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option v-for="year in exportYearOptions" :key="year" :value="year">
                  {{ year }}
                </option>
              </select>
            </div>

            <!-- Month -->
            <div>
              <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                Month
              </label>
              <select
                v-model="exportSelectedMonth"
                @change="applyExportMonthYear"
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="">Full Year</option>

                <option
                  v-for="month in exportMonthOptions"
                  :key="month.value"
                  :value="month.value"
                  :disabled="month.disabled"
                >
                  {{ month.label }}
                </option>
              </select>
            </div>

            <!-- Start Date -->
            <div>
              <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                Start Date
              </label>
              <ModernDatePicker
                v-model="exportForm.startDate"
                :max="exportForm.endDate || todayInputDate"
                placeholder="Select start date"
                aria-label="Export start date"
                @change="handleStartDateChange"
              />
            </div>

            <!-- End Date -->
            <div>
              <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                End Date
              </label>
              <ModernDatePicker
                v-model="exportForm.endDate"
                :min="exportForm.startDate"
                :max="todayInputDate"
                placeholder="Select end date"
                aria-label="Export end date"
                @change="handleEndDateChange"
              />
            </div>

            <!-- Search -->
            <div class="md:col-span-2">
              <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                Employee Search
              </label>
              <EmployeeSearchAutocomplete
                v-model="exportForm.search"
                :company-id="exportForm.companyId"
                placeholder="Search name, email, employee ID..."
              />
            </div>
          </div>

          <!-- Departments -->
          <div class="mt-4 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <div class="mb-2 flex items-center justify-between">
              <h3 class="text-xs font-black uppercase text-slate-500">Departments</h3>

              <button
                type="button"
                @click="toggleAllDepartments"
                class="text-xs font-bold text-blue-600"
              >
                {{ allDepartmentsSelected ? 'Clear All' : 'Select All' }}
              </button>
            </div>

            <div
              class="grid max-h-32 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 md:grid-cols-4"
            >
              <label
                v-for="department in exportDepartments"
                :key="department.id"
                class="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                <input v-model="exportForm.departmentIds" type="checkbox" :value="department.id" />
                {{ department.name }}
              </label>
            </div>
          </div>

          <!-- Status -->
          <div class="mt-4 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <div class="mb-2 flex items-center justify-between">
              <h3 class="text-xs font-black uppercase text-slate-500">Status</h3>

              <button
                type="button"
                @click="toggleAllStatuses"
                class="text-xs font-bold text-blue-600"
              >
                {{ allStatusesSelected ? 'Clear All' : 'Select All' }}
              </button>
            </div>

            <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
              <label
                v-for="status in attendanceStatusOptions"
                :key="status.value"
                class="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                <input v-model="exportForm.arrivalStatuses" type="checkbox" :value="status.value" />
                {{ status.label }}
              </label>
            </div>
          </div>

          <!-- Options -->
          <div class="mt-4 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <h3 class="mb-2 text-xs font-black uppercase text-slate-500">Excel Options</h3>

            <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
              <label
                class="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                <input v-model="exportForm.includeSummary" type="checkbox" />
                Summary
              </label>

              <label
                class="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                <input v-model="exportForm.includeReasons" type="checkbox" />
                Reasons
              </label>

              <label
                class="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                <input v-model="exportForm.includeWfh" type="checkbox" />
                WFH
              </label>

              <label
                class="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                <input v-model="exportForm.includeUnmarked" type="checkbox" />
                Missing Attendance
              </label>
            </div>
          </div>

          <!-- Summary -->
          <div
            class="mt-4 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
          >
            {{ exportSummary }}
          </div>
        </div>

        <!-- Footer -->
        <div
          class="flex items-center justify-between border-t border-slate-200 px-5 py-4 dark:border-slate-800"
        >
          <button
            type="button"
            @click="clearExportForm"
            class="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white"
          >
            Clear
          </button>

          <div class="flex gap-2">
            <button
              type="button"
              @click="visible = false"
              class="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>

            <button
              type="button"
              @click="exportAttendanceReport"
              :disabled="attendanceStore.loading"
              class="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-black text-white hover:bg-emerald-700 disabled:bg-slate-400"
            >
              {{ attendanceStore.loading ? 'Exporting...' : 'Export Excel' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>

  <!-- Iris Communications Official Attendance Policy Modal -->
  <AttendancePolicyModal v-if="showPolicyModal" @close="showPolicyModal = false" />

  <!-- Super Admin Exclusive: Edit Attendance Record Modal -->
  <SuperAdminEditAttendanceModal
    v-if="showEditAttendanceModal && authStore.isSuperAdmin"
    :record="selectedRecordForEdit"
    @close="closeSuperAdminEditModal"
    @success="onAttendanceEditSuccess"
  />
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import AttendancePolicyModal from '@/components/hrms/AttendancePolicyModal.vue'
import SuperAdminEditAttendanceModal from '@/components/hrms/SuperAdminEditAttendanceModal.vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import { colorSchemeDarkBlue, colorSchemeLightCold, themeAlpine } from 'ag-grid-community'

import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import AttendanceAnalysisCards from '@/components/hrms/AttendanceAnalysisCards.vue'

import { useTheme } from '../../components/layout/ThemeProvider.vue'
import ModernDatePicker from '@/components/common/ModernDatePicker.vue'
import EmployeeSearchAutocomplete from '@/components/common/EmployeeSearchAutocomplete.vue'
import { useAuthStore } from '@/stores/authStore'
import { useAttendanceStore } from '@/stores/attendanceStore'
import { useCompanyManagementStore } from '@/stores/companyManagement'
import api from '@/utils/axios'
import {
  attendanceDatePresets,
  getAttendanceDateRange,
  type AttendanceDatePreset,
} from '@/utils/attendanceDateRange'

const showPolicyModal = ref(false)
const showEditAttendanceModal = ref(false)
const selectedRecordForEdit = ref<any>(null)

function openSuperAdminEditModal(record: any) {
  selectedRecordForEdit.value = record
  showEditAttendanceModal.value = true
}

function closeSuperAdminEditModal() {
  showEditAttendanceModal.value = false
  selectedRecordForEdit.value = null
}

async function onAttendanceEditSuccess() {
  await Promise.allSettled([
    attendanceStore.fetchAttendanceRecords(),
    attendanceStore.fetchUnmarkedAttendance(),
    attendanceStore.fetchZKTecoStats(),
  ])
}


function getReasonDetails(reason: string | null | undefined): string {
  if (!reason) return ''
  const r = String(reason).trim()
  if (r.startsWith('[Official Work]')) return r.replace('[Official Work]', '').trim()
  if (r.startsWith('Official Work:')) return r.replace('Official Work:', '').trim()
  if (r.startsWith('[Personal Work]')) return r.replace('[Personal Work]', '').trim()
  if (r.startsWith('Personal Work:')) return r.replace('Personal Work:', '').trim()
  return r
}

const attendanceStore = useAttendanceStore()
const authStore = useAuthStore()
const companyStore = useCompanyManagementStore()
const { isDarkMode } = useTheme()

const myTheme = themeAlpine.withPart(colorSchemeDarkBlue)

const isPrivileged = computed(() => authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin)

const attendanceScope = ref<'personal' | 'team' | 'company'>(
  isPrivileged.value ? 'company' : 'personal'
)

const isEmployeeAttendance = computed(() => !isPrivileged.value && attendanceScope.value === 'personal')
const selectedDatePreset = ref<AttendanceDatePreset | null>(null)

const setDatePreset = (preset: AttendanceDatePreset) => {
  selectedDatePreset.value = preset
  Object.assign(attendanceStore.filters, getAttendanceDateRange(preset), { page: 1 })
}

const applyDatePreset = async (preset: AttendanceDatePreset) => {
  setDatePreset(preset)
  await refreshAllData()
}

const applyCustomDateRange = async () => {
  selectedDatePreset.value = null
  attendanceStore.filters.allTime = false
  await applyFilters()
}

const getAttendanceTitle = () => {
  if (attendanceScope.value === 'personal') {
    return 'My Attendance Records'
  }
  if (attendanceScope.value === 'team') {
    return 'My Team Attendance Records'
  }
  return 'Employee Attendance Records'
}

const getAttendanceSubtitle = () => {
  if (attendanceScope.value === 'personal') {
    return 'Your personal check-in history, punch times, and status logs'
  }
  if (attendanceScope.value === 'team') {
    return 'Monitor punch records and attendance status for your direct subordinates'
  }
  return 'Monitor check-in histories, logs, and status explanations'
}

const handleScopeChange = async (scope: 'personal' | 'team' | 'company') => {
  attendanceScope.value = scope
  attendanceStore.filters.scope = scope
  attendanceStore.filters.page = 1
  if (scope === 'personal') {
    attendanceStore.filters.employeeId = authStore.currentUser?.id || 'me'
  } else {
    attendanceStore.filters.employeeId = ''
  }
  attendanceStore.filters.allTime = false
  selectedDatePreset.value = null
  if (isEmployeeAttendance.value) setDatePreset('thisMonth')
  await attendanceStore.fetchAttendanceRecords()
  await attendanceStore.fetchUnmarkedAttendance()
}

const showAttendanceRecordsModal = ref(false)
const visible = ref(false)
const searchText = ref(attendanceStore.filters.search)
const exportDepartments = ref<Array<{ id: string; name: string }>>([])

const pageSizeOptions = [100, 200, 500]

const attendanceStatusOptions = [
  { label: 'All Statuses', value: '' },
  { label: 'On Time', value: 'ON_TIME' },
  { label: 'Late Arrival', value: 'LATE_ARRIVAL' },
  { label: 'Half Day Arrival', value: 'HALF_DAY_ARRIVAL' },
  { label: 'Work From Home', value: 'WORK_FROM_HOME' },
  { label: '⚠️ Unmarked / Missing', value: 'UNMARKED' },
  { label: '🏖️ On Leave', value: 'ON_LEAVE' },
]

const getTodayInputDate = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const exportForm = ref({
  startDate: getTodayInputDate(),
  endDate: getTodayInputDate(),
  companyId: '',
  departmentIds: [] as string[],
  arrivalStatuses: [] as string[],
  search: '',
  includeSummary: true,
  includeReasons: true,
  includeZktecoLogs: false,
  includeWfh: true,
  includeUnmarked: true,
})
const todayInputDate = getTodayInputDate()

const currentYear = new Date().getFullYear()
const currentMonthNumber = new Date().getMonth() + 1
const currentMonth = String(currentMonthNumber).padStart(2, '0')

const exportSelectedYear = ref(String(currentYear))
const exportSelectedMonth = ref(currentMonth)

const exportYearOptions = computed(() => {
  const years: string[] = []

  for (let year = currentYear; year >= currentYear - 1; year--) {
    years.push(String(year))
  }

  return years
})

const baseMonthOptions = [
  { label: 'January', value: '01' },
  { label: 'February', value: '02' },
  { label: 'March', value: '03' },
  { label: 'April', value: '04' },
  { label: 'May', value: '05' },
  { label: 'June', value: '06' },
  { label: 'July', value: '07' },
  { label: 'August', value: '08' },
  { label: 'September', value: '09' },
  { label: 'October', value: '10' },
  { label: 'November', value: '11' },
  { label: 'December', value: '12' },
]

const exportMonthOptions = computed(() => {
  const selectedYear = Number(exportSelectedYear.value)

  return baseMonthOptions.map((month) => {
    const monthNumber = Number(month.value)

    return {
      ...month,
      disabled: selectedYear === currentYear && monthNumber > currentMonthNumber,
    }
  })
})

const applyExportMonthYear = () => {
  const year = Number(exportSelectedYear.value)
  let month = exportSelectedMonth.value

  if (!year) return

  // Prevent future month in current year
  if (year === currentYear && month && Number(month) > currentMonthNumber) {
    exportSelectedMonth.value = currentMonth
    month = currentMonth
  }

  // Full year selected
  if (!month) {
    exportForm.value.startDate = `${year}-01-01`

    exportForm.value.endDate = year === currentYear ? todayInputDate : `${year}-12-31`

    return
  }

  const lastDay = new Date(year, Number(month), 0).getDate()

  exportForm.value.startDate = `${year}-${month}-01`

  const calculatedEndDate = `${year}-${month}-${String(lastDay).padStart(2, '0')}`

  // If selected current month, end date should be today, not future month end
  exportForm.value.endDate =
    year === currentYear && Number(month) === currentMonthNumber
      ? todayInputDate
      : calculatedEndDate
}

const handleStartDateChange = (val: string) => {
  if (val && exportForm.value.endDate && val > exportForm.value.endDate) {
    exportForm.value.endDate = val
  }
}

const handleEndDateChange = (val: string) => {
  if (val && exportForm.value.startDate && val < exportForm.value.startDate) {
    exportForm.value.startDate = val
  }
}

const allDepartmentsSelected = computed(() => {
  const departments = exportDepartments.value

  return departments.length > 0 && exportForm.value.departmentIds.length === departments.length
})

const allStatusesSelected = computed(() => {
  return exportForm.value.arrivalStatuses.length === attendanceStatusOptions.length
})

const toggleAllDepartments = () => {
  const departments = exportDepartments.value

  if (allDepartmentsSelected.value) {
    exportForm.value.departmentIds = []
    return
  }

  exportForm.value.departmentIds = departments.map((department: any) => department.id)
}

const loadExportDepartments = async () => {
  const response = await api.get('/departments', {
    params: {
      limit: -1,
      isActive: true,
      companyId: exportForm.value.companyId || undefined,
    },
  })

  const payload = response.data?.data
  exportDepartments.value = Array.isArray(payload) ? payload : payload?.departments || []
}

const handleExportCompanyChange = async () => {
  exportForm.value.departmentIds = []
  await loadExportDepartments()
}

const openExportModal = async () => {
  exportForm.value.companyId = attendanceStore.filters.companyId
  await loadExportDepartments()
  visible.value = true
}

const toggleAllStatuses = () => {
  if (allStatusesSelected.value) {
    exportForm.value.arrivalStatuses = []
    return
  }

  exportForm.value.arrivalStatuses = attendanceStatusOptions.map((status: any) => status.value)
}

const clearExportForm = () => {
  exportSelectedYear.value = String(currentYear)
  exportSelectedMonth.value = currentMonth

  exportForm.value = {
    startDate: todayInputDate,
    endDate: todayInputDate,
    companyId:
      companyStore.companies.find((company) => company.isDefault)?.id ||
      attendanceStore.filters.companyId ||
      '',
    departmentIds: [],
    arrivalStatuses: [],
    search: '',
    includeSummary: true,
    includeReasons: true,
    includeZktecoLogs: false,
    includeWfh: true,
    includeUnmarked: true,
  }

  void loadExportDepartments()
}

const exportAttendanceReport = async () => {
  if (!exportForm.value.startDate) {
    alert('Please select a start date')
    return
  }

  if (exportForm.value.startDate > todayInputDate || exportForm.value.endDate > todayInputDate) {
    alert('Future dates are not allowed')
    return
  }

  if (exportForm.value.endDate && exportForm.value.startDate > exportForm.value.endDate) {
    alert('Start date cannot be greater than end date')
    return
  }

  visible.value = false

  await attendanceStore.exportToExcel({
    startDate: exportForm.value.startDate,
    endDate: exportForm.value.endDate || exportForm.value.startDate,
    companyId: exportForm.value.companyId,
    departmentIds: exportForm.value.departmentIds,
    arrivalStatuses: exportForm.value.arrivalStatuses,
    search: exportForm.value.search,
    includeSummary: exportForm.value.includeSummary,
    includeReasons: exportForm.value.includeReasons,
    includeZktecoLogs: exportForm.value.includeZktecoLogs,
    includeWfh: exportForm.value.includeWfh,
    includeUnmarked: exportForm.value.includeUnmarked,
  })
}
const formatDateLabel = (value?: string | null) => {
  if (!value) return ''

  const str = String(value).trim()

  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (isoMatch) {
    const year = Number(isoMatch[1])
    const month = Number(isoMatch[2])
    const day = Number(isoMatch[3])
    const date = new Date(year, month - 1, day)

    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(str)) {
    const [part1, part2, year] = str.split('/').map(Number)
    let day = part1
    let month = part2
    // If part2 > 12 (e.g. 10/14/2026), it is MM/DD/YYYY format
    if (part2 > 12 && part1 <= 12) {
      month = part1
      day = part2
    }
    const date = new Date(year, month - 1, day)

    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const date = new Date(str)

  if (Number.isNaN(date.getTime())) return str

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const exportSummary = computed(() => {
  const parts: string[] = []

  const exportCompany = companyStore.companies.find(
    (company) => company.id === exportForm.value.companyId,
  )
  parts.push(exportCompany?.name || 'All companies')

  if (exportForm.value.startDate && exportForm.value.endDate) {
    parts.push(
      `${formatDateLabel(exportForm.value.startDate)} to ${formatDateLabel(exportForm.value.endDate)}`,
    )
  }

  parts.push(
    exportForm.value.departmentIds.length
      ? `${exportForm.value.departmentIds.length} department(s)`
      : 'All departments',
  )

  parts.push(
    exportForm.value.arrivalStatuses.length
      ? `${exportForm.value.arrivalStatuses.length} status filter(s)`
      : 'All statuses',
  )

  if (exportForm.value.search) {
    parts.push(`Search: ${exportForm.value.search}`)
  }

  return parts.join(' · ')
})

const currentGridRows = computed(() => {
  return visibleAttendanceRecords.value.length
})

const totalBackendRecords = computed(() => {
  return attendanceScope.value === 'personal'
    ? unifiedAttendanceRecords.value.length
    : attendanceStore.totalRecords || currentGridRows.value || 0
})

const showingFrom = computed(() => {
  if (!totalBackendRecords.value) return 0

  return (attendanceStore.filters.page - 1) * attendanceStore.filters.limit + 1
})

const showingTo = computed(() => {
  if (!totalBackendRecords.value) return 0

  return Math.min(
    attendanceStore.filters.page * attendanceStore.filters.limit,
    totalBackendRecords.value,
  )
})

const maxRowsPerPage = computed(() => {
  return Math.max(...pageSizeOptions)
})

const attendanceDateLabel = computed(() => {
  if (attendanceStore.filters.allTime) return 'All time'
  const startDate = attendanceStore.filters.startDate
  const endDate = attendanceStore.filters.endDate

  const selectedDate =
    attendanceStore.filters.startDate ||
    attendanceStore.filters.endDate ||
    attendanceStore.attendanceRecords?.[0]?.date ||
    attendanceStore.unmarkedList?.[0]?.date

  if (startDate && endDate && startDate !== endDate) {
    return `${formatDateLabel(startDate)} to ${formatDateLabel(endDate)}`
  }

  if (startDate || endDate) {
    return formatDateLabel(startDate || endDate)
  }

  if (selectedDate) {
    return formatDateLabel(selectedDate)
  }

  return 'Latest available'
})

const computedStats = computed(() => {
  const records = unifiedAttendanceRecords.value || []

  let total = records.length
  let present = 0
  let absent = 0
  let unmarked = 0
  let late = 0
  let wfh = 0

  records.forEach((record: any) => {
    const status = String(record.status || '').toUpperCase()
    const checkInStatus = String(record.checkInStatus || '').toUpperCase()
    const checkOutStatus = String(record.checkOutStatus || '').toUpperCase()
    const fullStatus = `${status} ${checkInStatus} ${checkOutStatus}`

    if (
      fullStatus.includes('PRESENT') ||
      fullStatus.includes('ON_TIME') ||
      fullStatus.includes('CHECKED_IN') ||
      fullStatus.includes('EARLY_DEPARTURE') ||
      fullStatus.includes('OVERTIME')
    ) {
      present++
    }

    if (fullStatus.includes('LATE')) {
      late++
      if (!fullStatus.includes('PRESENT') && !fullStatus.includes('ON_TIME')) {
        present++
      }
    }

    if (fullStatus.includes('WORK_FROM_HOME') || fullStatus.includes('WFH')) {
      wfh++
      if (
        !fullStatus.includes('PRESENT') &&
        !fullStatus.includes('ON_TIME') &&
        !fullStatus.includes('LATE')
      ) {
        present++
      }
    }

    if (status === 'ABSENT' || status === 'ON_LEAVE') {
      absent++
    }

    if (status === 'UNMARKED' || record.isUnmarkedRecord) {
      unmarked++
    }
  })

  // Fallback to store stats if records array is empty
  if (records.length === 0 && attendanceStore.stats) {
    total = attendanceStore.totalRecords || 0
    present = Number(attendanceStore.stats.todaysAttendance || attendanceStore.stats.present) || 0
    absent = Number(attendanceStore.stats.absent) || 0
    unmarked = Number(attendanceStore.unmarkedSummary?.unmarkedCount) || 0
    late = Number(attendanceStore.stats.late) || 0
    wfh =
      Number(
        (attendanceStore.stats as any).workFromHome ||
          (attendanceStore.stats as any).workFromHomeCount,
      ) || 0
  }

  return { total, present, absent, unmarked, late, wfh }
})

const workFromHomeCount = computed(() => computedStats.value.wfh)

const selectedCompanyName = computed(() => {
  if (!attendanceStore.filters.companyId) return 'All Companies'

  return (
    companyStore.companies.find(
      (company) => company.id === attendanceStore.filters.companyId,
    )?.name || 'Selected Company'
  )
})

const filtersApplied = computed(() => {
  const { search, companyId, departmentId, arrivalStatus, startDate, endDate, allTime } =
    attendanceStore.filters

  return Boolean(search || companyId || departmentId || arrivalStatus || startDate || endDate || allTime)
})

const openDatePicker = (event: MouseEvent) => {
  const input = event.currentTarget as HTMLInputElement

  if ((input as any).showPicker) {
    ;(input as any).showPicker()
  }
}

const refreshAllData = async () => {
  await attendanceStore.fetchAttendanceRecords()
  await attendanceStore.fetchUnmarkedAttendance()
  await attendanceStore.fetchZKTecoStats()

  if (showAttendanceRecordsModal.value) {
    await attendanceStore.fetchDailyAnalysis()
  }
}

const handleCompanyChange = async () => {
  attendanceStore.filters.departmentId = ''
  attendanceStore.filters.page = 1
  exportForm.value.companyId = attendanceStore.filters.companyId

  await refreshAllData()
}

const clearStartDate = async () => {
  attendanceStore.filters.startDate = ''
  attendanceStore.filters.page = 1
  selectedDatePreset.value = null
  attendanceStore.filters.allTime = false

  await refreshAllData()
}

const clearEndDate = async () => {
  attendanceStore.filters.endDate = ''
  attendanceStore.filters.page = 1
  selectedDatePreset.value = null
  attendanceStore.filters.allTime = false

  await refreshAllData()
}

let searchTimer: ReturnType<typeof setTimeout> | null = null

const handleSearchDebounce = () => {
  if (searchTimer) clearTimeout(searchTimer)

  searchTimer = setTimeout(() => {
    attendanceStore.filters.search = searchText.value
    attendanceStore.filters.page = 1
    refreshAllData()
  }, 500)
}

const applyFilters = async () => {
  attendanceStore.filters.page = 1

  await refreshAllData()
}

const resetFilters = async () => {
  attendanceStore.resetFilters()
  searchText.value = ''
  selectedDatePreset.value = null
  if (isEmployeeAttendance.value) setDatePreset('thisMonth')

  await refreshAllData()
}

const getEmployeeDepartment = (record: any) => {
  return (
    record.employee?.departmentEntity?.name ||
    record.employee?.department?.name ||
    record.employee?.department ||
    '—'
  )
}

const needsReason = (record: any) => {
  const checkInNeedsReason = record.checkInStatus && !record.checkInStatus.includes('ON_TIME')
  const checkOutNeedsReason = record.checkOutStatus && !record.checkOutStatus.includes('ON_TIME')

  const overallNeedsReason =
    record.status && record.status !== 'PRESENT' && record.status !== 'ON_TIME_ARRIVAL'

  return checkInNeedsReason || checkOutNeedsReason || overallNeedsReason
}

const unifiedAttendanceRecords = computed(() => {
  const marked = attendanceStore.attendanceRecords || []

  const unmarkedTransformed = (attendanceStore.unmarkedList || [])
    .filter((unmarked: any) => {
      if (
        unmarked.status === 'INACTIVE' ||
        unmarked.isActive === false ||
        String(unmarked.userStatus || '').toUpperCase() === 'INACTIVE'
      )
        return false
      const empId = String(unmarked.employeeId || '').trim()
      if (
        !empId ||
        empId === '—' ||
        empId === 'null' ||
        empId === 'undefined' ||
        empId.startsWith('-')
      )
        return false
      const role = String(unmarked.userRank || unmarked.position || '').toLowerCase()
      if (role.includes('super admin') || role.includes('super_admin')) return false
      return true
    })
    .map((unmarked: any) => ({
      id: `unmarked-${unmarked.userId || unmarked.id}-${unmarked.date}`,
      employeeId: unmarked.employeeId || '—',
      employeeName: unmarked.fullName || unmarked.name || '—',
      date: unmarked.date || '—',
      checkIn: null,
      checkInStatus: unmarked.status === 'ON_LEAVE' ? 'ON_LEAVE' : 'UNMARKED',
      checkOut: null,
      checkOutStatus: null,
      status: unmarked.status === 'ON_LEAVE' ? 'ON_LEAVE' : 'UNMARKED',
      employee: {
        id: unmarked.userId,
        employeeId: unmarked.employeeId,
        department: unmarked.department || 'General',
        companies: unmarked.companies || [],
      },
      department: unmarked.department || 'General',
      reason:
        unmarked.status === 'ON_LEAVE'
          ? `On Leave (${unmarked.leaveInfo?.leaveType || 'Approved'})`
          : null,
      isUnmarkedRecord: true,
      rawUnmarked: unmarked,
    }))

  let cleanUnmarked = unmarkedTransformed
  if (attendanceScope.value === 'personal') {
    const myId = authStore.currentUser?.id
    const myEmpId = authStore.currentUser?.employeeId
    cleanUnmarked = cleanUnmarked.filter(
      (r: any) => (myId && r.rawUnmarked?.userId === myId) || (myEmpId && r.employeeId === myEmpId),
    )
  }

  const arrivalStatusFilter = attendanceStore.filters.arrivalStatus

  if (arrivalStatusFilter === 'UNMARKED') {
    return cleanUnmarked.filter((r: any) => r.status === 'UNMARKED')
  }

  if (arrivalStatusFilter === 'ON_LEAVE') {
    return cleanUnmarked.filter((r: any) => r.status === 'ON_LEAVE')
  }

  if (arrivalStatusFilter) {
    return marked.filter((r: any) => {
      const s = String(r.status || '').toUpperCase()
      const cis = String(r.checkInStatus || '').toUpperCase()

      return s.includes(arrivalStatusFilter) || cis.includes(arrivalStatusFilter)
    })
  }

  const combined = [...marked, ...cleanUnmarked]
  return attendanceScope.value === 'personal'
    ? combined.sort((a, b) => String(b.date).localeCompare(String(a.date)))
    : combined
})

const visibleAttendanceRecords = computed(() => {
  if (attendanceScope.value !== 'personal') return unifiedAttendanceRecords.value
  const { page, limit } = attendanceStore.filters
  return unifiedAttendanceRecords.value.slice((page - 1) * limit, page * limit)
})

const columnDefsEmployee = [
  {
    headerName: 'Employee Name',
    field: 'employeeName',
    pinned: 'left' as const,
    filter: true,
    flex: 1,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-semibold text-slate-800 dark:text-gray-200">
        ${params.value || '—'}
      </div>`
    },
  },
  {
    headerName: 'Employee ID',
    field: 'employeeId',
    filter: true,
    flex: 1,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-500 dark:text-gray-400">
        ${params.value || '—'}
      </div>`
    },
  },
  {
    headerName: 'Company',
    field: 'employee.companies',
    filter: true,
    flex: 1.2,
    cellRenderer: (params: any) => {
      const companies = params.data?.employee?.companies || []
      const names = companies.map((company: any) => company.name).filter(Boolean)
      const companyName = names.length ? names.join(', ') : selectedCompanyName.value

      return `<div class="h-full flex items-center text-xs font-semibold text-indigo-700 dark:text-indigo-300">
        ${companyName || '—'}
      </div>`
    },
  },
  {
    headerName: 'Date',
    field: 'date',
    filter: true,
    flex: 1,
    cellRenderer: (params: any) => {
      const formattedDate = formatDateLabel(params.value)
      return `<div class="h-full flex items-center text-xs font-medium text-slate-600 dark:text-gray-400">
        ${formattedDate || '—'}
      </div>`
    },
  },
  {
    headerName: 'Check In',
    field: 'checkIn',
    filter: true,
    flex: 1,
    cellRenderer: (params: any) => {
      if (params.data?.isUnmarkedRecord) {
        if (params.data?.status === 'ON_LEAVE') {
          return `<div class="h-full flex items-center text-xs font-semibold text-sky-600 dark:text-sky-400">
            On Leave
          </div>`
        }
        return `<div class="h-full flex items-center text-xs font-semibold text-rose-500 dark:text-rose-400">
          No Check In
        </div>`
      }

      if (!params.value) {
        return `<div class="h-full flex items-center text-xs font-semibold text-rose-500 dark:text-rose-400">
          No Check In
        </div>`
      }

      return `<div class="h-full flex items-center text-xs font-medium text-slate-700 dark:text-gray-300">
        ${params.value}
      </div>`
    },
  },
  {
    headerName: 'Check In Status',
    field: 'checkInStatus',
    filter: true,
    flex: 1,
    cellRenderer: (params: any) => {
      if (params.data?.isUnmarkedRecord) {
        if (params.data?.status === 'ON_LEAVE') {
          return `<div class="h-full flex items-center">
            <span class="px-2 py-0.5 text-[10px] font-bold uppercase rounded tracking-wider bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border border-sky-300 dark:border-sky-800">
              🏖️ On Leave
            </span>
          </div>`
        }
        return `<div class="h-full flex items-center">
          <span class="px-2 py-0.5 text-[10px] font-bold uppercase rounded tracking-wider bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800 animate-pulse">
            ⚠️ Unmarked
          </span>
        </div>`
      }

      return `<div class="h-full flex items-center text-xs font-medium text-slate-700 dark:text-gray-300">
        ${attendanceStore.formatStatus(params.value)}
      </div>`
    },
  },
  {
    headerName: 'Check Out',
    field: 'checkOut',
    filter: true,
    flex: 1,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-700 dark:text-gray-300">
        ${params.value || '—'}
      </div>`
    },
  },
  {
    headerName: 'Check Out Status',
    field: 'checkOutStatus',
    filter: true,
    flex: 1,
    cellRenderer: (params: any) => {
      if (params.data?.isUnmarkedRecord) {
        return `<div class="h-full flex items-center text-xs font-medium text-slate-400 dark:text-slate-500">
          —
        </div>`
      }

      return `<div class="h-full flex items-center text-xs font-medium text-slate-700 dark:text-gray-300">
        ${attendanceStore.formatStatus(params.value)}
      </div>`
    },
  },
  {
    headerName: 'Overall Status',
    field: 'status',
    filter: true,
    flex: 1,
    cellRenderer: (params: any) => {
      if (params.data?.isUnmarkedRecord) {
        if (params.data?.status === 'ON_LEAVE') {
          return `<div class="h-full flex items-center text-xs font-bold text-sky-600 dark:text-sky-400">
            On Leave
          </div>`
        }
        return `<div class="h-full flex items-center text-xs font-bold text-rose-600 dark:text-rose-400">
          Unmarked / Missing
        </div>`
      }

      return `<div class="h-full flex items-center text-xs font-semibold text-slate-800 dark:text-gray-200">
        ${attendanceStore.formatStatus(params.value)}
      </div>`
    },
  },
  {
    headerName: 'Department',
    field: 'employee',
    filter: true,
    flex: 1.5,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-medium text-slate-700 dark:text-gray-300">
        ${getEmployeeDepartment(params.data)}
      </div>`
    },
  },
]

const columnDefs = computed(() => {
  const isSuper = authStore.isSuperAdmin
  const cols: any[] = [
    ...columnDefsEmployee,
    {
      headerName: 'Reason / Actions',
      field: 'reason',
      flex: 2,
      minWidth: 220,
      cellRenderer: (params: any) => {
        const isAdminOrHR = authStore.isAdmin || authStore.isHR
        const user = authStore.currentUser
        const isCurrentUser = Boolean(user && (
          params.data.employee?.id === user.id ||
          params.data.employeeId === (user.employeeId || user.userD?.employeeId || user.employee?.employeeId)
        ))

        if (params.data?.isUnmarkedRecord) {
          if (params.data?.status === 'ON_LEAVE') {
            return `<div class="h-full flex items-center text-xs font-semibold text-sky-600 dark:text-sky-400">
              ${params.data.reason || 'Approved Leave'}
            </div>`
          }

          if (isAdminOrHR) {
            const isSending = attendanceStore.unmarkedSendingReminders
            const isRequesting = attendanceStore.isRequestingReason
            return `<div class="h-full flex items-center gap-2">
              <button id="send-unmarked-reminder" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950 dark:hover:bg-rose-900 dark:text-rose-300 rounded text-[11px] font-bold transition-all border border-rose-200 dark:border-rose-800 flex items-center gap-1 cursor-pointer" title="Send Attendance Reminder">
                📧 <span>${isSending ? 'Sending...' : 'Send Reminder'}</span>
              </button>
              <button id="request-reason" class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-950 dark:hover:bg-amber-900 dark:text-amber-300 rounded text-[11px] font-bold transition-all border border-amber-200 dark:border-amber-800 flex items-center gap-1 cursor-pointer" title="Request Attendance Reason">
                📩 <span>${isRequesting ? 'Sending...' : 'Request Reason'}</span>
              </button>
            </div>`
          }

          // For regular employees: show Add Reason / View Reason instead of Send Reminder
          const hasReason = params.data.reason
          if (hasReason) {
            return `<div class="h-full flex items-center gap-1.5 text-xs font-medium">
              <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800">
                📝 Reason Added
              </span>
              <button id="view-reason" class="action-btn-view text-slate-600 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer underline">
                View Reason
              </button>
            </div>`
          }

          if (!isCurrentUser) return '<span class="text-slate-400">No Reason</span>'

          return `<div class="h-full flex items-center text-xs font-medium">
            <button id="add-reason" class="action-btn-add text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors font-bold cursor-pointer">
              Add Reason
            </button>
          </div>`
        }

        const hasReason = params.data.reason
        const requiresReason = needsReason(params.data)

        if (hasReason) {
          return `<div class="h-full flex items-center gap-1.5 text-xs font-medium">
            <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800">
              📝 Reason Added
            </span>
            <button id="view-reason" class="action-btn-view text-slate-600 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer underline">
              View Reason
            </button>
          </div>`
        }

        if (requiresReason && isCurrentUser) {
          return `<div class="h-full flex items-center text-xs font-medium">
            <button id="add-reason" class="action-btn-add text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors cursor-pointer">
              Add Reason
            </button>
          </div>`
        }

        if (requiresReason && isAdminOrHR) {
          const isRequesting = attendanceStore.isRequestingReason

          const buttonClass = isRequesting
            ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
            : 'text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors cursor-pointer'

          return `<div class="h-full flex items-center gap-3 text-xs font-medium">
            <span class="text-rose-500 dark:text-rose-400 font-semibold">No Reason</span>
            <button id="request-reason" class="${buttonClass}" ${isRequesting ? 'disabled' : ''}>
              ${isRequesting ? 'Sending...' : 'Request Reason'}
            </button>
          </div>`
        }

        return `<div class="h-full flex items-center text-xs font-medium text-slate-400 dark:text-slate-600">
          No Reason Needed
        </div>`
      },
      onCellClicked: (params: any) => {
        const target = params.event.target as HTMLElement
        const sendReminderBtn = target.closest('#send-unmarked-reminder')
        const requestReasonBtn = target.closest('#request-reason')
        const viewReasonBtn = target.closest('#view-reason')
        const addReasonBtn = target.closest('#add-reason')

        if (sendReminderBtn && params.data?.rawUnmarked) {
          const empId =
            params.data.rawUnmarked.userId || params.data.rawUnmarked.id || params.data.employeeId
          attendanceStore.sendUnmarkedReminders([empId])
          return
        }

        if (requestReasonBtn) {
          attendanceStore.requestReason(params.data)
          return
        }

        if (viewReasonBtn) {
          attendanceStore.openLateReasonModal(params.data, 'view')
          return
        }

        if (addReasonBtn) {
          attendanceStore.openLateReasonModal(params.data, 'edit')
          return
        }
      },
    },
  ]

  // Super Admin Exclusive Action Column: Edit Attendance
  if (isSuper) {
    cols.push({
      headerName: 'Admin Action',
      field: 'superAdminEdit',
      pinned: 'right' as const,
      width: 125,
      cellRenderer: () => {
        return `<div class="h-full flex items-center justify-center">
          <button id="edit-attendance" class="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:hover:bg-amber-900 dark:text-amber-300 rounded text-[11px] font-bold transition-all border border-amber-300 dark:border-amber-800 flex items-center gap-1.5 cursor-pointer shadow-xs hover:scale-105" title="Edit Attendance (Super Admin Only)">
            <svg class="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            <span>Edit</span>
          </button>
        </div>`
      },
      onCellClicked: (params: any) => {
        const target = params.event.target as HTMLElement
        const editBtn = target.closest('#edit-attendance')
        if (editBtn) {
          openSuperAdminEditModal(params.data)
        }
      },
    })
  }

  return cols
})

const onGridReady = () => {}

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(totalBackendRecords.value / attendanceStore.filters.limit))
})

const visiblePages = computed<(number | '...')[]>(() => {
  const total = totalPages.value
  const current = attendanceStore.filters.page

  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages: (number | '...')[] = [1]

  if (current > 3) pages.push('...')

  for (let page = Math.max(2, current - 1); page <= Math.min(total - 1, current + 1); page++) {
    pages.push(page)
  }

  if (current < total - 2) pages.push('...')

  pages.push(total)

  return pages
})

const goToPage = async (page: number) => {
  if (page < 1 || page > totalPages.value || attendanceStore.loading) return

  attendanceStore.filters.page = page

  if (attendanceScope.value !== 'personal') await attendanceStore.fetchAttendanceRecords()
}

const onPageSizeChange = async () => {
  attendanceStore.filters.page = 1

  if (attendanceScope.value !== 'personal') await attendanceStore.fetchAttendanceRecords()
}

let unmarkedSearchTimeout: any = null

const getInitials = (name?: string) => {
  if (!name) return '?'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
}

const fetchUnmarkedData = async () => {
  await attendanceStore.fetchUnmarkedAttendance()
}

const handleUnmarkedSearchDebounce = () => {
  if (unmarkedSearchTimeout) clearTimeout(unmarkedSearchTimeout)
  unmarkedSearchTimeout = setTimeout(() => {
    attendanceStore.unmarkedFilters.page = 1
    fetchUnmarkedData()
  }, 350)
}

const getDayNameFromDateStr = (dateStr?: string) => {
  if (!dateStr) return '—'
  const date = new Date(`${dateStr}T00:00:00.000Z`)
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return dayNames[date.getUTCDay()] || '—'
}

const unmarkedColumnDefs = ref([
  {
    headerName: 'Day',
    field: 'dayName',
    filter: true,
    flex: 0.8,
    pinned: 'left' as const,
    cellRenderer: (params: any) => {
      const day = params.value || getDayNameFromDateStr(params.data?.date)
      return `<div class="h-full flex items-center font-bold text-xs text-indigo-600 dark:text-indigo-400">
        ${day}
      </div>`
    },
  },
  {
    headerName: 'Date',
    field: 'date',
    filter: true,
    flex: 0.9,
    pinned: 'left' as const,
    cellRenderer: (params: any) => {
      const dateDisplay = formatDateLabel(params.value) || params.value || '—'
      return `<div class="h-full flex items-center font-semibold text-xs text-slate-800 dark:text-slate-200">
        ${dateDisplay}
      </div>`
    },
  },
  {
    headerName: 'Employee Name',
    field: 'fullName',
    filter: true,
    flex: 1.2,
    pinned: 'left' as const,
    cellRenderer: (params: any) => {
      const emp = params.data
      if (!emp) return ''
      const rank = emp.userRank || 'Employee'
      const initials = getInitials(emp.fullName)
      const imgTag = emp.profilePicture
        ? `<img src="${emp.profilePicture}" class="w-full h-full object-cover" />`
        : `<span>${initials}</span>`
      return `<div class="h-full flex items-center gap-2.5">
        <div class="w-7 h-7 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold flex items-center justify-center text-[11px] overflow-hidden border border-rose-300 dark:border-rose-800">
          ${imgTag}
        </div>
        <div class="leading-tight">
          <div class="font-bold text-xs text-slate-900 dark:text-white">${emp.fullName || ''}</div>
          <div class="text-[10px] text-slate-400 dark:text-slate-500">${rank}</div>
        </div>
      </div>`
    },
  },
  {
    headerName: 'Employee ID',
    field: 'employeeId',
    filter: true,
    flex: 0.8,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-bold text-slate-700 dark:text-slate-300">
        #${params.value || '—'}
      </div>`
    },
  },
  {
    headerName: 'Email',
    field: 'email',
    filter: true,
    flex: 1.3,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs text-slate-600 dark:text-slate-400">
        ${params.value || '—'}
      </div>`
    },
  },
  {
    headerName: 'Department',
    field: 'department',
    filter: true,
    flex: 1,
    cellRenderer: (params: any) => {
      return `<div class="h-full flex items-center text-xs font-semibold text-slate-800 dark:text-slate-200">
        ${params.value || 'General'}
      </div>`
    },
  },
  {
    headerName: 'Designation / Position',
    field: 'designation',
    filter: true,
    flex: 1.1,
    cellRenderer: (params: any) => {
      let title = params.value || params.data?.position || 'Staff'
      if (typeof title === 'object' && title !== null) {
        title = title.title || title.name || title.description || 'Staff'
      } else if (typeof title === 'string' && title.startsWith('{') && title.endsWith('}')) {
        try {
          const parsed = JSON.parse(title)
          title = parsed.title || parsed.name || parsed.description || title
        } catch (e) {}
      }
      return `<div class="h-full flex items-center text-xs text-slate-600 dark:text-slate-400">
        ${title}
      </div>`
    },
  },
  {
    headerName: 'Status',
    field: 'status',
    filter: true,
    flex: 1.1,
    cellRenderer: (params: any) => {
      const emp = params.data
      if (!emp) return ''
      if (emp.status === 'ON_LEAVE') {
        const leaveType = emp.leaveInfo?.leaveType || 'Approved'
        return `<div class="h-full flex items-center">
          <span class="px-2 py-0.5 text-[10px] font-bold uppercase rounded tracking-wider bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border border-sky-300 dark:border-sky-800">
            🏖️ On Leave (${leaveType})
          </span>
        </div>`
      }
      return `<div class="h-full flex items-center">
        <span class="px-2 py-0.5 text-[10px] font-bold uppercase rounded tracking-wider bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800 animate-pulse">
          ⚠️ Unmarked / Missing
        </span>
      </div>`
    },
  },
  {
    headerName: 'Actions',
    field: 'id',
    flex: 1,
    cellRenderer: (params: any) => {
      const isSending = attendanceStore.unmarkedSendingReminders
      return `<div class="h-full flex items-center justify-end">
        <button id="send-single-reminder" class="px-2.5 py-1 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 dark:bg-slate-800 dark:hover:bg-rose-950 dark:text-slate-300 dark:hover:text-rose-300 rounded text-[11px] font-bold transition-all border border-slate-200 dark:border-slate-700 flex items-center gap-1 cursor-pointer">
          📧 <span>${isSending ? 'Sending...' : 'Send Reminder'}</span>
        </button>
      </div>`
    },
    onCellClicked: (params: any) => {
      const target = params.event.target as HTMLElement
      const btn = target.closest('#send-single-reminder')
      if (btn && params.data?.id) {
        attendanceStore.sendUnmarkedReminders([params.data.id])
      }
    },
  },
])

const scrollToUnmarkedSection = () => {
  attendanceStore.filters.arrivalStatus = 'UNMARKED'
  applyFilters()
  const el = document.getElementById('main-table-container')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}

onMounted(async () => {
  attendanceStore.connectRealtimeAttendance()

  if (isPrivileged.value) {
    await companyStore.fetchCompanies({ limit: -1, isActive: 'true' })

    if (!attendanceStore.filters.companyId) {
      attendanceStore.filters.companyId =
        companyStore.companies.find((company) => company.isDefault)?.id || ''
    }

    exportForm.value.companyId = attendanceStore.filters.companyId
    attendanceScope.value = 'company'
    attendanceStore.filters.scope = 'company'
  } else {
    // For Line Managers and regular Employees: DEFAULT IS PERSONAL!
    attendanceScope.value = 'personal'
    attendanceStore.filters.scope = 'personal'
    attendanceStore.resetFilters()
    searchText.value = ''
    attendanceStore.filters.employeeId = authStore.currentUser?.id || 'me'
    setDatePreset('thisMonth')
  }

  await attendanceStore.fetchAttendanceRecords()
  await attendanceStore.fetchZKTecoStats()
  await attendanceStore.fetchUnmarkedAttendance()
})

onBeforeUnmount(() => {
  attendanceStore.disconnectRealtimeAttendance()
})
</script>
<style scoped>
.fade-in-enter-active,
.fade-in-leave-active {
  transition: opacity 0.3s ease;
}
.fade-in-enter-from,
.fade-in-leave-to {
  opacity: 0;
}

.date-input {
  color-scheme: light;
}

.dark .date-input {
  color-scheme: dark;
}

.date-input::-webkit-calendar-picker-indicator {
  cursor: pointer;
  opacity: 0;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.date-input::-webkit-datetime-edit {
  padding: 0;
}

.date-input::-webkit-datetime-edit-fields-wrapper {
  padding: 0;
}
:deep(.p-dialog-mask) {
  backdrop-filter: blur(10px);
  background: rgba(15, 23, 42, 0.58) !important;
}

:deep(.p-dialog) {
  border-radius: 1rem;
  overflow: hidden;
}

:deep(.p-dialog-header) {
  border-bottom: 1px solid rgba(148, 163, 184, 0.2);
}

:deep(.p-multiselect),
:deep(.p-datepicker),
:deep(.p-inputtext) {
  font-size: 0.875rem;
}
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-active > div,
.modal-fade-leave-active > div {
  transition:
    transform 0.22s ease,
    opacity 0.22s ease;
}

.modal-fade-enter-from > div,
.modal-fade-leave-to > div {
  transform: translateY(12px) scale(0.98);
  opacity: 0;
}
</style>
