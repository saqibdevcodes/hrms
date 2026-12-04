<template>
  <SuperAdminLayout v-if="authStore.isSuperAdmin">
    <div class="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 animate-fade-in space-y-6">
      <!-- Header Banner Card -->
      <div
        class="rounded-xl border border-slate-200 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-xl dark:border-slate-800"
      >
        <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span
                class="inline-flex items-center rounded-md bg-indigo-500/20 px-2.5 py-1 text-xs font-semibold text-indigo-300 ring-1 ring-inset ring-indigo-500/30"
              >
                HRMS Policy Engine
              </span>
              <span
                class="inline-flex items-center rounded-md bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-500/30"
              >
                Active Policy
              </span>
            </div>
            <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Attendance Policy, Timings & Grace Period Settings
            </h1>
            <p class="text-xs sm:text-sm text-slate-300 max-w-2xl">
              Configure Iris Communications attendance rules: 15-minute grace period, department-wise shift timings, monthly late/early allowances, missing punch penalties, and technical regularisation workflows.
            </p>
          </div>

          <!-- Consolidated Actions -->
          <div class="flex flex-wrap items-center gap-2.5">
            <a
              href="/attendance-policy-flowcharts.html?print=true"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-500/30 transition shadow-sm hover:shadow"
            >
              <Printer class="w-3.5 h-3.5 text-indigo-300" />
              <span>Print / Save PDF</span>
            </a>

            <a
              href="/guides/index.html"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition shadow-sm hover:shadow"
            >
              <ExternalLink class="w-3.5 h-3.5" />
              <span>HR Guides &amp; Flowcharts</span>
            </a>

            <a
              href="/attendance-policy-flowcharts.html"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm hover:shadow"
            >
              <ExternalLink class="w-3.5 h-3.5" />
              <span>Attendance SOP</span>
            </a>

            <button
              v-if="canEdit"
              @click="handleRestoreDefaults"
              :disabled="policyStore.isSaving"
              type="button"
              class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition shadow-sm hover:shadow"
            >
              <RotateCcw class="w-3.5 h-3.5 text-slate-400" />
              <span>Restore Defaults</span>
            </button>

            <button
              v-if="canEdit"
              @click="handleSavePolicy"
              :disabled="policyStore.isSaving"
              type="button"
              class="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition shadow-md hover:shadow-indigo-500/25 disabled:opacity-50"
            >
              <Save class="w-3.5 h-3.5" />
              <span>{{ policyStore.isSaving ? 'Saving...' : 'Save All Settings' }}</span>
            </button>
          </div>
        </div>

        <!-- Scope & Purpose Notification Bar -->
        <div class="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div class="flex items-center gap-2">
            <ShieldCheck class="w-4 h-4 text-emerald-400 shrink-0" />
            <span class="text-slate-300"><strong class="text-white">Scope:</strong> All Iris Communications Employees</span>
          </div>
          <div class="flex items-center gap-2">
            <Clock class="w-4 h-4 text-amber-400 shrink-0" />
            <span class="text-slate-300"><strong class="text-white">Grace:</strong> {{ form.gracePeriodMinutes }} Minutes Reporting Window</span>
          </div>
          <div class="flex items-center gap-2">
            <Calendar class="w-4 h-4 text-indigo-400 shrink-0" />
            <span class="text-slate-300"><strong class="text-white">Allowances:</strong> 3 Late & 1 Early / Month</span>
          </div>
          <div class="flex items-center gap-2">
            <Mail class="w-4 h-4 text-blue-400 shrink-0" />
            <span class="text-slate-300"><strong class="text-white">Regularisation:</strong> Next Working Day Deadline</span>
          </div>
        </div>
      </div>

      <!-- Read-Only / Policy Overview Banner for Employees -->
      <div
        v-if="!canEdit"
        class="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 text-xs text-blue-900 dark:border-blue-900/60 dark:from-slate-900 dark:to-blue-950/40 dark:text-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
      >
        <div class="flex items-center gap-2.5">
          <Info class="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <span>
            <strong>Employee View Mode:</strong> You are viewing the official Iris Communications attendance policy, shift timings, and visual SOPs. Policy adjustments are managed by HR &amp; Administration.
          </span>
        </div>
        <button
          @click="activeTab = 'flowcharts'"
          type="button"
          class="font-bold underline text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 shrink-0 self-start sm:self-auto cursor-pointer"
        >
          View &amp; Download Flowcharts &rarr;
        </button>
      </div>

      <!-- Navigation Tabs (Clean Responsive Pills - All 6 Tabs Always Visible) -->
      <div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 shadow-sm">
        <div class="flex flex-wrap items-center gap-2" aria-label="Tabs">
          <button
            v-for="tab in visibleTabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="[
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-md font-bold ring-2 ring-indigo-400/50'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold',
              'px-3.5 py-2 rounded-lg text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer'
            ]"
          >
            <component :is="tab.icon" class="w-4 h-4 shrink-0" />
            <span>{{ tab.name }}</span>
            <span
              :class="[
                activeTab === tab.id
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300',
                'ml-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold'
              ]"
            >
              {{ tab.badge }}
            </span>
          </button>
        </div>
      </div>

      <!-- TAB 0: Official Attendance Policy & Rules (Clean Read-Only Guide) -->
      <div v-show="activeTab === 'policy_guide'" class="space-y-6 animate-fade-in">
        <!-- Scope & Purpose -->
        <div class="p-5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-900/50">
          <div class="flex items-start justify-between gap-4">
            <div>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-bold bg-indigo-600 text-white mb-2">
                Official SOP &bull; Iris Communications
              </span>
              <h3 class="text-base font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-2">
                <ShieldCheck class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Scope &amp; Attendance Policy Purpose
              </h3>
              <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                Applies to all Iris Communications employees to record attendance, punctuality, and discipline. Biometric attendance (thumb impression or facial scanning) is <strong>mandatory for Time IN and Time OUT</strong> at both head and regional offices.
              </p>
            </div>
            <a
              href="/attendance-policy-flowcharts.html?print=true"
              target="_blank"
              class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow transition shrink-0"
            >
              <Printer class="w-3.5 h-3.5" />
              <span>Print SOP (PDF)</span>
            </a>
          </div>
        </div>

        <!-- 4 Policy Rule Pillars -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Grace Period -->
          <div class="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black uppercase text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <Clock class="w-4 h-4" /> 15-Minute Grace Period
              </span>
              <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/50">
                Punctuality Standard
              </span>
            </div>
            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Employees are allowed a <strong>15-minute grace period</strong> after their official shift start time. Punches logged within the first 15 minutes are treated as <strong>On-Time</strong>. Punches recorded from minute 16 onwards are categorized as <strong>Late Arrival</strong>.
            </p>
            <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-[11px] text-slate-600 dark:text-slate-400">
              • General Departments (9:30 AM Shift): On-time up to <strong>9:45 AM</strong><br />
              • Research Wing (8:30 AM Shift): On-time up to <strong>8:45 AM</strong>
            </div>
          </div>

          <!-- Monthly Allowances -->
          <div class="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black uppercase text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Calendar class="w-4 h-4" /> Monthly Free Allowances
              </span>
              <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/50">
                3 Late + 1 Early Out
              </span>
            </div>
            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Every employee is allocated <strong>3 late arrivals</strong> (within 60 minutes after grace period) and <strong>1 early departure</strong> (up to 60 minutes before shift end) each calendar month without penalty.
            </p>
            <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-[11px] text-slate-600 dark:text-slate-400">
              • 1st, 2nd, 3rd Late: Covered by free monthly allowance<br />
              • 1st Early Out: Covered by free monthly allowance
            </div>
          </div>

          <!-- Leave Deductions -->
          <div class="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black uppercase text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <AlertTriangle class="w-4 h-4" /> Half-Day Deductions
              </span>
              <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/50">
                0.5 Day Leave Penalty
              </span>
            </div>
            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Starting from the <strong>4th late arrival</strong> or the <strong>2nd early departure</strong> in a month, each subsequent occurrence results in an automatic <strong>0.5-day leave deduction</strong>. If leave balances are zero, salary deduction applies.
            </p>
            <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-[11px] text-slate-600 dark:text-slate-400">
              • Arrival &gt;60m after grace period: Counts as <strong>Half-Day Leave</strong><br />
              • Departure &gt;60m before shift end: Counts as <strong>Half-Day Leave</strong>
            </div>
          </div>

          <!-- Missing Punches & Regularisation -->
          <div class="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black uppercase text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
                <Mail class="w-4 h-4" /> Missing Punches &amp; Regularisation
              </span>
              <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200/50">
                Next Working Day Deadline
              </span>
            </div>
            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Missing both IN &amp; OUT punches without justification is treated as <strong>Absent</strong>. For technical glitches or biometric sensor failure, regularisation must be submitted by the <strong>next working day</strong> with Line Manager approval.
            </p>
            <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-[11px] text-slate-600 dark:text-slate-400">
              • Requires Line Manager endorsement &amp; HR approval<br />
              • Late submissions beyond next working day will not be approved
            </div>
          </div>
        </div>

        <!-- Shift Schedules Summary -->
        <div class="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h4 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Building class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Department Shift Schedules Overview
              </h4>
              <p class="text-xs text-slate-400">Standard office operating hours across all departments</p>
            </div>
            <button
              @click="activeTab = 'shifts'"
              class="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              View Full Schedules &rarr;
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div class="p-3.5 rounded-lg border border-blue-100 dark:border-blue-900/40 bg-blue-50/30 dark:bg-blue-950/20 space-y-1.5">
              <span class="font-extrabold text-blue-900 dark:text-blue-300 block">General Departments (9:30 AM – 6:00 PM)</span>
              <p class="text-slate-600 dark:text-slate-300 text-[11px]">
                Mon–Thu: 9:30 AM – 6:00 PM | Fridays: 9:30 AM – 6:00 PM | Alternate Saturdays: 9:30 AM – 6:00 PM | Sundays: OFF
              </p>
              <div class="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 pt-1">
                ✓ On-time punch window: up to 9:45 AM
              </div>
            </div>

            <div class="p-3.5 rounded-lg border border-purple-100 dark:border-purple-900/40 bg-purple-50/30 dark:bg-purple-950/20 space-y-1.5">
              <span class="font-extrabold text-purple-900 dark:text-purple-300 block">Research Wing &amp; Admin (8:30 AM – 6:00 PM)</span>
              <p class="text-slate-600 dark:text-slate-300 text-[11px]">
                Mon–Thu: 8:30 AM – 6:00 PM | Fridays: 8:30 AM – 6:00 PM | Alternate Saturdays: 8:30 AM – 6:00 PM | Sundays: OFF
              </p>
              <div class="text-[11px] font-semibold text-blue-700 dark:text-blue-400 pt-1">
                ✓ On-time punch window: up to 8:45 AM
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 1: Punctuality, Grace Period & Biometrics (Admin Configuration) -->
      <div v-show="activeTab === 'grace_biometric'" class="space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Grace Period Config Card -->
          <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div class="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Clock class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  Grace Period Configuration
                </h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Allowed window after official reporting time before punch is flagged as Late Arrival.
                </p>
              </div>
              <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50">
                Rule: 15 Mins
              </span>
            </div>

            <!-- Grace Period Slider & Numerical Input -->
            <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <label class="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Grace Period Window (Minutes)
                  </label>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400">
                    Standard Iris Communications policy defines 15 minutes after official reporting time.
                  </p>
                </div>
                <div class="flex items-center gap-2">
                  <input
                    v-model.number="form.gracePeriodMinutes"
                    type="number"
                    min="0"
                    max="60"
                    class="w-20 text-center font-bold text-base px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  <span class="text-xs font-semibold text-slate-500">Mins</span>
                </div>
              </div>

              <!-- Interactive Visual Range -->
              <input
                v-model.number="form.gracePeriodMinutes"
                type="range"
                min="0"
                max="45"
                step="5"
                class="w-full accent-indigo-600 cursor-pointer"
              />

              <!-- Live Rule Calculation Helper -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div class="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-3 border border-emerald-200 dark:border-emerald-800/50 text-xs">
                  <span class="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-1">
                    <CheckCircle class="w-3.5 h-3.5" /> General Depts (9:30 AM Shift):
                  </span>
                  <p class="text-slate-600 dark:text-slate-300 text-[11px]">
                    Punch up to <strong class="text-emerald-700 dark:text-emerald-400">9:{{ (30 + (form.gracePeriodMinutes || 0)).toString().padStart(2, '0') }} AM</strong> is considered <strong class="text-emerald-700 dark:text-emerald-400">On-Time</strong>. After this, punch is marked <span class="text-amber-600 font-semibold">Late</span>.
                  </p>
                </div>

                <div class="rounded-lg bg-blue-50 dark:bg-blue-950/30 p-3 border border-blue-200 dark:border-blue-800/50 text-xs">
                  <span class="font-bold text-blue-800 dark:text-blue-300 flex items-center gap-1.5 mb-1">
                    <CheckCircle class="w-3.5 h-3.5" /> Research Wing (8:30 AM Shift):
                  </span>
                  <p class="text-slate-600 dark:text-slate-300 text-[11px]">
                    Punch up to <strong class="text-blue-700 dark:text-blue-400">8:{{ (30 + (form.gracePeriodMinutes || 0)).toString().padStart(2, '0') }} AM</strong> is considered <strong class="text-blue-700 dark:text-blue-400">On-Time</strong>. After this, punch is marked <span class="text-amber-600 font-semibold">Late</span>.
                  </p>
                </div>
              </div>
            </div>

            <!-- Missing Punches Section -->
            <div class="space-y-4 pt-2">
              <div>
                <h4 class="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <AlertTriangle class="w-4 h-4 text-rose-500" />
                  Missing Punches Policy
                </h4>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Missing punches without justification count as Absent or Late/Early departures.
                </p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                  <label class="font-bold text-slate-800 dark:text-slate-200 block">
                    Missing BOTH IN and OUT Punch:
                  </label>
                  <select
                    v-model="form.missingBothPunchesAction"
                    class="w-full text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="ABSENT">Absent with Salary Deduction (Policy Default)</option>
                    <option value="LEAVE_WITHOUT_PAY">Leave Without Pay (LWOP)</option>
                    <option value="UNMARKED">Keep as Unmarked (Awaiting Reason)</option>
                  </select>
                  <div class="flex items-center gap-2 pt-1">
                    <input
                      id="salaryDeduct"
                      v-model="form.deductSalaryOnUnjustifiedAbsent"
                      type="checkbox"
                      class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <label for="salaryDeduct" class="text-[11px] text-slate-600 dark:text-slate-400 cursor-pointer">
                      Automatically apply salary deduction for unjustified absent days
                    </label>
                  </div>
                </div>

                <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                  <label class="font-bold text-slate-800 dark:text-slate-200 block">
                    Missing ONLY ONE Punch (IN or OUT):
                  </label>
                  <select
                    v-model="form.missingOnePunchAction"
                    class="w-full text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="LATE_OR_EARLY">Treated as Late IN or Early OUT (Policy Default)</option>
                    <option value="HALF_DAY">Treated as Half Day Leave</option>
                    <option value="UNMARKED_PUNCH">Flag as Missing Punch (Requires Approval)</option>
                  </select>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400">
                    If an employee forgets to punch in or punch out, this rule will govern the attendance grading.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Biometric Punch Tracking Sidebar Card -->
          <div class="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div>
              <h3 class="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Fingerprint class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Biometric Punch Tracking
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Mandatory rules for Time IN and Time OUT verification.
              </p>
            </div>

            <div class="space-y-4 text-xs">
              <div class="flex items-start justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60">
                <div class="space-y-0.5">
                  <span class="font-bold text-slate-800 dark:text-slate-200">Mandatory Biometrics</span>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400">
                    Employees must punch thumb or face at Time IN and Time OUT.
                  </p>
                </div>
                <input
                  v-model="form.mandatoryBiometric"
                  type="checkbox"
                  class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 mt-1"
                />
              </div>

              <div class="space-y-1.5">
                <label class="font-bold text-slate-700 dark:text-slate-300">Allowed Biometric Methods</label>
                <select
                  v-model="form.allowedBiometricMethods"
                  class="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-800 dark:text-slate-200"
                >
                  <option value="THUMB_FACE">Thumb Impression & Face Scanning (Policy Standard)</option>
                  <option value="FACE_ONLY">Face Scanning Only</option>
                  <option value="THUMB_ONLY">Thumb Impression Only</option>
                  <option value="ALL">All Methods (Thumb, Face, RFID Card)</option>
                </select>
              </div>

              <div class="flex items-start justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60">
                <div class="space-y-0.5">
                  <span class="font-bold text-slate-800 dark:text-slate-200">Regional & Head Office Tracking</span>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400">
                    Track punches across Head Office and all Regional sub-stations.
                  </p>
                </div>
                <input
                  v-model="form.trackHeadAndRegionalOffices"
                  type="checkbox"
                  class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 mt-1"
                />
              </div>

              <div class="p-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/50">
                <span class="font-bold text-indigo-800 dark:text-indigo-300 block mb-1">Punctuality Reminder</span>
                <p class="text-[11px] text-indigo-700 dark:text-indigo-400 leading-relaxed">
                  Employees punch logs are synced in real-time. Failure to record Time IN or Time OUT will flag the day as an irregularity requiring regularisation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: Monthly Allowances & Deductions -->
      <div v-show="activeTab === 'allowances'" class="space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Allowances Setup -->
          <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div class="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 class="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Percent class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Monthly Late & Early Out Allowances
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Configure the maximum permissible late comings and early outs allowed each month before deductions trigger.
              </p>
            </div>

            <!-- Allowance Matrix Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- Late Comings Card -->
              <div class="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-800/30 space-y-4">
                <div class="flex items-center justify-between">
                  <span class="inline-flex items-center gap-1.5 font-bold text-xs text-amber-700 dark:text-amber-400">
                    <Clock class="w-4 h-4" /> Late Comings Allowance
                  </span>
                  <span class="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                    Policy: 3 / Month
                  </span>
                </div>

                <div class="space-y-3 text-xs">
                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Allowed Late Comings Per Month:
                    </label>
                    <input
                      v-model.number="form.monthlyLateArrivalsAllowed"
                      type="number"
                      min="0"
                      max="10"
                      class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Max Threshold For Late Allowance:
                    </label>
                    <div class="flex items-center gap-2">
                      <input
                        v-model.number="form.lateArrivalThresholdMinutes"
                        type="number"
                        min="15"
                        max="180"
                        class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-bold"
                      />
                      <span class="text-[11px] text-slate-500 whitespace-nowrap">Mins (Up to 1 hr)</span>
                    </div>
                  </div>

                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Deduction When Exceeding Allowance:
                    </label>
                    <select
                      v-model="form.lateExceededDeduction"
                      class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs"
                    >
                      <option value="HALF_DAY_LEAVE">Half Day Leave Adjustment (0.5 day deduction)</option>
                      <option value="LEAVE_WITHOUT_PAY">Leave Without Pay (Salary Deduction)</option>
                      <option value="FULL_DAY_LEAVE">Full Day Leave Adjustment (1.0 day deduction)</option>
                    </select>
                  </div>
                </div>
              </div>

              <!-- Early Out Card -->
              <div class="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-800/30 space-y-4">
                <div class="flex items-center justify-between">
                  <span class="inline-flex items-center gap-1.5 font-bold text-xs text-rose-700 dark:text-rose-400">
                    <ArrowRight class="w-4 h-4" /> Early Out Allowance
                  </span>
                  <span class="text-[11px] font-bold px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300">
                    Policy: 1 / Month
                  </span>
                </div>

                <div class="space-y-3 text-xs">
                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Allowed Early Departures Per Month:
                    </label>
                    <input
                      v-model.number="form.monthlyEarlyOutAllowed"
                      type="number"
                      min="0"
                      max="10"
                      class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Max Threshold For Early Out Allowance:
                    </label>
                    <div class="flex items-center gap-2">
                      <input
                        v-model.number="form.earlyOutThresholdMinutes"
                        type="number"
                        min="15"
                        max="180"
                        class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-bold"
                      />
                      <span class="text-[11px] text-slate-500 whitespace-nowrap">Mins (Up to 1 hr)</span>
                    </div>
                  </div>

                  <div>
                    <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Deduction When Exceeding Allowance:
                    </label>
                    <select
                      v-model="form.earlyOutExceededDeduction"
                      class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs"
                    >
                      <option value="HALF_DAY_LEAVE">Half Day Leave Adjustment (0.5 day deduction)</option>
                      <option value="LEAVE_WITHOUT_PAY">Leave Without Pay (Salary Deduction)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <!-- Policy Clause Explanation Callout -->
            <div class="rounded-xl p-4 bg-slate-900 text-slate-200 text-xs space-y-2 border border-slate-800">
              <span class="font-bold text-indigo-400 flex items-center gap-1.5">
                <Info class="w-4 h-4" /> Official Attendance Policy Excerpt:
              </span>
              <p class="text-slate-300 leading-relaxed text-[11px]">
                "An allowance of <strong>3 late comings (up to 1 hour late)</strong> and <strong>1 early out (up to 1 hour early)</strong> is allowed per calendar month without penalty. Any occurrences exceeding these thresholds result in <strong>Half Day Leave adjustments</strong> from casual leaves or <strong>Leave Without Pay (salary deduction)</strong>."
              </p>
            </div>
          </div>

          <!-- Allowance Simulation / Employee Lookup -->
          <div class="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div>
              <h3 class="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Sliders class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Allowance Simulator
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Preview how the current rules apply to late and early punches.
              </p>
            </div>

            <div class="space-y-4 text-xs">
              <div class="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2">
                <span class="font-bold text-slate-800 dark:text-slate-200 block">Late Punch Simulator</span>
                <div class="flex items-center justify-between text-[11px]">
                  <span>Arrival: 9:42 AM (12 min late)</span>
                  <span class="text-emerald-600 font-bold">Within Grace (Free)</span>
                </div>
                <div class="flex items-center justify-between text-[11px]">
                  <span>Arrival: 10:15 AM (45 min late)</span>
                  <span class="text-amber-600 font-bold">Uses 1 of {{ form.monthlyLateArrivalsAllowed }} Allowance</span>
                </div>
                <div class="flex items-center justify-between text-[11px]">
                  <span>Arrival: 10:45 AM (75 min late)</span>
                  <span class="text-rose-600 font-bold">> 1 hr: Half Day Leave</span>
                </div>
                <div class="flex items-center justify-between text-[11px]">
                  <span>4th Late Occurrence</span>
                  <span class="text-rose-600 font-bold">Exceeded: Half Day Leave</span>
                </div>
              </div>

              <div class="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2">
                <span class="font-bold text-slate-800 dark:text-slate-200 block">Early Out Simulator</span>
                <div class="flex items-center justify-between text-[11px]">
                  <span>Departure: 5:48 PM (12 min early)</span>
                  <span class="text-emerald-600 font-bold">Tolerated</span>
                </div>
                <div class="flex items-center justify-between text-[11px]">
                  <span>Departure: 5:15 PM (45 min early)</span>
                  <span class="text-amber-600 font-bold">Uses {{ form.monthlyEarlyOutAllowed }} Early Out Allowance</span>
                </div>
                <div class="flex items-center justify-between text-[11px]">
                  <span>2nd Early Out in Month</span>
                  <span class="text-rose-600 font-bold">Exceeded: Half Day Leave</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 3: Department-wise Shift Timings -->
      <div v-show="activeTab === 'shifts'" class="space-y-6">
        <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <!-- Timings Header -->
          <div class="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 class="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Building class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Department-wise Working Shift Timings
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Edit working hours, Friday timings, and Alternate Saturday operational policies per department.
              </p>
            </div>

            <button
              v-if="canEdit"
              @click="openAddTimingModal"
              type="button"
              class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-sm"
            >
              <Plus class="w-4 h-4" />
              <span>Add Department Schedule</span>
            </button>
          </div>

          <!-- Department Timings Cards / Table -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 p-6">
            <div
              v-for="timing in policyStore.departmentTimings"
              :key="timing.id"
              class="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700 transition shadow-sm space-y-4"
            >
              <div class="flex items-start justify-between">
                <div>
                  <div class="flex items-center gap-2">
                    <h4 class="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {{ timing.name }}
                    </h4>
                    <span
                      :class="[
                        timing.category === 'RESEARCH_WING'
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
                        'px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider',
                      ]"
                    >
                      {{ timing.category === 'RESEARCH_WING' ? 'Research Wing / Admin' : 'General Departments' }}
                    </span>
                  </div>
                  <p v-if="timing.notes" class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {{ timing.notes }}
                  </p>
                </div>

                <div v-if="canEdit" class="flex items-center gap-1.5">
                  <button
                    @click="openEditTimingModal(timing)"
                    class="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition"
                    title="Edit Timings"
                  >
                    <Edit3 class="w-4 h-4" />
                  </button>
                  <button
                    v-if="timing.category === 'CUSTOM'"
                    @click="policyStore.deleteDepartmentTiming(timing.id)"
                    class="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition"
                    title="Delete Schedule"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <!-- Shift Schedule Grid -->
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mon - Thu</span>
                  <span class="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">
                    {{ formatTimeDisplay(timing.monThuStart) }} – {{ formatTimeDisplay(timing.monThuEnd) }}
                  </span>
                </div>

                <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Fridays</span>
                  <span class="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">
                    {{ formatTimeDisplay(timing.friStart) }} – {{ formatTimeDisplay(timing.friEnd) }}
                  </span>
                </div>

                <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Saturdays</span>
                  <span class="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">
                    {{ timing.satWorkingType === 'ALTERNATE' ? 'Alternate Sat' : timing.satWorkingType }}
                  </span>
                  <span class="text-[10px] text-slate-500 block">
                    {{ formatTimeDisplay(timing.satStart) }} – {{ formatTimeDisplay(timing.satEnd) }}
                  </span>
                </div>

                <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sundays</span>
                  <span class="font-bold text-rose-600 dark:text-rose-400 mt-0.5 block">
                    {{ timing.sunWorkingType === 'OFF' ? 'Official Off' : 'Working' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 4: Technical Regularisation Workflow -->
      <div v-show="activeTab === 'regularisation'" class="space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Workflow Settings Card -->
          <div class="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div>
              <h3 class="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Mail class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Notification Stakeholders
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Per policy, technical issues & field work require timely notifications by the next working day.
              </p>
            </div>

            <div class="space-y-4 text-xs">
              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  HR Email Notification Recipient(s):
                </label>
                <input
                  v-model="form.hrEmails"
                  type="text"
                  placeholder="hr@iriscommunications.com.pk"
                  class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs"
                />
              </div>

              <div>
                <label class="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  IT Executive Email Recipient(s):
                </label>
                <input
                  v-model="form.itEmails"
                  type="text"
                  placeholder="it@iriscommunications.com.pk"
                  class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs"
                />
              </div>

              <div class="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span class="font-bold text-slate-700 dark:text-slate-300 block">Automatic Multi-party Alerts:</span>
                
                <div class="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60">
                  <span>Notify Head of Department (HOD)</span>
                  <input
                    v-model="form.regularisationNotifyHOD"
                    type="checkbox"
                    class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </div>

                <div class="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60">
                  <span>Notify Line Manager</span>
                  <input
                    v-model="form.regularisationNotifyLineManager"
                    type="checkbox"
                    class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </div>

                <div class="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60">
                  <span>Submission Deadline</span>
                  <span class="font-bold text-indigo-600 dark:text-indigo-400">By Next Working Day</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Live Regularisation Requests List & Actions -->
          <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <div class="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <FileText class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  Regularisation Requests & Technical Issues
                </h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Incoming requests from employees for biometric glitched punches or outdoor assignments.
                </p>
              </div>

              <button
                @click="openNewRegularisationModal"
                type="button"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 transition"
              >
                <Plus class="w-3.5 h-3.5" />
                <span>Submit Regularisation</span>
              </button>
            </div>

            <!-- Table of Requests -->
            <div class="overflow-x-auto flex-1">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                  <tr>
                    <th class="px-4 py-3">Employee</th>
                    <th class="px-4 py-3">Type</th>
                    <th class="px-4 py-3">Date</th>
                    <th class="px-4 py-3">Reason</th>
                    <th class="px-4 py-3">Status</th>
                    <th class="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  <tr v-if="policyStore.isLoading">
                    <td colspan="6" class="px-4 py-8 text-center text-slate-400">Loading regularisations...</td>
                  </tr>
                  <tr v-else-if="!policyStore.regularisations.length">
                    <td colspan="6" class="px-4 py-8 text-center text-slate-400">
                      No regularisation requests recorded yet.
                    </td>
                  </tr>
                  <tr
                    v-for="item in policyStore.regularisations"
                    :key="item.id"
                    class="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition"
                  >
                    <td class="px-4 py-3 font-semibold">
                      {{ item.employee ? `${item.employee.firstName} ${item.employee.lastName}` : 'Employee' }}
                      <span class="block text-[10px] text-slate-400 font-normal">
                        {{ item.employee?.department || 'Department' }}
                      </span>
                    </td>
                    <td class="px-4 py-3">
                      <span
                        :class="[
                          item.regularisationType === 'FIELD_WORK'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
                          'px-2 py-0.5 rounded text-[10px] font-bold',
                        ]"
                      >
                        {{ formatRegularisationType(item.regularisationType) }}
                      </span>
                    </td>
                    <td class="px-4 py-3 whitespace-nowrap">
                      {{ new Date(item.datetime).toLocaleDateString() }}
                    </td>
                    <td class="px-4 py-3 max-w-xs truncate" :title="item.reason">
                      {{ item.reason }}
                    </td>
                    <td class="px-4 py-3">
                      <span
                        :class="[
                          item.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                            : item.status === 'REJECTED'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
                          'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase',
                        ]"
                      >
                        {{ item.status || 'PENDING' }}
                      </span>
                    </td>
                    <td class="px-4 py-3 text-right">
                      <button
                        v-if="item.status === 'PENDING' || !item.status"
                        @click="openReviewModal(item)"
                        class="px-2.5 py-1 text-[11px] font-bold rounded bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-sm"
                      >
                        Review
                      </button>
                      <span v-else class="text-[11px] text-slate-400">Reviewed</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Edit / Add Department Shift Timing -->
    <div
      v-if="policyStore.timingModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
    >
      <div class="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-scale-up">
        <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 class="text-base font-bold text-slate-900 dark:text-slate-100">
            {{ policyStore.timingModalMode === 'create' ? 'Add Department Shift Schedule' : 'Edit Shift Schedule' }}
          </h3>
          <button
            @click="policyStore.timingModalOpen = false"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>

        <form @submit.prevent="saveTimingModal" class="space-y-4 text-xs">
          <div>
            <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">Schedule Name / Department</label>
            <input
              v-model="timingForm.name"
              type="text"
              required
              placeholder="e.g. General Departments or Research Wing"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">Mon-Thu Start Time</label>
              <input
                v-model="timingForm.monThuStart"
                type="time"
                required
                class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              />
            </div>
            <div>
              <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">Mon-Thu End Time</label>
              <input
                v-model="timingForm.monThuEnd"
                type="time"
                required
                class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">Friday Start Time</label>
              <input
                v-model="timingForm.friStart"
                type="time"
                required
                class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              />
            </div>
            <div>
              <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">Friday End Time</label>
              <input
                v-model="timingForm.friEnd"
                type="time"
                required
                class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">Saturday Working Type</label>
              <select
                v-model="timingForm.satWorkingType"
                class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              >
                <option value="ALTERNATE">Alternate Saturdays (Policy Standard)</option>
                <option value="ALL">All Saturdays Working</option>
                <option value="OFF">Saturdays Off</option>
              </select>
            </div>
            <div>
              <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sunday Rule</label>
              <select
                v-model="timingForm.sunWorkingType"
                class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              >
                <option value="OFF">Sunday Off (Policy Standard)</option>
                <option value="WORKING">Working</option>
              </select>
            </div>
          </div>

          <details
            :open="!!timingForm.notes"
            class="group rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-2.5"
          >
            <summary class="flex items-center justify-between cursor-pointer list-none text-xs font-bold text-slate-700 dark:text-slate-300 [&::-webkit-details-marker]:hidden">
              <span>Notes / Policy Excerpt (Optional)</span>
              <span class="text-[10px] text-slate-400 group-open:hidden">Add note +</span>
              <span class="text-[10px] text-slate-400 hidden group-open:inline">Hide note −</span>
            </summary>
            <div class="pt-2">
              <textarea
                v-model="timingForm.notes"
                rows="2"
                placeholder="e.g. Applicable to all general staff..."
                class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              ></textarea>
            </div>
          </details>

          <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              @click="policyStore.timingModalOpen = false"
              type="button"
              class="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="policyStore.isSaving"
              class="px-4 py-2 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {{ policyStore.isSaving ? 'Saving...' : 'Save Schedule' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Review Regularisation Request -->
    <div
      v-if="policyStore.reviewModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
    >
      <div class="bg-white dark:bg-slate-900 rounded-xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-scale-up">
        <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 class="text-base font-bold text-slate-900 dark:text-slate-100">
            Review Regularisation Request
          </h3>
          <button
            @click="policyStore.reviewModalOpen = false"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>

        <div v-if="policyStore.selectedRegularisation" class="space-y-3 text-xs">
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 space-y-1">
            <span class="text-slate-500">Employee:</span>
            <strong class="text-slate-900 dark:text-slate-100 block">
              {{ policyStore.selectedRegularisation.employee?.firstName }} {{ policyStore.selectedRegularisation.employee?.lastName }}
            </strong>
            <span class="text-slate-500">Reason:</span>
            <p class="text-slate-700 dark:text-slate-300 italic">{{ policyStore.selectedRegularisation.reason }}</p>
          </div>

          <div>
            <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">HR / Reviewer Comments</label>
            <textarea
              v-model="reviewComments"
              rows="3"
              placeholder="e.g. Approved per line manager confirmation..."
              class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs"
            ></textarea>
          </div>

          <div v-if="canEdit" class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              @click="submitReview('REJECTED')"
              :disabled="policyStore.isSaving"
              type="button"
              class="px-3 py-2 text-xs font-bold rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
            >
              Reject
            </button>
            <button
              @click="submitReview('APPROVED')"
              :disabled="policyStore.isSaving"
              type="button"
              class="px-4 py-2 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Approve Regularisation
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 5: Policy Flowcharts & Visual Guide -->
    <div v-show="activeTab === 'flowcharts'" class="space-y-6">
      <!-- Quick Action Hero Bar -->
      <div class="rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-slate-50 to-blue-50 p-5 dark:border-slate-800 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-900 shadow-sm">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="inline-flex items-center rounded-md bg-indigo-500/10 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                Official SOP Flowcharts
              </span>
              <span class="inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                Ready to Send / Download
              </span>
            </div>
            <h2 class="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Iris Communications Attendance Policy Flowcharts
            </h2>
            <p class="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              These 4 high-resolution architectural diagrams explain the full attendance lifecycle. You can download each vector diagram as an SVG, print/save all flowcharts to a clean PDF, or open the standalone guide to send to HR and management.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <a
              href="/attendance-policy-flowcharts.html?print=true"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition hover:shadow cursor-pointer"
            >
              <Printer class="w-3.5 h-3.5" />
              <span>Print / Save to PDF</span>
            </a>

            <a
              href="/attendance-policy-flowcharts.html"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-sm transition dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <ExternalLink class="w-3.5 h-3.5" />
              <span>Open Standalone SOP</span>
            </a>
          </div>
        </div>
      </div>

      <!-- Flowchart 1: Daily Biometric Punch & Grace Period Lifecycle -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">FLOWCHART 1</span>
              <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100">
                Daily Biometric Punch &amp; 15-Minute Grace Period Lifecycle
              </h3>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Office arrival scanning, 15-minute grace period application, punctuality recording, and departure checkout.
            </p>
          </div>

          <div class="flex items-center gap-2">
            <a
              href="/flowcharts/flowchart-1-daily-lifecycle.svg"
              download="Iris_Flowchart_1_Daily_Lifecycle.svg"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 transition"
            >
              <Download class="w-3.5 h-3.5" />
              <span>Download SVG</span>
            </a>
            <a
              href="/flowcharts/flowchart-1-daily-lifecycle.svg"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 transition"
            >
              <ExternalLink class="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </a>
          </div>
        </div>

        <div class="p-6 bg-slate-950 flex justify-center items-center overflow-x-auto">
          <img
            src="/flowcharts/flowchart-1-daily-lifecycle.svg"
            alt="Flowchart 1: Daily Biometric Punch Lifecycle"
            class="max-w-full h-auto rounded-lg shadow-lg border border-slate-800"
          />
        </div>

        <div class="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
          <div class="font-bold text-slate-700 dark:text-slate-300">Rules Applied in Flowchart 1:</div>
          <p>• <strong>Punctual Arrival:</strong> Biometric punches &le; 9:30 AM (General) or &le; 8:30 AM (Research Wing) are recorded as <em>On-Time Present</em>.</p>
          <p>• <strong>15-Minute Grace Window:</strong> Punches between 9:31–9:45 AM (or 8:31–8:45 AM) are recorded as <em>Present with Grace Applied</em> (no salary deduction, does not consume late allowances).</p>
          <p>• <strong>Late Arrival:</strong> Punches after 9:45 AM (or 8:45 AM) are logged as <em>Late Arrival</em> and evaluated by the monthly allowance engine (Flowchart 2).</p>
        </div>
      </div>

      <!-- Flowchart 2: Monthly Late Comings & Early Out Allowances -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">FLOWCHART 2</span>
              <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100">
                Monthly Late Comings &amp; Early Out Allowances (Deduction Engine)
              </h3>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Automated threshold evaluation: 3 late comings and 1 early out per calendar month before deductions.
            </p>
          </div>

          <div class="flex items-center gap-2">
            <a
              href="/flowcharts/flowchart-2-allowances-deductions.svg"
              download="Iris_Flowchart_2_Allowances_Deductions.svg"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800 transition"
            >
              <Download class="w-3.5 h-3.5" />
              <span>Download SVG</span>
            </a>
            <a
              href="/flowcharts/flowchart-2-allowances-deductions.svg"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 transition"
            >
              <ExternalLink class="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </a>
          </div>
        </div>

        <div class="p-6 bg-slate-950 flex justify-center items-center overflow-x-auto">
          <img
            src="/flowcharts/flowchart-2-allowances-deductions.svg"
            alt="Flowchart 2: Monthly Allowances & Deductions"
            class="max-w-full h-auto rounded-lg shadow-lg border border-slate-800"
          />
        </div>

        <div class="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
          <div class="font-bold text-slate-700 dark:text-slate-300">Rules Applied in Flowchart 2:</div>
          <p>• <strong>Late Arrivals Quota:</strong> 3 late arrivals (&le; 60 mins after grace) are allowed each calendar month without salary penalty.</p>
          <p>• <strong>Late Exceeded Penalty:</strong> The 4th late arrival onward in the same month triggers an automated <strong>Half-Day Leave Deduction</strong>.</p>
          <p>• <strong>Early Departure Quota:</strong> Exactly 1 early departure (&le; 60 mins before 6:00 PM) is allowed per month. The 2nd early departure triggers a <strong>Half-Day Leave Deduction</strong>.</p>
          <p>• <strong>Missing Both Punches:</strong> Treated as Unjustified Absence (1 full day salary deduction) unless regularised within 24 hours.</p>
        </div>
      </div>

      <!-- Flowchart 3: Biometric Technical Regularisation Workflow -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">FLOWCHART 3</span>
              <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100">
                Biometric Technical Issue Regularisation Workflow (24-Hour Policy)
              </h3>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Automated 4-party notification to HR, IT Executive, HOD, and Line Manager with dual verification.
            </p>
          </div>

          <div class="flex items-center gap-2">
            <a
              href="/flowcharts/flowchart-3-regularisation.svg"
              download="Iris_Flowchart_3_Regularisation_Workflow.svg"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800 transition"
            >
              <Download class="w-3.5 h-3.5" />
              <span>Download SVG</span>
            </a>
            <a
              href="/flowcharts/flowchart-3-regularisation.svg"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 transition"
            >
              <ExternalLink class="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </a>
          </div>
        </div>

        <div class="p-6 bg-slate-950 flex justify-center items-center overflow-x-auto">
          <img
            src="/flowcharts/flowchart-3-regularisation.svg"
            alt="Flowchart 3: Technical Regularisation Workflow"
            class="max-w-full h-auto rounded-lg shadow-lg border border-slate-800"
          />
        </div>

        <div class="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
          <div class="font-bold text-slate-700 dark:text-slate-300">Rules Applied in Flowchart 3:</div>
          <p>• <strong>Submission Window:</strong> Requests must be submitted within 24 hours of the missed punch or technical glitch.</p>
          <p>• <strong>Automated Multi-Party Email:</strong> Sent immediately to <code>hr@iriscommunications.com.pk</code>, <code>it@iriscommunications.com.pk</code>, HOD, and Direct Line Manager.</p>
          <p>• <strong>Dual Verification:</strong> IT checks biometric device connection &amp; power logs; Line Manager confirms physical presence &amp; work performance.</p>
          <p>• <strong>Approval:</strong> Upon approval, the status is updated to <em>Present (Regularised)</em> and late/absent marks are cleared.</p>
        </div>
      </div>

      <!-- Flowchart 4: Department-Wise Shift Schedules & Alternate Saturdays -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">FLOWCHART 4</span>
              <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100">
                Department-Wise Shift Schedules &amp; Alternate Saturdays
              </h3>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Working hours comparison between General Departments and Administrative Staff (Research Wing).
            </p>
          </div>

          <div class="flex items-center gap-2">
            <a
              href="/flowcharts/flowchart-4-department-shifts.svg"
              download="Iris_Flowchart_4_Department_Shift_Schedules.svg"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:hover:bg-purple-900/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800 transition"
            >
              <Download class="w-3.5 h-3.5" />
              <span>Download SVG</span>
            </a>
            <a
              href="/flowcharts/flowchart-4-department-shifts.svg"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 transition"
            >
              <ExternalLink class="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </a>
          </div>
        </div>

        <div class="p-6 bg-slate-950 flex justify-center items-center overflow-x-auto">
          <img
            src="/flowcharts/flowchart-4-department-shifts.svg"
            alt="Flowchart 4: Department Shift Schedules"
            class="max-w-full h-auto rounded-lg shadow-lg border border-slate-800"
          />
        </div>

        <div class="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
          <div class="font-bold text-slate-700 dark:text-slate-300">Rules Applied in Flowchart 4:</div>
          <p>• <strong>General Departments:</strong> Mon–Thu 09:30 AM–06:00 PM, Fri 09:30 AM–06:00 PM, Alternate Saturdays 09:30 AM–06:00 PM (Grace to 09:45 AM).</p>
          <p>• <strong>Administrative Staff (Research Wing):</strong> Mon–Thu 08:30 AM–06:00 PM, Fri 08:30 AM–06:00 PM, Alternate Saturdays 08:30 AM–06:00 PM (Grace to 08:45 AM).</p>
          <p>• <strong>Portal Reconfigurability:</strong> Timings for any department can be customized under the <em>Department Shift Timings</em> tab.</p>
        </div>
      </div>
    </div>

    <!-- Modal: Submit Regularisation Request -->
    <div
      v-if="regularisationSubmitOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
    >
      <div class="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-scale-up">
        <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 class="text-base font-bold text-slate-900 dark:text-slate-100">
            Submit Attendance Regularisation
          </h3>
          <button
            @click="regularisationSubmitOpen = false"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>

        <form @submit.prevent="handleRegularisationSubmit" class="space-y-4 text-xs">
          <div>
            <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">Issue Category</label>
            <select
              v-model="newRegForm.regularisationType"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            >
              <option value="TECHNICAL_ISSUE">Technical Issue (Biometric Machine / Device Offline)</option>
              <option value="BIOMETRIC_GLITCH">Biometric Sensor Unresponsive / Face Scan Failure</option>
              <option value="FIELD_WORK">Official Field Work / Client Assignment</option>
              <option value="MISSING_PUNCH">Missing Punch Regularisation</option>
            </select>
          </div>

          <div>
            <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">Date</label>
            <input
              v-model="newRegForm.date"
              type="date"
              required
              class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            />
          </div>

          <div v-if="newRegForm.regularisationType === 'FIELD_WORK'">
            <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">Field Address / Location</label>
            <input
              v-model="newRegForm.fieldAddress"
              type="text"
              placeholder="e.g. Client Office, Clifton Karachi"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            />
          </div>

          <div>
            <label class="block font-bold text-slate-700 dark:text-slate-300 mb-1">Reason & Explanation</label>
            <textarea
              v-model="newRegForm.reason"
              required
              rows="3"
              placeholder="Detailed explanation of the technical issue or outdoor assignment..."
              class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            ></textarea>
          </div>

          <div class="p-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 text-[11px] text-indigo-700 dark:text-indigo-300">
            ✓ Timely email alerts will be sent automatically to HR, IT Executive, HOD, and Line Manager.
          </div>

          <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              @click="regularisationSubmitOpen = false"
              type="button"
              class="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="policyStore.isSaving"
              class="px-4 py-2 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {{ policyStore.isSaving ? 'Submitting...' : 'Send Regularisation' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </SuperAdminLayout>

  <!-- Access Restricted fallback for Non-SuperAdmin -->
  <component
    :is="authStore.isAdmin || authStore.isHR ? AdminLayout : UserLayout"
    v-else
  >
    <div class="mx-auto max-w-xl mt-16 p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
      <div class="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center shadow-inner">
        <ShieldAlert class="w-8 h-8" />
      </div>
      <h2 class="text-xl font-extrabold text-slate-900 dark:text-white">Super Admin Access Only</h2>
      <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
        Attendance policy, grace period thresholds, and department shift timing settings can only be managed by Super Administrators.
      </p>
      <div class="pt-2 flex items-center justify-center gap-3">
        <router-link
          to="/attendance"
          class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
        >
          View Attendance Records &rarr;
        </router-link>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useAttendancePolicyStore, type DepartmentShiftTiming, type RegularisationRecord } from '@/stores/attendancePolicyStore'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import UserLayout from '@/components/layout/UserLayout.vue'
