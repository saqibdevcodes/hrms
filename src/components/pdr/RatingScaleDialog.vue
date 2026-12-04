<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[99999] overflow-y-auto"
        @click.self="closeDialog"
      >
        <!-- Backdrop -->
        <div class="fixed inset-0 bg-black/50 backdrop-blur-[1px]" @click="closeDialog"></div>

        <div class="relative flex min-h-screen items-center justify-center p-3 sm:p-4">
          <!-- Dialog -->
          <div
            class="relative w-full max-w-6xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-800 max-h-[94vh]"
          >
            <!-- Header -->
            <div
              class="sticky top-0 z-20 bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-4 sm:px-6"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="flex min-w-0 items-start gap-3">
                  <div class="mt-0.5 rounded-lg bg-white/15 p-2 text-white">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>

                  <div class="min-w-0">
                    <h2 class="text-xl font-bold leading-tight text-white sm:text-2xl">
                      PDR Instructions, Rating & Calculation Guide
                    </h2>
                    <p class="mt-1 text-sm text-white/80">
                      A simple guide to rating yourself and understanding how your final PDR score is calculated.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  @click="closeDialog"
                  class="flex-shrink-0 rounded-full p-2 text-white transition-colors hover:bg-white/20"
                  aria-label="Close instructions"
                >
                  <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

            <!-- Scrollable Content -->
            <div class="max-h-[calc(94vh-132px)] overflow-y-auto bg-gray-50/60 p-4 dark:bg-gray-950/20 sm:p-6">
              <!-- 1. Quick Overview -->
              <section class="mb-6">
                <div
                  class="rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900/70 dark:bg-blue-900/15 sm:p-5"
                >
                  <div class="flex items-start gap-3">
                    <div class="rounded-full bg-blue-600 p-2 text-white">
                      <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h3 class="text-lg font-bold text-blue-950 dark:text-blue-200">
                        How the PDR works — in one minute
                      </h3>
                      <p class="mt-1 text-sm leading-6 text-blue-900/80 dark:text-blue-300/90">
                        You rate yourself from <strong>1 to 7</strong> in two sections. Your line manager later rates the same sections independently. The system calculates an employee score, a manager score, and—after both assessments are available—a combined score.
                      </p>
                    </div>
                  </div>

                  <div class="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <div
                      v-for="item in quickOverview"
                      :key="item.title"
                      class="rounded-xl border border-blue-100 bg-white p-4 dark:border-blue-900/60 dark:bg-gray-900"
                    >
                      <p class="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        {{ item.eyebrow }}
                      </p>
                      <p class="mt-1 font-bold text-gray-900 dark:text-white">{{ item.title }}</p>
                      <p class="mt-1 text-sm leading-5 text-gray-600 dark:text-gray-400">
                        {{ item.description }}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 2. What the employee should do -->
              <section class="mb-6">
                <SectionTitle
                  number="1"
                  title="What you need to do"
                  description="Complete your self-assessment first. Use evidence from the full review period rather than rating from memory or recent events only."
                />

                <div class="grid gap-3 md:grid-cols-3">
                  <div
                    v-for="(step, index) in employeeSteps"
                    :key="step.title"
                    class="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
                  >
                    <div class="flex items-center gap-3">
                      <span
                        class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                      >
                        {{ index + 1 }}
                      </span>
                      <h4 class="font-semibold text-gray-900 dark:text-white">{{ step.title }}</h4>
                    </div>
                    <p class="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-400">
                      {{ step.description }}
                    </p>
                  </div>
                </div>
              </section>

              <!-- 3. Rating Scale -->
              <section class="mb-6">
                <SectionTitle
                  number="2"
                  title="Choose the correct rating: 1–7"
                  description="Use the same rating meaning for both Personal Qualities and Goals & Tasks. A higher number means stronger performance."
                />

                <div
                  class="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900 dark:border-amber-900/60 dark:bg-amber-900/15 dark:text-amber-300"
                >
                  <strong>Important:</strong> Do not treat 4 as a poor score. A rating of <strong>4 = Good / Meets Expectations</strong>. Ratings 5–7 indicate performance above the expected level, while ratings 1–3 indicate varying levels of improvement required.
                </div>

                <div class="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                  <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead class="bg-gray-100 dark:bg-gray-900">
                      <tr>
                        <th class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                          Rating
                        </th>
                        <th class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                          Meaning
                        </th>
                        <th class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                          When to use it
                        </th>
                        <th class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                          Level
                        </th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                      <tr v-for="scale in ratingScales" :key="scale.rating" :class="scale.bgClass">
                        <td class="whitespace-nowrap px-4 py-4 align-top">
                          <span :class="scale.badgeClass" class="inline-flex min-w-9 justify-center rounded-full px-3 py-1 text-sm font-bold">
                            {{ scale.rating }}
                          </span>
                        </td>
                        <td class="px-4 py-4 align-top">
                          <p class="font-semibold text-gray-900 dark:text-white">{{ scale.title }}</p>
                        </td>
                        <td class="px-4 py-4 align-top">
                          <p class="max-w-2xl text-sm leading-6 text-gray-600 dark:text-gray-400">
                            {{ scale.description }}
                          </p>
                        </td>
                        <td class="whitespace-nowrap px-4 py-4 align-top">
                          <span :class="scale.levelClass" class="inline-flex rounded-md px-3 py-1 text-xs font-medium">
                            {{ scale.level }}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <!-- 4. Weightage -->
              <section class="mb-6">
                <SectionTitle
                  number="3"
                  title="Understand the two PDR sections"
                  description="The two sections do not contribute equally. Personal Qualities contributes 30 points and Goals & Tasks contributes 70 points to the final score."
                />

                <div class="grid gap-4 lg:grid-cols-2">
                  <div class="rounded-2xl border border-purple-200 bg-purple-50 p-5 dark:border-purple-900/60 dark:bg-purple-900/15">
                    <div class="flex items-center justify-between gap-4">
                      <div>
                        <p class="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">Part 1</p>
                        <h4 class="mt-1 text-lg font-bold text-purple-950 dark:text-purple-200">Personal Qualities</h4>
                      </div>
                      <div class="rounded-xl bg-purple-600 px-4 py-2 text-center text-white">
                        <div class="text-2xl font-black">30%</div>
                        <div class="text-[11px] uppercase tracking-wider text-white/80">of final score</div>
                      </div>
                    </div>

                    <div class="mt-4 space-y-2 text-sm leading-6 text-purple-950/80 dark:text-purple-300/90">
                      <p><strong>Number of factors:</strong> 13</p>
                      <p><strong>Maximum rating per factor:</strong> 7</p>
                      <p><strong>Maximum raw score:</strong> 13 × 7 = <strong>91</strong></p>
                      <p><strong>Maximum weighted contribution:</strong> <strong>30 points</strong></p>
                    </div>
                  </div>

                  <div class="rounded-2xl border border-green-200 bg-green-50 p-5 dark:border-green-900/60 dark:bg-green-900/15">
                    <div class="flex items-center justify-between gap-4">
                      <div>
                        <p class="text-xs font-bold uppercase tracking-wider text-green-600 dark:text-green-400">Part 2</p>
                        <h4 class="mt-1 text-lg font-bold text-green-950 dark:text-green-200">Goals & Tasks</h4>
                      </div>
                      <div class="rounded-xl bg-green-600 px-4 py-2 text-center text-white">
                        <div class="text-2xl font-black">70%</div>
                        <div class="text-[11px] uppercase tracking-wider text-white/80">of final score</div>
                      </div>
                    </div>

                    <div class="mt-4 space-y-2 text-sm leading-6 text-green-950/80 dark:text-green-300/90">
                      <p><strong>Number of goals:</strong> Depends on your PDR</p>
                      <p><strong>Maximum rating per goal:</strong> 7</p>
                      <p><strong>Maximum raw score:</strong> Number of goals × 7</p>
                      <p><strong>Maximum weighted contribution:</strong> <strong>70 points</strong></p>
                    </div>
                  </div>
                </div>

                <div class="mt-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p class="font-semibold text-gray-900 dark:text-white">Final PDR weightage</p>
                      <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Personal Qualities and Goals are converted into weighted points before being added together.
                      </p>
                    </div>
                    <div class="flex items-center gap-2 text-center font-bold">
                      <span class="rounded-lg bg-purple-100 px-3 py-2 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">30</span>
                      <span class="text-gray-400">+</span>
                      <span class="rounded-lg bg-green-100 px-3 py-2 text-green-700 dark:bg-green-900/30 dark:text-green-300">70</span>
                      <span class="text-gray-400">=</span>
                      <span class="rounded-lg bg-gray-900 px-3 py-2 text-white">100</span>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 5. What each score means -->
              <section class="mb-6">
                <SectionTitle
                  number="4"
                  title="Know what each number means"
                  description="The system shows different types of scores. They are related, but they are not the same thing."
                />

                <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  <div
                    v-for="item in scoreDefinitions"
                    :key="item.title"
                    class="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
                  >
                    <p class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {{ item.label }}
                    </p>
                    <h4 class="mt-1 font-bold text-gray-900 dark:text-white">{{ item.title }}</h4>
                    <p class="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">{{ item.description }}</p>
                  </div>
                </div>
              </section>

              <!-- 6. Formula -->
              <section class="mb-6">
                <SectionTitle
                  number="5"
                  title="How your score is calculated"
                  description="The same three-step calculation is used separately for the employee and the manager."
                />

                <div class="grid gap-4 lg:grid-cols-3">
                  <FormulaCard
                    step="Step 1"
                    title="Convert raw score to percentage"
                    formula="Raw Score ÷ Maximum Raw Score × 100"
                    example="Example: 77 ÷ 91 × 100 = 84.6%"
                    tone="indigo"
                  />
                  <FormulaCard
                    step="Step 2"
                    title="Apply the section weightage"
                    formula="Section % × Section Weight"
                    example="Example: 84.6% × 30 = 25.38 / 30"
                    tone="purple"
                  />
                  <FormulaCard
                    step="Step 3"
                    title="Add the two weighted sections"
                    formula="Part 1 Weighted + Part 2 Weighted"
                    example="Example: 25.38 + 61.43 = 86.81 / 100"
                    tone="emerald"
                  />
                </div>
              </section>

              <!-- 7. Detailed Employee Example -->
              <section class="mb-6">
                <SectionTitle
                  number="6"
                  title="Worked example: Employee self-assessment"
                  description="This example uses 13 Personal Quality factors and 7 Goals. Your actual Goals maximum may differ if your PDR contains a different number of goals."
                />

                <div class="overflow-hidden rounded-2xl border border-blue-200 bg-white dark:border-blue-900/60 dark:bg-gray-800">
                  <div class="bg-blue-600 px-5 py-4 text-white">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 class="font-bold">Employee Calculation Example</h4>
                        <p class="mt-0.5 text-xs text-white/80">Example values only — the system calculates your actual values automatically.</p>
                      </div>
                      <span class="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">Self-Assessment</span>
                    </div>
                  </div>

                  <div class="p-4 sm:p-5">
                    <div class="grid gap-4 lg:grid-cols-2">
                      <CalculationExampleCard
                        title="Part 1 — Personal Qualities"
                        weight="30%"
                        raw="77 / 91"
                        percentage="84.6%"
                        weighted="25.38 / 30"
                        formula1="77 ÷ 91 × 100 = 84.6%"
                        formula2="84.6% × 30 = 25.38"
                        tone="purple"
                      />

                      <CalculationExampleCard
                        title="Part 2 — Goals & Tasks"
                        weight="70%"
                        raw="43 / 49"
                        percentage="87.8%"
                        weighted="61.43 / 70"
                        formula1="43 ÷ 49 × 100 = 87.8%"
                        formula2="87.8% × 70 = 61.43"
                        tone="green"
                      />
                    </div>

                    <div class="mt-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 p-5 text-center text-white">
                      <p class="text-xs font-bold uppercase tracking-[0.16em] text-white/75">Employee Overall Score</p>
                      <p class="mt-2 text-2xl font-black sm:text-3xl">25.38 + 61.43 = 86.81 / 100</p>
                      <p class="mt-2 text-sm text-white/80">
                        The overall is not 84.6% + 87.8%. The system first applies the 30/70 section weightage, then adds the weighted points.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 8. Manager and Combined -->
              <section class="mb-6">
                <SectionTitle
                  number="7"
                  title="How the manager and combined scores work"
                  description="Employee and manager assessments remain separate. The combined result is only calculated after manager ratings are available."
                />

                <div class="grid gap-4 lg:grid-cols-2">
                  <div class="rounded-2xl border border-violet-200 bg-violet-50 p-5 dark:border-violet-900/60 dark:bg-violet-900/15">
                    <p class="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">Manager Assessment</p>
                    <h4 class="mt-1 text-lg font-bold text-violet-950 dark:text-violet-200">Calculated independently</h4>
                    <p class="mt-3 text-sm leading-6 text-violet-950/80 dark:text-violet-300/90">
                      The line manager uses the same 1–7 rating scale. The manager's Personal Qualities score is calculated out of 30, the manager's Goals score is calculated out of 70, and the two are added to produce a separate manager overall score out of 100.
                    </p>
                    <div class="mt-4 rounded-xl border border-violet-200 bg-white/70 p-4 text-sm dark:border-violet-900/60 dark:bg-gray-900/40">
                      <p class="font-semibold text-gray-900 dark:text-white">Manager Overall</p>
                      <p class="mt-1 text-gray-600 dark:text-gray-400">
                        Manager Part 1 Weighted + Manager Part 2 Weighted = Manager Overall / 100
                      </p>
                    </div>
                  </div>

                  <div class="rounded-2xl border border-cyan-200 bg-cyan-50 p-5 dark:border-cyan-900/60 dark:bg-cyan-900/15">
                    <p class="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">Combined Result</p>
                    <h4 class="mt-1 text-lg font-bold text-cyan-950 dark:text-cyan-200">Employee + Manager, equally combined</h4>
                    <p class="mt-3 text-sm leading-6 text-cyan-950/80 dark:text-cyan-300/90">
                      Once both assessments exist, the employee and manager section results are combined equally. The system first combines each section, applies that section's 30% or 70% weightage, and then adds the two weighted section scores.
                    </p>
                    <div class="mt-4 space-y-3 rounded-xl border border-cyan-200 bg-white/70 p-4 text-sm dark:border-cyan-900/60 dark:bg-gray-900/40">
                      <div>
                        <p class="font-semibold text-gray-900 dark:text-white">Combined Section Percentage</p>
                        <p class="mt-1 text-gray-600 dark:text-gray-400">
                          (Employee Raw + Manager Raw) ÷ (2 × Section Maximum) × 100
                        </p>
                      </div>
                      <div>
                        <p class="font-semibold text-gray-900 dark:text-white">Combined Overall</p>
                        <p class="mt-1 text-gray-600 dark:text-gray-400">
                          Combined Part 1 Weighted + Combined Part 2 Weighted
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="mt-4 rounded-xl border border-gray-200 bg-white p-4 text-sm leading-6 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
                  <strong class="text-gray-900 dark:text-white">Simple way to understand it:</strong>
                  because employee and manager are combined equally and use the same 30/70 section weights, the final combined overall is also the average of the employee overall and manager overall.
                </div>
              </section>

              <!-- 9. Full Comparison -->
              <section class="mb-6">
                <SectionTitle
                  number="8"
                  title="Complete example: Employee, Manager & Combined"
                  description="This table shows how the same PDR can produce three clearly separated results."
                />

                <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                  <div class="overflow-x-auto">
                    <table class="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-700">
                      <thead class="bg-gray-900 text-white">
                        <tr>
                          <th class="px-4 py-3 text-left font-semibold">Assessment</th>
                          <th class="px-4 py-3 text-center font-semibold">Personal Qualities</th>
                          <th class="px-4 py-3 text-center font-semibold">Goals & Tasks</th>
                          <th class="px-4 py-3 text-center font-semibold">Overall</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                        <tr>
                          <td class="px-4 py-4">
                            <p class="font-bold text-blue-700 dark:text-blue-300">Employee</p>
                            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Self-assessment</p>
                          </td>
                          <td class="px-4 py-4 text-center">
                            <p class="font-semibold text-gray-900 dark:text-white">25.38 / 30</p>
                            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">84.6%</p>
                          </td>
                          <td class="px-4 py-4 text-center">
                            <p class="font-semibold text-gray-900 dark:text-white">61.43 / 70</p>
                            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">87.8%</p>
                          </td>
                          <td class="px-4 py-4 text-center text-lg font-black text-blue-700 dark:text-blue-300">86.81 / 100</td>
                        </tr>

                        <tr>
                          <td class="px-4 py-4">
                            <p class="font-bold text-violet-700 dark:text-violet-300">Manager</p>
                            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Line manager assessment</p>
                          </td>
                          <td class="px-4 py-4 text-center">
                            <p class="font-semibold text-gray-900 dark:text-white">26.04 / 30</p>
                            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">86.8%</p>
                          </td>
                          <td class="px-4 py-4 text-center">
                            <p class="font-semibold text-gray-900 dark:text-white">64.29 / 70</p>
                            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">91.8%</p>
                          </td>
                          <td class="px-4 py-4 text-center text-lg font-black text-violet-700 dark:text-violet-300">90.33 / 100</td>
                        </tr>

                        <tr class="bg-emerald-50 dark:bg-emerald-900/15">
                          <td class="px-4 py-4">
                            <p class="font-black text-emerald-800 dark:text-emerald-300">Combined</p>
                            <p class="mt-1 text-xs text-emerald-700/70 dark:text-emerald-400/80">Equal employee + manager combination</p>
                          </td>
                          <td class="px-4 py-4 text-center">
                            <p class="font-bold text-emerald-800 dark:text-emerald-300">25.71 / 30</p>
                            <p class="mt-1 text-xs text-emerald-700/70 dark:text-emerald-400/80">85.7%</p>
                          </td>
                          <td class="px-4 py-4 text-center">
                            <p class="font-bold text-emerald-800 dark:text-emerald-300">62.86 / 70</p>
                            <p class="mt-1 text-xs text-emerald-700/70 dark:text-emerald-400/80">89.8%</p>
                          </td>
                          <td class="px-4 py-4 text-center text-xl font-black text-emerald-800 dark:text-emerald-300">88.57%</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div class="border-t border-gray-200 bg-gray-50 px-4 py-3 text-xs leading-5 text-gray-500 dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-400">
                    Combined results are shown only after manager ratings are available. Until then, the employee's own score remains visible separately.
                  </div>
                </div>
              </section>

              <!-- 10. Performance Bands -->
              <section class="mb-6">
                <SectionTitle
                  number="9"
                  title="How the overall score becomes a performance label"
                  description="After the overall score is calculated out of 100, the system maps that score to the performance band below."
                />

                <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <div
                    v-for="band in performanceBands"
                    :key="band.label"
                    :class="band.className"
                    class="rounded-xl border p-4"
                  >
                    <div class="flex items-center justify-between gap-3">
                      <p class="font-bold">{{ band.label }}</p>
                      <span class="rounded-full bg-white/60 px-2 py-1 text-xs font-bold dark:bg-black/10">
                        {{ band.range }}
                      </span>
                    </div>
                    <p class="mt-2 text-xs leading-5 opacity-80">{{ band.description }}</p>
                  </div>
                </div>
              </section>

              <!-- 11. Important Reminders -->
              <section>
                <SectionTitle
                  number="10"
                  title="Important reminders before submitting"
                  description="Use these checks to make your self-assessment fair, useful, and easy for your manager to review."
                />

                <div class="grid gap-3 md:grid-cols-2">
                  <div
                    v-for="reminder in reminders"
                    :key="reminder.title"
                    class="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-900/15"
                  >
                    <div class="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white">✓</div>
                    <div>
                      <p class="font-semibold text-amber-950 dark:text-amber-300">{{ reminder.title }}</p>
                      <p class="mt-1 text-sm leading-6 text-amber-900/80 dark:text-amber-400">{{ reminder.description }}</p>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <!-- Footer -->
            <div class="sticky bottom-0 z-20 border-t border-gray-200 bg-white px-5 py-4 dark:border-gray-700 dark:bg-gray-900 sm:px-6">
              <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p class="text-xs leading-5 text-gray-500 dark:text-gray-400">
                  Your scores are calculated automatically. Focus on choosing the most accurate rating and adding meaningful remarks.
                </p>
                <button
                  type="button"
                  @click="closeDialog"
                  class="inline-flex flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  I Understand — Start PDR
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { defineComponent, h } from 'vue'

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const closeDialog = () => {
  emit('update:modelValue', false)
}

