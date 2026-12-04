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
    <div class="bg-slate-50/50 dark:bg-gray-950 transition-colors duration-300">
      <div class="mx-auto">
        <!-- Action Top Bar (Compact Height) -->
        <div
          class="mb-4 flex items-center justify-between border-b border-gray-200/60 dark:border-gray-800/60 pb-3"
        >
          <div class="flex items-center space-x-3">
            <button
              @click="router.back()"
              class="group p-1.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-all shadow-sm"
            >
              <svg
                class="h-4 w-4 transform group-hover:-translate-x-0.5 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <div>
              <div class="flex items-center space-x-2">
                <h1 class="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                  Employee Profile
                </h1>
                <span
                  v-if="employee"
                  :class="getStatusBadgeClass(employee.status)"
                  class="text-xs px-2 py-0.5 font-semibold rounded-full"
                >
                  {{ formatStatus(employee.status) }}
                </span>
              </div>
              <p class="text-xs text-gray-400 dark:text-gray-500">Registry Workspace Audit View</p>
            </div>
          </div>

          <div v-if="authStore.isHROrAdmin" class="flex items-center space-x-2">
            <button
              @click="editEmployee"
              class="flex items-center space-x-1.5 bg-brand-600 hover:bg-brand-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shadow-sm"
            >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <span>Edit Details</span>
            </button>
            <button
              @click="deleteEmployee"
              class="flex items-center space-x-1.5 bg-white dark:bg-gray-900 border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              <span>Remove</span>
            </button>
          </div>
        </div>

        <!-- System States -->
        <div
          v-if="isLoading"
          class="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-900 rounded-md border border-gray-100 dark:border-gray-800 shadow-sm"
        >
          <div
            class="animate-spin rounded-full h-8 w-8 border-2 border-brand-600 border-t-transparent"
          ></div>
          <p class="mt-3 text-xs font-medium text-gray-400">Syncing member records...</p>
        </div>

        <div
          v-else-if="error"
          class="flex items-center justify-center py-20 bg-white dark:bg-gray-900 rounded-md border border-gray-100 dark:border-gray-800 p-6"
        >
          <div class="text-center max-w-sm">
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white">Record Fetch Failed</h3>
            <p class="mt-1 text-xs text-gray-400">{{ error }}</p>
            <button
              @click="router.push('/employees')"
              class="mt-4 px-3 py-1.5 text-xs font-medium text-brand-600 bg-brand-50 rounded-lg transition-colors"
            >
              Return to Registry
            </button>
          </div>
        </div>

        <!-- High Density Core Layout Split Dashboard -->
        <div v-else-if="employee" class="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          <!-- LEFT BAR: Hero Meta & Space Allocations (Sticky Profile Control Block) -->
          <div class="xl:col-span-4 space-y-4">
            <!-- Compact Hero Identity Card -->
            <div
              class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800/80 rounded-md p-4 shadow-sm relative overflow-hidden"
            >
              <div class="flex items-center space-x-4">
                <div class="relative shrink-0">
                  <img
                    v-if="employee.profilePicture"
                    :src="getImageUrl(employee.profilePicture)"
                    :alt="`${employee.firstName} ${employee.lastName}`"
                    class="h-14 w-14 rounded-md object-cover ring-2 ring-gray-100 dark:ring-gray-800"
                    @error="onProfileImageError"
                  />
                  <div
                    v-else
                    class="h-14 w-14 rounded-md bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white text-base font-bold"
                  >
                    {{ employee.firstName.charAt(0) }}{{ employee.lastName.charAt(0) }}
                  </div>
                </div>

                <div class="min-w-0 flex-1">
                  <h2 class="text-base font-bold text-gray-900 dark:text-white truncate">
                    {{ employee.firstName }} {{ employee.lastName }}
                  </h2>
                  <p class="text-xs font-semibold text-brand-600 dark:text-brand-400 truncate">
                    {{ employee.position }}
                  </p>
                  <div class="flex items-center space-x-2 mt-1 text-[11px] text-gray-400 font-mono">
                    <span>ID: {{ employee.employeeId }}</span>
                    <span>•</span>
                    <span class="truncate">{{ employee.department }}</span>
                  </div>
                </div>
              </div>

              <!-- Compact Direct Actions Strip -->
              <div
                class="grid grid-cols-2 gap-2 mt-3.5 pt-3 border-t border-gray-50 dark:border-gray-800/50"
              >
                <a
                  :href="`mailto:${employee.email}`"
                  class="flex items-center justify-center space-x-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-gray-800/60 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 py-1.5 rounded-lg text-xs font-medium border border-gray-200/40 dark:border-gray-700/40 transition-colors"
                >
                  <svg
                    class="h-3.5 w-3.5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <span>Email</span>
                </a>
                <a
                  v-if="employee.personalMobile"
                  :href="`tel:${employee.personalMobile}`"
                  class="flex items-center justify-center space-x-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-gray-800/60 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 py-1.5 rounded-lg text-xs font-medium border border-gray-200/40 dark:border-gray-700/40 transition-colors"
                >
                  <svg
                    class="h-3.5 w-3.5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <span>Call</span>
                </a>
              </div>
            </div>

            <!-- Workspace Allocations Ledger (Condensed Table Style) -->
            <div
              class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800/80 rounded-md p-4 shadow-sm"
            >
              <div
                class="flex items-center space-x-2 mb-3 pb-2 border-b border-gray-100 dark:border-gray-800/60"
              >
                <span
                  class="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider"
                  >Workspace Allocations Ledger</span
                >
              </div>
              <div class="divide-y divide-gray-50 dark:divide-gray-800/40 text-[12px]">
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Position Track</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                    employee.position
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Department Unit</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                    employee.department
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-3">
                  <span class="text-gray-400 shrink-0">Companies</span>
                  <div
                    v-if="employee.companyMemberships?.length"
                    class="flex flex-wrap justify-end gap-1"
                  >
                    <span
                      v-for="membership in employee.companyMemberships"
                      :key="membership.companyId"
                      class="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                    >
                      {{ membership.company.name }}
                      <span
                        v-if="membership.company.isDefault"
                        class="text-[9px] font-medium text-brand-500"
                        >Default</span
                      >
                    </span>
                  </div>
                  <span v-else class="font-medium text-gray-800 dark:text-gray-200">—</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Designation Tier</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                    employee.designation?.title || '—'
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Access Control Role</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                    employee.role || '—'
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Security User Rank</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200 font-mono">{{
                    employee.userRank || '—'
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Employment Class</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                    employee.employmentType?.name || '—'
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Reporting Manager</span
                  ><span class="font-semibold text-brand-600 dark:text-brand-400">{{
                    employee.manager || '—'
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Base Compensation</span
                  ><span class="font-medium font-mono text-gray-800 dark:text-gray-200">{{
                    employee.salary
                      ? `${formatCurrency(employee.salary)} ${employee.currency}`
                      : '—'
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Contract Terms</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                    employee.contractType?.name || '—'
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Onboarding Hire Date</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                    formatDate(employee.hireDate) || '—'
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Exit Settlement Date</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                    formatDate(employee.endDate) || '—'
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Operational Shift</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                    employee.shift?.name || '—'
                  }}</span>
                </div>
                <div class="py-1.5 flex justify-between gap-2">
                  <span class="text-gray-400">Leave Matrix Policy</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                    employee.leavePolicy?.name || '—'
                  }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT AREA: Tabs-Free Unified Core Profile Field Matrix (2 Columns on Large Screens) -->
          <div class="xl:col-span-8 space-y-4">
            <!-- Row: Personal & Communication Field Grids -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Block: Personal Identification -->
              <div
                class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800/80 rounded-md p-4 shadow-sm"
              >
                <div
                  class="flex items-center space-x-2 mb-3 pb-1.5 border-b border-gray-50 dark:border-gray-800/60"
                >
                  <svg
                    class="h-4 w-4 text-blue-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  <span
                    class="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider"
                    >Personal Identification</span
                  >
                </div>
                <div class="grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
                  <div>
                    <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                      >First Name</span
                    ><span class="font-semibold text-gray-900 dark:text-gray-100">{{
                      employee.firstName || '—'
                    }}</span>
                  </div>
                  <div>
                    <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                      >Last Name</span
                    ><span class="font-semibold text-gray-900 dark:text-gray-100">{{
                      employee.lastName || '—'
                    }}</span>
                  </div>
                  <div class="col-span-2">
                    <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                      >Father/Husband Name</span
                    ><span class="font-medium text-gray-800 dark:text-gray-200 truncate block">{{
                      employee.fatherHusbandName || '—'
                    }}</span>
                  </div>
                  <div>
                    <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                      >CNIC Registry No.</span
                    ><span class="font-mono font-medium text-gray-800 dark:text-gray-200">{{
                      employee.cnic || '—'
                    }}</span>
                  </div>
                  <div>
                    <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                      >CNIC Expiry</span
                    ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                      employee.cnicExpiry || '—'
                    }}</span>
                  </div>
                  <div>
                    <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                      >Date of Birth</span
                    ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                      employee.dateOfBirth || '—'
                    }}</span>
                  </div>
                  <div>
                    <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                      >Gender</span
                    ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                      employee.gender || '—'
                    }}</span>
                  </div>
                  <div>
                    <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                      >Marital Relation</span
                    ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                      employee.maritalStatus || '—'
                    }}</span>
                  </div>
                  <div>
                    <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                      >Blood Factor</span
                    ><span
                      class="px-1.5 py-0.2 bg-red-50 dark:bg-red-950/20 text-red-600 font-bold rounded text-[10px]"
                      >{{ formatBloodGroup(employee.bloodGroup) || '—' }}</span
                    >
                  </div>
                  <div class="col-span-2">
                    <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                      >Residential Base Address</span
                    ><span class="font-medium text-gray-700 dark:text-gray-300 leading-tight">{{
                      employee.personalAddress || '—'
                    }}</span>
                  </div>
                  <div
                    class="col-span-2 grid grid-cols-3 gap-2 pt-1 border-t border-gray-50 dark:border-gray-800/40"
                  >
                    <div>
                      <span class="text-gray-400 text-[10px] block">City</span
                      ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                        employee.city || '—'
                      }}</span>
                    </div>
                    <div>
                      <span class="text-gray-400 text-[10px] block">State</span
                      ><span class="font-medium text-gray-800 dark:text-gray-200 truncate block">{{
                        employee.state || '—'
                      }}</span>
                    </div>
                    <div>
                      <span class="text-gray-400 text-[10px] block">Zip</span
                      ><span class="font-mono text-gray-800 dark:text-gray-200">{{
                        employee.zipCode || '—'
                      }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Block: Communication Matrices -->
              <div
                class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800/80 rounded-md p-4 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div
                    class="flex items-center space-x-2 mb-3 pb-1.5 border-b border-gray-50 dark:border-gray-800/60"
                  >
                    <svg
                      class="h-4 w-4 text-emerald-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                    <span
                      class="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider"
                      >Communication Matrix</span
                    >
                  </div>
                  <div class="space-y-2 text-[12px]">
                    <div>
                      <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                        >Primary Corporate Mail</span
                      ><a
                        :href="`mailto:${employee.email}`"
                        class="font-semibold text-brand-600 dark:text-brand-400 hover:underline break-all block"
                        >{{ employee.email }}</a
                      >
                    </div>
                    <div>
                      <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                        >Alternative Mail</span
                      ><a
                        v-if="employee.personalEmail"
                        :href="`mailto:${employee.personalEmail}`"
                        class="font-medium text-gray-700 dark:text-gray-300 hover:underline break-all block"
                        >{{ employee.personalEmail }}</a
                      ><span v-else class="text-gray-400 italic text-[11px]">Unset</span>
                    </div>
                    <div>
                      <span class="block text-gray-400 text-[10px] uppercase tracking-wide"
                        >Secondary Alias Email</span
                      ><a
                        v-if="employee.officialEmail"
                        :href="`mailto:${employee.officialEmail}`"
                        class="font-medium text-gray-700 dark:text-gray-300 hover:underline break-all block"
                        >{{ employee.officialEmail }}</a
                      ><span v-else class="text-gray-400 italic text-[11px]">Unset</span>
                    </div>
                  </div>
                </div>

                <div
                  class="grid grid-cols-2 gap-2 pt-2 border-t border-gray-50 dark:border-gray-800/40 text-[12px] mt-2"
                >
                  <div>
                    <span class="block text-gray-400 text-[10px]">Personal Handset</span
                    ><a
                      v-if="employee.personalMobile"
                      :href="`tel:${employee.personalMobile}`"
                      class="font-mono font-medium text-gray-800 dark:text-gray-200"
                      >{{ employee.personalMobile }}</a
                    ><span v-else class="text-gray-400">—</span>
                  </div>
                  <div>
                    <span class="block text-gray-400 text-[10px]">Corporate Line</span
                    ><a
                      v-if="employee.officialMobile"
                      :href="`tel:${employee.officialMobile}`"
                      class="font-mono font-medium text-gray-800 dark:text-gray-200"
                      >{{ employee.officialMobile }}</a
                    ><span v-else class="text-gray-400">—</span>
                  </div>
                  <div class="col-span-2">
                    <span class="block text-gray-400 text-[10px]">Fixed/Ext Phone</span
                    ><a
                      v-if="employee.phone"
                      :href="`tel:${employee.phone}`"
                      class="font-mono font-medium text-gray-800 dark:text-gray-200"
                      >{{ employee.phone }}</a
                    ><span v-else class="text-gray-400">—</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Row: Academic & Emergency Context Split Matrix -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Academic Profile Summary -->
              <div
                class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800/80 rounded-md p-4 shadow-sm"
              >
                <div
                  class="flex items-center space-x-2 mb-2 pb-1.5 border-b border-gray-50 dark:border-gray-800/60"
                >
                  <svg
                    class="h-4 w-4 text-orange-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                  <span
                    class="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider"
                    >Academic Qualifications</span
                  >
                </div>
                <div class="grid grid-cols-3 gap-2 text-[12px]">
                  <div class="col-span-1">
                    <span class="block text-gray-400 text-[10px]">Degree Tier</span
                    ><span class="font-semibold text-gray-800 dark:text-gray-200">{{
                      employee.education || '—'
                    }}</span>
                  </div>
                  <div class="col-span-2">
                    <span class="block text-gray-400 text-[10px]">Granting Institute</span
                    ><span class="font-medium text-gray-800 dark:text-gray-200 truncate block">{{
                      employee.educationInstitute || '—'
                    }}</span>
                  </div>
                  <div class="col-span-3">
                    <span class="block text-gray-400 text-[10px]">Grade Factor Index Matrix</span
                    ><span class="font-mono text-gray-700 dark:text-gray-300 font-medium">{{
                      employee.educationGrade || '—'
                    }}</span>
                  </div>
                </div>
              </div>

              <!-- Emergency Responders Grid Matrix -->
              <div
                class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800/80 rounded-md p-4 shadow-sm"
              >
                <div
                  class="flex items-center space-x-2 mb-2 pb-1.5 border-b border-gray-50 dark:border-gray-800/60"
                >
                  <span class="w-1.5 h-3 bg-red-500 rounded-full"></span>
                  <span
                    class="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider"
                    >Primary Incident Responders Matrix</span
                  >
                </div>
                <div
                  v-if="employee.emergencyDetail"
                  class="grid grid-cols-2 gap-x-3 gap-y-1 text-[12px]"
                >
                  <div>
                    <span class="text-gray-400 text-[10px] block">Kin Contact Name</span
                    ><span class="font-semibold text-gray-800 dark:text-gray-200 block truncate">{{
                      employee.emergencyDetail.contactName
                    }}</span>
                  </div>
                  <div>
                    <span class="text-gray-400 text-[10px] block">Relationship</span
                    ><span class="font-medium text-gray-800 dark:text-gray-200 block truncate">{{
                      employee.emergencyDetail.relationship || '—'
                    }}</span>
                  </div>
                  <div>
                    <span class="text-gray-400 text-[10px] block">Hotline Phone</span
                    ><a
                      :href="`tel:${employee.emergencyDetail.contactPhone}`"
                      class="font-mono font-medium text-brand-600 dark:text-brand-400 hover:underline"
                      >{{ employee.emergencyDetail.contactPhone }}</a
                    >
                  </div>
                  <div>
                    <span class="text-gray-400 text-[10px] block">Kin Email</span
                    ><a
                      v-if="employee.emergencyDetail.contactEmail"
                      :href="`mailto:${employee.emergencyDetail.contactEmail}`"
                      class="font-medium text-brand-600 dark:text-brand-400 hover:underline truncate block"
                      >{{ employee.emergencyDetail.contactEmail }}</a
                    ><span v-else class="text-gray-400">—</span>
                  </div>
                </div>
                <div v-else class="text-center py-2 text-gray-400 text-[11px] italic">
                  No emergency contact details map associated.
                </div>
              </div>
            </div>

            <!-- Row: Compact Health Insurance Metrics Strip Layer -->
            <div
              v-if="employee.hasInsurance"
              class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800/80 rounded-md p-4 shadow-sm"
            >
              <div
                class="flex items-center space-x-2 mb-2.5 pb-1.5 border-b border-gray-50 dark:border-gray-800/60"
              >
                <svg
                  class="h-4 w-4 text-teal-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
                <span
                  class="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider"
                  >Healthcare Policy Cover</span
                >
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px]">
                <div>
                  <span class="text-gray-400 text-[10px] block">Card Identification No</span
                  ><span class="font-mono font-semibold text-gray-900 dark:text-gray-100">{{
                    employee.insuranceCardNo || '—'
                  }}</span>
                </div>
                <div>
                  <span class="text-gray-400 text-[10px] block">Signature Holder</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200 truncate block">{{
                    employee.insuranceInsuredName || '—'
                  }}</span>
                </div>
                <div>
                  <span class="text-gray-400 text-[10px] block">Policy Index No</span
                  ><span class="font-mono text-gray-800 dark:text-gray-200">{{
                    employee.insuranceEmployeeNo || '—'
                  }}</span>
                </div>
                <div>
                  <span class="text-gray-400 text-[10px] block">Indemnity Lifespan Valid</span
                  ><span class="font-medium text-gray-800 dark:text-gray-200">{{
                    employee.insuranceValidUpto
                      ? new Date(employee.insuranceValidUpto).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                        })
                      : '—'
                  }}</span>
                </div>

                <!-- Caps Nested Row Elements Inside Grid Grid -->
                <div
                  class="col-span-2 sm:col-span-4 grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1.5 border-t border-gray-50 dark:border-gray-800/40 mt-1"
                >
                  <div
                    v-if="employee.insuranceHospitalization"
                    class="flex justify-between sm:block bg-slate-50 dark:bg-gray-950 px-2 py-1 rounded"
                  >
                    <span class="text-gray-400 text-[10px] sm:block">Max Hospitalization Cap</span
                    ><span class="font-mono font-bold text-gray-800 dark:text-gray-200 text-[11px]"
                      >{{ Number(employee.insuranceHospitalization).toLocaleString() }} PKR</span
                    >
                  </div>
                  <div
                    v-if="employee.insuranceRoomLimit"
                    class="flex justify-between sm:block bg-slate-50 dark:bg-gray-950 px-2 py-1 rounded"
                  >
                    <span class="text-gray-400 text-[10px] sm:block">Daily Room Threshold</span
                    ><span class="font-mono font-bold text-gray-800 dark:text-gray-200 text-[11px]"
                      >{{ Number(employee.insuranceRoomLimit).toLocaleString() }} PKR</span
                    >
                  </div>
                  <div
                    v-if="employee.insuranceNormalDelivery"
                    class="flex justify-between sm:block bg-slate-50 dark:bg-gray-950 px-2 py-1 rounded"
                  >
                    <span class="text-gray-400 text-[10px] sm:block">Normal Delivery Max</span
                    ><span class="font-mono font-bold text-gray-800 dark:text-gray-200 text-[11px]"
                      >{{ Number(employee.insuranceNormalDelivery).toLocaleString() }} PKR</span
                    >
                  </div>
                  <div
                    v-if="employee.insuranceComplicatedDelivery"
                    class="flex justify-between sm:block bg-slate-50 dark:bg-gray-950 px-2 py-1 rounded"
                  >
                    <span class="text-gray-400 text-[10px] sm:block">Complex Maternity Cap</span
                    ><span class="font-mono font-bold text-gray-800 dark:text-gray-200 text-[11px]"
                      >{{
                        Number(employee.insuranceComplicatedDelivery).toLocaleString()
                      }}
                      PKR</span
                    >
                  </div>
                </div>
              </div>
            </div>

            <!-- Row: Vault Certified Attachments Row Panel Grid (Dense Micro Cards) -->
            <div
              v-if="hasDocuments"
              class="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800/80 rounded-md p-4 shadow-sm"
            >
              <div
                class="flex items-center space-x-2 mb-3 pb-1.5 border-b border-gray-50 dark:border-gray-800/60"
              >
                <svg
                  class="h-4 w-4 text-indigo-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <span
                  class="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider"
                  >Vault Identity Attachments</span
                >
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <!-- CNIC Front Mini Deck Asset -->
                <div
                  v-if="employee.cnicPictureFront"
                  class="bg-slate-50 dark:bg-gray-950 p-1.5 rounded-lg border border-slate-100 dark:border-gray-800/40 flex items-center justify-between"
                >
                  <div class="min-w-0 flex-1 pr-2">
                    <span
                      class="text-[11px] font-semibold text-gray-700 dark:text-gray-300 block truncate"
                      >CNIC Face Profile</span
                    >
                    <button
                      @click="
                        openImageModal(
                          getImageUrl(employee.cnicPictureFront),
                          'CNIC Front Face Scan',
                        )
                      "
                      class="text-[10px] text-brand-600 dark:text-brand-400 font-medium hover:underline"
                    >
                      Inspect Capture
                    </button>
                  </div>
                  <div
                    class="h-8 w-12 bg-white dark:bg-gray-900 rounded overflow-hidden border border-gray-200/40 shrink-0 cursor-pointer"
                    @click="
                      openImageModal(getImageUrl(employee.cnicPictureFront), 'CNIC Front Face Scan')
                    "
                  >
                    <img
                      :src="getImageUrl(employee.cnicPictureFront)"
                      class="w-full h-full object-cover"
                      @load="onImageLoad('cnicFront')"
                    />
                  </div>
                </div>

                <!-- CNIC Back Mini Deck Asset -->
                <div
                  v-if="employee.cnicPictureBack"
                  class="bg-slate-50 dark:bg-gray-950 p-1.5 rounded-lg border border-slate-100 dark:border-gray-800/40 flex items-center justify-between"
                >
                  <div class="min-w-0 flex-1 pr-2">
                    <span
                      class="text-[11px] font-semibold text-gray-700 dark:text-gray-300 block truncate"
                      >CNIC Reverse Scan</span
                    >
                    <button
                      @click="
                        openImageModal(
                          getImageUrl(employee.cnicPictureBack),
                          'CNIC Back Reverse Scan',
                        )
                      "
                      class="text-[10px] text-brand-600 dark:text-brand-400 font-medium hover:underline"
                    >
                      Inspect Capture
                    </button>
                  </div>
                  <div
                    class="h-8 w-12 bg-white dark:bg-gray-900 rounded overflow-hidden border border-gray-200/40 shrink-0 cursor-pointer"
                    @click="
                      openImageModal(
                        getImageUrl(employee.cnicPictureBack),
                        'CNIC Back Reverse Scan',
                      )
                    "
                  >
                    <img
                      :src="getImageUrl(employee.cnicPictureBack)"
                      class="w-full h-full object-cover"
                      @load="onImageLoad('cnicBack')"
                    />
                  </div>
                </div>

                <!-- Degree Credentials Mini Deck Asset -->
                <div
                  v-if="employee.degreePicture"
                  class="bg-slate-50 dark:bg-gray-950 p-1.5 rounded-lg border border-slate-100 dark:border-gray-800/40 flex items-center justify-between col-span-2 sm:col-span-1"
                >
                  <div class="min-w-0 flex-1 pr-2">
                    <span
                      class="text-[11px] font-semibold text-gray-700 dark:text-gray-300 block truncate"
                      >Attested Degree Docket</span
                    >
                    <a
                      :href="getImageUrl(employee.degreePicture)"
                      target="_blank"
                      class="text-[10px] text-brand-600 dark:text-brand-400 font-medium hover:underline"
                      >Download Docket</a
                    >
                  </div>
                  <div
                    v-if="isImageFile(employee.degreePicture)"
                    class="h-8 w-12 bg-white dark:bg-gray-900 rounded overflow-hidden border border-gray-200/40 shrink-0 cursor-pointer"
                    @click="
                      openImageModal(
                        getImageUrl(employee.degreePicture),
                        'Verified Attested Credential Docket',
                      )
                    "
                  >
                    <img
                      :src="getImageUrl(employee.degreePicture)"
                      class="w-full h-full object-cover"
                      @load="onImageLoad('document')"
                    />
                  </div>
                </div>

                <!-- Insurance Card Media Mini Deck Asset -->
                <div
                  v-if="employee.insuranceCardPicture"
                  class="bg-slate-50 dark:bg-gray-950 p-1.5 rounded-lg border border-slate-100 dark:border-gray-800/40 flex items-center justify-between col-span-2 sm:col-span-1"
                >
                  <div class="min-w-0 flex-1 pr-2">
                    <span
                      class="text-[11px] font-semibold text-gray-700 dark:text-gray-300 block truncate"
                      >Digital Insurance Card</span
                    >
                    <button
                      @click="
                        openImageModal(getImageUrl(employee.insuranceCardPicture), 'Insurance Card')
                      "
                      class="text-[10px] text-brand-600 dark:text-brand-400 font-medium hover:underline"
                    >
                      Inspect Capture
                    </button>
                  </div>
                  <div
                    class="h-8 w-12 bg-white dark:bg-gray-900 rounded overflow-hidden border border-gray-200/40 shrink-0 shrink-0 cursor-pointer"
                    @click="
                      openImageModal(getImageUrl(employee.insuranceCardPicture), 'Insurance Card')
                    "
                  >
                    <img
                      :src="getImageUrl(employee.insuranceCardPicture)"
                      class="w-full h-full object-cover"
                      @load="onImageLoad('insuranceCard')"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Global Lightbox Portals Viewport Image Modal -->
        <transition name="fade">
          <div
            v-if="imageModal.show"
            class="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all"
            @click="closeImageModal"
          >
            <div
              class="relative bg-white dark:bg-gray-900 rounded-md max-w-3xl max-h-[85vh] overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-800 flex flex-col"
              @click.stop
            >
              <div
                class="px-4 py-2.5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-slate-50/50"
              >
                <span class="text-xs font-semibold text-gray-700 dark:text-gray-300">{{
                  imageModal.title
                }}</span>
                <button
                  @click="closeImageModal"
                  class="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div class="p-1 bg-slate-950 flex items-center justify-center overflow-hidden">
                <img
                  :src="imageModal.src"
                  :alt="imageModal.title"
                  class="max-w-full max-h-[75vh] object-contain rounded"
                />
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </component>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import api from '../../utils/axios'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// Reactive state
const employee = ref<any>(null)
const isLoading = ref(false)
const error = ref('')

