<template>
  <component :is="authStore.isHR || authStore.isAdmin ? AdminLayout : UserLayout">
    <div class="space-y-4">

      <!-- ── Page Header ── -->
      <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 px-5 py-4">
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 class="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              {{ pageTitle }}
              <button @click="showPdrInfo = true"
                class="text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
                title="What is a PDR?">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9Z" clip-rule="evenodd" />
                </svg>
              </button>
            </h1>
            <p class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{{ pageSubtitle }}</p>
          </div>
          <div v-if="canUsePdrManagementFilters" class="flex items-center gap-2 shrink-0">
            <button @click="showExportDialog = true"
              class="inline-flex items-center gap-2 bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              </svg>
              Export PDR Data
            </button>
            <button v-if="authStore.isHR" @click="navigateToCreatePDR"
              class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm">
              <PlusIcon class="w-4 h-4" />
              Create PDRs
            </button>
          </div>
        </div>
      </div>

      <!-- ── Stats Cards ── -->
      <div v-if="showOverallSummary" class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
            <UserGroupIcon class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div class="min-w-0">
            <p class="text-2xl font-bold text-gray-900 dark:text-white leading-none">{{ totalPdrs }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Total PDRs</p>
          </div>
        </div>
        <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
            <CheckIcon class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div class="min-w-0">
            <p class="text-2xl font-bold text-gray-900 dark:text-white leading-none">{{ completedPdrs }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Completed</p>
          </div>
        </div>
        <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
            <CalenderIcon class="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div class="min-w-0">
            <p class="text-2xl font-bold text-gray-900 dark:text-white leading-none">{{ pendingPdrs }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Pending</p>
          </div>
        </div>
        <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-900/30 flex items-center justify-center shrink-0">
            <UserCircleIcon class="w-5 h-5 text-violet-600 dark:text-violet-400" />
          </div>
          <div class="min-w-0">
            <p class="text-2xl font-bold text-gray-900 dark:text-white leading-none">{{ inProgressPdrs }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">In Progress</p>
          </div>
        </div>
      </div>

      <!-- ── HR Section Tabs ── -->
      <div v-if="authStore.isHR" class="flex justify-center">
        <div class="inline-flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1 gap-1">
          <button @click="activeSection = 'mine'; fetchSectionPdrs('mine')"
            :class="['px-5 py-2 text-sm font-medium rounded-lg transition-all duration-200',
              activeSection === 'mine'
                ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200']">
            My PDRs
          </button>
          <button v-if="isHRLineManager" @click="activeSection = 'team'; fetchSectionPdrs('team')"
            :class="['px-5 py-2 text-sm font-medium rounded-lg transition-all duration-200',
              activeSection === 'team'
                ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200']">
            Team PDRs
          </button>
          <button @click="activeSection = 'all'; fetchSectionPdrs('all')"
            :class="['px-5 py-2 text-sm font-medium rounded-lg transition-all duration-200',
              activeSection === 'all'
                ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200']">
            All Employee PDRs
          </button>
        </div>
      </div>

      <!-- ── Filters ── -->
      <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-3">
        <div class="flex flex-wrap gap-2 items-center">

          <!-- Search -->
          <div class="relative flex-1 min-w-[160px]">
            <svg class="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none transition-colors"
              :class="searchQuery ? 'text-indigo-500' : 'text-gray-400'"
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input v-model="searchQuery" type="text" placeholder="Search name, cycle, status…"
              class="w-full pl-8 pr-3 py-1.5 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:text-white placeholder-gray-400 transition-all"
              :class="searchQuery
                ? 'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-300 dark:border-indigo-700'
                : 'bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700'" />
          </div>

          <!-- Cycle -->
          <select v-model="selectedCycle"
            class="px-3 py-1.5 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white min-w-[120px] transition-all font-medium"
            :class="selectedCycle
              ? 'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
              : 'bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'">
            <option value="">All Cycles</option>
            <option v-for="cycle in cycles" :key="cycle" :value="cycle">{{ cycle }}</option>
          </select>

          <!-- Status -->
          <select v-model="selectedStatus"
            class="px-3 py-1.5 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white min-w-[140px] transition-all font-medium"
            :class="selectedStatus
              ? 'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
              : 'bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'">
            <option value="">All Statuses</option>
            <option v-for="opt in statusFilterOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>

          <!-- Company -->
          <select v-if="canUsePdrManagementFilters" v-model="selectedCompany"
            class="px-3 py-1.5 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white min-w-[140px] transition-all font-medium"
            :class="selectedCompany
              ? 'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
              : 'bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'">
            <option value="">All Companies</option>
            <option v-for="company in companyStore.companies" :key="company.id" :value="company.id">
              {{ company.name }}
            </option>
          </select>

          <!-- Department -->
          <select v-if="canUsePdrManagementFilters" v-model="selectedDepartment"
            class="px-3 py-1.5 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white min-w-[140px] transition-all font-medium"
            :class="selectedDepartment
              ? 'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
              : 'bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'">
            <option value="">All Departments</option>
            <option v-for="dept in companyDepartments" :key="dept.id" :value="dept.name">{{ dept.name }}</option>
          </select>

          <!-- Clear all filters button (visible only when at least one filter is active) -->
          <button v-if="activeFilterCount > 0" @click="clearFilters"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800/50 rounded-lg transition-colors shrink-0">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
            Clear
            <span class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-red-200 dark:bg-red-800 text-red-700 dark:text-red-300 text-[10px] font-bold leading-none">{{ activeFilterCount }}</span>
          </button>

        </div>
      </div>

      <!-- Employee portal closing countdowns -->
      <div v-if="employeePortalNotices.length" class="space-y-2">
        <div
          v-for="notice in employeePortalNotices"
          :key="notice.id"
          class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border px-4 py-3"
          :class="isEmployeePortalClosed(notice)
            ? 'border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20'
            : 'border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/20'"
        >
          <div>
            <p class="text-sm font-semibold text-gray-900 dark:text-white">
              {{ notice.pdr_cycle || 'PDR' }} employee access
            </p>
            <p class="text-xs text-gray-600 dark:text-gray-300">
              {{ isEmployeePortalClosed(notice) ? 'Closed by HR — this PDR is read-only.' : `Scheduled to close ${formatDate(notice.employeePortalClosesAt || '')}` }}
            </p>
          </div>
          <span
            class="font-mono text-sm font-bold"
            :class="isEmployeePortalClosed(notice) ? 'text-red-700 dark:text-red-300' : 'text-amber-700 dark:text-amber-300'"
          >
            {{ formatPortalCountdown(notice) }}
          </span>
        </div>
      </div>

      <!-- ── Content ── -->
      <div>

        <!-- Loading -->
        <div v-if="isLoading" class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 py-16 text-center">
          <svg class="animate-spin w-8 h-8 text-indigo-500 mx-auto" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          <p class="mt-3 text-sm text-gray-500 dark:text-gray-400">Loading PDRs…</p>
        </div>

        <!-- Error -->
        <div v-else-if="error" class="bg-white dark:bg-gray-900 rounded-xl border border-red-200 dark:border-red-800/40 py-10 text-center">
          <p class="text-sm text-red-600 dark:text-red-400 mb-3">{{ error }}</p>
          <button @click="refetchWithFilters(pagination.currentPage)"
            class="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors">
            Retry
          </button>
        </div>

        <!-- ── HR TABLE ── -->
        <template v-else-if="isHR">
          <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div
              v-if="filteredPdrs.length"
              class="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 dark:border-gray-800 px-4 py-3"
            >
              <div class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <span class="inline-flex min-w-6 h-6 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 px-2 font-semibold">
                  {{ selectedPdrIds.length }}
                </span>
                selected for employee access closing
              </div>
              <button
                type="button"
                :disabled="selectedPdrIds.length === 0"
                @click="openEmployeePortalCloseModal"
                class="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Close employee access
              </button>
            </div>
            <div v-if="filteredPdrs.length === 0" class="py-14 text-center">
              <UserGroupIcon class="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p class="text-sm text-gray-400">{{ pdrs.length === 0 ? 'No PDRs found' : 'No PDRs match your filters' }}</p>
            </div>
            <div v-else class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                    <th class="w-10 px-4 py-2.5 text-left">
                      <input
                        type="checkbox"
                        :checked="allVisiblePdrsSelected"
                        :indeterminate="someVisiblePdrsSelected"
                        aria-label="Select all visible PDRs"
                        class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        @change="toggleAllVisiblePdrs"
                      />
                    </th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Cycle</th>
                    <th v-if="activeSection !== 'mine'" class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Employee</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Department</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Line Manager</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Status</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Progress</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Created</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                  <tr v-for="pdr in filteredPdrs" :key="pdr.id" class="hover:bg-indigo-50/30 dark:hover:bg-gray-800/40 transition-colors">
                    <td class="px-4 py-2.5">
                      <input
                        v-model="selectedPdrIds"
                        type="checkbox"
                        :value="pdr.id"
                        :disabled="pdr.isCompleted"
                        :aria-label="`Select PDR for ${pdr.user?.firstName || 'employee'}`"
                        class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                      />
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <span class="text-sm font-semibold text-gray-800 dark:text-gray-200">{{ pdr.pdr_cycle || 'N/A' }}</span>
                      <p class="text-[10px] font-medium text-indigo-500">{{ pdr.company?.name || '—' }}</p>
                    </td>
                    <td v-if="activeSection !== 'mine'" class="px-4 py-2.5">
                      <div class="flex items-center gap-2.5">
                        <div class="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                          :style="{ backgroundColor: avatarColor(pdr.user?.firstName, pdr.user?.lastName) }">
                          {{ (pdr.user?.firstName?.[0] ?? '').toUpperCase() }}{{ (pdr.user?.lastName?.[0] ?? '').toUpperCase() }}
                        </div>
                        <div class="min-w-0">
                          <p class="text-sm font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">{{ pdr.user?.firstName }} {{ pdr.user?.lastName }}</p>
                          <p class="text-xs text-gray-400 truncate max-w-[140px]">{{ pdr.user?.officialEmail }}</p>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <span class="text-sm text-gray-600 dark:text-gray-400">{{ pdr.user?.department || '—' }}</span>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <span class="text-sm text-gray-600 dark:text-gray-400">{{ pdr.linemanager ? `${pdr.linemanager.firstName} ${pdr.linemanager.lastName}` : '—' }}</span>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <span :class="getStatusBadgeClass(pdr.overallStatus as PdrOverallStatus)">{{ getStatusLabel(pdr.overallStatus as PdrOverallStatus, true) }}</span>
                      <p v-if="pdr.employeePortalClosesAt" class="mt-1 text-[10px] font-semibold" :class="isEmployeePortalClosed(pdr) ? 'text-red-600' : 'text-amber-600'">
                        {{ formatPortalAccessStatus(pdr) }}
                      </p>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <div class="flex items-center gap-2">
                        <div class="w-16 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div class="h-full rounded-full transition-all"
                            :class="progressColor(getPdrProgress(pdr.overallStatus as PdrOverallStatus))"
                            :style="{ width: `${getPdrProgress(pdr.overallStatus as PdrOverallStatus)}%` }">
                          </div>
                        </div>
                        <span class="text-xs font-medium text-gray-500 dark:text-gray-400 w-8">{{ getPdrProgress(pdr.overallStatus as PdrOverallStatus) }}%</span>
                      </div>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <span class="text-xs text-gray-500 dark:text-gray-400">{{ formatDate(pdr.creation_date) }}</span>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <div class="flex items-center gap-1.5">
                        <button @click="viewPdr(pdr)" title="View PDR"
                          class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 rounded-md transition-colors">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                          View
                        </button>
                        <button v-if="canEdit(pdr)" @click="editPdr(pdr)"
                          :title="activeSection === 'team' ? 'Fill PDR' : 'Edit PDR'"
                          class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                          {{ activeSection === 'team' ? 'Fill' : 'Edit' }}
                        </button>
                        <button v-if="authStore.isHR && !pdr.isCompleted" @click="openDeadlineModal(pdr)"
                          title="Edit Deadlines"
                          class="inline-flex items-center justify-center w-6 h-6 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/40 rounded-md transition-colors">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>

        <!-- ── ADMIN TABLE ── -->
        <template v-else-if="isAdmin">
          <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div v-if="filteredPdrs.length === 0" class="py-14 text-center">
              <UserGroupIcon class="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p class="text-sm text-gray-400">{{ pdrs.length === 0 ? 'No PDRs found' : 'No PDRs match your filters' }}</p>
            </div>
            <div v-else class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Cycle</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Employee</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Line Manager</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Status</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Progress</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Created</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                  <tr v-for="pdr in filteredPdrs" :key="pdr.id" class="hover:bg-indigo-50/30 dark:hover:bg-gray-800/40 transition-colors">
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <span class="text-sm font-semibold text-gray-800 dark:text-gray-200">{{ pdr.pdr_cycle || 'N/A' }}</span>
                      <p class="text-[10px] font-medium text-indigo-500">{{ pdr.company?.name || '—' }}</p>
                    </td>
                    <td class="px-4 py-2.5">
                      <div class="flex items-center gap-2.5">
                        <div class="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                          :style="{ backgroundColor: avatarColor(pdr.user?.firstName, pdr.user?.lastName) }">
                          {{ (pdr.user?.firstName?.[0] ?? '').toUpperCase() }}{{ (pdr.user?.lastName?.[0] ?? '').toUpperCase() }}
                        </div>
                        <div class="min-w-0">
                          <p class="text-sm font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">{{ pdr.user?.firstName }} {{ pdr.user?.lastName }}</p>
                          <p class="text-xs text-gray-400 truncate max-w-[140px]">{{ pdr.user?.officialEmail }}</p>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <span class="text-sm text-gray-600 dark:text-gray-400">{{ pdr.linemanager ? `${pdr.linemanager.firstName} ${pdr.linemanager.lastName}` : '—' }}</span>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <span :class="getStatusBadgeClass(pdr.overallStatus as PdrOverallStatus)">{{ getStatusLabel(pdr.overallStatus as PdrOverallStatus, true) }}</span>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <div class="flex items-center gap-2">
                        <div class="w-16 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div class="h-full rounded-full" :class="progressColor(getPdrProgress(pdr.overallStatus as PdrOverallStatus))" :style="{ width: `${getPdrProgress(pdr.overallStatus as PdrOverallStatus)}%` }"></div>
                        </div>
                        <span class="text-xs text-gray-500 w-8">{{ getPdrProgress(pdr.overallStatus as PdrOverallStatus) }}%</span>
                      </div>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <span class="text-xs text-gray-500 dark:text-gray-400">{{ formatDate(pdr.creation_date) }}</span>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <button @click="viewPdr(pdr)" title="View"
                        class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 rounded-md transition-colors">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                        View
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>

        <!-- Empty for regular Employee (no LM/HR/Admin role) -->
        <div v-else-if="!showLineManagerLayout && !showDirectorLayout && !isHR && !isAdmin && filteredPdrs.length === 0"
          class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 py-14 text-center">
          <UserGroupIcon class="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p class="text-sm text-gray-400">{{ pdrs.length === 0 ? 'No PDRs found' : 'No PDRs match your filters' }}</p>
        </div>

        <!-- ── LINE MANAGER ── -->
        <template v-else-if="showLineManagerLayout">
          <!-- My Own PDRs — only when the user actually has own PDRs -->
          <div v-if="ownPdrs.length > 0" class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden mb-4">
            <div class="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2">
              <UserCircleIcon class="w-4 h-4 text-indigo-500" />
              <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-200">My PDRs</h2>
              <span class="ml-auto text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">{{ filteredOwnPdrs.length }}</span>
            </div>
            <div v-if="filteredOwnPdrs.length === 0" class="py-10 text-center">
              <UserCircleIcon class="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
              <p class="text-sm text-gray-400">{{ ownPdrs.length === 0 ? 'No PDRs assigned to you' : 'No matches' }}</p>
            </div>
            <div v-else class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Cycle</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Line Manager</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Progress</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Created</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                  <tr v-for="pdr in filteredOwnPdrs" :key="pdr.id" class="hover:bg-indigo-50/30 dark:hover:bg-gray-800/40 transition-colors">
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm font-semibold text-gray-800 dark:text-gray-200">{{ pdr.pdr_cycle || 'N/A' }}</span><p class="text-[10px] font-medium text-indigo-500">{{ pdr.company?.name || '—' }}</p></td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm text-gray-600 dark:text-gray-400">{{ pdr.linemanager ? `${pdr.linemanager.firstName} ${pdr.linemanager.lastName}` : '—' }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span :class="getStatusBadgeClass(pdr.overallStatus as PdrOverallStatus)">{{ getStatusLabel(pdr.overallStatus as PdrOverallStatus, true) }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <div class="flex items-center gap-2">
                        <div class="w-16 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden"><div class="h-full rounded-full" :class="progressColor(getPdrProgress(pdr.overallStatus as PdrOverallStatus))" :style="{ width: `${getPdrProgress(pdr.overallStatus as PdrOverallStatus)}%` }"></div></div>
                        <span class="text-xs text-gray-500 w-8">{{ getPdrProgress(pdr.overallStatus as PdrOverallStatus) }}%</span>
                      </div>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-xs text-gray-500">{{ formatDate(pdr.creation_date) }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <div class="flex items-center gap-1.5">
                        <button @click="viewPdr(pdr)" class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 rounded-md transition-colors">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                          View
                        </button>
                        <button v-if="canEdit(pdr)" @click="editPdr(pdr)" class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                          Fill
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Team PDRs Hierarchy — only when hierarchy data exists
               (backend provides teamHierarchy for LINE_MANAGER-rank users;
               never render an empty shell just because the layout is active) -->
          <div v-if="pdrStore.hierarichalRecords.length > 0" class="space-y-3">
            <div class="flex items-center justify-between pb-1">
              <div class="flex items-center gap-2">
                <UserGroupIcon class="w-5 h-5 text-indigo-500" />
                <h2 class="text-base font-bold text-gray-900 dark:text-white">Team PDRs Hierarchy</h2>
              </div>
              <span class="text-xs bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-full font-medium">
                {{ pdrStore.hierarichalRecords.length }} Direct Teams
              </span>
            </div>

            <div v-if="pdrStore.hierarichalRecords.length === 0"
              class="py-12 text-center bg-white dark:bg-gray-900 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
              <UserGroupIcon class="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p class="text-sm text-gray-400">No team PDR records found</p>
            </div>

            <div v-else class="space-y-3">
              <div v-for="rec in pdrStore.hierarichalRecords" :key="rec.pdr.id"
                class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                <!-- Direct Subordinate Header -->
                <div class="p-4 bg-gray-50/60 dark:bg-gray-800/40 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                      :style="{ backgroundColor: avatarColor(rec.pdr.user?.firstName, rec.pdr.user?.lastName) }">
                      {{ (rec.pdr.user?.firstName?.[0] ?? '').toUpperCase() }}{{ (rec.pdr.user?.lastName?.[0] ?? '').toUpperCase() }}
                    </div>
                    <div>
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-sm font-bold text-gray-900 dark:text-white">{{ rec.pdr.user?.firstName }} {{ rec.pdr.user?.lastName }}</span>
                        <span class="text-[10px] uppercase font-bold tracking-wider bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded">Direct Team</span>
                      </div>
                      <p class="text-xs text-gray-400">{{ rec.pdr.user?.email }}</p>
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-3 sm:justify-end text-xs">
                    <div>
                      <span class="text-gray-400 text-[10px] uppercase font-medium block">Cycle</span>
                      <span class="font-semibold text-gray-700 dark:text-gray-300">{{ rec.pdr.pdr_cycle || 'N/A' }}</span>
                    </div>
                    <div>
                      <span class="text-gray-400 text-[10px] uppercase font-medium block">Status</span>
                      <span :class="getStatusBadgeClass(rec.pdr.overallStatus as PdrOverallStatus)">{{ getStatusLabel(rec.pdr.overallStatus as PdrOverallStatus, true) }}</span>
                    </div>
                    <div>
                      <span class="text-gray-400 text-[10px] uppercase font-medium block mb-1">Progress {{ getPdrProgress(rec.pdr.overallStatus as PdrOverallStatus) }}%</span>
                      <div class="w-24 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div class="h-full rounded-full" :class="progressColor(getPdrProgress(rec.pdr.overallStatus as PdrOverallStatus))" :style="{ width: `${getPdrProgress(rec.pdr.overallStatus as PdrOverallStatus)}%` }"></div>
                      </div>
                    </div>
                    <div class="flex items-center gap-1.5 pt-1 sm:pt-0">
                      <button @click="viewPdr(rec.pdr)"
                        class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 rounded-md transition-colors">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                        View
                      </button>
                      <button v-if="canEdit(rec.pdr)" @click="editPdr(rec.pdr)"
                        class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                        Fill PDR
                      </button>
                      <span v-else-if="getManagerActionText(rec.pdr)" class="text-gray-400 text-xs italic">{{ getManagerActionText(rec.pdr) }}</span>
                    </div>
                  </div>
                </div>

                <!-- Nested children -->
                <div class="p-4 bg-white dark:bg-gray-900">
                  <div v-if="rec.children && rec.children.length > 0" class="space-y-3">
                    <h4 class="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                      <span class="w-4 h-px bg-gray-300 dark:bg-gray-600"></span>
                      Indirect Reports (Reporting to {{ rec.pdr.user?.firstName }})
                    </h4>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pl-4 border-l-2 border-gray-100 dark:border-gray-800">
                      <div v-for="childRec in rec.children" :key="childRec.pdr.id"
                        class="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 hover:border-indigo-200 dark:hover:border-indigo-900/60 transition-all">
                        <div class="flex justify-between items-start mb-2.5">
                          <div class="flex items-center gap-2">
                            <div class="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                              :style="{ backgroundColor: avatarColor(childRec.pdr.user?.firstName, childRec.pdr.user?.lastName) }">
                              {{ (childRec.pdr.user?.firstName?.[0] ?? '').toUpperCase() }}{{ (childRec.pdr.user?.lastName?.[0] ?? '').toUpperCase() }}
                            </div>
                            <div>
                              <p class="text-sm font-semibold text-gray-900 dark:text-white">{{ childRec.pdr.user?.firstName }} {{ childRec.pdr.user?.lastName }}</p>
                              <p class="text-xs text-gray-400">{{ childRec.pdr.user?.email }}</p>
                            </div>
                          </div>
                          <span class="text-xs font-mono text-gray-400 bg-white dark:bg-gray-800 px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700">{{ childRec.pdr.pdr_cycle }}</span>
                        </div>
                        <div class="space-y-1.5 mb-3">
                          <div class="flex items-center justify-between text-xs">
                            <span :class="getStatusBadgeClass(childRec.pdr.overallStatus as PdrOverallStatus)">{{ getStatusLabel(childRec.pdr.overallStatus as PdrOverallStatus, true) }}</span>
                            <span class="text-gray-500 font-medium">{{ getPdrProgress(childRec.pdr.overallStatus as PdrOverallStatus) }}%</span>
                          </div>
                          <div class="w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div class="h-full rounded-full" :class="progressColor(getPdrProgress(childRec.pdr.overallStatus as PdrOverallStatus))" :style="{ width: `${getPdrProgress(childRec.pdr.overallStatus as PdrOverallStatus)}%` }"></div>
                          </div>
                        </div>
                        <div class="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                          <button @click="viewPdr(childRec.pdr)" class="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                            View Record
                          </button>
                          <button v-if="canEdit(childRec.pdr)" @click="editPdr(childRec.pdr)" class="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                            Fill Form
                          </button>
                          <span v-else-if="getManagerActionText(childRec.pdr)" class="text-gray-400 text-[11px] italic">{{ getManagerActionText(childRec.pdr) }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div v-else class="text-xs text-gray-400 italic flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                    No indirect reports under this employee.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Line-manager assignments — PDRs where this user is the
               assigned linemanager_id (directorPdrLists.lineManagerReviewPdrs).
               Shown for ANY assigned user: the team hierarchy above only has
               data for LINE_MANAGER-rank users, so without this table a
               DIRECTOR-rank user's assigned team PDRs would render nowhere. -->
          <div v-if="filteredLineManagerReviewPdrs.length > 0" class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div class="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2">
              <svg class="w-4 h-4 text-indigo-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-200">Review PDRs — as Line Manager</h2>
              <span class="ml-auto text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">{{ filteredLineManagerReviewPdrs.length }}</span>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Cycle</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Employee</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Line Manager</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Status</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Progress</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Created</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                  <tr v-for="pdr in filteredLineManagerReviewPdrs" :key="pdr.id" class="hover:bg-indigo-50/30 dark:hover:bg-gray-800/40 transition-colors">
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm font-semibold text-gray-800 dark:text-gray-200">{{ pdr.pdr_cycle || 'N/A' }}</span><p class="text-[10px] font-medium text-indigo-500">{{ pdr.company?.name || '—' }}</p></td>
                    <td class="px-4 py-2.5">
                      <div class="flex items-center gap-2.5">
                        <div class="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" :style="{ backgroundColor: avatarColor(pdr.user?.firstName, pdr.user?.lastName) }">
                          {{ (pdr.user?.firstName?.[0] ?? '').toUpperCase() }}{{ (pdr.user?.lastName?.[0] ?? '').toUpperCase() }}
                        </div>
                        <div class="min-w-0">
                          <p class="text-sm font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">{{ pdr.user?.firstName }} {{ pdr.user?.lastName }}</p>
                          <p class="text-xs text-gray-400 truncate max-w-[140px]">{{ pdr.user?.officialEmail }}</p>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm text-gray-600 dark:text-gray-400">{{ pdr.linemanager ? `${pdr.linemanager.firstName} ${pdr.linemanager.lastName}` : '—' }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span :class="getStatusBadgeClass(pdr.overallStatus as PdrOverallStatus)">{{ getStatusLabel(pdr.overallStatus as PdrOverallStatus, true) }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden"><div class="h-full rounded-full" :class="progressColor(getPdrProgress(pdr.overallStatus as PdrOverallStatus))" :style="{ width: `${getPdrProgress(pdr.overallStatus as PdrOverallStatus)}%` }"></div></div><span class="text-xs text-gray-500 w-8">{{ getPdrProgress(pdr.overallStatus as PdrOverallStatus) }}%</span></div>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-xs text-gray-500">{{ formatDate(pdr.creation_date) }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <div class="flex items-center gap-1.5">
                        <button v-if="canEdit(pdr)" @click="editPdr(pdr)" class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                          Fill
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Director assignments — PDRs where this user is the assigned
               director (director_id), independent of their line-management
               team. Rendered only when such assignments exist. -->
          <div v-if="filteredDirectorReviewPdrs.length > 0" class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div class="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2">
              <svg class="w-4 h-4 text-violet-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>
              <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-200">Review PDRs — as Managing Partner</h2>
              <span class="ml-auto text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">{{ filteredDirectorReviewPdrs.length }}</span>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Cycle</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Employee</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Line Manager</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Status</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Progress</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Created</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                  <tr v-for="pdr in filteredDirectorReviewPdrs" :key="pdr.id" class="hover:bg-indigo-50/30 dark:hover:bg-gray-800/40 transition-colors">
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm font-semibold text-gray-800 dark:text-gray-200">{{ pdr.pdr_cycle || 'N/A' }}</span><p class="text-[10px] font-medium text-indigo-500">{{ pdr.company?.name || '—' }}</p></td>
                    <td class="px-4 py-2.5">
                      <div class="flex items-center gap-2.5">
                        <div class="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" :style="{ backgroundColor: avatarColor(pdr.user?.firstName, pdr.user?.lastName) }">
                          {{ (pdr.user?.firstName?.[0] ?? '').toUpperCase() }}{{ (pdr.user?.lastName?.[0] ?? '').toUpperCase() }}
                        </div>
                        <div class="min-w-0">
                          <p class="text-sm font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">{{ pdr.user?.firstName }} {{ pdr.user?.lastName }}</p>
                          <p class="text-xs text-gray-400 truncate max-w-[140px]">{{ pdr.user?.officialEmail }}</p>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm text-gray-600 dark:text-gray-400">{{ pdr.linemanager ? `${pdr.linemanager.firstName} ${pdr.linemanager.lastName}` : '—' }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span :class="getStatusBadgeClass(pdr.overallStatus as PdrOverallStatus)">{{ getStatusLabel(pdr.overallStatus as PdrOverallStatus, true) }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden"><div class="h-full rounded-full" :class="progressColor(getPdrProgress(pdr.overallStatus as PdrOverallStatus))" :style="{ width: `${getPdrProgress(pdr.overallStatus as PdrOverallStatus)}%` }"></div></div><span class="text-xs text-gray-500 w-8">{{ getPdrProgress(pdr.overallStatus as PdrOverallStatus) }}%</span></div>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-xs text-gray-500">{{ formatDate(pdr.creation_date) }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <div class="flex items-center gap-1.5">
                        <button v-if="canEdit(pdr)" @click="editPdr(pdr)" class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                          Fill
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>

        <!-- ── DIRECTOR ── -->
        <template v-else-if="showDirectorLayout">
          <div class="space-y-4">

            <!-- Line Manager Review — only when the user is assigned as linemanager_id -->
            <div v-if="filteredLineManagerReviewPdrs.length > 0" class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              <div class="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2">
                <svg class="w-4 h-4 text-indigo-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-200">Review PDRs — as Line Manager</h2>
                <span class="ml-auto text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">{{ filteredLineManagerReviewPdrs.length }}</span>
              </div>
              <div v-if="filteredLineManagerReviewPdrs.length === 0" class="py-10 text-center">
                <UserGroupIcon class="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                <p class="text-sm text-gray-400">No line manager review PDRs found</p>
              </div>
              <div v-else class="overflow-x-auto">
                <table class="min-w-full">
                  <thead>
                    <tr class="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Cycle</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Employee</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Line Manager</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Status</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Progress</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Created</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                    <tr v-for="pdr in filteredLineManagerReviewPdrs" :key="pdr.id" class="hover:bg-indigo-50/30 dark:hover:bg-gray-800/40 transition-colors">
                      <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm font-semibold text-gray-800 dark:text-gray-200">{{ pdr.pdr_cycle || 'N/A' }}</span><p class="text-[10px] font-medium text-indigo-500">{{ pdr.company?.name || '—' }}</p></td>
                      <td class="px-4 py-2.5">
                        <div class="flex items-center gap-2.5">
                          <div class="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" :style="{ backgroundColor: avatarColor(pdr.user?.firstName, pdr.user?.lastName) }">
                            {{ (pdr.user?.firstName?.[0] ?? '').toUpperCase() }}{{ (pdr.user?.lastName?.[0] ?? '').toUpperCase() }}
                          </div>
                          <div class="min-w-0">
                            <p class="text-sm font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">{{ pdr.user?.firstName }} {{ pdr.user?.lastName }}</p>
                            <p class="text-xs text-gray-400 truncate max-w-[140px]">{{ pdr.user?.officialEmail }}</p>
                          </div>
                        </div>
                      </td>
                      <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm text-gray-600 dark:text-gray-400">{{ pdr.linemanager ? `${pdr.linemanager.firstName} ${pdr.linemanager.lastName}` : '—' }}</span></td>
                      <td class="px-4 py-2.5 whitespace-nowrap"><span :class="getStatusBadgeClass(pdr.overallStatus as PdrOverallStatus)">{{ getStatusLabel(pdr.overallStatus as PdrOverallStatus, true) }}</span></td>
                      <td class="px-4 py-2.5 whitespace-nowrap">
                        <div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden"><div class="h-full rounded-full" :class="progressColor(getPdrProgress(pdr.overallStatus as PdrOverallStatus))" :style="{ width: `${getPdrProgress(pdr.overallStatus as PdrOverallStatus)}%` }"></div></div><span class="text-xs text-gray-500 w-8">{{ getPdrProgress(pdr.overallStatus as PdrOverallStatus) }}%</span></div>
                      </td>
                      <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-xs text-gray-500">{{ formatDate(pdr.creation_date) }}</span></td>
                      <td class="px-4 py-2.5 whitespace-nowrap">
                        <div class="flex items-center gap-1.5">
                          <!-- <button @click="viewPdr(pdr)" class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 rounded-md transition-colors">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                            View
                          </button> -->
                          <button v-if="canEdit(pdr)" @click="editPdr(pdr)" class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                            Fill
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Director Review — only when the user is assigned as director_id -->
            <div v-if="filteredDirectorReviewPdrs.length > 0" class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              <div class="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2">
                <svg class="w-4 h-4 text-violet-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>
                <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-200">Review PDRs — as Managing Partner</h2>
                <span class="ml-auto text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">{{ filteredDirectorReviewPdrs.length }}</span>
              </div>
              <div v-if="filteredDirectorReviewPdrs.length === 0" class="py-10 text-center">
                <UserGroupIcon class="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                <p class="text-sm text-gray-400">No director review PDRs found</p>
              </div>
              <div v-else class="overflow-x-auto">
                <table class="min-w-full">
                  <thead>
                    <tr class="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Cycle</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Employee</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Line Manager</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Status</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Progress</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Created</th>
                      <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                    <tr v-for="pdr in filteredDirectorReviewPdrs" :key="pdr.id" class="hover:bg-violet-50/30 dark:hover:bg-gray-800/40 transition-colors">
                      <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm font-semibold text-gray-800 dark:text-gray-200">{{ pdr.pdr_cycle || 'N/A' }}</span><p class="text-[10px] font-medium text-indigo-500">{{ pdr.company?.name || '—' }}</p></td>
                      <td class="px-4 py-2.5">
                        <div class="flex items-center gap-2.5">
                          <div class="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" :style="{ backgroundColor: avatarColor(pdr.user?.firstName, pdr.user?.lastName) }">
                            {{ (pdr.user?.firstName?.[0] ?? '').toUpperCase() }}{{ (pdr.user?.lastName?.[0] ?? '').toUpperCase() }}
                          </div>
                          <div class="min-w-0">
                            <p class="text-sm font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">{{ pdr.user?.firstName }} {{ pdr.user?.lastName }}</p>
                            <p class="text-xs text-gray-400 truncate max-w-[140px]">{{ pdr.user?.officialEmail }}</p>
                          </div>
                        </div>
                      </td>
                      <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm text-gray-600 dark:text-gray-400">{{ pdr.linemanager ? `${pdr.linemanager.firstName} ${pdr.linemanager.lastName}` : '—' }}</span></td>
                      <td class="px-4 py-2.5 whitespace-nowrap"><span :class="getStatusBadgeClass(pdr.overallStatus as PdrOverallStatus)">{{ getStatusLabel(pdr.overallStatus as PdrOverallStatus, true) }}</span></td>
                      <td class="px-4 py-2.5 whitespace-nowrap">
                        <div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden"><div class="h-full rounded-full" :class="progressColor(getPdrProgress(pdr.overallStatus as PdrOverallStatus))" :style="{ width: `${getPdrProgress(pdr.overallStatus as PdrOverallStatus)}%` }"></div></div><span class="text-xs text-gray-500 w-8">{{ getPdrProgress(pdr.overallStatus as PdrOverallStatus) }}%</span></div>
                      </td>
                      <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-xs text-gray-500">{{ formatDate(pdr.creation_date) }}</span></td>
                      <td class="px-4 py-2.5 whitespace-nowrap">
                        <div class="flex items-center gap-1.5">
                          <!-- <button @click="viewPdr(pdr)" class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 rounded-md transition-colors">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                            View
                          </button> -->
                          <button @click="editPdr(pdr)" class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white bg-violet-600 hover:bg-violet-700 rounded-md transition-colors">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                            Review
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </template>

        <!-- ── EMPLOYEE TABLE ── -->
        <template v-else-if="!showLineManagerLayout && !showDirectorLayout && !isHR && !isAdmin">
          <div class="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div v-if="filteredPdrs.length === 0" class="py-14 text-center">
              <UserCircleIcon class="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p class="text-sm text-gray-400">{{ pdrs.length === 0 ? 'No PDRs assigned to you yet' : 'No PDRs match your filters' }}</p>
            </div>
            <div v-else class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Cycle</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Line Manager</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Progress</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Created</th>
                    <th class="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                  <tr v-for="pdr in filteredPdrs" :key="pdr.id" class="hover:bg-indigo-50/30 dark:hover:bg-gray-800/40 transition-colors">
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm font-semibold text-gray-800 dark:text-gray-200">{{ pdr.pdr_cycle || 'N/A' }}</span><p class="text-[10px] font-medium text-indigo-500">{{ pdr.company?.name || '—' }}</p></td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-sm text-gray-600 dark:text-gray-400">{{ pdr.linemanager ? `${pdr.linemanager.firstName} ${pdr.linemanager.lastName}` : '—' }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span :class="getStatusBadgeClass(pdr.overallStatus as PdrOverallStatus)">{{ getStatusLabel(pdr.overallStatus as PdrOverallStatus, true) }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden"><div class="h-full rounded-full" :class="progressColor(getPdrProgress(pdr.overallStatus as PdrOverallStatus))" :style="{ width: `${getPdrProgress(pdr.overallStatus as PdrOverallStatus)}%` }"></div></div><span class="text-xs text-gray-500 w-8">{{ getPdrProgress(pdr.overallStatus as PdrOverallStatus) }}%</span></div>
                    </td>
                    <td class="px-4 py-2.5 whitespace-nowrap"><span class="text-xs text-gray-500">{{ formatDate(pdr.creation_date) }}</span></td>
                    <td class="px-4 py-2.5 whitespace-nowrap">
                      <div class="flex items-center gap-1.5">
                        <button @click="viewPdr(pdr)" class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 rounded-md transition-colors">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                          View
                        </button>
                        <button v-if="canEdit(pdr)" @click="editPdr(pdr)" class="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                          Fill PDR
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>

        <!-- ── Pagination ── -->
        <div v-if="pagination.totalPages > 1" v-show="!showLineManagerLayout"
          class="mt-3 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 px-5 py-3 flex items-center justify-between">
          <p class="text-xs text-gray-500 dark:text-gray-400">
            Showing
            <span class="font-medium text-gray-700 dark:text-gray-300">{{ (pagination.currentPage - 1) * pagination.limit + 1 }}</span>–<span class="font-medium text-gray-700 dark:text-gray-300">{{ Math.min(pagination.currentPage * pagination.limit, pagination.totalRecords) }}</span>
            of <span class="font-medium text-gray-700 dark:text-gray-300">{{ pagination.totalRecords }}</span>
          </p>
          <div class="flex items-center gap-1.5">
            <button :disabled="pagination.currentPage === 1" @click="changePage(pagination.currentPage - 1)"
              class="px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-white transition-colors">
              ← Prev
            </button>
            <button :disabled="pagination.currentPage === pagination.totalPages" @click="changePage(pagination.currentPage + 1)"
              class="px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-white transition-colors">
              Next →
            </button>
          </div>
        </div>

      </div>
    </div>


    <!-- ── PDR Info Dialog ── -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        leave-active-class="transition duration-150 ease-in"
      >
        <div v-if="showPdrInfo" class="fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-y-auto" @click.self="showPdrInfo = false">
          <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" @click="showPdrInfo = false"></div>
          <div class="relative bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-2xl w-full border border-slate-100 dark:border-slate-800 transform transition-all overflow-hidden z-10">
            <div class="p-6 pb-4 flex items-start justify-between border-b border-slate-100 dark:border-slate-800">
              <div class="flex items-center gap-4">
                <div class="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h2 class="text-xl font-bold text-slate-900 dark:text-white tracking-tight">What is a PDR?</h2>
                  <p class="text-sm font-medium text-indigo-600 dark:text-indigo-400">Performance Development Review</p>
                </div>
              </div>
              <button @click="showPdrInfo = false" class="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            </div>
            <div class="p-6 bg-slate-50/50 dark:bg-slate-900/50 max-h-[70vh] overflow-y-auto">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="p-4 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:shadow-sm transition-shadow">
                  <div class="flex items-center gap-2 mb-2"><span class="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">01</span><h3 class="text-sm font-bold text-slate-800 dark:text-slate-200">What is a PDR?</h3></div>
                  <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Your annual Performance Development Review — a formal record of your work performance, self-assessment, and goals for the year ahead. HR creates it and assigns it to you.</p>
                </div>
                <div class="p-4 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:shadow-sm transition-shadow">
                  <div class="flex items-center gap-2 mb-2"><span class="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">02</span><h3 class="text-sm font-bold text-slate-800 dark:text-slate-200">What You Fill In</h3></div>
                  <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">You rate yourself on personal qualities (e.g. communication, teamwork, initiative) and rate how well you achieved your assigned goals and tasks. Be honest — this is your chance to speak up.</p>
                </div>
                <div class="p-4 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:shadow-sm transition-shadow">
                  <div class="flex items-center gap-2 mb-2"><span class="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">03</span><h3 class="text-sm font-bold text-slate-800 dark:text-slate-200">What Happens After You Submit</h3></div>
                  <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Your submission goes to HR for review, then your Line Manager fills their section, followed by a Director review. You are notified at each step and can track progress here.</p>
                </div>
                <div class="p-4 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:shadow-sm transition-shadow">
                  <div class="flex items-center gap-2 mb-2"><span class="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">04</span><h3 class="text-sm font-bold text-slate-800 dark:text-slate-200">Goal Setting</h3></div>
                  <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Part of your PDR includes agreeing on measurable goals for the next review period. These become your official performance targets for the coming year.</p>
                </div>
                <div class="p-4 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:shadow-sm transition-shadow">
                  <div class="flex items-center gap-2 mb-2"><span class="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">05</span><h3 class="text-sm font-bold text-slate-800 dark:text-slate-200">Growth &amp; Development</h3></div>
                  <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">The PDR is used to identify training you may need and assess your readiness for career advancement. It directly influences HR decisions about your professional development.</p>
                </div>
                <div class="p-4 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:shadow-sm transition-shadow">
                  <div class="flex items-center gap-2 mb-2"><span class="px-2 py-0.5 text-xs font-semibold rounded bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">06</span><h3 class="text-sm font-bold text-slate-800 dark:text-slate-200">Your Right to Disagree</h3></div>
                  <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">At the very end you review the complete assessment. If you feel the evaluation is unfair, you can formally disagree — the form goes back to your manager for revision before it is finalised.</p>
                </div>
                <div class="p-4 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:shadow-sm transition-shadow">
                  <div class="flex items-center gap-2 mb-2"><span class="px-2 py-0.5 text-xs font-semibold rounded bg-amber-50 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400">07</span><h3 class="text-sm font-bold text-slate-800 dark:text-slate-200">Confidential Recommendations</h3></div>
                  <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Your manager submits internal recommendations (training, promotion) that are shared only with HR and the Director. These are <span class="font-semibold text-slate-600 dark:text-slate-300">not visible to you</span> in the form — they are internal discussions.</p>
                </div>
                <div class="p-4 rounded-xl bg-white dark:bg-slate-800/60 border border-red-100 dark:border-red-900/30 hover:shadow-sm transition-shadow">
                  <div class="flex items-center gap-2 mb-2"><span class="px-2 py-0.5 text-xs font-semibold rounded bg-red-50 dark:bg-red-900/40 text-red-600 dark:text-red-400">08</span><h3 class="text-sm font-bold text-slate-800 dark:text-slate-200">Deadlines Apply</h3></div>
                  <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Your PDR has a deadline to complete your section. Missing it may delay the entire review cycle for your team. Please submit your section on time.</p>
                </div>
              </div>
            </div>
            <div class="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button @click="showPdrInfo = false" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                Got it, thanks!
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>


    <!-- ── Bulk employee portal closing modal ── -->
    <div
      v-if="employeePortalCloseModalOpen"
      class="fixed inset-0 z-[10000] flex items-center justify-center p-4"
      @click.self="employeePortalCloseModalOpen = false"
    >
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="employeePortalCloseModalOpen = false"></div>
      <div class="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
        <div class="border-b border-gray-100 px-6 py-4 dark:border-gray-800">
          <h2 class="text-base font-bold text-gray-900 dark:text-white">Close employee PDR access</h2>
          <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {{ selectedPdrIds.length }} PDR(s) selected. Every affected employee will receive an email and portal notification.
          </p>
        </div>

        <div class="space-y-4 p-6">
          <label
            class="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors"
            :class="employeePortalCloseMode === 'NOW' ? 'border-red-400 bg-red-50 dark:border-red-700 dark:bg-red-950/20' : 'border-gray-200 dark:border-gray-700'"
          >
            <input v-model="employeePortalCloseMode" type="radio" value="NOW" class="mt-0.5 text-red-600 focus:ring-red-500" />
            <span>
              <span class="block text-sm font-semibold text-gray-900 dark:text-white">Close now</span>
              <span class="block text-xs text-gray-500 dark:text-gray-400">Employee editing and submission are disabled immediately.</span>
            </span>
          </label>

          <label
            class="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors"
            :class="employeePortalCloseMode === 'SCHEDULED' ? 'border-indigo-400 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950/20' : 'border-gray-200 dark:border-gray-700'"
          >
            <input v-model="employeePortalCloseMode" type="radio" value="SCHEDULED" class="mt-0.5 text-indigo-600 focus:ring-indigo-500" />
            <span class="min-w-0 flex-1">
              <span class="block text-sm font-semibold text-gray-900 dark:text-white">Schedule closing time</span>
              <span class="mb-3 block text-xs text-gray-500 dark:text-gray-400">Employees see a live countdown until access becomes read-only.</span>
              <input
                v-if="employeePortalCloseMode === 'SCHEDULED'"
                v-model="employeePortalScheduledAt"
                type="datetime-local"
                :min="minimumScheduledCloseTime"
                class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </span>
          </label>
        </div>

        <div class="flex justify-end gap-2 border-t border-gray-100 px-6 py-4 dark:border-gray-800">
          <button
            type="button"
            :disabled="employeePortalCloseSubmitting"
            @click="employeePortalCloseModalOpen = false"
            class="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
          <button
            type="button"
            :disabled="!canSubmitEmployeePortalClose || employeePortalCloseSubmitting"
            @click="submitEmployeePortalClose"
            class="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {{ employeePortalCloseSubmitting ? 'Applying…' : employeePortalCloseMode === 'NOW' ? 'Close now' : 'Schedule closing' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ── PDR Deadlines Modal ── -->
    <div v-if="deadlineModal.open" class="fixed inset-0 z-[9999] flex items-center justify-center p-4" @click.self="deadlineModal.open = false">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="deadlineModal.open = false"></div>
      <div class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-xl z-10 overflow-hidden">

        <!-- Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h2 class="text-base font-bold text-gray-900 dark:text-white">Edit Phase Deadlines</h2>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {{ deadlineModal.pdr?.user?.firstName }} {{ deadlineModal.pdr?.user?.lastName }} — {{ deadlineModal.pdr?.pdr_cycle }}
            </p>
          </div>
          <button @click="deadlineModal.open = false" class="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-600 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        <!-- Body -->
        <div class="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          <!-- Timeline Note -->
          <!-- <div>
            <label class="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
              General Timeline Note
            </label>
            <input v-model="deadlineForm.pdr_timeline" type="text" placeholder="e.g. Q1 2026 — Jan 1 to Mar 31"
              class="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-800 dark:text-white transition-all" />
          </div> -->

          <!-- Phase Deadlines Timeline -->
          <div>
            <label class="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-4">
              Phase Deadlines
            </label>
            <div class="relative border-l-2 border-gray-200 dark:border-gray-700 ml-2 space-y-6">
              <div v-for="phase in deadlinePhases" :key="phase.key" class="relative pl-6">
                <!-- Timeline dot -->
                <span class="absolute -left-[7px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full ring-4 ring-white dark:ring-gray-900 transition-colors"
                  :class="deadlineForm.phaseDeadlines[phase.key].noRestriction ? 'bg-gray-300 dark:bg-gray-600' : 'bg-indigo-600 dark:bg-indigo-400'">
                </span>
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <!-- Input side -->
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">{{ phase.label }}</p>
                    <input
                      :disabled="deadlineForm.phaseDeadlines[phase.key].noRestriction"
                      v-model="deadlineForm.phaseDeadlines[phase.key].deadline"
                      type="datetime-local"
                      class="w-full max-w-md px-3 py-1.5 text-sm border rounded-lg dark:bg-gray-800 dark:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:bg-gray-50 dark:disabled:bg-gray-800/50 transition-all focus:ring-2 focus:ring-indigo-500"
                      :class="deadlineEditErrors[phase.key]
                        ? 'border-red-500 focus:ring-red-500'
                        : deadlineEditWarnings[phase.key]
                          ? 'border-amber-400 focus:ring-amber-400'
                          : 'border-gray-300 dark:border-gray-600'"
                    />
                    <!-- Blocking error -->
                    <p v-if="deadlineEditErrors[phase.key]" class="mt-1 text-xs text-red-500 flex items-center gap-1">
                      <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                      {{ deadlineEditErrors[phase.key] }}
                    </p>
                    <!-- Soft warning -->
                    <p v-else-if="deadlineEditWarnings[phase.key]" class="mt-1 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                      {{ deadlineEditWarnings[phase.key] }}
                    </p>
                  </div>
                  <!-- Toggle -->
                  <div class="sm:pt-6">
                    <label class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700/50 border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-600 dark:text-gray-400 cursor-pointer transition-all">
                      <input type="checkbox" v-model="deadlineForm.phaseDeadlines[phase.key].noRestriction"
                        class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5" />
                      No limit
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
          <button @click="deadlineModal.open = false"
            class="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            Cancel
          </button>
          <button @click="saveDeadlines" :disabled="pdrStore.loading || Object.keys(deadlineEditErrors).length > 0"
            class="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm">
            {{ pdrStore.loading ? 'Saving…' : 'Save Deadlines' }}
          </button>
        </div>
      </div>
    </div>


    <!-- ── HR/Admin PDR Excel Export Dialog ── -->
    <PdrExportDialog :open="showExportDialog" @close="showExportDialog = false" />

  </component>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import { usePdrStore } from '../../stores/pdrStore'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import { PlusIcon, UserGroupIcon, CheckIcon, CalenderIcon, UserCircleIcon } from '../../icons'
import {
  getStatusLabel,
  getStatusBadgeClass,
  getPdrProgress,
  getPdrPermissions,
  PdrOverallStatus,
  PDR_STATUS_FILTER_OPTIONS,
  PDR_STATUS_GROUP_OPTIONS,
  resolveStatusFilter,
} from '../../utils/pdrStatusEngine'
import { isAssignedDirector as pdrIsAssignedDirector, resolvePdrListLayout } from '../../utils/pdrRole'
import type { PdrRecord } from '../../types/pdrTypes'
import Swal from 'sweetalert2'
import { useDepartmentManagementStore } from '@/stores/departmentManagment.ts'
import { useCompanyManagementStore } from '@/stores/companyManagement'
import { useDebounceFn } from '@vueuse/core'
import PdrExportDialog from '../../components/pdr/PdrExportDialog.vue'

const departmentStore = useDepartmentManagementStore()
const companyStore = useCompanyManagementStore()
const showPdrInfo = ref(false)
const showExportDialog = ref(false)
const router = useRouter()
const authStore = useAuthStore()
const pdrStore = usePdrStore()

const searchQuery = ref('')
const selectedCycle = ref('')
const selectedStatus = ref('')
const selectedDepartment = ref('')
const selectedCompany = ref('')
const activeSection = ref<'mine' | 'team' | 'all'>('mine') // Active section for HR users
const statusFilterOptions = PDR_STATUS_GROUP_OPTIONS
const selectedPdrIds = ref<number[]>([])
const employeePortalCloseModalOpen = ref(false)
const employeePortalCloseMode = ref<'NOW' | 'SCHEDULED'>('NOW')
const employeePortalScheduledAt = ref('')
const employeePortalCloseSubmitting = ref(false)
const portalClock = ref(Date.now())
let portalClockTimer: ReturnType<typeof setInterval> | undefined

const pdrs = computed(() => pdrStore.records)
const isLoading = computed(() => pdrStore.loading)
const error = computed(() => pdrStore.error)
const pagination = computed(() => pdrStore.pagination)

const isLineManager = computed(() => authStore.currentUser?.userRank === 'LINE_MANAGER')
const isHRLineManager = computed(
  () => authStore.isHR && authStore.currentUser?.userRank === 'LINE_MANAGER',
)
const isHR = computed(() => authStore.isHR) // HR role only (not ADMIN)
const isAdmin = computed(() => authStore.isAdmin) // ADMIN role
const isDirector = computed(() => authStore.currentUser?.userRank === 'DIRECTOR')

/**
 * Assignment-aware view selection. The backend's directorPdrLists and the
 * main list are keyed on the PDR's explicit linemanager_id / director_id
 * snapshots, so the layout follows the ASSIGNMENTS — a user's global rank
 * alone never decides whether a PDR shows up as a line-manager or director
 * PDR (same rule as the backend and the fill page — utils/pdrRole.ts).
 */
const listLayout = computed(() =>
  resolvePdrListLayout({
    isHR: isHR.value,
    isAdmin: isAdmin.value,
    isRankLineManager: isLineManager.value,
    isRankDirector: isDirector.value,
    lineManagerReviewCount: lineManagerReviewPdrs.value.length,
    directorReviewCount: directorReviewPdrs.value.length,
    teamRecordCount: subordinatePdrs.value.length,
    hierarchyCount: pdrStore.hierarichalRecords.length,
  }),
)
const showLineManagerLayout = computed(() => listLayout.value === 'lineManager')
const showDirectorLayout = computed(() => listLayout.value === 'director')
const canUsePdrManagementFilters = computed(
  () => authStore.isHR || authStore.isAdmin || authStore.isSuperAdmin,
)


// activeSection.value correctly becomes 'all' (or whatever was saved)
const savedSection = sessionStorage.getItem('hr-pdr-active-section') // → 'all'
const initialSection = savedSection ?? 'mine'
activeSection.value = initialSection as 'mine' | 'team' | 'all'  // ✅ activeSection = 'all'



const pdrBlockedUsers: Record<string, boolean> = {
  'cmm8xkvqf009uiexgo38gqdui': false,
}

// ── Filter session persistence ────────────────────────────────────────────────
// Uses sessionStorage (auto-cleared on tab close). Scoped to userId so a
// different user logging in on the same tab never sees stale filters.
const FILTER_KEY = 'pdr-filter-state'

function saveFilters() {
  sessionStorage.setItem(FILTER_KEY, JSON.stringify({
    uid:        authStore.currentUser?.id,
    search:     searchQuery.value,
    cycle:      selectedCycle.value,
    status:     selectedStatus.value,
    department: selectedDepartment.value,
    company: selectedCompany.value,
    section:    activeSection.value,
  }))
}

function restoreFilters() {
  const raw = sessionStorage.getItem(FILTER_KEY)
  if (!raw) return
  try {
    const stored = JSON.parse(raw) as {
      uid?: string; search?: string; cycle?: string
      status?: string; department?: string; company?: string; section?: string
    }
    if (stored.uid !== authStore.currentUser?.id) {
      sessionStorage.removeItem(FILTER_KEY)
      return
    }
    searchQuery.value     = stored.search     ?? ''
    selectedCycle.value   = stored.cycle      ?? ''
    selectedStatus.value  = stored.status     ?? ''
    selectedDepartment.value = stored.department ?? ''
    selectedCompany.value = stored.company ?? ''
    if (stored.section) activeSection.value = stored.section as 'mine' | 'team' | 'all'
  } catch {
    sessionStorage.removeItem(FILTER_KEY)
  }
}

function clearFilters() {
  searchQuery.value        = ''
  selectedCycle.value      = ''
  selectedStatus.value     = ''
  selectedDepartment.value = ''
  selectedCompany.value = ''
  saveFilters()
  refetchWithFilters(1)
}

const activeFilterCount = computed(() =>
  [searchQuery.value, selectedCycle.value, selectedStatus.value, selectedDepartment.value, selectedCompany.value]
    .filter(Boolean).length
)

// Auto-save whenever anything changes
watch([searchQuery, selectedCycle, selectedStatus, selectedDepartment, selectedCompany, activeSection], saveFilters)

// Restore immediately (before onMounted so refs are ready for the initial fetch)
restoreFilters()


const directorOwnPdrs = computed(() => pdrStore.directorPdrLists.ownPdrs)

const directorReviewPdrs = computed(() => pdrStore.directorPdrLists.directorReviewPdrs)

const lineManagerReviewPdrs = computed(() => pdrStore.directorPdrLists.lineManagerReviewPdrs)

const pageTitle = computed(() => {
  if (isAdmin.value) {
    return 'All Employee PDRs'
  }
  if (isHR.value) {
    return 'PDR Management'
  }
  if (showLineManagerLayout.value) return 'PDRs'
  if (showDirectorLayout.value) return 'Employee PDRs'
  return 'My PDRs'
})

const pageSubtitle = computed(() => {
  if (isAdmin.value) {
    return 'View all employee performance reviews (read-only)'
  }
  if (isHR.value) {
    if (activeSection.value === 'mine') return '(My PDRs)'
    if (activeSection.value === 'team') return '(Team PDRs)'
    return '(All Employee PDRs)'
  }
  if (showLineManagerLayout.value) return 'Track your PDRs and review your team members'
  if (showDirectorLayout.value) return 'Track performance reviews for your company'
  return 'Performance Development Review - Track your progress'
})

const showOverallSummary = computed(
  () => authStore.isHR || authStore.isAdmin || authStore.isSuperAdmin,
)

const summary = computed(() => pdrStore.summary)
const totalPdrs = computed(() => summary.value?.total ?? 0)
const completedPdrs = computed(() => summary.value?.completed ?? 0)
const pendingPdrs = computed(() => summary.value?.pending ?? 0)
const inProgressPdrs = computed(() => summary.value?.inProgress ?? 0)

const cycles = computed(() => {
  const uniqueCycles = [...new Set(pdrs.value.map((pdr) => pdr.pdr_cycle).filter(Boolean))]
  return uniqueCycles as string[]
})

const companyDepartments = computed(() =>
  selectedCompany.value
    ? departmentStore.departments.filter((department) =>
        department.companyAssignments?.some(
          (assignment) => assignment.companyId === selectedCompany.value,
        ),
      )
    : departmentStore.departments,
)

// Separate own PDRs from team PDRs (assignment-based — the backend main
// list already scopes `pdrs` to own + line-management team + director-phase
// assignments, so these are pure partitions of that list)
const ownPdrs = computed(() => {
  return pdrs.value.filter((pdr) => pdr.userId === authStore.currentUser?.id)
})

const subordinatePdrs = computed(() => {
  return pdrs.value.filter((pdr) => pdr.userId !== authStore.currentUser?.id)
})
const subsubordinated = computed(() => {
  if (!isLineManager.value) return []
  return pdrs.value.filter((pdr) => pdr.linemanager_id !== authStore.currentUser?.id)
})



const filteredPdrs = computed(() => {
  return pdrs.value.filter((pdr) => {
    const matchesSearch =
      !searchQuery.value ||
      pdr.pdr_cycle?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      pdr.user?.firstName?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      pdr.user?.lastName?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      getStatusLabel(pdr.overallStatus as PdrOverallStatus)
        .toLowerCase()
        .includes(searchQuery.value.toLowerCase())

    const matchesCycle = !selectedCycle.value || pdr.pdr_cycle === selectedCycle.value

    const statusGroup = resolveStatusFilter(selectedStatus.value)
    const matchesStatus = !statusGroup || statusGroup.includes(pdr.overallStatus as PdrOverallStatus)

    const matchesDepartment =
      !selectedDepartment.value || pdr.user?.department == selectedDepartment.value

    return matchesSearch && matchesCycle && matchesStatus && matchesDepartment
  })
})

const selectableVisiblePdrIds = computed(() =>
  filteredPdrs.value.filter((pdr) => !pdr.isCompleted).map((pdr) => pdr.id),
)
const allVisiblePdrsSelected = computed(
  () =>
    selectableVisiblePdrIds.value.length > 0 &&
    selectableVisiblePdrIds.value.every((id) => selectedPdrIds.value.includes(id)),
)
const someVisiblePdrsSelected = computed(
  () =>
    !allVisiblePdrsSelected.value &&
    selectableVisiblePdrIds.value.some((id) => selectedPdrIds.value.includes(id)),
)
const employeePortalNotices = computed(() =>
  pdrs.value.filter(
    (pdr) =>
      pdr.userId === authStore.currentUser?.id && Boolean(pdr.employeePortalClosesAt),
  ),
)
const minimumScheduledCloseTime = computed(
  () => toLocalDatetimeInput(new Date(portalClock.value + 60_000).toISOString()) || '',
)
const canSubmitEmployeePortalClose = computed(() => {
  if (selectedPdrIds.value.length === 0) return false
  if (employeePortalCloseMode.value === 'NOW') return true
  if (!employeePortalScheduledAt.value) return false
  return new Date(employeePortalScheduledAt.value).getTime() > portalClock.value
})

function toggleAllVisiblePdrs(event: Event) {
  const checked = (event.target as HTMLInputElement).checked
  const visibleIds = new Set(selectableVisiblePdrIds.value)
  const idsOutsideView = selectedPdrIds.value.filter((id) => !visibleIds.has(id))
  selectedPdrIds.value = checked
    ? [...idsOutsideView, ...selectableVisiblePdrIds.value]
    : idsOutsideView
}

function openEmployeePortalCloseModal() {
  if (selectedPdrIds.value.length === 0) return
  employeePortalCloseMode.value = 'NOW'
  employeePortalScheduledAt.value =
    toLocalDatetimeInput(new Date(Date.now() + 60 * 60 * 1000).toISOString()) || ''
  employeePortalCloseModalOpen.value = true
}

async function submitEmployeePortalClose() {
  if (!canSubmitEmployeePortalClose.value) return
  employeePortalCloseSubmitting.value = true
  try {
    const result = await pdrStore.bulkCloseEmployeePortal({
      pdrIds: selectedPdrIds.value,
      closeMode: employeePortalCloseMode.value,
      ...(employeePortalCloseMode.value === 'SCHEDULED' && {
        closesAt: new Date(employeePortalScheduledAt.value).toISOString(),
      }),
    })

    employeePortalCloseModalOpen.value = false
    selectedPdrIds.value = []
    await refetchWithFilters(pagination.value.currentPage)
    await Swal.fire({
      icon: 'success',
      title: employeePortalCloseMode.value === 'NOW' ? 'Employee access closed' : 'Closing scheduled',
      text: `${result.updatedCount} PDR(s) updated and ${result.emailQueuedCount} employee email(s) queued.${result.skippedIds.length ? ` ${result.skippedIds.length} completed or missing PDR(s) were skipped.` : ''}`,
      confirmButtonColor: '#4F46E5',
    })
  } catch (err: any) {
    await Swal.fire({
      icon: 'error',
      title: 'Unable to close PDR access',
      text: err.response?.data?.message || err.message || 'Please try again.',
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    employeePortalCloseSubmitting.value = false
  }
}

function isEmployeePortalClosed(pdr: PdrRecord): boolean {
  if (!pdr.employeePortalClosesAt) return false
  const closesAt = new Date(pdr.employeePortalClosesAt).getTime()
  return !Number.isNaN(closesAt) && portalClock.value >= closesAt
}

function formatPortalCountdown(pdr: PdrRecord): string {
  if (!pdr.employeePortalClosesAt) return ''
  let seconds = Math.max(
    0,
    Math.floor((new Date(pdr.employeePortalClosesAt).getTime() - portalClock.value) / 1000),
  )
  if (seconds <= 0) return 'CLOSED'

  const days = Math.floor(seconds / 86_400)
  seconds %= 86_400
  const hours = Math.floor(seconds / 3_600)
  seconds %= 3_600
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return [days ? `${days}d` : '', `${String(hours).padStart(2, '0')}h`, `${String(minutes).padStart(2, '0')}m`, `${String(remainingSeconds).padStart(2, '0')}s`]
    .filter(Boolean)
    .join(' ')
}

function formatPortalAccessStatus(pdr: PdrRecord): string {
  return isEmployeePortalClosed(pdr)
    ? 'Employee access closed'
    : `Closes in ${formatPortalCountdown(pdr)}`
}

// Apply filters to separated PDR lists for LINE_MANAGER
const filteredOwnPdrs = computed(() => {
  if (!isLineManager.value) return []
  return ownPdrs.value.filter((pdr) => {
    const matchesSearch =
      !searchQuery.value ||
      pdr.pdr_cycle?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      getStatusLabel(pdr.overallStatus as PdrOverallStatus)
        .toLowerCase()
        .includes(searchQuery.value.toLowerCase())

    const matchesCycle = !selectedCycle.value || pdr.pdr_cycle === selectedCycle.value

    const statusGroup = resolveStatusFilter(selectedStatus.value)
const matchesStatus = !statusGroup || statusGroup.includes(pdr.overallStatus as PdrOverallStatus)

    return matchesSearch && matchesCycle && matchesStatus
  })
})

const filteredSubordinatePdrs = computed(() => {
  if (!isLineManager.value) return []
  return subordinatePdrs.value.filter((pdr) => {
    const matchesSearch =
      !searchQuery.value ||
      pdr.pdr_cycle?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      pdr.user?.firstName?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      pdr.user?.lastName?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      getStatusLabel(pdr.overallStatus as PdrOverallStatus)
        .toLowerCase()
        .includes(searchQuery.value.toLowerCase())

    const matchesCycle = !selectedCycle.value || pdr.pdr_cycle === selectedCycle.value
    const matchesStatus = !selectedStatus.value || pdr.overallStatus === selectedStatus.value

    return matchesSearch && matchesCycle && matchesStatus
  })
})

const filteredLineManagerReviewPdrs = computed(() => {
  return lineManagerReviewPdrs.value.filter(pdr => {
    const matchesSearch = !searchQuery.value ||
      pdr.pdr_cycle?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      pdr.user?.firstName?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      pdr.user?.lastName?.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesCycle = !selectedCycle.value || pdr.pdr_cycle === selectedCycle.value
    const statusGroup = resolveStatusFilter(selectedStatus.value)
    const matchesStatus = !statusGroup || statusGroup.includes(pdr.overallStatus as PdrOverallStatus)
    return matchesSearch && matchesCycle && matchesStatus
  })
})
const filteredDirectorReviewPdrs = computed(() => {
  return directorReviewPdrs.value.filter(pdr => {
    const matchesSearch = !searchQuery.value ||
      pdr.pdr_cycle?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      pdr.user?.firstName?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      pdr.user?.lastName?.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesCycle = !selectedCycle.value || pdr.pdr_cycle === selectedCycle.value
    const statusGroup = resolveStatusFilter(selectedStatus.value)
    const matchesStatus = !statusGroup || statusGroup.includes(pdr.overallStatus as PdrOverallStatus)
    return matchesSearch && matchesCycle && matchesStatus
  })
})


const PHASE_KEYS = ['employeeAccess','hrEmployeeApproval','managerAccess','hrManagerApproval','directorReview','employeeAcknowledgement'] as const
type PhaseKey = typeof PHASE_KEYS[number]
const deadlinePhases: { key: PhaseKey; label: string }[] = [
  { key: 'employeeAccess',          label: 'Employee — Fill & Submit' },
  { key: 'hrEmployeeApproval',      label: 'HR — Review Employee Section' },
  { key: 'managerAccess',           label: 'Manager — Fill & Submit' },
  { key: 'hrManagerApproval',       label: 'HR — Review Manager Section' },
  { key: 'directorReview',          label: 'Director — Review' },
  { key: 'employeeAcknowledgement', label: 'Employee — Acknowledge' },
]
const makeEmptyDeadlines = () =>
  Object.fromEntries(PHASE_KEYS.map(k => [k, { noRestriction: true, deadline: null }])) as Record<PhaseKey, { noRestriction: boolean; deadline: string | null }>



// Blocking errors: only sequential order violations. HR is allowed to set any date they
// want (including past dates), so "past date" never blocks saving.
const deadlineEditErrors = computed<Partial<Record<PhaseKey, string>>>(() => {
  const errors: Partial<Record<PhaseKey, string>> = {}
  let prevDeadline: Date | null = null
  for (const phase of deadlinePhases) {
    const config = deadlineForm.value.phaseDeadlines[phase.key]
    if (config.noRestriction || !config.deadline) { prevDeadline = null; continue }
    const d = new Date(config.deadline)
    if (prevDeadline && d < prevDeadline) {
      errors[phase.key] = 'Must be after the previous restricted phase deadline'
    }
    prevDeadline = d
  }
  return errors
})

// Soft warnings: past-date notice. Shown in amber so HR sees what they're doing,
// but does NOT block saving — HR may set past dates intentionally (e.g. upon request).
const deadlineEditWarnings = computed<Partial<Record<PhaseKey, string>>>(() => {
  const now = new Date()
  const warnings: Partial<Record<PhaseKey, string>> = {}
  for (const phase of deadlinePhases) {
    const config = deadlineForm.value.phaseDeadlines[phase.key]
    if (config.noRestriction || !config.deadline) continue
    if (new Date(config.deadline) < now) {
      warnings[phase.key] = 'This deadline is in the past — employees cannot act on it'
    }
  }
  return warnings
})

const deadlineModal = ref<{ open: boolean; pdr: PdrRecord | null }>({ open: false, pdr: null })
const deadlineForm = ref<{ pdr_timeline: string; phaseDeadlines: Record<PhaseKey, { noRestriction: boolean; deadline: string | null }> }>({
  pdr_timeline: '',
  phaseDeadlines: makeEmptyDeadlines(),
})

// When a phase deadline changes to a later date, reset any subsequent phases that are now out of order
function cascadeResetEditAfter(changedIdx: number) {
  const changedConfig = deadlineForm.value.phaseDeadlines[deadlinePhases[changedIdx].key]
  if (changedConfig.noRestriction || !changedConfig.deadline) return
  const changedDate = new Date(changedConfig.deadline)
  for (let j = changedIdx + 1; j < deadlinePhases.length; j++) {
    const nextKey = deadlinePhases[j].key
    const nextConfig = deadlineForm.value.phaseDeadlines[nextKey]
    if (!nextConfig.noRestriction && nextConfig.deadline && new Date(nextConfig.deadline) < changedDate) {
      deadlineForm.value.phaseDeadlines[nextKey].deadline = null
    }
  }
}

deadlinePhases.forEach((phase, idx) => {
  watch(() => deadlineForm.value.phaseDeadlines[phase.key].deadline, () => cascadeResetEditAfter(idx))
  watch(() => deadlineForm.value.phaseDeadlines[phase.key].noRestriction, (nowNoRestriction) => {
    if (!nowNoRestriction) cascadeResetEditAfter(idx)
  })
})


const openDeadlineModal = (pdr: PdrRecord) => {
  deadlineModal.value = { open: true, pdr }
  deadlineForm.value = {
    pdr_timeline: pdr.pdr_timeline ?? '',
    phaseDeadlines: {
      employeeAccess:          { noRestriction: pdr.employeeAccessNoRestriction ?? true,          deadline: toLocalDatetimeInput(pdr.employeeAccessDeadline) },
      hrEmployeeApproval:      { noRestriction: pdr.hrEmployeeApprovalNoRestriction ?? true,      deadline: toLocalDatetimeInput(pdr.hrEmployeeApprovalDeadline) },
      managerAccess:           { noRestriction: pdr.managerAccessNoRestriction ?? true,           deadline: toLocalDatetimeInput(pdr.managerAccessDeadline) },
      hrManagerApproval:       { noRestriction: pdr.hrManagerApprovalNoRestriction ?? true,       deadline: toLocalDatetimeInput(pdr.hrManagerApprovalDeadline) },
      directorReview:          { noRestriction: pdr.directorReviewNoRestriction ?? true,          deadline: toLocalDatetimeInput(pdr.directorReviewDeadline) },
      employeeAcknowledgement: { noRestriction: pdr.employeeAcknowledgementNoRestriction ?? true, deadline: toLocalDatetimeInput(pdr.employeeAcknowledgementDeadline) },
    },
  }
}



const saveDeadlines = async () => {
  if (!deadlineModal.value.pdr) return
  if (Object.keys(deadlineEditErrors.value).length > 0) {
    await Swal.fire({ icon: 'warning', title: 'Invalid Deadlines', text: 'Please fix the deadline errors before saving.', confirmButtonColor: '#4F46E5' })
    return
  }
  try {
    const converted = Object.fromEntries(
      PHASE_KEYS.map(key => {
        const phase = deadlineForm.value.phaseDeadlines[key]
        return [key, {
          noRestriction: phase.noRestriction,
          deadline: (!phase.noRestriction && phase.deadline)
            ? new Date(phase.deadline).toISOString()  // ← convert local → UTC
            : null,
        }]
      })
    ) as Record<PhaseKey, { noRestriction: boolean; deadline: string | null }>

    await pdrStore.updatePdrDeadlines(deadlineModal.value.pdr.id, {
      pdr_timeline: deadlineForm.value.pdr_timeline || null,
      phaseDeadlines: converted,
    })
    deadlineModal.value.open = false
    await Swal.fire({ icon: 'success', title: 'Saved', text: 'Deadlines updated successfully.', timer: 2000, confirmButtonColor: '#4F46E5' })
  } catch (err: unknown) {
    const msg =
      err && typeof err === 'object' && 'response' in err &&
      err.response && typeof err.response === 'object' && 'data' in err.response &&
      err.response.data && typeof err.response.data === 'object' && 'message' in err.response.data
        ? String((err.response.data as { message: unknown }).message)
        : 'Failed to update deadlines'
    await Swal.fire({ icon: 'error', title: 'Error', text: msg, confirmButtonColor: '#4F46E5' })
  }
}




const navigateToCreatePDR = () => {
  router.push('/pdr/create')
}

type PdrPhaseKey =
  | 'employeeAccess'
  | 'hrEmployeeApproval'
  | 'managerAccess'
  | 'hrManagerApproval'
  | 'directorReview'
  | 'employeeAcknowledgement'

const phaseConfigs: Record<
  PdrPhaseKey,
  {
    label: string
    deadlineField: keyof PdrRecord
    noRestrictionField: keyof PdrRecord
  }
> = {
  employeeAccess: {
    label: 'Employee Pending',
    deadlineField: 'employeeAccessDeadline',
    noRestrictionField: 'employeeAccessNoRestriction',
  },
  hrEmployeeApproval: {
    label: 'HR employee approval',
    deadlineField: 'hrEmployeeApprovalDeadline',
    noRestrictionField: 'hrEmployeeApprovalNoRestriction',
  },
  managerAccess: {
    label: 'Manager Pending',
    deadlineField: 'managerAccessDeadline',
    noRestrictionField: 'managerAccessNoRestriction',
  },
  hrManagerApproval: {
    label: 'HR manager approval',
    deadlineField: 'hrManagerApprovalDeadline',
    noRestrictionField: 'hrManagerApprovalNoRestriction',
  },
  directorReview: {
    label: 'Director review',
    deadlineField: 'directorReviewDeadline',
    noRestrictionField: 'directorReviewNoRestriction',
  },
  employeeAcknowledgement: {
    label: 'Employee acknowledgement',
    deadlineField: 'employeeAcknowledgementDeadline',
    noRestrictionField: 'employeeAcknowledgementNoRestriction',
  },
}

const getCurrentUserPhase = (pdr: PdrRecord): PdrPhaseKey | null => {
  const user = authStore.currentUser
  if (!user) return null

  const status = pdr.overallStatus
  const isOwner = pdr.userId === user.id
  const isAssignedManager = pdr.linemanager_id === user.id
  // Assignment-scoped (shared rule with the backend — utils/pdrRole.ts)
  const isAssignedDirector = pdrIsAssignedDirector(pdr, user.id)
  const isHR = authStore.isHR

  if (
    isOwner &&
    ['CREATED_BY_HR', 'EMPLOYEE_PENDING', 'HR_REVERTED_TO_EMPLOYEE'].includes(status)
  ) {
    return 'employeeAccess'
  }

  if (isHR && ['EMPLOYEE_SUBMITTED_TO_HR', 'HR_REVIEWING_EMPLOYEE'].includes(status)) {
    return 'hrEmployeeApproval'
  }

  if (
    isAssignedManager &&
    [
      'HR_APPROVED_EMPLOYEE',
      'MANAGER_PENDING',
      'HR_REVERTED_TO_MANAGER',
      'EMPLOYEE_REVERT_TO_MANAGER',
      'MANAGER_REVISING',
    ].includes(status)
  ) {
    return 'managerAccess'
  }

  if (isHR && ['MANAGER_SUBMITTED_TO_HR', 'HR_REVIEWING_MANAGER'].includes(status)) {
    return 'hrManagerApproval'
  }

  if (isAssignedDirector && ['HR_APPROVED_MANAGER', 'DIRECTOR_REVIEWING'].includes(status)) {
    return 'directorReview'
  }

  if (
    isOwner &&
    ['DIRECTOR_REVIEWED', 'EMPLOYEE_ACKNOWLEDGING', 'EMPLOYEE_ACKNOWLEDGED'].includes(status)
  ) {
    return 'employeeAcknowledgement'
  }

  return null
}

const getRestrictionInfo = (pdr: PdrRecord) => {
  const phase = getCurrentUserPhase(pdr)
  if (!phase) return null

  const config = phaseConfigs[phase]
  const noRestriction = pdr[config.noRestrictionField]
  if (noRestriction === true || noRestriction === undefined || noRestriction === null) return null

  const deadlineValue = pdr[config.deadlineField] as string | null | undefined
  if (!deadlineValue) return null

  const deadline = new Date(deadlineValue)
  if (Number.isNaN(deadline.getTime()) || new Date() <= deadline) return null

  return {
    phase,
    label: config.label,
    deadline,
  }
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => {
    const replacements: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    }
    return replacements[char]
  })

const showRestrictionModal = async (
  pdr: PdrRecord,
  restriction: NonNullable<ReturnType<typeof getRestrictionInfo>>,
) => {
  const employeeName = `${pdr.user?.firstName || ''} ${pdr.user?.lastName || ''}`.trim() || 'this employee'
  const statusLabel = getStatusLabel(pdr.overallStatus as PdrOverallStatus)
  const deadlineLabel = formatDate(restriction.deadline.toISOString())
  await Swal.fire({
    icon: 'warning',
    title: `${restriction.label} deadline has passed`,
    html: `
      <div class="text-left text-sm leading-relaxed">
        <p><strong>PDR:</strong> ${escapeHtml(employeeName)}</p>
        <p><strong>Current status:</strong> ${escapeHtml(statusLabel)}</p>
        <p><strong>Restricted phase:</strong> ${escapeHtml(restriction.label)}</p>
        <p><strong>Deadline:</strong> ${escapeHtml(deadlineLabel)}</p>
        <p class="mt-3">This PDR cannot be opened from this page because the active phase window has expired.</p>
      </div>
    `,
    confirmButtonColor: '#4F46E5',
    confirmButtonText: 'Understood',
  })
}

const openPdrIfAllowed = async (pdr: PdrRecord) => {
  const isOwner = pdr.userId === authStore.currentUser?.id
  if (isOwner && isEmployeePortalClosed(pdr)) {
    await Swal.fire({
      icon: 'info',
      title: 'Employee PDR access is closed',
      text: `HR closed your employee access on ${formatDate(pdr.employeePortalClosesAt || '')}. The PDR remains available as read-only from a direct link.`,
      confirmButtonColor: '#4F46E5',
    })
    return
  }

  const restriction = getRestrictionInfo(pdr)
  if (restriction) {
    await showRestrictionModal(pdr, restriction)
    return
  }

  router.push(`/pdr/${pdr.id}/fill`)
}

const viewPdr = async (pdr: PdrRecord) => {
  await openPdrIfAllowed(pdr)
}

const editPdr = async (pdr: PdrRecord) => {
  await openPdrIfAllowed(pdr)
}

const canEdit = (pdr: PdrRecord) => {
  if (pdr.userId === authStore.currentUser?.id && isEmployeePortalClosed(pdr)) {
    return false
  }
  const permissions = getPdrPermissions(
    pdr.overallStatus as PdrOverallStatus,
    authStore.currentUser?.role || 'EMPLOYEE',
    authStore.currentUser?.userRank,
    pdr.userId,
    authStore.currentUser?.id || '',
    pdr.linemanager_id || undefined,
    pdr.director_id || undefined,
  )
  return permissions.canEdit
}

const getManagerActionText = (pdr: PdrRecord) => {
  if (!isLineManager.value || pdr.linemanager_id !== authStore.currentUser?.id) {
    return ''
  }

  const status = pdr.overallStatus as PdrOverallStatus

  // If manager can edit, show "Fill" button
  if (canEdit(pdr)) {
    return ''
  }

  // Show appropriate waiting message based on status
  switch (status) {
    case PdrOverallStatus.CREATED_BY_HR:
      return 'Waiting for employee to start'
    case PdrOverallStatus.EMPLOYEE_PENDING:
      return 'Employee is pending PDR'
    case PdrOverallStatus.EMPLOYEE_SUBMITTED_TO_HR:
      return 'Employee submitted, waiting for HR review'
    case PdrOverallStatus.HR_REVIEWING_EMPLOYEE:
      return 'HR is reviewing employee section'
    case PdrOverallStatus.HR_REVERTED_TO_EMPLOYEE:
      return 'HR reverted to employee for changes'
    default:
      return 'Waiting for employee'
  }
}

const deletePdr = async (pdrId: number) => {
  const result = await Swal.fire({
    icon: 'warning',
    title: 'Confirm Deletion',
    text: 'Are you sure you want to delete this PDR? This action cannot be undone.',
    showCancelButton: true,
    confirmButtonColor: '#EF4444',
    cancelButtonColor: '#6B7280',
    confirmButtonText: 'Yes, delete',
    cancelButtonText: 'Cancel',
  })

  if (!result.isConfirmed) {
    return
  }

  try {
    await pdrStore.deletePdr(pdrId)
    await refetchWithFilters(pagination.value.currentPage)
    await Swal.fire({
      icon: 'success',
      title: 'Deleted!',
      text: 'PDR has been deleted successfully.',
      confirmButtonColor: '#4F46E5',
      timer: 2000,
    })
  } catch (err: unknown) {
    console.error('Error deleting PDR:', err)
    const errorMessage =
      err &&
      typeof err === 'object' &&
      'response' in err &&
      err.response &&
      typeof err.response === 'object' &&
      'data' in err.response &&
      err.response.data &&
      typeof err.response.data === 'object' &&
      'message' in err.response.data
        ? (err.response.data as { message: string }).message
        : 'Failed to delete PDR'
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: errorMessage,
      confirmButtonColor: '#4F46E5',
    })
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const refetchWithFilters = (page = 1) => {

  const limit = activeSection.value === 'all' ? -1 : (pagination.value.limit ?? 100)

  const params = {
    page,
    limit,
    status: selectedStatus.value && !selectedStatus.value.startsWith('GROUP_') ? selectedStatus.value : undefined,
    cycle: selectedCycle.value || undefined,
    department: selectedDepartment.value || undefined,
    companyId: selectedCompany.value || undefined,
    search: searchQuery.value || undefined,
    ...(showOverallSummary.value && { includeSummary: true }),
  }

  if (isHR.value) {
    return pdrStore.fetchPdrs({ ...params, section: activeSection.value })
  }
  return pdrStore.fetchPdrs(params)
}

// Fetch PDRs for a specific section (for HR users)
const fetchSectionPdrs = async (section: 'mine' | 'team' | 'all') => {
  activeSection.value = section
  // saveFilters() fires automatically via the watcher on activeSection
  await refetchWithFilters(1)
}

// Watch for filter changes and refetch from page 1
watch([selectedCycle, selectedStatus, selectedDepartment, selectedCompany], () => {
  refetchWithFilters(1)
})
watch(selectedCompany, () => {
  if (
    selectedDepartment.value &&
    !companyDepartments.value.some((department) => department.name === selectedDepartment.value)
  ) {
    selectedDepartment.value = ''
  }
})
const changePage = (page: number) => {
  if (isHR.value) {
    pdrStore.fetchPdrs({
      page,
      limit: pagination.value.limit,
      status: selectedStatus.value && !selectedStatus.value.startsWith('GROUP_') ? selectedStatus.value : undefined,
      cycle: selectedCycle.value || undefined,
      department: selectedDepartment.value || undefined,
      companyId: selectedCompany.value || undefined,
      section: activeSection.value,
    })
  } else if (isAdmin.value) {
    // ADMIN fetches all PDRs (excluding their own)
    pdrStore.fetchPdrs({
      page,
      limit: pagination.value.limit,
      status: selectedStatus.value || undefined,
      cycle: selectedCycle.value || undefined,
      department: selectedDepartment.value || undefined,
      companyId: selectedCompany.value || undefined,
    })
  } else {
    pdrStore.fetchPdrs({
      page,
      limit: pagination.value.limit,
      status: selectedStatus.value || undefined,
      cycle: selectedCycle.value || undefined,
      department: selectedDepartment.value || undefined,
      companyId: selectedCompany.value || undefined,
    })
  }
}

const performSearch = useDebounceFn(() => {
  const limit = isHR.value && activeSection.value === 'all' ? -1 : 100
  pdrStore.fetchPdrs({
    page: 1,
    limit,
    status: selectedStatus.value && !selectedStatus.value.startsWith('GROUP_') ? selectedStatus.value : undefined,
    cycle: selectedCycle.value || undefined,
    department: selectedDepartment.value || undefined,
    companyId: selectedCompany.value || undefined,
    search: searchQuery.value || undefined,
    ...(isHR.value && { section: activeSection.value }), // ✅ add section for HR
  })
}, 500)

watch(searchQuery, () => {
  performSearch()
})

// Watch for filter changes and refetch
watch([selectedDepartment], () => {
  if (isHR.value) {
    fetchSectionPdrs(activeSection.value)
  } else if (isAdmin.value) {
    // ADMIN fetches all PDRs (excluding their own)
    pdrStore.fetchPdrs({
      page: pagination.value.currentPage,
      limit: pagination.value.limit,
      status: selectedStatus.value && !selectedStatus.value.startsWith('GROUP_') ? selectedStatus.value : undefined,
      cycle: selectedCycle.value || undefined,
      department: selectedDepartment.value || undefined,
      companyId: selectedCompany.value || undefined,
    })
  } else {
    pdrStore.fetchPdrs({
      page: pagination.value.currentPage,
      limit: pagination.value.limit,
      status: selectedStatus.value && !selectedStatus.value.startsWith('GROUP_') ? selectedStatus.value : undefined,
      cycle: selectedCycle.value || undefined,
      department: selectedDepartment.value || undefined,
      companyId: selectedCompany.value || undefined,
    })
  }
})


function toLocalDatetimeInput(isoString: string | null | undefined): string | null {
  if (!isoString) return null
  const d = new Date(isoString)
  if (isNaN(d.getTime())) return null
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// Returns a consistent color per employee name for avatar backgrounds
function avatarColor(first?: string, last?: string): string {
  const palette = ['#6366f1','#8b5cf6','#ec4899','#f43f5e','#f59e0b','#10b981','#3b82f6','#06b6d4','#84cc16','#f97316']
  const str = (first ?? '') + (last ?? '')
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return palette[Math.abs(hash) % palette.length]
}

// Returns a Tailwind class for a progress bar fill color based on percentage
function progressColor(pct: number): string {
  if (pct >= 100) return 'bg-emerald-500'
  if (pct >= 75)  return 'bg-indigo-500'
  if (pct >= 50)  return 'bg-amber-500'
  if (pct >= 25)  return 'bg-orange-500'
  return 'bg-red-400'
}

const filters = {
  page: 1,
  limit: 20,
}


onMounted(async () => {
  portalClockTimer = setInterval(() => {
    portalClock.value = Date.now()
  }, 1000)

  // Company management endpoints are HR/Admin-only. Employee, line-manager,
  // and director portals must not call them while loading their own PDR view.
  if (canUsePdrManagementFilters.value) {
    await Promise.all([
      departmentStore.fetchDepartments(filters),
      companyStore.fetchCompanies({ limit: -1, isActive: 'true' }),
    ])
  }
  if (isHR.value) {
    fetchSectionPdrs(activeSection.value)
  } else if (isAdmin.value || authStore.isSuperAdmin) {
    refetchWithFilters(1)
  } else {
    pdrStore.fetchPdrs()
  }
})

onUnmounted(() => {
  if (portalClockTimer) clearInterval(portalClockTimer)
})
</script>
