<template>
  <component :is="authStore.isHR || authStore.isAdmin ? AdminLayout : UserLayout">
    <div class="mx-auto px-4 py-4 space-y-4 animate-fade-in">
      <!-- Header Section -->
      <div
        class="bg-white dark:bg-gray-800 rounded-sm border border-gray-200/80 dark:border-gray-700/80 p-4 shadow-sm transition-all duration-300"
      >
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div class="flex items-center gap-3">
            <button
              @click="router.back()"
              class="p-2 rounded-sm border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-300 transition-all duration-200 active:scale-95"
              aria-label="Go back"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 class="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
                Performance Development Review
              </h1>
              <p class="text-xs text-gray-500 dark:text-gray-400 font-medium">
                {{ getRoleBasedTitle() }}
              </p>
            </div>
          </div>
          <button
            @click="showInstructions = true"
            class="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-xs rounded-sm shadow-sm transition-all duration-200"
          >
            <svg
              class="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
            Review Instructions
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div
        v-if="loading"
        class="bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700 p-8 text-center shadow-sm"
      >
        <div class="relative inline-flex mb-2">
          <div
            class="w-8 h-8 rounded-full border-4 border-indigo-100 dark:border-indigo-950/50"
          ></div>
          <div
            class="w-8 h-8 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin absolute top-0 left-0"
          ></div>
        </div>
        <p class="text-xs text-gray-600 dark:text-gray-300 font-medium">Loading PDR Details...</p>
      </div>

      <!-- Error State -->
      <div
        v-else-if="error && !pdr"
        class="bg-white dark:bg-gray-800 rounded-sm border border-red-100 dark:border-red-950/30 p-6 text-center shadow-sm max-w-md mx-auto"
      >
        <div
          class="w-10 h-10 bg-red-50 dark:bg-red-950/40 rounded-sm flex items-center justify-center mx-auto mb-3 border border-red-100 dark:border-red-900/30"
        >
          <svg
            class="w-5 h-5 text-red-500"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            ></path>
          </svg>
        </div>
        <h3 class="text-sm font-bold text-gray-900 dark:text-white">Failed to load review</h3>
        <p class="text-xs text-gray-600 dark:text-gray-400 mt-0.5 mb-4 max-w-xs mx-auto">
          {{ error }}
        </p>
        <button
          @click="loadPdr"
          class="inline-flex items-center justify-center px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-semibold text-xs rounded-sm hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors shadow-sm"
        >
          Retry Connection
        </button>
      </div>

      <!-- Main Content -->
      <template v-else-if="pdr">
        <div
          v-if="employeePortalClosureNotice"
          class="rounded-sm border p-4 shadow-sm"
          :class="employeePortalClosed
            ? 'border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20'
            : 'border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/20'"
        >
          <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 class="text-sm font-bold" :class="employeePortalClosed ? 'text-red-900 dark:text-red-300' : 'text-amber-900 dark:text-amber-300'">
                {{ employeePortalClosureNotice.title }}
              </h3>
              <p class="mt-0.5 text-xs font-medium text-gray-700 dark:text-gray-300">
                {{ employeePortalClosureNotice.message }}
              </p>
            </div>
            <span class="font-mono text-sm font-bold" :class="employeePortalClosed ? 'text-red-700 dark:text-red-300' : 'text-amber-700 dark:text-amber-300'">
              {{ employeePortalClosureNotice.countdown }}
            </span>
          </div>
        </div>

        <div
          v-if="phaseRestrictionNotice || autoTransitionWarning"
          class="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-sm p-4 shadow-sm"
        >
          <div class="flex items-start gap-3">
            <div
              class="p-1.5 bg-red-100 dark:bg-red-950/60 rounded-sm text-red-700 dark:text-red-400 flex-shrink-0"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M12 8v4m0 4h.01M4.93 19h14.14c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.2 16c-.77 1.33.19 3 1.73 3z"
                ></path>
              </svg>
            </div>
            <div>
              <h3 class="text-sm font-bold text-red-900 dark:text-red-300">
                {{ phaseRestrictionNotice?.title || 'PDR action restricted' }}
              </h3>
              <p class="mt-0.5 text-xs font-medium leading-relaxed text-red-800/80 dark:text-red-300/80">
                {{ phaseRestrictionNotice?.message || autoTransitionWarning }}
              </p>
            </div>
          </div>
        </div>

        <!-- Feedback/Revert Messages Section -->
        <div
          v-if="unresolvedRevertComments.length > 0 || resolvedRevertComments.length > 0"
          class="space-y-2"
        >
          <!-- Active/Unresolved Feedback -->
          <div
            v-if="unresolvedRevertComments.length > 0"
            class="bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-sm p-4 shadow-sm"
          >
            <div class="flex items-start gap-3">
              <div
                class="p-1.5 bg-amber-100 dark:bg-amber-950/60 rounded-sm text-amber-700 dark:text-amber-400 flex-shrink-0"
              >
                <svg
                  class="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  ></path>
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="text-sm font-bold text-amber-900 dark:text-amber-300">
                  {{
                    unresolvedRevertComments.length === 1
                      ? 'Revision Required by HR'
                      : `Revision Required: ${unresolvedRevertComments.length} Feedback Updates`
                  }}
                </h3>
                <p
                  class="text-xs text-amber-800/80 dark:text-amber-400/80 font-medium pb-2 border-b border-amber-200/60 dark:border-amber-900/40"
                >
                  Please adjust the flagged fields below before submitting back to HR.
                </p>

                <div class="space-y-2 mt-2">
                  <div
                    v-for="(msg, index) in unresolvedRevertComments"
                    :key="msg.id"
                    class="bg-white dark:bg-gray-800/80 p-3 rounded-sm shadow-sm border border-amber-200/70 dark:border-amber-900/60 text-xs"
                  >
                    <div class="flex items-center justify-between gap-2 mb-1">
                      <div class="flex items-center gap-1.5">
                        <span
                          class="inline-flex items-center justify-center w-4 h-4 rounded-sm bg-amber-600 text-white text-[10px] font-bold"
                        >
                          {{ index + 1 }}
                        </span>
                        <span
                          class="font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider text-[10px]"
                        >
                          {{ getRevertLabel(msg) }}
                        </span>
                      </div>
                      <span class="text-[10px] text-gray-400 dark:text-gray-500">
                        {{ formatDate(msg.datetime) }}
                      </span>
                    </div>
                    <p class="text-gray-700 dark:text-gray-300 font-medium pl-5.5 leading-relaxed">
                      {{ msg.description }}
                    </p>
                    <div
                      class="flex items-center gap-1.5 mt-1.5 pl-5.5 text-[10px] text-gray-400 dark:text-gray-500"
                    >
                      <span>From: HR Operations</span>
                      <span class="text-gray-300 dark:text-gray-700">•</span>
                      <span
                        >Assigned to:
                        {{ msg.sentTo === 'EMPLOYEE' ? 'Employee' : 'Line Manager' }}</span
                      >
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Previous/Resolved Feedback History -->
          <div
            v-if="resolvedRevertComments.length > 0"
            class="bg-gray-50 dark:bg-gray-900/30 border border-gray-200 dark:border-gray-800 rounded-sm p-3 shadow-sm"
          >
            <details class="group">
              <summary
                class="flex items-center justify-between cursor-pointer list-none focus:outline-none"
              >
                <div class="flex items-center gap-2">
                  <svg
                    class="w-3.5 h-3.5 text-gray-500 transition-transform duration-200 group-open:rotate-90"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"></path>
                  </svg>
                  <h3
                    class="text-xs font-bold text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors"
                  >
                    📜 Archive: Resolved Feedback History ({{ resolvedRevertComments.length }})
                  </h3>
                </div>
                <span class="text-[11px] text-gray-400 dark:text-gray-500 group-hover:underline"
                  >Toggle view</span
                >
              </summary>
              <div
                class="mt-2 space-y-2 pl-5.5 border-t border-gray-200/60 dark:border-gray-800/60 pt-2"
              >
                <div
                  v-for="msg in resolvedRevertComments"
                  :key="msg.id"
                  class="bg-white dark:bg-gray-800 p-3 rounded-sm border border-gray-100 dark:border-gray-800 opacity-75 shadow-sm text-xs"
                >
                  <div class="flex items-start justify-between gap-4 mb-1">
                    <div class="flex items-center gap-1.5">
                      <span
                        class="inline-flex items-center justify-center w-4 h-4 rounded-sm bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold"
                      >
                        ✓
                      </span>
                      <span
                        class="font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-[10px]"
                      >
                        {{ getRevertLabel(msg) }} — Resolved
                      </span>
                    </div>
                    <span class="text-[10px] text-gray-400 dark:text-gray-500">{{
                      formatDate(msg.datetime)
                    }}</span>
                  </div>
                  <p class="text-gray-600 dark:text-gray-400 pl-5.5 leading-relaxed">
                    {{ msg.description }}
                  </p>
                  <div
                    class="flex flex-wrap items-center gap-1.5 mt-1 pl-5.5 text-[10px] text-gray-400 dark:text-gray-500"
                  >
                    <span>To: {{ msg.sentTo === 'EMPLOYEE' ? 'Employee' : 'Line Manager' }}</span>
                    <span v-if="msg.resolvedAt" class="text-gray-300 dark:text-gray-700">•</span>
                    <span v-if="msg.resolvedAt">Completed: {{ formatDate(msg.resolvedAt) }}</span>
                  </div>
                </div>
              </div>
            </details>
          </div>
        </div>

        <!-- Employee Information Card Component -->
        <EmployeeInfoCard
          v-model:timeline="selectedTimeline"
          :employee-info="employeeInfo"
          :pdr-info="pdrInfo"
          :is-employee="!!isEmployee"
          :is-line-manager="!!isLineManager"
          :is-hr-or-admin="!!isHROrAdmin"
          :show-manager-column="!!showManagerColumn"
          :can-edit-employee="canEditAsEmployee"
        />

        <!-- Manager Assessment Informational Banner for Employee -->
        <div
          v-if="isEmployee && showManagerColumn && !isLineManager && !isHROrAdmin"
          class="bg-gradient-to-r from-indigo-50/60 to-blue-50/60 dark:from-indigo-950/20 dark:to-blue-950/20 border border-indigo-100 dark:border-indigo-900/50 rounded-sm p-4 shadow-sm"
        >
          <div class="flex items-start gap-3">
            <div
              class="p-1.5 bg-indigo-100 dark:bg-indigo-950/60 rounded-sm text-indigo-600 dark:text-indigo-400 flex-shrink-0"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                ></path>
              </svg>
            </div>
            <div>
              <h3 class="text-xs font-bold text-indigo-950 dark:text-indigo-300">
                Line Manager Evaluation Appended
              </h3>
              <p class="text-xs text-indigo-900/80 dark:text-gray-300 leading-relaxed mt-0.5">
                Your manager has completed assessments. Side-by-side reviews can be matched via
                <strong class="font-semibold text-indigo-700 dark:text-indigo-400"
                  >Employee Rating</strong
                >
                and
                <strong class="font-semibold text-indigo-700 dark:text-indigo-400"
                  >Manager Rating</strong
                >.
              </p>
            </div>
          </div>
        </div>

        <!-- Section Forms & Dynamic Content Components -->
        <PerformanceTable
          v-model="part1Ratings"
          v-model:employee-remarks="part1EmployeeRemarks"
          v-model:manager-remarks="part1ManagerRemarks"
          :can-edit-employee="canEditAsEmployee"
          :can-edit-manager="canEditAsManager"
          :show-manager-column="!!showManagerColumn"
          ref="performanceTableRef"
        />

        <GoalsList
          v-model="goalsList"
          v-model:employee-remarks="part2EmployeeRemarks"
          v-model:manager-remarks="part2ManagerRemarks"
          :can-edit="canEditAsEmployee || canEditAsManager"
          :can-edit-employee="canEditAsEmployee"
          :can-edit-manager="canEditAsManager"
          :show-manager-column="!!showManagerColumn"
          ref="goalsListRef"
        />

        <ManagerRecommendations
          v-if="showManagerRecommendations"
          v-model:training-required="trainingRequired"
          v-model:training-description="trainingDescription"
          v-model:promotion-recommended="promotionRecommended"
          v-model:promotion-description="promotionDescription"
          :can-edit="canEditAsManager"
        />

        <DirectorOverallComment
          v-if="showDirectorComment"
          v-model="directorOverallComment"
          :can-edit="canEditAsDirector"
        />

        <PDRSummaryCard
          :part1-employee-weighted="part1EmployeeWeightedScore"
          :part1-manager-weighted="part1ManagerWeightedScore"
          :part1-combined-weighted="part1CombinedWeightedScore"
          :part2-employee-weighted="part2EmployeeWeightedScore"
          :part2-manager-weighted="part2ManagerWeightedScore"
          :part2-combined-weighted="part2CombinedWeightedScore"
          :show-manager="hasManagerAssessment"
        />

        <!-- Completed Flow Affirmation State -->
        <div
          v-if="isPdrCompleted"
          class="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-sm text-white p-4 shadow-md"
        >
          <div class="flex items-start gap-4">
            <div class="p-2 bg-white/10 backdrop-blur-md rounded-sm flex-shrink-0">
              <svg
                class="w-5 h-5"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M9 12l2 2l4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
            </div>
            <div>
              <h3 class="text-base font-bold tracking-tight">Review Fully Finalized</h3>
              <p class="text-xs text-emerald-50/90 mt-0.5 leading-relaxed font-medium">
                Submission windows, appraisal cycles, and signature acknowledgments are complete. HR
                operations has logged this record.
              </p>
            </div>
          </div>
        </div>

        <!-- Employee Acknowledgment Action Card -->
        <div
          v-if="canShowAcknowledgementCard"
          class="bg-white dark:bg-gray-800 rounded-sm border-2 border-emerald-500/30 dark:border-emerald-500/20 p-4 shadow-sm"
        >
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="flex items-start gap-3 max-w-2xl">
              <div
                class="p-2 bg-emerald-50 dark:bg-emerald-950/60 rounded-sm text-emerald-600 dark:text-emerald-400 flex-shrink-0"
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
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  ></path>
                </svg>
              </div>
              <div>
                <h3 class="text-sm font-bold text-gray-900 dark:text-white">
                  Director Evaluation Complete — Acknowledgment Required
                </h3>
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                  The executive stage has concluded. Please review totals and provide digital
                  acknowledgment to finalize this tracking cycle.
                </p>
              </div>
            </div>
            <button
              @click="handleAcknowledgementAction"
              :disabled="acknowledging || employeePortalClosed || isPhaseRestricted('employeeAcknowledgement')"
              class="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-xs rounded-sm shadow-sm transition-all disabled:opacity-50 flex-shrink-0"
            >
              <svg
                v-if="acknowledging"
                class="w-3.5 h-3.5 animate-spin"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
                viewBox="0 0 24 24"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                ></path>
              </svg>
              <span>{{ acknowledging ? 'Processing...' : 'Sign Acknowledgment' }}</span>
            </button>
          </div>
        </div>

        <!-- System Core Actions (Save Draft / Submit Form) -->
        <div
          v-if="!isReadOnly"
          class="bg-gray-50 dark:bg-gray-900/40 rounded-sm border border-gray-200 dark:border-gray-800 p-4 shadow-sm"
        >
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div class="text-xs text-gray-500 dark:text-gray-400 font-medium">
              <p>Verify form metrics before committing.</p>
              <p class="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
                Records lock automatically upon forward action execution.
              </p>
            </div>
            <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                @click="handleSaveDraft"
                :disabled="saving || isReadOnly"
                class="flex-1 sm:flex-initial inline-flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold text-xs rounded-sm hover:bg-white dark:hover:bg-gray-800 transition-all disabled:opacity-50"
              >
                <svg
                  v-if="saving"
                  class="w-3 h-3 mr-1.5 animate-spin"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                  viewBox="0 0 24 24"
                >
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"></circle>
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  ></path>
                </svg>
                Save Draft
              </button>
              <button
                @click="handleSubmit"
                :disabled="saving || isReadOnly || !canSubmit"
                class="flex-1 sm:flex-initial inline-flex items-center justify-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs rounded-sm shadow-sm transition-all disabled:opacity-50 transform active:scale-[0.99]"
              >
                <svg
                  v-if="saving"
                  class="w-3 h-3 mr-1.5 animate-spin"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                  viewBox="0 0 24 24"
                >
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"></circle>
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  ></path>
                </svg>
                {{ getSubmitButtonText() }}
              </button>
            </div>
          </div>
        </div>

        <!-- HR Oversight Action Panel (HR only, not ADMIN) -->
        <div
          v-if="canHRApprove || canHRRevert"
          class="bg-white dark:bg-gray-800 rounded-sm border border-amber-200/80 dark:border-amber-900/60 p-4 shadow-sm space-y-4"
        >
          <div class="flex items-start gap-3">
            <div
              class="p-2 bg-amber-50 dark:bg-amber-950/60 rounded-sm text-amber-700 dark:text-amber-400 flex-shrink-0"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                ></path>
              </svg>
            </div>
            <div>
              <h3 class="text-xs font-bold text-gray-900 dark:text-white">HR Review Actions</h3>
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {{ getHRActionMessage() }}
              </p>
            </div>
          </div>

          <!-- Revert Explanatory Textarea Component -->
          <div v-if="showRevertInput" class="space-y-1.5 animate-slide-down">
            <label
              class="block text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider"
            >
              Reason for Reversion <span class="text-red-500">*</span>
            </label>
            <textarea
              v-model="revertMessage"
              rows="3"
              placeholder="Provide explanation to help the user before resubmitting..."
              class="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900/50 text-xs border rounded-sm focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all resize-none"
              :class="
                showRevertInput && !revertMessage.trim()
                  ? 'border-red-400 focus:ring-red-400'
                  : 'border-gray-200 dark:border-gray-700'
              "
            ></textarea>
          </div>

          <!-- HR Interactive Control Footer -->
          <div
            class="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-700/60"
          >
            <button
              v-if="showRevertInput"
              @click="((showRevertInput = false), (revertMessage = ''))"
              :disabled="saving"
              class="px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold text-xs rounded-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>

            <button
              v-if="canHRRevert && !showRevertInput"
              @click="showRevertInput = true"
              :disabled="saving"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs rounded-sm shadow-sm transition-colors"
            >
              <svg
                class="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                ></path>
              </svg>
              Revert for Revision
            </button>

            <button
              v-if="showRevertInput"
              @click="handleHRRevert"
              :disabled="saving || !revertMessage.trim()"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-sm shadow-sm transition-colors disabled:opacity-50"
            >
              <svg
                v-if="saving"
                class="w-3.5 h-3.5 animate-spin"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                viewBox="0 0 24 24"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                ></path>
              </svg>
              Confirm & Return
            </button>

            <button
              v-if="canHRApprove && !showRevertInput"
              @click="handleHRApprove"
              :disabled="saving"
              class="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-sm shadow-sm transition-all"
            >
              <svg
                v-if="saving"
                class="w-3.5 h-3.5 animate-spin"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                viewBox="0 0 24 24"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                ></path>
              </svg>
              <svg
                v-else
                class="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path>
              </svg>
              {{ getHRApproveButtonText() }}
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- Instructions Backdrop Modal Dialog -->
    <RatingScaleDialog v-model="showInstructions" />
  </component>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import { usePdrStore } from '../../stores/pdrStore'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import RatingScaleDialog from '../../components/pdr/RatingScaleDialog.vue'