const SectionTitle = defineComponent({
  props: {
    number: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
  },
  setup(componentProps) {
    return () =>
      h('div', { class: 'mb-4 flex items-start gap-3' }, [
        h(
          'span',
          {
            class:
              'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-900 text-sm font-bold text-white dark:bg-white dark:text-gray-900',
          },
          componentProps.number,
        ),
        h('div', {}, [
          h('h3', { class: 'text-xl font-bold text-gray-900 dark:text-white' }, componentProps.title),
          h(
            'p',
            { class: 'mt-1 max-w-4xl text-sm leading-6 text-gray-600 dark:text-gray-400' },
            componentProps.description,
          ),
        ]),
      ])
  },
})

const FormulaCard = defineComponent({
  props: {
    step: { type: String, required: true },
    title: { type: String, required: true },
    formula: { type: String, required: true },
    example: { type: String, required: true },
    tone: { type: String, required: true },
  },
  setup(componentProps) {
    const tones: Record<string, { box: string; label: string; formula: string }> = {
      indigo: {
        box: 'border-indigo-200 bg-indigo-50 dark:border-indigo-900/60 dark:bg-indigo-900/15',
        label: 'text-indigo-600 dark:text-indigo-400',
        formula: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-900/40 dark:text-indigo-200',
      },
      purple: {
        box: 'border-purple-200 bg-purple-50 dark:border-purple-900/60 dark:bg-purple-900/15',
        label: 'text-purple-600 dark:text-purple-400',
        formula: 'bg-purple-100 text-purple-900 dark:bg-purple-900/40 dark:text-purple-200',
      },
      emerald: {
        box: 'border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-900/15',
        label: 'text-emerald-600 dark:text-emerald-400',
        formula: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200',
      },
    }

    return () => {
      const tone = tones[componentProps.tone] || tones.indigo
      return h('div', { class: `rounded-2xl border p-4 ${tone.box}` }, [
        h('p', { class: `text-xs font-bold uppercase tracking-wider ${tone.label}` }, componentProps.step),
        h('h4', { class: 'mt-1 font-bold text-gray-900 dark:text-white' }, componentProps.title),
        h('div', { class: `mt-3 rounded-lg p-3 text-sm font-semibold ${tone.formula}` }, componentProps.formula),
        h('p', { class: 'mt-3 text-xs leading-5 text-gray-600 dark:text-gray-400' }, componentProps.example),
      ])
    }
  },
})

