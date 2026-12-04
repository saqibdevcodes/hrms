<template>
  <div
    v-if="eventStore.showFormModal"
    class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
  >
    <div
      class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
    >
      <!-- Modal Header -->
      <div
        class="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50"
      >
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
            +
          </div>
          <div>
            <h2 class="text-lg font-bold text-slate-900 dark:text-white">
              {{ eventStore.editingEventId ? 'Edit Event' : 'Create New Event' }}
            </h2>
            <p class="text-xs text-slate-500">Specify event host, dates, mode, venue, team, and department-assigned requirements.</p>
          </div>
        </div>

        <button
          @click="eventStore.showFormModal = false"
          class="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Form Content Area -->
      <form @submit.prevent="handleSubmit" class="p-6 overflow-y-auto flex-1 space-y-8">
        <FormInfoNote guide="event" />
        <!-- Error Alert -->
        <div
          v-if="errorMessage"
          class="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg text-xs text-rose-800 dark:text-rose-300 font-medium whitespace-pre-wrap flex items-start gap-2"
        >
          <svg class="w-5 h-5 text-rose-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>{{ errorMessage }}</div>
        </div>

        <!-- SECTION A: BASIC INFORMATION & EVENT HOST -->
        <div class="space-y-4">
          <h3 class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <span>Section A — Basic Information & Event Host</span>
          </h3>

          <div class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Event Title <span class="text-rose-500">*</span>
                </label>
                <input
                  v-model="form.title"
                  type="text"
                  required
                  placeholder="e.g. Annual Sales Conference 2026"
                  class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <!-- Event Host Selection -->
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Event Host / Organizer
                </label>
                <select
                  v-model="form.eventHostId"
                  class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="">-- Custom Host Name --</option>
                  <option v-for="emp in employeesList" :key="emp.id" :value="emp.id">
                    {{ emp.firstName }} {{ emp.lastName }} ({{ emp.department || 'Host' }})
                  </option>
                </select>

                <input
                  v-if="!form.eventHostId"
                  v-model="form.customEventHostName"
                  type="text"
                  placeholder="Type host name e.g. Executive Board"
                  class="w-full mt-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Event Description
              </label>
              <textarea
                v-model="form.description"
                rows="3"
                placeholder="Brief summary, key objectives, and event agenda..."
                class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              ></textarea>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Predefined Event Types
                </label>
                <div class="space-y-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs">
                  <label
                    v-for="typeItem in eventStore.eventTypesMaster"
                    :key="typeItem.id"
                    class="flex items-center gap-2 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/50 p-1 rounded"
                  >
                    <input
                      type="checkbox"
                      :value="typeItem.id"
                      v-model="form.eventTypeIdList"
                      class="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span class="text-slate-800 dark:text-slate-200 font-medium">{{ typeItem.name }}</span>
                  </label>
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Custom Event Type (Optional)
                </label>
                <input
                  v-model="form.customEventType"
                  type="text"
                  placeholder="e.g. Hackathon, Client Dinner"
                  class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- SECTION B: MULTI-DAY EVENT DATES & TIMING -->
        <div class="space-y-4">
          <h3 class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <span>Section B — Event Dates & Timing (Single or Multi-Day)</span>
            <span class="text-[11px] font-normal text-slate-400">Supports multi-day events</span>
          </h3>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Start Date <span class="text-rose-500">*</span>
              </label>
              <input
                v-model="form.eventDate"
                type="date"
                required
                class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                End Date (Multi-Day)
              </label>
              <input
                v-model="form.eventEndDate"
                type="date"
                :min="form.eventDate"
                placeholder="Same day if blank"
                class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Start Time <span class="text-rose-500">*</span>
              </label>
              <input
                v-model="form.startTime"
                type="time"
                required
                class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                End Time (Optional)
              </label>
              <input
                v-model="form.endTime"
                type="time"
                class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <!-- SECTION C: PRIORITY, MODE & LOCATION -->
        <div class="space-y-4">
          <h3 class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <span>Section C — Priority, Mode & Location</span>
          </h3>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Priority
              </label>
              <select
                v-model="form.priority"
                class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="LOW">Low</option>
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Event Mode
              </label>
              <select
                v-model="form.mode"
                class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="OFFLINE">Offline (In-Person)</option>
                <option value="ONLINE">Online (Virtual)</option>
                <option value="HYBRID">Hybrid (In-Person & Online)</option>
              </select>
            </div>
          </div>

          <div v-if="form.mode === 'OFFLINE' || form.mode === 'HYBRID'" class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-100 dark:border-slate-800">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Select Predefined Venue
              </label>
              <select
                v-model="form.venueId"
                class="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="">-- Custom Venue --</option>
                <option v-for="venue in eventStore.venuesMaster" :key="venue.id" :value="venue.id">
                  {{ venue.name }} {{ venue.capacity ? `(Cap: ${venue.capacity})` : '' }}
                </option>
              </select>
            </div>

            <div v-if="!form.venueId">
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Custom Venue Name
              </label>
              <input
                v-model="form.customVenueName"
                type="text"
                placeholder="e.g. Main Conference Hall Floor 3"
                class="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div v-if="form.mode === 'ONLINE' || form.mode === 'HYBRID'" class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-indigo-50/40 dark:bg-indigo-950/30 rounded-lg border border-indigo-100 dark:border-indigo-900/40">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Meeting Platform
              </label>
              <select
                v-model="form.onlinePlatform"
                class="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="Zoom">Zoom</option>
                <option value="Google Meet">Google Meet</option>
                <option value="Microsoft Teams">Microsoft Teams</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div class="sm:col-span-2">
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Meeting Link
              </label>
              <input
                v-model="form.meetingLink"
                type="url"
                placeholder="https://zoom.us/j/123456789"
                class="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <!-- SECTION D: REQUIREMENTS & DEPARTMENT STAFF -->
        <div class="space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <div>
              <h3 class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Section D — Event Requirements & Department Staff Assignment
              </h3>
              <p class="text-[11px] text-slate-400">Assign responsible department personnel who will receive task assignment notifications.</p>
            </div>
            <button
              type="button"
              @click="addRequirementRow"
              class="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 rounded text-xs font-bold transition-colors shrink-0"
            >
              + Add Requirement
            </button>
          </div>

          <div v-if="!form.requirements.length" class="text-xs text-slate-400 text-center py-4 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
            No requirements added. Click "+ Add Requirement" above to add items and assign responsible department staff.
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="(req, idx) in form.requirements"
              :key="idx"
              class="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg space-y-3"
            >
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <div class="sm:col-span-4">
                  <label class="block text-[11px] font-bold text-slate-500 mb-1">Predefined Requirement (Master)</label>
                  <select
                    v-model="req.requirementId"
                    class="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs font-medium"
                  >
                    <option value="">-- Custom Requirement --</option>
                    <template v-for="parent in eventStore.requirementsTree" :key="parent.id">
                      <option :value="parent.id" class="font-bold">{{ parent.name }} (Parent)</option>
                      <option v-for="child in parent.children" :key="child.id" :value="child.id">
                        &nbsp;&nbsp;&nbsp;&nbsp;&bull; {{ parent.name }} &rarr; {{ child.name }}
                      </option>
                    </template>
                  </select>
                </div>

                <div v-if="!req.requirementId" class="sm:col-span-3">
                  <label class="block text-[11px] font-bold text-slate-500 mb-1">Custom Requirement Name</label>
                  <input
                    v-model="req.customRequirement"
                    type="text"
                    placeholder="e.g. Special Stage Lights"
                    class="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs"
                  />
                </div>

                <div :class="req.requirementId ? 'sm:col-span-3' : 'sm:col-span-2'">
                  <label class="block text-[11px] font-bold text-slate-500 mb-1">Responsible Dept</label>
                  <select
                    v-model="req.departmentName"
                    @change="req.assignedEmployeeId = ''"
                    class="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs font-medium"
                  >
                    <option value="">All Departments</option>
                    <option v-for="dept in departmentNames" :key="dept" :value="dept">
                      {{ dept }}
                    </option>
                  </select>
                </div>

                <div :class="req.requirementId ? 'sm:col-span-3' : 'sm:col-span-2'">
                  <label class="block text-[11px] font-bold text-slate-500 mb-1">Assigned Dept Person</label>
                  <select
                    v-model="req.assignedEmployeeId"
                    class="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs font-medium"
                  >
                    <option value="">-- Select Person --</option>
                    <option
                      v-for="emp in getEmployeesForDept(req.departmentName)"
                      :key="emp.id"
                      :value="emp.id"
                    >
                      {{ emp.firstName }} {{ emp.lastName }} ({{ emp.department || 'Staff' }})
                    </option>
                  </select>
                </div>

                <div class="sm:col-span-2 flex items-center gap-2">
                  <div class="flex-1">
                    <label class="block text-[11px] font-bold text-slate-500 mb-1">Qty</label>
                    <input
                      v-model="req.quantity"
                      type="number"
                      min="1"
                      placeholder="Qty"
                      class="w-full px-2 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    @click="removeRequirementRow(idx)"
                    class="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded shrink-0 mt-4"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- SECTION E: EVENT TEAM / ASSIGNEES -->
        <div class="space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Section E — Event Team / Overall Responsible Personnel
            </h3>
            <button
              type="button"
              @click="addAssigneeRow"
              class="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 rounded text-xs font-bold transition-colors"
            >
              + Assign Person
            </button>
          </div>

          <div v-if="!form.assignees.length" class="text-xs text-slate-400 text-center py-4 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
            No overall team members assigned. Click "+ Assign Person" to add HR employees or external individuals.
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="(ass, idx) in form.assignees"
              :key="idx"
              class="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg grid grid-cols-1 sm:grid-cols-3 gap-3 items-center"
            >
              <div>
                <label class="block text-[11px] font-bold text-slate-500 mb-1">HR Employee / Person</label>
                <select
                  v-model="ass.employeeId"
                  class="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs font-medium"
                >
                  <option value="">-- External Person --</option>
                  <option v-for="emp in employeesList" :key="emp.id" :value="emp.id">
                    {{ emp.firstName }} {{ emp.lastName }} ({{ emp.department || 'Employee' }})
                  </option>
                </select>
              </div>

              <div v-if="!ass.employeeId">
                <label class="block text-[11px] font-bold text-slate-500 mb-1">External Person Name</label>
                <input
                  v-model="ass.externalName"
                  type="text"
                  placeholder="e.g. John Doe (Photographer)"
                  class="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs"
                />
              </div>

              <div>
                <label class="block text-[11px] font-bold text-slate-500 mb-1">Responsibility Type</label>
                <div class="flex gap-2">
                  <select
                    v-model="ass.responsibilityType"
                    class="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs font-medium"
                  >
                    <option value="Event Manager">Event Manager</option>
                    <option value="Responsible Person">Responsible Person</option>
                    <option value="Management">Management</option>
                    <option value="Coordinator">Coordinator</option>
                    <option value="Support Staff">Support Staff</option>
                    <option value="Technical Support">Technical Support</option>
                    <option value="Other">Other</option>
                  </select>
                  <button
                    type="button"
                    @click="removeAssigneeRow(idx)"
                    class="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded shrink-0"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- SECTION F: OUTSOURCING DETAILS -->
        <div class="space-y-4 p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl">
          <div class="flex items-center justify-between">
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                v-model="form.isOutsourced"
                class="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              <span class="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Is this event outsourced?
              </span>
            </label>
          </div>

          <div v-if="form.isOutsourced" class="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-700">
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                What is being outsourced? <span class="text-rose-500">*</span>
              </label>
              <input
                v-model="form.outsourcingDescription"
                type="text"
                placeholder="e.g. Catering for 100 guests & Stage Setup"
                class="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Vendor / Company</label>
                <input
                  v-model="form.vendorName"
                  type="text"
                  placeholder="e.g. XYZ Catering Services"
                  class="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Contact Person</label>
                <input
                  v-model="form.vendorContactPerson"
                  type="text"
                  placeholder="e.g. Ahmed Khan"
                  class="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Estimated Cost (PKR)</label>
                <input
                  v-model="form.estimatedCost"
                  type="number"
                  placeholder="e.g. 50000"
                  class="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- SECTION G: INTERNAL NOTES -->
        <details
          :open="!!form.internalNotes"
          class="group rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-2.5"
        >
          <summary class="flex items-center justify-between cursor-pointer list-none text-xs font-bold text-slate-700 dark:text-slate-300 [&::-webkit-details-marker]:hidden">
            <span>Internal Notes (Visible only to HR &amp; Admin)</span>
            <span class="text-[10px] text-slate-400 group-open:hidden">Add internal notes +</span>
            <span class="text-[10px] text-slate-400 hidden group-open:inline">Hide internal notes −</span>
          </summary>
          <div class="pt-2">
            <textarea
              v-model="form.internalNotes"
              rows="2"
              placeholder="Private administrative notes or confidential reminders..."
              class="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white"
            ></textarea>
          </div>
        </details>

        <!-- Modal Footer Actions -->
        <div class="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3 -mx-6 -mb-6">
          <button
            type="button"
            @click="eventStore.showFormModal = false"
            class="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="eventStore.loading"
            class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-lg text-xs font-bold transition-all shadow-md flex items-center gap-2"
          >
            <svg v-if="eventStore.loading" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ eventStore.editingEventId ? 'Save Changes' : 'Create Event & Notify Staff' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useEventStore } from '@/stores/eventStore'