import {
  Clock,
  ShieldCheck,
  ShieldAlert,
  Calendar,
  Mail,
  Fingerprint,
  RotateCcw,
  Save,
  CheckCircle,
  AlertTriangle,
  Percent,
  ArrowRight,
  Info,
  Sliders,
  Building,
  Plus,
  Edit3,
  FileText,
  Printer,
  ExternalLink,
  Download,
  BookOpen,
} from 'lucide-vue-next'

const authStore = useAuthStore()
const policyStore = useAttendancePolicyStore()
const router = useRouter()

const canEdit = computed(() => {
  return authStore.isSuperAdmin
})

const activeTab = ref('policy_guide')

const visibleTabs = computed(() => [
  { id: 'policy_guide', name: 'Official Policy & Rules', icon: BookOpen, badge: 'SOP' },
  { id: 'flowcharts', name: 'Visual SOP Flowcharts', icon: FileText, badge: 'PDF' },
  { id: 'grace_biometric', name: 'Grace Period & Biometrics', icon: Clock, badge: 'Core' },
  { id: 'allowances', name: 'Late & Early Allowances', icon: Percent, badge: 'Config' },
  { id: 'shifts', name: 'Department Shift Timings', icon: Building, badge: 'Schedules' },
  { id: 'regularisation', name: 'Technical Regularisation', icon: Mail, badge: 'Workflow' },
])