import EmployeeInfoCard from '../../components/pdr/EmployeeInfoCard.vue'
import PerformanceTable from '../../components/pdr/PerformanceTable.vue'
import GoalsList from '../../components/pdr/GoalsList.vue'
import PDRSummaryCard from '../../components/pdr/PDRSummaryCard.vue'
import ManagerRecommendations from '../../components/pdr/ManagerRecommendations.vue'
import DirectorOverallComment from '../../components/pdr/DirectorOverallComment.vue'
import Swal from 'sweetalert2'
import { isAssignedLineManager, isAssignedDirector } from '../../utils/pdrRole'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const pdrStore = usePdrStore()

// State
const showInstructions = ref(false)
const saving = ref(false)
const showRevertInput = ref(false)
const revertMessage = ref('')
const acknowledging = ref(false)
const performanceTableRef = ref<InstanceType<typeof PerformanceTable> | null>(null)
const goalsListRef = ref<InstanceType<typeof GoalsList> | null>(null)

const selectedTimeline = ref('') // "3", "6", "12"

// Initialize with default ratings for 13 performance factors
const part1Ratings = ref(
  Array(13)
    .fill(null)
    .map(() => ({
      employeeRating: '',
      managerRating: '',
    })),
)

const part1EmployeeRemarks = ref('')
const part1ManagerRemarks = ref('')

