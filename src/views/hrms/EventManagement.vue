<template>
  <component :is="authStore.isHR || authStore.isAdmin || authStore.isSuperAdmin ? AdminLayout : UserLayout">
    <div class="space-y-6 p-6">
      <!-- Top Header Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Event Management</h1>
            <span class="px-2.5 py-0.5 text-xs font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 rounded-full">
              Active Module
            </span>
          </div>
          <p class="text-xs text-slate-500 mt-1">
            Plan, organize, track, and manage company events, venues, department requirements, and team RSVP statuses.
          </p>
        </div>

        <div class="flex items-center gap-3">
          <!-- Bulk Delete Action Button -->
          <button
            v-if="(authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin || authStore.userRank === 'LINE_MANAGER') && selectedEventIds.length > 0"
            @click="handleBulkDelete"
            class="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-lg text-xs font-bold transition-all shadow-md flex items-center gap-1.5 animate-bounce"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span>Delete Selected ({{ selectedEventIds.length }})</span>
          </button>

          <button
            v-if="authStore.isSuperAdmin || authStore.isHR"
            @click="router.push('/event-masters')"
            class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold transition-all border border-slate-200 dark:border-slate-700 flex items-center gap-1.5"
          >
            <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Masters Setup</span>
          </button>

          <button
            v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin || authStore.isManager || authStore.userRank === 'LINE_MANAGER'"
            @click="openCreateModal"
            class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-lg text-xs font-bold transition-all shadow-md flex items-center gap-2"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            <span>Create New Event</span>
          </button>
        </div>
      </div>

      <!-- Summary Metric Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div class="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 shadow-sm">
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Events</span>
          <div class="text-2xl font-black text-slate-900 dark:text-white">
            {{ eventStore.summary.totalEvents || 0 }}
          </div>
        </div>

        <div class="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 shadow-sm">
          <span class="text-xs font-bold text-blue-500 uppercase tracking-wider">Upcoming</span>
          <div class="text-2xl font-black text-blue-600 dark:text-blue-400">
            {{ eventStore.summary.upcomingEvents || 0 }}
          </div>
        </div>

        <div class="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 shadow-sm">
          <span class="text-xs font-bold text-amber-500 uppercase tracking-wider">Today's</span>
          <div class="text-2xl font-black text-amber-600 dark:text-amber-400">
            {{ eventStore.summary.todaysEvents || 0 }}
          </div>
        </div>

        <div class="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 shadow-sm">
          <span class="text-xs font-bold text-indigo-500 uppercase tracking-wider">In Progress</span>
          <div class="text-2xl font-black text-indigo-600 dark:text-indigo-400">
            {{ eventStore.summary.inProgress || 0 }}
          </div>
        </div>

        <div class="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 shadow-sm">
          <span class="text-xs font-bold text-emerald-500 uppercase tracking-wider">Completed</span>
          <div class="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {{ eventStore.summary.completed || 0 }}
          </div>
        </div>

        <div class="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 shadow-sm">
          <span class="text-xs font-bold text-rose-500 uppercase tracking-wider">Cancelled</span>
          <div class="text-2xl font-black text-rose-600 dark:text-rose-400">
            {{ eventStore.summary.cancelled || 0 }}
          </div>
        </div>
      </div>

      <!-- Next Immediate Upcoming Event Banner -->
      <div
        v-if="eventStore.summary.nextUpcomingEvent"
        class="p-4 bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white rounded-xl shadow-lg border border-indigo-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 bg-amber-400 text-slate-950 text-[10px] font-black uppercase rounded tracking-wider">
              ⚡ Next Immediate Event
            </span>
            <span class="text-xs text-indigo-200 font-bold">
              {{ formatFullDateRange(eventStore.summary.nextUpcomingEvent.eventDate, eventStore.summary.nextUpcomingEvent.eventEndDate) }}
            </span>
          </div>
          <h3 class="text-lg font-bold text-white">
            {{ eventStore.summary.nextUpcomingEvent.title }}
          </h3>
          <p class="text-xs text-indigo-200/80">
            Mode: <strong class="text-white">{{ eventStore.summary.nextUpcomingEvent.mode }}</strong> |
            Venue: <strong class="text-white">{{ eventStore.summary.nextUpcomingEvent.venue?.name || eventStore.summary.nextUpcomingEvent.customVenueName || 'Virtual' }}</strong>
            <span v-if="eventStore.summary.nextUpcomingEvent.eventHostUser"> | Host: <strong class="text-amber-300">{{ eventStore.summary.nextUpcomingEvent.eventHostUser.firstName }} {{ eventStore.summary.nextUpcomingEvent.eventHostUser.lastName }}</strong></span>
          </p>
        </div>

        <button
          @click="openDetailModal(eventStore.summary.nextUpcomingEvent.id)"
          class="px-4 py-2 bg-white text-indigo-950 hover:bg-indigo-50 font-bold rounded-lg text-xs transition-colors shrink-0 shadow"
        >
          View Full Details &rarr;
        </button>
      </div>

      <!-- Filter & Search Bar -->
      <div class="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4 shadow-sm">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label class="block text-[11px] font-bold text-slate-500 mb-1">Search Events</label>
            <input
              v-model="filters.search"
              @input="handleFilterChange"
              type="text"
              placeholder="Search by title, venue..."
              class="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label class="block text-[11px] font-bold text-slate-500 mb-1">Event Mode</label>
            <select
              v-model="filters.mode"
              @change="handleFilterChange"
              class="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="">All Modes</option>
              <option value="OFFLINE">Offline (In-Person)</option>
              <option value="ONLINE">Online (Virtual)</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>

          <div>
            <label class="block text-[11px] font-bold text-slate-500 mb-1">Priority</label>
            <select
              v-model="filters.priority"
              @change="handleFilterChange"
              class="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="NORMAL">Normal</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div>
            <label class="block text-[11px] font-bold text-slate-500 mb-1">Status</label>
            <select
              v-model="filters.status"
              @change="handleFilterChange"
              class="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div>
            <label class="block text-[11px] font-bold text-slate-500 mb-1">Start Date From</label>
            <input
              v-model="filters.startDate"
              @change="handleFilterChange"
              type="date"
              class="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <!-- Events Main Table -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div v-if="eventStore.loading" class="p-12 text-center text-slate-400">
          <svg class="w-8 h-8 mx-auto animate-spin text-indigo-600 mb-3" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span class="text-xs font-semibold">Loading company events...</span>
        </div>

        <div v-else-if="!eventStore.events.length" class="p-12 text-center space-y-3">
          <div class="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto text-xl font-bold">
            📅
          </div>
          <div class="text-sm font-bold text-slate-700 dark:text-slate-300">No Events Found</div>
          <p class="text-xs text-slate-400 max-w-sm mx-auto">
            No company events match your current filter parameters. Try clearing your filters or create a new event.
          </p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th class="py-3 px-3 w-10 text-center" v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin">
                  <input
                    type="checkbox"
                    :checked="isAllSelected"
                    @change="toggleSelectAll"
                    class="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                  />
                </th>
                <th class="py-3 px-4">Event Details & Host</th>
                <th class="py-3 px-4">Date & Time</th>
                <th class="py-3 px-4">Mode / Venue</th>
                <th class="py-3 px-4">Type</th>
                <th class="py-3 px-4">Priority</th>
                <th class="py-3 px-4 min-w-[240px]">Responsible Team & RSVP</th>
                <th class="py-3 px-4">Status</th>
                <th class="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr
                v-for="event in eventStore.events"
                :key="event.id"
                class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                :class="{ 'bg-indigo-50/30 dark:bg-indigo-950/20': selectedEventIds.includes(event.id) }"
              >
                <!-- Row Checkbox -->
                <td class="py-3.5 px-3 text-center" v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin">
                  <input
                    type="checkbox"
                    :value="event.id"
                    v-model="selectedEventIds"
                    class="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                  />
                </td>

                <!-- Event Title & Host -->
                <td class="py-3.5 px-4 font-bold text-slate-900 dark:text-white max-w-xs">
                  <div class="truncate cursor-pointer hover:text-indigo-600" @click="openDetailModal(event.id)">
                    {{ event.title }}
                  </div>
                  <div class="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium truncate mt-0.5">
                    🎤 Host: {{ event.eventHostUser ? `${event.eventHostUser.firstName} ${event.eventHostUser.lastName}` : (event.customEventHostName || 'Not Specified') }}
                  </div>
                  <div v-if="event.isOutsourced" class="text-[10px] text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1 mt-0.5">
                    <span>🏷️ Outsourced</span>
                  </div>
                </td>

                <!-- Date & Time -->
                <td class="py-3.5 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  <div class="font-bold">{{ formatFullDateRange(event.eventDate, event.eventEndDate) }}</div>
                  <div class="text-[11px] text-slate-400">
                    {{ formatTime(event.startTime) }}
                    <span v-if="event.endTime"> - {{ formatTime(event.endTime) }}</span>
                  </div>
                </td>

                <!-- Venue / Mode -->
                <td class="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                  <div class="font-bold">{{ event.mode }}</div>
                  <div class="text-[11px] text-slate-400 truncate max-w-[140px]">
                    {{ event.mode === 'ONLINE' ? (event.onlinePlatform || 'Virtual Link') : (event.venue?.name || event.customVenueName || 'To Be Specified') }}
                  </div>
                </td>

                <!-- Event Type -->
                <td class="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                  <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-medium">
                    {{ getEventTypesSummary(event) }}
                  </span>
                </td>

                <!-- Priority -->
                <td class="py-3.5 px-4">
                  <span
                    class="px-2 py-0.5 text-[10px] font-bold uppercase rounded"
                    :class="getPriorityBadgeClass(event.priority)"
                  >
                    {{ event.priority }}
                  </span>
                </td>

                <!-- Responsible Team & RSVP -->
                <td class="py-3.5 px-4">
                  <div v-if="!event.assignees || !event.assignees.length" class="text-[11px] text-slate-400 italic">
                    No Team Assigned
                  </div>
                  <div v-else class="space-y-1.5">
                    <div
                      v-for="ass in event.assignees.slice(0, 3)"
                      :key="ass.id"
                      class="flex items-center justify-between gap-2 p-1.5 bg-slate-50 dark:bg-slate-800/80 rounded border border-slate-100 dark:border-slate-800 text-[11px]"
                    >
                      <div class="flex items-center gap-1.5 truncate">
                        <div class="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[9px] shrink-0">
                          {{ getInitials(ass.employee ? `${ass.employee.firstName} ${ass.employee.lastName}` : ass.externalName) }}
                        </div>
                        <span class="font-bold text-slate-800 dark:text-slate-200 truncate">
                          {{ ass.employee ? `${ass.employee.firstName} ${ass.employee.lastName}` : ass.externalName }}
                        </span>
                      </div>

                      <span
                        class="px-1.5 py-0.5 text-[9px] font-bold rounded shrink-0"
                        :class="getAckBadgeClass(ass.acknowledgementStatus)"
                      >
                        {{ ass.acknowledgementStatus || 'PENDING' }}
                      </span>
                    </div>

                    <div v-if="event.assignees.length > 3" class="text-[10px] text-slate-400 font-bold pl-1">
                      + {{ event.assignees.length - 3 }} more team member(s)
                    </div>
                  </div>
                </td>

                <!-- Status -->
                <td class="py-3.5 px-4">
                  <span
                    class="px-2.5 py-1 text-[10px] font-bold uppercase rounded-md tracking-wider"
                    :class="getStatusBadgeClass(event.status)"
                  >
                    {{ event.status }}
                  </span>
                </td>

                <!-- Actions -->
                <td class="py-3.5 px-4 text-right whitespace-nowrap">
                  <div class="flex items-center justify-end gap-1.5">
                    <button
                      @click="openDetailModal(event.id)"
                      class="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                      title="View Event Details"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>

                    <button
                      v-if="(authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin || authStore.isManager || authStore.userRank === 'LINE_MANAGER') && event.status !== 'CANCELLED'"
                      @click="openEditModal(event.id)"
                      class="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                      title="Edit Event"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>

                    <!-- Single Delete Button -->
                    <button
                      v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin || authStore.isManager || authStore.userRank === 'LINE_MANAGER'"
                      @click="handleSingleDelete(event)"
                      class="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded transition-colors"
                      title="Delete Event"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Streamlined Pagination Bar -->
        <div
          class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50"
        >
          <div class="flex items-center space-x-2">
            <span class="text-xs text-slate-500">Rows per page:</span>
            <select
              v-model.number="limit"
              @change="onPageSizeChange"
              class="text-xs border border-slate-200 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option v-for="size in [10, 20, 50, 100]" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
          </div>

          <div class="flex items-center space-x-1">
            <span class="text-xs text-slate-500 mr-3">
              Page
              <strong class="text-slate-800 dark:text-slate-200 font-bold">{{
                eventStore.pagination.page
              }}</strong>
              of
              <strong class="text-slate-800 dark:text-slate-200 font-bold">{{
                eventStore.pagination.totalPages || 1
              }}</strong>
              &nbsp;·&nbsp; {{ eventStore.pagination.total }} total records
            </span>

            <button
              @click="goToPage(1)"
              :disabled="eventStore.pagination.page <= 1 || eventStore.loading"
              class="px-2 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-slate-600 dark:text-slate-300 font-bold text-xs"
              title="First page"
            >
              «
            </button>

            <button
              @click="goToPage(eventStore.pagination.page - 1)"
              :disabled="eventStore.pagination.page <= 1 || eventStore.loading"
              class="px-2.5 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-slate-600 dark:text-slate-300 font-bold text-xs"
              title="Previous page"
            >
              ‹
            </button>

            <button
              @click="goToPage(eventStore.pagination.page + 1)"
              :disabled="eventStore.pagination.page >= eventStore.pagination.totalPages || eventStore.loading"
              class="px-2.5 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-slate-600 dark:text-slate-300 font-bold text-xs"
              title="Next page"
            >
              ›
            </button>

            <button
              @click="goToPage(eventStore.pagination.totalPages)"
              :disabled="eventStore.pagination.page >= eventStore.pagination.totalPages || eventStore.loading"
              class="px-2 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-slate-600 dark:text-slate-300 font-bold text-xs"
              title="Last page"
            >
              »
            </button>
          </div>
        </div>
      </div>

      <!-- Modals -->
      <EventFormModal />
      <EventDetailModal />
      <EventCancelModal />
    </div>
  </component>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useEventStore } from '@/stores/eventStore'
