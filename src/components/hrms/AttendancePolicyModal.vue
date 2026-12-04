<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[100000] flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-slate-900/75 backdrop-blur-sm animate-fade-in"
      @click.self="$emit('close')"
    >
      <div
        class="relative w-full max-w-5xl rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden"
      >
      <!-- Modal Header -->
      <div
        class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-5 text-white border-b border-slate-800 shrink-0"
      >
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span
                class="inline-flex items-center rounded-md bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-300 ring-1 ring-inset ring-indigo-500/30"
              >
                Official Company Policy
              </span>
              <span
                class="inline-flex items-center rounded-md bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-500/30"
              >
                Iris Communications
              </span>
            </div>
            <h2 class="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <BookOpen class="w-6 h-6 text-indigo-400" />
              Attendance Policy, Timings &amp; Guidelines
            </h2>
            <p class="text-xs sm:text-sm text-slate-300">
              Official SOP for attendance recording, punctuality grace period, monthly allowances, and deduction rules.
            </p>
          </div>

          <!-- Header Action Buttons -->
          <div class="flex items-center gap-2 self-start sm:self-center shrink-0">
            <a
              href="/attendance-policy-flowcharts.html?print=true"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-500/30 transition shadow-sm"
              title="Print or Save as PDF"
            >
              <Printer class="w-3.5 h-3.5 text-indigo-300" />
              <span class="hidden sm:inline">Print / PDF SOP</span>
            </a>

            <a
              href="/attendance-policy-flowcharts.html"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm"
              title="Open full interactive flowcharts"
            >
              <ExternalLink class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">Visual Flowcharts</span>
            </a>

            <button
              @click="$emit('close')"
              class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              aria-label="Close modal"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Quick Policy Metric Badges -->
        <div class="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div class="flex items-center gap-2">
            <Clock class="w-4 h-4 text-amber-400 shrink-0" />
            <span class="text-slate-300"><strong>Grace Period:</strong> 15 Minutes</span>
          </div>
          <div class="flex items-center gap-2">
            <Calendar class="w-4 h-4 text-indigo-400 shrink-0" />
            <span class="text-slate-300"><strong>Allowances:</strong> 3 Late &amp; 1 Early / Mo</span>
          </div>
          <div class="flex items-center gap-2">
            <Fingerprint class="w-4 h-4 text-emerald-400 shrink-0" />
            <span class="text-slate-300"><strong>Biometrics:</strong> Mandatory Thumb/Face</span>
          </div>
          <div class="flex items-center gap-2">
            <ShieldCheck class="w-4 h-4 text-blue-400 shrink-0" />
            <span class="text-slate-300"><strong>Penalty:</strong> 0.5 Day Leave per Exceed</span>
          </div>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 px-6 pt-3 shrink-0">
        <nav class="flex space-x-3 sm:space-x-6 overflow-x-auto no-scrollbar" aria-label="Tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="[
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-bold'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 hover:border-slate-300 font-medium',
              'whitespace-nowrap pb-3 px-2 border-b-2 text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer',
            ]"
          >
            <component :is="tab.icon" class="w-4 h-4" />
            <span>{{ tab.name }}</span>
          </button>
        </nav>
      </div>

      <!-- Modal Body (Scrollable) -->
      <div class="p-6 overflow-y-auto space-y-6 text-slate-800 dark:text-slate-200">
        <!-- TAB 1: Policy Overview & Core Rules -->
        <div v-show="activeTab === 'overview'" class="space-y-6 animate-fade-in">
          <!-- Scope and Purpose Card -->
          <div class="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40">
            <h3 class="text-sm font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-2 mb-2">
              <ShieldCheck class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              1. Scope &amp; Purpose
            </h3>
            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              This policy applies to all <strong>Iris Communications</strong> employees to record attendance, punctuality, and discipline. Biometric attendance (thumb impression or facial scanning) is <strong>mandatory for Time IN and Time OUT</strong> at both head and regional offices.
            </p>
          </div>

          <!-- Core Rules Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Grace Period Rule -->
            <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
              <div class="flex items-center gap-2">
                <span class="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400">
                  <Clock class="w-4 h-4" />
                </span>
                <div>
                  <h4 class="text-sm font-bold text-slate-900 dark:text-white">15-Minute Grace Period</h4>
                  <span class="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">Reporting Window</span>
                </div>
              </div>
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Employees are allowed a <strong>15-minute grace period</strong> after their official shift start time. Punching in within this window is recorded as <strong>On-Time</strong>. Punching in after the 15th minute is flagged as a <strong>Late Arrival</strong>.
              </p>
              <div class="mt-2 p-2 rounded bg-slate-50 dark:bg-slate-800/50 text-[11px] text-slate-500 dark:text-slate-400">
                • General Shift (9:30 AM): On-time up to <strong>9:45 AM</strong><br />
                • Research Wing (8:30 AM): On-time up to <strong>8:45 AM</strong>
              </div>
            </div>

            <!-- Monthly Allowances Rule -->
            <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
              <div class="flex items-center gap-2">
                <span class="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                  <Calendar class="w-4 h-4" />
                </span>
                <div>
                  <h4 class="text-sm font-bold text-slate-900 dark:text-white">Monthly Late &amp; Early Allowances</h4>
                  <span class="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">3 Late + 1 Early Out Free</span>
                </div>
              </div>
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Employees are permitted <strong>up to 3 late arrivals</strong> (within 60 minutes after grace period) and <strong>1 early departure</strong> (up to 60 minutes before shift end) per calendar month without penalty.
              </p>
              <div class="mt-2 p-2 rounded bg-slate-50 dark:bg-slate-800/50 text-[11px] text-slate-500 dark:text-slate-400">
                • 1st, 2nd, 3rd Late: Covered by free monthly allowance<br />
                • 1st Early Out: Covered by free monthly allowance
              </div>
            </div>

            <!-- Half-Day Leave Deduction Rule -->
            <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
              <div class="flex items-center gap-2">
                <span class="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400">
                  <AlertTriangle class="w-4 h-4" />
                </span>
                <div>
                  <h4 class="text-sm font-bold text-slate-900 dark:text-white">Leave Deductions</h4>
                  <span class="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">0.5 Day Leave per Violation</span>
                </div>
              </div>
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Starting from the <strong>4th late arrival</strong> or the <strong>2nd early departure</strong> in a month, each subsequent occurrence results in an automatic <strong>0.5-day leave deduction</strong>. If leave balance is exhausted, corresponding salary deduction applies.
              </p>
              <div class="mt-2 p-2 rounded bg-slate-50 dark:bg-slate-800/50 text-[11px] text-slate-500 dark:text-slate-400">
                • Arrival &gt;60m after grace period: Counts as <strong>Half-Day Leave</strong><br />
                • Departure &gt;60m before shift end: Counts as <strong>Half-Day Leave</strong>
              </div>
            </div>

            <!-- Missing Punches & Regularisation Rule -->
            <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
              <div class="flex items-center gap-2">
                <span class="p-2 rounded-lg bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400">
                  <Mail class="w-4 h-4" />
                </span>
                <div>
                  <h4 class="text-sm font-bold text-slate-900 dark:text-white">Missing Punches &amp; Regularisation</h4>
                  <span class="text-[11px] text-purple-600 dark:text-purple-400 font-semibold">Next Working Day Deadline</span>
                </div>
              </div>
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Missing both IN &amp; OUT punches without justification is treated as <strong>Absent</strong>. Missing one punch results in a late/early penalty. In case of biometric machine or power issues, regularisation must be submitted by the <strong>next working day</strong>.
              </p>
              <div class="mt-2 p-2 rounded bg-slate-50 dark:bg-slate-800/50 text-[11px] text-slate-500 dark:text-slate-400">
                • Must be approved by <strong>Line Manager</strong> and verified by <strong>HR</strong><br />
                • Requests after the next working day are not entertained
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 2: Shift Timings & Working Hours -->
        <div v-show="activeTab === 'timings'" class="space-y-6 animate-fade-in">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Building class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Official Department Working Hours &amp; Shift Timings
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Standard shift schedules applicable across all Iris Communications offices.
            </p>
          </div>

          <!-- Department Timings Comparison Cards -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Schedule 1: General Departments -->
            <div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
              <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 uppercase">
                    Core Departments
                  </span>
                  <h4 class="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                    General Departments
                  </h4>
                </div>
                <div class="text-right">
                  <span class="text-xs font-black text-indigo-600 dark:text-indigo-400">9:30 AM – 6:00 PM</span>
                  <p class="text-[10px] text-slate-400">8.5 Hours Shift</p>
                </div>
              </div>

              <div class="space-y-2 text-xs">
                <div class="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/40">
                  <span class="font-semibold text-slate-700 dark:text-slate-300">Monday – Thursday:</span>
                  <span class="font-mono font-bold text-slate-900 dark:text-white">9:30 AM – 6:00 PM</span>
                </div>
                <div class="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/40">
                  <span class="font-semibold text-slate-700 dark:text-slate-300">Fridays:</span>
                  <span class="font-mono font-bold text-slate-900 dark:text-white">9:30 AM – 6:00 PM</span>
                </div>
                <div class="flex items-center justify-between p-2 rounded bg-amber-50/60 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30">
                  <span class="font-semibold text-amber-800 dark:text-amber-300">Alternate Saturdays:</span>
                  <span class="font-mono font-bold text-amber-900 dark:text-amber-200">9:30 AM – 6:00 PM</span>
                </div>
                <div class="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/40 text-slate-400">
                  <span>Sundays:</span>
                  <span class="font-bold">Weekly OFF</span>
                </div>
              </div>

              <div class="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-xs">
                <span class="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-1">
                  <CheckCircle class="w-3.5 h-3.5" /> Punctuality Rules:
                </span>
                <p class="text-slate-600 dark:text-slate-300 text-[11px]">
                  • Punch between <strong>9:00 AM – 9:45 AM</strong> = On-Time<br />
                  • Punch between <strong>9:46 AM – 10:45 AM</strong> = Late Arrival (uses 1 allowance)<br />
                  • Punch after <strong>10:45 AM</strong> = Half-Day Leave
                </p>
              </div>
            </div>

            <!-- Schedule 2: Research Wing -->
            <div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
              <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 uppercase">
                    Admin Staff
                  </span>
                  <h4 class="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                    Research Wing &amp; Admin
                  </h4>
                </div>
                <div class="text-right">
                  <span class="text-xs font-black text-purple-600 dark:text-purple-400">8:30 AM – 6:00 PM</span>
                  <p class="text-[10px] text-slate-400">9.5 Hours Shift</p>
                </div>
              </div>

              <div class="space-y-2 text-xs">
                <div class="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/40">
                  <span class="font-semibold text-slate-700 dark:text-slate-300">Monday – Thursday:</span>
                  <span class="font-mono font-bold text-slate-900 dark:text-white">8:30 AM – 6:00 PM</span>
                </div>
                <div class="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/40">
                  <span class="font-semibold text-slate-700 dark:text-slate-300">Fridays:</span>
                  <span class="font-mono font-bold text-slate-900 dark:text-white">8:30 AM – 6:00 PM</span>
                </div>
                <div class="flex items-center justify-between p-2 rounded bg-amber-50/60 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30">
                  <span class="font-semibold text-amber-800 dark:text-amber-300">Alternate Saturdays:</span>
                  <span class="font-mono font-bold text-amber-900 dark:text-amber-200">8:30 AM – 6:00 PM</span>
                </div>
                <div class="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/40 text-slate-400">
                  <span>Sundays:</span>
                  <span class="font-bold">Weekly OFF</span>
                </div>
              </div>

              <div class="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/40 text-xs">
                <span class="font-bold text-blue-800 dark:text-blue-300 flex items-center gap-1.5 mb-1">
                  <CheckCircle class="w-3.5 h-3.5" /> Punctuality Rules:
                </span>
                <p class="text-slate-600 dark:text-slate-300 text-[11px]">
                  • Punch between <strong>8:00 AM – 8:45 AM</strong> = On-Time<br />
                  • Punch between <strong>8:46 AM – 9:45 AM</strong> = Late Arrival (uses 1 allowance)<br />
                  • Punch after <strong>9:45 AM</strong> = Half-Day Leave
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 3: Penalties & Deductions Breakdown -->
        <div v-show="activeTab === 'deductions'" class="space-y-6 animate-fade-in">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Percent class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Late Comings, Early Departures &amp; Deductions Scale
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Exact calculations for monthly allowances, grace threshold, and leave deduction penalties.
            </p>
          </div>

          <!-- Visual Deduction Steps Table -->
          <div class="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                    <th class="py-3 px-4">Occurrence / Event</th>
                    <th class="py-3 px-4">Condition</th>
                    <th class="py-3 px-4">Allowance / Status</th>
                    <th class="py-3 px-4">Deduction Penalty</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td class="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">On-Time Arrival</td>
                    <td class="py-3 px-4 text-slate-600 dark:text-slate-400">Within 15 mins grace period</td>
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                        Present (On-Time)
                      </span>
                    </td>
                    <td class="py-3 px-4 text-emerald-600 font-bold">No Deduction (0)</td>
                  </tr>

                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td class="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">Late Arrivals (1 to 3)</td>
                    <td class="py-3 px-4 text-slate-600 dark:text-slate-400">16 to 60 mins after official start</td>
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                        Late Arrival (Free)
                      </span>
                    </td>
                    <td class="py-3 px-4 text-slate-600 dark:text-slate-400">Covered by 3 free allowances/mo</td>
                  </tr>

                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/30 bg-rose-50/20 dark:bg-rose-950/10">
                    <td class="py-3 px-4 font-bold text-rose-700 dark:text-rose-400">4th Late Arrival &amp; Above</td>
                    <td class="py-3 px-4 text-slate-600 dark:text-slate-400">Each late coming after 3 free used</td>
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300">
                        Allowance Exceeded
                      </span>
                    </td>
                    <td class="py-3 px-4 text-rose-600 font-bold">0.5 Day Leave Deduction each</td>
                  </tr>

                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/30 bg-rose-50/30 dark:bg-rose-950/20">
                    <td class="py-3 px-4 font-bold text-rose-700 dark:text-rose-400">Severe Late (&gt;60 mins)</td>
                    <td class="py-3 px-4 text-slate-600 dark:text-slate-400">Arrival later than 10:45 AM (or 9:45 AM)</td>
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-200 text-rose-900 dark:bg-rose-900/60 dark:text-rose-200">
                        Half-Day Rule
                      </span>
                    </td>
                    <td class="py-3 px-4 text-rose-600 font-bold">0.5 Day Leave automatically</td>
                  </tr>

                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td class="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">1st Early Departure</td>
                    <td class="py-3 px-4 text-slate-600 dark:text-slate-400">Leaving up to 60 mins before shift end</td>
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                        Early Out (Free)
                      </span>
                    </td>
                    <td class="py-3 px-4 text-slate-600 dark:text-slate-400">Covered by 1 free allowance/mo</td>
                  </tr>

                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/30 bg-rose-50/20 dark:bg-rose-950/10">
                    <td class="py-3 px-4 font-bold text-rose-700 dark:text-rose-400">2nd Early Out &amp; Above</td>
                    <td class="py-3 px-4 text-slate-600 dark:text-slate-400">Each early out after 1 free used</td>
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300">
                        Allowance Exceeded
                      </span>
                    </td>
                    <td class="py-3 px-4 text-rose-600 font-bold">0.5 Day Leave Deduction each</td>
                  </tr>

                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/30 bg-rose-50/40 dark:bg-rose-950/30">
                    <td class="py-3 px-4 font-bold text-rose-800 dark:text-rose-300">Missing Both Punches</td>
                    <td class="py-3 px-4 text-slate-600 dark:text-slate-400">No biometric IN or OUT recorded</td>
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white">
                        ABSENT
                      </span>
                    </td>
                    <td class="py-3 px-4 text-rose-700 font-bold">Full Day Salary / Leave Deduction</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- TAB 4: Visual Flowcharts SOP -->
        <div v-show="activeTab === 'flowcharts'" class="space-y-6 animate-fade-in">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 class="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Standard Operating Procedure (SOP) Flowcharts
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Visual step-by-step decision workflows for daily attendance, monthly deductions, and regularisations.
              </p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <a
                href="/attendance-policy-flowcharts.html?print=true"
                target="_blank"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow transition"
              >
                <Printer class="w-3.5 h-3.5" />
                <span>Print / Save PDF SOP</span>
              </a>
              <a
                href="/attendance-policy-flowcharts.html"
                target="_blank"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
              >
                <ExternalLink class="w-3.5 h-3.5" />
                <span>Fullscreen View</span>
              </a>
            </div>
          </div>

          <!-- Embedded Visual Guide Cards -->
          <div class="space-y-6">
            <!-- Flowchart Card 1: Punctuality & Grace Period -->
            <div class="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span class="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center">1</span>
                  Daily Biometric Punch &amp; Grace Period Workflow
                </h4>
                <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">15 Mins Grace Rule</span>
              </div>

              <!-- Visual Flow Steps -->
              <div class="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-1">
                  <span class="font-bold text-slate-700 dark:text-slate-300 block">Step 1: Punch In</span>
                  <p class="text-slate-500 dark:text-slate-400 text-[11px]">Employee marks biometric thumb or facial punch at device.</p>
                </div>
                <div class="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 space-y-1">
                  <span class="font-bold text-emerald-800 dark:text-emerald-300 block">Within Grace Window</span>
                  <p class="text-slate-600 dark:text-slate-300 text-[11px]">Punch up to 9:45 AM (or 8:45 AM) &rarr; Marked <strong>On-Time (Present)</strong>.</p>
                </div>
                <div class="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 space-y-1">
                  <span class="font-bold text-amber-800 dark:text-amber-300 block">16 to 60 Mins Late</span>
                  <p class="text-slate-600 dark:text-slate-300 text-[11px]">Flagged as <strong>Late Arrival</strong>. Checked against monthly 3-late allowance.</p>
                </div>
                <div class="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 space-y-1">
                  <span class="font-bold text-rose-800 dark:text-rose-300 block">&gt;60 Mins Late</span>
                  <p class="text-slate-600 dark:text-slate-300 text-[11px]">Late arrival exceeds 1 hr &rarr; Automatically marked <strong>Half-Day Leave</strong>.</p>
                </div>
              </div>
            </div>

            <!-- Flowchart Card 2: Monthly Allowances & Deductions -->
            <div class="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span class="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 text-xs font-bold flex items-center justify-center">2</span>
                  Monthly Allowances &amp; Half-Day Leave Deduction Workflow
                </h4>
                <span class="text-xs font-semibold text-rose-600 dark:text-rose-400">0.5 Day / Violation</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div class="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 space-y-1">
                  <span class="font-bold text-emerald-800 dark:text-emerald-300 block">1st to 3rd Late Coming</span>
                  <p class="text-slate-600 dark:text-slate-300 text-[11px]">Free allowances active. Zero deduction applied.</p>
                </div>
                <div class="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 space-y-1">
                  <span class="font-bold text-amber-800 dark:text-amber-300 block">1st Early Departure</span>
                  <p class="text-slate-600 dark:text-slate-300 text-[11px]">Free allowance active (up to 60m before end). Zero deduction applied.</p>
                </div>
                <div class="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 space-y-1">
                  <span class="font-bold text-rose-800 dark:text-rose-300 block">4th Late or 2nd Early Out</span>
                  <p class="text-slate-600 dark:text-slate-300 text-[11px]"><strong>0.5 Day Leave Deduction</strong> automatically deducted for each subsequent occurrence.</p>
                </div>
              </div>
            </div>

            <!-- Flowchart Card 3: Technical Issue Regularisation -->
            <div class="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
              <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span class="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-xs font-bold flex items-center justify-center">3</span>
                  Technical Glitch / Regularisation Procedure
                </h4>
                <span class="text-xs font-semibold text-blue-600 dark:text-blue-400">Next Working Day</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-1">
                  <span class="font-bold text-slate-700 dark:text-slate-300 block">1. Technical Event</span>
                  <p class="text-slate-500 dark:text-slate-400 text-[11px]">Machine offline, power outage, or biometric sensor error occurs.</p>
                </div>
                <div class="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/40 space-y-1">
                  <span class="font-bold text-blue-800 dark:text-blue-300 block">2. Submit Request</span>
                  <p class="text-slate-600 dark:text-slate-300 text-[11px]">Submit HRMS regularisation request by the <strong>next working day</strong>.</p>
                </div>
                <div class="p-3 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/40 space-y-1">
                  <span class="font-bold text-purple-800 dark:text-purple-300 block">3. Line Manager Approval</span>
                  <p class="text-slate-600 dark:text-slate-300 text-[11px]">Line Manager reviews, verifies physical presence, and approves request.</p>
                </div>
                <div class="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 space-y-1">
                  <span class="font-bold text-emerald-800 dark:text-emerald-300 block">4. HR Audit &amp; Rectify</span>
                  <p class="text-slate-600 dark:text-slate-300 text-[11px]">HR approves and attendance record is rectified with zero penalty.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Info class="w-4 h-4 text-indigo-500 shrink-0" />
          <span>Need technical regularisation? Go to <strong>Attendance</strong> or <strong>Leave Management</strong> to submit a request.</span>
        </div>

        <div class="flex items-center gap-2.5 self-end sm:self-auto">
          <!-- Optional Link to Settings Engine strictly for SuperAdmin -->
          <router-link
            v-if="authStore.isSuperAdmin"
            to="/attendance-policy-settings"
            @click="$emit('close')"
            class="text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition"
          >
            ⚙️ Configure Settings Engine &rarr;
          </router-link>

          <button
            @click="$emit('close')"
            type="button"
            class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-sm"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import {
  Clock,
  ShieldCheck,
  Calendar,
  FileText,
  CheckCircle,
  AlertTriangle,
  Percent,
  Building,
  Printer,
  ExternalLink,
  X,
  BookOpen,
  Fingerprint,
  Mail,
  Info,
} from 'lucide-vue-next'

const emit = defineEmits(['close'])

const authStore = useAuthStore()

const activeTab = ref<'overview' | 'timings' | 'deductions' | 'flowcharts'>('overview')

const tabs = [
  { id: 'overview', name: 'Policy Overview & Rules', icon: BookOpen },
  { id: 'timings', name: 'Shift Timings & Schedules', icon: Building },
  { id: 'deductions', name: 'Late/Early & Deduction Scale', icon: Percent },
  { id: 'flowcharts', name: 'Visual SOP Flowcharts', icon: FileText },
] as const

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
  document.body.style.overflow = 'hidden'
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  document.body.style.overflow = ''
})
</script>