// Policy Form
const form = reactive({
  gracePeriodMinutes: 15,
  monthlyLateArrivalsAllowed: 3,
  lateArrivalThresholdMinutes: 60,
  monthlyEarlyOutAllowed: 1,
  earlyOutThresholdMinutes: 60,
  lateExceededDeduction: 'HALF_DAY_LEAVE',
  earlyOutExceededDeduction: 'HALF_DAY_LEAVE',
  missingBothPunchesAction: 'ABSENT',
  missingOnePunchAction: 'LATE_OR_EARLY',
  deductSalaryOnUnjustifiedAbsent: true,
  mandatoryBiometric: true,
  allowedBiometricMethods: 'THUMB_FACE',
  trackHeadAndRegionalOffices: true,
  hrEmails: 'hr@iriscommunications.com.pk',
  itEmails: 'it@iriscommunications.com.pk',
  regularisationNotifyHOD: true,
  regularisationNotifyLineManager: true,
})

// Timing Modal Form
const timingForm = reactive({
  id: '',
  name: '',
  category: 'GENERAL',
  monThuStart: '09:30',
  monThuEnd: '18:00',
  friStart: '09:30',
  friEnd: '18:00',
  satStart: '09:30',
  satEnd: '18:00',
  satWorkingType: 'ALTERNATE',
  sunWorkingType: 'OFF',
  notes: '',
})