const CalculationExampleCard = defineComponent({
  props: {
    title: { type: String, required: true },
    weight: { type: String, required: true },
    raw: { type: String, required: true },
    percentage: { type: String, required: true },
    weighted: { type: String, required: true },
    formula1: { type: String, required: true },
    formula2: { type: String, required: true },
    tone: { type: String, required: true },
  },
  setup(componentProps) {
    const tones: Record<string, { box: string; badge: string }> = {
      purple: {
        box: 'border-purple-200 bg-purple-50 dark:border-purple-900/60 dark:bg-purple-900/15',
        badge: 'bg-purple-600',
      },
      green: {
        box: 'border-green-200 bg-green-50 dark:border-green-900/60 dark:bg-green-900/15',
        badge: 'bg-green-600',
      },
    }

    return () => {
      const tone = tones[componentProps.tone] || tones.purple
      return h('div', { class: `rounded-xl border p-4 ${tone.box}` }, [
        h('div', { class: 'flex items-start justify-between gap-3' }, [
          h('h5', { class: 'font-bold text-gray-900 dark:text-white' }, componentProps.title),
          h('span', { class: `rounded-full px-3 py-1 text-xs font-bold text-white ${tone.badge}` }, componentProps.weight),
        ]),
        h('div', { class: 'mt-4 grid grid-cols-3 gap-2' }, [
          h('div', { class: 'rounded-lg bg-white/70 p-3 text-center dark:bg-gray-900/40' }, [
            h('p', { class: 'text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400' }, 'Raw'),
            h('p', { class: 'mt-1 font-black text-gray-900 dark:text-white' }, componentProps.raw),
          ]),
          h('div', { class: 'rounded-lg bg-white/70 p-3 text-center dark:bg-gray-900/40' }, [
            h('p', { class: 'text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400' }, 'Percentage'),
            h('p', { class: 'mt-1 font-black text-gray-900 dark:text-white' }, componentProps.percentage),
          ]),
          h('div', { class: 'rounded-lg bg-white/70 p-3 text-center dark:bg-gray-900/40' }, [
            h('p', { class: 'text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400' }, 'Weighted'),
            h('p', { class: 'mt-1 font-black text-gray-900 dark:text-white' }, componentProps.weighted),
          ]),
        ]),
        h('div', { class: 'mt-4 space-y-1 text-xs leading-5 text-gray-600 dark:text-gray-400' }, [
          h('p', {}, componentProps.formula1),
          h('p', {}, componentProps.formula2),
        ]),
      ])
    }
  },
})