// Image modal state
const imageModal = ref({
  show: false,
  src: '',
  title: '',
})

// Image loading states
const imageLoadingStates = ref({
  cnicFront: false,
  cnicBack: false,
  document: false,
  insuranceCard: false,
})

// Image error states
const imageErrorStates = ref({
  cnicFront: false,
  cnicBack: false,
  document: false,
  insuranceCard: false,
})

// Computed properties
const hasDocuments = computed(() => {
  // do if else statement to check if any document exists
  if (!employee.value) return false
  if (
    employee.value.cnicPictureFront ||
    employee.value.cnicPictureBack ||
    employee.value.degreePicture
  ) {
    return true
  }
  return false
})

// Methods
const fetchEmployee = async () => {
  isLoading.value = true
  error.value = ''

  try {
    const response = await api.get(`/employees/${route.params.id}`)
    if (response.data.success) {
      console.log('Employee name:', response.data.data.firstName, response.data.data.lastName)

      employee.value = response.data.data
      console.log(employee.value)

      console.log('👤 Employee ID:', employee.value)
      console.log('👤 Employee data loaded:', employee.value)
      console.log('📄 CNIC Front path:', employee.value?.user?.cnicPictureFront)
      console.log('📄 CNIC Back path:', employee.value?.user?.cnicPictureBack)
      console.log('📄 Document path:', employee.value?.user?.degreePicture)
    }
  } catch (err: any) {
    console.error('Error fetching employee:', err)
    error.value = err.response?.data?.message || 'Failed to fetch employee details'
  } finally {
    isLoading.value = false
  }
}