// Review Modal State
const reviewComments = ref('')
const regularisationSubmitOpen = ref(false)

const newRegForm = reactive({
  regularisationType: 'TECHNICAL_ISSUE',
  date: new Date().toISOString().split('T')[0],
  reason: '',
  fieldAddress: '',
})

onMounted(async () => {
  if (!authStore.isSuperAdmin) {
    router.replace('/attendance')
    return
  }
  await policyStore.fetchPolicy()
  if (policyStore.policy) {
    Object.assign(form, policyStore.policy)
  }
  await policyStore.fetchDepartmentTimings()
  await policyStore.fetchRegularisations()
})

const handleSavePolicy = async () => {
  await policyStore.updatePolicy(form)
}

const handleRestoreDefaults = async () => {
  const success = await policyStore.restoreDefaults()
  if (success && policyStore.policy) {
    Object.assign(form, policyStore.policy)
  }
}

const openAddTimingModal = () => {
  policyStore.timingModalMode = 'create'
  policyStore.selectedTiming = null
  Object.assign(timingForm, {
    id: '',
    name: '',
    category: 'CUSTOM',
    monThuStart: '09:30',
    monThuEnd: '18:00',
    friStart: '09:30',
    friEnd: '18:00',
    satStart: '09:30',
    satEnd: '18:00',
    satWorkingType: 'ALTERNATE',
    sunWorkingType: 'OFF',
    notes: '',
  })
  policyStore.timingModalOpen = true
}