const quickOverview = [
  {
    eyebrow: 'Ratings',
    title: '1 to 7 scale',
    description: 'You and your manager use the same rating scale for every factor and goal.',
  },
  {
    eyebrow: 'Part 1',
    title: 'Personal Qualities — 30%',
    description: 'Behavioral competencies, work ethics, collaboration and professional qualities.',
  },
  {
    eyebrow: 'Part 2',
    title: 'Goals & Tasks — 70%',
    description: 'Achievement of agreed objectives, outputs, responsibilities and deliverables.',
  },
  {
    eyebrow: 'Final Result',
    title: 'Overall — 100%',
    description: 'Employee and manager scores are shown separately, then combined after manager assessment.',
  },
]

const employeeSteps = [
  {
    title: 'Rate each item',
    description: 'Select a rating from 1 to 7 that best reflects your performance during the entire review period.',
  },
  {
    title: 'Support your rating',
    description: 'Use remarks to mention achievements, examples, results, challenges, evidence or context where useful.',
  },
  {
    title: 'Review before submitting',
    description: 'Check that every rating is complete and consistent with the rating definitions before submitting your PDR.',
  },
]

const scoreDefinitions = [
  {
    label: 'A',
    title: 'Raw Score',
    description: 'The sum of the 1–7 ratings you selected. Example: 77 out of a possible 91.',
  },
  {
    label: 'B',
    title: 'Section Percentage',
    description: 'Your raw score converted to a percentage so sections with different numbers of items can be compared fairly.',
  },
  {
    label: 'C',
    title: 'Weighted Score',
    description: 'The section percentage converted into its official PDR contribution: out of 30 for Part 1 or out of 70 for Part 2.',
  },
  {
    label: 'D',
    title: 'Overall Score',
    description: 'Part 1 weighted score plus Part 2 weighted score. The final result is out of 100.',
  },
]