const editEmployee = () => {
  router.push(`/employees/${route.params.id}/edit`)
}

const deleteEmployee = async () => {
  if (
    !confirm(
      `Are you sure you want to delete ${employee.value?.user.firstName} ${employee.value?.user.lastName}? This action cannot be undone.`,
    )
  ) {
    return
  }

  try {
    await api.delete(`/employees/${route.params.id}`)
    router.push('/employees')
  } catch (err: any) {
    console.error('Error deleting employee:', err)
    alert(err.response?.data?.message || 'Failed to delete employee')
  }
}

const getStatusBadgeClass = (status: string) => {
  const baseClasses = 'px-3 py-1 text-xs leading-5 font-semibold rounded-full'
  switch (status) {
    case 'ACTIVE':
      return `${baseClasses} bg-green-100 text-green-800`
    case 'INACTIVE':
      return `${baseClasses} bg-red-100 text-red-800`
    case 'ON_LEAVE':
      return `${baseClasses} bg-yellow-100 text-yellow-800`
    default:
      return `${baseClasses} bg-gray-100 text-gray-800`
  }
}

const formatStatus = (status: string) => {
  return (
    status
      ?.replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase()) || 'N/A'
  )
}

const formatBloodGroup = (value: string) => {
  return value?.replace(/_/g, '').replace('NEGATIVE', '-').replace('POSITIVE', '+') || 'N/A'
}