import { useAuthStore } from '@/stores'
import EventFormModal from '@/components/events/EventFormModal.vue'
import EventDetailModal from '@/components/events/EventDetailModal.vue'
import EventCancelModal from '@/components/events/EventCancelModal.vue'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'

const router = useRouter()
const eventStore = useEventStore()
const authStore = useAuthStore()

const limit = ref(10)
const selectedEventIds = ref<string[]>([])

const filters = reactive({
  search: '',
  mode: '',
  priority: '',
  status: '',
  startDate: '',
})

onMounted(async () => {
  await Promise.all([
    eventStore.fetchEvents(1, { limit: limit.value }),
    eventStore.fetchEventTypesMaster(),
    eventStore.fetchVenuesMaster(),
    eventStore.fetchRequirementsTree(),
  ])
})

const openCreateModal = () => {
  eventStore.editingEventId = null
  eventStore.selectedEvent = null
  eventStore.showFormModal = true
}

const openEditModal = async (eventId: string) => {
  eventStore.editingEventId = eventId
  await eventStore.fetchEventById(eventId)
  eventStore.showFormModal = true
}

const openDetailModal = async (eventId: string) => {
  await eventStore.fetchEventById(eventId)
  eventStore.showDetailModal = true
}

const isAllSelected = computed(() => {
  if (!eventStore.events.length) return false
  return eventStore.events.every((e) => selectedEventIds.value.includes(e.id))
})

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedEventIds.value = []
  } else {
    selectedEventIds.value = eventStore.events.map((e) => e.id)
  }
}

