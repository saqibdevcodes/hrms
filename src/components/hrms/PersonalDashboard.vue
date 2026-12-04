<template>
  <div class="space-y-2 mx-auto">
    <div class="grid grid-cols-2 gap-2">
      <div
        class="relative overflow-hidden bg-white dark:bg-zinc-900/50 rounded-sm p-6 sm:p-3 border border-slate-200 dark:border-zinc-800/80 shadow-sm transition-all duration-300"
      >
        <!-- Subtle Decorative Background Glow -->
        <div
          class="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-blue-500/5 dark:bg-blue-500/10 rounded-sm blur-3xl pointer-events-none"
        ></div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
          <div>
            <h1
              class="text-2xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-2"
            >
              Good {{ getTimeOfDay() }}, {{ getCurrentUser().firstName }}
            </h1>
            <div
              class="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-500 dark:text-zinc-400"
            >
              <span
                class="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300"
              >
                {{ getCurrentUser().department }}
              </span>
              <span class="text-slate-300 dark:text-zinc-700">•</span>
              <span>{{ getCurrentUser().designation }}</span>
            </div>

            <!-- Metadata Badges -->
            <div
              class="flex flex-wrap items-center gap-1 mt-4 text-xs font-medium text-slate-400 dark:text-zinc-500"
            >
              <span
                class="flex items-center gap-2 bg-slate-50 dark:bg-zinc-800/40 px-3 py-1.5 rounded-sm border border-slate-100 dark:border-zinc-800/50"
              >
                <svg
                  class="w-4 h-4 text-slate-400 dark:text-zinc-500"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
                  ></path>
                </svg>
                ID:
                <span class="text-slate-700 dark:text-zinc-300 font-semibold">{{
                  getCurrentUser().employeeId
                }}</span>
              </span>
              <span
                class="flex items-center gap-2 bg-slate-50 dark:bg-zinc-800/40 px-3 py-1.5 rounded-sm border border-slate-100 dark:border-zinc-800/50"
              >
                <svg
                  class="w-4 h-4 text-slate-400 dark:text-zinc-500"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  ></path>
                </svg>
                <span class="text-slate-700 dark:text-zinc-300 font-semibold">{{
                  getCurrentDate()
                }}</span>
              </span>
            </div>
          </div>

          <!-- Live Status Module -->
          <div
            class="flex items-center self-start sm:self-center bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 px-4 py-2.5 rounded-md shadow-sm"
          >
            <div class="text-left">
              <div
                class="text-[10px] uppercase tracking-wider text-emerald-600/80 dark:text-emerald-400/60 font-bold"
              >
                System Status
              </div>
              <div class="flex items-center gap-2 mt-0.5">
                <span class="flex h-2 w-2 relative">
                  <span
                    class="animate-ping absolute inline-flex h-full w-full rounded-sm bg-emerald-400 opacity-75"
                  ></span>
                  <span class="relative inline-flex rounded-sm h-2 w-2 bg-emerald-500"></span>
                </span>
                <span class="text-sm font-bold text-emerald-700 dark:text-emerald-400"
                  >Active Duty</span
                >
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- =========================================================================
         QUICK STATS CARDS
         ========================================================================= -->
      <div
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-1"
      >
        <div
          v-for="card in quickStatsCards"
          :key="card.title"
          class="group bg-white dark:bg-zinc-900/50 rounded-sm p-3 border border-slate-200 dark:border-zinc-800/80 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between"
          :class="card.hoverBorderClass"
        >
          <div class="flex justify-between items-start">
            <div class="flex flex-row items-center space-x-2">
              <div
                class="w-10 h-10 rounded-md flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-300 shrink-0"
                :class="card.iconBgClass"
              >
                <svg
                  class="w-5 h-5"
                  :class="card.iconTextClass"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" :d="card.iconPath"></path>
                </svg>
              </div>
              <div>
                <p
                  class="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider"
                >
                  {{ card.title }}
                </p>
                <p
                  v-if="card.id !== 'leaves' && card.id !== 'attendance'"
                  class="text-xs font-medium text-slate-500 dark:text-zinc-400"
                >
                  {{ card.subtitle }}
                </p>
              </div>
            </div>
            <div class="flex flex-col items-end">
              <p class="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                {{ card.value }}
              </p>
              <p
                v-if="card.id === 'leaves' || card.id === 'attendance'"
                class="text-[11px] font-semibold text-slate-400 dark:text-zinc-500"
              >
                {{ card.subtitle }}
              </p>
            </div>
          </div>

          <!-- Further Categorized Leaves Breakdown (Annual, Sick, Casual) -->
          <div
            v-if="card.id === 'leaves'"
            class="mt-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-1 text-[11px]"
          >
            <div class="flex flex-wrap items-center gap-1.5">
              <span
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200/50"
                title="Annual Leaves Remaining"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                Annual: <strong>{{ leaveBalance?.annualLeaves ?? 21 }}</strong>
              </span>
              <span
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/50"
                title="Sick Leaves Remaining"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Sick: <strong>{{ leaveBalance?.sickLeaves ?? 10 }}</strong>
              </span>
              <span
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/50"
                title="Casual Leaves Remaining"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                Casual: <strong>{{ leaveBalance?.casualLeaves ?? 5 }}</strong>
              </span>
            </div>
            <router-link
              to="/leave-management"
              class="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
            >
              Details &rarr;
            </router-link>
          </div>

          <!-- Attendance Month Breakdown (Present, Late, Early Out) -->
          <div
            v-if="card.id === 'attendance'"
            class="mt-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-1 text-[11px]"
          >
            <div class="flex flex-wrap items-center gap-1.5">
              <span
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/50"
                title="Present Days this month"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                {{ dashboardStats?.month.present ?? 0 }} Present
              </span>
              <span
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/50"
                title="Late Arrivals this month (3 Free allowed)"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                {{ dashboardStats?.month.late ?? 0 }} Late
              </span>
              <span
                class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-bold bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 border border-orange-200/50"
                title="Early Outs this month (1 Free allowed)"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                {{ dashboardStats?.month.earlyOut ?? 0 }} Early Out
              </span>
            </div>
            <router-link
              to="/attendance"
              class="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
            >
              Logs &rarr;
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- =========================================================================
       ATTENDANCE POLICY PUNCTUALITY & DEDUCTION ALLOWANCES TRACKER
       ========================================================================= -->
    <div class="bg-white dark:bg-zinc-900/50 rounded-sm p-4 border border-slate-200 dark:border-zinc-800/80 shadow-sm">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-zinc-800/60 gap-2">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div>
            <h2 class="text-sm font-bold text-slate-800 dark:text-zinc-200">
              Personal Attendance Policy & Allowance Tracker ({{ currentMonthFullLabel }})
            </h2>
            <p class="text-xs text-slate-400 dark:text-zinc-500">
              Grace period (15 mins), 3 late comings free, 1 early out free, and deduction metrics
            </p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button
            @click="showPolicyModal = true"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200/60 dark:border-indigo-800/60 transition shadow-sm cursor-pointer"
            title="View official Attendance Policy, Shift Timings & Flowcharts"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
            <span>Attendance Policy &amp; Rules</span>
          </button>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            15-Min Grace Period Active
          </span>
          <router-link to="/attendance" class="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
            View All Punches &rarr;
          </router-link>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <!-- Metric 1: Monthly Late Allowance -->
        <div class="p-3 rounded-md border" :class="lateCardClass">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Late Arrivals ({{ monthlyAllowances?.late?.allowed ?? 3 }} Free)</span>
            <span class="px-2 py-0.5 rounded text-[11px] font-bold" :class="lateBadgeClass">
              {{ lateBadgeText }}
            </span>
          </div>
          <div class="flex items-baseline justify-between mt-2">
            <span class="text-2xl font-black text-slate-900 dark:text-white">
              {{ monthlyAllowances?.late?.used ?? 0 }} <span class="text-xs font-medium text-slate-400">/ {{ monthlyAllowances?.late?.allowed ?? 3 }} free</span>
            </span>
            <span class="text-xs font-semibold" :class="lateRemainingClass">
              {{ monthlyAllowances?.late?.remaining ?? 3 }} free left
            </span>
          </div>
          <div class="w-full bg-slate-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div class="h-full rounded-full transition-all duration-500" :class="lateBarClass" :style="{ width: `${Math.min(100, ((monthlyAllowances?.late?.used ?? 0) / (monthlyAllowances?.late?.allowed || 3)) * 100)}%` }"></div>
          </div>
          <p class="text-[11px] text-slate-400 dark:text-zinc-500 mt-2">
            {{ (monthlyAllowances?.late?.exceeded ?? 0) > 0 ? `⚠️ Exceeded: ${monthlyAllowances.late.exceeded} late arrivals beyond ${monthlyAllowances?.late?.allowed ?? 3}` : 'Threshold: up to 60m late after grace period' }}
          </p>
        </div>

        <!-- Metric 2: Monthly Early Out Allowance -->
        <div class="p-3 rounded-md border" :class="earlyOutCardClass">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Early Out ({{ monthlyAllowances?.earlyOut?.allowed ?? 1 }} Free)</span>
            <span class="px-2 py-0.5 rounded text-[11px] font-bold" :class="earlyOutBadgeClass">
              {{ earlyOutBadgeText }}
            </span>
          </div>
          <div class="flex items-baseline justify-between mt-2">
            <span class="text-2xl font-black text-slate-900 dark:text-white">
              {{ monthlyAllowances?.earlyOut?.used ?? 0 }} <span class="text-xs font-medium text-slate-400">/ {{ monthlyAllowances?.earlyOut?.allowed ?? 1 }} free</span>
            </span>
            <span class="text-xs font-semibold" :class="earlyOutRemainingClass">
              {{ monthlyAllowances?.earlyOut?.remaining ?? 1 }} free left
            </span>
          </div>
          <div class="w-full bg-slate-100 dark:bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div class="h-full rounded-full transition-all duration-500" :class="earlyOutBarClass" :style="{ width: `${Math.min(100, ((monthlyAllowances?.earlyOut?.used ?? 0) / (monthlyAllowances?.earlyOut?.allowed || 1)) * 100)}%` }"></div>
          </div>
          <p class="text-[11px] text-slate-400 dark:text-zinc-500 mt-2">
            {{ (monthlyAllowances?.earlyOut?.exceeded ?? 0) > 0 ? `⚠️ Exceeded: ${monthlyAllowances.earlyOut.exceeded} early out beyond ${monthlyAllowances?.earlyOut?.allowed ?? 1}` : 'Threshold: early departure within 60m' }}
          </p>
        </div>

        <!-- Metric 3: Deductions Due / Incurred -->
        <div class="p-3 rounded-md border bg-slate-50/50 dark:bg-zinc-800/30 border-slate-200 dark:border-zinc-800">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Leave Deductions</span>
            <span class="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
              Direct Leave Quota
            </span>
          </div>
          <div class="flex items-baseline justify-between mt-2">
            <span class="text-2xl font-black text-slate-900 dark:text-white">
              {{ totalDeductionsInDays }} <span class="text-xs font-medium text-slate-400">days</span>
            </span>
            <span class="text-xs font-bold text-slate-600 dark:text-zinc-300">
              {{ (monthlyAllowances?.late?.exceeded ?? 0) + (monthlyAllowances?.earlyOut?.exceeded ?? 0) }} violations
            </span>
          </div>
          <p class="text-[11px] text-slate-500 dark:text-zinc-400 mt-2">
            Directly deducted from actual leave quota per late arrival or half-day violation (no month-end batching).
          </p>
        </div>

        <!-- Metric 4: Today's Punch & Status -->
        <div class="p-3 rounded-md border bg-slate-50/50 dark:bg-zinc-800/30 border-slate-200 dark:border-zinc-800">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Today's Punch</span>
            <span class="px-2 py-0.5 rounded text-[11px] font-bold" :class="todayPunchBadgeClass">
              {{ todayPunchStatusLabel }}
            </span>
          </div>
          <div class="grid grid-cols-2 gap-2 mt-2">
            <div>
              <span class="text-[10px] text-slate-400 uppercase font-semibold">Time IN</span>
              <p class="text-sm font-bold text-slate-800 dark:text-zinc-200">
                {{ formatTime(dashboardStats?.today?.checkIn || null) }}
              </p>
            </div>
            <div>
              <span class="text-[10px] text-slate-400 uppercase font-semibold">Time OUT</span>
              <p class="text-sm font-bold text-slate-800 dark:text-zinc-200">
                {{ formatTime(dashboardStats?.today?.checkOut || null) }}
              </p>
            </div>
          </div>
          <p class="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
            Hours logged: <strong class="text-slate-700 dark:text-zinc-200">{{ dashboardStats?.today?.workingHours || '—' }}</strong>
          </p>
        </div>
      </div>

      <!-- Detailed Leave Balances Pill Row -->
      <div class="mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-bold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
            <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            Available Leaves Breakdown:
          </span>
          <span class="px-2.5 py-1 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 rounded font-semibold border border-blue-200/40">
            Annual: <strong>{{ leaveBalance?.annualLeaves ?? 21 }}</strong> / {{ leaveBalance?.leavePolicy?.annualLeaves ?? 21 }} left
          </span>
          <span class="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded font-semibold border border-emerald-200/40">
            Sick: <strong>{{ leaveBalance?.sickLeaves ?? 10 }}</strong> / {{ leaveBalance?.leavePolicy?.sickLeaves ?? 10 }} left
          </span>
          <span class="px-2.5 py-1 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 rounded font-semibold border border-amber-200/40">
            Casual: <strong>{{ leaveBalance?.casualLeaves ?? 5 }}</strong> / {{ leaveBalance?.leavePolicy?.casualLeaves ?? 5 }} left
          </span>
          <span class="px-2.5 py-1 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 rounded font-bold border border-purple-200/40">
            Total: <strong>{{ totalLeaveBalance }}</strong> Days Available
          </span>
        </div>
        <button @click="router.push('/leave-management')" class="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
          Request Leave &rarr;
        </button>
      </div>
    </div>

    <!-- =========================================================================
       LINE MANAGER TEAM SUPERVISION & APPROVALS (For Managers)
       ========================================================================= -->
    <div
      v-if="authStore.isManager || authStore.userRank === 'LINE_MANAGER' || (managerTeam && managerTeam.subordinates?.length > 0)"
      class="bg-white dark:bg-zinc-900/50 rounded-sm p-4 border border-slate-200 dark:border-zinc-800/80 shadow-sm space-y-4"
    >
      <!-- Section Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800/60 gap-2">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-md bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h2 class="text-base font-extrabold text-slate-900 dark:text-white">Line Manager Team Dashboard</h2>
              <span class="px-2 py-0.5 rounded text-[10px] font-extrabold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 uppercase">Supervisor Portal</span>
            </div>
            <p class="text-xs text-slate-400 dark:text-zinc-500">
              Live subordinate attendance, pending leave approvals, and regularisation reviews
            </p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="fetchManagerTeamData"
            :disabled="managerTeamLoading"
            class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-bold rounded-md transition-colors flex items-center gap-1.5"
          >
            <svg class="w-3.5 h-3.5" :class="{ 'animate-spin': managerTeamLoading }" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
            Refresh Team
          </button>
        </div>
      </div>

      <!-- Team Stats Cards Row -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <div class="bg-slate-50 dark:bg-zinc-800/40 p-2.5 rounded border border-slate-100 dark:border-zinc-800">
          <span class="text-[11px] font-bold text-slate-400 uppercase">Team Members</span>
          <p class="text-xl font-black text-slate-800 dark:text-white">{{ managerTeam?.teamStats?.totalMembers ?? 0 }}</p>
        </div>
        <div class="bg-emerald-50/60 dark:bg-emerald-950/20 p-2.5 rounded border border-emerald-100 dark:border-emerald-900/30">
          <span class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">Present Today</span>
          <p class="text-xl font-black text-emerald-700 dark:text-emerald-300">{{ managerTeam?.teamStats?.present ?? 0 }}</p>
        </div>
        <div class="bg-amber-50/60 dark:bg-amber-950/20 p-2.5 rounded border border-amber-100 dark:border-amber-900/30">
          <span class="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase">Late Today</span>
          <p class="text-xl font-black text-amber-700 dark:text-amber-300">{{ managerTeam?.teamStats?.late ?? 0 }}</p>
        </div>
        <div class="bg-rose-50/60 dark:bg-rose-950/20 p-2.5 rounded border border-rose-100 dark:border-rose-900/30">
          <span class="text-[11px] font-bold text-rose-600 dark:text-rose-400 uppercase">Absent Today</span>
          <p class="text-xl font-black text-rose-700 dark:text-rose-300">{{ managerTeam?.teamStats?.absent ?? 0 }}</p>
        </div>
        <div class="bg-sky-50/60 dark:bg-sky-950/20 p-2.5 rounded border border-sky-100 dark:border-sky-900/30">
          <span class="text-[11px] font-bold text-sky-600 dark:text-sky-400 uppercase">On Leave</span>
          <p class="text-xl font-black text-sky-700 dark:text-sky-300">{{ managerTeam?.teamStats?.onLeave ?? 0 }}</p>
        </div>
        <div class="bg-purple-50/60 dark:bg-purple-950/20 p-2.5 rounded border border-purple-100 dark:border-purple-900/30">
          <span class="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase">Pending Review</span>
          <p class="text-xl font-black text-purple-700 dark:text-purple-300">{{ managerTeam?.teamStats?.pendingApprovals ?? 0 }}</p>
        </div>
      </div>

      <!-- Two-column: Subordinate Attendance Table & Pending Approvals -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <!-- Subordinates Attendance Table -->
        <div class="lg:col-span-7 bg-slate-50/40 dark:bg-zinc-800/20 rounded-md border border-slate-200/80 dark:border-zinc-800 p-3 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                <span>Subordinates Live Attendance</span>
                <span class="text-[10px] text-slate-400 font-normal">({{ filteredSubordinates.length }} members)</span>
              </h3>
              <input
                v-model="teamSearchQuery"
                type="text"
                placeholder="Search team member..."
                class="px-2.5 py-1 text-xs rounded border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500 w-44"
              />
            </div>

            <!-- Table of subordinates -->
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="border-b border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-500 font-bold uppercase text-[10px]">
                    <th class="py-2 pr-2">Employee</th>
                    <th class="py-2 px-2">Designation</th>
                    <th class="py-2 px-2">Status</th>
                    <th class="py-2 px-2">Punch In</th>
                    <th class="py-2 pl-2">Punch Out</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-zinc-800/60 font-medium">
                  <tr v-if="filteredSubordinates.length === 0">
                    <td colspan="5" class="py-6 text-center text-slate-400 dark:text-zinc-500">
                      No subordinates found
                    </td>
                  </tr>
                  <tr v-for="sub in filteredSubordinates" :key="sub.id" class="hover:bg-white dark:hover:bg-zinc-800/40 transition-colors">
                    <td class="py-2 pr-2">
                      <div class="font-bold text-slate-800 dark:text-zinc-200">{{ sub.name }}</div>
                      <div class="text-[11px] text-slate-400 dark:text-zinc-500">{{ sub.employeeId }}</div>
                    </td>
                    <td class="py-2 px-2 text-slate-600 dark:text-zinc-400">
                      <div>{{ sub.position }}</div>
                      <div class="text-[10px] text-slate-400">{{ sub.department }}</div>
                    </td>
                    <td class="py-2 px-2">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold" :class="getTeamStatusBadgeClass(sub.status)">
                        {{ sub.status }}
                      </span>
                    </td>
                    <td class="py-2 px-2 text-slate-700 dark:text-zinc-300 font-mono text-[11px]">
                      {{ formatTime(sub.checkIn) }}
                    </td>
                    <td class="py-2 pl-2 text-slate-700 dark:text-zinc-300 font-mono text-[11px]">
                      {{ formatTime(sub.checkOut) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Pending Leave Approvals & Regularisations -->
        <div class="lg:col-span-5 space-y-3">
          <!-- Pending Leaves Card -->
          <div class="bg-slate-50/40 dark:bg-zinc-800/20 rounded-md border border-slate-200/80 dark:border-zinc-800 p-3">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                <span>Pending Team Leaves</span>
                <span class="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  {{ managerTeam?.pendingLeaves?.length ?? 0 }}
                </span>
              </h3>
            </div>

            <div v-if="!managerTeam?.pendingLeaves || managerTeam.pendingLeaves.length === 0" class="py-6 text-center text-slate-400 dark:text-zinc-500 text-xs border border-dashed border-slate-200 dark:border-zinc-800 rounded">
              No pending leave requests from team
            </div>

            <div v-else class="space-y-2 max-h-56 overflow-y-auto pr-1">
              <div
                v-for="leave in managerTeam.pendingLeaves"
                :key="leave.id"
                class="p-2.5 rounded bg-white dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800 text-xs space-y-1.5"
              >
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span class="font-bold text-slate-800 dark:text-zinc-200">
                      {{ leave.employee?.firstName }} {{ leave.employee?.lastName }}
                    </span>
                    <span class="text-[10px] text-slate-400 ml-1">({{ leave.employee?.employeeId }})</span>
                  </div>
                  <span class="px-1.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 rounded text-[10px] font-bold">
                    {{ formatLeaveType(leave.leaveType) }}
                  </span>
                </div>
                <div class="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center justify-between">
                  <span>{{ formatDateRange(leave.startDate, leave.endDate) }} ({{ leave.days }} {{ leave.days === 1 ? 'day' : 'days' }})</span>
                </div>
                <p v-if="leave.reason" class="text-[11px] text-slate-600 dark:text-zinc-400 line-clamp-1 italic bg-slate-50 dark:bg-zinc-800/40 p-1 rounded">
                  "{{ leave.reason }}"
                </p>
                <div class="flex items-center justify-end gap-1.5 pt-1">
                  <button
                    @click="handleApproveTeamLeave(leave.id)"
                    :disabled="actionProcessingId === leave.id"
                    class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-bold transition-colors disabled:opacity-50"
                  >
                    {{ actionProcessingId === leave.id ? '...' : '✓ Approve' }}
                  </button>
                  <button
                    @click="handleRejectTeamLeave(leave.id)"
                    :disabled="actionProcessingId === leave.id"
                    class="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[11px] font-bold transition-colors disabled:opacity-50"
                  >
                    {{ actionProcessingId === leave.id ? '...' : '✗ Reject' }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Pending Regularisations Card -->
          <div class="bg-slate-50/40 dark:bg-zinc-800/20 rounded-md border border-slate-200/80 dark:border-zinc-800 p-3">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                <span>Team Regularisation Requests</span>
                <span class="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
                  {{ managerTeam?.pendingRegularisations?.length ?? 0 }}
                </span>
              </h3>
            </div>

            <div v-if="!managerTeam?.pendingRegularisations || managerTeam.pendingRegularisations.length === 0" class="py-4 text-center text-slate-400 dark:text-zinc-500 text-xs border border-dashed border-slate-200 dark:border-zinc-800 rounded">
              No pending regularisation requests
            </div>

            <div v-else class="space-y-2 max-h-40 overflow-y-auto pr-1">
              <div
                v-for="reg in managerTeam.pendingRegularisations"
                :key="reg.id"
                class="p-2 rounded bg-white dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800 text-xs space-y-1"
              >
                <div class="flex items-center justify-between">
                  <span class="font-bold text-slate-800 dark:text-zinc-200">{{ reg.employee?.firstName }} {{ reg.employee?.lastName }}</span>
                  <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                    {{ reg.regularisationType || 'Technical Issue' }}
                  </span>
                </div>
                <p class="text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-1">
                  {{ reg.reason }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- =========================================================================
       ACTIONS & LEAVE MANAGEMENT GRID
       ========================================================================= -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-2">
      <!-- Quick Actions Module -->
      <div
        class="bg-white dark:bg-zinc-900/50 rounded-sm p-3 border border-slate-200 dark:border-zinc-800/80 shadow-sm flex flex-col justify-between"
      >
        <div>
          <h3
            class="text-base font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2"
          >
            <span>Quick Workspace Actions</span>
          </h3>

          <div class="space-y-2">
            <!-- Action: Request Leave -->
            <button
              @click="router.push('/leave-management')"
              class="w-full flex items-center justify-between p-1 bg-slate-50 hover:bg-blue-50/50 dark:bg-zinc-800/30 dark:hover:bg-blue-950/20 rounded-md border border-slate-200/60 dark:border-zinc-800 hover:border-blue-300 dark:hover:border-blue-900/50 transition-all duration-200 group text-left"
            >
              <div class="flex items-center gap-4">
                <div
                  class="w-10 h-10 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-md flex items-center justify-center font-semibold shadow-sm group-hover:scale-105 transition-transform"
                >
                  <svg
                    class="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"></path>
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-bold text-slate-800 dark:text-zinc-200">Request Leave</p>
                  <p class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    Submit a new dynamic time-off inquiry
                  </p>
                </div>
              </div>
              <svg
                class="w-5 h-5 text-slate-400 group-hover:translate-x-1.5 transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"></path>
              </svg>
            </button>

            <!-- Action: View Attendance -->
            <button
              @click="router.push('/attendance')"
              class="w-full flex items-center justify-between p-1 bg-slate-50 hover:bg-emerald-50/50 dark:bg-zinc-800/30 dark:hover:bg-emerald-950/20 rounded-md border border-slate-200/60 dark:border-zinc-800 hover:border-emerald-300 dark:hover:border-emerald-900/50 transition-all duration-200 group text-left"
            >
              <div class="flex items-center gap-4">
                <div
                  class="w-10 h-10 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-md flex items-center justify-center font-semibold shadow-sm group-hover:scale-105 transition-transform"
                >
                  <svg
                    class="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    ></path>
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-bold text-slate-800 dark:text-zinc-200">
                    View Attendance Records
                  </p>
                  <p class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    Audit shift consistency and timelines
                  </p>
                </div>
              </div>
              <svg
                class="w-5 h-5 text-slate-400 group-hover:translate-x-1.5 transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"></path>
              </svg>
            </button>

            <!-- Action: Profile Updates -->
            <button
              @click="router.push('/profile')"
              class="w-full flex items-center justify-between p-1 bg-slate-50 hover:bg-purple-50/50 dark:bg-zinc-800/30 dark:hover:bg-purple-950/20 rounded-md border border-slate-200/60 dark:border-zinc-800 hover:border-purple-300 dark:hover:border-purple-900/50 transition-all duration-200 group text-left"
            >
              <div class="flex items-center gap-4">
                <div
                  class="w-10 h-10 bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-md flex items-center justify-center font-semibold shadow-sm group-hover:scale-105 transition-transform"
                >
                  <svg
                    class="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    ></path>
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-bold text-slate-800 dark:text-zinc-200">
                    My Profile Management
                  </p>
                  <p class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    Refine and structure internal credentials
                  </p>
                </div>
              </div>
              <svg
                class="w-5 h-5 text-slate-400 group-hover:translate-x-1.5 transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"></path>
              </svg>
            </button>

            <!-- Action: Attendance Policy & Rules -->
            <button
              @click="showPolicyModal = true"
              class="w-full flex items-center justify-between p-1 bg-slate-50 hover:bg-indigo-50/50 dark:bg-zinc-800/30 dark:hover:bg-indigo-950/20 rounded-md border border-slate-200/60 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-900/50 transition-all duration-200 group text-left cursor-pointer"
            >
              <div class="flex items-center gap-4">
                <div
                  class="w-10 h-10 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-md flex items-center justify-center font-semibold shadow-sm group-hover:scale-105 transition-transform"
                >
                  <svg
                    class="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    ></path>
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-bold text-slate-800 dark:text-zinc-200">
                    Attendance Policy &amp; Rules
                  </p>
                  <p class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    15-min grace, shift timings &amp; SOP flowcharts
                  </p>
                </div>
              </div>
              <svg
                class="w-5 h-5 text-slate-400 group-hover:translate-x-1.5 transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Recent Leave Requests Module -->
      <div
        class="bg-white dark:bg-zinc-900/50 rounded-sm p-3 border border-slate-200 dark:border-zinc-800/80 shadow-sm flex flex-col justify-between"
      >
        <div>
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-base font-bold text-slate-900 dark:text-white">
              Recent Time-Off Proposals
            </h3>
            <button
              @click="router.push('/leave-management')"
              class="text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-sm"
            >
              Review All
            </button>
          </div>

          <div class="space-y-3.5">
            <!-- Loading State -->
            <div v-if="requestsLoading" class="space-y-3">
              <div
                v-for="i in 3"
                :key="i"
                class="animate-pulse flex gap-3 p-4 rounded-md border border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/20"
              >
                <div class="flex-1 space-y-2">
                  <div class="h-4 bg-slate-200 dark:bg-zinc-700 rounded w-1/3"></div>
                  <div class="h-3 bg-slate-200 dark:bg-zinc-700 rounded w-1/2"></div>
                </div>
                <div class="h-6 bg-slate-200 dark:bg-zinc-700 rounded w-16"></div>
              </div>
            </div>

            <!-- Empty State -->
            <div
              v-else-if="leaveRequests.length === 0"
              class="text-center py-10 border-2 border-dashed border-slate-100 dark:border-zinc-800/60 rounded-sm"
            >
              <div
                class="w-12 h-12 bg-slate-50 dark:bg-zinc-800/50 text-slate-400 dark:text-zinc-500 rounded-sm flex items-center justify-center mx-auto mb-3"
              >
                <svg
                  class="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  ></path>
                </svg>
              </div>
              <p class="text-sm font-medium text-slate-500 dark:text-zinc-400">
                No modern leaves or history listed
              </p>
            </div>

            <!-- Leave Requests List Content -->
            <div v-else class="space-y-3">
              <div
                v-for="request in leaveRequests.slice(0, 3)"
                :key="request.id"
                class="p-4 rounded-md border border-slate-200/60 dark:border-zinc-800 bg-slate-50/30 dark:bg-zinc-800/10 transition-all hover:shadow-sm"
                :class="getRequestCardClasses(request.status)"
              >
                <div class="flex items-start justify-between gap-4 mb-2">
                  <div class="min-w-0">
                    <p class="text-sm font-bold text-slate-800 dark:text-zinc-200 truncate">
                      {{ formatLeaveType(request.leaveType) }}
                    </p>
                    <p class="text-xs font-medium text-slate-400 dark:text-zinc-500 mt-0.5">
                      {{ formatDateRange(request.startDate, request.endDate) }} &bull;
                      <span class="text-slate-600 dark:text-zinc-400 font-semibold"
                        >{{ request.days }} {{ request.days === 1 ? 'day' : 'days' }}</span
                      >
                    </p>
                  </div>
                  <span
                    class="px-2.5 py-1 text-xs font-bold rounded-sm shadow-sm whitespace-nowrap tracking-wide"
                    :class="getStatusBadgeClasses(request.status)"
                  >
                    {{ formatStatus(request.status) }}
                  </span>
                </div>
                <p
                  class="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 bg-white dark:bg-zinc-900/40 p-2 rounded-sm border border-slate-100 dark:border-zinc-800/30 mt-2"
                >
                  {{ request.reason }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- =========================================================================
       RECENT REAL-TIME ACTIVITY LOG
       ========================================================================= -->
    <!-- =========================================================================
       RECENT REAL-TIME ACTIVITY LOG & MONTHLY ATTENDANCE BREAKDOWN
       ========================================================================= -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-2">
      <!-- Recent Activity Stream -->
      <div
        class="bg-white dark:bg-zinc-900/50 rounded-sm p-3 border border-slate-200 dark:border-zinc-800/80 shadow-sm"
      >
        <div class="flex items-center justify-between mb-6">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">
              Recent Activity Stream
            </h3>
            <p class="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">
              Real-time status metrics and structural logs
            </p>
          </div>
          <button
            @click="router.push('/notifications')"
            class="text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-sm"
          >
            View Logs
          </button>
        </div>

        <div class="space-y-3">
          <!-- Loading State -->
          <div v-if="notificationStore.loading" class="space-y-3">
            <div
              v-for="i in 3"
              :key="i"
              class="animate-pulse flex gap-4 p-4 rounded-md bg-slate-50 dark:bg-zinc-800/20"
            >
              <div class="w-9 h-9 bg-slate-200 dark:bg-zinc-700 rounded-sm"></div>
              <div class="flex-1 space-y-2">
                <div class="h-4 bg-slate-200 dark:bg-zinc-700 rounded w-1/4"></div>
                <div class="h-3 bg-slate-200 dark:bg-zinc-700 rounded w-3/4"></div>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div
            v-else-if="notificationStore.recentNotifications.length === 0"
            class="text-center py-10 border-2 border-dashed border-slate-100 dark:border-zinc-800/60 rounded-sm"
          >
            <div
              class="w-12 h-12 bg-slate-50 dark:bg-zinc-800/50 text-slate-400 dark:text-zinc-500 rounded-sm flex items-center justify-center mx-auto mb-3"
            >
              <svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                ></path>
              </svg>
            </div>
            <p class="text-sm font-medium text-slate-500 dark:text-zinc-400">
              Your visual stream is currently up-to-date
            </p>
          </div>

          <!-- Notifications List Content -->
          <div
            v-else
            class="divide-y divide-slate-100 dark:divide-zinc-800/60 bg-slate-50/30 dark:bg-zinc-800/10 rounded-md border border-slate-200/60 dark:border-zinc-800/80 overflow-hidden"
          >
            <div
              v-for="notification in notificationStore.recentNotifications.slice(0, 4)"
              :key="notification.id"
              @click="handleNotificationClick(notification)"
              class="flex items-start gap-4 p-4 cursor-pointer transition-all hover:bg-white dark:hover:bg-zinc-800/40 relative group"
              :class="!notification.isRead ? 'bg-blue-50/30 dark:bg-blue-950/10' : ''"
            >
              <!-- Unread Dot Indicator Layout -->
              <div
                v-if="!notification.isRead"
                class="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500"
              ></div>

              <div
                class="w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0 shadow-sm font-bold text-base"
                :class="getNotificationIconBg(notification.type)"
              >
                <span class="text-white">{{
                  notificationStore.getNotificationIcon(notification.type)
                }}</span>
              </div>

              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between gap-4 mb-0.5">
                  <p
                    class="text-sm font-bold text-slate-800 dark:text-zinc-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate"
                  >
                    {{ notification.title }}
                  </p>
                  <span
                    class="text-[11px] font-medium text-slate-400 dark:text-zinc-500 whitespace-nowrap"
                  >
                    {{ notificationStore.formatTimeAgo(notification.createdAt) }}
                  </span>
                </div>
                <p class="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                  {{ notification.message }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Monthly Attendance Summary Card -->
      <div
        class="bg-white dark:bg-zinc-900/50 rounded-sm p-3 border border-slate-200 dark:border-zinc-800/80 shadow-sm flex flex-col justify-between"
      >
        <div>
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="text-base font-bold text-slate-900 dark:text-white">
                Monthly Attendance Breakdown
              </h3>
              <p class="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">
                Summary for {{ currentMonthFullLabel }} &bull; Shift: {{ dashboardStats?.shift?.name || 'Standard Shift' }}
              </p>
            </div>
            <button
              @click="router.push('/attendance')"
              class="text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-sm"
            >
              Detailed Records &rarr;
            </button>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div
              v-for="stat in monthStatCards"
              :key="stat.label"
              class="p-2.5 rounded border border-slate-100 dark:border-zinc-800"
              :class="stat.bgClass"
            >
              <span class="text-[10px] font-bold uppercase" :class="stat.labelClass">{{ stat.label }}</span>
              <p class="text-lg font-black mt-1" :class="stat.valueClass">{{ stat.value }}</p>
            </div>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/60 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
          <span>Shift Hours: <strong>{{ formatShiftTime(dashboardStats?.shift?.startTime || null) }} - {{ formatShiftTime(dashboardStats?.shift?.endTime || null) }}</strong></span>
          <span>Break: <strong>{{ dashboardStats?.shift?.breakTime || 60 }} mins</strong></span>
        </div>
      </div>
    </div>
  </div>

  <!-- Iris Communications Attendance Policy Modal -->
  <AttendancePolicyModal v-if="showPolicyModal" @close="showPolicyModal = false" />
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AttendancePolicyModal from './AttendancePolicyModal.vue'
import { useAuthStore } from '../../stores/authStore'
import { useNotificationStore } from '../../stores/notificationStore'
import { EmployeeService } from '../../services/employeeService'
import zktecoService, { type EmployeeDashboardStats } from '../../services/zktecoService'
import type {
  EmployeeLeave,
  LeaveRequest,
  LeaveType,
  RequestStatus,
} from '../../services/employeeService'
import type { Notification } from '../../stores/notificationStore'
import { useDashboardStore } from '@/stores/dashboardStore'
import api from '@/utils/axios'

const authStore = useAuthStore()
const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive data
const leaveLoading = ref(true)
const leaveBalance = ref<EmployeeLeave | null>(null)
const leaveRequests = ref<LeaveRequest[]>([])
const requestsLoading = ref(true)
const dashboardLoading = ref(true)
const dashboardStats = ref<EmployeeDashboardStats | null>(null)
const selectedDate = ref(new Date().toISOString().split('T')[0])
const maxSelectableDate = new Date().toISOString().split('T')[0]

// Monthly Policy Allowances & Deductions
const showPolicyModal = ref(false)
const allowancesLoading = ref(true)
const monthlyAllowances = ref<any>(null)

// Manager Team Overview
const managerTeamLoading = ref(false)
const managerTeam = ref<any>(null)
const teamSearchQuery = ref('')
const actionProcessingId = ref<string | null>(null)

// Computed properties
const totalLeaveBalance = computed(() => {
  if (!leaveBalance.value) return 0
  return (
    leaveBalance.value.annualLeaves +
    leaveBalance.value.sickLeaves +
    leaveBalance.value.casualLeaves
  )
})

const pendingRequestsCount = computed(() => {
  return (
    dashboardStats.value?.leaves.pendingRequests ??
    leaveRequests.value.filter((req) => req.status === 'PENDING').length
  )
})

const currentMonthLabel = computed(() => {
  return new Date().toLocaleDateString('en-US', { month: 'short' })
})

const currentMonthFullLabel = computed(() => {
  return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
})

const monthStatCards = computed(() => {
  const month = dashboardStats.value?.month
  if (!month) return []

  return [
    {
      label: 'Present',
      value: month.present,
      bgClass: 'bg-emerald-50/50 dark:bg-emerald-950/20',
      labelClass: 'text-emerald-600 dark:text-emerald-400',
      valueClass: 'text-emerald-700 dark:text-emerald-300',
    },
    {
      label: 'Late Arrivals',
      value: month.late,
      bgClass: 'bg-amber-50/50 dark:bg-amber-950/20',
      labelClass: 'text-amber-600 dark:text-amber-400',
      valueClass: 'text-amber-700 dark:text-amber-300',
    },
    {
      label: 'Absents',
      value: month.absent,
      bgClass: 'bg-rose-50/50 dark:bg-rose-950/20',
      labelClass: 'text-rose-600 dark:text-rose-400',
      valueClass: 'text-rose-700 dark:text-rose-300',
    },
    {
      label: 'Early Outs',
      value: month.earlyOut,
      bgClass: 'bg-orange-50/50 dark:bg-orange-950/20',
      labelClass: 'text-orange-600 dark:text-orange-400',
      valueClass: 'text-orange-700 dark:text-orange-300',
    },
    {
      label: 'Missing Reasons',
      value: month.missingReasons,
      bgClass: 'bg-purple-50/50 dark:bg-purple-950/20',
      labelClass: 'text-purple-600 dark:text-purple-400',
      valueClass: 'text-purple-700 dark:text-purple-300',
    },
    {
      label: 'Half Days',
      value: month.halfDay,
      bgClass: 'bg-sky-50/50 dark:bg-sky-950/20',
      labelClass: 'text-sky-600 dark:text-sky-400',
      valueClass: 'text-sky-700 dark:text-sky-300',
    },
    {
      label: 'Hours Logged',
      value: month.hoursLogged,
      bgClass: 'bg-blue-50/50 dark:bg-blue-950/20',
      labelClass: 'text-blue-600 dark:text-blue-400',
      valueClass: 'text-blue-700 dark:text-blue-300',
    },
    {
      label: 'Pending Leaves',
      value: dashboardStats.value?.leaves.pendingRequests ?? 0,
      bgClass: 'bg-indigo-50/50 dark:bg-indigo-950/20',
      labelClass: 'text-indigo-600 dark:text-indigo-400',
      valueClass: 'text-indigo-700 dark:text-indigo-300',
    },
  ]
})

const quickStatsCards = computed(() => [
  {
    id: 'leaves',
    title: 'Available Leave',
    value: leaveLoading.value
      ? '...'
      : leaveBalance.value
        ? `${totalLeaveBalance.value} Days`
        : 'N/A',
    subtitle: leaveBalance.value ? 'Total Available' : 'Not Initialized',
    hoverBorderClass: 'hover:border-green-300 dark:hover:border-green-700',
    iconBgClass: 'bg-green-50 dark:bg-green-900/20',
    iconTextClass: 'text-green-600 dark:text-green-400',
    iconPath:
      'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  },
  {
    id: 'attendance',
    title: 'Attendance',
    value: dashboardLoading.value ? '...' : `${dashboardStats.value?.month.present ?? 0} Present`,
    subtitle: `${currentMonthLabel.value} Attendance Record`,
    hoverBorderClass: 'hover:border-blue-300 dark:hover:border-blue-700',
    iconBgClass: 'bg-blue-50 dark:bg-blue-900/20',
    iconTextClass: 'text-blue-600 dark:text-blue-400',
    iconPath: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  {
    id: 'hours',
    title: 'Hours Logged',
    value: dashboardLoading.value ? '...' : String(dashboardStats.value?.month.hoursLogged ?? 0),
    subtitle: `${currentMonthLabel.value} hours`,
    hoverBorderClass: 'hover:border-purple-300 dark:hover:border-purple-700',
    iconBgClass: 'bg-purple-50 dark:bg-purple-900/20',
    iconTextClass: 'text-purple-600 dark:text-purple-400',
    iconPath: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  {
    id: 'pending',
    title: 'Pending',
    value: String(pendingRequestsCount.value),
    subtitle: 'requests',
    hoverBorderClass: 'hover:border-orange-300 dark:hover:border-orange-700',
    iconBgClass: 'bg-orange-50 dark:bg-orange-900/20',
    iconTextClass: 'text-orange-600 dark:text-orange-400',
    iconPath:
      'M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
  },
])

// Monthly Allowances Computeds
const totalDeductionsInDays = computed(() => {
  const lateExceeded = monthlyAllowances.value?.late?.exceeded ?? 0
  const earlyOutExceeded = monthlyAllowances.value?.earlyOut?.exceeded ?? 0
  return ((lateExceeded + earlyOutExceeded) * 0.5).toFixed(1)
})

const lateCardClass = computed(() => {
  const allowed = monthlyAllowances.value?.late?.allowed ?? 3
  const exceeded = monthlyAllowances.value?.late?.exceeded ?? 0
  const used = monthlyAllowances.value?.late?.used ?? 0
  if (exceeded > 0) return 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40'
  if (used >= allowed) return 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40'
  return 'bg-emerald-50/40 dark:bg-emerald-950/10 border-emerald-200/50 dark:border-emerald-900/30'
})

const lateBadgeClass = computed(() => {
  const allowed = monthlyAllowances.value?.late?.allowed ?? 3
  const exceeded = monthlyAllowances.value?.late?.exceeded ?? 0
  const used = monthlyAllowances.value?.late?.used ?? 0
  if (exceeded > 0) return 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
  if (used >= allowed) return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
  return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
})

const lateBadgeText = computed(() => {
  const allowed = monthlyAllowances.value?.late?.allowed ?? 3
  const exceeded = monthlyAllowances.value?.late?.exceeded ?? 0
  const used = monthlyAllowances.value?.late?.used ?? 0
  if (exceeded > 0) return `${exceeded} Exceeded`
  if (used >= allowed) return 'Limit Reached'
  return 'Safe'
})

const lateRemainingClass = computed(() => {
  const rem = monthlyAllowances.value?.late?.remaining ?? 3
  if (rem === 0) return 'text-rose-600 dark:text-rose-400'
  if (rem === 1) return 'text-amber-600 dark:text-amber-400'
  return 'text-emerald-600 dark:text-emerald-400'
})

const lateBarClass = computed(() => {
  const allowed = monthlyAllowances.value?.late?.allowed ?? 3
  const exceeded = monthlyAllowances.value?.late?.exceeded ?? 0
  const used = monthlyAllowances.value?.late?.used ?? 0
  if (exceeded > 0) return 'bg-rose-500'
  if (used >= allowed) return 'bg-amber-500'
  return 'bg-emerald-500'
})

const earlyOutCardClass = computed(() => {
  const allowed = monthlyAllowances.value?.earlyOut?.allowed ?? 1
  const exceeded = monthlyAllowances.value?.earlyOut?.exceeded ?? 0
  const used = monthlyAllowances.value?.earlyOut?.used ?? 0
  if (exceeded > 0) return 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40'
  if (used >= allowed) return 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40'
  return 'bg-emerald-50/40 dark:bg-emerald-950/10 border-emerald-200/50 dark:border-emerald-900/30'
})

const earlyOutBadgeClass = computed(() => {
  const allowed = monthlyAllowances.value?.earlyOut?.allowed ?? 1
  const exceeded = monthlyAllowances.value?.earlyOut?.exceeded ?? 0
  const used = monthlyAllowances.value?.earlyOut?.used ?? 0
  if (exceeded > 0) return 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
  if (used >= allowed) return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
  return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
})

const earlyOutBadgeText = computed(() => {
  const allowed = monthlyAllowances.value?.earlyOut?.allowed ?? 1
  const exceeded = monthlyAllowances.value?.earlyOut?.exceeded ?? 0
  const used = monthlyAllowances.value?.earlyOut?.used ?? 0
  if (exceeded > 0) return `${exceeded} Exceeded`
  if (used >= allowed) return 'Limit Reached'
  return 'Safe'
})

const earlyOutRemainingClass = computed(() => {
  const rem = monthlyAllowances.value?.earlyOut?.remaining ?? 1
  return rem === 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
})

const earlyOutBarClass = computed(() => {
  const allowed = monthlyAllowances.value?.earlyOut?.allowed ?? 1
  const exceeded = monthlyAllowances.value?.earlyOut?.exceeded ?? 0
  const used = monthlyAllowances.value?.earlyOut?.used ?? 0
  if (exceeded > 0) return 'bg-rose-500'
  if (used >= allowed) return 'bg-amber-500'
  return 'bg-emerald-500'
})

const todayPunchStatusLabel = computed(() => {
  const today = dashboardStats.value?.today
  if (!today?.checkIn) return 'Not Checked In'
  if (today.status === 'LATE') return 'Late Arrival'
  if (today.status === 'PRESENT') return 'On Time'
  if (today.status === 'HALF_DAY') return 'Half Day'
  return today.status || 'Checked In'
})

const todayPunchBadgeClass = computed(() => {
  const today = dashboardStats.value?.today
  if (!today?.checkIn) return 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
  if (today.status === 'LATE') return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
  if (today.status === 'PRESENT') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
  return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
})

const filteredSubordinates = computed(() => {
  const subs = managerTeam.value?.subordinates || []
  if (!teamSearchQuery.value.trim()) return subs
  const q = teamSearchQuery.value.toLowerCase()
  return subs.filter((s: any) =>
    s.name?.toLowerCase().includes(q) ||
    s.employeeId?.toLowerCase().includes(q) ||
    s.department?.toLowerCase().includes(q) ||
    s.position?.toLowerCase().includes(q)
  )
})

const getTeamStatusBadgeClass = (status: string) => {
  const s = String(status || '').toUpperCase()
  if (s === 'PRESENT') return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
  if (s === 'LATE') return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
  if (s === 'ON_LEAVE') return 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300'
  return 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
}

const fetchMonthlyAllowances = async () => {
  try {
    allowancesLoading.value = true
    monthlyAllowances.value = await zktecoService.getMonthlyAllowances('me')
  } catch (err) {
    console.error('Error fetching monthly allowances:', err)
  } finally {
    allowancesLoading.value = false
  }
}

const fetchManagerTeamData = async () => {
  try {
    managerTeamLoading.value = true
    managerTeam.value = await zktecoService.getManagerTeamOverview()
  } catch (err) {
    console.error('Error fetching manager team data:', err)
  } finally {
    managerTeamLoading.value = false
  }
}

const handleApproveTeamLeave = async (leaveId: string) => {
  try {
    actionProcessingId.value = leaveId
    await api.post(`/leave-requests/${leaveId}/approve`, { comments: 'Approved by Line Manager' })
    await fetchManagerTeamData()
  } catch (err) {
    console.error('Error approving team leave:', err)
  } finally {
    actionProcessingId.value = null
  }
}

const handleRejectTeamLeave = async (leaveId: string) => {
  try {
    actionProcessingId.value = leaveId
    await api.post(`/leave-requests/${leaveId}/reject`, { comments: 'Rejected by Line Manager' })
    await fetchManagerTeamData()
  } catch (err) {
    console.error('Error rejecting team leave:', err)
  } finally {
    actionProcessingId.value = null
  }
}

const getCurrentUser = () => {
  if (authStore.currentUser) {
    return {
      firstName: authStore.currentUser.firstName,
      lastName: authStore.currentUser.lastName,
      designation:
        authStore.currentUser?.employee?.designation ||
        authStore.currentUser?.employee?.position ||
        'Employee',
      department:
        authStore.currentUser?.employee?.department ||
        authStore.currentUser?.employee?.department ||
        'General',
      employeeId: authStore.currentUser?.employee?.employeeId || 'N/A',
    }
  }

  return {
    firstName: 'John',
    lastName: 'Doe',
    designation: 'Software Engineer',
    department: 'Engineering',
    employeeId: 'EMP001',
  }
}

const getTimeOfDay = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}

const getCurrentDate = () => {
  const today = new Date()
  return today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

// Utility functions
const formatLeaveType = (leaveType: LeaveType): string => {
  const typeMap = {
    ANNUAL: 'Annual Leave',
    SICK: 'Sick Leave',
    CASUAL: 'Casual Leave',
  }
  return typeMap[leaveType] || leaveType
}

const formatDateRange = (startDate: string, endDate: string): string => {
  const start = new Date(startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const end = new Date(endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return start === end ? start : `${start} - ${end}`
}

const formatStatus = (status: RequestStatus): string => {
  return status.charAt(0) + status.slice(1).toLowerCase()
}

const formatTime = (value: string | null): string => {
  if (!value) return '—'
  // The attendance DATETIME values are already stored as Pakistan local wall-clock times,
  // but formatted with UTC 'Z'. Stripping 'Z' allows parsing as local time without another +5 hour shift.
  const localTimeString = typeof value === 'string' ? value.replace(/Z$/i, '') : value
  const date = new Date(localTimeString)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

const formatShiftTime = (value: string | null): string => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

const formatDisplayDate = (value: string): string => {
  return new Date(value).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const formatAttendanceStatus = (status: string): string => {
  const s = String(status || '').toUpperCase()
  const labels: Record<string, string> = {
    PRESENT: 'On Time',
    ABSENT: 'Absent',
    LATE: 'Late',
    EARLY_OUT: 'Early Out',
    HALF_DAY: 'Half Day Leave',
    HALF_DAY_LEAVE: 'Half Day Leave',
    FULL_DAY_LEAVE: 'Leave',
    ON_TIME_ARRIVAL: 'On Time',
    ON_TIME_LEAVE: 'On Time',
    WORK_FROM_HOME: 'Work From Home',
    WFH: 'Work From Home',
    NO_RECORD: 'No Record Yet',
  }
  return labels[s] || status.replace(/_/g, ' ')
}

const getAttendanceStatusClasses = (status: string): string => {
  const classes: Record<string, string> = {
    PRESENT: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    ABSENT: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
    LATE: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    EARLY_OUT: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    HALF_DAY: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400',
    NO_RECORD: 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400',
  }
  return classes[status] || classes.NO_RECORD
}

const getCheckStatusTextClass = (status: string): string => {
  const classes: Record<string, string> = {
    LATE: 'text-amber-600 dark:text-amber-400',
    EARLY_OUT: 'text-orange-600 dark:text-orange-400',
    ON_TIME_ARRIVAL: 'text-emerald-600 dark:text-emerald-400',
    ON_TIME_LEAVE: 'text-emerald-600 dark:text-emerald-400',
    ABSENT: 'text-rose-600 dark:text-rose-400',
    NO_RECORD: 'text-slate-500 dark:text-zinc-400',
  }
  return classes[status] || 'text-slate-700 dark:text-zinc-300'
}

const getStatusBadgeClasses = (status: RequestStatus): string => {
  const statusClasses = {
    PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    APPROVED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    REJECTED: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
    CANCELLED: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
  }
  return statusClasses[status] || statusClasses.PENDING
}

const getRequestCardClasses = (status: RequestStatus): string => {
  const statusClasses = {
    PENDING: 'bg-amber-50/50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-900/20',
    APPROVED:
      'bg-emerald-50/50 border-emerald-200 dark:bg-emerald-900/10 dark:border-emerald-900/20',
    REJECTED: 'bg-rose-50/50 border-rose-200 dark:bg-rose-900/10 dark:border-rose-900/20',
    CANCELLED: 'bg-gray-50 border-gray-200 dark:bg-gray-900/10 dark:border-gray-800',
  }
  return statusClasses[status] || statusClasses.PENDING
}

// Methods
const fetchLeaveBalance = async () => {
  try {
    leaveLoading.value = true
    const balance = await EmployeeService.getMyLeaveBalance()
    leaveBalance.value = balance
  } catch (error: unknown) {
    console.error('Error fetching leave balance:', error)
    // If 404, it means leave balance hasn't been initialized yet
    if ((error as { response?: { status?: number } })?.response?.status === 404) {
      console.log('Leave balance not found for user - needs to be initialized by HR')
    }
    leaveBalance.value = null
  } finally {
    leaveLoading.value = false
  }
}

const fetchLeaveRequests = async () => {
  try {
    requestsLoading.value = true
    const response = await EmployeeService.getLeaveRequests({
      limit: 3, // Only show recent 3 requests
      sortBy: 'createdAt',
      sortOrder: 'desc',
    })
    leaveRequests.value = response.leaveRequests || []
  } catch (error: unknown) {
    console.error('Error fetching leave requests:', error)
    if ((error as { response?: { status?: number } })?.response?.status === 404) {
      console.log('No leave requests found')
    }
    leaveRequests.value = []
  } finally {
    requestsLoading.value = false
  }
}

const fetchDashboardStats = async () => {
  try {
    dashboardLoading.value = true
    dashboardStats.value = await zktecoService.getEmployeeDashboardStats({
      date: selectedDate.value,
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    dashboardStats.value = null
  } finally {
    dashboardLoading.value = false
  }
}

// Notification methods
const handleNotificationClick = async (notification: Notification) => {
  if (!notification.isRead) {
    await notificationStore.markAsRead(notification.id)
  }

  // Handle navigation based on notification type
  switch (notification.type) {
    case 'LEAVE_REQUEST_SUBMITTED':
    case 'LEAVE_REQUEST_APPROVED':
    case 'LEAVE_REQUEST_REJECTED':
      router.push('/leave-management')
      break
    case 'PAYROLL_PROCESSED':
      router.push('/payroll')
      break
    case 'PERFORMANCE_REVIEW_DUE':
      router.push('/performance')
      break
    case 'PDR_CREATION':
    case 'PDR_SUBMISSION':
    case 'PDR_REVIEW':
    case 'PDR_APPROVAL':
    case 'PDR_REJECTED':
      router.push('/employee-pdrs')
      break
    case 'TICKET_CREATED':
    case 'TICKET_ASSIGNED':
    case 'TICKET_UPDATED':
    case 'TICKET_COMMENT':
    case 'TICKET_RESOLVED':
    case 'TICKET_SLA_BREACHED':
      router.push({ path: '/tickets', query: notification.data?.ticketId ? { ticket: notification.data.ticketId } : {} })
      break
    default:
      // Stay on dashboard for other types
      break
  }
}

const getNotificationIconBg = (type: Notification['type']) => {
  const colorMap: Record<Notification['type'], string> = {
    LEAVE_REQUEST_SUBMITTED: 'bg-blue-500',
    LEAVE_REQUEST_APPROVED: 'bg-emerald-500',
    LEAVE_REQUEST_REJECTED: 'bg-rose-500',
    PAYROLL_PROCESSED: 'bg-teal-500',
    PERFORMANCE_REVIEW_DUE: 'bg-orange-500',
    ATTENDANCE_REMINDER: 'bg-amber-500',
    SYSTEM_ANNOUNCEMENT: 'bg-purple-500',
    BIRTHDAY_REMINDER: 'bg-pink-500',
    WORK_ANNIVERSARY: 'bg-indigo-500',
    DOCUMENT_EXPIRY: 'bg-gray-500',
    TASK_ASSIGNED: 'bg-cyan-500',
    MEETING_SCHEDULED: 'bg-violet-500',
    PDR_CREATION: 'bg-violet-500',
    PDR_SUBMISSION: 'bg-violet-500',
    PDR_REVIEW: 'bg-violet-500',
    PDR_APPROVAL: 'bg-violet-500',
    PDR_REJECTED: 'bg-violet-500',
    TICKET_CREATED: 'bg-blue-500',
    TICKET_ASSIGNED: 'bg-indigo-500',
    TICKET_UPDATED: 'bg-sky-500',
    TICKET_COMMENT: 'bg-cyan-500',
    TICKET_RESOLVED: 'bg-emerald-500',
    TICKET_SLA_BREACHED: 'bg-red-500',
  }
  return colorMap[type] || 'bg-gray-500'
}

// Lifecycle
onMounted(() => {
  fetchLeaveBalance()
  fetchLeaveRequests()
  fetchDashboardStats()
  fetchMonthlyAllowances()
  if (authStore.isManager || authStore.userRank === 'LINE_MANAGER') {
    fetchManagerTeamData()
  }
  useDashboardStore().fetchEmployeeStatus() // Fetch system status for dashboard header
})
</script>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