const openEditTimingModal = (timing: DepartmentShiftTiming) => {
  policyStore.timingModalMode = 'edit'
  policyStore.selectedTiming = timing
  Object.assign(timingForm, {
    id: timing.id,
    name: timing.name,
    category: timing.category,
    monThuStart: timing.monThuStart,
    monThuEnd: timing.monThuEnd,
    friStart: timing.friStart,
    friEnd: timing.friEnd,
    satStart: timing.satStart,
    satEnd: timing.satEnd,
    satWorkingType: timing.satWorkingType,
    sunWorkingType: timing.sunWorkingType,
    notes: timing.notes || '',
  })
  policyStore.timingModalOpen = true
}

const saveTimingModal = async () => {
  if (policyStore.timingModalMode === 'create') {
    await policyStore.createDepartmentTiming(timingForm)
  } else if (policyStore.selectedTiming) {
    await policyStore.updateDepartmentTiming(policyStore.selectedTiming.id, timingForm)
  }
}

const openReviewModal = (record: RegularisationRecord) => {
  policyStore.selectedRegularisation = record
  reviewComments.value = ''
  policyStore.reviewModalOpen = true
}

const submitReview = async (status: 'APPROVED' | 'REJECTED') => {
  if (policyStore.selectedRegularisation) {
    await policyStore.reviewRegularisation(
      policyStore.selectedRegularisation.id,
      status,
      reviewComments.value
    )
  }
}