const formatDate = (dateString: string) => {
  if (!dateString) return null
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US').format(amount)
}

const isImageFile = (filePath: string) => {
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']
  return imageExtensions.some((ext) => filePath.toLowerCase().includes(ext))
}

const getFileType = (filePath: string) => {
  const extension = filePath.split('.').pop()?.toUpperCase()
  return extension || 'FILE'
}

const getImageUrl = (filePath: string) => {
  if (!filePath) return ''

  // If it's already a full URL (e.g. from Cloudinary or full CDN URL), return as-is
  if (/^https?:\/\//i.test(filePath)) {
    console.log(`🖼️ Using external URL: ${filePath}`)
    return filePath
  }

  // Fix absolute server paths (e.g., /home/user/public_html/.../uploads/file.jpg)
  // Extract just the /uploads/filename part
  if (filePath.includes('/uploads/')) {
    const uploadsIndex = filePath.indexOf('/uploads/')
    filePath = filePath.substring(uploadsIndex)
    console.log(`🔧 Fixed absolute path to: ${filePath}`)
  }

  // Otherwise, construct local URL (for development/legacy files)
  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'

  // Safely remove trailing /api/v1 (with or without trailing slash)
  const backendBaseUrl = apiBaseUrl.replace(/\/api\/v1\/?$/, '')

  // Ensure the path always starts with a single slash
  const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`

  const url = `${backendBaseUrl}${normalizedPath}`
  console.log(`🖼️ Generated image URL: ${url}`)
  return url
}

const onProfileImageError = (event: Event) => {
  console.log('❌ Failed to load profile picture')
  const img = event.target as HTMLImageElement
  // Hide the image on error, will show initials instead
  img.style.display = 'none'
}

const onImageLoadStart = (key: string) => {
  console.log(`🔄 Starting to load image: ${key}`)
  imageLoadingStates.value[key as keyof typeof imageLoadingStates.value] = true
  imageErrorStates.value[key as keyof typeof imageErrorStates.value] = false
}

const onImageLoad = (key: string) => {
  console.log(`✅ Successfully loaded image: ${key}`)
  imageLoadingStates.value[key as keyof typeof imageLoadingStates.value] = false
  imageErrorStates.value[key as keyof typeof imageErrorStates.value] = false
}

const onImageError = (key: string) => {
  console.log(`❌ Failed to load image: ${key}`)
  imageLoadingStates.value[key as keyof typeof imageLoadingStates.value] = false
  imageErrorStates.value[key as keyof typeof imageErrorStates.value] = true
}

const retryImageLoad = (key: string) => {
  console.log(`🔄 Retrying image load: ${key}`)
  onImageLoadStart(key)
  // Force the image to reload by adding a timestamp parameter
  fetchEmployee()
}

const openImageModal = (src: string, title: string) => {
  imageModal.value = {
    show: true,
    src,
    title,
  }
}

const closeImageModal = () => {
  imageModal.value = {
    show: false,
    src: '',
    title: '',
  }
}

// Initialize component
onMounted(() => {
  fetchEmployee()
})
</script>

<style scoped>
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 0.3s ease-out;
}
</style>