import api from '@/utils/axios'

const eventStore = useEventStore()
const errorMessage = ref('')
const employeesList = ref<any[]>([])

const form = reactive({
  title: '',
  description: '',
  eventDate: '',
  eventEndDate: '',
  startTime: '',
  endTime: '',
  priority: 'NORMAL',
  mode: 'OFFLINE',
  status: 'SCHEDULED',
  venueId: '',
  customVenueName: '',
  customVenueAddress: '',
  eventHostId: '',
  customEventHostName: '',
  onlinePlatform: 'Zoom',
  meetingLink: '',
  customEventType: '',
  eventTypeIdList: [] as string[],
  requirements: [] as Array<{
    requirementId?: string
    customRequirement?: string
    quantity?: number
    unit?: string
    notes?: string
    departmentName?: string
    assignedEmployeeId?: string
  }>,
  assignees: [] as Array<{ employeeId?: string; externalName?: string; responsibilityType: string }>,
  isOutsourced: false,
  outsourcingDescription: '',
  vendorName: '',
  vendorContactPerson: '',
  vendorContactNumber: '',
  estimatedCost: undefined as number | undefined,
  internalNotes: '',
})

onMounted(async () => {
  try {
    const res = await api.get('/employees?limit=500')
    if (res.data?.data?.employees) {
      employeesList.value = res.data.data.employees
    }
  } catch (err) {
    console.error('Failed to load employees:', err)
  }
})