// Initialize with at least one goal
const goalsList = ref([
  { id: `goal-${Date.now()}`, description: '', employeeRating: '', managerRating: '' },
])

const part2EmployeeRemarks = ref('')
const part2ManagerRemarks = ref('')

// Manager recommendations (confidential)
const trainingRequired = ref(false)
const trainingDescription = ref('')
const promotionRecommended = ref(false)
const promotionDescription = ref('')

// Director's overall comment
const directorOverallComment = ref('')

// Computed properties
const pdr = computed(() => pdrStore.selected)
const loading = computed(() => pdrStore.loading)
const error = computed(() => pdrStore.error)
const autoTransitionWarning = ref('')
const employeePortalClock = ref(Date.now())
let employeePortalClockTimer: ReturnType<typeof setInterval> | undefined

type PdrPhaseKey =
  | 'employeeAccess'
  | 'hrEmployeeApproval'
  | 'managerAccess'
  | 'hrManagerApproval'
  | 'directorReview'
  | 'employeeAcknowledgement'

const phaseConfigs: Record<
  PdrPhaseKey,
  { label: string; deadlineField: string; noRestrictionField: string }
> = {
  employeeAccess: {
    label: 'Employee filling',
    deadlineField: 'employeeAccessDeadline',
    noRestrictionField: 'employeeAccessNoRestriction',
  },
  hrEmployeeApproval: {
    label: 'HR employee approval',
    deadlineField: 'hrEmployeeApprovalDeadline',
    noRestrictionField: 'hrEmployeeApprovalNoRestriction',
  },
  managerAccess: {
    label: 'Manager filling',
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

const statusPhaseMap: Partial<Record<string, PdrPhaseKey>> = {
  CREATED_BY_HR: 'employeeAccess',
  EMPLOYEE_PENDING: 'employeeAccess',
  HR_REVERTED_TO_EMPLOYEE: 'employeeAccess',
  EMPLOYEE_SUBMITTED_TO_HR: 'hrEmployeeApproval',
  HR_REVIEWING_EMPLOYEE: 'hrEmployeeApproval',
  HR_APPROVED_EMPLOYEE: 'managerAccess',
  MANAGER_PENDING: 'managerAccess',
  HR_REVERTED_TO_MANAGER: 'managerAccess',
  EMPLOYEE_REVERT_TO_MANAGER: 'managerAccess',
  MANAGER_REVISING: 'managerAccess',
  MANAGER_SUBMITTED_TO_HR: 'hrManagerApproval',
  HR_REVIEWING_MANAGER: 'hrManagerApproval',
  HR_APPROVED_MANAGER: 'directorReview',
  DIRECTOR_REVIEWING: 'directorReview',
  DIRECTOR_REVIEWED: 'employeeAcknowledgement',
  EMPLOYEE_ACKNOWLEDGING: 'employeeAcknowledgement',
  EMPLOYEE_ACKNOWLEDGED: 'employeeAcknowledgement',
}

const phaseForCurrentStatus = computed(() => {
  if (!pdr.value) return null
  return statusPhaseMap[pdr.value.overallStatus] || null
})

function getPhaseDeadline(phase: PdrPhaseKey): string | null {
  if (!pdr.value) return null
  return ((pdr.value as any)[phaseConfigs[phase].deadlineField] as string | null) || null
}

function isPhaseRestricted(phase: PdrPhaseKey): boolean {
  if (!pdr.value) return false
  const config = phaseConfigs[phase]
  const noRestriction = (pdr.value as any)[config.noRestrictionField]
  if (noRestriction === true || noRestriction === undefined || noRestriction === null) return false

  const deadline = getPhaseDeadline(phase)
  if (!deadline) return false

  return new Date() > new Date(deadline)
}

const currentUserRestrictedPhase = computed<PdrPhaseKey | null>(() => {
  if (!pdr.value) return null
  const status = pdr.value.overallStatus

  if (
    isEmployee.value &&
    ['CREATED_BY_HR', 'EMPLOYEE_PENDING', 'HR_REVERTED_TO_EMPLOYEE'].includes(status)
  ) {
    return 'employeeAccess'
  }

  if (
    isHR.value &&
    ['EMPLOYEE_SUBMITTED_TO_HR', 'HR_REVIEWING_EMPLOYEE'].includes(status)
  ) {
    return 'hrEmployeeApproval'
  }

  if (
    isLineManager.value &&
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

  if (isHR.value && ['MANAGER_SUBMITTED_TO_HR', 'HR_REVIEWING_MANAGER'].includes(status)) {
    return 'hrManagerApproval'
  }

  if (isDirector.value && ['HR_APPROVED_MANAGER', 'DIRECTOR_REVIEWING'].includes(status)) {
    return 'directorReview'
  }

  if (
    isEmployee.value &&
    ['DIRECTOR_REVIEWED', 'EMPLOYEE_ACKNOWLEDGING', 'EMPLOYEE_ACKNOWLEDGED'].includes(status)
  ) {
    return 'employeeAcknowledgement'
  }

  return null
})

const phaseRestrictionNotice = computed(() => {
  const phase = currentUserRestrictedPhase.value
  if (!phase || !isPhaseRestricted(phase) || !pdr.value) return null

  const deadline = getPhaseDeadline(phase)
  const label = phaseConfigs[phase].label

  return {
    title: `${label} deadline has passed`,
    message: `Current status is ${pdr.value.overallStatus}. The ${label.toLowerCase()} phase was restricted until ${deadline ? formatDate(deadline) : 'the configured deadline'}, so actions for this stage are locked. You can still view the PDR.`,
  }
})

const revertComments = computed(() => {
  if (!pdr.value || !pdr.value.comments) return []
  // Show all revert comments, sorted by newest first
  return pdr.value.comments
    .filter((c: any) => c.commentType === 'REVERT')
    .sort((a: any, b: any) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime())
})

const unresolvedRevertComments = computed(() => {
  return revertComments.value.filter((c: any) => !c.isResolved)
})

const resolvedRevertComments = computed(() => {
  return revertComments.value.filter((c: any) => c.isResolved)
})

const isEmployee = computed(() => {
  return pdr.value && authStore.currentUser && pdr.value.userId === authStore.currentUser.id
})

const employeePortalClosed = computed(() => {
  if (!pdr.value?.employeePortalClosesAt || !isEmployee.value) return false
  const closesAt = new Date(pdr.value.employeePortalClosesAt).getTime()
  return !Number.isNaN(closesAt) && employeePortalClock.value >= closesAt
})

function formatEmployeePortalCountdown(closesAtValue: string): string {
  let seconds = Math.max(
    0,
    Math.floor((new Date(closesAtValue).getTime() - employeePortalClock.value) / 1000),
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

const employeePortalClosureNotice = computed(() => {
  const closesAtValue = pdr.value?.employeePortalClosesAt
  if (!closesAtValue || !isEmployee.value) return null

  if (employeePortalClosed.value) {
    return {
      title: 'Employee PDR access closed',
      message: `HR closed employee changes and submissions on ${formatDate(closesAtValue)}. You can still view this PDR as read-only.`,
      countdown: 'CLOSED',
    }
  }

  return {
    title: 'Employee PDR access closing soon',
    message: `Complete and submit your employee actions before ${formatDate(closesAtValue)}.`,
    countdown: formatEmployeePortalCountdown(closesAtValue),
  }
})

// PDR-assignment-scoped responsibilities (shared rule with the backend and
// the listing page — see utils/pdrRole.ts). A global DIRECTOR rank must NOT
// activate director controls on a PDR that is not assigned to this user.
const isLineManager = computed(() => {
  return isAssignedLineManager(pdr.value, authStore.currentUser?.id)
})

const isDirector = computed(() => {
  return isAssignedDirector(pdr.value, authStore.currentUser?.id)
})

/**
 * The director role the user is ACTING in right now. When the same person
 * holds both assignments on one PDR (linemanager_id === director_id), the
 * state machine makes the phases disjoint — while a manager phase is this
 * user's active edit phase, director actions stay suppressed so exactly one
 * role's UI/actions are live at a time (employee → line manager → director).
 */
const isActingAsDirector = computed(() => {
  return isDirector.value && !(isLineManager.value && canEditAsManager.value)
})

const isHROrAdmin = computed(() => authStore.isHR || authStore.isAdmin)
const isHR = computed(() => authStore.isHR) // HR role only (not ADMIN)
const isAdmin = computed(() => authStore.isAdmin) // ADMIN role
const isDirectorLevelAdmin = computed(
  () => isAdmin.value && authStore.currentUser?.userRank === 'DIRECTOR',
)

const canEditAsEmployee = computed(() => {
  if (!pdr.value || isAdmin.value) return false // ADMIN cannot edit
  if (!isEmployee.value) return false
  if (employeePortalClosed.value) return false

  // HR viewing their own PDR can edit as employee, regular employees can edit as employee
  const editableStatuses = ['CREATED_BY_HR', 'EMPLOYEE_PENDING', 'HR_REVERTED_TO_EMPLOYEE']
  return editableStatuses.includes(pdr.value.overallStatus) && !isPhaseRestricted('employeeAccess')
})

const canEditAsManager = computed(() => {
  if (!pdr.value || isAdmin.value) return false // ADMIN cannot edit
  if (!isLineManager.value) return false

  // HR with LINE_MANAGER rank viewing subordinate PDR can edit as manager, regular managers can edit as manager
  const editableStatuses = [
    'HR_APPROVED_EMPLOYEE',
    'MANAGER_PENDING',
    'HR_REVERTED_TO_MANAGER',
    'MANAGER_REVISING',
  ]
  return editableStatuses.includes(pdr.value.overallStatus) && !isPhaseRestricted('managerAccess')
})

const canEditAsDirector = computed(() => {
  if (!pdr.value) return false
  if (isAdmin.value && !isDirectorLevelAdmin.value) return false // Only director-level admins can edit
  if (!isDirector.value) return false

  const editableStatuses = ['DIRECTOR_REVIEWING']
  return editableStatuses.includes(pdr.value.overallStatus) && !isPhaseRestricted('directorReview')
})

const showManagerColumn = computed(() => {
  if (!pdr.value) return false

  // If HR is viewing their own PDR, treat them as employee (don't show manager column prematurely)
  // HR should see manager column only when manager section is completed (same as regular employee)
  if (isEmployee.value && isHR.value) {
    // HR viewing own PDR - show manager column only when manager has started their assessment
    const managerInvolvedStatuses = [
      'HR_APPROVED_EMPLOYEE',
      'MANAGER_PENDING',
      'HR_REVERTED_TO_MANAGER',
      'MANAGER_REVISING',
      'MANAGER_SUBMITTED_TO_HR',
      'HR_REVIEWING_MANAGER',
      'HR_APPROVED_MANAGER',
      'EMPLOYEE_ACKNOWLEDGING',
      'EMPLOYEE_ACKNOWLEDGED',
      'EMPLOYEE_DISAGREED',
      'EMPLOYEE_REVERT_TO_MANAGER',
      'DIRECTOR_REVIEWING',
      'DIRECTOR_REVIEWED',
      'COMPLETED',
    ]
    return managerInvolvedStatuses.includes(pdr.value.overallStatus)
  }

  // If user is manager (but not viewing their own PDR), show manager column
  if (isLineManager.value && !isEmployee.value) {
    console.log(isLineManager.value)

    return true
  }

  if (
    pdrStore.hierarichalRecords.find((pdr) => pdr.pdr.linemanager_id === authStore.currentUser?.id)
  ) {
    return true
  }

  // If user is director, show manager column
  if (isDirector.value) {
    return true
  }

  // If HR/Admin viewing someone else's PDR (not their own, not as manager), show manager column for review
  if (isHROrAdmin.value && !isEmployee.value && !isLineManager.value) {
    return true
  }

  // Regular employee: Show manager column if manager has started their assessment
  const managerInvolvedStatuses = [
    'HR_APPROVED_EMPLOYEE',
    'MANAGER_PENDING',
    'HR_REVERTED_TO_MANAGER',
    'MANAGER_REVISING',
    'MANAGER_SUBMITTED_TO_HR',
    'HR_REVIEWING_MANAGER',
    'HR_APPROVED_MANAGER',
    'EMPLOYEE_ACKNOWLEDGING',
    'EMPLOYEE_ACKNOWLEDGED',
    'EMPLOYEE_DISAGREED',
    'EMPLOYEE_REVERT_TO_MANAGER',
    'DIRECTOR_REVIEWING',
    'DIRECTOR_REVIEWED',
    'COMPLETED',
  ]

  return isEmployee.value && managerInvolvedStatuses.includes(pdr.value.overallStatus)
})

const isReadOnly = computed(() => {
  return !canEditAsEmployee.value && !canEditAsManager.value && !canEditAsDirector.value
})

const showManagerRecommendations = computed(() => {
  // Don't show to HR when viewing their own PDR (they should see it as employee)
  if (isEmployee.value && isHR.value) {
    return false // HR viewing own PDR should not see manager recommendations
  }

  // Show to manager when they're editing (and not viewing their own PDR)
  if (isLineManager.value && !isEmployee.value) {
    return true
  }

  // Show to HR/Admin when viewing someone else's PDR (for review purposes)
  if (isHROrAdmin.value && !isEmployee.value) {
    return true
  }

  // Show to director for visibility
  if (isDirector.value && !isEmployee.value) {
    return true
  }

  return false
})

const showDirectorComment = computed(() => {
  // Show to director when reviewing, or to anyone after director has reviewed
  if (!pdr.value) return false

  // Always show to director and HR/Admin when status is DIRECTOR_REVIEWING or later
  if (isDirector.value || isHROrAdmin.value) {
    const directorInvolvedStatuses = [
      'DIRECTOR_REVIEWING',
      'DIRECTOR_REVIEWED',
      'EMPLOYEE_ACKNOWLEDGING',
      'EMPLOYEE_ACKNOWLEDGED',
      'COMPLETED',
    ]
    return directorInvolvedStatuses.includes(pdr.value.overallStatus)
  }

  // Show to others (employee, manager) after director completes review
  const directorCompletedStatuses = [
    'DIRECTOR_REVIEWED',
    'EMPLOYEE_ACKNOWLEDGING',
    'EMPLOYEE_ACKNOWLEDGED',
    'COMPLETED',
  ]

  return directorCompletedStatuses.includes(pdr.value.overallStatus)
})

const isPdrCompleted = computed(() => pdr.value?.overallStatus === 'COMPLETED')

const employeeInfo = computed(() => {
  if (!pdr.value)
    return {
      name: '',
      employeeId: '',
      department: '',
      position: '',
      joiningDate: '',
    }

  return {
    name: `${pdr.value.user?.firstName || ''} ${pdr.value.user?.lastName || ''}`.trim(),
    employeeId: pdr.value.user?.employeeId || 'N/A',
    department: pdr.value.user?.department || 'N/A',
    position: pdr.value.user?.position || 'N/A',
    // Actual employee joining date from the user record (NOT the PDR creation
    // timestamp). `hireDate` is the schema's compatibility alias for the same
    // value, kept as a fallback for legacy rows (same convention as
    // EditEmployee.vue).
    joiningDate: pdr.value.user?.dateOfJoining || pdr.value.user?.hireDate || '',
  }
})

const pdrInfo = computed(() => {
  if (!pdr.value)
    return {
      cycle: '',
      status: '',
      timeline: '',
      lineManagerName: '',
      createdDate: '',
    }

  return {
    cycle: pdr.value.pdr_cycle || 'N/A',
    status: pdr.value.overallStatus || '',
    timeline: pdr.value.pdr_timeline || '',
    lineManagerName: pdr.value.linemanager
      ? `${pdr.value.linemanager.firstName} ${pdr.value.linemanager.lastName}`.trim()
      : 'Not assigned',
    createdDate: pdr.value.creation_date || '',
  }
})

// Score calculations
// Employee and Manager are calculated independently in each child component.
// Personal Qualities carries 30%; Goals & Tasks carries 70%.
const part1EmployeeWeightedScore = computed(
  () => performanceTableRef.value?.employeeWeightedScore || 0,
)
const part1ManagerWeightedScore = computed(
  () => performanceTableRef.value?.managerWeightedScore || 0,
)
const part1CombinedWeightedScore = computed(
  () => performanceTableRef.value?.combinedWeightedScore || 0,
)

const part2EmployeeWeightedScore = computed(
  () => goalsListRef.value?.employeeWeightedScore || 0,
)
const part2ManagerWeightedScore = computed(
  () => goalsListRef.value?.managerWeightedScore || 0,
)
const part2CombinedWeightedScore = computed(
  () => goalsListRef.value?.combinedWeightedScore || 0,
)

// Do not show a zero manager/final score before manager data actually exists.
const hasManagerAssessment = computed(() => {
  const hasPart1ManagerRating = part1Ratings.value.some(
    (rating) =>
      rating.managerRating !== '' &&
      rating.managerRating !== null &&
      rating.managerRating !== undefined,
  )
  const hasPart2ManagerRating = goalsList.value.some(
    (goal) =>
      goal.managerRating !== '' &&
      goal.managerRating !== null &&
      goal.managerRating !== undefined,
  )
  return hasPart1ManagerRating || hasPart2ManagerRating
})

const canSubmit = computed(() => {
  // Director only needs to provide overall comment
  if (isActingAsDirector.value) {
    return directorOverallComment.value && directorOverallComment.value.trim() !== ''
  }

  // Check if all required fields are filled for employee/manager
  const hasAllPart1Ratings = part1Ratings.value.every((r) =>
    canEditAsEmployee.value ? r.employeeRating !== '' : r.managerRating !== '',
  )
  const hasAllPart2Ratings = goalsList.value.every(
    (g) =>
      g.description && (canEditAsEmployee.value ? g.employeeRating !== '' : g.managerRating !== ''),
  )

  return hasAllPart1Ratings && hasAllPart2Ratings
})

const canShowAcknowledgementCard = computed(() => {
  if (!pdr.value || !isEmployee.value) return false
  const acknowledgementStatuses = ['DIRECTOR_REVIEWED', 'EMPLOYEE_ACKNOWLEDGING']
  return acknowledgementStatuses.includes(pdr.value.overallStatus)
})

// HR Action Permissions (HR only, not ADMIN)
const canHRApprove = computed(() => {
  if (!pdr.value || !isHR.value) return false // Only HR can approve (not ADMIN)

  const approvableStatuses = [
    'EMPLOYEE_SUBMITTED_TO_HR',
    'HR_REVIEWING_EMPLOYEE',
    'MANAGER_SUBMITTED_TO_HR',
    'HR_REVIEWING_MANAGER',
  ]

  if (!approvableStatuses.includes(pdr.value.overallStatus)) return false

  if (['EMPLOYEE_SUBMITTED_TO_HR', 'HR_REVIEWING_EMPLOYEE'].includes(pdr.value.overallStatus)) {
    return !isPhaseRestricted('hrEmployeeApproval')
  }

  return !isPhaseRestricted('hrManagerApproval')
})

const canHRRevert = computed(() => {
  if (!pdr.value || !isHR.value) return false // Only HR can revert (not ADMIN)

  const revertableStatuses = [
    'EMPLOYEE_SUBMITTED_TO_HR',
    'HR_REVIEWING_EMPLOYEE',
    'MANAGER_SUBMITTED_TO_HR',
    'HR_REVIEWING_MANAGER',
  ]

  if (!revertableStatuses.includes(pdr.value.overallStatus)) return false

  if (['EMPLOYEE_SUBMITTED_TO_HR', 'HR_REVIEWING_EMPLOYEE'].includes(pdr.value.overallStatus)) {
    return !isPhaseRestricted('hrEmployeeApproval')
  }

  return !isPhaseRestricted('hrManagerApproval')
})

// Methods
const getRoleBasedTitle = () => {
  // ADMIN without director-level rank can only view (read-only)
  if (isAdmin.value && !isDirectorLevelAdmin.value) return 'View PDR Details (Read-only)'

  // HR viewing someone else's PDR (not their own, not as line manager)
  if (isHR.value && !isEmployee.value && !isLineManager.value) return 'View PDR Details (HR Review)'

  // Manager filling PDR (including HR with LINE_MANAGER rank filling subordinate PDR)
  if (isLineManager.value && !isEmployee.value) return 'Complete Manager Assessment'

  // Director reviewing (acting role — suppressed while the manager phase is
  // active for a user who holds both assignments on this PDR)
  if (isActingAsDirector.value) return 'Complete Director Review'

  // Director assigned but not in their phase yet
  if (isDirector.value) return 'Complete Director Review'

  // Employee viewing - dynamic based on PDR stage (including HR viewing their own PDR)
  if (isEmployee.value && pdr.value) {
    const status = pdr.value.overallStatus

    // Manager has started/completed their assessment
    if (showManagerColumn.value) {
      if (canEditAsEmployee.value) {
        return 'Review Your PDR (Your Submission & Manager Assessment)'
      }
      return 'View Your PDR (Your Submission & Manager Assessment)'
    }

    // Employee is still filling/editing
    if (canEditAsEmployee.value) {
      return 'Complete Your Self-Assessment'
    }

    // Employee submitted, waiting for review
    return 'View Your Submitted PDR'
  }

  return 'Complete Your Self-Assessment'
}

const getSubmitButtonText = () => {
  // The phase the user can act in decides the label — deterministic when one
  // person is both line manager and director on the same PDR.
  if (isLineManager.value && canEditAsManager.value) return 'Submit to HR'
  if (isActingAsDirector.value) return 'Complete Review'
  if (isLineManager.value) return 'Submit to HR'
  if (isDirector.value) return 'Complete Review'
  return 'Submit PDR'
}

const loadPdr = async () => {
  const pdrId = parseInt(route.params.id as string)
  if (pdrId) {
    try {
      autoTransitionWarning.value = ''
      await pdrStore.fetchPdrById(pdrId)

      // Auto-transition to appropriate filling status
      // Admins with director-level rank are allowed to perform director actions
      if (pdr.value && (!isAdmin.value || isDirectorLevelAdmin.value)) {
        try {
          // Employee starting to fill (new PDR)
          if (
            pdr.value.overallStatus === 'CREATED_BY_HR' &&
            isEmployee.value &&
            !employeePortalClosed.value
          ) {
            await pdrStore.startFilling(pdrId)
            await pdrStore.fetchPdrById(pdrId)
          }
          // Employee revising after HR revert
          else if (
            pdr.value.overallStatus === 'HR_REVERTED_TO_EMPLOYEE' &&
            isEmployee.value &&
            !employeePortalClosed.value
          ) {
            await pdrStore.startFilling(pdrId)
            await pdrStore.fetchPdrById(pdrId)
          }
          // Manager starting to fill
          else if (pdr.value.overallStatus === 'HR_APPROVED_EMPLOYEE' && isLineManager.value) {
            await pdrStore.startFilling(pdrId)
            await pdrStore.fetchPdrById(pdrId)
          }
          // Manager revising after HR revert
          else if (pdr.value.overallStatus === 'HR_REVERTED_TO_MANAGER' && isLineManager.value) {
            await pdrStore.startFilling(pdrId)
            await pdrStore.fetchPdrById(pdrId)
          }
          // Manager revising after employee disagreement
          else if (pdr.value.overallStatus === 'EMPLOYEE_REVERT_TO_MANAGER' && isLineManager.value) {
            await pdrStore.startFilling(pdrId)
            await pdrStore.fetchPdrById(pdrId)
          }
          // Director starting review after HR approval
          else if (pdr.value.overallStatus === 'HR_APPROVED_MANAGER' && isDirector.value) {
            await pdrStore.directorReview(pdrId, 'Director reviewing PDR')
            await pdrStore.fetchPdrById(pdrId)
          }
        } catch (transitionErr: any) {
          autoTransitionWarning.value =
            transitionErr.response?.data?.message ||
            transitionErr.message ||
            'This PDR phase is currently restricted.'
          pdrStore.clearError()
        }
      }

      // Load existing data from backend and populate form
      loadExistingData()
    } catch (err) {
      console.error('Error loading PDR:', err)
    }
  }
}

const loadExistingData = () => {
  if (!pdr.value) return

  // Load Part 1 - Personal Qualities
  // Map from database field names to array indices
  const qualityFields = [
    'communication',
    'innovation',
    'work_ethics',
    'teamwork',
    'maturity',
    'initiative',
    'self_management',
    'customer_focus',
    'sense_of_responsibilities',
    'accountability',
    'work_knowledge',
    'attendance',
    'leadership',
  ]

  // Find employee and manager personal quality records
  const employeeQuality = pdr.value.personalQualities?.find(
    (pq: any) => pq.employee_type === 'EMPLOYEE',
  )
  const managerQuality = pdr.value.personalQualities?.find(
    (pq: any) => pq.employee_type === 'MANAGER',
  )

  if (pdr.value.pdr_timeline) {
    selectedTimeline.value = String(pdr.value.pdr_timeline)
  }

  // Reset all ratings to empty first to prevent data carryover
  part1Ratings.value = Array(13)
    .fill(null)
    .map(() => ({
      employeeRating: '',
      managerRating: '',
    }))

  if (employeeQuality || managerQuality) {
    qualityFields.forEach((field, index) => {
      // Load employee data if it exists
      if (
        employeeQuality &&
        employeeQuality[field] !== undefined &&
        employeeQuality[field] !== null
      ) {
        part1Ratings.value[index].employeeRating = String(employeeQuality[field])
      }
      // Load manager data ONLY if it exists in database
      if (managerQuality && managerQuality[field] !== undefined && managerQuality[field] !== null) {
        part1Ratings.value[index].managerRating = String(managerQuality[field])
      }
    })

    if (employeeQuality?.comment) {
      part1EmployeeRemarks.value = employeeQuality.comment
    }
    if (managerQuality?.comment) {
      part1ManagerRemarks.value = managerQuality.comment
    }
  }

  // Load Part 2 - Goals and Tasks
  if (pdr.value.goalsTasks && pdr.value.goalsTasks.length > 0) {
    goalsList.value = pdr.value.goalsTasks.map((goal: any) => ({
      id: goal.id,
      description: goal.task, // Map backend 'task' to frontend 'description'
      employeeRating: goal.employee_self_rating || '',
      managerRating:
        goal.linemanager_rating !== undefined &&
        goal.linemanager_rating !== null &&
        goal.linemanager_rating !== 0
          ? goal.linemanager_rating
          : '',
    }))
  }

  // Load overall comments (Part 2 section remarks)
  const employeeComment = pdr.value.overallComments?.find(
    (oc: any) => oc.employee_type === 'EMPLOYEE',
  )
  const managerComment = pdr.value.overallComments?.find(
    (oc: any) => oc.employee_type === 'MANAGER',
  )

  if (employeeComment?.comment) {
    part2EmployeeRemarks.value = employeeComment.comment
  }
  if (managerComment?.comment) {
    part2ManagerRemarks.value = managerComment.comment
  }

  // Load manager recommendations
  if (pdr.value.training_required !== undefined && pdr.value.training_required !== null) {
    trainingRequired.value = Boolean(pdr.value.training_required)
  }
  if (pdr.value.training_description) {
    trainingDescription.value = pdr.value.training_description
  }
  if (pdr.value.promotion_recommended !== undefined && pdr.value.promotion_recommended !== null) {
    promotionRecommended.value = Boolean(pdr.value.promotion_recommended)
  }
  if (pdr.value.promotion_description) {
    promotionDescription.value = pdr.value.promotion_description
  }

  // Load director's overall comment
  if (pdr.value.director_overall_comment) {
    directorOverallComment.value = pdr.value.director_overall_comment
  }
}

const handleSaveDraft = async () => {
  if (!pdr.value) return
  if (currentUserRestrictedPhase.value && isPhaseRestricted(currentUserRestrictedPhase.value)) return

  saving.value = true
  try {
    // Determine employee type (who is filling) — acting role, so a user who
    // holds both assignments saves under exactly one responsibility
    const employeeType = isActingAsDirector.value
      ? 'DIRECTOR'
      : isLineManager.value && !isEmployee.value
        ? 'MANAGER'
        : 'EMPLOYEE'

    // Prepare Part 1 data
    const qualityFields = [
      'communication',
      'innovation',
      'work_ethics',
      'teamwork',
      'maturity',
      'initiative',
      'self_management',
      'customer_focus',
      'sense_of_responsibilities',
      'accountability',
      'work_knowledge',
      'attendance',
      'leadership',
    ]

    const ratings: any = {}
    qualityFields.forEach((field, index) => {
      if (employeeType === 'EMPLOYEE') {
        ratings[field] = Number(part1Ratings.value[index].employeeRating) || 0
      } else {
        ratings[field] = Number(part1Ratings.value[index].managerRating) || 0
      }
    })

    // Prepare Part 2 data - filter out empty goals
    const goals = goalsList.value
      .filter((goal) => goal.description && goal.description.trim() !== '')
      .map((goal) => ({
        id: goal.id,
        task: goal.description.trim(), // Map frontend 'description' to backend 'task'
        employee_self_rating: Number(goal.employeeRating) || 0,
        linemanager_rating: Number(goal.managerRating) || 0,
      }))

    // Prepare save data
    const saveData: any = {
      employeeType,
      part1: {
        ratings,
        employeeRemarks: part1EmployeeRemarks.value,
        managerRemarks: part1ManagerRemarks.value,
      },
      part2: {
        goals,
        employeeRemarks: part2EmployeeRemarks.value,
        managerRemarks: part2ManagerRemarks.value,
      },
      pdr_timeline: isEmployee.value ? selectedTimeline.value : null,
    }

    // Add manager recommendations if manager is filling
    if (isLineManager.value && !isEmployee.value) {
      saveData.managerRecommendations = {
        trainingRequired: trainingRequired.value,
        trainingDescription: trainingDescription.value,
        promotionRecommended: promotionRecommended.value,
        promotionDescription: promotionDescription.value,
      }
    }

    // Add director's overall comment if director is reviewing
    if (isActingAsDirector.value) {
      saveData.directorOverallComment = directorOverallComment.value
    }

    // Save form data
    await pdrStore.savePdrFormData(pdr.value.id, saveData)

    await Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'Draft saved successfully!',
      confirmButtonColor: '#4F46E5',
      timer: 2000,
    })
  } catch (err: any) {
    console.error('Error saving draft:', err)
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err?.message || 'Failed to save draft. Please try again.',
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    saving.value = false
  }
}

const handleSubmit = async () => {
  if (!pdr.value || !canSubmit.value) return
  if (currentUserRestrictedPhase.value && isPhaseRestricted(currentUserRestrictedPhase.value)) return

  // Validate that at least one goal has a description
  const validGoals = goalsList.value.filter(
    (goal) => goal.description && goal.description.trim() !== '',
  )
  if (validGoals.length === 0) {
    await Swal.fire({
      icon: 'warning',
      title: 'Validation Error',
      text: 'Please add at least one goal/task with a description before submitting.',
      confirmButtonColor: '#4F46E5',
    })
    return
  }

  let confirmMessage = ''
  if (isActingAsDirector.value) {
    confirmMessage =
      'Are you sure you want to submit your director review? This will move the PDR to employee acknowledgment.'
  } else if (isLineManager.value) {
    confirmMessage = 'Are you sure you want to submit this manager assessment to HR?'
  } else {
    confirmMessage =
      'Are you sure you want to submit this PDR? You will not be able to edit it until HR reviews it.'
  }

  const result = await Swal.fire({
    icon: 'question',
    title: 'Confirm Submission',
    text: confirmMessage,
    showCancelButton: true,
    confirmButtonColor: '#4F46E5',
    cancelButtonColor: '#6B7280',
    confirmButtonText: 'Yes, submit',
    cancelButtonText: 'Cancel',
  })

  if (!result.isConfirmed) return

  saving.value = true
  try {
    // Save form data before submitting (acting role — never both at once)
    const employeeType = isActingAsDirector.value
      ? 'DIRECTOR'
      : isLineManager.value && !isEmployee.value
        ? 'MANAGER'
        : 'EMPLOYEE'

    const qualityFields = [
      'communication',
      'innovation',
      'work_ethics',
      'teamwork',
      'maturity',
      'initiative',
      'self_management',
      'customer_focus',
      'sense_of_responsibilities',
      'accountability',
      'work_knowledge',
      'attendance',
      'leadership',
    ]

    const ratings: any = {}
    qualityFields.forEach((field, index) => {
      if (employeeType === 'EMPLOYEE') {
        ratings[field] = Number(part1Ratings.value[index].employeeRating) || 0
      } else {
        ratings[field] = Number(part1Ratings.value[index].managerRating) || 0
      }
    })

    // Filter out empty goals
    const goals = goalsList.value
      .filter((goal) => goal.description && goal.description.trim() !== '')
      .map((goal) => ({
        id: goal.id,
        task: goal.description.trim(), // Map frontend 'description' to backend 'task'
        employee_self_rating: Number(goal.employeeRating) || 0,
        linemanager_rating: Number(goal.managerRating) || 0,
      }))

    // Prepare save data
    const saveData: any = {
      employeeType,
      part1: {
        ratings,
        employeeRemarks: part1EmployeeRemarks.value,
        managerRemarks: part1ManagerRemarks.value,
      },
      part2: {
        goals,
        employeeRemarks: part2EmployeeRemarks.value,
        managerRemarks: part2ManagerRemarks.value,
      },
      pdr_timeline: isEmployee.value ? selectedTimeline.value : null,
    }

    // Add manager recommendations if manager is filling
    if (isLineManager.value && !isEmployee.value) {
      saveData.managerRecommendations = {
        trainingRequired: trainingRequired.value,
        trainingDescription: trainingDescription.value,
        promotionRecommended: promotionRecommended.value,
        promotionDescription: promotionDescription.value,
      }
    }

    // Add director's overall comment if director is reviewing
    if (isActingAsDirector.value) {
      saveData.directorOverallComment = directorOverallComment.value
    }

    // Save form data first
    await pdrStore.savePdrFormData(pdr.value.id, saveData)

    // Mark unresolved revert comments as resolved before submitting
    if (unresolvedRevertComments.value.length > 0) {
      for (const comment of unresolvedRevertComments.value) {
        await pdrStore.resolveComment(comment.id)
      }
    }

    // Submit based on role
    if (isActingAsDirector.value) {
      // Director submits review
      await pdrStore.directorReview(
        pdr.value.id,
        directorOverallComment.value || 'Director review completed',
      )
      await Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Director review submitted successfully!',
        confirmButtonColor: '#4F46E5',
      })
    } else {
      // Employee or Manager submits PDR
      await pdrStore.submitPdr(pdr.value.id, 'PDR submitted')
      await Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'PDR submitted successfully!',
        confirmButtonColor: '#4F46E5',
      })
    }

    router.push('/employee-pdrs')
  } catch (err: any) {
    console.error('Error submitting PDR:', err)
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text:
        err.response?.data?.message || err?.message || 'Failed to submit PDR. Please try again.',
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    saving.value = false
  }
}