const handleFilterChange = () => {
  selectedEventIds.value = []
  eventStore.fetchEvents(1, { ...filters, limit: limit.value })
}

const onPageSizeChange = () => {
  selectedEventIds.value = []
  eventStore.fetchEvents(1, { ...filters, limit: limit.value })
}

const goToPage = (pageNumber: number) => {
  if (pageNumber < 1 || pageNumber > eventStore.pagination.totalPages) return
  selectedEventIds.value = []
  eventStore.fetchEvents(pageNumber, { ...filters, limit: limit.value })
}

const handleSingleDelete = async (event: any) => {
  if (confirm(`Are you sure you want to delete event "${event.title}"? This action cannot be undone.`)) {
    try {
      await eventStore.deleteEvent(event.id)
      selectedEventIds.value = selectedEventIds.value.filter((id) => id !== event.id)
    } catch (err: any) {
      alert(err.message || 'Failed to delete event')
    }
  }
}

const handleBulkDelete = async () => {
  if (!selectedEventIds.value.length) return
  const count = selectedEventIds.value.length
  if (confirm(`Are you sure you want to delete ${count} selected event(s)? This action cannot be undone.`)) {
    try {
      await eventStore.deleteBulkEvents(selectedEventIds.value)
      selectedEventIds.value = []
    } catch (err: any) {
      alert(err.message || 'Failed to delete events')
    }
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const formatFullDateRange = (startDateStr: string, endDateStr?: string) => {
  if (!startDateStr) return '—'
  const start = formatDate(startDateStr)
  if (!endDateStr || endDateStr === startDateStr) return start
  const end = formatDate(endDateStr)
  return `${start} to ${end}`
}

const formatTime = (timeStr: string) => {
  if (!timeStr) return '—'
  return new Date(timeStr).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getInitials = (name?: string) => {
  if (!name) return '?'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
}

const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case 'PENDING_APPROVAL':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-bold border border-amber-300 dark:border-amber-700'
    case 'SCHEDULED':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 font-bold'
    case 'IN_PROGRESS':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-bold animate-pulse'
    case 'COMPLETED':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold'
    case 'CANCELLED':
      return 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 font-bold'
    default:
      return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
  }
}

const getPriorityBadgeClass = (priority: string) => {
  switch (priority) {
    case 'URGENT':
      return 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
    case 'HIGH':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
    case 'NORMAL':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
    case 'LOW':
      return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
    default:
      return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
  }
}

const getAckBadgeClass = (status?: string) => {
  switch (status) {
    case 'ACCEPTED':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
    case 'DECLINED':
      return 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300'
    default:
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
  }
}

const getEventTypesSummary = (event: any) => {
  const types: string[] = []
  if (event.eventTypes && event.eventTypes.length) {
    event.eventTypes.forEach((et: any) => types.push(et.eventType.name))
  }
  if (event.customEventType) types.push(event.customEventType)
  return types.join(', ') || 'General Event'
}
</script>