const openNewRegularisationModal = () => {
  newRegForm.reason = ''
  newRegForm.fieldAddress = ''
  newRegForm.date = new Date().toISOString().split('T')[0]
  regularisationSubmitOpen.value = true
}

const handleRegularisationSubmit = async () => {
  const success = await policyStore.submitRegularisation({
    date: newRegForm.date,
    regularisationType: newRegForm.regularisationType,
    reason: newRegForm.reason,
    fieldAddress: newRegForm.fieldAddress,
  })
  if (success) {
    regularisationSubmitOpen.value = false
  }
}

const formatTimeDisplay = (timeStr?: string) => {
  if (!timeStr) return '--:--'
  const [h, m] = timeStr.split(':')
  const hour = parseInt(h, 10)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const formattedHour = hour % 12 || 12
  return `${formattedHour}:${m} ${ampm}`
}

const formatRegularisationType = (type?: string) => {
  switch (type) {
    case 'TECHNICAL_ISSUE':
      return 'Technical Issue'
    case 'BIOMETRIC_GLITCH':
      return 'Biometric Glitch'
    case 'FIELD_WORK':
      return 'Field Work'
    case 'MISSING_PUNCH':
      return 'Missing Punch'
    default:
      return type || 'Regularisation'
  }
}
</script>