const handleAcknowledgementAction = async () => {
  if (!pdr.value) return
  if (isPhaseRestricted('employeeAcknowledgement')) return

  const result = await Swal.fire({
    icon: 'question',
    title: 'Acknowledge PDR',
    text: 'Please confirm that you have reviewed and acknowledge this PDR.',
    showCancelButton: true,
    confirmButtonColor: '#4F46E5',
    cancelButtonColor: '#6B7280',
    confirmButtonText: 'Yes, acknowledge',
    cancelButtonText: 'Cancel',
  })

  if (!result.isConfirmed) return

  acknowledging.value = true
  try {
    const currentPdrId = pdr.value.id
    await pdrStore.acknowledgePdr(currentPdrId, false)
    await Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'Thank you for acknowledging your PDR.',
      confirmButtonColor: '#4F46E5',
    })

    await pdrStore.fetchPdrById(currentPdrId)
  } catch (err: any) {
    console.error('Error acknowledging PDR:', err)
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text:
        err.response?.data?.message ||
        err?.message ||
        'Failed to submit acknowledgment. Please try again.',
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    acknowledging.value = false
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getRevertLabel = (msg: any) => {
  const status = msg.pdr_status_type || ''
  if (status.includes('EMPLOYEE')) {
    return 'Employee Submission - Revision Needed'
  } else if (status.includes('MANAGER')) {
    return 'Manager Assessment - Revision Needed'
  }
  return 'Revision Needed'
}

// HR Action Handlers
const getHRActionMessage = () => {
  if (!pdr.value) return ''

  const status = pdr.value.overallStatus
  if (status === 'EMPLOYEE_SUBMITTED_TO_HR' || status === 'HR_REVIEWING_EMPLOYEE') {
    return 'Review this employee self-assessment. Approve to send to manager, or revert if changes are needed.'
  } else if (status === 'MANAGER_SUBMITTED_TO_HR' || status === 'HR_REVIEWING_MANAGER') {
    return 'Review this manager assessment. Approve to proceed to director review or completion.'
  }
  return 'Review and approve or revert this PDR.'
}

const getHRApproveButtonText = () => {
  if (!pdr.value) return 'Approve'

  const status = pdr.value.overallStatus
  if (status === 'EMPLOYEE_SUBMITTED_TO_HR' || status === 'HR_REVIEWING_EMPLOYEE') {
    return 'Approve & Send to Manager'
  } else if (status === 'MANAGER_SUBMITTED_TO_HR' || status === 'HR_REVIEWING_MANAGER') {
    return 'Approve & Complete'
  }
  return 'Approve'
}

const handleHRApprove = async () => {
  if (!pdr.value) return
  const hrPhase = phaseForCurrentStatus.value
  if (
    (hrPhase === 'hrEmployeeApproval' || hrPhase === 'hrManagerApproval') &&
    isPhaseRestricted(hrPhase)
  ) {
    return
  }

  const confirmMessage = pdr.value.overallStatus.includes('EMPLOYEE')
    ? 'Approve this employee self-assessment and send to their manager?'
    : 'Approve this manager assessment and complete the PDR review?'

  const result = await Swal.fire({
    icon: 'question',
    title: 'Confirm Approval',
    text: confirmMessage,
    showCancelButton: true,
    confirmButtonColor: '#4F46E5',
    cancelButtonColor: '#6B7280',
    confirmButtonText: 'Yes, approve',
    cancelButtonText: 'Cancel',
  })

  if (!result.isConfirmed) return

  saving.value = true
  try {
    await pdrStore.approvePdr(pdr.value.id, 'Approved by HR')
    await Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'PDR approved successfully!',
      confirmButtonColor: '#4F46E5',
    })
    router.push('/employee-pdrs')
  } catch (err: any) {
    console.error('Error approving PDR:', err)
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err?.message || 'Failed to approve PDR. Please try again.',
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    saving.value = false
  }
}

const handleHRRevert = async () => {
  if (!pdr.value || !revertMessage.value.trim()) return
  const hrPhase = phaseForCurrentStatus.value
  if (
    (hrPhase === 'hrEmployeeApproval' || hrPhase === 'hrManagerApproval') &&
    isPhaseRestricted(hrPhase)
  ) {
    return
  }

  saving.value = true
  try {
    await pdrStore.revertPdr(pdr.value.id, revertMessage.value.trim())
    await Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'PDR reverted successfully. The user will be notified.',
      confirmButtonColor: '#4F46E5',
    })
    router.push('/employee-pdrs')
  } catch (err: any) {
    console.error('Error reverting PDR:', err)
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err?.message || 'Failed to revert PDR. Please try again.',
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    saving.value = false
    showRevertInput.value = false
    revertMessage.value = ''
  }
}

onMounted(async () => {
  employeePortalClockTimer = setInterval(() => {
    employeePortalClock.value = Date.now()
  }, 1000)
  await pdrStore.fetchPdrs()
  loadPdr()
})

onUnmounted(() => {
  if (employeePortalClockTimer) clearInterval(employeePortalClockTimer)
})
</script>