const departmentNames = computed(() => {
  const depts = new Set<string>()
  employeesList.value.forEach((e) => {
    if (e.department) depts.add(e.department)
  })
  if (!depts.size) {
    return ['IT', 'Administration', 'Catering', 'HR', 'Facilities', 'Finance']
  }
  return Array.from(depts).sort()
})

const getEmployeesForDept = (deptName?: string) => {
  if (!deptName) return employeesList.value
  return employeesList.value.filter((e) => e.department === deptName)
}

const populateForm = () => {
  if (eventStore.editingEventId && eventStore.selectedEvent) {
    const ev = eventStore.selectedEvent
    form.title = ev.title
    form.description = ev.description || ''
    form.eventDate = ev.eventDate ? new Date(ev.eventDate).toISOString().substring(0, 10) : ''
    form.eventEndDate = ev.eventEndDate ? new Date(ev.eventEndDate).toISOString().substring(0, 10) : ''
    form.startTime = ev.startTime ? new Date(ev.startTime).toTimeString().substring(0, 5) : ''
    form.endTime = ev.endTime ? new Date(ev.endTime).toTimeString().substring(0, 5) : ''
    form.priority = ev.priority
    form.mode = ev.mode
    form.status = ev.status
    form.venueId = ev.venueId || ''
    form.customVenueName = ev.customVenueName || ''
    form.eventHostId = ev.eventHostId || ''
    form.customEventHostName = ev.customEventHostName || ''
    form.onlinePlatform = ev.onlinePlatform || 'Zoom'
    form.meetingLink = ev.meetingLink || ''
    form.customEventType = ev.customEventType || ''
    form.eventTypeIdList = ev.eventTypes ? ev.eventTypes.map((et: any) => et.eventTypeId) : []
    form.requirements = ev.requirements
      ? ev.requirements.map((r: any) => ({
          requirementId: r.requirementId || '',
          customRequirement: r.customRequirement || '',
          quantity: r.quantity,
          departmentName: r.departmentName || '',
          assignedEmployeeId: r.assignedEmployeeId || '',
        }))
      : []
    form.assignees = ev.assignees ? ev.assignees.map((a: any) => ({ employeeId: a.employeeId || '', externalName: a.externalName || '', responsibilityType: a.responsibilityType })) : []
    form.isOutsourced = Boolean(ev.isOutsourced)
    form.outsourcingDescription = ev.outsourcingDescription || ''
    form.vendorName = ev.vendorName || ''
    form.vendorContactPerson = ev.vendorContactPerson || ''
    form.estimatedCost = ev.estimatedCost ? Number(ev.estimatedCost) : undefined
    form.internalNotes = ev.internalNotes || ''
  } else if (!eventStore.editingEventId) {
    form.title = ''
    form.description = ''
    form.eventDate = new Date().toISOString().substring(0, 10)
    form.eventEndDate = ''
    form.startTime = '09:00'
    form.endTime = ''
    form.priority = 'NORMAL'
    form.mode = 'OFFLINE'
    form.status = 'SCHEDULED'
    form.venueId = ''
    form.customVenueName = ''
    form.eventHostId = ''
    form.customEventHostName = ''
    form.customEventType = ''
    form.eventTypeIdList = []
    form.requirements = []
    form.assignees = []
    form.isOutsourced = false
    form.outsourcingDescription = ''
    form.vendorName = ''
    form.estimatedCost = undefined
    form.internalNotes = ''
  }
}