const ratingScales = [
  {
    rating: 7,
    title: 'Outstanding',
    description: 'Use when performance consistently and significantly exceeds expectations and demonstrates exceptional results across the relevant area.',
    level: 'Exceptional',
    bgClass: 'bg-emerald-50/70 dark:bg-emerald-900/10',
    badgeClass: 'bg-emerald-600 text-white',
    levelClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
  },
  {
    rating: 6,
    title: 'Excellent',
    description: 'Use when performance frequently exceeds expectations and consistently delivers superior-quality work with minimal guidance.',
    level: 'Exceeds Expectations',
    bgClass: 'bg-green-50/70 dark:bg-green-900/10',
    badgeClass: 'bg-green-600 text-white',
    levelClass: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
  },
  {
    rating: 5,
    title: 'Very Good',
    description: 'Use when performance consistently meets expectations and often goes beyond them with strong, reliable results.',
    level: 'Above Average',
    bgClass: 'bg-lime-50/70 dark:bg-lime-900/10',
    badgeClass: 'bg-lime-600 text-white',
    levelClass: 'bg-lime-100 text-lime-800 dark:bg-lime-900/50 dark:text-lime-300',
  },
  {
    rating: 4,
    title: 'Good',
    description: 'Use when the employee reliably meets the expected standard and performs the responsibility satisfactorily and consistently.',
    level: 'Meets Expectations',
    bgClass: 'bg-yellow-50/70 dark:bg-yellow-900/10',
    badgeClass: 'bg-yellow-500 text-white',
    levelClass: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
  },
  {
    rating: 3,
    title: 'Satisfactory',
    description: 'Use when basic expectations are met, but improvement is needed in consistency, quality, independence or another part of the responsibility.',
    level: 'Adequate',
    bgClass: 'bg-orange-50/70 dark:bg-orange-900/10',
    badgeClass: 'bg-orange-500 text-white',
    levelClass: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
  },
  {
    rating: 2,
    title: 'Needs Improvement',
    description: 'Use when performance regularly falls below expectations and meaningful development, closer support or corrective action is required.',
    level: 'Below Expectations',
    bgClass: 'bg-red-50/70 dark:bg-red-900/10',
    badgeClass: 'bg-red-600 text-white',
    levelClass: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
  },
  {
    rating: 1,
    title: 'Unsatisfactory',
    description: 'Use when performance is significantly below the required standard and immediate improvement or formal corrective action is necessary.',
    level: 'Unacceptable',
    bgClass: 'bg-rose-50/70 dark:bg-rose-900/10',
    badgeClass: 'bg-rose-700 text-white',
    levelClass: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
  },
]

const performanceBands = [
  {
    label: 'Outstanding',
    range: '90–100',
    description: 'Exceptional overall performance.',
    className: 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-300',
  },
  {
    label: 'Excellent',
    range: '75–89.99',
    description: 'Strong performance that exceeds the expected level.',
    className: 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-300',
  },
  {
    label: 'Very Good',
    range: '60–74.99',
    description: 'Consistently good performance above the basic standard.',
    className: 'bg-lime-50 border-lime-200 text-lime-800 dark:bg-lime-900/20 dark:border-lime-800 dark:text-lime-300',
  },
  {
    label: 'Good',
    range: '50–59.99',
    description: 'Overall performance meets the expected standard.',
    className: 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-300',
  },
  {
    label: 'Satisfactory',
    range: '40–49.99',
    description: 'Basic requirements are met, with improvement opportunities.',
    className: 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300',
  },
  {
    label: 'Needs Improvement',
    range: '25–39.99',
    description: 'Performance is below the expected standard and requires improvement.',
    className: 'bg-orange-50 border-orange-200 text-orange-800 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-300',
  },
  {
    label: 'Unsatisfactory',
    range: 'Below 25',
    description: 'Performance is significantly below the required standard.',
    className: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300',
  },
]

const reminders = [
  {
    title: 'Use the full review period',
    description: 'Do not base the rating only on your most recent task, project, success or difficulty.',
  },
  {
    title: 'Use evidence where possible',
    description: 'Remarks are more useful when they refer to actual results, responsibilities, examples, deadlines or outcomes.',
  },
  {
    title: 'Rate the item—not yourself as a person',
    description: 'Each rating should reflect performance against that specific quality or goal, not a general personal impression.',
  },
  {
    title: 'Do not try to calculate manually',
    description: 'The HRMS calculates percentages, weighted scores and overall results automatically from the ratings entered.',
  },
  {
    title: 'Employee and manager scores remain separate',
    description: 'Your self-assessment is not replaced by the manager score. Both are retained and displayed independently.',
  },
  {
    title: 'Combined score appears later',
    description: 'The combined result is calculated only after manager ratings are available for the assessment.',
  },
]

// Prevent the prop from being considered unused by strict tooling in some setups.
void props
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}

.modal-enter-active .relative,
.modal-leave-active .relative {
  transition:
    transform 0.25s ease,
    opacity 0.25s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.98) translateY(6px);
  opacity: 0;
}
</style>