watch(
  [() => eventStore.showFormModal, () => eventStore.selectedEvent],
  ([show]) => {
    if (show) {
      errorMessage.value = ''
      populateForm()
    }
  },
  { immediate: true },
)

const addRequirementRow = () => {
  form.requirements.push({ requirementId: '', customRequirement: '', quantity: 1, departmentName: '', assignedEmployeeId: '' })
}

const removeRequirementRow = (idx: number) => {
  form.requirements.splice(idx, 1)
}

const addAssigneeRow = () => {
  form.assignees.push({ employeeId: '', externalName: '', responsibilityType: 'Responsible Person' })
}

const removeAssigneeRow = (idx: number) => {
  form.assignees.splice(idx, 1)
}

const handleSubmit = async () => {
  errorMessage.value = ''
  if (!form.title.trim()) {
    errorMessage.value = 'Event title is required.'
    return
  }
  if (!form.eventDate || !form.startTime) {
    errorMessage.value = 'Event date and start time are required.'
    return
  }

  if (form.eventEndDate && form.eventEndDate < form.eventDate) {
    errorMessage.value = 'Event end date cannot be earlier than start date.'
    return
  }

  const startDateTime = new Date(`${form.eventDate}T${form.startTime}:00`).toISOString()
  const endDateTime = form.endTime ? new Date(`${form.eventEndDate || form.eventDate}T${form.endTime}:00`).toISOString() : null

  const payload = {
    ...form,
    startTime: startDateTime,
    endTime: endDateTime,
    eventEndDate: form.eventEndDate || null,
  }

  try {
    if (eventStore.editingEventId) {
      await eventStore.updateEvent(eventStore.editingEventId, payload)
    } else {
      await eventStore.createEvent(payload)
    }
  } catch (err: any) {
    errorMessage.value = err.message || 'Error saving event'
  }
}
</script>
